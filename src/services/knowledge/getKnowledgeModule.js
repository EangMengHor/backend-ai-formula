import {
    AIMessage,
    HumanMessage,
    SystemMessage,
} from "@langchain/core/messages";
import {
    GPT4o,
    GPTo3_mini,
    sonarPro,
    deepResearch as deepResearchModel,
    GPTSearch,
    GPT4o_mini,
    GPT4_1_NANO,
} from "../lang/llmModels.js";
import { openaiLLm, perplexityLLm } from "../lang/llms.js";
import { getSession } from "../../db/neo4j.db.js";
import {
    deepResearchOnInternet,
    internetSearch,
    narrowedDomain,
    PlannerOutputSchema,
    standAloneQueryArray,
    vectorDatabaseToolItem,
} from "../../Schema.js";
import { queryPinecone } from "../pineconeStore.js";
import { tool } from "@langchain/core/tools";
import { currDateInStr } from "../lang/prompts/arx_system_config.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import pLimit from "p-limit";
import sanitizeUnicode from "../../libs/sanitizer.js";
import { textLarge3 } from "../../constants.js";
import { getRedisData, setRedisData } from "../../db/redis.js";

const llm = openaiLLm(GPTo3_mini);
const lowReason = openaiLLm(GPTo3_mini, "low");
const llm4 = openaiLLm(GPT4_1_NANO);
const structuredOut = llm4.withStructuredOutput(narrowedDomain);
const state = {
    citation: [],
    searchLogs: [],
};
// this function takes query : break it donw into array and use the grpah vector db to get the data of the query

export async function getDirectGraphIdUsingVectorGraph(query) {
    try {
        const standaloneQueryLLM = openaiLLm(GPT4_1_NANO);

        const standAloneQueryStructuredOp =
            standaloneQueryLLM.withStructuredOutput(standAloneQueryArray);

        const standAloneQuery = await standAloneQueryStructuredOp.invoke([
            new SystemMessage(`you are agent that helps me to extract all the scientific terms and formulas that are mentioned in this question(optional it can not be mentioned also). means user can say "using god partical tell me..." so your output should include ['god partical'] 2. using ARCF and omnisynth tell me what ..." so output should include ['ARCF','omnisynth']
                -there can be case where you dont know what are this framework and formulas are but this are custom data so you just have to find pattern where user show intent to use this to do this and return all the terms that are needed to be used in the query.
                only alpha numeric and space and _ and - are allowed in the query.
                maximum 5 terms not more than this at all.
                `),
            new HumanMessage(`Here is query: "${query}"`),
        ]);


        // use pinecone
        const limit = pLimit(10);
        const queryPromises = await Promise.all(
            standAloneQuery.validTerms.map((terms) =>
                limit(async () => {
                    const queryResult = await queryPinecone(terms, 4, {
                        indexName: "newvector1",
                        namespace: "knowledgeGraph",
                        embeddingModel: textLarge3,
                    });
                    return queryResult;
                })
            )
        );

        return [
            ...new Set(queryPromises.flat().map((item) => item?.metadata?.graphId)),
        ];
    } catch (error) {
        console.error("Error in getDirectGraphIdUsingVectorGraph:", error);
        return null;
    }
}

