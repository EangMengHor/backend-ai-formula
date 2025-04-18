// // import { encoding_for_model } from "tiktoken";
// // // this function count and trim  the chat history based on tokens

import countTokens from "./src/chatHistoryTokenLimiter.js";
import { fileDataVector, newVector, textAda002, textLarge3 } from "./src/constants.js";
import { getSession } from "./src/db/neo4j.db.js";
import { setRedisData,initializeRedis, getRedisData } from "./src/db/redis.js";
import { createSessionKnowledgeGraph } from "./src/db/services/knowledgeModule/createSessionKnowledgeGraph.js";
import { getAllPersonas } from "./src/db/services/getAllPersonas.js";
import { getAllSuperiorPersona } from "./src/db/services/getAllSuperiorPersona.js";
import { getFileOfChat } from "./src/db/services/getFilesOfChat.js";
import { getSessionIdKnowledgeGraph } from "./src/db/services/knowledgeModule/getSessionIdKnowledgeGraph.js";
import envVariables from "./src/envConfig.js";
import { fetchUrlsMetadata } from "./src/getMetadataOfUrl.js";
import { graphQueryTool } from "./src/services/lang/graphQuery.js";
import { deepResearch, GPT4_1_NANO, GPT4o, sonar } from "./src/services/lang/llmModels.js";
import { openaiLLm, perplexityLLm } from "./src/services/lang/llms.js";
import { validatorAgent } from "./src/services/lang/validatorAgent.js";
import { queryPinecone } from "./src/services/pineconeStore.js";
import neo4j from 'neo4j-driver';
import { knowledgeModule } from "./src/services/knowledge/knowledgeModule.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getDirectGraphIdUsingVectorGraph, getKnowledge } from "./src/services/knowledge/getKnowledgeModule.js";
import { chat } from "./src/services/lang/chat/main.js";
import { outputCompiler } from "./src/libs/fun.js";
import { superiorPersonaSchema } from "./src/Schema.js";
const data = initializeRedis()
// // // takes encoding to count tokens for the model
// // const enc = encoding_for_model("gpt-4o");

// // function countTokens(text) {
// //     return enc.encode(text).length;
// // }

// // export async function trimMessages(argsMessage, tokenLimit) {
// //     const messages = argsMessage.map((i,index)=>({
// //         ...i,
// //         chatNum:index+1
// //     }));
// //     if (messages.length <= 14) return messages; // Ensure minimum 15 messages

// //     let tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg)));
// //     let totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
// //     console.log("Initial total tokens:", totalTokens);

// //     while (totalTokens > tokenLimit && messages.length > 14) {
// //         let trimIndex = 10;
// //         while (trimIndex < messages.length - 3 && totalTokens > tokenLimit) {
// //             totalTokens -= tokenCounts[trimIndex];
// //             messages[trimIndex] = {
// //                 type: "system",
// //                 message: `chat number {${trimIndex + 1}}`,
// //                 chatIndex: `chat index {${trimIndex + 1}}`
// //             };
// //             trimIndex++;
// //         }
// //         messages.splice(10, trimIndex - 10); // Trim messages in batch
// //         tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg))); // Recalculate tokens only once
// //         totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
// //         console.log("Tokens after trimming middle messages:", totalTokens);
// //     }

// //     console.log("Total tokens after trimming:", totalTokens);
// //     return messages;
// // }



// // // Example Usage
// // (async () => {
// //     const messages = Array.from({ length: 200 }, (_, i) => ({
// //         type: i % 2 === 0 ? "human" : "ai",
// //         message: `Message  in this`
// //     }));

// //     const trimmedMessages = await trimMessages(messages.map((item,index)=>({...item,})), 1000); // Adjust token limit as needed
// //     console.log("Messages after trimming:", trimmedMessages);
// // })();


// // 
// // 
// // pine cone check
// // 
// // 

// // async function dataTest(){
// //     const insights = []
// //     for(let i = 20; i < 60 ; i=i+10){
// //         console.log("checking",i)
// //         const data = await queryPinecone("Market Dynamics framework ", i)
// //         insights.push({
// //             tokenUsage: countTokens(data.join(".")),
// //             index: i,
// //         })
// //     }
// //     console.log(insights)
// //     return insights
// // }

// // console.log(await dataTest())

