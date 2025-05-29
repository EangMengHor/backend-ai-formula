// // import { encoding_for_model } from "tiktoken";
// // // this function count and trim  the chat history based on tokens

import countTokens, { trimMessages } from "./src/chatHistoryTokenLimiter.js";
import {
  fileDataVector,
  newVector,
  textAda002,
  textLarge3,
} from "./src/constants.js";
import { getSession, testConnection } from "./src/db/neo4j.db.js";
import { setRedisData, initializeRedis, getRedisData } from "./src/db/redis.js";
import { createSessionKnowledgeGraph } from "./src/db/services/knowledgeModule/createSessionKnowledgeGraph.js";
import { getAllPersonas } from "./src/db/services/getAllPersonas.js";
import { getAllSuperiorPersona } from "./src/db/services/getAllSuperiorPersona.js";
import { getFileOfChat } from "./src/db/services/getFilesOfChat.js";
import { getSessionIdKnowledgeGraph } from "./src/db/services/knowledgeModule/getSessionIdKnowledgeGraph.js";
import envVariables from "./src/envConfig.js";
import { fetchUrlsMetadata } from "./src/getMetadataOfUrl.js";
import {
  deepResearch,
  GPT4_1,
  GPT4_1_NANO,
  GPT4o,
  sonar,
} from "./src/services/lang/llmModels.js";
import { openaiLLm, perplexityLLm } from "./src/services/lang/llms.js";
import { validatorAgent } from "./src/services/lang/validatorAgent.js";
import { queryPinecone } from "./src/services/pineconeStore.js";
import neo4j from "neo4j-driver";
import { knowledgeModule } from "./src/services/knowledge/knowledgeModule.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import graphToStructuredTextByParent, {
  getDirectGraphIdUsingVectorGraph,
  getKnowledge,
} from "./src/services/knowledge/getKnowledgeModule.js";
import { chat } from "./src/services/lang/chat/main.js";
import { outputCompiler } from "./src/libs/fun.js";
import { superiorPersonaSchema } from "./src/Schema.js";
import { getFileSession } from "./src/db/neo4jFileUploadInstance.db.js";
import { storeNewJob } from "./src/db/services/familyOffice/storeNewJob.js";
import { getJobDetails } from "./src/db/services/familyOffice/getJobDetails.js";
import { logErrorForJob } from "./src/db/services/familyOffice/logErrorForJob.js";
import FileUploadKnowledgeModule from "./src/services/fileUploadKnowledge/getFileUploadKnowledgeModule.js";
import { updateJobLoader } from "./src/db/services/familyOffice/updateJobLoader.js";
import {
  familyOfficeDashboardAiModule,
  fileDataPart,
} from "./src/services/lang/chat/familyOfficeAgenticAutomationModule.js";
import { storeAgenticSimulation } from "./src/db/services/familyOffice/storeAgenticSimulation.js";
import { testDatabase } from "./src/db/services/familyOffice/test.js";
import { getSupabaseClient } from "./src/db/connectdb.db.js";
import { storeChat } from "./src/db/services/storeChats.js";
import { getPageWiseData } from "./src/db/services/familyOffice/getPageWiseData.js";
import { getPartOfDocById } from "./src/db/services/familyOffice/getPartOfDocById.js";
import pLimit from "p-limit";
import fs from "fs";
import path from "path";
import { getUserPersonaKnowledgeStatusDb } from "./src/db/services/personalKnowledge/getUserPersonalKnowledgeStatus.db.js";
import { workflowNamer } from "./src/services/lang/workflowNameAgent.js";
import { getWorkflowById } from "./src/db/services/userSavedWorkflow/getWorkflowById.db.js";
import { getUserPersonalKnowledgeFiles } from "./src/db/services/personalKnowledge/getUserPersonalKnowledgeFiles.db.js";
import { z } from "zod";
import { ChatOpenAI } from "@langchain/openai";
import { createAgenticAutomationTool } from "./src/services/lang/tools/createAgenticAutomation.js";
import { tool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

// console.log(await testDatabase("sdflujksdfjlsdkfjlsdkf"))
// async function a(){
//     const numOfDocuments = 250
//     const pineConeData = await queryPinecone("New York residency status, income sourcing, state/local tax payment, address history, city/Yonkers/MCTMT fields, dual residency, migration, payment vouchers, estimated tax payments, domicile, statutory residency, NY IT-201, IT-2105, IT-201-V, TR-579-IT, audit triggers, address change, allocation errors, nonresident/part-year transition, out-of-state withholding, anomalies, prior year comparison, state sourcing optimization, multi-year residency/sourcing tracking, PTET or other state workarounds." || "", (((typeof numOfDocuments == "number") && numOfDocuments > 50) ? numOfDocuments : 50), {
//         indexName: "ai-formula-session-001",
//         namespace: "d239b9d1-4355-42a5-b92a-94608d03f222" || "",
//         embeddingModel: textAda002
//     });
//     console.log("Pinecone data:", pineConeData);
// }
// console.log(await a())
// // const data = initializeRedis()
// // // // takes encoding to count tokens for the model
// // // const enc = encoding_for_model("gpt-4o");

// // // function countTokens(text) {
// // //     return enc.encode(text).length;
// // // }

// // // export async function trimMessages(argsMessage, tokenLimit) {
// // //     const messages = argsMessage.map((i,index)=>({
// // //         ...i,
// // //         chatNum:index+1
// // //     }));
// // //     if (messages.length <= 14) return messages; // Ensure minimum 15 messages

// // //     let tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg)));
// // //     let totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
// // //     console.log("Initial total tokens:", totalTokens);

// // //     while (totalTokens > tokenLimit && messages.length > 14) {
// // //         let trimIndex = 10;
// // //         while (trimIndex < messages.length - 3 && totalTokens > tokenLimit) {
// // //             totalTokens -= tokenCounts[trimIndex];
// // //             messages[trimIndex] = {
// // //                 type: "system",
// // //                 message: `chat number {${trimIndex + 1}}`,
// // //                 chatIndex: `chat index {${trimIndex + 1}}`
// // //             };
// // //             trimIndex++;
// // //         }
// // //         messages.splice(10, trimIndex - 10); // Trim messages in batch
// // //         tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg))); // Recalculate tokens only once
// // //         totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
// // //         console.log("Tokens after trimming middle messages:", totalTokens);
// // //     }

// // //     console.log("Total tokens after trimming:", totalTokens);
// // //     return messages;
// // // }

// // // // Example Usage

// // //
// // //
// // // pine cone check
// // //
// // //

// // // async function dataTest(){
// // //     const insights = []
// // //     for(let i = 20; i < 60 ; i=i+10){
// // //         console.log("checking",i)
// // //         const data = await queryPinecone("Market Dynamics framework ", i)
// // //         insights.push({
// // //             tokenUsage: countTokens(data.join(".")),
// // //             index: i,
// // //         })
// // //     }
// // //     console.log(insights)
// // //     return insights
// // // }

// // // console.log(await dataTest())

// // queryPinecone("Market Dynamics framework ", 40)
// //   .then((results) => console.log("Query Results:", results.map(item=>item.pageContent).join("<CHUNK>")))
// //   .catch((error) => console.error("Error querying Pinecone:", error));

// // //
// // //
// // // perplexity chat model
// // //
// // //
// // // async function a () {

// // // const data = await perplexityLLm(deepResearch).invoke([
// // //     {
// // //         role:"system",
// // //         content:"You are a helpful assistant."
// // //     },
// // //     {
// // //         role:"user",
// // //         content:"why narendra modi is Pm of india ?"
// // //     }
// // // ])

// // // console.log(data)
// // // }

// // // a()

// // //
// // // /
// // // get metadata of url
// // //
// // //

// // // async function a(){
// // //     const data = await fetchUrlsMetadata([
// // //         "https://www.atlanticcouncil.org/blogs/econographics/low-employment-the-achilles-heel-of-modis-economic-model/",
// // //         "https://www.indiatoday.in/india-today-insight/story/the-growth-worry-how-indians-rate-modi-govts-economic-policies-2683053-2025-02-20",
// // //         "https://www.csmonitor.com/World/Asia-South-Central/2024/0320/Modi-s-approach-to-welfare-earns-him-votes-but-does-it-help-India",
// // //         "https://pmc.ncbi.nlm.nih.gov/articles/PMC11775171/",
// // //         "https://www.isas.nus.edu.sg/papers/indian-general-elections-2024-impact-of-modis-welfare-policies/",
// // //         "https://thesvi.org/wp-content/uploads/2021/07/Masood-Khurshid-and-Dr.-Asma-Shakir-Khawaja.pdf",
// // //         "https://blog.mygov.in/editorial/how-the-government-has-been-serving-the-poor-and-marginalized-for-the-last-8-years-2/",
// // //         "https://www.britannica.com/biography/Narendra-Modi/Premiership",
// // //         "https://en.wikipedia.org/wiki/Premiership_of_Narendra_Modi",
// // //         "https://www.business-standard.com/politics/100-days-of-modi-3-0-what-were-the-key-policies-and-criticisms-details-124091700379_1.html",
// // //         "https://inc42.com/buzz/pm-modi-reiterates-strengthening-ai-research-says-india-will-set-up-llm/",
// // //         "https://www.manchester.ac.uk/about/news/narendra-modis-performance-on-the-indian-economy--five-key-policies-assessed/",
// // //         "https://economictimes.com/news/economy/policy/how-pm-modis-reforms-in-eight-years-armed-india-to-be-the-next-dragon-in-global-economy/articleshow/96727966.cms",
// // //         "https://www.fortuneindia.com/opinion/how-arcs-are-solving-indias-npa-crisis/105305",
// // //         "https://ddnews.gov.in/en/india-poised-for-global-leadership-in-ai-and-research-says-pm-modi/",
// // //         "https://thediplomat.com/2024/02/how-pm-modi-has-weakened-the-rights-based-laws-of-the-previous-decade/",
// // //         "https://www.sbs.ox.ac.uk/news/how-indias-pragati-digital-platform-has-accelerated-its-infrastructure-revolution-said-business-school-gates-foundation-case-study",
// // //         "https://www.pmindia.gov.in/en/pms-profile/"
// // //     ])
// // //     return data
// // // }

// // // console.log(await a())

// // // file data test

// // // async function a(){
// // //     try {
// // //         const data = await getFileOfChat('25fc7e66-dae0-49b0-a872-12fb9bb7fc3b');
// // //         console.log("File data retrieved successfully.",data);
// // //         if(data) {
// // //             console.log("data")
// // //         }
// // //         else{
// // //             console.log("no data")
// // //         }
// // //     } catch (error) {
// // //         console.log(error)

// // //     }
// // // }

// // // console.log(await a())

// // //   async function test(state){
// // //         const llm = openaiLLm(GPT4o)
// // //         const restructure =  llm.withStructuredOutput(test1)
// // //         try {
// // //             const dataTest =await restructure.invoke([
// // //                 {
// // //                     role: "system",
// // //                     content: `you have to generate team of agents to accomplish the task and then generate the task for each agent in proper format that is specified to you`
// // //                 },
// // //                 {
// // //                     role: "user",
// // //                     content: `Here is user input: ${state.userPrompt}
// // //                     `
// // //                 }
// // //             ])

// // //             console.log("dataTest",dataTest)

// // //         } catch (error) {
// // //             console.error("Error in test:", error);
// // //             socket.emit('error', { message: "An error occurred during processing" });

// // //         }
// // //     }

// // // vector database new
// // async function test() {
// //   const pineConeData = await queryPinecone("god partical", 50, {
// //     indexName: newVector,
// //     namespace: "newlyvv-ai-formula-1",
// //     embeddingModel: textLarge3
// //   });
// //   console.log("Pinecone data:", pineConeData);
// // }

// // console.log(await test());

// // // swar,
// // // Required packages
// // // ✅ Fix: Correct way to initialize the model
// // // import { z } from "zod";
// // // import { ChatOpenAI } from "@langchain/openai";
// // // import { tool } from "@langchain/core/tools";
// // // import { MemorySaver } from "@langchain/langgraph";
// // // import { createReactAgent } from "@langchain/langgraph/prebuilt";
// // // import { createSwarm, createHandoffTool } from "@langchain/langgraph-swarm";

// // // // ✅ Fix: Correct way to initialize the model
// // // const model = openaiLLm(GPT4o)

// // // // ✅ Tool used by Alice (search tool)
// // // const internetSearch = tool(
// // //     async (query) => `internet search result for ${query} is done!`,
// // //     {
// // //         name: "internet_search",
// // //         description: "Search the internet for the latest stock analysis and news.",
// // //         schema: z.object({
// // //             input: z.string().describe("Search query"),
// // //         }),
// // //     }
// // // );

// // // // ✅ Create Agents

// // // const alice = createReactAgent({
// // //     llm: model,
// // //     tools: [
// // //         internetSearch,
// // //         createHandoffTool({
// // //             agentName: "Darth",
// // //             description: "Hand off to Darth for expert stock risk analysis",
// // //         }),
// // //     ],
// // //     name: "Alice",
// // //     prompt: "You are Alice, an expert in stock analysis. Perform internet searches and optionally hand off to Darth for risk analysis.",
// // // });

// // // const darth = createReactAgent({
// // //     llm: model,
// // //     tools: [
// // //         createHandoffTool({
// // //             agentName: "Bob",
// // //             description: "Hand off to Bob to create reports from stock and risk analysis.",
// // //         }),
// // //     ],
// // //     name: "Darth",
// // //     prompt: "You are Darth, an expert in risk analysis for stocks. Provide detailed risk insights.",
// // // });

// // // const bob = createReactAgent({
// // //     llm: model,
// // //     tools: [],
// // //     name: "Bob",
// // //     prompt: "You are Bob, a professional report writer. Your job is to take all analysis and risk data and create a well-structured report.",
// // // });

// // // // ✅ Setup Swarm
// // // const checkpointer = new MemorySaver();

// // // const workflow = createSwarm({
// // //     agents: [alice, darth, bob],
// // //     checkpointer,
// // //     defaultActiveAgent: "Alice",
// // // });

// // // // ✅ Compile the app
// // // export const app = workflow.compile({ checkpointer });

// // // // ✅ Run the system
// // // const config = { configurable: { thread_id: "1" } };

// // // const turn1 = await app.invoke(
// // //     {
// // //         messages: [
// // //             {
// // //                 role: "user",
// // //                 content:
// // //                     "give me report on tesla stock analysis(synthetic) and give me report with risk analysis",
// // //             },
// // //         ],
// // //     },
// // //     config
// // // );

// // // console.log("Final output:\n", turn1);

// // // superior persona

// // // async function text(){
// // //     const a = await getAllPersonas(['226472ff-5a25-4449-be1c-ac84051657a7', '1f7116a0-91a6-4cb6-b8f3-9352da071db3'])
// // //     console.log(a, "allSuperiorPersona")

// // // }

// // // text()

// const session = getFileSession();
// async function createNodes() {
//   for (const node of data.nodes) {
//     const props = Object.entries(node.properties)
//       .map(([key, value]) => `${key}: "${value}"`)
//       .join(", ");
//     const query = `MERGE (n:${node.label} {id: "${node.id}"}) SET n += { ${props} }`;
//     await session.run(query);
//   }
// }

// // Create relationships
// async function createRelationships() {
//   for (const rel of data.relationships) {
//     // For simplicity assuming no relationship properties.
//     const query = `MATCH (a {id: "${rel.from}"}), (b {id: "${rel.to}"})
//                    MERGE (a)-[:${rel.type}]->(b)`;
//     await session.run(query);
//   }
// }

// async function createGraph() {
//   try {
//     await createNodes();
//     await createRelationships();
//     console.log("Graph created successfully.");
//   } finally {
//     await session.close();
//     await driver.close();
//   }
// }

// createGraph().catch(console.error);

// // const { getSession } = require('./src/db/neo4j.db');

// // Replace with your AuraDB credentials/URI:

// /**
//  * Performs a multi-hop BFS from given seed nodes,
//  * returning up to maxNodes, and ensuring we open
//  * a new session for each query.
//  *
//  * @param {string[]} seedValues  - e.g. ["d_Strategy"], the property-based IDs
//  * @param {string}   seedProp    - e.g. "id", the property name to match
//  * @param {number}   maxHops     - Maximum hop depth (e.g., 3)
//  * @param {number}   maxNodes    - Maximum number of nodes to return (e.g., 30)
//  * @returns {Promise<{ nodes: any[], rels: any[] }>}
//  */
// // async function extractDeepSubgraphBFS(seedValues, seedProp = 'id', maxHops = 3, maxNodes = 30) {
// //   // First, convert your "seed values" to actual Neo4j internal IDs
// //   // by matching the specified property. Each call uses a separate session.
// //   const seedIds = await fetchInternalIdsByProperty(seedProp, seedValues);
// //   if (seedIds.length === 0) {
// //     console.warn(`No seeds found for ${seedProp} in [${seedValues.join(', ')}]`);
// //     return { nodes: [], rels: [] };
// //   }

// //   // BFS Data Structures
// //   const queue = [];
// //   const visited = new Set();  // track visited (internal) node IDs
// //   const nodeMap = new Map();  // internalId -> nodeData
// //   const relSet = new Set();   // store "startId|endId|relType" for deduplicating edges

// //   // Initialize queue with seeds
// //   for (const sid of seedIds) {
// //     visited.add(sid);
// //     queue.push({ nodeId: sid, depth: 0 });
// //   }

// //   // BFS
// //   while (queue.length > 0) {
// //     const { nodeId, depth } = queue.shift();

// //     // If we've reached the node limit, stop expanding further
// //     if (visited.size >= maxNodes) break;

// //     // 1) Fetch node properties (if not already in nodeMap)
// //     if (!nodeMap.has(nodeId)) {
// //       const nodeData = await fetchNodeProperties(nodeId);
// //       if (nodeData) {
// //         nodeMap.set(nodeId, nodeData);
// //       }
// //     }

// //     // 2) Expand neighbors if depth < maxHops
// //     if (depth < maxHops) {
// //       const neighbors = await fetchNeighbors(nodeId);
// //       for (const nbr of neighbors) {
// //         const nbrId = nbr.nodeId;
// //         const relType = nbr.relType;

// //         // We'll store the relationship in a consistent, undirected way
// //         // (sort nodeId to avoid duplicating reversed edges).
// //         const [start, end] = [Number(nodeId), Number(nbrId)].sort((a, b) => a - b);
// //         relSet.add(`${start}|${end}|${relType}`);

// //         // If neighbor not visited and we're under maxNodes, enqueue
// //         if (!visited.has(nbrId) && visited.size < maxNodes) {
// //           visited.add(nbrId);
// //           queue.push({ nodeId: nbrId, depth: depth + 1 });
// //         }
// //       }
// //     }
// //   }

// //   // Build final arrays
// //   const nodes = [];
// //   for (const [internalId, data] of nodeMap.entries()) {
// //     if (visited.has(internalId)) {
// //       nodes.push(data);
// //     }
// //   }

// //   const rels = [];
// //   for (const rKey of relSet) {
// //     const [startIdStr, endIdStr, relType] = rKey.split('|');
// //     const startId = Number(startIdStr);
// //     const endId = Number(endIdStr);

// //     // Only keep edges if both endpoints are visited
// //     if (visited.has(startId) && visited.has(endId)) {
// //       rels.push({
// //         source: startId,
// //         target: endId,
// //         type: relType
// //       });
// //     }
// //   }

// //   return { nodes, rels };
// // }

// /**
//  * Fetches the internal Neo4j IDs for nodes that match
//  * a given property and value set. Each call uses a new session.
//  */
// // async function fetchInternalIdsByProperty(prop, values) {
// //   const session = getSession();
// //   try {
// //     const query = `
// //       MATCH (n)
// //       WHERE n.${prop} IN $vals
// //       RETURN id(n) AS internalId
// //     `;
// //     const result = await session.run(query, { vals: values });
// //     return result.records.map(r => r.get('internalId'));
// //   } finally {
// //     await session.close();
// //   }
// // }

// /**
//  * Fetch minimal node properties by internal Neo4j ID.
//  * This function opens and closes a session for each call.
//  */
// // async function fetchNodeProperties(internalId) {
// //   const session = getSession();
// //   try {
// //     const query = `
// //       MATCH (n)
// //       WHERE id(n) = $id
// //       RETURN n, labels(n) AS lbls
// //     `;
// //     const result = await session.run(query, { id: internalId });
// //     if (result.records.length === 0) return null;

// //     const rec = result.records[0];
// //     const node = rec.get('n');
// //     const lbls = rec.get('lbls') || [];
// //     return {
// //       _internalId: internalId,
// //       id: node.properties.id || null,
// //       name: node.properties.name || null,
// //       description: node.properties.description || null,
// //       labels: lbls
// //     };
// //   } finally {
// //     await session.close();
// //   }
// // }

// // /**
// //  * Fetch neighbors for a single node (undirected).
// //  * Again, each call uses a new session.
// //  */
// // async function fetchNeighbors(internalId) {
// //   const session = getSession();
// //   try {
// //     const query = `
// //       MATCH (n)-[r]-(m)
// //       WHERE id(n) = $id
// //       RETURN id(m) AS nbrId, type(r) AS relType
// //     `;
// //     const result = await session.run(query, { id: internalId });
// //     return result.records.map(rec => ({
// //       nodeId: rec.get('nbrId'),
// //       relType: rec.get('relType'),
// //     }));
// //   } finally {
// //     await session.close();
// //   }
// // }

// // // -------------------- Example Usage --------------------
// // (async () => {
// //   try {
// //     // Suppose you have a node with node.properties.id = "d_Strategy"
// //     const { nodes, rels } = await extractDeepSubgraphBFS(["d_Strategy"], "id", 3, 30);
// //     console.log("NODES:", nodes);
// //     console.log("RELS:", rels);
// //   } catch (err) {
// //     console.error(err);
// //   }
// // })();

// // console.log(await startRedisConnection())
// // console.log(await setRedisData({
// //   key:"text",
// //   value:{
// //     name:"sdf",
// //     email:"sdfgsd"
// //   },
// //   expiryInSeconds: 3600
// // }))

// // console.log(await getRedisData  ("text"))

// // console.log(await validatorAgent({
// //   userQuery:"How can I reduce compliance costs while improving EBITDA for my hedge fund",
// //   chatContext:"human : what are the hedge fund formula ",

// // console.log(await knowledgeModule('f892ea99-5ece-4fc4-ac20-a644120b1379','How can I reduce compliance costs while improving EBITDA for my hedge fund',''))

// // graph vector

// // console.log(await queryPinecone("god Partical",10,{
// //     indexName:"newvector1",
// //     namespace:"knowledgeGraph",
// //     embeddingModel:textLarge3
// // }))

// // testing new models

// // async function a(){

// // const llm = openaiLLm('gpt-4.1-nano-2025-04-14')

// // const data11 = await llm.invoke([
// //     new SystemMessage("You are a helpful assistant."),
// //     new HumanMessage("hey how are you")
// // ])

// // console.log(data11)
// // }

// // console.log(await a())

// // console.log(await getDirectGraphIdUsingVectorGraph("using ARCF , ARCS LVDI and god partical tell me what is best stretegy for investoment banking"))

// // // console.log(await getKnowledge("what is god partical"))

// // console.log(await chat("what is god partical","dc792bd5-fcb5-4049-99c5-0ea637002cfc","normal",true,[

// //     '4f620c20-c7b3-4f4d-b2fe-55cffefe906d',
// //     '99973854-6344-43bc-a3ef-b5cafb854b19'
// // ]))

// // console.log(outputCompiler(
// //     "title",
// //     "desc",
// //     "author",
// //     ["nen","ljkl"]

// // // ))
// // const dat11a = await getAllSuperiorPersona([238])
// // const per = await getAllPersonas(dat11a.map(item=>item?.route))
// // console.log(per)

// //  const superiorPersonaCreatorLLm = openaiLLm(GPT4_1_NANO);
// //             const superiorPersonaCreatorStructureOp = superiorPersonaCreatorLLm.withStructuredOutput(superiorPersonaSchema)
// //             const superiorPersonaCreator = await superiorPersonaCreatorStructureOp.invoke([
// //                 new SystemMessage(`you are superior persona creator means you will be given user's query and chat history using that chat history and user query you have to generate very PHD level persona for the query. it must be expert.
// //                     - to do that
// //                      analyze user's query and for that topic create team of persona or team of experts that can work together to solve the problem.
// //                     `),
// //                 new HumanMessage(`
// //                         here are your inputs :
// //                         1. user query : ${"tesla stock analysis for 2025"}
// //                         2. chat history : ${""}

// //                         -properly define the quantity of the persona based on the depth and complexity of the user's query.

// //                         -minimum is 30 persona and maximum is 150 persona.
// //                         `)
// //             ])
// //             console.log(superiorPersonaCreator.personas)

// console.log(await logErrorForJob(8,"test error message"))
// const data = await storeNewJob('cf08b884-267b-4f21-a245-70086d61b77b',82,'1f7116a0-91a6-4cb6-b8f3-9352da071db3')
// console.log(data)
// const id = data.data.id
// console.log(await getJobDetails(id))
// const node = [
//     {
//         "id": 186,
//         "labels": [
//             "Session"
//         ],
//         "properties": {
//             "id": "c314e34c-0ca3-4a25-8ec8-2ba518fff81a"
//         }
//     },
//     {
//         "id": 196,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI Simulation Platforms Cluster",
//             "description": "A dense cluster representing all platforms, software, tools, and architectures dedicated to simulation of artificial intelligence behavior, agent-based modeling, and virtual environment testing. It enables similarity retrieval and knowledge exploration around different AI simulation solutions, their architectures, and comparative features. This cluster links various platforms such as AI SimWorld, virtual sandboxes, and related simulation architectures for industry, education, urban and disaster scenarios.",
//             "similaritySearchTerm": "AI simulation platforms AI sandbox virtual agent simulation software",
//             "id": "cluster_ai_simulation_platforms"
//         }
//     },
//     {
//         "id": 187,
//         "labels": [
//             "SoftwarePlatform"
//         ],
//         "properties": {
//             "name": "AI SimWorld Simulation Software Platform",
//             "description": "Software platform designed to simulate, test, and analyze AI behavior across diverse environments, industries, and societal conditions, enabling users to model resources, populations, environmental factors, and AI agent capabilities to gain insights into emergent behavior, ethical implications, and performance of AI systems.",
//             "id": "ai_simworld"
//         }
//     },
//     {
//         "id": 212,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Simulation Architecture Cluster",
//             "description": "This cluster organizes all primary components, configurable parameters, features, and operational mechanisms related to the 'AI SimWorld Simulation Software Platform.' It covers the entire conceptual and technical landscape, including environment design, AI behavior modeling, interaction dynamics, reporting features, and a spectrum of simulation parameters (population, resources, ethics, etc.). This structure is essential for understanding the platform's holistic capabilities, its flexibility for scenario building, and its value in systematically exploring safe, ethical, and efficient deployment of AI technologies in diverse real-world-like scenarios. Use this cluster for comprehensive analysis, advanced simulation-based research, software feature extension, and as a reference framework for both platform designers and end-users. It provides dataset groupings and contextual framing necessary for impact studies, technical assessments, and practical integrations in the AI simulation domain.",
//             "id": "cluster_ai_simworld_architecture"
//         }
//     },
//     {
//         "id": 189,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Configurable AI Agent Behaviour",
//             "description": "Allows the definition of AI agent characteristics, including intelligence levels, learning capabilities, decision-making constraints, and ethical guidelines to observe how AI adapts and performs in complex simulated scenarios.",
//             "id": "feature_configurable_ai_behaviour"
//         }
//     },
//     {
//         "id": 188,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Customizable Environments",
//             "description": "This feature allows users to create detailed virtual environments, specifying population dynamics, resource availability, and environmental challenges for AI to interact with, thus enabling a wide range of scenario configurations.",
//             "id": "feature_customizable_environments"
//         }
//     },
//     {
//         "id": 190,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Interaction Dynamics",
//             "description": "This feature enables the simulation and analysis of AI-to-human and AI-to-AI interactions, including collaborative, competitive, and emergent behaviors such as unintended consequences or collective innovation.",
//             "id": "feature_interaction_dynamics"
//         }
//     },
//     {
//         "id": 191,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Detailed Analysis and Reports",
//             "description": "This feature provides tools for generating visualizations and statistical reports on AI efficiency, resource utilization, adaptation, and the societal and ethical implications of AI behavior in simulations.",
//             "id": "feature_analysis_reports"
//         }
//     },
//     {
//         "id": 192,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Communication Style Parameter",
//             "description": "Defines the communication protocol or style (formal, informal, data-driven) used between AI agents and with humans.",
//             "similaritySearchTerm": "AI communication style parameter",
//             "id": "parameter_communication_style"
//         }
//     },
//     {
//         "id": 193,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Cultural, Social, and Behavioral Dynamics Parameter",
//             "description": "Introduces cultural, social, and behavioral norms that impact human agent behaviors within simulations.",
//             "similaritySearchTerm": "cultural dynamics social norms behavioral parameter",
//             "id": "parameter_cultural_dynamics"
//         }
//     },
//     {
//         "id": 194,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Evolution and Regression Over Time Parameter",
//             "description": "Determines how AI agents may evolve, improve, or regress based on feedback from their simulated environment.",
//             "similaritySearchTerm": "AI evolution over time parameter",
//             "id": "parameter_evolution_over_time"
//         }
//     },
//     {
//         "id": 195,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Small Business Support Use Case",
//             "description": "Modeling AI-driven solutions for small businesses, emphasizing inventory optimization, customer engagement strategies, and adapting to real-world constraints such as fluctuating demand and resource limitations.",
//             "id": "use_case_small_business"
//         }
//     },
//     {
//         "id": 236,
//         "labels": [
//             "SoftwarePlatform"
//         ],
//         "properties": {
//             "name": "AI SimWorld: AI Simulation Software Platform",
//             "description": "A conceptual platform for AI behavior simulation across diverse environments, industries, and societal contexts. Allows environment design, scenario simulation, AI behavior configuration, and outcome analysis for testing and predicting AI's societal impact and adaptation.",
//             "similaritySearchTerm": "AI SimWorld Simulation Platform AI sandbox AI behavior analysis",
//             "id": "ai_simworld_virtual_sandbox_platform"
//         }
//     },
//     {
//         "id": 256,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Resource Scarcity and Collaboration Models Parameter",
//             "description": "Models scarce or collaborative access to critical resources like energy, data, and human partnership, affecting simulation outcomes.",
//             "similaritySearchTerm": "resource scarcity collaboration model parameter",
//             "id": "parameter_resource_scarcity_models"
//         }
//     },
//     {
//         "id": 257,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Crisis and Disaster Scenario Parameter",
//             "description": "Enables the introduction of unexpected events such as natural disasters, ethical crises, or system sabotage for robust AI behavior analysis.",
//             "similaritySearchTerm": "AI crisis and disaster scenario parameter",
//             "id": "parameter_crisis_scenarios"
//         }
//     },
//     {
//         "id": 258,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Hierarchical AI System Interaction Parameter",
//             "description": "Configures AI agent interactions within hierarchical organizational structures such as businesses or governments.",
//             "similaritySearchTerm": "hierarchical AI system interaction parameter",
//             "id": "parameter_hierarchical_interactions"
//         }
//     },
//     {
//         "id": 259,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Learning Algorithm Bias Parameter",
//             "description": "Introduces and analyses possible learning biases in AI agent algorithms to assess potential for unintended consequences.",
//             "similaritySearchTerm": "AI learning algorithm bias parameter",
//             "id": "parameter_learning_biases"
//         }
//     },
//     {
//         "id": 260,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Ethical Constraints Framework Parameter",
//             "description": "Sets customizable ethical constraints and frameworks for AI decision-making to allow exploration of different value systems and ethics.",
//             "similaritySearchTerm": "AI ethical constraints decision framework parameter",
//             "id": "parameter_ethical_constraints"
//         }
//     },
//     {
//         "id": 261,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Task Time Sensitivity and Urgency Parameter",
//             "description": "Adds time constraints or urgency to simulation tasks to evaluate AI responsiveness and performance under pressure.",
//             "similaritySearchTerm": "task time sensitivity urgency parameter AI",
//             "id": "parameter_time_sensitivity"
//         }
//     },
//     {
//         "id": 262,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI System Interconnectivity Parameter",
//             "description": "Models the interconnection and collaboration among multiple AI agents and systems across regions or sectors.",
//             "similaritySearchTerm": "AI system interconnectivity network parameter",
//             "id": "parameter_interconnectivity"
//         }
//     },
//     {
//         "id": 263,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Educational System Enhancement Use Case",
//             "description": "Simulation of AI’s impact on educational systems, including personalized learning plan development, teacher assistance, and optimization of administrative tasks. Evaluates outcomes like improved learning results based on class size, student variance, and resource levels.",
//             "id": "use_case_education_ai"
//         }
//     },
//     {
//         "id": 264,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Smart City Traffic Management Use Case",
//             "description": "Simulation of AI for managing urban traffic flows, optimizing congestion responses, handling unexpected events, and leveraging real-time data to ensure road network efficiency and accident response.",
//             "id": "use_case_smart_city_traffic"
//         }
//     },
//     {
//         "id": 265,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Disaster Relief Coordination Use Case",
//             "description": "Simulation of AI systems coordinating logistics and resource allocation during natural disasters, with the goal of maximizing rescue effectiveness, minimizing casualties, and optimizing the delivery of emergency aid.",
//             "id": "use_case_disaster_relief"
//         }
//     },
//     {
//         "id": 245,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Virtual Sandbox Core Cluster",
//             "description": "This cluster comprehensively organizes all conceptual, architectural, and functional elements of the AI SimWorld simulation platform. It covers the platform's foundational idea of simulating AI behavior in a virtual sandbox for a range of domains, enabling stakeholders to define environments, adjust agent characteristics, simulate diverse real-world scenarios such as smart cities, disaster relief, education, and small business support. The cluster includes all parameters enabling simulation accuracy (resource scarcity, population dynamics, ethical dilemmas, learning biases, network interconnectivity, cultural factors, crisis events, etc.), the key features of the software (customizable environments, scenario analysis, outcome reports), and a spectrum of use cases illustrating practical applications. This cluster is indispensable for anyone seeking insight into AI simulation software, virtual testing platforms for AI, scenario-based AI study, or ethical and innovative AI deployment research. It enables deep vector-based similarity analysis, domain-based retrieval, scenario-based studies, and comprehensive AI platform comparison.",
//             "similaritySearchTerm": "AI SimWorld virtual sandbox platform core features concepts parameters use cases",
//             "id": "cluster_ai_simworld_virtual_sandbox_core_2024"
//         }
//     },
//     {
//         "id": 244,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Simulation Platform Enhanced Cluster",
//             "description": "This cluster represents the full enhanced architecture of the AI SimWorld Virtual Sandbox Platform, focused on the simulation and analysis of AI behavior in custom, complex environments. The cluster organizes the platform, its features, simulation parameters, and use cases. It is suitable for retrieving information on scenario modeling, simulating emergent AI phenomena, exploring AI ethics, and analyzing impact across industries such as education, smart cities, disaster relief, and business operations. The cluster consolidates all logic, design elements, and customizable simulation aspects described for the AI SimWorld platform, forming the core reference point for similarity and retrieval-based analysis. Use this cluster when searching for knowledge about designing, running, or interpreting AI behavior experiments under diverse controllable conditions, or when assessing the societal and commercial value of AI sandbox simulation frameworks.",
//             "similaritySearchTerm": "ai simworld platform enhanced cluster ai simulation architecture advanced sandbox systems custom environments scenario modeling features parameters use cases ethics emergence education traffic disaster business",
//             "id": "cluster_ai_simworld_architecture_enhanced"
//         }
//     },
//     {
//         "id": 203,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Customizable Virtual Environment Design",
//             "description": "Allows users to create complex, parameter-driven virtual environments including resource availability, population dynamics, and unique environmental challenges for testing AI and human/AI agent interactions.",
//             "id": "feature_environment_design"
//         }
//     },
//     {
//         "id": 204,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "AI Interaction Dynamics and Emergent Phenomena Analysis Feature",
//             "description": "Studies AI-to-human and AI-to-AI interaction patterns, evaluates collaborative and competitive behaviors, and detects emergent consequences or innovations.",
//             "similaritySearchTerm": "AI simulation interaction dynamics and emergence feature",
//             "id": "feature_interaction_and_emergence"
//         }
//     },
//     {
//         "id": 205,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Advanced Analysis and Reporting Feature",
//             "description": "Provides detailed reporting with visualizations and statistics on AI efficiency, adaptability, ethical consequences, and the detection of risks and opportunities.",
//             "similaritySearchTerm": "AI simworld advanced analysis and reports",
//             "id": "feature_advanced_analysis_reporting"
//         }
//     },
//     {
//         "id": 206,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Population Dynamics Simulation Parameter",
//             "description": "Defines the size, composition, and interaction patterns of human and AI agent populations within simulation environments.",
//             "similaritySearchTerm": "population dynamics simulation parameter AI",
//             "id": "parameter_population_dynamics"
//         }
//     },
//     {
//         "id": 207,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Resource Availability and Scarcity Parameter",
//             "description": "Controls the abundance, scarcity, and distribution of essential resources such as energy, data, and computational power in simulated environments.",
//             "similaritySearchTerm": "resource availability parameter AI",
//             "id": "parameter_resource_availability"
//         }
//     },
//     {
//         "id": 208,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Environmental and Ethical Challenges Parameter",
//             "description": "Introduces environmental constraints or ethical dilemmas that may affect decision-making and behavior of AI agents.",
//             "similaritySearchTerm": "environmental challenges ethical dilemmas parameter AI",
//             "id": "parameter_environmental_challenges"
//         }
//     },
//     {
//         "id": 209,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Intelligence Levels",
//             "description": "Adjusts sophistication of AI agents from rule-based systems to advanced learning models, affecting their capability to perceive and respond to the environment.",
//             "id": "parameter_intelligence_levels"
//         }
//     },
//     {
//         "id": 210,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Agent Learning and Adaptation Capability Parameter",
//             "description": "Indicates whether AI agents can learn from the environment and adapt their strategies over time.",
//             "similaritySearchTerm": "AI agent learning adaptation parameter",
//             "id": "parameter_learning_capabilities"
//         }
//     },
//     {
//         "id": 211,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "Resource Scarcity Models",
//             "description": "Allows variation in the availability of critical resources like data, energy, human collaboration, providing stress-testing for AI strategies.",
//             "id": "parameter_resource_scarcity"
//         }
//     },
//     {
//         "id": 218,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Simulation Parameters Cluster",
//             "description": "This subcluster includes all tunable input parameters that drive the simulation environment and AI agent behavior within AI SimWorld. Examples are resource scarcity, communication style, ethics, learning bias, interconnectivity, crisis scenarios, and cultural norms. Useful for parameter-driven research, input space analysis, and simulation design comparison.",
//             "similaritySearchTerm": "AI SimWorld simulation platform parameters variables configuration",
//             "id": "cluster_ai_simworld_platform_parameters"
//         }
//     },
//     {
//         "id": 213,
//         "labels": [
//             "SoftwarePlatform"
//         ],
//         "properties": {
//             "name": "AI SimWorld Simulation Software Platform",
//             "description": "AI SimWorld is a simulation software platform designed to test and analyze artificial intelligence behavior under diverse scenarios, including customizable environments, configurable AI behaviors, interaction dynamics, and detailed analytical reporting to guide ethical and effective AI integration in real-world domains.",
//             "id": "ai_simworld_simulation_platform"
//         }
//     },
//     {
//         "id": 239,
//         "labels": [
//             "Parameter"
//         ],
//         "properties": {
//             "name": "AI Agent Intelligence Level Parameter",
//             "description": "Specifies the sophistication of AI agent intelligence, ranging from simple rule-based logic to advanced learning and adaptation.",
//             "similaritySearchTerm": "AI agent intelligence level parameter",
//             "id": "parameter_agent_intelligence_levels"
//         }
//     },
//     {
//         "id": 215,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Platform Expanded Cluster",
//             "description": "This cluster organizes and integrates all elements uniquely associated with the AI SimWorld Simulation Software Platform, including its features, parameters, use cases, and overall architecture. It serves as a bridge between new strategic ideas and the core feature/parameter structure. The description is dense with all architectural, usability, feature expansion, and cross-linkages required to innovate within simulation-driven artificial intelligence research, policy design, performance evaluation, and experimentation in diverse practical domains.",
//             "id": "cluster_ai_simworld_expanded"
//         }
//     },
//     {
//         "id": 237,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Customizable Virtual Environment Design Feature",
//             "description": "Allows users to create virtual environments by specifying population dynamics, resources, and environmental challenges, facilitating the testing of AI agent behavior in tailored scenarios.",
//             "similaritySearchTerm": "AI simulation customizable environment design feature",
//             "id": "feature_virtual_environment_design"
//         }
//     },
//     {
//         "id": 238,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Configurable AI Agent Behavior Feature",
//             "description": "Enables configuration of AI agent intelligence, learning abilities, and ethical constraints. Supports rule-based to advanced machine learning models and allows adaptation of agent behaviors to simulated environments.",
//             "similaritySearchTerm": "AI platform configurable agent behaviour feature",
//             "id": "feature_configurable_ai_agent_behavior"
//         }
//     },
//     {
//         "id": 240,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI in Educational System Enhancement Use Case",
//             "description": "Simulates the effects and potential benefits of deploying AI to personalize learning, assist teachers, and improve school performance in dynamic educational environments.",
//             "similaritySearchTerm": "AI education system enhancement simulation use case",
//             "id": "use_case_ai_education_enhancement"
//         }
//     },
//     {
//         "id": 241,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Smart City Traffic Management Simulation Use Case",
//             "description": "Simulates AI's ability to optimize traffic flow, manage road conditions, and handle unexpected urban transportation events.",
//             "similaritySearchTerm": "AI traffic management smart city simulation use case",
//             "id": "use_case_smart_city_traffic_management"
//         }
//     },
//     {
//         "id": 242,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Disaster Relief and Coordination Simulation Use Case",
//             "description": "Simulates and analyzes AI roles in coordinating logistics and distributing resources during large-scale disaster scenarios.",
//             "similaritySearchTerm": "AI disaster relief coordination simulation use case",
//             "id": "use_case_disaster_relief_coordination"
//         }
//     },
//     {
//         "id": 243,
//         "labels": [
//             "UseCase"
//         ],
//         "properties": {
//             "name": "AI Small Business Operational Support Use Case",
//             "description": "Simulates the application of AI for inventory management, customer engagement, and efficiency optimization for small businesses under variable market conditions.",
//             "similaritySearchTerm": "AI small business support simulation use case",
//             "id": "use_case_small_business_support"
//         }
//     },
//     {
//         "id": 214,
//         "labels": [
//             "Feature"
//         ],
//         "properties": {
//             "name": "Configurable AI Agent Behaviour",
//             "description": "Provides flexible AI agent behavior modeling, supporting intelligence levels from rule-based to machine learning, learning capabilities, and setting of ethical constraints and decision-making frameworks.",
//             "id": "feature_configurable_ai_agent_behaviour"
//         }
//     },
//     {
//         "id": 216,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Platform Core Idea Cluster",
//             "description": "This cluster encompasses the fundamental concept, vision, and strategic intent behind the AI SimWorld Simulation Software Platform. It covers the virtual sandbox for simulating AI behavior in fully customizable environments, scenario simulation, analysis, and reporting of AI performance, emergent behavior, and societal impact. The cluster includes how users can define resources, populations, and ethical frameworks, as well as the platform’s value for anticipating and guiding AI’s evolution. Use this cluster for insights into the purpose, design rationale, and potential innovation drivers of AI SimWorld, as well as for evaluating the forward-thinking approach for ethical and effective AI integration in various domains. It is critical for strategic decision-makers, architects, and anyone studying the alignment of AI simulation platforms with real-world applications, feedback mechanisms, and future roadmap analysis.",
//             "id": "cluster_ai_simworld_platform_core_idea"
//         }
//     },
//     {
//         "id": 217,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Key Features Cluster",
//             "description": "Subcluster grouping the high-level core capabilities, critical configuration options, and functional modules of the AI SimWorld software. It covers scenarios, environment creation, agent behavior configuration, and analytic/reporting utilities in one logical group. This feature-focused cluster is ideal for performing functional similarity studies and technical exploration around simulation capability sets.",
//             "similaritySearchTerm": "AI SimWorld simulation platform features and functions",
//             "id": "cluster_ai_simworld_platform_features"
//         }
//     },
//     {
//         "id": 219,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "AI SimWorld Simulation Use Cases Cluster",
//             "description": "Cluster aggregating all scenario-based application examples for AI SimWorld, ranging from educational system enhancement, smart city traffic management, disaster relief coordination, to small business support. The cluster enables rapid use case comparison, search for application domains, and supports scenario-driven AI research.",
//             "similaritySearchTerm": "AI SimWorld simulation use cases application scenarios",
//             "id": "cluster_ai_simworld_platform_usecases"
//         }
//     },
//     {
//         "id": 197,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "Customer Data Cluster",
//             "description": "This cluster contains a comprehensive and detailed collection of structured customer data records. It aggregates information about individual customers, such as customer ID, full name, company affiliation, geographical location (city and country), contact information (multiple phones and email addresses), subscription details including dates and websites, and company attributes. Use this cluster when you need to retrieve or analyze customer identities, contact tracing, subscription trends, customer-company associations, or demographic distributions. It is critical for CRM analytics, customer segmentation, sales targeting, support workflows, and all scenarios requiring granular access to direct customer information. This cluster provides the data foundation for advanced analytics such as churn prediction, lifetime value calculations, behavioral segmentation, campaign management, and customer outreach, and can be cross-referenced for detecting duplicates, tracing customer movement across companies and geographies, and conducting comprehensive customer portfolio analysis.",
//             "id": "cluster_customer_data"
//         }
//     },
//     {
//         "id": 198,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Sheryl Baxter Rasmussen Group Chile",
//             "description": "Customer with ID DD37Cf93aecA6Dc: Sheryl Baxter, company Rasmussen Group, located in East Leonard, Chile. Primary contacts: 229.077.5154, 397.884.0519x718; email: zunigavanessa@smith.info; subscription date: 2020-08-24; website: http://www.stephenson.com/.",
//             "id": "customer_dd37cf93aeca6dc"
//         }
//     },
//     {
//         "id": 199,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Preston Lozano Vega-Gentry Djibouti",
//             "description": "Customer with ID 1Ef7b82A4CAAD10: Preston Lozano, company Vega-Gentry, located in East Jimmychester, Djibouti. Primary contacts: 5153435776, 686-620-1820x944; email: vmata@colon.com; subscription date: 2021-04-23; website: http://www.hobbs.com/.",
//             "id": "customer_1ef7b82a4caad10"
//         }
//     },
//     {
//         "id": 200,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Roy Berry Murillo-Perry Antigua and Barbuda",
//             "description": "Customer with ID 6F94879bDAfE5a6: Roy Berry, company Murillo-Perry, located in Isabelborough, Antigua and Barbuda. Primary contacts: +1-539-402-0259, (496)978-3969x58947; email: beckycarr@hogan.com; subscription date: 2020-03-25; website: http://www.lawrence.com/.",
//             "id": "customer_6f94879bda5ea6a"
//         }
//     },
//     {
//         "id": 201,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Linda Olsen Dominguez, Mcmillan and Donovan Dominican Republic",
//             "description": "Customer with ID 5Cef8BFA16c5e3c: Linda Olsen, company Dominguez, Mcmillan and Donovan, located in Bensonview, Dominican Republic. Primary contacts: 001-808-617-6467x12895, +1-813-324-8756; email: stanleyblackwell@benson.org; subscription date: 2020-06-02; website: http://www.good-lyons.com/.",
//             "id": "customer_5cef8bfa16c5e3c"
//         }
//     },
//     {
//         "id": 202,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Joanna Bender Martin, Lang and Andrade Slovakia (Slovak Republic)",
//             "description": "Customer with ID 053d585Ab6b3159: Joanna Bender, company Martin, Lang and Andrade, located in West Priscilla, Slovakia (Slovak Republic). Primary contacts: 001-234-203-0635x76146, 001-199-446-3860x3486; email: colinalvarado@miles.net; subscription date: 2021-04-17; website: https://goodwin-ingram.com/.",
//             "id": "customer_053d585ab6b3159"
//         }
//     },
//     {
//         "id": 220,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "Expanded Customer Data Cluster",
//             "description": "This cluster contains extensive customer data records derived from a large, multi-national customer listing. It comprises personal attributes such as unique customer ID, full name, company, city, country, primary and secondary phone numbers, email address, subscription date, and associated company website for each customer. This cluster serves as a centralized organizational node for all structured customer-related information—useful for customer analytics, building customer profiles, demographic segmentation, behavioral analytics, and market research. Leverage this cluster for searching, retrieving, and analyzing individual customers or generating aggregate statistics for global customer populations. The dataset is suitable for customer lifetime value analysis, churn prediction, international market segmentation, or B2B relationship mapping. It interlinks with prior customer data and extends the scale and diversity of the overall customer data network, thus helping users understand, analyze, and derive actionable insights from complex worldwide customer bases.",
//             "id": "cluster_customer_data_expanded"
//         }
//     },
//     {
//         "id": 221,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Brett Mullen Sanford, Davenport and Giles Bulgaria",
//             "description": "Customer with ID 0e04AFde9f225dE: Brett Mullen, company Sanford, Davenport and Giles, located in Kimport, Bulgaria. Primary contacts: 001-583-352-7197x297, 001-333-145-0369; email: asnow@colon.com; subscription date: 2021-04-12; website: https://hammond-ramsey.com/.",
//             "id": "customer_0e04afde9f225de"
//         }
//     },
//     {
//         "id": 222,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Aimee Downs Steele Group Bosnia and Herzegovina",
//             "description": "Customer with ID 2d08FB17EE273F4: Aimee Downs, company Steele Group, located in Chavezborough, Bosnia and Herzegovina. Primary contacts: (283)437-3886x88321, 999-728-1637; email: louis27@gilbert.com; subscription date: 2020-02-25; website: http://www.berger.net/.",
//             "id": "customer_2d08fb17ee273f4"
//         }
//     },
//     {
//         "id": 223,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Darren Peck Lester, Woodard and Mitchell Pitcairn Islands",
//             "description": "Customer with ID EA4d384DfDbBf77: Darren Peck, company Lester, Woodard and Mitchell, located in Lake Ana, Pitcairn Islands. Primary contacts: (496)452-6181x3291, +1-247-266-0963x4995; email: tgates@cantrell.com; subscription date: 2021-08-24; website: https://www.le.com/.",
//             "id": "customer_ea4d384dfdbbf77"
//         }
//     },
//     {
//         "id": 224,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Sheryl Meyers Browning-Simon Cyprus",
//             "description": "Customer with ID C2dE4dEEc489ae0: Sheryl Meyers, company Browning-Simon, located in Robersonstad, Cyprus. Primary contacts: 854-138-4911x5772, +1-448-910-2276x729; email: mariokhan@ryan-pope.org; subscription date: 2020-01-13; website: https://www.bullock.net/.",
//             "id": "customer_c2de4deec489ae0"
//         }
//     },
//     {
//         "id": 225,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Michelle Gallagher Beck-Hendrix Timor-Leste",
//             "description": "Customer with ID 8C2811a503C7c5a: Michelle Gallagher, company Beck-Hendrix, located in Elaineberg, Timor-Leste. Primary contacts: 739.218.2516x459, 001-054-401-0347x617; email: mdyer@escobar.net; subscription date: 2021-11-08; website: https://arias.com/.",
//             "id": "customer_8c2811a503c7c5a"
//         }
//     },
//     {
//         "id": 226,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Carl Schroeder Oconnell, Meza and Everett Guernsey",
//             "description": "Customer with ID 216E205d6eBb815: Carl Schroeder, company Oconnell, Meza and Everett, located in Shannonville, Guernsey. Primary contacts: 637-854-0256x825, 114.336.0784x788; email: kirksalas@webb.com; subscription date: 2021-10-20; website: https://simmons-hurley.com/.",
//             "id": "customer_216e205d6ebb815"
//         }
//     },
//     {
//         "id": 227,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Jenna Dodson Hoffman, Reed and Mcclain Vietnam",
//             "description": "Customer with ID CEDec94deE6d69B: Jenna Dodson, company Hoffman, Reed and Mcclain, located in East Andrea, Vietnam. Primary contacts: (041)737-3846, +1-556-888-3485x42608; email: mark42@robbins.com; subscription date: 2020-11-29; website: http://www.douglas.net/.",
//             "id": "customer_cedec94dee6d69b"
//         }
//     },
//     {
//         "id": 228,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Tracey Mata Graham-Francis Togo",
//             "description": "Customer with ID e35426EbDEceaFF: Tracey Mata, company Graham-Francis, located in South Joannamouth, Togo. Primary contacts: 001-949-844-8787, (855)713-8773; email: alex56@walls.org; subscription date: 2021-12-02; website: http://www.beck.com/.",
//             "id": "customer_e35426ebdeceaff"
//         }
//     },
//     {
//         "id": 229,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Kristine Cox Carpenter-Cook Sri Lanka",
//             "description": "Customer with ID A08A8aF8BE9FaD4: Kristine Cox, company Carpenter-Cook, located in Jodyberg, Sri Lanka. Primary contacts: 786-284-3358x62152, +1-315-627-1796x8074; email: holdenmiranda@clarke.com; subscription date: 2021-02-08; website: https://www.brandt.com/.",
//             "id": "customer_a08a8af8be9fad4"
//         }
//     },
//     {
//         "id": 230,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Faith Lutz Carter-Hancock Singapore",
//             "description": "Customer with ID 6fEaA1b7cab7B6C: Faith Lutz, company Carter-Hancock, located in Burchbury, Singapore. Primary contacts: (781)861-7180x8306, 207-185-3665; email: cassieparrish@blevins-chapman.net; subscription date: 2022-01-26; website: http://stevenson.org/.",
//             "id": "customer_6feaa1b7cab7b6c"
//         }
//     },
//     {
//         "id": 231,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Miranda Beasley Singleton and Sons Oman",
//             "description": "Customer with ID 8cad0b4CBceaeec: Miranda Beasley, company Singleton and Sons, located in Desireeshire, Oman. Primary contacts: 540.085.3135x185, +1-600-462-6432x21881; email: vduncan@parks-hardy.com; subscription date: 2022-04-12; website: http://acosta.org/.",
//             "id": "customer_8cad0b4cbceaeec"
//         }
//     },
//     {
//         "id": 232,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Caroline Foley Winters-Mendoza Western Sahara",
//             "description": "Customer with ID a5DC21AE3a21eaA: Caroline Foley, company Winters-Mendoza, located in West Adriennestad, Western Sahara. Primary contacts: 936.222.4746x9924, 001-469-948-6341x359; email: holtgwendolyn@watson-davenport.com; subscription date: 2021-03-10; website: http://www.benson-roth.com/.",
//             "id": "customer_a5dc21ae3a21eaa"
//         }
//     },
//     {
//         "id": 233,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Greg Mata Valentine LLC Mozambique",
//             "description": "Customer with ID F8Aa9d6DfcBeeF8: Greg Mata, company Valentine LLC, located in Lake Leslie, Mozambique. Primary contacts: (701)087-2415, (195)156-1861x26241; email: jaredjuarez@carroll.org; subscription date: 2022-03-26; website: http://pitts-cherry.com/.",
//             "id": "customer_f8aa9d6dfcbeef8"
//         }
//     },
//     {
//         "id": 234,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Clifford Jacobson Simon LLC South Georgia and the South Sandwich Islands",
//             "description": "Customer with ID F160f5Db3EfE973: Clifford Jacobson, company Simon LLC, located in Harmonview, South Georgia and the South Sandwich Islands. Primary contacts: 001-151-330-3524x0469, (748)477-7174; email: joseph26@jacobson.com; subscription date: 2020-09-24; website: https://mcconnell.com/.",
//             "id": "customer_f160f5db3efe973"
//         }
//     },
//     {
//         "id": 235,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Joanna Kirk Mays-Mccormick French Polynesia",
//             "description": "Customer with ID 0F60FF3DdCd7aB0: Joanna Kirk, company Mays-Mccormick, located in Jamesshire, French Polynesia. Primary contacts: (266)131-7001x711, (283)312-5579x11543; email: tuckerangie@salazar.net; subscription date: 2021-09-24; website: https://www.camacho.net/.",
//             "id": "customer_0f60ff3ddcd7ab0"
//         }
//     },
//     {
//         "id": 246,
//         "labels": [
//             "Cluster"
//         ],
//         "properties": {
//             "name": "Customer Data Full Extended Cluster",
//             "description": "This cluster aggregates the complete, expanded, and granular information on individual customers, covering detailed personal attributes, business affiliations, subscription timings, geographical location (country, city), communication preferences, company association, and contact information. It is specifically tailored for in-depth customer-centric data operations, research, and analytics, allowing comprehensive filtering, similarity search, customer segmentation, geo-demographic analysis, trend detection (based on subscription periods), communication behavior exploration, and company-customer network exploration. This cluster serves as the canonical grouping for current and future customer records, including all aspects relevant for CRM, marketing analytics, business development, fraud detection, and contact tracing. Use this cluster whenever you need to analyze, group, filter, or find similarities within customer records based on any attribute, behavioral pattern, contact preference, or temporal subscription information. The cluster supports multidimensional similarity search and can power vector-based machine learning pipelines for customer intelligence, segmentation, lifetime value analysis, churn prediction, or cross-reference to other domains like software usage, market vertical affiliation, global expansion, or regulatory compliance. It includes customer details across 100+ countries, various companies, industries, and communication channels, ideal for high-recall and high-precision queries in customer search or recommendation contexts.",
//             "similaritySearchTerm": "comprehensive customer record person customer data contacts company subscription geo-demographic segmentation analytics business CRM marketing full detail",
//             "id": "cluster_customer_data_full_extended"
//         }
//     },
//     {
//         "id": 0,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Tom Trujillo Mcgee Group Denmark",
//             "description": "Tom Trujillo, customer at Mcgee Group, Cunninghamborough, Denmark. Contact details: Phone 1: 416-338-3758, Phone 2: (775)890-7209, Email: tapiagreg@beard.info, Subscription date: 2022-01-13, Website: http://www.daniels-klein.com/.",
//             "similaritySearchTerm": "Tom Trujillo customer Mcgee Group Denmark contacts demographic subscription",
//             "id": "customer_679c6c83dd872d6"
//         }
//     },
//     {
//         "id": 1,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Gabriel Mejia Adkins-Salinas Liechtenstein",
//             "description": "Gabriel Mejia, customer at Adkins-Salinas, Port Annatown, Liechtenstein. Contact details: Phone 1: 4077245425, Phone 2: 646.044.0696x66800, Email: coleolson@jennings.net, Subscription date: 2021-04-24, Website: https://patel-hanson.info/.",
//             "similaritySearchTerm": "Gabriel Mejia customer Adkins-Salinas Liechtenstein contacts demographic subscription",
//             "id": "customer_7ce381e4afa4ba9"
//         }
//     },
//     {
//         "id": 2,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Kaitlyn Santana Herrera Group United States of America",
//             "description": "Kaitlyn Santana, customer associated with Herrera Group, living in New Kaitlyn, United States of America. Contact details: Phone 1: 6303643286, Phone 2: 447-710-6202x07313, Email: georgeross@miles.org, Subscription date: 2021-09-21, Website: http://pham.com/.",
//             "similaritySearchTerm": "Kaitlyn Santana customer Herrera Group United States of America contacts demographic subscription",
//             "id": "customer_a09aec6e3bf70ee"
//         }
//     },
//     {
//         "id": 3,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Faith Moon Waters, Chase and Aguilar Bahamas",
//             "description": "Faith Moon, customer at Waters, Chase and Aguilar, West Marthaburgh, Bahamas. Contact details: Phone 1: +1-586-217-0359x6317, Phone 2: +1-818-199-1403, Email: willistonya@randolph-baker.com, Subscription date: 2021-11-03, Website: https://spencer-charles.info/.",
//             "similaritySearchTerm": "Faith Moon customer Waters Chase and Aguilar Bahamas contacts demographic subscription",
//             "id": "customer_aa9baffbc3710fe"
//         }
//     },
//     {
//         "id": 4,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Tammie Haley Palmer, Barnes and Houston Belize",
//             "description": "Tammie Haley, customer at Palmer, Barnes and Houston, East Teresa, Belize. Contact details: Phone 1: 001-276-734-4113x6087, Phone 2: (430)300-8770, Email: harrisisaiah@jenkins.com, Subscription date: 2022-01-04, Website: http://evans-simon.com/.",
//             "similaritySearchTerm": "Tammie Haley customer Palmer Barnes and Houston Belize contacts demographic subscription",
//             "id": "customer_e11dfb2db8c9f72"
//         }
//     },
//     {
//         "id": 5,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Nicholas Sosa Jordan Ltd Uruguay",
//             "description": "Nicholas Sosa, customer at Jordan Ltd, South Hunter, Uruguay. Contact details: Phone 1: (661)425-6042, Phone 2: 975-998-1519, Email: fwolfe@dorsey.com, Subscription date: 2021-08-10, Website: https://www.fleming-richards.com/.",
//             "similaritySearchTerm": "Nicholas Sosa customer Jordan Ltd Uruguay contacts demographic subscription",
//             "id": "customer_889ecf90f68c5da"
//         }
//     },
//     {
//         "id": 6,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Jordan Gay Glover and Sons Solomon Islands",
//             "description": "Jordan Gay, customer at Glover and Sons, South Walter, Solomon Islands. Contact details: Phone 1: 7208417020, Phone 2: 8035336772, Email: tiffanydavies@harris-mcfarland.org, Subscription date: 2021-02-24, Website: http://www.lee.org/.",
//             "similaritySearchTerm": "Jordan Gay customer Glover and Sons Solomon Islands contacts demographic subscription",
//             "id": "customer_7a1ee69f4ff4b4d"
//         }
//     },
//     {
//         "id": 7,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Bruce Esparza Huerta-Mclean Montenegro",
//             "description": "Bruce Esparza, customer at Huerta-Mclean, Poolefurt, Montenegro. Contact details: Phone 1: 559-529-4424, Phone 2: 001-625-000-7132x0367, Email: preese@frye-vega.com, Subscription date: 2021-10-22, Website: http://www.farley.org/.",
//             "similaritySearchTerm": "Bruce Esparza customer Huerta-Mclean Montenegro contacts demographic subscription",
//             "id": "customer_dca4f1d0a0fc5c9"
//         }
//     },
//     {
//         "id": 8,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Sherry Garza Anderson Ltd Poland",
//             "description": "Sherry Garza, customer at Anderson Ltd, West John, Poland. Contact details: Phone 1: 001-067-713-6440x158, Phone 2: (978)289-8785x5766, Email: ann48@miller.com, Subscription date: 2021-11-01, Website: http://spence.com/.",
//             "similaritySearchTerm": "Sherry Garza customer Anderson Ltd Poland contacts demographic subscription",
//             "id": "customer_17ad8e2db3df03d"
//         }
//     },
//     {
//         "id": 247,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Colleen Howard Greer and Sons Paraguay",
//             "description": "Colleen Howard, customer associated with Greer and Sons in Brittanyview, Paraguay. Contact details: Phone 1: 1935085151, Phone 2: (947)115-7711x5488, Email: rsingleton@ryan-cherry.com, Subscribed 2020-08-19, Website: http://paul.biz/.",
//             "similaritySearchTerm": "Colleen Howard customer Greer and Sons Paraguay contacts demographic subscription",
//             "id": "customer_2fb0faa1d429421"
//         }
//     },
//     {
//         "id": 248,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Janet Valenzuela Watts-Donaldson Lao People's Democratic Republic",
//             "description": "Janet Valenzuela, customer linked to Watts-Donaldson in Veronicamouth, Lao People's Democratic Republic. Contact details: Phone 1: 354.259.5062x7538, Phone 2: 500.433.2022, Email: stefanie71@spence.com, Subscribed 2020-09-08, Website: https://moreno.biz/.",
//             "similaritySearchTerm": "Janet Valenzuela customer Watts-Donaldson Lao People's Democratic Republic contacts demographic subscription",
//             "id": "customer_010468daa11382c"
//         }
//     },
//     {
//         "id": 249,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Shane Wilcox Tucker LLC Albania",
//             "description": "Shane Wilcox, customer associated with Tucker LLC, residing in Bryanville, Albania. Contact details: Phone 1: (429)005-9030x11004, Phone 2: 541-116-4501, Email: mariah88@santos.com, Subscription date: 2021-04-06, Website: https://www.ramos.com/.",
//             "similaritySearchTerm": "Shane Wilcox customer Tucker LLC Albania contacts demographic subscription",
//             "id": "customer_ec1927ca84e033e"
//         }
//     },
//     {
//         "id": 250,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Marcus Moody Giles Ltd Panama",
//             "description": "Marcus Moody, customer with Giles Ltd in Kaitlyntown, Panama. Contact details: Phone 1: 674-677-8623, Phone 2: 909-277-5485x566, Email: donnamullins@norris-barrett.org, Subscription date: 2022-05-24, Website: https://www.curry.com/.",
//             "similaritySearchTerm": "Marcus Moody customer Giles Ltd Panama contacts demographic subscription",
//             "id": "customer_09d7d7c8fe09aea"
//         }
//     },
//     {
//         "id": 251,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Dakota Poole Simmons Group Belarus",
//             "description": "Dakota Poole, customer associated with Simmons Group, based in Michealshire, Belarus. Contact details: Phone 1: (371)987-8576x4720, Phone 2: 071-152-1376, Email: stacey67@fields.org, Subscription date: 2022-02-20, Website: https://sanford-wilcox.biz/.",
//             "similaritySearchTerm": "Dakota Poole customer Simmons Group Belarus contacts demographic subscription",
//             "id": "customer_abdfcf2c50b0bfd"
//         }
//     },
//     {
//         "id": 252,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Frederick Harper Hinton, Chaney and Stokes Switzerland",
//             "description": "Frederick Harper, customer at Hinton, Chaney and Stokes, South Marissatown, Switzerland. Contact details: Phone 1: +1-077-121-1558x0687, Phone 2: 264.742.7149, Email: jacobkhan@bright.biz, Subscription date: 2022-05-26, Website: https://callahan.org/.",
//             "similaritySearchTerm": "Frederick Harper customer Hinton, Chaney and Stokes Switzerland contacts demographic subscription",
//             "id": "customer_b92ebfdf8a3f0e6"
//         }
//     },
//     {
//         "id": 253,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Stefanie Fitzpatrick Santana-Duran Saint Vincent and the Grenadines",
//             "description": "Stefanie Fitzpatrick, customer for Santana-Duran, Acevedoville, Saint Vincent and the Grenadines. Contact details: Phone 1: (752)776-3286, Phone 2: +1-472-021-4814x85074, Email: wterrell@clark.com, Subscription date: 2020-07-30, Website: https://meyers.com/.",
//             "similaritySearchTerm": "Stefanie Fitzpatrick customer Santana-Duran Saint Vincent and the Grenadines contacts demographic subscription",
//             "id": "customer_3b5daa41afa22"
//         }
//     },
//     {
//         "id": 254,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Kent Bradshaw Sawyer PLC Tanzania",
//             "description": "Kent Bradshaw, customer at Sawyer PLC, North Harold, Tanzania. Contact details: Phone 1: +1-472-143-5037x884, Phone 2: 126.922.6153, Email: qjimenez@boyd.com, Subscription date: 2020-04-26, Website: http://maynard-ho.com/.",
//             "similaritySearchTerm": "Kent Bradshaw customer Sawyer PLC Tanzania contacts demographic subscription",
//             "id": "customer_eda69ca7a6e96a2"
//         }
//     },
//     {
//         "id": 255,
//         "labels": [
//             "Person"
//         ],
//         "properties": {
//             "name": "Customer Jack Tate Acosta, Petersen and Morrow Zimbabwe",
//             "description": "Jack Tate, customer with Acosta, Petersen and Morrow in West Samuel, Zimbabwe. Contact details: Phone 1: 965-108-4406x20714, Phone 2: 046.906.1442x6784, Email: gfigueroa@boone-zavala.com, Subscription date: 2021-09-15, Website: http://www.hawkins-ramsey.com/.",
//             "similaritySearchTerm": "Jack Tate customer Acosta, Petersen and Morrow Zimbabwe contacts demographic subscription",
//             "id": "customer_64dccdfab9dfd4e"
//         }
//     }
// ]
// const rels = [
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 197,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 216,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 244,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 245,
//         "properties": {}
//     },
//     {
//         "id": 186,
//         "type": "IN_SESSION",
//         "startNode": 186,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 196,
//         "type": "CLUSTER_OF",
//         "startNode": 187,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 188,
//         "type": "CLUSTER_OF",
//         "startNode": 188,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 189,
//         "type": "CLUSTER_OF",
//         "startNode": 189,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 190,
//         "type": "CLUSTER_OF",
//         "startNode": 190,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 191,
//         "type": "CLUSTER_OF",
//         "startNode": 191,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 192,
//         "type": "CLUSTER_OF",
//         "startNode": 192,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 193,
//         "type": "CLUSTER_OF",
//         "startNode": 193,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 194,
//         "type": "CLUSTER_OF",
//         "startNode": 194,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 195,
//         "type": "CLUSTER_OF",
//         "startNode": 195,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "CLUSTER_OF",
//         "startNode": 236,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 256,
//         "type": "CLUSTER_OF",
//         "startNode": 256,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 257,
//         "type": "CLUSTER_OF",
//         "startNode": 257,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 258,
//         "type": "CLUSTER_OF",
//         "startNode": 258,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 259,
//         "type": "CLUSTER_OF",
//         "startNode": 259,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 260,
//         "type": "CLUSTER_OF",
//         "startNode": 260,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 261,
//         "type": "CLUSTER_OF",
//         "startNode": 261,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 262,
//         "type": "CLUSTER_OF",
//         "startNode": 262,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 263,
//         "type": "CLUSTER_OF",
//         "startNode": 263,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 264,
//         "type": "CLUSTER_OF",
//         "startNode": 264,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 265,
//         "type": "CLUSTER_OF",
//         "startNode": 265,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 245,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 245,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 244,
//         "type": "RELATED_TO",
//         "startNode": 244,
//         "endNode": 196,
//         "properties": {}
//     },
//     {
//         "id": 212,
//         "type": "CLUSTER_OF",
//         "startNode": 187,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 188,
//         "type": "FEATURE_OF",
//         "startNode": 188,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 189,
//         "type": "FEATURE_OF",
//         "startNode": 189,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 190,
//         "type": "FEATURE_OF",
//         "startNode": 190,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 191,
//         "type": "FEATURE_OF",
//         "startNode": 191,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 203,
//         "type": "FEATURE_OF",
//         "startNode": 203,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 204,
//         "type": "FEATURE_OF",
//         "startNode": 204,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 205,
//         "type": "FEATURE_OF",
//         "startNode": 205,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 192,
//         "type": "PARAMETER_OF",
//         "startNode": 192,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 193,
//         "type": "PARAMETER_OF",
//         "startNode": 193,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 194,
//         "type": "PARAMETER_OF",
//         "startNode": 194,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 206,
//         "type": "PARAMETER_OF",
//         "startNode": 206,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 207,
//         "type": "PARAMETER_OF",
//         "startNode": 207,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 208,
//         "type": "PARAMETER_OF",
//         "startNode": 208,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 209,
//         "type": "PARAMETER_OF",
//         "startNode": 209,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 210,
//         "type": "PARAMETER_OF",
//         "startNode": 210,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 211,
//         "type": "PARAMETER_OF",
//         "startNode": 211,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 256,
//         "type": "PARAMETER_OF",
//         "startNode": 256,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 257,
//         "type": "PARAMETER_OF",
//         "startNode": 257,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 258,
//         "type": "PARAMETER_OF",
//         "startNode": 258,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 259,
//         "type": "PARAMETER_OF",
//         "startNode": 259,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 260,
//         "type": "PARAMETER_OF",
//         "startNode": 260,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 261,
//         "type": "PARAMETER_OF",
//         "startNode": 261,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 262,
//         "type": "PARAMETER_OF",
//         "startNode": 262,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 195,
//         "type": "USE_CASE_OF",
//         "startNode": 195,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 263,
//         "type": "USE_CASE_OF",
//         "startNode": 263,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 264,
//         "type": "USE_CASE_OF",
//         "startNode": 264,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 265,
//         "type": "USE_CASE_OF",
//         "startNode": 265,
//         "endNode": 187,
//         "properties": {}
//     },
//     {
//         "id": 189,
//         "type": "CLUSTER_OF",
//         "startNode": 189,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 192,
//         "type": "CLUSTER_OF",
//         "startNode": 192,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 193,
//         "type": "CLUSTER_OF",
//         "startNode": 193,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 194,
//         "type": "CLUSTER_OF",
//         "startNode": 194,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 203,
//         "type": "CLUSTER_OF",
//         "startNode": 203,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 204,
//         "type": "CLUSTER_OF",
//         "startNode": 204,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 205,
//         "type": "CLUSTER_OF",
//         "startNode": 205,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 206,
//         "type": "CLUSTER_OF",
//         "startNode": 206,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 207,
//         "type": "CLUSTER_OF",
//         "startNode": 207,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 208,
//         "type": "CLUSTER_OF",
//         "startNode": 208,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 209,
//         "type": "CLUSTER_OF",
//         "startNode": 209,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 210,
//         "type": "CLUSTER_OF",
//         "startNode": 210,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 211,
//         "type": "CLUSTER_OF",
//         "startNode": 211,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 257,
//         "type": "CLUSTER_OF",
//         "startNode": 257,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 258,
//         "type": "CLUSTER_OF",
//         "startNode": 258,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 259,
//         "type": "CLUSTER_OF",
//         "startNode": 259,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 260,
//         "type": "CLUSTER_OF",
//         "startNode": 260,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 261,
//         "type": "CLUSTER_OF",
//         "startNode": 261,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 262,
//         "type": "CLUSTER_OF",
//         "startNode": 262,
//         "endNode": 212,
//         "properties": {}
//     },
//     {
//         "id": 192,
//         "type": "CLUSTER_OF",
//         "startNode": 192,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 192,
//         "properties": {}
//     },
//     {
//         "id": 193,
//         "type": "CLUSTER_OF",
//         "startNode": 193,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 193,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 193,
//         "properties": {}
//     },
//     {
//         "id": 194,
//         "type": "CLUSTER_OF",
//         "startNode": 194,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 194,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 194,
//         "properties": {}
//     },
//     {
//         "id": 195,
//         "type": "CLUSTER_OF",
//         "startNode": 195,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 195,
//         "type": "USE_CASE_OF",
//         "startNode": 195,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "CLUSTER_OF",
//         "startNode": 236,
//         "endNode": 244,
//         "properties": {}
//     },
//     {
//         "id": 245,
//         "type": "CLUSTER_OF",
//         "startNode": 236,
//         "endNode": 245,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_FEATURE",
//         "startNode": 236,
//         "endNode": 204,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_FEATURE",
//         "startNode": 236,
//         "endNode": 205,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_FEATURE",
//         "startNode": 236,
//         "endNode": 237,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_FEATURE",
//         "startNode": 236,
//         "endNode": 238,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 206,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 207,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 208,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 210,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 239,
//         "properties": {}
//     },
//     {
//         "id": 256,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 256,
//         "properties": {}
//     },
//     {
//         "id": 257,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 257,
//         "properties": {}
//     },
//     {
//         "id": 258,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 258,
//         "properties": {}
//     },
//     {
//         "id": 259,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 259,
//         "properties": {}
//     },
//     {
//         "id": 236,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 260,
//         "properties": {}
//     },
//     {
//         "id": 261,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 261,
//         "properties": {}
//     },
//     {
//         "id": 262,
//         "type": "HAS_PARAMETER",
//         "startNode": 236,
//         "endNode": 262,
//         "properties": {}
//     },
//     {
//         "id": 240,
//         "type": "HAS_USECASE",
//         "startNode": 236,
//         "endNode": 240,
//         "properties": {}
//     },
//     {
//         "id": 241,
//         "type": "HAS_USECASE",
//         "startNode": 236,
//         "endNode": 241,
//         "properties": {}
//     },
//     {
//         "id": 242,
//         "type": "HAS_USECASE",
//         "startNode": 236,
//         "endNode": 242,
//         "properties": {}
//     },
//     {
//         "id": 243,
//         "type": "HAS_USECASE",
//         "startNode": 236,
//         "endNode": 243,
//         "properties": {}
//     },
//     {
//         "id": 256,
//         "type": "CLUSTER_OF",
//         "startNode": 256,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 257,
//         "type": "CLUSTER_OF",
//         "startNode": 257,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 258,
//         "type": "CLUSTER_OF",
//         "startNode": 258,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 259,
//         "type": "CLUSTER_OF",
//         "startNode": 259,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 260,
//         "type": "CLUSTER_OF",
//         "startNode": 260,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 261,
//         "type": "CLUSTER_OF",
//         "startNode": 261,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 262,
//         "type": "CLUSTER_OF",
//         "startNode": 262,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 263,
//         "type": "CLUSTER_OF",
//         "startNode": 263,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 263,
//         "type": "USE_CASE_OF",
//         "startNode": 263,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 264,
//         "type": "CLUSTER_OF",
//         "startNode": 264,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 264,
//         "type": "USE_CASE_OF",
//         "startNode": 264,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 265,
//         "type": "CLUSTER_OF",
//         "startNode": 265,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 265,
//         "type": "USE_CASE_OF",
//         "startNode": 265,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 245,
//         "type": "RELATED_TO",
//         "startNode": 245,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 245,
//         "type": "RELATED_TO",
//         "startNode": 245,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 245,
//         "type": "RELATED_TO",
//         "startNode": 245,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 244,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 244,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 244,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 244,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 244,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 244,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 203,
//         "type": "CLUSTER_OF",
//         "startNode": 203,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 203,
//         "type": "FEATURE_OF",
//         "startNode": 203,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 204,
//         "type": "CLUSTER_OF",
//         "startNode": 204,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 204,
//         "type": "CLUSTER_OF",
//         "startNode": 204,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 204,
//         "type": "FEATURE_OF",
//         "startNode": 204,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 205,
//         "type": "CLUSTER_OF",
//         "startNode": 205,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 205,
//         "type": "CLUSTER_OF",
//         "startNode": 205,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 205,
//         "type": "FEATURE_OF",
//         "startNode": 205,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 206,
//         "type": "CLUSTER_OF",
//         "startNode": 206,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 207,
//         "type": "CLUSTER_OF",
//         "startNode": 207,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 208,
//         "type": "CLUSTER_OF",
//         "startNode": 208,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 210,
//         "type": "CLUSTER_OF",
//         "startNode": 210,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 213,
//         "type": "CLUSTER_OF",
//         "startNode": 213,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 239,
//         "type": "CLUSTER_OF",
//         "startNode": 239,
//         "endNode": 218,
//         "properties": {}
//     },
//     {
//         "id": 218,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 218,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 213,
//         "type": "CLUSTER_OF",
//         "startNode": 213,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 213,
//         "type": "CLUSTER_OF",
//         "startNode": 213,
//         "endNode": 216,
//         "properties": {}
//     },
//     {
//         "id": 213,
//         "type": "CLUSTER_OF",
//         "startNode": 213,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 213,
//         "type": "CLUSTER_OF",
//         "startNode": 213,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 214,
//         "type": "FEATURE_OF",
//         "startNode": 214,
//         "endNode": 213,
//         "properties": {}
//     },
//     {
//         "id": 214,
//         "type": "CLUSTER_OF",
//         "startNode": 214,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 216,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 216,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 217,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 217,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 219,
//         "type": "SUBCLUSTER_OF",
//         "startNode": 219,
//         "endNode": 215,
//         "properties": {}
//     },
//     {
//         "id": 237,
//         "type": "CLUSTER_OF",
//         "startNode": 237,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 238,
//         "type": "CLUSTER_OF",
//         "startNode": 238,
//         "endNode": 217,
//         "properties": {}
//     },
//     {
//         "id": 240,
//         "type": "CLUSTER_OF",
//         "startNode": 240,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 241,
//         "type": "CLUSTER_OF",
//         "startNode": 241,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 242,
//         "type": "CLUSTER_OF",
//         "startNode": 242,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 243,
//         "type": "CLUSTER_OF",
//         "startNode": 243,
//         "endNode": 219,
//         "properties": {}
//     },
//     {
//         "id": 198,
//         "type": "CLUSTER_OF",
//         "startNode": 198,
//         "endNode": 197,
//         "properties": {}
//     },
//     {
//         "id": 199,
//         "type": "CLUSTER_OF",
//         "startNode": 199,
//         "endNode": 197,
//         "properties": {}
//     },
//     {
//         "id": 200,
//         "type": "CLUSTER_OF",
//         "startNode": 200,
//         "endNode": 197,
//         "properties": {}
//     },
//     {
//         "id": 201,
//         "type": "CLUSTER_OF",
//         "startNode": 201,
//         "endNode": 197,
//         "properties": {}
//     },
//     {
//         "id": 202,
//         "type": "CLUSTER_OF",
//         "startNode": 202,
//         "endNode": 197,
//         "properties": {}
//     },
//     {
//         "id": 198,
//         "type": "CLUSTER_OF",
//         "startNode": 198,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 199,
//         "type": "CLUSTER_OF",
//         "startNode": 199,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 200,
//         "type": "CLUSTER_OF",
//         "startNode": 200,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 201,
//         "type": "CLUSTER_OF",
//         "startNode": 201,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 202,
//         "type": "CLUSTER_OF",
//         "startNode": 202,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 221,
//         "type": "CLUSTER_OF",
//         "startNode": 221,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 222,
//         "type": "CLUSTER_OF",
//         "startNode": 222,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 223,
//         "type": "CLUSTER_OF",
//         "startNode": 223,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 224,
//         "type": "CLUSTER_OF",
//         "startNode": 224,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 225,
//         "type": "CLUSTER_OF",
//         "startNode": 225,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 226,
//         "type": "CLUSTER_OF",
//         "startNode": 226,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 227,
//         "type": "CLUSTER_OF",
//         "startNode": 227,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 228,
//         "type": "CLUSTER_OF",
//         "startNode": 228,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 229,
//         "type": "CLUSTER_OF",
//         "startNode": 229,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 230,
//         "type": "CLUSTER_OF",
//         "startNode": 230,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 231,
//         "type": "CLUSTER_OF",
//         "startNode": 231,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 232,
//         "type": "CLUSTER_OF",
//         "startNode": 232,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 233,
//         "type": "CLUSTER_OF",
//         "startNode": 233,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 234,
//         "type": "CLUSTER_OF",
//         "startNode": 234,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 235,
//         "type": "CLUSTER_OF",
//         "startNode": 235,
//         "endNode": 220,
//         "properties": {}
//     },
//     {
//         "id": 0,
//         "type": "CLUSTER_OF",
//         "startNode": 0,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 1,
//         "type": "CLUSTER_OF",
//         "startNode": 1,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 2,
//         "type": "CLUSTER_OF",
//         "startNode": 2,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 3,
//         "type": "CLUSTER_OF",
//         "startNode": 3,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 4,
//         "type": "CLUSTER_OF",
//         "startNode": 4,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 5,
//         "type": "CLUSTER_OF",
//         "startNode": 5,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 6,
//         "type": "CLUSTER_OF",
//         "startNode": 6,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 7,
//         "type": "CLUSTER_OF",
//         "startNode": 7,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 8,
//         "type": "CLUSTER_OF",
//         "startNode": 8,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 247,
//         "type": "CLUSTER_OF",
//         "startNode": 247,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 248,
//         "type": "CLUSTER_OF",
//         "startNode": 248,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 249,
//         "type": "CLUSTER_OF",
//         "startNode": 249,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 250,
//         "type": "CLUSTER_OF",
//         "startNode": 250,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 251,
//         "type": "CLUSTER_OF",
//         "startNode": 251,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 252,
//         "type": "CLUSTER_OF",
//         "startNode": 252,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 253,
//         "type": "CLUSTER_OF",
//         "startNode": 253,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 254,
//         "type": "CLUSTER_OF",
//         "startNode": 254,
//         "endNode": 246,
//         "properties": {}
//     },
//     {
//         "id": 255,
//         "type": "CLUSTER_OF",
//         "startNode": 255,
//         "endNode": 246,
//         "properties": {}
//     }
// ]
// const mappedNodes = node.map(n => ({
//     internalId: String(n.id), // Renaming 'id' to 'internalId'
//     labels: n.labels, // Keeping 'labels' as is
//     properties: n.properties // Keeping 'properties' as is
// })).filter(i=> !i.labels.includes("Session"));

// const mappedRelationships = rels.map(r => ({
//     id:String(r.id), // Keeping 'id' as is
//     type: r.type, // Keeping 'type' as is
//     startId: String(r.startNode), // Renaming 'startNode' to 'startId'
//     endId:String( r.endNode), // Renaming 'endNode' to 'endId'
//     properties: r.properties // Keeping 'properties' as is
// }));

// console.log(await getWorkflowById(37))

// console.log(await workflowNamer([
//   {
//     "id": 1,
//     "name": "Dr. Alice Kim, Cognitive Learning Theorist",
//     "description": "Provide a foundational definition and theoretical overview of ARCS (Adaptive Regulatory Compliance System), referencing the ARCS Operation Framework and its four phases: Assessment, Refinement, Computation, and Synthesis. Use the Theoretical-to-Practical Mapping framework to clarify how ARCS transitions from theory to operational system."
//   },
//   {
//     "id": 2,
//     "name": "Dr. Samuel Lee, Motivation Researcher",
//     "description": "Analyze the psychological and motivational principles underpinning ARCS, focusing on why real-time adaptability and predictive compliance are critical for user engagement and system trust. Leverage insights from the ARCS/ARCF Framework Enhancements."
//   },
//   {
//     "id": 3,
//     "name": "Prof. Michael Grant, Educational Technology Specialist",
//     "description": "Explain how ARCS is integrated into digital and AI-driven environments, highlighting its use of distributed computing and real-time adaptation. Reference the ARCS Production Implementation Framework V4.0 and Dynamic Compliance Framework for practical deployment patterns."
//   },
//   {
//     "id": 4,
//     "name": "Dr. Elena Rodriguez, Assessment Expert",
//     "description": "Describe the success metrics for ARCS implementation, including innovation preservation, system reliability, and quality outcomes. Use the Success Metrics framework to define how ARCS performance is measured and validated."
//   }
// ]))

// console.log(await fileModule.getAllCluster())

// // console.log(await fileModule.getKnowledgeBlueprint())

// console.log(await updateJobLoader(11,4))

// 1️⃣ Create the driver instance (adjust URI, user, pass as needed)

/**
 * Returns either:
 *  • { size: 'large', totalNodes }
 *  • { size: 'small', totalNodes, nodes, relationships }
 */

// async function checkSessionGraph(sessionId, maxDepth = 5) {
//   const session = getFileSession();
//   try {
//     // ————— PHASE 1: collect all node IDs properly —————
//     const idsResult = await session.run(
//       `
//       MATCH (s:Session {id:$sessionId})
//       OPTIONAL MATCH (s)-[:IN_SESSION]->(:Cluster)-[*0..${maxDepth}]-(n)
//       WITH s, collect(DISTINCT n) AS ns
//       WITH [s] + ns AS allNodes
//       UNWIND allNodes AS x
//       RETURN collect(DISTINCT id(x)) AS nodeIds
//       `,
//       { sessionId }
//     );

//     if (idsResult.records.length === 0) {
//       // no such session
//       return { size: 'small', totalNodes: 0, nodes: [], relationships: [] };
//     }

//     const nodeIds    = idsResult.records[0].get('nodeIds');
//     const totalNodes = nodeIds.length;

//     if (totalNodes > 400) {
//       return { size: 'large', totalNodes };
//     }

//     // ————— PHASE 2: fetch subgraph when “small” —————
//     const subgraphResult = await session.run(
//       `
//       UNWIND $nodeIds AS nid
//       MATCH (n) WHERE id(n)=nid
//       WITH collect(n) AS nodes, $nodeIds AS nodeIds
//       CALL {
//         WITH nodes, nodeIds
//         UNWIND nodes AS a
//         MATCH (a)-[r]-(b)
//         WHERE id(b) IN nodeIds
//         RETURN collect(DISTINCT r) AS rels
//       }
//       RETURN nodes, rels AS relationships
//       `,
//       { nodeIds }
//     );

//     const rec     = subgraphResult.records[0];
//     const rawNodes = rec.get('nodes')         || [];
//     const rawRels  = rec.get('relationships') || [];

//     const nodes = rawNodes.map(n => ({
//       id:         n.identity.toInt(),
//       labels:     n.labels,
//       properties: n.properties
//     }));

//     const relationships = rawRels.map(r => ({
//       id:         r.identity.toInt(),
//       type:       r.type,
//       startNode:  r.start.toInt(),
//       endNode:    r.end.toInt(),
//       properties: r.properties
//     }));

//     return { size: 'small', totalNodes, nodes, relationships };
//   } finally {
//     await session.close();
//   }
// }

// // Example runner
// (async () => {
//   try {
//     const result = await checkSessionGraph(
//       'c314e34c-0ca3-4a25-8ec8-2ba518fff81a',
//       5
//     );
//     console.log('Result:', result);
//   } catch (err) {
//     console.error('Error:', err);
//   }
// })();

// async function createNodes(data) {
//     const session = getSession();
//     const uniqueNodes = new Map();

//     // Filter out duplicate nodes based on their IDs
//     for (const node of data.nodes) {
//         const uniqueKey = `${node.id}:${node.label}`;
//         if (node.id && node.label && !uniqueNodes.has(uniqueKey)) {
//             uniqueNodes.set(uniqueKey, node);
//         }
//     }

//     try {
//         for (const node of uniqueNodes.values()) {
//             if (!node.properties || !node.label || !node.id) {
//                 continue; // Skip if properties, id, or labels are not defined
//             }
//             const props = Object.entries(node.properties)
//                 .map(([key, value]) => `${key}: "${value}"`)
//                 .join(", ");
//             const query = `
//                 MERGE (n:${node.label} {id: "${node.id}"})
//                 ON CREATE SET n += { ${props} }
//                 ON MATCH SET n += { ${props} }
//             `;
//             await session.run(query);
//         }
//     } finally {
//         session.close(); // Ensure the session is closed
//     }
// }
// // Create relationships
// async function createRelationships(data) {
//     const session = getSession();
//     for (const rel of data.relationships) {
//         // For simplicity assuming no relationship properties.
//         const query = `MATCH (a {id: "${rel.from}"}), (b {id: "${rel.to}"})
//                    MERGE (a)-[:${rel.type}]->(b)`;
//         await session.run(query);
//     }
// }

// console.log("Creating nodes and relationships...")
// const data ={
//     "nodes": [
//       {
//         "id": "d_Domain1",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 1",
//           "description": "This domain focuses on subject area 1."
//         }
//       },
//       {
//         "id": "d_Domain2",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 2",
//           "description": "This domain focuses on subject area 2."
//         }
//       },
//       {
//         "id": "d_Domain3",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 3",
//           "description": "This domain focuses on subject area 3."
//         }
//       },
//       {
//         "id": "d_Domain4",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 4",
//           "description": "This domain focuses on subject area 4."
//         }
//       },
//       {
//         "id": "d_Domain5",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 5",
//           "description": "This domain focuses on subject area 5."
//         }
//       },
//       {
//         "id": "d_Domain6",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 6",
//           "description": "This domain focuses on subject area 6."
//         }
//       },
//       {
//         "id": "d_Domain7",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 7",
//           "description": "This domain focuses on subject area 7."
//         }
//       },
//       {
//         "id": "d_Domain8",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 8",
//           "description": "This domain focuses on subject area 8."
//         }
//       },
//       {
//         "id": "d_Domain9",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 9",
//           "description": "This domain focuses on subject area 9."
//         }
//       },
//       {
//         "id": "d_Domain10",
//         "label": "Domain",
//         "properties": {
//           "name": "Domain 10",
//           "description": "This domain focuses on subject area 10."
//         }
//       },
//       {
//         "id": "f_Framework1",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 1",
//           "description": "Framework 1 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework2",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 2",
//           "description": "Framework 2 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework3",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 3",
//           "description": "Framework 3 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework4",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 4",
//           "description": "Framework 4 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework5",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 5",
//           "description": "Framework 5 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework6",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 6",
//           "description": "Framework 6 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework7",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 7",
//           "description": "Framework 7 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework8",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 8",
//           "description": "Framework 8 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework9",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 9",
//           "description": "Framework 9 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework10",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 10",
//           "description": "Framework 10 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework11",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 11",
//           "description": "Framework 11 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework12",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 12",
//           "description": "Framework 12 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework13",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 13",
//           "description": "Framework 13 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework14",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 14",
//           "description": "Framework 14 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework15",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 15",
//           "description": "Framework 15 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework16",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 16",
//           "description": "Framework 16 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework17",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 17",
//           "description": "Framework 17 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework18",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 18",
//           "description": "Framework 18 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework19",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 19",
//           "description": "Framework 19 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework20",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 20",
//           "description": "Framework 20 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework21",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 21",
//           "description": "Framework 21 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework22",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 22",
//           "description": "Framework 22 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework23",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 23",
//           "description": "Framework 23 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework24",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 24",
//           "description": "Framework 24 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework25",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 25",
//           "description": "Framework 25 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework26",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 26",
//           "description": "Framework 26 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework27",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 27",
//           "description": "Framework 27 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework28",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 28",
//           "description": "Framework 28 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework29",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 29",
//           "description": "Framework 29 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework30",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 30",
//           "description": "Framework 30 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework31",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 31",
//           "description": "Framework 31 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework32",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 32",
//           "description": "Framework 32 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework33",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 33",
//           "description": "Framework 33 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework34",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 34",
//           "description": "Framework 34 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework35",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 35",
//           "description": "Framework 35 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework36",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 36",
//           "description": "Framework 36 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework37",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 37",
//           "description": "Framework 37 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework38",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 38",
//           "description": "Framework 38 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework39",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 39",
//           "description": "Framework 39 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework40",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 40",
//           "description": "Framework 40 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework41",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 41",
//           "description": "Framework 41 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework42",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 42",
//           "description": "Framework 42 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework43",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 43",
//           "description": "Framework 43 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework44",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 44",
//           "description": "Framework 44 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework45",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 45",
//           "description": "Framework 45 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework46",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 46",
//           "description": "Framework 46 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework47",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 47",
//           "description": "Framework 47 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework48",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 48",
//           "description": "Framework 48 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework49",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 49",
//           "description": "Framework 49 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "f_Framework50",
//         "label": "Framework",
//         "properties": {
//           "name": "Framework 50",
//           "description": "Framework 50 provides functionality relevant to multiple domains."
//         }
//       },
//       {
//         "id": "fm_Formula1",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 1",
//           "description": "Formula 1 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula2",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 2",
//           "description": "Formula 2 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula3",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 3",
//           "description": "Formula 3 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula4",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 4",
//           "description": "Formula 4 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula5",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 5",
//           "description": "Formula 5 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula6",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 6",
//           "description": "Formula 6 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula7",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 7",
//           "description": "Formula 7 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula8",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 8",
//           "description": "Formula 8 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula9",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 9",
//           "description": "Formula 9 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula10",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 10",
//           "description": "Formula 10 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula11",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 11",
//           "description": "Formula 11 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula12",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 12",
//           "description": "Formula 12 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula13",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 13",
//           "description": "Formula 13 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula14",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 14",
//           "description": "Formula 14 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula15",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 15",
//           "description": "Formula 15 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula16",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 16",
//           "description": "Formula 16 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula17",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 17",
//           "description": "Formula 17 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula18",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 18",
//           "description": "Formula 18 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula19",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 19",
//           "description": "Formula 19 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula20",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 20",
//           "description": "Formula 20 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula21",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 21",
//           "description": "Formula 21 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula22",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 22",
//           "description": "Formula 22 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula23",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 23",
//           "description": "Formula 23 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula24",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 24",
//           "description": "Formula 24 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula25",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 25",
//           "description": "Formula 25 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula26",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 26",
//           "description": "Formula 26 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula27",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 27",
//           "description": "Formula 27 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula28",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 28",
//           "description": "Formula 28 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula29",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 29",
//           "description": "Formula 29 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula30",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 30",
//           "description": "Formula 30 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula31",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 31",
//           "description": "Formula 31 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula32",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 32",
//           "description": "Formula 32 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula33",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 33",
//           "description": "Formula 33 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula34",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 34",
//           "description": "Formula 34 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula35",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 35",
//           "description": "Formula 35 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula36",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 36",
//           "description": "Formula 36 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula37",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 37",
//           "description": "Formula 37 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula38",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 38",
//           "description": "Formula 38 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula39",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 39",
//           "description": "Formula 39 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula40",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 40",
//           "description": "Formula 40 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula41",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 41",
//           "description": "Formula 41 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula42",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 42",
//           "description": "Formula 42 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula43",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 43",
//           "description": "Formula 43 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula44",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 44",
//           "description": "Formula 44 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula45",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 45",
//           "description": "Formula 45 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula46",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 46",
//           "description": "Formula 46 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula47",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 47",
//           "description": "Formula 47 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula48",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 48",
//           "description": "Formula 48 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula49",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 49",
//           "description": "Formula 49 applies to various frameworks for computation."
//         }
//       },
//       {
//         "id": "fm_Formula50",
//         "label": "Formula",
//         "properties": {
//           "name": "Formula 50",
//           "description": "Formula 50 applies to various frameworks for computation."
//         }
//       }
//     ],
//     "relationships": [
//       {
//         "from": "f_Framework1",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework1",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework2",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework2",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework2",
//         "to": "f_Framework1",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework3",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework3",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework3",
//         "to": "f_Framework1",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework3",
//         "to": "f_Framework2",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework4",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework4",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework4",
//         "to": "f_Framework1",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework4",
//         "to": "f_Framework2",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework4",
//         "to": "f_Framework3",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework5",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework5",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework5",
//         "to": "f_Framework2",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework5",
//         "to": "f_Framework3",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework5",
//         "to": "f_Framework4",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework6",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework6",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework6",
//         "to": "f_Framework3",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework6",
//         "to": "f_Framework4",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework6",
//         "to": "f_Framework5",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework7",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework7",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework7",
//         "to": "f_Framework4",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework7",
//         "to": "f_Framework5",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework7",
//         "to": "f_Framework6",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework8",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework8",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework8",
//         "to": "f_Framework5",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework8",
//         "to": "f_Framework6",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework8",
//         "to": "f_Framework7",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework9",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework9",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework9",
//         "to": "f_Framework6",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework9",
//         "to": "f_Framework7",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework9",
//         "to": "f_Framework8",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework10",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework10",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework10",
//         "to": "f_Framework7",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework10",
//         "to": "f_Framework8",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework10",
//         "to": "f_Framework9",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework11",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework11",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework11",
//         "to": "f_Framework8",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework11",
//         "to": "f_Framework9",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework11",
//         "to": "f_Framework10",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework12",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework12",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework12",
//         "to": "f_Framework9",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework12",
//         "to": "f_Framework10",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework12",
//         "to": "f_Framework11",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework13",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework13",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework13",
//         "to": "f_Framework10",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework13",
//         "to": "f_Framework11",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework13",
//         "to": "f_Framework12",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework14",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework14",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework14",
//         "to": "f_Framework11",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework14",
//         "to": "f_Framework12",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework14",
//         "to": "f_Framework13",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework15",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework15",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework15",
//         "to": "f_Framework12",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework15",
//         "to": "f_Framework13",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework15",
//         "to": "f_Framework14",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework16",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework16",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework16",
//         "to": "f_Framework13",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework16",
//         "to": "f_Framework14",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework16",
//         "to": "f_Framework15",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework17",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework17",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework17",
//         "to": "f_Framework14",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework17",
//         "to": "f_Framework15",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework17",
//         "to": "f_Framework16",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework18",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework18",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework18",
//         "to": "f_Framework15",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework18",
//         "to": "f_Framework16",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework18",
//         "to": "f_Framework17",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework19",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework19",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework19",
//         "to": "f_Framework16",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework19",
//         "to": "f_Framework17",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework19",
//         "to": "f_Framework18",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework20",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework20",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework20",
//         "to": "f_Framework17",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework20",
//         "to": "f_Framework18",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework20",
//         "to": "f_Framework19",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework21",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework21",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework21",
//         "to": "f_Framework18",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework21",
//         "to": "f_Framework19",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework21",
//         "to": "f_Framework20",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework22",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework22",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework22",
//         "to": "f_Framework19",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework22",
//         "to": "f_Framework20",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework22",
//         "to": "f_Framework21",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework23",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework23",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework23",
//         "to": "f_Framework20",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework23",
//         "to": "f_Framework21",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework23",
//         "to": "f_Framework22",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework24",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework24",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework24",
//         "to": "f_Framework21",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework24",
//         "to": "f_Framework22",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework24",
//         "to": "f_Framework23",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework25",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework25",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework25",
//         "to": "f_Framework22",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework25",
//         "to": "f_Framework23",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework25",
//         "to": "f_Framework24",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework26",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework26",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework26",
//         "to": "f_Framework23",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework26",
//         "to": "f_Framework24",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework26",
//         "to": "f_Framework25",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework27",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework27",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework27",
//         "to": "f_Framework24",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework27",
//         "to": "f_Framework25",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework27",
//         "to": "f_Framework26",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework28",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework28",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework28",
//         "to": "f_Framework25",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework28",
//         "to": "f_Framework26",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework28",
//         "to": "f_Framework27",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework29",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework29",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework29",
//         "to": "f_Framework26",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework29",
//         "to": "f_Framework27",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework29",
//         "to": "f_Framework28",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework30",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework30",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework30",
//         "to": "f_Framework27",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework30",
//         "to": "f_Framework28",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework30",
//         "to": "f_Framework29",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework31",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework31",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework31",
//         "to": "f_Framework28",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework31",
//         "to": "f_Framework29",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework31",
//         "to": "f_Framework30",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework32",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework32",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework32",
//         "to": "f_Framework29",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework32",
//         "to": "f_Framework30",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework32",
//         "to": "f_Framework31",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework33",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework33",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework33",
//         "to": "f_Framework30",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework33",
//         "to": "f_Framework31",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework33",
//         "to": "f_Framework32",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework34",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework34",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework34",
//         "to": "f_Framework31",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework34",
//         "to": "f_Framework32",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework34",
//         "to": "f_Framework33",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework35",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework35",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework35",
//         "to": "f_Framework32",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework35",
//         "to": "f_Framework33",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework35",
//         "to": "f_Framework34",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework36",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework36",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework36",
//         "to": "f_Framework33",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework36",
//         "to": "f_Framework34",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework36",
//         "to": "f_Framework35",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework37",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework37",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework37",
//         "to": "f_Framework34",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework37",
//         "to": "f_Framework35",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework37",
//         "to": "f_Framework36",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework38",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework38",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework38",
//         "to": "f_Framework35",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework38",
//         "to": "f_Framework36",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework38",
//         "to": "f_Framework37",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework39",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework39",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework39",
//         "to": "f_Framework36",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework39",
//         "to": "f_Framework37",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework39",
//         "to": "f_Framework38",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework40",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework40",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework40",
//         "to": "f_Framework37",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework40",
//         "to": "f_Framework38",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework40",
//         "to": "f_Framework39",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework41",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework41",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework41",
//         "to": "f_Framework38",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework41",
//         "to": "f_Framework39",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework41",
//         "to": "f_Framework40",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework42",
//         "to": "d_Domain3",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework42",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework42",
//         "to": "f_Framework39",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework42",
//         "to": "f_Framework40",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework42",
//         "to": "f_Framework41",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework43",
//         "to": "d_Domain4",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework43",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework43",
//         "to": "f_Framework40",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework43",
//         "to": "f_Framework41",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework43",
//         "to": "f_Framework42",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework44",
//         "to": "d_Domain5",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework44",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework44",
//         "to": "f_Framework41",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework44",
//         "to": "f_Framework42",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework44",
//         "to": "f_Framework43",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework45",
//         "to": "d_Domain6",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework45",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework45",
//         "to": "f_Framework42",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework45",
//         "to": "f_Framework43",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework45",
//         "to": "f_Framework44",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework46",
//         "to": "d_Domain7",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework46",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework46",
//         "to": "f_Framework43",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework46",
//         "to": "f_Framework44",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework46",
//         "to": "f_Framework45",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework47",
//         "to": "d_Domain8",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework47",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework47",
//         "to": "f_Framework44",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework47",
//         "to": "f_Framework45",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework47",
//         "to": "f_Framework46",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework48",
//         "to": "d_Domain9",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework48",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework48",
//         "to": "f_Framework45",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework48",
//         "to": "f_Framework46",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework48",
//         "to": "f_Framework47",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework49",
//         "to": "d_Domain10",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework49",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework49",
//         "to": "f_Framework46",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework49",
//         "to": "f_Framework47",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework49",
//         "to": "f_Framework48",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework50",
//         "to": "d_Domain1",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework50",
//         "to": "d_Domain2",
//         "type": "PART_OF"
//       },
//       {
//         "from": "f_Framework50",
//         "to": "f_Framework47",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework50",
//         "to": "f_Framework48",
//         "type": "USES"
//       },
//       {
//         "from": "f_Framework50",
//         "to": "f_Framework49",
//         "type": "USES"
//       },
//       {
//         "from": "fm_Formula1",
//         "to": "f_Framework2",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula1",
//         "to": "f_Framework9",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula2",
//         "to": "f_Framework3",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula2",
//         "to": "f_Framework10",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula3",
//         "to": "f_Framework4",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula3",
//         "to": "f_Framework11",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula4",
//         "to": "f_Framework5",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula4",
//         "to": "f_Framework12",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula5",
//         "to": "f_Framework6",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula5",
//         "to": "f_Framework13",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula6",
//         "to": "f_Framework7",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula6",
//         "to": "f_Framework14",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula7",
//         "to": "f_Framework8",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula7",
//         "to": "f_Framework15",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula8",
//         "to": "f_Framework9",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula8",
//         "to": "f_Framework16",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula9",
//         "to": "f_Framework10",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula9",
//         "to": "f_Framework17",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula10",
//         "to": "f_Framework11",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula10",
//         "to": "f_Framework18",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula11",
//         "to": "f_Framework12",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula11",
//         "to": "f_Framework19",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula12",
//         "to": "f_Framework13",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula12",
//         "to": "f_Framework20",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula13",
//         "to": "f_Framework14",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula13",
//         "to": "f_Framework21",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula14",
//         "to": "f_Framework15",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula14",
//         "to": "f_Framework22",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula15",
//         "to": "f_Framework16",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula15",
//         "to": "f_Framework23",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula16",
//         "to": "f_Framework17",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula16",
//         "to": "f_Framework24",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula17",
//         "to": "f_Framework18",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula17",
//         "to": "f_Framework25",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula18",
//         "to": "f_Framework19",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula18",
//         "to": "f_Framework26",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula19",
//         "to": "f_Framework20",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula19",
//         "to": "f_Framework27",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula20",
//         "to": "f_Framework21",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula20",
//         "to": "f_Framework28",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula21",
//         "to": "f_Framework22",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula21",
//         "to": "f_Framework29",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula22",
//         "to": "f_Framework23",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula22",
//         "to": "f_Framework30",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula23",
//         "to": "f_Framework24",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula23",
//         "to": "f_Framework31",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula24",
//         "to": "f_Framework25",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula24",
//         "to": "f_Framework32",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula25",
//         "to": "f_Framework26",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula25",
//         "to": "f_Framework33",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula26",
//         "to": "f_Framework27",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula26",
//         "to": "f_Framework34",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula27",
//         "to": "f_Framework28",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula27",
//         "to": "f_Framework35",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula28",
//         "to": "f_Framework29",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula28",
//         "to": "f_Framework36",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula29",
//         "to": "f_Framework30",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula29",
//         "to": "f_Framework37",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula30",
//         "to": "f_Framework31",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula30",
//         "to": "f_Framework38",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula31",
//         "to": "f_Framework32",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula31",
//         "to": "f_Framework39",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula32",
//         "to": "f_Framework33",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula32",
//         "to": "f_Framework40",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula33",
//         "to": "f_Framework34",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula33",
//         "to": "f_Framework41",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula34",
//         "to": "f_Framework35",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula34",
//         "to": "f_Framework42",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula35",
//         "to": "f_Framework36",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula35",
//         "to": "f_Framework43",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula36",
//         "to": "f_Framework37",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula36",
//         "to": "f_Framework44",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula37",
//         "to": "f_Framework38",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula37",
//         "to": "f_Framework45",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula38",
//         "to": "f_Framework39",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula38",
//         "to": "f_Framework46",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula39",
//         "to": "f_Framework40",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula39",
//         "to": "f_Framework47",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula40",
//         "to": "f_Framework41",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula40",
//         "to": "f_Framework48",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula41",
//         "to": "f_Framework42",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula41",
//         "to": "f_Framework49",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula42",
//         "to": "f_Framework43",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula42",
//         "to": "f_Framework50",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula43",
//         "to": "f_Framework44",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula43",
//         "to": "f_Framework1",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula44",
//         "to": "f_Framework45",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula44",
//         "to": "f_Framework2",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula45",
//         "to": "f_Framework46",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula45",
//         "to": "f_Framework3",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula46",
//         "to": "f_Framework47",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula46",
//         "to": "f_Framework4",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula47",
//         "to": "f_Framework48",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula47",
//         "to": "f_Framework5",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula48",
//         "to": "f_Framework49",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula48",
//         "to": "f_Framework6",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula49",
//         "to": "f_Framework50",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula49",
//         "to": "f_Framework7",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula50",
//         "to": "f_Framework1",
//         "type": "APPLIES_TO"
//       },
//       {
//         "from": "fm_Formula50",
//         "to": "f_Framework8",
//         "type": "APPLIES_TO"
//       }
//     ]
//   }

// // console.log(await createNodes(data))

// //   console.log("Creating relationships...")
// //   console.log(await createRelationships(data))
// //     console.log("Done!")

// export const TABLES = {
//     aiResponsePoll: "airesponsepoll",
//     chatSessions: "chat_sessions",
//     interactionLogs: "interactionlogs",
//     knowledgeProcess: "knowledge-process",
//     knowledgeNamespaces: "knowledgegenamespaces",
//     persona: "persona",
//     realtimeProcessingPoll: "realtimeprocessingpoll",
//     redditUsers: "redditusers",
//     superiorPersona: "superior-persona",
//     uploadedFiles: "uploadedfiles",
//     users: "users",
//   };
//   const supabaseClient = await getSupabaseClient();

//   console.log(supabaseClient)

// export async function verifyTableAccess(tableName, filter = {}, limit = 1) {
//     const supabaseClient = await getSupabaseClient();
//     try {
//         let query = supabaseClient.from(tableName).select('*').limit(limit);

//         // Apply filters if provided
//         for (const key in filter) {
//             query = query.eq(key, filter[key]);
//         }

//         const { data, error } = await query;

//         if (error) throw error;
//         console.log(`Table ${tableName} access verified successfully.`, data);
//         return data?.length ? data : [];
//     } catch (err) {
//         console.error(`Error verifying table ${tableName}:`, err.message);
//         throw err;
//     }
// }

// console.log("Verifying table access...")
// // map through all tables in TABLES and call verifyTableAccess for each one
// const tableNames = Object.values(TABLES);
// const tableAccessPromises = tableNames.map(async (tableName) => {
//     return await verifyTableAccess(tableName);
// });
// const tableAccessResults = await Promise.all(tableAccessPromises);
// console.log("Table access results:", tableAccessResults);

// console.log(await storeChat("6518ae99-9c93-41a7-a674-fbb214b71771",{
//     role: "user",
//     content: "Hello, how are you?"
// }))

// get file data

// console.log("file data part", await fileDataPart("All available 1040 cluster data and supporting Schedules for tax year in question (Schedules 1, A, B, 2, 3, plus any referenced K-1, 1099, 1098, 2441, 8962, etc.), and any additional documents", "976d7a1c-9585-484e-8ea8-fb055a555d69"));
// console.log(JSON.stringify(await getPartOfDocById(347), null, 2), "page wise data");

// export function parseAIResponse(responseText) {
//   const result = [];
//   let currentIndex = 0;
//   const responseText = ``

//   // Regular expressions for different tag types
//   const possibleReturnRegex = /<possibleReturn>([\s\S]*?)<\/possibleReturn>/g;
//   const yearAnalyzedRegex = /<YearAnalyzed>([\s\S]*?)<\/YearAnalyzed>/g;
//   const documentRegex = /<document>([\s\S]*?)<\/document>/g;

//   // Helper function to extract metadata from document content
//   const extractDocumentMetadata = (content) => {
//     const nameMatch = content.match(/<name>([\s\S]*?)<\/name>/);
//     const typeMatch = content.match(/<type>([\s\S]*?)<\/type>/);

//     const name = nameMatch ? nameMatch[1].trim() : '';
//     const type = typeMatch ? typeMatch[1].trim() : '';

//     // Remove the metadata tags from content
//     let cleanContent = content;
//     if (nameMatch) cleanContent = cleanContent.replace(nameMatch[0], '');
//     if (typeMatch) cleanContent = cleanContent.replace(typeMatch[0], '');

//     return {
//       metadata: { name, type },
//       content: cleanContent.trim(),
//     };
//   };

//   // Process all possibleReturn tags
//   let match;
//   while ((match = possibleReturnRegex.exec(responseText)) !== null) {
//     const startPos = match.index;
//     const endPos = startPos + match[0].length;

//     // Add normal text before this tag if there is any
//     if (startPos > currentIndex) {
//       result.push({
//         type: 'normal',
//         content: responseText.substring(currentIndex, startPos).trim(),
//       });
//     }

//     // Add the possibleReturn content
//     result.push({
//       type: 'possibleReturn',
//       content: match[1].trim(),
//     });

//     currentIndex = endPos;
//   }

//   // Reset regex lastIndex
//   possibleReturnRegex.lastIndex = 0;

//   // Process all yearAnalyzed tags
//   while ((match = yearAnalyzedRegex.exec(responseText)) !== null) {
//     const startPos = match.index;
//     const endPos = startPos + match[0].length;

//     // Add normal text before this tag if there is any
//     if (startPos > currentIndex) {
//       result.push({
//         type: 'normal',
//         content: responseText.substring(currentIndex, startPos).trim(),
//       });
//     }

//     // Add the yearAnalyzed content
//     result.push({
//       type: 'YearAnalyzed',
//       content: match[1].trim(),
//     });

//     currentIndex = endPos;
//   }

//   // Reset regex lastIndex
//   yearAnalyzedRegex.lastIndex = 0;

//   // Process all document tags
//   while ((match = documentRegex.exec(responseText)) !== null) {
//     const startPos = match.index;
//     const endPos = startPos + match[0].length;

//     // Add normal text before this tag if there is any
//     if (startPos > currentIndex) {
//       result.push({
//         type: 'normal',
//         content: responseText.substring(currentIndex, startPos).trim(),
//       });
//     }

//     // Extract document metadata and content
//     const { metadata, content } = extractDocumentMetadata(match[1]);

//     // Add the document content with metadata
//     result.push({
//       type: 'document',
//       content: content,
//       metadata: metadata,
//     });

//     currentIndex = endPos;
//   }

//   // Add any remaining normal text
//   if (currentIndex < responseText.length) {
//     result.push({
//       type: 'normal',
//       content: responseText.substring(currentIndex).trim(),
//     });
//   }

//   // Filter out empty normal content
//   return result.filter((item) => !(item.type === 'normal' && item.content === ''));
// }

// const output = await fileDataPart("get me data", "3b401ee0-bf90-4cf8-8058-f482569a72ae");
// fs.writeFileSync('output.txt', JSON.stringify(output, null, 2), 'utf-8');
// console.log("Output written to file: output.txt");

// console.log(await getUserPersonaKnowledgeStatusDb("a35e3fd3-7c71-4bcb-9ca1-4fb6bf5756e1"))

// console.log(await toggleUserPersonalKnowledgeStatusDb("a35e3fd3-7c71-4bcb-9ca1-4fb6bf5756e1", true))

// import { fileURLToPath } from 'url';
// import { dirname } from 'path';

// const supbaseDataFile = await getSupabaseClient();

// //donwload file

// const { data, error } = await supbaseDataFile
//     .storage
//     .from("arx-society-file-queue")
//     .download("user1/OmniSynth-Comprehensive-Whitepaper-on-Unified-Intelligence-Synthesis-Architecture-and-Strategic-Impact.pdf");

// if (error) {
//     console.error("Error downloading file:", error);
//     process.exit(1);
// }

// // store file in local directory

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);

