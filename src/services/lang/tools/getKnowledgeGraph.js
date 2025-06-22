// import { tool } from "@langchain/core/tools";
// import graphToStructuredTextByParent, { getAllDomains, getDirectGraphIdUsingVectorGraph, narrowDeepGraphByQuery, maxRecursive, getNodeDetailsById, } from "../../knowledge/getKnowledgeModule.js";
// import { getKnowledgeGraphToolSchemaDefination } from "./toolSchemaDefination.js";
// import { currDateInStr } from "../prompts/arx_system_config.js";
// import { AIMessage, HumanMessage } from "@langchain/core/messages";
// import { PlannerOutputSchema } from "../../../Schema.js";
// import { openaiLLm } from "../llms.js";
// import { GPT4_1 } from "../llmModels.js";

// /**
//  * Schema definition for the knowledge graph tool
//  */

// export default function getKnowledgeGraph(userContextObject) {
//     if (!userContextObject || !userContextObject.sessionId) {
//         return {
//             error: "Session ID is required to retrieve the knowledge graph."
//         }
//     }

//     const knowledgeGraphFn = userContextObject.wrapUserContext(async function (ctx, props) {
//         try {
//             const query = props.query;
//             const context = "";

//             console.time("Knowledge Graph Retrieval");
//             // Creating the full query with context
//             const fullQuery = "current most priority input this is most latest question that user have asked : " +
//                 query +
//                 "<Chat Context Of Previous Chat(this is context just for reference main and most priority input is question)>" +
//                 context +
//                 "<Chat Context End>";

//             // Get high-density nodes
//             const highDenseNodes = await getAllDomains();

//             // Format nodes for text processing
//             const textedHighDenseNodes = `
//                 Available Domains <Domains>
//                 ${highDenseNodes.domains.map((item, index) => `${index}. ${item?.name}. Description: ${item?.description}. Id: ${item?.id} || `).join("")}
//                 <DomainsEnd>
            
//                 Available Frameworks <Frameworks>
//                 ${highDenseNodes.popularFrameworks.map((item, index) => `${index}. ${item?.name}. Description: ${item?.description}. Id: ${item?.id} || `).join("")}
//                 <FrameworkEnd>
//             `;

//             // Collect IDs for the knowledge graph
//             const idsCollectorPromise = await Promise.all([
//                 getDirectGraphIdUsingVectorGraph(fullQuery),
//                 narrowDeepGraphByQuery(textedHighDenseNodes, fullQuery),
//             ]);

//             // Remove duplicates and limit to 50 IDs
//             const narrowedGraphIds = [...new Set(idsCollectorPromise.flat())]
//                 .filter(Boolean)
//                 .slice(0, 30);

//             // Combined nodes
//             const allKnownNodes = [
//                 ...highDenseNodes.domains,
//                 ...highDenseNodes.popularFrameworks,
//             ];

//             // Track unique nodes and relationships across subgraphs
//             const uniqueNodeMap = new Map();
//             const uniqueRelMap = new Map();
//             const idToParentMap = new Map();

//             // Get subgraphs for each ID
//             const subgraphs = await Promise.all(
//                 narrowedGraphIds.map((id) => maxRecursive([id], 4))
//             );

//             // Process subgraphs to remove duplicates
//             const uniqueSubgraphs = subgraphs
//                 .map(([[graph]], index) => {
//                     const parentId = narrowedGraphIds[index];
//                     if (!graph) return null;

//                     // Create filtered copies with only unique nodes and relationships
//                     const filteredGraph = {
//                         nodes: graph.nodes.filter((node) => {
//                             if (!node.internalId) return false;
//                             const nodeKey = node.internalId.toString();

//                             if (!uniqueNodeMap.has(nodeKey)) {
//                                 uniqueNodeMap.set(nodeKey, node);
//                                 idToParentMap.set(nodeKey, parentId);
//                                 return true;
//                             }
//                             return false;
//                         }),
//                         relationships: graph.relationships.filter((rel) => {
//                             if (!rel.id) return false;
//                             const relKey = rel.id.toString();

//                             if (!uniqueRelMap.has(relKey)) {
//                                 uniqueRelMap.set(relKey, rel);
//                                 return true;
//                             }
//                             return false;
//                         }),
//                     };

//                     return filteredGraph;
//                 })
//                 .filter(Boolean);

//             // Create the textual graph
//             const textualGraph = uniqueSubgraphs
//                 .map((graph, index) => {
//                     if (!graph || !graph.nodes || !graph.relationships) return null;