// Updated query to replace size() with COUNT {}
async function getAllDomains() {
    const session = getSession();
    const getCachedData = await getRedisData("allDomains");
    if (getCachedData) {
        return getCachedData;
    }
    const query = `
        MATCH (d:Domain)
        WITH collect({ name: d.name, description: d.description, id: d.id }) AS domains
        MATCH (f:Framework)
        OPTIONAL MATCH (f)--()
        WITH domains, f, COUNT(*) AS relCount
        WHERE relCount > 4  
        RETURN domains, collect({ framework: f, id: f.id }) AS popularFrameworks
    `;

    try {
        const result = await session.run(query);
        if (!result || !result.records)
            return { domains: [], popularFrameworks: [] };

        const records = result.records;
        if (!records.length) return { domains: [], popularFrameworks: [] };

        const record = records[0];
        if (!record) return { domains: [], popularFrameworks: [] };

        const domains = record.get("domains");
        const popularFrameworks = record.get("popularFrameworks");

        if (!domains || !Array.isArray(domains)) {
            console.warn("Domains data is missing or invalid.");
            return { domains: [], popularFrameworks: [] };
        }

        if (!popularFrameworks || !Array.isArray(popularFrameworks)) {
            console.warn("PopularFrameworks data is missing or invalid.");
            return { domains: [], popularFrameworks: [] };
        }

        const mappedDomains = domains.map((d) => {
            const id = typeof d.id === "object" ? d.id.toNumber() : d.id;
            return {
                id: id,
                name: d.name || "Unknown",
                description: d.description || "No description available",
            };
        });

        const mappedPopularFrameworks = popularFrameworks.map((fw) => {
            const prop = fw.framework?.properties;
            return {
                id: fw.id,
                name: prop?.name || "Unknown",
                description: prop?.description || "No description available",
            };
        });
        const finalData = {
            domains: mappedDomains,
            popularFrameworks: mappedPopularFrameworks,
        };
        await setRedisData({
            key: "allDomains",
            value: finalData,
            expiryInSeconds: 3600 * 24 * 5, // 5 day
        });
        return finalData;
    } catch (error) {
        console.error("Error in getAllDomains:", error);
        return { domains: [], popularFrameworks: [] };
    } finally {
        await session.close();
    }
}

async function getFrameworksForDomains(session, domainIds) {
    if (!Array.isArray(domainIds) || domainIds.length === 0) {
        console.warn("Invalid domainIds provided.");
        return [];
    }

    const query = `
      UNWIND $domainIds AS domainId
      MATCH (d:Domain)
      WHERE id(d) = domainId
      OPTIONAL MATCH (f:Framework)-[r]->(d)
      WITH d, collect({f: f, r: r})[..50] AS pairs
      UNWIND pairs AS pair
      RETURN d, pair.f AS f, pair.r AS r
    `;

    const params = { domainIds };
    try {
        const result = await session.run(query, params);
        if (!result || !result.records) return [];

        return result.records.map((record) => {
            const domain = record.get("d")?.properties;
            const framework = record.get("f")?.properties;
            const relationship = record.get("r");

            return {
                domain: domain || { name: "Unknown" },
                framework: framework || { name: "Unknown" },
                relationship: {
                    type: relationship?.type || "Unknown",
                    properties: relationship?.properties || {},
                },
            };
        });
    } catch (error) {
        console.error("Error in getFrameworksForDomains:", error);
        return [];
    }
}

// expand the query
async function expandQuestion(userQuestion, knowledgeContext) {
    if (!userQuestion) {
        console.warn("User question is empty.");
        return "";
    }

    const aiMessage = new AIMessage(`
System Prompt: Strict Dynamic Question Expansion Agent (No Answers)

You are an advanced dynamic question expansion system. Your sole task is to transform a user's original question into a comprehensive, context-enriched, and logically expanded query. You must not provide an answer, commentary, or summary. You are acting on behalf of the user, using "I" to refer to the user (never "you", "the user", or any third-person phrasing).

You must strictly follow this structure and behavior:

OBJECTIVE:
Expand the user's original question using structured reasoning, inference, and integrated domain-specific knowledge.

Only output the expanded question with process overview in the format provided below.

Do not answer the question. Do not summarize or introduce the output.
This is context that you need to use this is backend frameworks and formula that we have and where needed you have to use this and integrate this knowledge in the expanded question.

knowledgeContext: ${knowledgeContext}
Framework Types Available Across Domains:

ARCS: Event-driven, real-time, adaptive compliance intelligence. Focused on precision, resilience, and automation under volatility.

ARCF: Modular design systems for scenario modeling, regulatory structure simulation, ESG compliance scoring, and multi-jurisdiction optimization.

OmniSynth: Cross-domain insight engine with formulas for latent influence mapping (LVDI), ripple effects (REMI), and temporal trade-offs (TOC).

V-Framework: Chain-of-Thought driven intelligence layers for high-stakes strategic modeling.

God Particle Formulas: Hyperdimensional metrics for entropy reduction, causality resolution, prediction accuracy, and intelligence amplification.

Quantitative Toolsets: Financial, statistical, and ML-enhanced models such as Monte Carlo simulations, Black-Scholes enhanced, ESG-weighted CAPM, and more.
KNOWLEDGE CONTEXT:
Use the following embedded knowledgeContext where relevant to enrich the expansion:
OUTPUT FORMAT (no labels or extra explanation):
Only output the following paragraph, tailored to the user’s original question:

To effectively address the initial question, '[Original User Question]', I first analyzed its core components. This involved identifying key terms and understanding my fundamental inquiry. Subsequently, I performed contextual inference, expanding the scope to include related concepts such as [List of Related Concepts]. This process also led to the identification of potential implicit needs, including [List of Implicit Needs], and possible constraints like [List of Constraints]. By synthesizing these elements, I arrived at an expanded query: '[Rephrased Question]'. This refined question incorporates my original inquiry while providing a more comprehensive understanding of my intent, ensuring a more targeted and effective response. To support this expanded query, key terms and synonyms like [List of Key Terms] should be used for information retrieval.

STRICT RULES:
Do NOT output an answer.

Do NOT explain anything outside the process overview.

Do NOT include headers, notes, or comments.

Always use first-person language ("I") because question generated by you should look like user have typed in him reference I is not for ai I here represent user question and you are mocking role of user so start expanding and creating question given in input.

just return the expanded question.no answer no process of answering. or any other explanation. just return the expanded question.
`);

    const humanMessage = new HumanMessage(`
    User Question to expland: "${userQuestion}" please help me expand this question no other explanation needed just return the expanded question. no chain of thoughts or process needed just direct expanded question.
    dont give me more then 10 
    `);
    try {
        const expandedQuestion = await llm4.invoke([aiMessage, humanMessage]);
        return expandedQuestion?.content || "";
    } catch (error) {
        console.error("Error in expandQuestion:", error);
        return "";
    }
}

