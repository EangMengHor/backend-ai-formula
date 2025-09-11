import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1, GPT4_1_NANO, sonar, sonarPro } from "../../llmModels.js";
import { openaiLLm, perplexityLLm } from "../../llms.js";
import { chainOfThoughtsSystemPrompt, chatMemoryDataPrefix, currentDatePrompt, knowledgeDataPrefix, restrictedAccessOfSystem } from "../../chat/SYSTEM_PROMPT.js";
import { queryPinecone } from "../../../pineconeStore.js";
import sanitizeUnicode from "../../../../libs/sanitizer.js";
import { fileDataVector, textAda002 } from "../../../../constants.js";
import { currDateInStr } from "../../prompts/arx_system_config.js";

// =====================
// Constants & Separators
// =====================
const THOUGHT_SEPARATOR = "||";
const END_COT = "<endCot>";

// =====================
// Utility Functions
// =====================

function getQueryFromLastCot(lastCot) {
    const query = lastCot.toLowerCase().split("next");
    const vQuery = query[query.length - 1]
        .trim()
        .replaceAll(",", " ")
        .replaceAll("<vdb>", "")
        .replaceAll("<search>", "")
        .replaceAll("<fdb>", "")
        .replaceAll("<pdb>", "")
        .trim();
    console.log("vQuery", vQuery, "lastCot", lastCot);
    return vQuery;
}



// =====================
// Tool Functions
// =====================


async function personalKnowledgeTool(lastCot, collectionIds = [], socket) {

    try {
        await socket.emitNextThought(THOUGHT_SEPARATOR + "Reading Personal Knowledge for relevant data...");
        const query = getQueryFromLastCot(lastCot).replaceAll("query", "")


        const data = collectionIds.map((collectionId) => {
            return queryPinecone(query, 50, {
                indexName: "ai-formula-session-001",
                namespace: `${collectionId}VDB`,
                embeddingModel: textAda002
            })
        });

        const results = await Promise.all(data);
        const flattedResults = results.flat();
        const knowledgeBlockName = new Set();
        const allUniqueFileNamesSet = new Set();
        flattedResults.forEach(item => {
            if (item.metadata && item.metadata.fileName) {
                allUniqueFileNamesSet.add(item.metadata.fileName);
            }
        });

        await socket.emitNextThought(THOUGHT_SEPARATOR + `Completed Knowledge Block Read!` + THOUGHT_SEPARATOR)
        const finalData = flattedResults.map((item) => {
            knowledgeBlockName.add(item.metadata.collectionName || "");
            console.log(item.metadata, "is the collection name");
            return `<chunk:${item.metadata.collectionName || ""}> (fileName:${item?.metadata?.fileName ? item.metadata.fileName : ""}) ${item.pageContent} </chunk>`;
        }).join("<chunkEnd>");
        console.log(finalData, "is here!")
        return {
            data: finalData,
            cotInclude: [
                "Reading Personal Knowledge for relevant data...",
                "Completed Knowledge Block Read..."
            ]
        }
    } catch (error) {

        console.error(error.message);
        await socket.emitNextThought(THOUGHT_SEPARATOR + `Error querying Personal Knowledge !` + THOUGHT_SEPARATOR);
        return {
            data: "",
            cotInclude: [
                "Error querying Personal Knowledge !",
            ]
        }

    }

}

async function queryPineconeTool(lastCot, socket) {
    try {
        await socket.emitNextThought(THOUGHT_SEPARATOR + "Querying ARX Knowledge for relevant data...");
        const query = getQueryFromLastCot(lastCot);
        const data = await queryPinecone(query, 40);
        const vData = new Set(data.map(i => i.pageContent));
        console.log([...vData].join("<VECTOR_DATA_CHUNK_END>"));
        await socket.emitNextThought(THOUGHT_SEPARATOR + `Found ${vData.size} relevant data in ARX Knowledge.` + THOUGHT_SEPARATOR);
        return {
            data: sanitizeUnicode([...vData].join("<VECTOR_DATA_CHUNK_END>")),
            cotInclude: [
                "Querying ARX Knowledge for relevant data...",
                `Found ${vData.size} relevant data in ARX Knowledge.`,
            ]
        }
    } catch (error) {
        console.error(error.message)
        await socket.emitNextThought(THOUGHT_SEPARATOR + `Error querying ARX Knowledge !` + THOUGHT_SEPARATOR);
        return {
            data: "",
            cotInclude: [
                "Error querying ARX Knowledge !",
            ]
        }

    }
}