//                     // Find the appropriate parentId for this graph
//                     const nodeIds = graph.nodes
//                         .map((n) => n.internalId?.toString())
//                         .filter(Boolean);
//                     const parentId =
//                         nodeIds.length > 0 && idToParentMap.has(nodeIds[0])
//                             ? idToParentMap.get(nodeIds[0])
//                             : narrowedGraphIds[index];

//                     const parentInfo = allKnownNodes.find((n) => n.id === parentId);
//                     if (!parentInfo) return null;

//                     return graphToStructuredTextByParent(graph, parentInfo);
//                 })
//                 .filter(Boolean)
//                 .join("\n\n");

//             const llm = openaiLLm(GPT4_1)
//             const workflowPlanner = await llm
//                 .withStructuredOutput(PlannerOutputSchema)
//                 .invoke([
//                     new AIMessage(`Your job is to select the most relevant internal node IDs (formulas, frameworks, models) required to execute a high-precision workflow for another agent.

//                 Use any tools you want:

//                 deep research

//                 quick research

//                 vector database where needed

//                 You must:

//                 Deeply understand the user's question

//                 Select the minimum and most critical set of node IDs from the knowledge graph that fully support the required solution

//                 Choose only the most relevant nodes — avoid overload or irrelevant selections

//                 ⚠️ You do NOT apply any logic or knowledge yourself.
//                 ⚠️ You do NOT generate any plan or reasoning steps.
//                 ⚠️ You only return the filtered list of IDs — nothing else.

//                 Each node ID refers to an internal framework or formula from the knowledge graph.

//                 Input:
//                 You will receive:

//                 A user question

//                 A list of nodes (name, description, ID) representing available tools

//                 Output Format (Strict):
//                 Return ONLY this JSON:
//                 {
//                 "ids": ["id_1", "id_2", "id_3"]
//                 }
//                 Rules:
//                 Do NOT explain or include anything else beyond the required ids array

//                 Only select the most relevant IDs — avoid listing everything

//                 You are a selector, not an extractor — use judgment and intelligence

//                 Return 10 to 30 node IDs — not more, not less

//                 You must include node IDs for every formula, framework, workflow source, and input data that is truly necessary

//                 Use the knowledge graph deeply and meaningfully — surface-level selection is not acceptable

//                 Do NOT give dummy IDs — every ID must map to real and necessary logic from the graph

//                 You will be given full descriptions of nodes, frameworks, and formulas — use them precisely

//                 Relevance, precision, and intelligent filtering are required

//                 This is a mission-critical operation — output must be fully dependable

//                 Field "ids" is the only important output — if a framework is referenced but not included in ids, the next agent will fail

//                 Current Date: ${currDateInStr()}

//             `),
//                     new HumanMessage(`
//                 user's question:<userQuery> ${query}<UserQuery>.   
//                 our nodes and frameworks and formulas :<relStart> ${textualGraph} <relEnd>
 
//                - maximum ids not more then 80 ids. 
//                - whatever after 80 is ignored so onlt generate most relevent 10-30 , fast.
//                - only give choose most relevent frameworks and formulas and give the ids of those only. 
//                - the ids should be in the range of 10-80 ids.
               
//                - never deny to answer  and your job for whatever input comes,
//                - 
//             `),
//                 ]);

//             const allSelectedIds = workflowPlanner.ids
//                 ? workflowPlanner.ids.map((id) => id.toString()).slice(0, 30)
//                 : [];
//             const allSelectedIdsSet = new Set(allSelectedIds); // Use a Set for efficient lookup

//             // Map to store filtered graph data grouped by the original parent ID
//             const parentToFilteredGraph = new Map();

//             subgraphs.forEach(async (subgraphData, index) => {
//                 // Ensure subgraphData and its nested structure are valid
//                 if (!subgraphData || !subgraphData[0] || !subgraphData[0][0]) {
//                     console.warn(`Subgraph at index ${index} has unexpected structure.`);
//                     return; // Skip this subgraph
//                 }
//                 const graph = subgraphData[0][0];

//                 if (
//                     !graph ||
//                     !Array.isArray(graph.nodes) ||
//                     !Array.isArray(graph.relationships)
//                 ) {
//                     console.warn(
//                         `Graph structure invalid or missing nodes/relationships at index ${index}.`
//                     );
//                     return; // Skip this subgraph
//                 }

//                 const parentId = narrowedGraphIds[index];
//                 // Find the original parent info using the ID from the narrowing step
//                 let parentInfo = allKnownNodes.find((n) => n.id === parentId);