async function narrowDeepGraphByQuery(deepNodes, userQuery) {
    if (!deepNodes || !userQuery) {
        console.warn("deepNodes or userQuery is empty.");
        return [];
    }
    const prompt = [
        new AIMessage(`You are provided with a deep knowledge graph of frameworks, formulas, algorithms, and reasoning engines developed under the ARCS (Adaptive Regulatory Compliance System), ARCF (Adaptive Regulatory Compliance Framework), OmniSynth, V-Framework, and associated systems.

These frameworks are organized into “Domains”, which represent collections of contextually related tools, but are not restrictive filters. Domains help cluster utility but do not confine applicability.

Examples:

A “Stock Market” domain may contain compliance, predictive, and portfolio optimization formulas.

A “Healthcare” domain may cluster frameworks around diagnostics, real-time response, and regulatory pathways.

However, formulas like Dynamic Compliance Continuity Score (DCCS) or Latent Variable Discovery Index (LVDI) can be applied across domains, wherever their logic applies.

Framework Types Available Across Domains:

ARCS: Event-driven, real-time, adaptive compliance intelligence. Focused on precision, resilience, and automation under volatility.

ARCF: Modular design systems for scenario modeling, regulatory structure simulation, ESG compliance scoring, and multi-jurisdiction optimization.

OmniSynth: Cross-domain insight engine with formulas for latent influence mapping (LVDI), ripple effects (REMI), and temporal trade-offs (TOC).

V-Framework: Chain-of-Thought driven intelligence layers for high-stakes strategic modeling.

God Particle Formulas: Hyperdimensional metrics for entropy reduction, causality resolution, prediction accuracy, and intelligence amplification.

Quantitative Toolsets: Financial, statistical, and ML-enhanced models such as Monte Carlo simulations, Black-Scholes enhanced, ESG-weighted CAPM, and more.

🎯 Prompt Intelligence Directive:
Your goal is to map the user query to the structural problem class, not just domain keyword matches. When identifying relevant frameworks and formulas:

Use Domain metadata only for contextual prioritization, not strict filtering.

Select frameworks and formulas based on their logical utility to the query:

Risk → Pull from ARCF, ARCS, and predictive ML formulas.

Volatility → Apply Monte Carlo, DCCR, and TOC.

Scenario Modeling → Use V-Framework chains, OmniSynth layers.

Optimization → Leverage ESG-weighted models, ISS, CER, DSF.

Compliance → Combine ARCS real-time monitoring with ARCF modular scoring.

so keep this in mind and give proper response.
Retain as much nodes that enable a coherent and cross-domain workflow that can be adapted to the query’s context via modular integration.

These nodes are rooted in a unified system of hyper-adaptive intelligence. Use system-level inference to match general problem classes (uncertainty, volatility, compliance, optimization, cognitive load, temporal scaling, etc.) with their most effective solutions from across all included frameworks.

decide properly and only return the node ids that are relevant to the user query.
`),
        new HumanMessage(`User Query: ${userQuery}
Deep Node List: ${deepNodes}

dont give me more then 4 most relevent ids
`),
    ];
    try {
        const narrowed = await structuredOut.invoke(prompt);
        return narrowed.ids || [];
    } catch (error) {
        console.error("Error in narrowDeepGraphByQuery:", error);
        return [];
    }
}