// const filePath = path.join(__dirname, "downloaded_file.pdf");
// const writeStream = fs.createWriteStream(filePath);
// data.pipe(writeStream);
// writeStream.on("finish", () => {
//     console.log("File downloaded successfully!");
// });
// writeStream.on("error", (err) => {
//     console.error("Error writing file:", err);
// });
// writeStream.on("close", () => {
//     console.log("File stream closed.");
// });

// console.log(await getIsUserPersonalProfileComplete("53a57dca-83d9-4395-b041-d5ce480da73c"))
// console.log(await getUserIdFromSessionId("55086be5-f04d-4e12-ab2f-322aeb3f365c"))
// const sessionId = "476a52a7-9ab5-4cdb-980d-b926c31dbae3";
// const userId = await getUserIdFromSessionId(sessionId);
// console.log(userId, "user id");

// const isUserPersonalProfileCompleted =
//   await getIsUserPersonalProfileComplete(userId);
// console.log(
//   isUserPersonalProfileCompleted,
//   "is user personal profile completed"
// );

// if (!isUserPersonalProfileCompleted) {
//   console.log("User personal profile is not completed");
// } else {
//   const personalProfile = await getUserPersonalProfile(userId);
//   console.log(personalProfile, "personal profile");
// }

// console.log(
//   await getUserPersonalKnowledgeFiles("53a57dca-83d9-4395-b041-d5ce480da73c")
// );