//                 if (!parentInfo) {
//                     console.warn(
//                         `Could not find parentInfo for parentId: ${parentId} at index ${index}.`
//                     );
//                     const data = await getNodeDetailsById(parentId);
//                     console.log(data, "is file data here 123");
//                     parentInfo = {
//                         name: data.properties.name || "Unknown",
//                         description:
//                             data.properties.description || "No description available.",
//                         id: parentId,
//                     };
//                     console.log("hit ! got data from backup", parentInfo);
//                 }

//                 // Filter nodes within the current subgraph based on allSelectedIds
//                 const currentFilteredNodes = graph.nodes.filter(
//                     (node) => node.id && allSelectedIdsSet.has(node.id.toString())
//                 );

//                 // If no nodes from this subgraph are selected by the workflow planner, skip it
//                 if (currentFilteredNodes.length === 0) {
//                     return;
//                 }

//                 // Filter relationships: keep only those connecting two filtered nodes *within this subgraph*
//                 // We use internal IDs for relationship matching as node IDs might not be unique across all data
//                 const currentFilteredNodeInternalIds = new Set(
//                     currentFilteredNodes
//                         .map((n) => n.internalId?.toString())
//                         .filter(Boolean)
//                 );
//                 const currentFilteredRelationships = graph.relationships.filter(
//                     (rel) =>
//                         rel.startId &&
//                         rel.endId &&
//                         currentFilteredNodeInternalIds.has(rel.startId.toString()) &&
//                         currentFilteredNodeInternalIds.has(rel.endId.toString())
//                 );

//                 // Get or initialize the entry for this parent ID in the map
//                 if (!parentToFilteredGraph.has(parentId)) {
//                     parentToFilteredGraph.set(parentId, {
//                         parentInfo: parentInfo, // Store the parent info associated with this group
//                         nodes: [],
//                         relationships: [],
//                     });
//                 }
//                 const entry = parentToFilteredGraph.get(parentId);

//                 // Add the filtered nodes and relationships from the current subgraph
//                 // to the collection associated with its original parent

//                 entry.nodes.push(...currentFilteredNodes);
//                 entry.relationships.push(...currentFilteredRelationships);
//             });

//             // Process the grouped data to generate the final knowledge graph text
//             const textualGraphParts = [];
//             const allUniqueNodes = new Map(); // Use a Map to track unique nodes across all parents
//             const allUniqueRelationships = new Map(); // Use a Map to track unique relationships across all parents

//             for (const [parentId, data] of parentToFilteredGraph.entries()) {
//                 // Remove duplicate nodes within the merged collection for this parent, checking by internalId
//                 const uniqueNodes = data.nodes.filter((node, index, self) => {
//                     if (!node.internalId) return false; // Skip nodes without internalId
//                     if (allUniqueNodes.has(node.internalId.toString())) return false; // Skip if already seen
//                     allUniqueNodes.set(node.internalId.toString(), node); // Mark as seen
//                     return true;
//                 });

//                 // Remove duplicate relationships within the merged collection, checking by relationship ID
//                 const uniqueRelationships = data.relationships.filter(
//                     (rel, index, self) => {
//                         if (!rel.id) return false; // Skip relationships without id
//                         if (allUniqueRelationships.has(rel.id.toString())) return false; // Skip if already seen
//                         allUniqueRelationships.set(rel.id.toString(), rel); // Mark as seen
//                         return true;
//                     }
//                 );

//                 // Create the final graph structure for this parent group
//                 const finalFilteredGraph = {
//                     nodes: uniqueNodes,
//                     relationships: uniqueRelationships,
//                 };

//                 // Generate the structured text using the merged graph and the correct parentInfo
//                 const graphText = graphToStructuredTextByParent(
//                     finalFilteredGraph,
//                     data.parentInfo
//                 );
//                 if (graphText) {
//                     textualGraphParts.push(graphText);
//                 }
//             }

//             // Join the text parts from all relevant parent groups
//             const finalKnowledgeGraphText = textualGraphParts.join("\n\n");

//             console.log(
//                 "Final Knowledge Graph Text (Filtered by Selected IDs):",
//                 finalKnowledgeGraphText
//             );
//             console.timeEnd("Knowledge Graph Retrieval");
//             return {
//                 knowledgeGraph: finalKnowledgeGraphText
//             };
//         } catch (error) {
//             console.error("Error in getKnowledgeGraph:", error);

//             return {
//                 error: "Knowledge graph retrieval failed",
//                 message: error.message
//             };
//         }
//     });

//     return tool(
//         knowledgeGraphFn,
//         getKnowledgeGraphToolSchemaDefination
//     );
// }