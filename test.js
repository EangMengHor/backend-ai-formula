// import { encoding_for_model } from "tiktoken";
// // this function count and trim  the chat history based on tokens

import countTokens from "./src/chatHistoryTokenLimiter.js";
import { fileDataVector, textAda002, textLarge3 } from "./src/constants.js";
import { getFileOfChat } from "./src/db/services/getFilesOfChat.js";
import { fetchUrlsMetadata } from "./src/getMetadataOfUrl.js";
import { deepResearch, sonar } from "./src/services/lang/llmModels.js";
import { perplexityLLm } from "./src/services/lang/llms.js";
import { queryPinecone } from "./src/services/pineconeStore.js";

// // takes encoding to count tokens for the model
// const enc = encoding_for_model("gpt-4o");

// function countTokens(text) {
//     return enc.encode(text).length;
// }

// export async function trimMessages(argsMessage, tokenLimit) {
//     const messages = argsMessage.map((i,index)=>({
//         ...i,
//         chatNum:index+1
//     }));
//     if (messages.length <= 14) return messages; // Ensure minimum 15 messages

//     let tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg)));
//     let totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
//     console.log("Initial total tokens:", totalTokens);

//     while (totalTokens > tokenLimit && messages.length > 14) {
//         let trimIndex = 10;
//         while (trimIndex < messages.length - 3 && totalTokens > tokenLimit) {
//             totalTokens -= tokenCounts[trimIndex];
//             messages[trimIndex] = {
//                 type: "system",
//                 message: `chat number {${trimIndex + 1}}`,
//                 chatIndex: `chat index {${trimIndex + 1}}`
//             };
//             trimIndex++;
//         }
//         messages.splice(10, trimIndex - 10); // Trim messages in batch
//         tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg))); // Recalculate tokens only once
//         totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
//         console.log("Tokens after trimming middle messages:", totalTokens);
//     }

//     console.log("Total tokens after trimming:", totalTokens);
//     return messages;
// }



// // Example Usage
// (async () => {
//     const messages = Array.from({ length: 200 }, (_, i) => ({
//         type: i % 2 === 0 ? "human" : "ai",
//         message: `Message  in this`
//     }));

//     const trimmedMessages = await trimMessages(messages.map((item,index)=>({...item,})), 1000); // Adjust token limit as needed
//     console.log("Messages after trimming:", trimmedMessages);
// })();


// 
// 
// pine cone check
// 
// 

// async function dataTest(){
//     const insights = []
//     for(let i = 20; i < 60 ; i=i+10){
//         console.log("checking",i)
//         const data = await queryPinecone("Market Dynamics framework ", i)
//         insights.push({
//             tokenUsage: countTokens(data.join(".")),
//             index: i,
//         })
//     }
//     console.log(insights)
//     return insights
// }

// console.log(await dataTest())

// queryPinecone("Market Dynamics framework ", 20)
//   .then((results) => console.log("Query Results:", results))
//   .catch((error) => console.error("Error querying Pinecone:", error));


// 
// 
// perplexity chat model
// 
// 
// async function a () {

// const data = await perplexityLLm(deepResearch).invoke([
//     {
//         role:"system",
//         content:"You are a helpful assistant."
//     },
//     {
//         role:"user",
//         content:"why narendra modi is Pm of india ?"
//     }
// ])

// console.log(data)
// }

// a()


// 
// /
// get metadata of url
// 
//

// async function a(){
//     const data = await fetchUrlsMetadata([
//         "https://www.atlanticcouncil.org/blogs/econographics/low-employment-the-achilles-heel-of-modis-economic-model/",
//         "https://www.indiatoday.in/india-today-insight/story/the-growth-worry-how-indians-rate-modi-govts-economic-policies-2683053-2025-02-20",
//         "https://www.csmonitor.com/World/Asia-South-Central/2024/0320/Modi-s-approach-to-welfare-earns-him-votes-but-does-it-help-India",
//         "https://pmc.ncbi.nlm.nih.gov/articles/PMC11775171/",
//         "https://www.isas.nus.edu.sg/papers/indian-general-elections-2024-impact-of-modis-welfare-policies/",
//         "https://thesvi.org/wp-content/uploads/2021/07/Masood-Khurshid-and-Dr.-Asma-Shakir-Khawaja.pdf",
//         "https://blog.mygov.in/editorial/how-the-government-has-been-serving-the-poor-and-marginalized-for-the-last-8-years-2/",
//         "https://www.britannica.com/biography/Narendra-Modi/Premiership",
//         "https://en.wikipedia.org/wiki/Premiership_of_Narendra_Modi",
//         "https://www.business-standard.com/politics/100-days-of-modi-3-0-what-were-the-key-policies-and-criticisms-details-124091700379_1.html",
//         "https://inc42.com/buzz/pm-modi-reiterates-strengthening-ai-research-says-india-will-set-up-llm/",
//         "https://www.manchester.ac.uk/about/news/narendra-modis-performance-on-the-indian-economy--five-key-policies-assessed/",
//         "https://economictimes.com/news/economy/policy/how-pm-modis-reforms-in-eight-years-armed-india-to-be-the-next-dragon-in-global-economy/articleshow/96727966.cms",
//         "https://www.fortuneindia.com/opinion/how-arcs-are-solving-indias-npa-crisis/105305",
//         "https://ddnews.gov.in/en/india-poised-for-global-leadership-in-ai-and-research-says-pm-modi/",
//         "https://thediplomat.com/2024/02/how-pm-modi-has-weakened-the-rights-based-laws-of-the-previous-decade/",
//         "https://www.sbs.ox.ac.uk/news/how-indias-pragati-digital-platform-has-accelerated-its-infrastructure-revolution-said-business-school-gates-foundation-case-study",
//         "https://www.pmindia.gov.in/en/pms-profile/"
//     ])
//     return data
// }

// console.log(await a())


// file data test


// async function a(){
//     try {
//         const data = await getFileOfChat('25fc7e66-dae0-49b0-a872-12fb9bb7fc3b');
//         console.log("File data retrieved successfully.",data);
//         if(data) { 
//             console.log("data")
//         }
//         else{
//             console.log("no data")
//         }
//     } catch (error) {
//         console.log(error)

//     }
// }

// console.log(await a())


//   async function test(state){
//         const llm = openaiLLm(GPT4o)
//         const restructure =  llm.withStructuredOutput(test1)
//         try {
//             const dataTest =await restructure.invoke([
//                 {
//                     role: "system",
//                     content: `you have to generate team of agents to accomplish the task and then generate the task for each agent in proper format that is specified to you`
//                 },
//                 {
//                     role: "user",
//                     content: `Here is user input: ${state.userPrompt}
//                     `
//                 }
//             ])

//             console.log("dataTest",dataTest)

//         } catch (error) {
//             console.error("Error in test:", error);
//             socket.emit('error', { message: "An error occurred during processing" });

//         }
//     }


// vector database new
async function test() {
    const pineConeData = await queryPinecone("inside document", 50, {
        indexName: fileDataVector,
        namespace: "v1nveca7ik",
        embeddingModel: textAda002
    });
    console.log("Pinecone data:", pineConeData);
}

console.log(await test())