// // queryPinecone("Market Dynamics framework ", 20)
// //   .then((results) => console.log("Query Results:", results))
// //   .catch((error) => console.error("Error querying Pinecone:", error));


// // 
// // 
// // perplexity chat model
// // 
// // 
// // async function a () {

// // const data = await perplexityLLm(deepResearch).invoke([
// //     {
// //         role:"system",
// //         content:"You are a helpful assistant."
// //     },
// //     {
// //         role:"user",
// //         content:"why narendra modi is Pm of india ?"
// //     }
// // ])

// // console.log(data)
// // }

// // a()


// // 
// // /
// // get metadata of url
// // 
// //

// // async function a(){
// //     const data = await fetchUrlsMetadata([
// //         "https://www.atlanticcouncil.org/blogs/econographics/low-employment-the-achilles-heel-of-modis-economic-model/",
// //         "https://www.indiatoday.in/india-today-insight/story/the-growth-worry-how-indians-rate-modi-govts-economic-policies-2683053-2025-02-20",
// //         "https://www.csmonitor.com/World/Asia-South-Central/2024/0320/Modi-s-approach-to-welfare-earns-him-votes-but-does-it-help-India",
// //         "https://pmc.ncbi.nlm.nih.gov/articles/PMC11775171/",
// //         "https://www.isas.nus.edu.sg/papers/indian-general-elections-2024-impact-of-modis-welfare-policies/",
// //         "https://thesvi.org/wp-content/uploads/2021/07/Masood-Khurshid-and-Dr.-Asma-Shakir-Khawaja.pdf",
// //         "https://blog.mygov.in/editorial/how-the-government-has-been-serving-the-poor-and-marginalized-for-the-last-8-years-2/",
// //         "https://www.britannica.com/biography/Narendra-Modi/Premiership",
// //         "https://en.wikipedia.org/wiki/Premiership_of_Narendra_Modi",
// //         "https://www.business-standard.com/politics/100-days-of-modi-3-0-what-were-the-key-policies-and-criticisms-details-124091700379_1.html",
// //         "https://inc42.com/buzz/pm-modi-reiterates-strengthening-ai-research-says-india-will-set-up-llm/",
// //         "https://www.manchester.ac.uk/about/news/narendra-modis-performance-on-the-indian-economy--five-key-policies-assessed/",
// //         "https://economictimes.com/news/economy/policy/how-pm-modis-reforms-in-eight-years-armed-india-to-be-the-next-dragon-in-global-economy/articleshow/96727966.cms",
// //         "https://www.fortuneindia.com/opinion/how-arcs-are-solving-indias-npa-crisis/105305",
// //         "https://ddnews.gov.in/en/india-poised-for-global-leadership-in-ai-and-research-says-pm-modi/",
// //         "https://thediplomat.com/2024/02/how-pm-modi-has-weakened-the-rights-based-laws-of-the-previous-decade/",
// //         "https://www.sbs.ox.ac.uk/news/how-indias-pragati-digital-platform-has-accelerated-its-infrastructure-revolution-said-business-school-gates-foundation-case-study",
// //         "https://www.pmindia.gov.in/en/pms-profile/"
// //     ])
// //     return data
// // }

// // console.log(await a())


// // file data test


// // async function a(){
// //     try {
// //         const data = await getFileOfChat('25fc7e66-dae0-49b0-a872-12fb9bb7fc3b');
// //         console.log("File data retrieved successfully.",data);
// //         if(data) { 
// //             console.log("data")
// //         }
// //         else{
// //             console.log("no data")
// //         }
// //     } catch (error) {
// //         console.log(error)

// //     }
// // }

// // console.log(await a())


// //   async function test(state){
// //         const llm = openaiLLm(GPT4o)
// //         const restructure =  llm.withStructuredOutput(test1)
// //         try {
// //             const dataTest =await restructure.invoke([
// //                 {
// //                     role: "system",
// //                     content: `you have to generate team of agents to accomplish the task and then generate the task for each agent in proper format that is specified to you`
// //                 },
// //                 {
// //                     role: "user",
// //                     content: `Here is user input: ${state.userPrompt}
// //                     `
// //                 }
// //             ])

// //             console.log("dataTest",dataTest)

// //         } catch (error) {
// //             console.error("Error in test:", error);
// //             socket.emit('error', { message: "An error occurred during processing" });

// //         }
// //     }


