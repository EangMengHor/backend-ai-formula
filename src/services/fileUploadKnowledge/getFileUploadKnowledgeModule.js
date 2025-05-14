import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getFileSession } from "../../db/neo4jFileUploadInstance.db.js";
import { narrowedDomain } from "../../Schema.js";
import { GPT4_1 } from "../lang/llmModels.js";
import { openaiLLm } from "../lang/llms.js";
import { familyOfficeWorkflows, textAda002 } from "../../constants.js";
import graphToStructuredTextByParent from "../knowledge/getKnowledgeModule.js";
import pLimit from "p-limit";
import { queryPinecone } from "../pineconeStore.js";
import sanitizeUnicode from "../../libs/sanitizer.js";

const llm = openaiLLm(GPT4_1)


class FileUploadKnowledgeModule {
    constructor(sessionId, workflowId) {
        this.sessionId = sessionId;
        this.workflowId = workflowId;
        this.workflow = familyOfficeWorkflows.find(workflow => workflow.id === Number(workflowId));
        if (!this.workflow) {
            throw new Error(`Workflow with ID ${workflowId} not found`);
        }
        this.blueprint = null; // Initialize blueprint to null  
        this.cache = new Map(); // Initialize a cache for storing query results
    }

    async init() {
        const blueprint = await this.getKnowledgeBlueprint()
        this.blueprint = blueprint
        console.log("blueprint", blueprint)
    }

    async fileKnowledge(workflow) {
        const llm = openaiLLm(GPT4_1);
        try {
            let nodes = [];
            let rels = [];

            if (this.blueprint.size == "large") {
                const narrowerChain = llm.withStructuredOutput(narrowedDomain);
                const narrowedDomainResult = await narrowerChain.invoke([
                    new SystemMessage(`you will be given cluster names ,
                   end goal:
                   cluster will be given ,
                   you have to analyze the workflow and select most relevent cluster 
                    cluster here defined as group of nodes reprensed it 1 nodes
                    -means after you select cluster next ai agent can see all the nodes which are inside the cluster
                    - so if you feel that for this workflow step we need to have certain relevent cluster then select their ids                     
                    `),
                    new HumanMessage(`Here is your workflow and nodes 
                        Workflow:${workflow}
                        Cluster:${JSON.stringify(this.blueprint.cluster)}
                        you have to only select  id of the cluster and return that in array, id name must be exact no other name or dummy id.
                        minimum 1 cluster id is required. maximum 15 cluster id is allowed.
                        `)
                ])
                console.log("narrowedDomainResult", narrowedDomainResult);
                const data = await Promise.all(
                    narrowedDomainResult.ids.map(async item => {
                        const { nodes, relationships, totalNodes } = await this.getClusterData(item, 3);
                        return { nodes, relationships, totalNodes };
                    })
                );
                console.log("data", data);
                nodes = data.flatMap(item => item.nodes).slice(0, 160) || [];
                rels = data.flatMap(item => item.relationships) || [];
            }
            else {
                console.log("this is small blueprint", this.blueprint)
                nodes = this.blueprint.nodes || []
                rels = this.blueprint.relationships || []
            }

            const allUniqueNodes = new Map(); // Use a Map to track unique nodes across all parents
            const allUniqueRelationships = new Map(); // Use a Map to track unique relationships across all parents


            // get text structure
            const mappedNodes = nodes.map(n => ({
                internalId: String(n.id), // Renaming 'id' to 'internalId'
                labels: n.labels, // Keeping 'labels' as is
                properties: n.properties // Keeping 'properties' as is
            })).filter(i => !i.labels.includes("Session"));

            const mappedRelationships = rels.map(r => ({
                id: String(r.id), // Keeping 'id' as is
                type: r.type, // Keeping 'type' as is
                startId: String(r.startNode), // Renaming 'startNode' to 'startId'
                endId: String(r.endNode), // Renaming 'endNode' to 'endId'
                properties: r.properties // Keeping 'properties' as is
            }));

            const uniqueNodes = mappedNodes.filter((node) => {
                if (!node.internalId) return false;
                if (allUniqueNodes.has(node.internalId.toString())) return false;
                allUniqueNodes.set(node.internalId.toString(), node);
                return true;
            });

            const uniqueRelationships = mappedRelationships.filter((rel) => {
                if (!rel.id) return false;
                if (allUniqueRelationships.has(rel.id.toString())) return false;
                allUniqueRelationships.set(rel.id.toString(), rel);
                return true;
            });

            // Remove nodes with identical content
            const uniqueContentNodes = [];
            const contentSet = new Set();
            for (const node of uniqueNodes) {
                const content = node.properties.name || node.properties.description || "";
                if (!contentSet.has(content)) {
                    contentSet.add(content);
                    uniqueContentNodes.push(node);
                }
            }

            const finalFilteredGraph = {
                nodes: uniqueContentNodes,
                relationships: uniqueRelationships
            };

            const textGraph = graphToStructuredTextByParent(finalFilteredGraph)

            console.log(textGraph, "textGraph")

            // pinecone promisses 
            const limit = pLimit(5); // Limit to 5 concurrent requests
            let vectorResults = await Promise.all(
                mappedNodes.map(node => limit(async () => {
                    const name = node.properties.name || node.properties.description;
                    if (!name) {
                        console.warn("Node name/description is missing.");
                        return null;
                    }

                    // Check cache before querying Pinecone
                    if (this.cache.has(name)) {
                        console.log(`Cache hit for node ${name}`);
                        return this.cache.get(name);
                    }

                    try {
                        const vectorEmbedding = await queryPinecone(name, 10, {
                            indexName: "ai-formula-session-001",
                            namespace: this.sessionId,
                            embeddingModel: textAda002
                        });
                        console.log(`Results for node ${name}:`, vectorEmbedding);

                        // Store result in cache
                        this.cache.set(name, vectorEmbedding);
                        return vectorEmbedding;
                    } catch (error) {
                        console.error(`Error querying Pinecone for node ${name}:`, error);
                        return null;
                    }
                }))
            );
            const uniquePageContents = new Set();
            const filteredVectorResults = vectorResults.map(item => {
                if (!item) return []; // Handle null or undefined items

                return item.filter(i => {
                    if (!i || !i.pageContent) return false; // Handle items without pageContent
                    if (uniquePageContents.has(i.pageContent)) {
                        return false; // Skip duplicate pageContent
                    }
                    uniquePageContents.add(i.pageContent);
                    return true; // Keep unique pageContent
                });
            });

            const finalVectorData = filteredVectorResults
                .filter(result => result && result.length > 0) // Filter out empty results
                .map((item, index) => {
                    if (!item || item.length === 0) return null; // Skip empty items

                    let gathered = `<Topic ${index}>`;

                    gathered += item
                        .map((i, idx) => {
                            return `\n\n <Chunk> ${i.pageContent}<ChunkEnd>`;
                        })
                        .join(''); // Join chunks without extra newlines

                    gathered += `\n\n <TopicEnd ${index}>`;
                    return gathered;
                })
                .filter(Boolean) // Remove any null results from the map
                .join('\n\n'); // Join topics with double newlines
            console.log("knowledge module completed !", {
                vectorData: finalVectorData,
                knowledgeGraphStr: textGraph
            })
            console.log("All Pinecone query results:", vectorResults);
            console.log("data", {
                vectorData: sanitizeUnicode(finalVectorData),
                knowledgeGraphStr: sanitizeUnicode(textGraph),
            })
            return {
                vectorData: sanitizeUnicode(finalVectorData),
                knowledgeGraphStr: sanitizeUnicode(textGraph),
            }
        } catch (error) {
            console.error("Error fetching all files:", error);
            throw error;
        }
    }