// const workflowId = 107
// let workflowData = null;

// const fileModule = new FileUploadKnowledgeModule("515ae4f6-393c-428b-9ae5-bb5f6b52ba86");
// await fileModule.init();
// personalKnowledgeData = await fileModule.fileKnowledge("what is  Lunar Exploration" || "get file data");
// // run the program for more 1 minute
// setTimeout(() => {

// }, 1000 * 60 * 60);
// mxr5xp2bpk

// let pineConeData = [];
// let numOfDocuments = 50;
// let searchQuery = "get me data from file";
// // get file data using the global variables for configration of file data.
// pineConeData = await queryPinecone(
//   searchQuery || "",
//   typeof numOfDocuments == "number" && numOfDocuments > 50
//     ? numOfDocuments
//     : 50,
//   {
//     indexName: fileDataVector,
//     namespace: "mxr5xp2bpk" || "",
//     embeddingModel: textAda002,
//   }
// );
// console.log(pineConeData, "pinecone data");
// // check if data is there or not

// const query = "Can you predict the folding of BRCA1?";
// const llm = new ChatOpenAI({
//   model: "gpt-4o-search-preview-2025-03-11",
// });
// const llmSturcturedResponse = llm.withStructuredOutput(
//   z.object({
//     UniProt: z.string().describe("UniProt ID of the protein, e.g. P38398"),
//   })
// );
// const invoker = await llmSturcturedResponse.invoke([
//   new SystemMessage(
//     "you will be given some query and you will return the UniProt ID of the protein related to the query. If you don't know the answer, return empty string. search on internet about accurate information and return the UniProt ID. If you don't find any information, return empty string."
//   ),
//   new HumanMessage(query),
// ]);

// console.log("Invoking LLM with query:", invoker.UniProt);

const llm = openaiLLm(GPT4_1);
const llmWithTools = llm.bindTools([createAgenticAutomationTool]);

const agent = createReactAgent({
  llm: llm,
  tools: [createAgenticAutomationTool],
});

const ans = await agent.invoke({
  messages: [
    new SystemMessage("help user to create new agentic automation"),
    new HumanMessage(
      "create me daily executable automation that gives me report on tesla stocks daily with exact time of morning 8 o clock"
    ),
  ],
});

const ref = ans.messages
  .filter((msg) => msg.getType() === "ai" && msg.content?.trim())
  .map((msg) => msg.content);
console.log(ref);