// // vector database new
// async function test() {
//   const pineConeData = await queryPinecone("god partical", 50, {
//     indexName: newVector,
//     namespace: "newlyvv-ai-formula-1",
//     embeddingModel: textLarge3
//   });
//   console.log("Pinecone data:", pineConeData);
// }

// console.log(await test());


// // swar,
// // Required packages
// // ✅ Fix: Correct way to initialize the model
// // import { z } from "zod";
// // import { ChatOpenAI } from "@langchain/openai";
// // import { tool } from "@langchain/core/tools";
// // import { MemorySaver } from "@langchain/langgraph";
// // import { createReactAgent } from "@langchain/langgraph/prebuilt";
// // import { createSwarm, createHandoffTool } from "@langchain/langgraph-swarm";

// // // ✅ Fix: Correct way to initialize the model
// // const model = openaiLLm(GPT4o)

// // // ✅ Tool used by Alice (search tool)
// // const internetSearch = tool(
// //     async (query) => `internet search result for ${query} is done!`,
// //     {
// //         name: "internet_search",
// //         description: "Search the internet for the latest stock analysis and news.",
// //         schema: z.object({
// //             input: z.string().describe("Search query"),
// //         }),
// //     }
// // );

// // // ✅ Create Agents

// // const alice = createReactAgent({
// //     llm: model,
// //     tools: [
// //         internetSearch,
// //         createHandoffTool({
// //             agentName: "Darth",
// //             description: "Hand off to Darth for expert stock risk analysis",
// //         }),
// //     ],
// //     name: "Alice",
// //     prompt: "You are Alice, an expert in stock analysis. Perform internet searches and optionally hand off to Darth for risk analysis.",
// // });

// // const darth = createReactAgent({
// //     llm: model,
// //     tools: [
// //         createHandoffTool({
// //             agentName: "Bob",
// //             description: "Hand off to Bob to create reports from stock and risk analysis.",
// //         }),
// //     ],
// //     name: "Darth",
// //     prompt: "You are Darth, an expert in risk analysis for stocks. Provide detailed risk insights.",
// // });

// // const bob = createReactAgent({
// //     llm: model,
// //     tools: [],
// //     name: "Bob",
// //     prompt: "You are Bob, a professional report writer. Your job is to take all analysis and risk data and create a well-structured report.",
// // });

// // // ✅ Setup Swarm
// // const checkpointer = new MemorySaver();

// // const workflow = createSwarm({
// //     agents: [alice, darth, bob],
// //     checkpointer,
// //     defaultActiveAgent: "Alice",
// // });

// // // ✅ Compile the app
// // export const app = workflow.compile({ checkpointer });

// // // ✅ Run the system
// // const config = { configurable: { thread_id: "1" } };

// // const turn1 = await app.invoke(
// //     {
// //         messages: [
// //             {
// //                 role: "user",
// //                 content:
// //                     "give me report on tesla stock analysis(synthetic) and give me report with risk analysis",
// //             },
// //         ],
// //     },
// //     config
// // );

// // console.log("Final output:\n", turn1);



// // superior persona


// // async function text(){
// //     const a = await getAllPersonas(['226472ff-5a25-4449-be1c-ac84051657a7', '1f7116a0-91a6-4cb6-b8f3-9352da071db3'])
// //     console.log(a, "allSuperiorPersona")

// // }

// // text()



// // async function createNodes() {
// //   for (const node of data.nodes) {
// //     const props = Object.entries(node.properties)
// //       .map(([key, value]) => `${key}: "${value}"`)
// //       .join(", ");
// //     const query = `MERGE (n:${node.label} {id: "${node.id}"}) SET n += { ${props} }`;
// //     await session.run(query);
// //   }
// // }

// // // Create relationships
// // async function createRelationships() {
// //   for (const rel of data.relationships) {
// //     // For simplicity assuming no relationship properties.
// //     const query = `MATCH (a {id: "${rel.from}"}), (b {id: "${rel.to}"})
// //                    MERGE (a)-[:${rel.type}]->(b)`;
// //     await session.run(query);
// //   }
// // }

// // async function createGraph() {
// //   try {
// //     await createNodes();
// //     await createRelationships();
// //     console.log("Graph created successfully.");
// //   } finally {
// //     await session.close();
// //     await driver.close();
// //   }
// // }

// // createGraph().catch(console.error);




// const { getSession } = require('./src/db/neo4j.db');

// Replace with your AuraDB credentials/URI:





/**
 * Performs a multi-hop BFS from given seed nodes,
 * returning up to maxNodes, and ensuring we open
 * a new session for each query.
 *
 * @param {string[]} seedValues  - e.g. ["d_Strategy"], the property-based IDs
 * @param {string}   seedProp    - e.g. "id", the property name to match
 * @param {number}   maxHops     - Maximum hop depth (e.g., 3)
 * @param {number}   maxNodes    - Maximum number of nodes to return (e.g., 30)
 * @returns {Promise<{ nodes: any[], rels: any[] }>}
 */
// async function extractDeepSubgraphBFS(seedValues, seedProp = 'id', maxHops = 3, maxNodes = 30) {
//   // First, convert your "seed values" to actual Neo4j internal IDs
//   // by matching the specified property. Each call uses a separate session.
//   const seedIds = await fetchInternalIdsByProperty(seedProp, seedValues);
//   if (seedIds.length === 0) {
//     console.warn(`No seeds found for ${seedProp} in [${seedValues.join(', ')}]`);
//     return { nodes: [], rels: [] };
//   }

//   // BFS Data Structures
//   const queue = [];
//   const visited = new Set();  // track visited (internal) node IDs
//   const nodeMap = new Map();  // internalId -> nodeData
//   const relSet = new Set();   // store "startId|endId|relType" for deduplicating edges

//   // Initialize queue with seeds
//   for (const sid of seedIds) {
//     visited.add(sid);
//     queue.push({ nodeId: sid, depth: 0 });
//   }

//   // BFS
//   while (queue.length > 0) {
//     const { nodeId, depth } = queue.shift();

//     // If we've reached the node limit, stop expanding further
//     if (visited.size >= maxNodes) break;

//     // 1) Fetch node properties (if not already in nodeMap)
//     if (!nodeMap.has(nodeId)) {
//       const nodeData = await fetchNodeProperties(nodeId);
//       if (nodeData) {
//         nodeMap.set(nodeId, nodeData);
//       }
//     }

//     // 2) Expand neighbors if depth < maxHops
//     if (depth < maxHops) {
//       const neighbors = await fetchNeighbors(nodeId);
//       for (const nbr of neighbors) {
//         const nbrId = nbr.nodeId;
//         const relType = nbr.relType;

//         // We'll store the relationship in a consistent, undirected way
//         // (sort nodeId to avoid duplicating reversed edges).
//         const [start, end] = [Number(nodeId), Number(nbrId)].sort((a, b) => a - b);
//         relSet.add(`${start}|${end}|${relType}`);

//         // If neighbor not visited and we're under maxNodes, enqueue
//         if (!visited.has(nbrId) && visited.size < maxNodes) {
//           visited.add(nbrId);
//           queue.push({ nodeId: nbrId, depth: depth + 1 });
//         }
//       }
//     }
//   }

//   // Build final arrays
//   const nodes = [];
//   for (const [internalId, data] of nodeMap.entries()) {
//     if (visited.has(internalId)) {
//       nodes.push(data);
//     }
//   }

//   const rels = [];
//   for (const rKey of relSet) {
//     const [startIdStr, endIdStr, relType] = rKey.split('|');
//     const startId = Number(startIdStr);
//     const endId = Number(endIdStr);

//     // Only keep edges if both endpoints are visited
//     if (visited.has(startId) && visited.has(endId)) {
//       rels.push({
//         source: startId,
//         target: endId,
//         type: relType
//       });
//     }
//   }

//   return { nodes, rels };
// }

/**
 * Fetches the internal Neo4j IDs for nodes that match
 * a given property and value set. Each call uses a new session.
 */
// async function fetchInternalIdsByProperty(prop, values) {
//   const session = getSession();
//   try {
//     const query = `
//       MATCH (n)
//       WHERE n.${prop} IN $vals
//       RETURN id(n) AS internalId
//     `;
//     const result = await session.run(query, { vals: values });
//     return result.records.map(r => r.get('internalId'));
//   } finally {
//     await session.close();
//   }
// }

/**
 * Fetch minimal node properties by internal Neo4j ID.
 * This function opens and closes a session for each call.
 */
// async function fetchNodeProperties(internalId) {
//   const session = getSession();
//   try {
//     const query = `
//       MATCH (n)
//       WHERE id(n) = $id
//       RETURN n, labels(n) AS lbls
//     `;
//     const result = await session.run(query, { id: internalId });
//     if (result.records.length === 0) return null;