    async getAllCluster(maxDepth = 5) {
        const session = getFileSession();
        try {
          // interpolate maxDepth directly into the query string
          const query = `
            MATCH (s:Session {id:$sessionId})-[:IN_SESSION]->(root:Cluster)
            OPTIONAL MATCH path=(root)-[*0..${maxDepth}]-(c:Cluster)
            WITH collect(DISTINCT root) + collect(DISTINCT c) AS allClusters
            UNWIND allClusters AS cluster
            RETURN DISTINCT cluster
          `;
      
          const result = await session.run(query, {
            sessionId: this.sessionId
          });
      
          const clusters = result.records.map(r => r.get('cluster'));
          if (clusters.length === 0) {
            return {
              success: false,
              message: "No clusters found for this session",
              data: null
            };
          }
      
          return {
            success: true,
            data: clusters.map(c => ({
              id:          c.properties.id,
              name:        c.properties.name,
              description: c.properties.description
            }))
          };
        } catch (error) {
          console.error("Error fetching all clusters:", error);
          throw error;
        } finally {
          await session.close();
        }
      }
    


    async getKnowledgeBlueprint(maxDepth = 5) {
        const session = getFileSession();
        try {
            const sessionId = this.sessionId
            // ————— PHASE 1: collect all node IDs properly —————
            const idsResult = await session.run(
                `
                MATCH (s:Session {id:$sessionId})
                OPTIONAL MATCH (s)-[:IN_SESSION]->(:Cluster)-[*0..${maxDepth}]-(n)
                WITH s, collect(DISTINCT n) AS ns
                WITH [s] + ns AS allNodes
                UNWIND allNodes AS x
                RETURN collect(DISTINCT id(x)) AS nodeIds
                `,
                { sessionId }
            );

            if (idsResult.records.length === 0) {
                // no such session
                return { size: 'small', totalNodes: 0, nodes: [], relationships: [] };
            }

            const nodeIds = idsResult.records[0].get('nodeIds');
            const totalNodes = nodeIds.length;

            if (totalNodes > 150) {
                console.log("Total nodes:", totalNodes);
                // Limit the number of nodes to 60-100
                const limitedNodeIds = nodeIds.slice(0, 100);
                const subgraphResult = await session.run(
                    `
                    UNWIND $nodeIds AS nid
                    MATCH (n) WHERE id(n)=nid
                    WITH collect(n) AS nodes, $nodeIds AS nodeIds
                  
                    CALL {
                      WITH nodes, nodeIds
                      UNWIND nodes AS a
                      MATCH (a)-[r]-(b)
                      WHERE id(b) IN nodeIds
                      RETURN collect(DISTINCT r) AS rels
                    }
                  
                    RETURN nodes, rels AS relationships
                    `,
                    { nodeIds: limitedNodeIds }
                );
                const rec = subgraphResult.records[0];
                const rawNodes = rec.get('nodes') || [];
                const rawRels = rec.get('relationships') || [];

                const nodes = rawNodes.map(n => ({
                    id: n.identity.toInt(),
                    labels: n.labels,
                    properties: n.properties
                }));

                const relationships = rawRels.map(r => ({
                    id: r.identity.toInt(),
                    type: r.type,
                    startNode: r.start.toInt(),
                    endNode: r.end.toInt(),
                    properties: r.properties
                }));

                return { size: 'small', totalNodes, nodes, relationships };
            }

            // ————— PHASE 2: fetch subgraph when “small” —————
            const subgraphResult = await session.run(
                `
                UNWIND $nodeIds AS nid
                MATCH (n) WHERE id(n)=nid
                WITH collect(n) AS nodes, $nodeIds AS nodeIds
              
                CALL {
                  WITH nodes, nodeIds
                  UNWIND nodes AS a
                  MATCH (a)-[r]-(b)
                  WHERE id(b) IN nodeIds
                  RETURN collect(DISTINCT r) AS rels
                }
              
                RETURN nodes, rels AS relationships
                `,
                { nodeIds }
            );
            const rec = subgraphResult.records[0];
            const rawNodes = rec.get('nodes') || [];
            const rawRels = rec.get('relationships') || [];

            const nodes = rawNodes.map(n => ({
                id: n.identity.toInt(),
                labels: n.labels,
                properties: n.properties
            }));

            const relationships = rawRels.map(r => ({
                id: r.identity.toInt(),
                type: r.type,
                startNode: r.start.toInt(),
                endNode: r.end.toInt(),
                properties: r.properties
            }));

            return { size: 'small', totalNodes, nodes, relationships };
        } finally {
            await session.close();
        }
    }

