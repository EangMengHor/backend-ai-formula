import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { getSession } from "../../db/neo4j.db.js";
import { narrowedDomain } from "../../Schema.js";
import { GPTo3_mini } from "./llmModels.js";
import { openaiLLm } from "./llms.js";
import { queryPinecone } from "../pineconeStore.js";

const llm = openaiLLm(GPTo3_mini);
const structuredOut = llm.withStructuredOutput(narrowedDomain);

/**
 * Retrieve all high-density nodes from the knowledge graph.
 */
async function getAllHighDensityNodes() {
  const session = getSession();
  const query = `
    MATCH (n)
    WHERE n:Domain OR n:Framework OR n:Formula
    OPTIONAL MATCH (n)-[r]-()
    WITH n, COUNT(r) AS relCount
    WHERE (n:Domain AND relCount > 2) OR
          (n:Framework AND relCount > 3) OR
          (n:Formula AND relCount > 2)
    RETURN n.id AS id, n.name AS name, n.description AS description, labels(n)[0] AS label, relCount
  `;
  const result = await session.run(query);
  await session.close();
  return result.records.map(r => ({
    id: r.get("id"),
    name: r.get("name"),
    description: r.get("description"),
    label: r.get("label"),
    relCount: r.get("relCount").toNumber()
  }));
}

/**
 * Stage 1: Use the user query to filter initial seed nodes.
 */
async function narrowInitialByQuery(userQuery, nodes) {
  const prompt = [
    new AIMessage(`You are an expert in building dynamic knowledge workflows. 
Given the user query and a list of nodes (each with id, name, description, relCount, and label), 
select up to 30 nodes that are most relevant for answering the query.
Return ONLY the IDs of these nodes.`),
    new HumanMessage(`User Query: ${userQuery}
Nodes List: ${JSON.stringify(nodes)}`)
  ];
  const narrowed = await structuredOut.invoke(prompt);
  return nodes.filter(node => narrowed.ids.includes(node.id));
}

/**
 * Stage 2: Extract a deep subgraph (nodes and relationships) using seed IDs.
 */
async function fetchNode(internalId) {
  const session = getSession();
  try {
    const query = `
      MATCH (n)
      WHERE id(n) = $id
      RETURN n, labels(n) AS lbls
    `;
    const result = await session.run(query, { id: internalId });
    if (result.records.length === 0) return null;

    const rec = result.records[0];
    const node = rec.get('n');
    const lbls = rec.get('lbls');
    return {
      internalId,
      id: node.properties.id || null,
      name: node.properties.name || null,
      description: node.properties.description || null,
      labels: lbls
    };
  } finally {
    await session.close();
  }
}

async function fetchNeighbors(internalId) {
  const session = getSession();
  try {
    const query = `
      MATCH (n)-[r]-(m)
      WHERE id(n) = $id
      RETURN id(m) AS nbrId, type(r) AS relType,
             CASE WHEN id(n) < id(m) THEN 'out' ELSE 'in' END AS direction
    `;
    const result = await session.run(query, { id: internalId });
    return result.records.map(rec => ({
      nodeId: rec.get('nbrId'),
      relType: rec.get('relType'),
      direction: rec.get('direction')
    }));
  } finally {
    await session.close();
  }
}

async function extractDeepSubgraph(seedIds, maxHops = 3, maxNodes = 30) {
  const seedInternalIds = await getInternalIdsByProperty("id", seedIds);
  if (seedInternalIds.length === 0) return { nodes: [], rels: [] };

  const queue = [];
  const visited = new Set();
  const nodeMap = new Map();
  const relSet = new Set();

  for (const id of seedInternalIds) {
    visited.add(id);
    queue.push({ nodeId: id, depth: 0 });
  }

  while (queue.length > 0 && visited.size < maxNodes) {
    const { nodeId, depth } = queue.shift();

    if (!nodeMap.has(nodeId)) {
      const node = await fetchNode(nodeId);
      if (node) nodeMap.set(nodeId, node);
    }

    if (depth < maxHops) {
      const neighbors = await fetchNeighbors(nodeId);
      for (const { nodeId: nbrId, relType, direction } of neighbors) {
        const relKey = direction === 'out'
          ? `${nodeId}|${nbrId}|${relType}`
          : `${nbrId}|${nodeId}|${relType}`;
        relSet.add(relKey);

        if (!visited.has(nbrId) && visited.size < maxNodes) {
          visited.add(nbrId);
          queue.push({ nodeId: nbrId, depth: depth + 1 });
        }
      }
    }
  }

  const nodes = [...nodeMap.entries()]
    .filter(([id]) => visited.has(id))
    .map(([id, n]) => ({
      id: n.id || null,
      name: n.name || null,
      description: n.description || null,
      type: n.labels?.[0] || "Unknown"
    }));

  const rels = [...relSet].map(rKey => {
    const [start, end, type] = rKey.split("|");
    return {
      source: parseInt(start),
      target: parseInt(end),
      type
    };
  });

  return { nodes, rels };
}