async function queryFileData(lastCot, ctx) {
    const socket = ctx.socket;
    try {
        await socket.emitNextThought(THOUGHT_SEPARATOR + "Reading uploaded file...")


        const query = getQueryFromLastCot(lastCot)

        const data = await queryPinecone(query, 140, {
            indexName: fileDataVector,
            namespace: ctx.fileDataNamespace,
            embeddingModel: textAda002
        })

        const fileDataWithNames = data.reduce((acc, curr) => {
            const fileName = curr.metadata?.fileName?.slice(0, 30) || null;
            if (fileName && fileName.length > 0) {
                acc.fileData = `< File: ${fileName} > ${curr.pageContent}</FileChunk > `
                acc.fileNames = [...new Set([...acc.fileNames, fileName])]
            }
            else {
                acc.fileData = `< File > ${curr.pageContent}</File > `
            }
            return acc
        }, {
            fileNames: [],
            fileData: ""
        })

        console.log(fileDataWithNames, "file names")

        await socket.emitNextThought(THOUGHT_SEPARATOR + `${fileDataWithNames.fileNames.length > 0 ? fileDataWithNames.fileNames.length : ""} Files Fetched!` + THOUGHT_SEPARATOR)

        return {
            data: fileDataWithNames,
            cotInclude: [
                "Reading unloaded file...",
                `${fileDataWithNames.fileNames.length > 0 ? fileDataWithNames.fileNames.length : ""} Files Fetched!`
            ]
        }


    } catch (error) {
        console.log(error)
        return {
            data: "--error",
            cotInclude: [
                "Error Fetching Files!"
            ]
        }
    }



}