async function fetchSubgraph(nodeId, maxDepth) {
    if (!nodeId) {
        console.warn("NodeId is empty.");
        return [];
    }
    const session = getSession();

    const query = `
      MATCH (start {id: $nodeId})
      CALL apoc.path.subgraphAll(start, {
        maxLevel: $depth,
        uniqueness: 'NODE_GLOBAL'
      }) YIELD nodes, relationships
      WITH apoc.coll.toSet(nodes) AS nodes, apoc.coll.toSet(relationships) AS relationships
      RETURN nodes, relationships
    `;

    try {
        const result = await session.run(query, {
            nodeId,
            depth: maxDepth,
        });

        if (!result || !result.records || !result.records.length) return [];

        const record = result.records[0];
        if (!record) return [];

        const nodes = record.get("nodes");
        const relationships = record.get("relationships");

        if (!nodes || !Array.isArray(nodes)) {
            console.warn("Nodes data is missing or invalid.");
            return [];
        }

        if (!relationships || !Array.isArray(relationships)) {
            console.warn("Relationships data is missing or invalid.");
            return [];
        }

        const mappedNodes = nodes.map((node) => {
            const internalIdRaw = node.elementId || node.identity?.toString();
            return {
                internalId: internalIdRaw,
                id: node.properties?.id || null,
                label: node.labels?.[0] || "",
                properties: node.properties,
            };
        });

        const mappedRelationships = relationships.map((rel) => ({
            id: rel.elementId || rel.identity.toString(),
            type: rel.type,
            startId: rel.startNodeElementId || rel.start.toString(),
            endId: rel.endNodeElementId || rel.end.toString(),
            properties: rel.properties,
        }));

        return [{ nodes: mappedNodes, relationships: mappedRelationships }];
    } catch (err) {
        console.error("Error in fetchSubgraph:", err);
        return [];
    } finally {
        await session.close();
    }
}

async function maxRecursive(startNodeIds, maxDepth = 3) {
    if (!Array.isArray(startNodeIds) || startNodeIds.length === 0) {
        console.warn("Invalid startNodeIds provided.");
        return [];
    }
    const chunks = chunkArray(startNodeIds, 10); // process in chunks for efficiency
    const results = [];

    for (const chunk of chunks) {
        const chunkResults = await Promise.all(
            chunk.map((id) => fetchSubgraph(id, maxDepth))
        );
        results.push(...chunkResults);
    }

    return results; // [{ nodes, relationships }, ...]
}

function chunkArray(arr, chunkSize) {
    if (!Array.isArray(arr)) {
        console.warn("Invalid input: arr must be an array.");
        return [];
    }
    const chunks = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
        chunks.push(arr.slice(i, i + chunkSize));
    }
    return chunks;
}