/**
 * Stage 2b: Use the user query to narrow down the deep subgraph.
 */
async function narrowDeepGraphByQuery(deepNodes, userQuery) {
  const prompt = [
    new AIMessage(`You are given a list of nodes extracted from a deep knowledge graph.
Filter these nodes to retain only those that are directly relevant to the user query.
Return up to 100 node IDs that best contribute to a coherent workflow for this query.`),
    new HumanMessage(`User Query: ${userQuery}
Deep Node List: ${JSON.stringify(deepNodes)}`)
  ];
  const narrowed = await structuredOut.invoke(prompt);
  return deepNodes.filter(node => narrowed.ids.includes(node.id));
}

/**
 * Stage 3: For each filtered node, attach its vector embeddings and classify its role.
 */
async function buildWorkflowObjects(filteredNodes, userQuery) {
  // Helper to classify a node using its properties and the query.
  async function classifyNode(node) {
    const prompt = [
      new AIMessage(`Classify the role of the following node in answering the query.
Return a JSON with keys "section" and "instruction". 
The section should be one of: "Domain Context", "Primary Framework", "Formula", or "Support".
The instruction is a brief guideline for how this node's information should be used.`),
      new HumanMessage(`User Query: ${userQuery}
Node: ${JSON.stringify(node)}`)
    ];
    return await structuredOut.invoke(prompt);
  }
  
  // For every node, retrieve its vector embeddings and classify it.
  const workflowObjects = await Promise.all(
    filteredNodes.map(async node => {
      // Retrieve vector embeddings from your vector store.
      let vectorEmbeddings = [];
      try {
        const vectors = await queryPinecone(node.name, 20);
        vectorEmbeddings = vectors.map(doc => ({
          text: doc.pageContent || "",
      }));
      } catch (e) {
        console.error(`Error fetching vectors for node ${node.name}`, e);
      }
      
      // Classify the node.
      const classification = await classifyNode(node);
      return {
        objectName: node.name,
        id: node.id,
        type: node.type,
        description: node.description,
        section: classification.section,         // e.g., "Primary Framework"
        instruction: classification.instruction, // how to use it
        vectorEmbeddings  // Array of enriched vector data
      };
    })
  );
  return workflowObjects;
}

/**
 * Stage 4: Filter relationships to only include those connecting the filtered nodes.
 */
function filterRelationshipsByNodes(rels, filteredNodes) {
  const validIds = new Set(filteredNodes.map(n => n.id));
  return rels.filter(rel =>
    validIds.has(rel.source) && validIds.has(rel.target)
  );
}

/**
 * Stage 5: Build a dynamic workflow ordering based on user query.
 * This prompt orders or groups nodes by their section and relevance.
 */
async function buildDynamicWorkflow(workflowObjects, userQuery) {
  const prompt = [
    new AIMessage(`You are provided with a list of workflow objects, each with a section (such as "Domain Context", "Primary Framework", "Formula", "Support"), description, and instruction.
Based on the user query, order and group these objects into a dynamic workflow that clearly outlines the steps needed to answer the query.
Return a JSON array of ordered steps. Each step should include the object ID, section, and a short rationale for its placement in the workflow.`),
    new HumanMessage(`User Query: ${userQuery}
Workflow Objects: ${JSON.stringify(workflowObjects)}`)
  ];
  const workflowOrder = await structuredOut.invoke(prompt);
  return workflowOrder; // Expecting something like: { steps: [ { objectId: "id", section: "...", rationale: "..." }, ... ] }
}