    async getClusterData(clusterId, maxDepth = 3) {
        const session = getFileSession();
        try {
            // PHASE 1: collect all reachable node IDs without ever hitting a Session
            const idsResult = await session.run(
                `
      MATCH (c:Cluster {id:$clusterId})
      OPTIONAL MATCH path=(c)-[*0..${maxDepth}]-(n)
        WHERE NONE(x IN nodes(path) WHERE x:Session)
      WITH c, collect(DISTINCT n) AS members
      WITH [c] + members AS allNodes
      UNWIND allNodes AS x
      RETURN collect(DISTINCT id(x)) AS nodeIds
      `,
                { clusterId }
            );

            if (!idsResult.records.length) {
                return { totalNodes: 0, nodes: [], relationships: [] };
            }

            const nodeIds = idsResult.records[0].get('nodeIds');
            const totalNodes = nodeIds.length;

            // PHASE 2: pull back those nodes plus any relationships among them
            const subgraphResult = await session.run(
                `
      UNWIND $nodeIds AS nid
      MATCH (n) WHERE id(n)=nid
      WITH collect(n) AS nodes, $nodeIds AS nodeIds
      CALL {
        WITH nodes, nodeIds
        UNWIND nodes AS a
        MATCH (a)-[r]-(b)
        WHERE id(b) IN nodeIds
        RETURN collect(DISTINCT r) AS rels
      }
      RETURN nodes, rels AS relationships
      `,
                { nodeIds }
            );

            const rec = subgraphResult.records[0];
            const rawNodes = rec.get('nodes') || [];
            const rawRels = rec.get('relationships') || [];

            const nodes = rawNodes.map(n => ({
                internalId: n.identity.toInt(),
                propertyId: n.properties.id,     // ← your “other” ID property
                labels: n.labels,
                properties: n.properties
            }));

            const relationships = rawRels.map(r => ({
                id: r.identity.toInt(),
                type: r.type,
                startNode: r.start.toInt(),
                endNode: r.end.toInt(),
                properties: r.properties
            }));

            return { totalNodes, nodes, relationships };
        } finally {
            await session.close();
        }
    }
}


export default FileUploadKnowledgeModule;