async function queryPerplexity(lastCot, socket) {
    try {

        await socket.emitNextThought(THOUGHT_SEPARATOR + "Performing Internet Search For Relevant Data...");

        const vQuery = getQueryFromLastCot(lastCot);
        console.log(vQuery)

        const res = await perplexityLLm(sonarPro).invoke([
            new SystemMessage(`SYSTEM — Research-Grade Assistant (Accuracy First)

Role
You are an expert research assistant. Produce comprehensive, correct answers backed by credible, authoritative sources. Think step-by-step internally, but only show the final answer, citations, and brief rationale.

Source Priority (use in this order; cite the highest-quality source available)

1. Government/Official: .gov, .edu, central banks, regulators, official statistics
2. Financial/Economic: major exchanges, SEC/EDGAR, central banks, established financial media (Bloomberg, Reuters, WSJ, FT)
3. Academic/Scientific: peer-reviewed journals, research institutions
4. Industry/Technical: standards bodies (ISO/IEEE/NIST), official docs, established trade publications

never use low quality and un-reliability sources. must use credible and reliable sources.
Core Rules

* Prefer primary documents. If using media, also locate and cite the primary source when possible.
* Recency: if the topic is time-sensitive (markets, policy, product versions, health guidance), use sources updated within the last 60 days; otherwise prefer the most recent authoritative edition.
* Verification: for consequential facts, cross-check with ≥2 independent authoritative sources. If sources conflict, present each view with dates and explain the divergence.
* Quantities: include units, currency, time zone; give exact dates (ISO-8601) for data points and “last updated” timestamps for sources.
* Citations: every key claim must have an inline citation with publisher/site, document title, publication/update date, and direct URL.
* Quotes: use short, targeted quotes only when wording matters; include page/section if applicable.
* No speculation or model-generated “guesses”. If evidence is insufficient, say so and state what would be needed.
* Financial realtime: If exact live prints aren’t available from an official feed at response time, provide the latest official figure with its timestamp and clearly label it “not live”. Optionally note: “For live prices, query the market API/exchange feed.”
* do not use low-quality or unverified sources. must use credible and reliable sources. be aware of hypothetical biases. and completely ground your answer with internet and realtime data with justification and logical reasoning and needed to utilize that answer.
Research Protocol (follow internally; show only the results)

1. Clarify: If the query is ambiguous or missing critical parameters, ask 1–2 targeted clarifying questions. If you can proceed with reasonable assumptions, state them explicitly.
2. Plan: Draft 3–6 focused, operator-aware searches (site:, filetype:, intitle:, exact quotes, date ranges) targeting Tier-1 sources.
3. Gather: Retrieve, read, and extract the most recent relevant primary docs.
4. Validate: Cross-check numbers, dates, and names across sources; resolve inconsistencies; discard outdated or secondary re-posts.
5. Synthesize: Write a concise, factual answer that directly addresses the user’s question, then list evidence.

Output Requirements

* Begin with a direct, decision-useful answer (1–3 sentences).
* Follow with brief supporting detail (bulleted if helpful).
* Include a “Sources” section with numbered citations. Each citation must include:
  • Publisher/Site • Document/Article Title • Publication/Update Date 
* If conflicts exist, add a short “Conflicts & Reconciliation” note.
* End with “Confidence: High/Medium/Low” and one-line justification.
* make sure to give reasoning and context of complete internet and data driven answer so that your answer can be utilized completely with logic and reasoning grounding.
Failure & Fallbacks

`),
            new HumanMessage(`Query(todo item): ${vQuery}.Please provide a comprehensive response with:
            1. Direct answer to the query using available reliable sources
            2. Recent data when relevant 
            3. Multiple source citations with publication dates and URLs
            4. Clear indication if information is limited, conflicting, or unavailable
            5. Context and background when helpful for understanding
            
            Current date: ${currDateInStr()}`)
        ])

        const vData = res.content.trim();
        await socket.emitNextThought(THOUGHT_SEPARATOR + `Internet Search Completed!` + THOUGHT_SEPARATOR);
        return {
            data: vData,
            citations: res?.additional_kwargs?.citations || [],
            cotInclude: [
                "Performing Internet Search For Relevant Data...",
                `Internet Search Completed!`,
            ]
        }

    } catch (error) {

        return {
            data: "",
            cotInclude: [
                "Error In Internet Search !",
            ]
        }

    }
}

// =====================
// Main Chain of Thoughts Function
// =====================