//     const rec = result.records[0];
//     const node = rec.get('n');
//     const lbls = rec.get('lbls') || [];
//     return {
//       _internalId: internalId,
//       id: node.properties.id || null,
//       name: node.properties.name || null,
//       description: node.properties.description || null,
//       labels: lbls
//     };
//   } finally {
//     await session.close();
//   }
// }

// /**
//  * Fetch neighbors for a single node (undirected).
//  * Again, each call uses a new session.
//  */
// async function fetchNeighbors(internalId) {
//   const session = getSession();
//   try {
//     const query = `
//       MATCH (n)-[r]-(m)
//       WHERE id(n) = $id
//       RETURN id(m) AS nbrId, type(r) AS relType
//     `;
//     const result = await session.run(query, { id: internalId });
//     return result.records.map(rec => ({
//       nodeId: rec.get('nbrId'),
//       relType: rec.get('relType'),
//     }));
//   } finally {
//     await session.close();
//   }
// }

// // -------------------- Example Usage --------------------
// (async () => {
//   try {
//     // Suppose you have a node with node.properties.id = "d_Strategy"
//     const { nodes, rels } = await extractDeepSubgraphBFS(["d_Strategy"], "id", 3, 30);
//     console.log("NODES:", nodes);
//     console.log("RELS:", rels);
//   } catch (err) {
//     console.error(err);
//   } 
// })();


// console.log(await startRedisConnection())
// console.log(await setRedisData({
//   key:"text",
//   value:{
//     name:"sdf",
//     email:"sdfgsd"
//   },
//   expiryInSeconds: 3600
// }))

// console.log(await getRedisData  ("text"))


// console.log(await validatorAgent({
//   userQuery:"How can I reduce compliance costs while improving EBITDA for my hedge fund",
//   chatContext:"human : what are the hedge fund formula ",

// console.log(await knowledgeModule('f892ea99-5ece-4fc4-ac20-a644120b1379','How can I reduce compliance costs while improving EBITDA for my hedge fund',''))



// graph vector 

// console.log(await queryPinecone("god Partical",10,{
//     indexName:"newvector1",
//     namespace:"knowledgeGraph",
//     embeddingModel:textLarge3
// }))


// testing new models

// async function a(){
    
// const llm = openaiLLm('gpt-4.1-nano-2025-04-14')

// const data11 = await llm.invoke([
//     new SystemMessage("You are a helpful assistant."),
//     new HumanMessage("hey how are you")
// ])

// console.log(data11)
// }


// console.log(await a())


// console.log(await getDirectGraphIdUsingVectorGraph("using ARCF , ARCS LVDI and god partical tell me what is best stretegy for investoment banking"))


// // console.log(await getKnowledge("what is god partical"))

// console.log(await chat("what is god partical","dc792bd5-fcb5-4049-99c5-0ea637002cfc","normal",true,[

//     '4f620c20-c7b3-4f4d-b2fe-55cffefe906d',
//     '99973854-6344-43bc-a3ef-b5cafb854b19'
// ]))

// console.log(outputCompiler(
//     "title",
//     "desc",
//     "author",
//     ["nen","ljkl"]

// // ))
// const dat11a = await getAllSuperiorPersona([238])
// const per = await getAllPersonas(dat11a.map(item=>item?.route))
// console.log(per)

 const superiorPersonaCreatorLLm = openaiLLm(GPT4_1_NANO);
            const superiorPersonaCreatorStructureOp = superiorPersonaCreatorLLm.withStructuredOutput(superiorPersonaSchema)
            const superiorPersonaCreator = await superiorPersonaCreatorStructureOp.invoke([
                new SystemMessage(`you are superior persona creator means you will be given user's query and chat history using that chat history and user query you have to generate very PHD level persona for the query. it must be expert. 
                    - to do that 
                     analyze user's query and for that topic create team of persona or team of experts that can work together to solve the problem.
                    `),
                new HumanMessage(`
                        here are your inputs : 
                        1. user query : ${"tesla stock analysis for 2025"}
                        2. chat history : ${""}

                        -properly define the quantity of the persona based on the depth and complexity of the user's query.

                        -minimum is 30 persona and maximum is 150 persona.
                        `)
            ])
            console.log(superiorPersonaCreator.personas)