/**
 * Helper: Fetch additional vector matches for extra context.
 */
async function fetchVectorMatches(items, topK = 30) {
  return (
    await Promise.all(
      items.map(item =>
        queryPinecone(item.name, topK).catch(() => [])
      )
    )
  ).flat();
}

/**
 * Stage 6: Main pipeline that integrates all steps to produce a dynamic, structured workflow.
 */
export async function query(userQuery) {
    console.log("Step 1: Retrieve all high-density nodes...");
    const allNodes = await getAllHighDensityNodes();
  
    console.log("Step 2: Narrow initial nodes by query...");
    const seedNodes = await narrowInitialByQuery(userQuery, allNodes);
    const seedIds = seedNodes.map(n => n.id);
    console.log("Seed Node IDs:", seedIds);
  
    console.log("Step 3: Extract deep subgraph from Neo4j...");
    const deepGraph = await extractDeepSubgraph(seedIds, 3, 150);
    console.log(`Deep graph extracted: ${deepGraph.nodes.length} nodes`);
  
    console.log("Step 4: Narrow deep graph nodes based on query...");
    const filteredDeepNodes = await narrowDeepGraphByQuery(deepGraph.nodes, userQuery);
    console.log(`Filtered deep nodes: ${filteredDeepNodes.length} nodes`);
  
    const filteredRels = filterRelationshipsByNodes(deepGraph.rels, filteredDeepNodes);
  
    console.log("Step 5: Build enriched workflow objects with vector embeddings...");
    const workflowObjects = await buildWorkflowObjects(filteredDeepNodes, userQuery);
  
    console.log("Step 6: Fetch additional vector matches for extra context...");
    const additionalVectors = await fetchVectorMatches(filteredDeepNodes, 30);
  
    console.log("Step 7: Build dynamic workflow ordering using the user query...");
    const dynamicWorkflow = await buildDynamicWorkflow(workflowObjects, userQuery);
  
    const workflowContext = {
      workflowObjects,           // Detailed objects with enriched vector data.
      relationships: filteredRels, // Relationships connecting nodes.
      additionalVectors,         // Extra vector chunks.
      dynamicWorkflow            // Ordered workflow steps.
    };
  
    console.log("Final workflow context constructed:", {
      workflowObjects: workflowContext.workflowObjects.length,
      relationships: workflowContext.relationships.length,
      additionalVectors: workflowContext.additionalVectors.length,
      dynamicWorkflow
    });
    
    return workflowContext;
  }
  
  /**
   * Stage 7: Generate final answer using the refined workflow context.
   */
  async function generateFinalAnswer(userQuery, workflowContext) {
    const prompt = `
  You are provided with an in-depth, dynamically structured workflow extracted from a knowledge graph.
  This workflow includes:
  1. Workflow Objects: Each has its name, type, description, section category, instruction, and associated vector embeddings.
  2. Relationships: A graph structure showing how these objects are interconnected.
  3. A Dynamic Workflow: An ordered set of steps (with rationale) on using the workflow to solve the query.
  4. Additional Vector Data: Supplemental contextual information.
  
  Based on the above structured information, provide a detailed, step-by-step answer to the following query:
  "${userQuery}"
  
  Ensure your answer integrates the domain context, frameworks, formulas, and supporting details precisely.
    `;
    
    const finalResponse = await llm.call(prompt);
    return finalResponse;
  }
  
  /**
   * Final answer function that ties everything together:
   * 1. Runs the workflow pipeline.
   * 2. Generates the final answer.
   */
  async function finalAnswer(userQuery) {
    try {
      console.log("Starting pipeline for user query:", userQuery);
      const workflowContext = await query(userQuery);
      const answer = await generateFinalAnswer(userQuery, workflowContext);
      console.log("Final Answer:\n", answer);
      return answer;
    } catch (err) {
      console.error("Error generating final answer:", err);
      throw err;
    }
  }
  
  // Example: Call finalAnswer with a sample query (adjust as needed)
  finalAnswer("Explain how to optimize client onboarding in PPLI/PPVA using automated frameworks.")
    .then(result => {
      console.log("Pipeline completed.");
    })
    .catch(err => {
      console.error("Pipeline error:", err);
    });
  