import { GraphCypherQAChain } from "@langchain/community/chains/graph_qa/cypher";
import { Neo4jGraph } from "@langchain/community/graphs/neo4j_graph";
import { driver } from "../../db/neo4j.db.js";
import { openaiLLm } from "./llms.js";
import { GPT4o, GPT4o_mini } from "./llmModels.js";
import envVariables from "../../envConfig.js";;

// Function to create and execute a GraphCypherQAChain
export async function graphQueryTool(query) {
  try {
    // Initialize the language model
    const llm = openaiLLm(GPT4o_mini);
    
    // Create Neo4jGraph instance
    const graph = new Neo4jGraph({ 
      url: envVariables.NEO4J_URI, 
      username: envVariables.NEO4J_USERNAME,
      password: envVariables.NEO4J_PASSWORD,
    });
    
    // Fetch the database schema to provide context to the LLM
    const schema = await graph.getSchema();
    
    // Create the chain with proper configuration
    const chain = GraphCypherQAChain.fromLLM({
      llm,
      graph,
      returnIntermediateSteps: true, // Return intermediate steps for debugging
      // Provide instructions for handling cases where a query can't be generated
      cypher_instructions: `Generate Cypher queries to answer the given question based on the provided schema.
      If you cannot create a valid query because the necessary information isn't in the schema, respond with 
      "MATCH (n) WHERE n.name = 'Schema_Insufficient' RETURN 'The database does not contain information to answer this query.The graph represents a knowledge system of advanced compliance and risk management concepts. Each Concept node (e.g., ARCS, AAIIS, AECM) represents a unique framework or model, and is connected to Parameter nodes via HAS_PARAMETER relationships, defining the variables and metrics that influence the concept's function. Concepts can also integrate with one another using the INTEGRATES relationship, forming composite systems (e.g., AAIIS integrates Adaptive Regulatory Compliance System (ARCS), ARCS, OmniSynth, and V-Framework). Parameters have descriptions detailing their role, and concepts are versioned and timestamped. Constraints and indexes ensure unique identification and efficient querying. This graph enables analysis and simulation of compliance models, risk factors, financial adjustments, and adaptive decision intelligence. AGENTIC-AI Integrated Intelligence System (AAIIS)
      
      Node names are use exact names as mentioned in single quote wioth: node 1   'Adaptive Regulatory Compliance System (ARCS)'

      node 2 : 'Dynamic Compliance Cost Reducer (DCCR)'

      after getting context provide in depth and proper explaination
      '"`
    });
    
    // Execute the query
    const result = await chain.invoke({ query });
    return result;
  } catch (error) {
    console.error("GraphCypherQAChain Error:", error);
    // Return a more helpful error message
    return {
      text: "Sorry, there was an error querying the graph database. Please try again later.",
      error: error.message,
    };
  }
}