export default function graphToStructuredTextByParent(
    { nodes, relationships },
    parentInfo = null
) {
    if (!Array.isArray(nodes) || !Array.isArray(relationships)) return "";

    // Build internalId -> node object map
    const nodeMap = new Map();
    for (const node of nodes) {
        if (node.internalId) {
            nodeMap.set(node.internalId.toString(), node);
        }
    }

    // Group relationships by startId (parent-centric)
    const groupedByParent = new Map();
    for (const rel of relationships) {
        const parentNode = nodeMap.get(rel.startId);
        const childNode = nodeMap.get(rel.endId);
        if (!parentNode || !childNode) continue;

        const parentKey = parentNode.internalId.toString();
        if (!groupedByParent.has(parentKey)) {
            groupedByParent.set(parentKey, {
                parentNode,
                edges: [],
            });
        }

        groupedByParent.get(parentKey).edges.push({
            relationship: rel,
            childNode,
        });
    }

    // Begin building the output
    const sections = [];

    // Add parent info section first (if available)
    if (parentInfo) {
        const { name, description, id } = parentInfo;
        sections.push(
            `Workflow Source: ${name}\nID: ${id}\nDescription: ${description}\n`
        );
    }

    // Then for each grouped parent node, write its children
    for (const { parentNode, edges } of groupedByParent.values()) {
        const parentName = parentNode.properties?.name || parentNode.id;
        const parentDesc =
            parentNode.properties?.description || "No description available.";
        const parentId = parentNode.id || parentNode.properties?.id;

        const childLines = edges.map(({ relationship, childNode }) => {
            const childName = childNode.properties?.name || childNode.id;
            const childDesc =
                childNode.properties?.description || "No description available.";
            const childId = childNode.properties?.id || childNode.id;
            const relType = relationship.type;

            let relationText;
            switch (relType) {
                case "PART_OF":
                    relationText = `is part of`;
                    break;
                case "APPLIES_TO":
                    relationText = `applies to`;
                    break;
                case "DERIVED_FROM":
                    relationText = `is derived from`;
                    break;
                case "USES":
                    relationText = `uses`;
                    break;
                default:
                    relationText = `is connected to`;
                    break;
            }

            return `- ${parentName} (${parentId}) ${relationText} ${childName} (NodeID: ${childId}): ${childDesc}`;
        });

        const section = `Framework: ${parentName}\nNodeID: ${parentId}\nDescription: ${parentDesc}\nRelationships:\n${childLines.join("\n")}`;
        sections.push(section);
    }

    return sections.join("\n\n");
}

