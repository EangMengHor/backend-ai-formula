import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getFileSession } from "../../db/neo4jFileUploadInstance.db.js";
import { narrowedDomain } from "../../Schema.js";
import { GPT4_1 } from "../lang/llmModels.js";
import { openaiLLm } from "../lang/llms.js";
import { textAda002 } from "../../constants.js";
import graphToStructuredTextByParent from "../knowledge/getKnowledgeModule.js";
import pLimit from "p-limit";
import { queryPinecone } from "../pineconeStore.js";
import sanitizeUnicode from "../../libs/sanitizer.js";


// Default configuration for knowledge retrieval
const DEFAULT_CONFIG = {
    maxNodes: 150, // Maximum number of nodes to process
    maxDepth: 2, // Maximum depth for traversal
    maxVectorResults: 10, // Maximum number of vector results per node
    concurrentQueries: 30, // Maximum concurrent vector queries
    essentialNodesLimit: 100, // Maximum nodes in essential knowledge mode
};

class FileUploadKnowledgeModule {
    constructor(sessionId, config = {}) {
        this.sessionId = sessionId;
        this.blueprint = null; // Initialize blueprint to null
        this.cache = new Map(); // Initialize a cache for storing query results
        // Merge default config with provided config
        this.config = { ...DEFAULT_CONFIG, ...config };
    }

    async init() {
        const blueprint = await this.getKnowledgeBlueprint(this.config.maxDepth);
        this.blueprint = blueprint;
        console.log("blueprint initialized with config:", this.config);
    }

    // Get essential knowledge only - a more focused version
    async essentialKnowledge() {
        // Save current config
        const originalConfig = { ...this.config };

        // Use more restrictive config for essential knowledge
        this.config = {
            ...this.config,
            maxNodes: this.config.essentialNodesLimit,
            maxVectorResults: 3,
        };

        try {
            const result = await this.fileKnowledge();
            return result;
        } finally {
            // Restore original config
            this.config = originalConfig;
        }
    }