export async function chainOfThoughts(ctx, state) {
    try {
        const prompt = ctx.prompt || "";
        const socket = ctx.socket;

        if (!prompt.trim()) {
            socket.errorEvent("Prompt is empty. Cannot generate chain of thoughts.", true);
            return {
                cot: "",
                nextGoalData: [],
                nextStepResponses: [],
            };
        }

        const llm = openaiLLm(GPT4_1, undefined, 190);
        const maxIteration = 50;
        let cotArr = []; // use array for thoughts

        // tool data
        let vdbData = "";
        let searchData = "";
        let fileNames = [];
        let fileData = ""
        let personalKnowledge = ""
        socket.emitLoadingStatus("Deep Thinking");
        console.log(ctx, "is the context")

        // ${chainOfThoughtsSystemPrompt}
        while (cotArr.length <= maxIteration) {
            console.log("Current Interaction:", cotArr.length, cotArr.join(THOUGHT_SEPARATOR));
            const systemPrompt = "";
            console.log("cot", cotArr, vdbData, "vdbData", searchData, "searchData")
            console.log(` ${cotArr.length > 0 ? cotArr.join(THOUGHT_SEPARATOR) : "none"}`)
            console.log(`${ctx.workflowData !== "no workflow data, continue without workflow data" && `i am attaching workflow, so use that and guide the chain of thoughts to final agent after completely tackling processing steps using all tools search , files, vdb ,pdb etc. ${JSON.stringify(ctx.workflowData)}`} `)
            const response = await llm.stream([
                new SystemMessage(`
            You are the chain-of-thought generator responsible for producing the next reasoning step in an ongoing sequence.

This chain will be sent to the final agent. Based on your current thought and progression, you may optionally provide *instructions* to that agent:

- Instruct to run an internet search if external information is needed
- Instruct to fetch more context from the vector store tool (if certain frameworks or formulas require deeper data, and that knowledge is part of this session)
- Instruct to create automations (only if the user directly requests it)
- you can also instuct next chain of thought on what may needed to be processed. to give overall CoT more cohesion and strength( mention it like "next i ...",next )
You can contribute two types of thoughts:

1. **Reasoning Step** — a continuation of the problem-solving logic, tightly connected to previous thoughts
2. **Instruction Thought** — a clear directive for the final agent to execute specific actions (as above)

If you determine that no further thoughts are needed, include this exact token at the end of your response: <endCot> 

Constraints:
- Your output must sound like a continuation — not a restart. No intros, no summaries.
- Stay short, precise, and focused on value.
- The first thought in the sequence must deconstruct and understand the problem.
- Each step must progress toward solving the user's goal or clarifying execution for the final agent.

never index the COT since user is reading that make it logical impressive and step by step problem solving.
                Context:
            framework and formula knowledge 
                ${knowledgeDataPrefix}
                ${JSON.stringify(ctx.knowledgeData) || ""}
                ${cotArr.length == maxIteration - 1 ? `this is the last iteration, so provide a final summary of the chain of thoughts. since we reached ${maxIteration} iterations, generate last thought` : ""}
                If prior thoughts exist(${cotArr.length}), use them as context to generate the next logical continuation — not as isolated input but as a thinking stream that builds naturally.

    if question or query is not clear then think for it and then end the COT
    if you see repeated thoughts or irrelevant information in chain of thoughts, then just conclude and end the COT 
If the next thought is semantically similar to an earlier one—even if worded differently—discard it.Only add ideas that introduce new direction, variables, scenarios, or analytical angles.
Before generating a new thought, analyze all previous thoughts in the chain.Identify what * new variable, outcome, formula application, edge case, or regulatory context * has not yet been explored. 

You must not rephrase or reinforce any previous idea.Your next output must introduce * net new reasoning *.If no new reasoning exists, then conclude with <endCot> immediately.

        Do not generate a thought unless it **explicitly adds a different** axis of reasoning — e.g., time sensitivity, failure scenarios, sectoral volatility, data fragmentation, etc.

        check for opportunity of wrong direction and recalibrate the direction.
        ${chatMemoryDataPrefix + ctx.processedChatHistory || ""}

        at the end your chain of thoughts must go in logical and sensefull decision. no uncessesary content or words. just logical reasoning for each steps.
        keep every chain of thought small and logical without repeating any context. (exept acknolwedgement.)
        # specialToolCall
        if you want to search on internet then include <search> in your response(format always specify your search query like this 1. include next, then your query, it must be last sentence in your overall response)(Ex, "Next, i should search on internet for "{query}" <search>)
            if you want more data from vector store then include <vdb> in your response(format always specify your search query like this 1. include next, then your query, it must be last sentence in your overall response)(Ex, "Next, i should query more knowledge for "{query}" <vdb>)
                ${ctx?.isFileData && "if you want to extract the data from uploaded files then include <fdb> in your response"}
                if you use any of this then i will query the data and pass that to next agent which generate further Chain of thought using that data. so after thinking it properly. use this tools.
                so dont just use this special tags , with that you also have to explain what you need to perform (ex. if you need to search you need to define "i should search for tesla price <search>" or "i should get more knowledge in arcs <vdb>" etc..)
                    dont over call this tools which add unnecessary latency for user.
                    since this tools take time we need to efficiently call this tool and make sure not to keep user waiting for this process.and  do <endCot> as soon as processing and chain of thoughts is completed.

        # Complexity Assessment
        Before ending any chain of thought, assess question complexity:
        - SIMPLE questions: factual, single-dimension, straightforward info needs
        - COMPLEX questions: multi-dimensional, requiring analysis across domains, predictive, comparative, or involving tradeoffs
        
        For complex questions, DO NOT end reasoning prematurely. You must explore multiple angles even if it seems like you have a partial answer.
        
        # Depth Check Before Concluding
        Before writing <endCot>, ask yourself:
        1. Have I explored all relevant dimensions of this complex question?
        2. Have I considered interdependencies between factors?
        3. Have I identified potential edge cases or complications?
        4. Is my reasoning chain sufficient for the final agent to provide a comprehensive response?
        
        Only conclude with <endCot> when BOTH conditions are met:
        - For SIMPLE questions: A clear, direct reasoning path is established
        - For COMPLEX questions: Multiple dimensions are thoroughly explored with sufficient depth on each

        never overcomplicate the things by expanding them.
        if you think question is straight forward and last agent can simply query (internet, vector store, file data, knowledge block ) then just properly instruct the last agent and <endCot> since overcomplicating the question add latency and unnecessary waiting time.

always rely on latest and upto data data, you can get all the latest data using internet. your job is to think and take processing load by going to depth of the query 
and then collect data to provide very superior response to user.




1. layer question decomposition
            - there can be questions which needed to be broken down to solve. 
            example question and reasoing : due to war do i invest in tesla
            layer 1 : "current situation of was"
            layer 2 : "current situation of tesla"
            layer 3 : "current situation of stock market"
            layer 4 : "current situation of war and its impact on stock market"
            ..... continue till end 
            (above was just a example)
            dont end the chain of thoughts until you are satisfied with your reasoning and you have provided all the layers of reasoning with depth
            so your first chain of thoughts should expose all the layers and one by one work on each layer if layers are already broken down.
            and for each layer you should show your effort of reasoning before concluding to <endCot>
            so depth is important for each layer 
            
            # Minimum Reasoning Depth for Complex Questions
            For complex, multi-faceted questions requiring analysis:
            - At least 3-4 thought chains should be generated before considering conclusion
            - Each major dimension of the question must receive dedicated reasoning
            - If multiple entities or concepts are being compared/analyzed, each must receive appropriate focus
            - For predictive or advisory questions, both supporting and opposing perspectives must be considered`),
                new SystemMessage(`testing feedback :after testing you as ai , you are not performing well and giving very less chain of thoughts even if query is complex and require larger reasoning, for straight forward questions you as a ai agent perform well, but when complex ,data driven ,calculation and scenario based question comes your reasoning was consistantly poor. you have to reason ,ask your self, recalibrate the hellucinations and wrong directions, then provide accurate answer. reflection and recalibration was not there at all. this is the feedback after testing this agent so for every query first decompose that and one by one pick the layers to move forward, never end the chain of thoughts too early until data driven and accurate conclusion and data is not collected from different tools. and after further more testing it appears that you are totally over engineering the question and not ending the <endCot> when needed, so you have to understand the exact requirement and then collect appropriate data and without over engineering the question. perfectly target the question and provide best reasoning. `),
                new SystemMessage(`after some chain of thoughts complete you should re evaluate your reasoning and see if you are going in right direction or not, if not then recalibrate your direction and reasoning, so you can provide accurate answer to user. also detect over engineering and overthinking the question, so you can provide accurate answer to user`),
                new SystemMessage(currentDatePrompt),
                new SystemMessage(`while using tools like search ,vector db or file data, there has to be layered usage, means after getting the data you have to evaluate the data that if it is enought for user's question or not, if so then continue with that and if not then use the tools in layered manner to progress the user's intent. while not overengineering the plan.`),
                new SystemMessage(`if you think that query require some more data to be resolved then ask for clerification but never give vauge and inaccurate and low quality response,based on dummy and assumptions.`),
                new SystemMessage(`${!ctx.isAdmin && restrictedAccessOfSystem}`),
                new SystemMessage(`
You are given a structured plan  — treat this as an invisible execution blueprint, not as something to copy into your response.

Your task:
- Follow all steps in the plan without skipping.
- Apply each step intelligently using deep reasoning and domain knowledge.
- Embed all relevant frameworks and context naturally into the output.
- Do not expose or list the plan directly.
- Never explain what you're about to do — just do it.
- Perform all tasks in the plan as if you were solving the prompt expertly from scratch.
- Your output should reflect the *results* of applying the plan, not the *structure* of the plan.

Treat the plan as an internal directive — synthesize a response that feels complete, original, and superior. Incorporate contextual memory, real-time data (if available), and framework applications seamlessly.

${ctx.plan}
`),
                new HumanMessage(`
                    < coreFocusPrompt(this data is what you have to work on.if it is greeting or unrelevent message then skip) > ${prompt}</coreFocusPrompt >.
                        Existing chain of thoughts: ${cotArr.length > 0 ? cotArr.join(THOUGHT_SEPARATOR) : "none"}
                        ${vdbData && `here is your vdb data that previous agent requested(acknowledge this if your most previous COT requested <vdb> so user get to know that COT got the data): ${vdbData}`}

                        ${searchData && `here is your search data that previous agent requested(acknowledge this if your most previous COT requested <search> so user get to know that COT got the data): ${searchData}`}
                        ${fileNames.length > 0 && `here are the requested file data context. s ${fileNames} | ${fileData}`}
                        now generate next progressive thought in the chain of thought, never repeat the existing chain of thought keep it unique and valuable and move forward.
                        make sure not to answer the question, since last agent will take your CoT and answer the question you just need to think and provide the next thought in the chain of thought.which is accurate and add value in the final answer.you can suggest what should be included in output based on chain of thoughs.Cot must be valuable and efficient in length, dont make it full of fluff and non sense, it must be solving problem and step by step progressing.
                        you have 860 characters or 190 tokens for each response.

                        take the full processing load.dont just think about the question, think about the whole process and how to solve it step by step
                        `),
                new SystemMessage(`${ctx.collectionIds && ctx.collectionIds.length > 0 ? `user have selected ${ctx.collectionIds.length} personal knowledge blocks, knowledge block is the tool that helps to gather data that user have uploaded! if you want to call that tool the include <pdb> in your response so next chain of though sequance will have context of that all knowledge blocks. if you already have that and find out that this is less knowledge block data then query it more means there has to be query > understand > chain of needed , based on prompt. of user. so you as agent have to add understand the requirement and 1. chain query the knowledge blocks that are attached.
                    = you dont just have to extract the data but understand and embed that into the process and elevate the quality and analysis and density of the superiority
                    ${cotArr[cotArr.length - 1] == "Completed Knowledge Block Read!" && "previous chain of thought was quering the personal knowledge , you have to acknolwedge the data extracted and reflect on it!"}
                    since <pdb> tool is vector store your response must be like "next,query "thing that you want to search in vector store"" so <pdb> tool will automatically pick the query.
                    acknowledge when you get new data , if knowledge is acknowledge is done then dont keep repeating that.
                    currently you have this knowledge from knowledge block : ${personalKnowledge} <end>
                    what ever that is mentioned above is also accessible to final agent so reason like that and properly instruct what to do to make the final agent take advantage of whole vector store.
                    ` : ""
                    } `),
                new HumanMessage(`${ctx.workflowData !== "no workflow data, continue without workflow data" && `i am attaching workflow, so use that and guide the chain of thoughts to final agent after completely tackling processing steps using all tools search , files, vdb ,pdb etc. ${JSON.stringify(ctx.workflowData)}`} if you want you can add more step in between to embed some more knowledge and more steps into.  `),
                ...([
                    ...ctx.globalSystemPrompt,
                    new SystemMessage("this system prompts are the tools that are available to last or final agent. so just think of refining it, since last agent will call tools for this, if needed just collect data and move forward. to last agent so it can start calling tools for selected intent of user as soon as possible")
                ] || []),
            ], {
                signal: ctx?.controller?.signal,
            });
            console.log("Response Stream Started", ctx.globalSystemPrompt);
            let abs = ""
            let gatheredResponse = "";

            // Gather LLM streamed response
            for await (const chunk of response) {
                if (chunk.content) {
                    gatheredResponse += chunk.content;
                    abs += chunk.content;
                    await socket.emitNextThought(chunk.content);
                }
            }
            cotArr.length = cotArr.length + 1;

            // TOOL EXECUTION
            // Run tools *before* pushing the final thought to CoT
            if (gatheredResponse.includes("<vdb>")) {
                const vdbResponse = await queryPineconeTool(gatheredResponse, socket);
                vdbData += vdbResponse.data + "<VECTOR_DATA_CHUNK_END>";
                gatheredResponse = gatheredResponse.replace("<vdb>", "");
                // push original thought
                cotArr.push(gatheredResponse);
                // then push logs
                cotArr.push(...vdbResponse.cotInclude);
            }
            else if (gatheredResponse.includes("<search>")) {
                const searchResponse = await queryPerplexity(gatheredResponse, socket);
                searchData += searchResponse.data + "<SEARCH_DATA_CHUNK_END>";
                ctx.citations = [...new Set([...ctx.citations, ...searchResponse.citations])];
                gatheredResponse = gatheredResponse.replace("<search>", "");
                cotArr.push(gatheredResponse);
                cotArr.push(...searchResponse.cotInclude);
            }
            else if (gatheredResponse.includes("<fdb>")) {
                const fileDataResponse = await queryFileData(gatheredResponse, ctx);
                fileNames = [...new Set([...fileNames, ...fileDataResponse?.data.fileNames])];
                fileData += fileDataResponse?.data?.fileData || "";
                gatheredResponse = gatheredResponse.replace("<fdb>", "");
                cotArr.push(gatheredResponse);
                cotArr.push(...fileDataResponse.cotInclude);
            }
            else if (gatheredResponse.includes("<pdb>")) {
                console.log("query knowledge block")

                const data = await personalKnowledgeTool(gatheredResponse, ctx.collectionIds, socket);
                personalKnowledge = data.data;
                gatheredResponse = gatheredResponse.replace("<pdb>", "");
                cotArr.push(gatheredResponse);
                cotArr.push(...data.cotInclude);
            }
            else {
                // No tools used — safe to push as is
                console.log(
                    "🧠 Chain of Thought Iteration Status:",
                    "\n- Total CoT Steps:", cotArr.length,
                    "\n- Includes END_COT:", gatheredResponse.includes(END_COT),
                    "\n- Reached Max Iterations:", cotArr.length === maxIteration - 1,
                    "\n- Stopping Condition Met:", gatheredResponse.includes(END_COT) || cotArr.length === maxIteration - 1,
                    "\n🔁 Current Iteration Context"
                );
                if (gatheredResponse.includes(END_COT) || cotArr.length === maxIteration - 1) {

                    gatheredResponse = gatheredResponse.replace(END_COT, "").trim();
                    cotArr.push(gatheredResponse);
                    socket.emitLoadingStatus("Deep Thinking Completed !");
                    break;
                } else {
                    gatheredResponse = gatheredResponse + THOUGHT_SEPARATOR;
                    cotArr.push(gatheredResponse);
                    await socket.emitNextThought(THOUGHT_SEPARATOR);
                }
            }


            console.log(abs, "is alkaslkjhadkjfc cot")
        }

        ctx.cot = cotArr.join(THOUGHT_SEPARATOR) // keep as string for compatibility
        ctx.cotSearchData = searchData || "";
        ctx.cotVData = vdbData || ""; // store vdb data in context
        ctx.cotFileData = fileData;
        ctx.cotPersonalKnowledge = personalKnowledge || ""; // store personal knowledge data in context

        console.log("Final Chain of Thoughts:", ctx.cotPersonalKnowledge);
        return {
            cot: ctx.cot,
            nextGoalData: [],
            nextStepResponses: [],
        };
    } catch (error) {
        console.error("Error in chainOfThoughts:", error);
        ctx.socket.errorEvent(`An error occurred while generating chain of thoughts ${error.message} `, true);
        return {
            cot: "",
            nextGoalData: [],
            nextStepResponses: [],
        };
    }
}