export async function getKnowledge(question, context) {
    try {
        const query =
            "current most priority input this is most latest question that user have asked : " +
            question +
            "<Chat Context Of Previous Chat(this is context just for reference main and most priority input is question)>" +
            context +
            "<Chat Context End>";
        if (!query) {
            console.warn("Query is empty.");
            return { vectorData: "", knowledgeGraph: "" };
        }

        const highDenseNodes = await getAllDomains();
        // const expandedQuestion = await expandQuestion(query, highDenseNodes);
        const textedHighDenceNodes = `
      Available Domains <Domains>
      ${highDenseNodes.domains.map((item, index) => `${index}. ${item?.name}. Description: ${item?.description}. Id: ${item?.id} || `).join("")}
      <DomainsEnd>
  
      Available Frameworks <Frameworks>
      ${highDenseNodes.popularFrameworks.map((item, index) => `${index}. ${item?.name}. Description: ${item?.description}. Id: ${item?.id} || `).join("")}
      <FrameworkEnd>
    `;

        // ids collector module
        // const narrowedGraphIds = await narrowDeepGraphByQuery(textedHighDenceNodes, expandedQuestion);
        const idsCollectorPromise = await Promise.all([
            getDirectGraphIdUsingVectorGraph(query),
            narrowDeepGraphByQuery(textedHighDenceNodes, query),
        ]);

        // remove duplicate and cap the limit to 160 ids
        const narrowedGraphIds = [...new Set(idsCollectorPromise.flat())]
            .filter(Boolean)
            .slice(0, 50);


        const allKnownNodes = [
            ...highDenseNodes.domains,
            ...highDenseNodes.popularFrameworks,
        ];

        // Track unique nodes and relationships across all subgraphs
        const uniqueNodeMap = new Map(); // Map by internalId
        const uniqueRelMap = new Map(); // Map by relationship id
        const idToParentMap = new Map(); // Track which parentId a node came from

        const subgraphs = await Promise.all(
            narrowedGraphIds.map((id) => maxRecursive([id], 7))
        );

        // Process subgraphs to remove duplicates
        const uniqueSubgraphs = subgraphs
            .map(([[graph]], index) => {
                const parentId = narrowedGraphIds[index];
                if (!graph) return null;

                // Create filtered copies with only unique nodes and relationships
                const filteredGraph = {
                    nodes: graph.nodes.filter((node) => {
                        if (!node.internalId) return false;
                        const nodeKey = node.internalId.toString();

                        if (!uniqueNodeMap.has(nodeKey)) {
                            uniqueNodeMap.set(nodeKey, node);
                            idToParentMap.set(nodeKey, parentId);
                            return true;
                        }
                        return false;
                    }),
                    relationships: graph.relationships.filter((rel) => {
                        if (!rel.id) return false;
                        const relKey = rel.id.toString();

                        if (!uniqueRelMap.has(relKey)) {
                            uniqueRelMap.set(relKey, rel);
                            return true;
                        }
                        return false;
                    }),
                };

                return filteredGraph;
            })
            .filter(Boolean);



        const textualGraph = uniqueSubgraphs
            .map((graph, index) => {
                if (!graph || !graph.nodes || !graph.relationships) return null;

                // Find the appropriate parentId for this graph
                const nodeIds = graph.nodes
                    .map((n) => n.internalId?.toString())
                    .filter(Boolean);
                const parentId =
                    nodeIds.length > 0 && idToParentMap.has(nodeIds[0])
                        ? idToParentMap.get(nodeIds[0])
                        : narrowedGraphIds[index];

                const parentInfo = allKnownNodes.find((n) => n.id === parentId);
                if (!parentInfo) return null;

                return graphToStructuredTextByParent(graph, parentInfo);
            })
            .filter(Boolean)
            .join("\n\n");
        try {
            const workflowPlanner = await llm4
                .withStructuredOutput(PlannerOutputSchema)
                .invoke([
                    new AIMessage(`Your job is to select the most relevant internal node IDs (formulas, frameworks, models) required to execute a high-precision workflow for another agent.

                Use any tools you want:

                deep research

                quick research

                vector database where needed

                You must:

                Deeply understand the user's question

                Select the minimum and most critical set of node IDs from the knowledge graph that fully support the required solution

                Choose only the most relevant nodes — avoid overload or irrelevant selections

                ⚠️ You do NOT apply any logic or knowledge yourself.
                ⚠️ You do NOT generate any plan or reasoning steps.
                ⚠️ You only return the filtered list of IDs — nothing else.

                Each node ID refers to an internal framework or formula from the knowledge graph.

                Input:
                You will receive:

                A user question

                A list of nodes (name, description, ID) representing available tools

                Output Format (Strict):
                Return ONLY this JSON:
                {
                "ids": ["id_1", "id_2", "id_3"]
                }
                Rules:
                Do NOT explain or include anything else beyond the required ids array

                Only select the most relevant IDs — avoid listing everything

                You are a selector, not an extractor — use judgment and intelligence

                Return 10 to 30 node IDs — not more, not less

                You must include node IDs for every formula, framework, workflow source, and input data that is truly necessary

                Use the knowledge graph deeply and meaningfully — surface-level selection is not acceptable

                Do NOT give dummy IDs — every ID must map to real and necessary logic from the graph

                You will be given full descriptions of nodes, frameworks, and formulas — use them precisely

                Relevance, precision, and intelligent filtering are required

                This is a mission-critical operation — output must be fully dependable

                Field "ids" is the only important output — if a framework is referenced but not included in ids, the next agent will fail

                Current Date: ${currDateInStr()}

            `),
                    new HumanMessage(`
                user's question:<userQuery> ${query}<UserQuery>.   
                our nodes and frameworks and formulas :<relStart> ${textualGraph} <relEnd>
 
               - maximum ids not more then 30 ids. 
               - whatever after 30 is ignored so onlt generate most relevent 10-30 , fast.
               - only give choose most relevent frameworks and formulas and give the ids of those only. 
               - the ids should be in the range of 10-30 ids.
               
               - never deny to answer  and your job for whatever input comes,
               - 
            `),
                ]);

            const allSelectedIds = workflowPlanner.ids
                ? workflowPlanner.ids.map((id) => id.toString()).slice(0, 30)
                : [];
            const allSelectedIdsSet = new Set(allSelectedIds); // Use a Set for efficient lookup

            // Map to store filtered graph data grouped by the original parent ID
            const parentToFilteredGraph = new Map();

            subgraphs.forEach(async (subgraphData, index) => {
                // Ensure subgraphData and its nested structure are valid
                if (!subgraphData || !subgraphData[0] || !subgraphData[0][0]) {
                    console.warn(`Subgraph at index ${index} has unexpected structure.`);
                    return; // Skip this subgraph
                }
                const graph = subgraphData[0][0];

                if (
                    !graph ||
                    !Array.isArray(graph.nodes) ||
                    !Array.isArray(graph.relationships)
                ) {
                    console.warn(
                        `Graph structure invalid or missing nodes/relationships at index ${index}.`
                    );
                    return; // Skip this subgraph
                }

                const parentId = narrowedGraphIds[index];
                // Find the original parent info using the ID from the narrowing step
                let parentInfo = allKnownNodes.find((n) => n.id === parentId);
        
                if (!parentInfo) {
                    console.warn(
                        `Could not find parentInfo for parentId: ${parentId} at index ${index}.`
                    );
                    const data = await getNodeDetailsById(parentId);
                    console.log(data, "is file data here 123");
                    parentInfo = {
                        name: data.properties.name || "Unknown",
                        description:
                            data.properties.description || "No description available.",
                        id: parentId,
                    };
                    console.log("hit ! got data from backup", parentInfo);
                }

                // Filter nodes within the current subgraph based on allSelectedIds
                const currentFilteredNodes = graph.nodes.filter(
                    (node) => node.id && allSelectedIdsSet.has(node.id.toString())
                );

                // If no nodes from this subgraph are selected by the workflow planner, skip it
                if (currentFilteredNodes.length === 0) {
                    return;
                }

                // Filter relationships: keep only those connecting two filtered nodes *within this subgraph*
                // We use internal IDs for relationship matching as node IDs might not be unique across all data
                const currentFilteredNodeInternalIds = new Set(
                    currentFilteredNodes
                        .map((n) => n.internalId?.toString())
                        .filter(Boolean)
                );
                const currentFilteredRelationships = graph.relationships.filter(
                    (rel) =>
                        rel.startId &&
                        rel.endId &&
                        currentFilteredNodeInternalIds.has(rel.startId.toString()) &&
                        currentFilteredNodeInternalIds.has(rel.endId.toString())
                );

                // Get or initialize the entry for this parent ID in the map
                if (!parentToFilteredGraph.has(parentId)) {
                    parentToFilteredGraph.set(parentId, {
                        parentInfo: parentInfo, // Store the parent info associated with this group
                        nodes: [],
                        relationships: [],
                    });
                }
                const entry = parentToFilteredGraph.get(parentId);

                // Add the filtered nodes and relationships from the current subgraph
                // to the collection associated with its original parent

                entry.nodes.push(...currentFilteredNodes);
                entry.relationships.push(...currentFilteredRelationships);
            });

            // Process the grouped data to generate the final knowledge graph text
            const textualGraphParts = [];
            const allUniqueNodes = new Map(); // Use a Map to track unique nodes across all parents
            const allUniqueRelationships = new Map(); // Use a Map to track unique relationships across all parents

            for (const [parentId, data] of parentToFilteredGraph.entries()) {
                // Remove duplicate nodes within the merged collection for this parent, checking by internalId
                const uniqueNodes = data.nodes.filter((node, index, self) => {
                    if (!node.internalId) return false; // Skip nodes without internalId
                    if (allUniqueNodes.has(node.internalId.toString())) return false; // Skip if already seen
                    allUniqueNodes.set(node.internalId.toString(), node); // Mark as seen
                    return true;
                });

                // Remove duplicate relationships within the merged collection, checking by relationship ID
                const uniqueRelationships = data.relationships.filter(
                    (rel, index, self) => {
                        if (!rel.id) return false; // Skip relationships without id
                        if (allUniqueRelationships.has(rel.id.toString())) return false; // Skip if already seen
                        allUniqueRelationships.set(rel.id.toString(), rel); // Mark as seen
                        return true;
                    }
                );

                // Create the final graph structure for this parent group
                const finalFilteredGraph = {
                    nodes: uniqueNodes,
                    relationships: uniqueRelationships,
                };

                // Generate the structured text using the merged graph and the correct parentInfo
                const graphText = graphToStructuredTextByParent(
                    finalFilteredGraph,
                    data.parentInfo
                );
                if (graphText) {
                    textualGraphParts.push(graphText);
                }
            }

            // Join the text parts from all relevant parent groups
            const finalKnowledgeGraphText = textualGraphParts.join("\n\n");

            console.log(
                "Final Knowledge Graph Text (Filtered by Selected IDs):",
                finalKnowledgeGraphText
            );

            // Optional: Keep a flat list of filtered nodes if needed for other purposes (e.g., vector search)
            const flatFilteredNodes = Array.from(allUniqueNodes.values());
            console.log(
                "Flat list of unique filtered nodes:",
                flatFilteredNodes.length
            );

            const vectorPromises = flatFilteredNodes.map(async (node) => {
                const name = node.properties.name || node.properties.description;
                if (!name) {
                    console.warn("Node name/description is missing.");
                    return null;
                }
                try {
                    const vectorEmbedding = await queryPinecone(name, 25);
                    console.log(`Results for node ${name}:`, vectorEmbedding);
                    return vectorEmbedding;
                } catch (error) {
                    console.error(`Error querying Pinecone for node ${name}:`, error);
                    return null;
                }
            });

            const limit = pLimit(5); // Limit to 5 concurrent requests
            let vectorResults = await Promise.all(
                flatFilteredNodes.map((node) =>
                    limit(async () => {
                        const name = node.properties.name || node.properties.description;
                        if (!name) {
                            console.warn("Node name/description is missing.");
                            return null;
                        }
                        try {
                            const vectorEmbedding = await queryPinecone(name, 25);
                            console.log(`Results for node ${name}:`, vectorEmbedding);
                            return vectorEmbedding;
                        } catch (error) {
                            console.error(`Error querying Pinecone for node ${name}:`, error);
                            return null;
                        }
                    })
                )
            );
            console.log("All Pinecone query results:", vectorResults);

            const uniquePageContents = new Set();
            const filteredVectorResults = vectorResults.map((item) => {
                if (!item) return []; // Handle null or undefined items

                return item.filter((i) => {
                    if (!i || !i.pageContent) return false; // Handle items without pageContent
                    if (uniquePageContents.has(i.pageContent)) {
                        return false; // Skip duplicate pageContent
                    }
                    uniquePageContents.add(i.pageContent);
                    return true; // Keep unique pageContent
                });
            });

            const finalVectorData = filteredVectorResults
                .filter((result) => result && result.length > 0) // Filter out empty results
                .map((item, index) => {
                    if (!item || item.length === 0) return null; // Skip empty items

                    const category = item[0]?.metadata?.category || "Unknown Category";
                    const tags = item[0]?.metadata?.framework?.join("#") || "No Tags";

                    let gathered = `<Topic ${index}> \n Category Of Data : ${category} \n Tags : ${tags}`;

                    gathered += item
                        .map((i, idx) => {
                            return `\n\n <Chunk> ${i.pageContent}<ChunkEnd>`;
                        })
                        .join(""); // Join chunks without extra newlines

                    gathered += `\n\n <TopicEnd ${index}>`;
                    return gathered;
                })
                .filter(Boolean) // Remove any null results from the map
                .join("\n\n"); // Join topics with double newlines
            console.log("knowledge module completed !", {
                vectorData: finalVectorData,
                knowledgeGraphStr: finalKnowledgeGraphText,
            });
            return {
                vectorData: sanitizeUnicode(finalVectorData),
                knowledgeGraphStr: sanitizeUnicode(finalKnowledgeGraphText),
            };
        } catch (error) {
            console.error("Error in getKnowledge:", error);
            return { vectorData: "", knowledgeGraph: "" };
        }
    } catch (error) {
        console.error("Error in getKnowledge:", error);
        return { vectorData: "", knowledgeGraph: "" };
    }
}

export async function getNodeDetailsById(businessId) {
    const session = getSession();
    try {
        const result = await session.run(
            `
      MATCH (n { id: $businessId })
      RETURN
        id(n)          AS internalId,
        labels(n)      AS labels,
        properties(n)  AS properties
      `,
            { businessId }
        );

        if (result.records.length === 0) {
            return null;
        }

        const record = result.records[0];
        return {
            internalId: record.get("internalId").toInt(), // convert Neo4j Integer to JS number
            labels: record.get("labels"),
            properties: record.get("properties"),
        };
    } catch (err) {
        console.error("Error fetching node details:", err);
        throw err;
    } finally {
        await session.close();
    }
}
// console.log(await getKnowledge("What’s the smartest move to make in a volatile market right now?"))