    async fileKnowledge() {
        const llm = openaiLLm(GPT4_1);
        try {
            let nodes = [];
            let rels = [];

            if (this.blueprint.size == "large") {
                const narrowerChain = llm.withStructuredOutput(narrowedDomain);
                const narrowedDomainResult = await narrowerChain.invoke([
                    new SystemMessage(`You will be given cluster names.
                   End goal:
                   Clusters will be given.
                   You have to analyze the file content and select the most relevant clusters.
                   A cluster is defined as a group of nodes represented as 1 node.
                   - After you select clusters, the next AI agent can see all the nodes inside the clusters.
                   - Select the cluster IDs that are most relevant to understanding the file content.
                   `),
                    new HumanMessage(`Here are the clusters:
                      Cluster: ${JSON.stringify(this.blueprint.cluster)}
                      You have to only select ID of the cluster and return that in array. ID name must be exact, no other name or dummy ID.
                      Minimum 1 cluster ID is required. Maximum ${Math.min(5, this.config.maxNodes / 10)} cluster IDs are allowed.
                      `),
                ]);
                console.log("narrowedDomainResult", narrowedDomainResult);
                const data = await Promise.all(
                    narrowedDomainResult.ids
                        .slice(0, Math.min(5, this.config.maxNodes / 10))
                        .map(async (item) => {
                            const { nodes, relationships, totalNodes } =
                                await this.getClusterData(
                                    item,
                                    Math.min(3, this.config.maxDepth)
                                );
                            return { nodes, relationships, totalNodes };
                        })
                );
                console.log("data", data);
                nodes =
                    data.flatMap((item) => item.nodes).slice(0, this.config.maxNodes) ||
                    [];
                rels = data.flatMap((item) => item.relationships) || [];
            } else {
                console.log("this is small blueprint", JSON.stringify(this.blueprint, null, 2));
                nodes = (this.blueprint.nodes || []).slice(0, this.config.maxNodes);
                rels = this.blueprint.relationships || [];
            }

            // get text structure
            const mappedNodes = nodes
                .map((n) => ({
                    internalId: String(n.id), // Renaming 'id' to 'internalId'
                    labels: n.labels, // Keeping 'labels' as is
                    properties: n.properties, // Keeping 'properties' as is
                }))
                .filter((i) => !i.labels.includes("Session"));

            // Applying node limits after basic mapping
            const limitedMappedNodes = mappedNodes.slice(0, this.config.maxNodes);

            // Rest of processing with limited nodes
            const allUniqueNodes = new Map();
            const allUniqueRelationships = new Map();

            const mappedRelationships = rels.map((r) => ({
                id: String(r.id),
                type: r.type,
                startId: String(r.startNode),
                endId: String(r.endNode),
                properties: r.properties,
            }));

            // Only keep relationships that reference nodes we're keeping
            const nodeIds = new Set(
                limitedMappedNodes.map((n) => n.internalId.toString())
            );
            const filteredRelationships = mappedRelationships.filter(
                (rel) => nodeIds.has(rel.startId) && nodeIds.has(rel.endId)
            );

            // Process nodes for uniqueness
            const uniqueNodes = limitedMappedNodes.filter((node) => {
                if (!node.internalId) return false;
                if (allUniqueNodes.has(node.internalId.toString())) return false;
                allUniqueNodes.set(node.internalId.toString(), node);
                return true;
            });

            const uniqueRelationships = filteredRelationships.filter((rel) => {
                if (!rel.id) return false;
                if (allUniqueRelationships.has(rel.id.toString())) return false;
                allUniqueRelationships.set(rel.id.toString(), rel);
                return true;
            });

            // Remove nodes with identical content
            const uniqueContentNodes = [];
            const contentSet = new Set();
            for (const node of uniqueNodes) {
                const content =
                    node.properties.name || node.properties.description || "";
                if (!contentSet.has(content)) {
                    contentSet.add(content);
                    uniqueContentNodes.push(node);
                }
            }

            const finalFilteredGraph = {
                nodes: uniqueContentNodes,
                relationships: uniqueRelationships,
            };

            const textGraph = graphToStructuredTextByParent(finalFilteredGraph);

            // Limit concurrent vector queries
            const limit = pLimit(this.config.concurrentQueries);

            // Only process a subset of nodes for vector queries
            let vectorResults = await Promise.all(
                uniqueContentNodes
                    .slice(
                        0,
                        Math.min(uniqueContentNodes.length, this.config.maxNodes / 2)
                    )
                    .map((node) =>
                        limit(async () => {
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
                                console.log(this.sessionId + "VDB")
                                // Limit the number of results returned
                                const vectorEmbedding = await queryPinecone(
                                    name,
                                    this.config.maxVectorResults,
                                    {
                                        indexName: "ai-formula-session-001",
                                        namespace: this.sessionId + "VDB",
                                        embeddingModel: textAda002,
                                    }
                                );

                                // Store result in cache
                                this.cache.set(name, vectorEmbedding);
                                return vectorEmbedding;
                            } catch (error) {
                                console.error(
                                    `Error querying Pinecone for node ${name}:`,
                                    error
                                );
                                return null;
                            }
                        })
                    )
            );

            // Process results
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

                    let gathered = `<Topic ${index}>`;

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

            return {
                vectorData: sanitizeUnicode(finalVectorData),
                knowledgeGraphStr: sanitizeUnicode(textGraph),
            };
        } catch (error) {
            console.error("Error fetching all files:", error);
            throw error;
        }
    }

    // Get all clusters with configurable depth
    async getAllCluster(maxDepth = null) {
        const depth = maxDepth || this.config.maxDepth;
        const session = getFileSession();
        try {
            // interpolate maxDepth directly into the query string
            const query = `
            MATCH (s:Session {id:$sessionId})-[:IN_SESSION]->(root:Cluster)
            OPTIONAL MATCH path=(root)-[*0..${depth}]-(c:Cluster)
            WITH collect(DISTINCT root) + collect(DISTINCT c) AS allClusters
            UNWIND allClusters AS cluster
            RETURN DISTINCT cluster
          `;

            const result = await session.run(query, {
                sessionId: this.sessionId,
            });

            const clusters = result.records.map((r) => r.get("cluster"));
            if (clusters.length === 0) {
                return {
                    success: false,
                    message: "No clusters found for this session",
                    data: null,
                };
            }

            return {
                success: true,
                data: clusters.map((c) => ({
                    id: c.properties.id,
                    name: c.properties.name,
                    description: c.properties.description,
                })),
            };
        } catch (error) {
            console.error("Error fetching all clusters:", error);
            throw error;
        } finally {
            await session.close();
        }
    }

    async getKnowledgeBlueprint(maxDepth = null) {
        const depth = maxDepth || this.config.maxDepth;
        const session = getFileSession();
        try {
            const sessionId = this.sessionId;
            // ————— PHASE 1: collect all node IDs properly —————
            const idsResult = await session.run(
                `
                MATCH (s:Session {id:$sessionId})
                OPTIONAL MATCH (s)-[:IN_SESSION]->(:Cluster)-[*0..${depth}]-(n)
                WITH s, collect(DISTINCT n) AS ns
                WITH [s] + ns AS allNodes
                UNWIND allNodes AS x
                RETURN collect(DISTINCT id(x)) AS nodeIds
                `,
                { sessionId }
            );

            if (idsResult.records.length === 0) {
                // no such session
                return { size: "small", totalNodes: 0, nodes: [], relationships: [] };
            }

            const nodeIds = idsResult.records[0].get("nodeIds");
            const totalNodes = nodeIds.length;

            // Adjust the threshold based on config and determine graph size
            const nodeSizeThreshold = Math.min(100, this.config.maxNodes * 3);

            if (totalNodes > nodeSizeThreshold) {
                console.log(
                    `Total nodes (${totalNodes}) exceeds threshold (${nodeSizeThreshold})`
                );
                // Limit node count to configured max
                const limitedNodeIds = nodeIds.slice(0, this.config.maxNodes);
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
                const rawNodes = rec.get("nodes") || [];
                const rawRels = rec.get("relationships") || [];

                const nodes = rawNodes.map((n) => ({
                    id: n.identity.toInt(),
                    labels: n.labels,
                    properties: n.properties,
                }));

                const relationships = rawRels.map((r) => ({
                    id: r.identity.toInt(),
                    type: r.type,
                    startNode: r.start.toInt(),
                    endNode: r.end.toInt(),
                    properties: r.properties,
                }));

                return {
                    size: "large",
                    totalNodes,
                    nodes,
                    relationships,
                    cluster: await this.getAllCluster(),
                };
            }

            // ————— PHASE 2: fetch subgraph when "small" —————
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
            const rawNodes = rec.get("nodes") || [];
            const rawRels = rec.get("relationships") || [];

            const nodes = rawNodes.map((n) => ({
                id: n.identity.toInt(),
                labels: n.labels,
                properties: n.properties,
            }));

            const relationships = rawRels.map((r) => ({
                id: r.identity.toInt(),
                type: r.type,
                startNode: r.start.toInt(),
                endNode: r.end.toInt(),
                properties: r.properties,
            }));

            return { size: "small", totalNodes, nodes, relationships };
        } finally {
            await session.close();
        }
    }

    async getClusterData(clusterId, maxDepth = null) {
        const depth = maxDepth || this.config.maxDepth;
        const session = getFileSession();
        try {
            // PHASE 1: collect all reachable node IDs without ever hitting a Session
            const idsResult = await session.run(
                `
      MATCH (c:Cluster {id:$clusterId})
      OPTIONAL MATCH path=(c)-[*0..${depth}]-(n)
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

            const nodeIds = idsResult.records[0].get("nodeIds");
            const totalNodes = nodeIds.length;

            // Apply node limit from config
            const limitedNodeIds = nodeIds.slice(0, this.config.maxNodes);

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
                { nodeIds: limitedNodeIds }
            );

            const rec = subgraphResult.records[0];
            const rawNodes = rec.get("nodes") || [];
            const rawRels = rec.get("relationships") || [];

            const nodes = rawNodes.map((n) => ({
                internalId: n.identity.toInt(),
                propertyId: n.properties.id, // ← your "other" ID property
                labels: n.labels,
                properties: n.properties,
            }));

            const relationships = rawRels.map((r) => ({
                id: r.identity.toInt(),
                type: r.type,
                startNode: r.start.toInt(),
                endNode: r.end.toInt(),
                properties: r.properties,
            }));

            return { totalNodes, nodes, relationships };
        } finally {
            await session.close();
        }
    }
}

export default FileUploadKnowledgeModule;
