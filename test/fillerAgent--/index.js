import z from "zod";
import { GPT4_1, GROK_4_1_fast, GROK_4_fast_reason } from "../../src/services/lang/llmModels.js";
import { grokLLm, openaiLLm } from "../../src/services/lang/llms.js";
import { tool } from "@langchain/core/tools";
import { allTaxFillingFormImages, fileDataVector, textAda002 } from "../../src/config/constants.js";
import { queryPinecone } from "../../src/services/pineconeStore.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { Calculator } from "@langchain/community/tools/calculator";
import { sanitizeFileName } from "../../src/utils/utils.js";
import { fillFormField } from "../../src/services/amendments/aiFiller/EachFormFieldFiller.js";
import { performSearchWithRetry } from "../../src/services/lang/tools/quickSearchTool.js";
import { quickSearchToolSchemaDefination } from "../../src/services/lang/tools/toolSchemaDefination.js";

function cleanFieldRules(fieldObj) {
    if (!fieldObj || typeof fieldObj !== 'object') return {};

    const meaningful = {};

    // These are the ONLY properties that ever matter for tax form filling
    const importantKeys = {
        // Core constraints
        required: fieldObj.required === true,
        readOnly: fieldObj.readOnly === true,
        hidden: fieldObj.hidden === true,
        locked: fieldObj.locked === true,
        password: fieldObj.password === true,

        // Formatting & validation
        format: fieldObj.format || null,           // e.g. "number", "ssn", "date", "zipcode"
        mask: fieldObj.mask || null,             // e.g. "###-##-####" for SSN
        validate: fieldObj.validate || null,         // custom regex or rule
        calculate: fieldObj.calculate || null,        // auto-calc script (very important!)

        // Length limits
        maxLength: fieldObj.maxLength ? Number(fieldObj.maxLength) : null,
        minLength: fieldObj.minLength ? Number(fieldObj.minLength) : null,

        // UI hints that sometimes matter
        tooltip: fieldObj.tooltip || fieldObj.hint || null,
        fieldName: fieldObj.name || fieldObj.fieldName || null,
        fieldType: fieldObj.type || null,
        exportValue: fieldObj.exportValue || null
    };

    // Only add keys that have real values
    Object.entries(importantKeys).forEach(([key, value]) => {
        if (value !== null && value !== false && value !== undefined && value !== '') {
            meaningful[key] = value;
        }
    });

    return meaningful;
}

(
    async function () {
        try {

            // const llm = openaiLLm(GPT4_1)
            const llm = grokLLm(GROK_4_fast_reason)
            const internetSearchTool = tool(
                async function (props) {
                    try {
                        const { query } = props;
                        if (!query || !Array.isArray(query) || query.length === 0) {
                            throw new Error("query must be a non-empty array of strings");
                        }
                        const searchResult = await performSearchWithRetry(query);
                        if (!searchResult || !searchResult.results) {
                            throw new Error("No results returned from search");
                        }
                        // Create aggregated content from search results
                        const aggregatedContent = searchResult.results
                            .map((result, index) => `Query ${index + 1}: ${result.query}\nAnswer:\n${result.answer}`)
                            .join('\n\n---\n\n');

                        return {
                            summary: {
                                totalQueries: query.length,
                                successfulQueries: searchResult.results.length,
                                failedQueries: 0,
                                totalCitations: searchResult.citations.length,
                            },
                            aggregatedContent: aggregatedContent,
                            searchSummary: `Successfully processed ${query.length} queries with ${searchResult.citations.length} citations and ${searchResult.images.length} images.`
                        };
                    } catch (error) {

                        return {
                            error: `Failed to perform internet search: ${error.message}`,
                            retry: `call this tool again to retry`
                        }

                    }
                },
                quickSearchToolSchemaDefination
            )
            const internalFileReaderTool = tool(
                async function (props) {

                    try {

                        const pineConeData = await queryPinecone(
                            props.ragQuery || "",
                            40,
                            {
                                indexName: fileDataVector,
                                namespace: "52j6yakqt4" || "",
                                embeddingModel: textAda002,
                            },
                            {
                                rerank: false,
                            }
                        )
                        if (!pineConeData || pineConeData.length === 0) {
                            return `No data found in the user's files for the given query. ignore this tool and move forward with the process`;
                        }

                        // deduplicate based on pageContent
                        const uniqueContents = new Set();
                        const deduplicatedData = [];
                        for (const item of pineConeData) {
                            if (!uniqueContents.has(item.pageContent)) {
                                uniqueContents.add(item.pageContent);
                                deduplicatedData.push(item);
                            }
                        }
                        uniqueContents.clear();
                        const fileDataMerged = deduplicatedData
                            .map((item) => {
                                const metadataFileName = item.metadata.fileName || "";
                                if (metadataFileName) {
                                    return `<USERFILECONTENT from ${metadataFileName}>${item.pageContent}<USERFILECONTENT>`;
                                }
                                return item.pageContent;
                            }
                            )
                            .join("\n");
                        return `Here are Vector embeddings from user's files: ${fileDataMerged}`;
                    } catch (error) {
                        console.error("Error in internalFileReaderTool:", error);
                        return "Error occurred while reading internal file." + error.message;
                    }

                },
                {
                    name: "read-user-file",
                    description: "Read the user's uploaded file and extract necessary information for tax filling.",
                    schema: z.object({
                        ragQuery: z.string().describe("The query to extract information from the user's file.")
                    })
                }
            )

            const askUserFile = tool(
                async function (props) {
                    const questions = props.question; // array of strings
                    console.log("Questions received for ask-user-file-agent:", questions);
                    if (!Array.isArray(questions) || questions.length === 0) {
                        return { answer: [] };
                    }

                    const BATCH_SIZE = 10;
                    const allAnswers = [];

                    // Process in batches of 10
                    for (let i = 0; i < questions.length; i += BATCH_SIZE) {
                        const batch = questions.slice(i, i + BATCH_SIZE);
                        console.log(`Processing batch ${i / BATCH_SIZE + 1}: ${batch.length} questions`);

                        const fileAgent = createReactAgent({
                            llm: llm,
                            tools: [internalFileReaderTool, new Calculator()],
                        });

                        const response = await fileAgent.invoke({
                            messages: [
                                new SystemMessage(`
You are reading the user's tax documents. Answer ONLY the exact questions below using real data from uploaded files.
Answer in 1 short line per question. Use exact numbers. Never guess.
 but dont give up on giving answer. always provide answer as best as you can. when you have completely no relevent context from user's files,  you need to understand that you will never have direct answer in read-user-file tool so try to derive answer."
`),
                                new SystemMessage(`provide lable + answer means for each question format will be some thing like SSN : 123 , name: ... , AGI: 12345 etc.`),

                                new HumanMessage(batch.map((q, idx) => `${idx + 1}. ${q}`).join('\n'))
                            ]
                        });

                        // Extract answers from AI message
                        const aiMessage = response.messages
                            .filter((msg) => msg.getType() === "ai")
                            .map((msg) => msg.content)
                            .filter((c) => c !== undefined && c !== "")
                            .join("\n");
                        const text = aiMessage || '';

                        allAnswers.push(text || "NOT_FOUND");

                        // Small delay to be nice to API
                        if (i + BATCH_SIZE < questions.length) {
                            await new Promise(r => setTimeout(r, 800));
                        }
                    }
                    console.log(allAnswers);
                    return { answer: allAnswers };
                },
                {
                    name: "ask-user-file-agent",
                    description: "Safely ask multiple questions (max 100) from user's files. Processes in batches of 10 automatically. ai agent will provide short and direct answer to your all question.",
                    schema: z.object({
                        question: z.array(z.string()).describe("List of short, direct questions like 'W-2 Box 1 amount', '1098-T tuition paid', etc.")
                    })
                }
            );

            const fillerAgentTest = createReactAgent({
                llm: llm,
                tools: [askUserFile, internetSearchTool],
            })

            const fields = // form fields
            const flattenedFields = fields.flatMap(page => page.fields).flat(Infinity);
            console.log(`${fields.map(page => `Page ${page.pageNumber}:\n${page.fields
                .map(f => `  • Index ${f.index} | ${f.desc} | ${Object.keys(cleanFieldRules(f.rules)).length ? `Rules: ${JSON.stringify(cleanFieldRules(f.rules))}` : ''}`)
                .join('\n')}`)
                .join('\n\n')
                }`)


            const image = allTaxFillingFormImages.find(img => img.form === "Form 1040").snapshots;
            const organizedDoc = [
                {
                    "summary": "This document is the complete 2022 federal and New York state tax return for a single filer, reporting adjusted gross income of $2,390,068 primarily from wages ($99,167), interest ($1,271,080), and rental/partnership income ($1,819,604). It includes itemized deductions totaling $2,466,426, resulting in zero taxable income and an overpayment of $16,366 applied to 2023 estimated taxes. The return also covers New York nonresident/part-year resident allocations, with state adjusted gross income of $1,885,392 and a refund of $2,752. It can be used as a prior year reference for carryovers, loss limitations, and basis computations in future tax filings. Forms needed: Form 1040, Schedule 1, Schedule B, Schedule D, Schedule E, Form 8995, Form 8960, Form 4562, Form 4797, IT-203, IT-196, IT-203-B.",
                    "filename": "2022  Tax return.pdf",
                    "tax_year": 2022,
                    "confidence": {
                        "extraction": 0.92,
                        "classification": 0.95
                    },
                    "content_class": "prior_year_tax_return",
                    "document_date": "2022-12-07",
                    "purpose_class": "prior_year_reference",
                    "original_filename": "2022  Tax return.pdf"
                }
            ]
            const testResponse = await fillerAgentTest.invoke({

                messages: [
                    new SystemMessage(`
You are a tax filing agent. 
Your task is to fill out tax forms using ONLY real data from the user's uploaded files.
Never use dummy or placeholder values.
Always call the ask-user-file-agent tool first to read actual document content.
Verify every calculation using the Calculator tool.
`),

                    new SystemMessage(`
Current form: form 1040 (Additional Income and Adjustments to Income)
Do not assume any values. All data must come from user's uploaded documents only.
Call the tool before filling anything.
`),

                    new SystemMessage(`
Fields to fill on fprm 1040:
${fields.map(page => `Page ${page.pageNumber}:\n${page.fields
                        .map(f => `fieldIndex ${f.index} | ${f.desc}| datatype : ${f.type} | ${Object.keys(cleanFieldRules(f.rules)).length ? `Rules: ${JSON.stringify(cleanFieldRules(f.rules))}` : ''}`)
                        .join('\n')}`)
                            .join('\n\n')
                        }`),
                    new SystemMessage(`for text provide clean text, follow rules and for checkbox provide 1 for checked and 0 for unchecked.`),
                    new SystemMessage(`this is not one shot job, you need to call tool multiple time to cover whole form and fill data.you can perform parrallel tool calling or chain tool calling as well to get maximum data from user's file. make sure you cover maximum fields that are required to be filled.`),
                    new SystemMessage(`try to get the state of the user , and make sure the answer is based on their state rules. use internet search feature to get the exact data for 2024 rules. dont use 2023 rules. also make sure to not blindly fill the form. make sure if value make sense and actually possible as per IRS rules. if not then dont fill the form.`),
                    new HumanMessage(`here are all files that i uploaded with small summary  :${organizedDoc.map(d => `File Name : ${d.filename} , Summary : ${d.summary}`).join(' ||| ')} . so try to structure your questions for tool accordingly. `),
                    new HumanMessage({
                        content: [
                            ...image.map((imgUrl) => ({ type: "image_url", image_url: { url: imgUrl } })),
                            {
                                type: "text",
                                text: `here are snapshots of all the pages, make sure to utilize them while filling the form.things to consider can be relational data across pages.reference calculations, performing correction etc.`
                            }
                        ]
                    }),
                    new HumanMessage(`now start filling form , call tools and give me array of object with field index and value only . give me complete form fields that needed to be filed . dont provide 1-2 fields. give me complete fields that need to go into the form and it will complete the form for me. from personal info to all other sections. There are ${flattenedFields.length} fields in total. provide me maximum field that require. Respond in this exact JSON format only : the format is something like : {
                        fill:[
                            {
                                "fieldIndex": 12,
                                "value": "value to fill"
                            }
                        ]
                        }
                        no need to explain anything else.
                        just start from JSON and end with JSON.
                        `)
                ]

            })

            let text = testResponse.messages
                .filter((msg) => msg.getType() === "ai")
                .map((msg) => msg.content)
                .filter((c) => c !== undefined && c !== "")
                .join("\n")
                ;
            let parsed;
            console.log("Filler Agent Raw Response:", text);
            try {
                parsed = JSON.parse(text);
            } catch (error) {
                // Strategy 4: Try removing markdown code blocks and other common prefixes
                const cleaned = text
                    .replace(/```json\s*/g, "")
                    .replace(/```\s*/g, "")
                    .replace(/^[^{]*/, "")  // Remove everything before first {
                    .replace(/[^}]*$/, "")  // Remove everything after last }
                    .trim();
                try {
                    parsed = JSON.parse(cleaned);
                } catch (e4) {
                    console.error(`[Review] ⚠️  Failed to parse JSON response for ${formName}, defaulting to complete`);
                    return {
                    }
                }
            }
            console.log("Filler Agent Test Response:", parsed);
            if (!parsed.fill || !Array.isArray(parsed.fill)) {
                throw new Error("Parsed response does not contain a valid 'fill' array.");
            }
            for (const item of parsed.fill) {
                try {
                    const fieldInfo = flattenedFields.find(f => f.index === item.fieldIndex);
                    await fillFormField(`processingIRSFile/3f88077d-8477-44e6-ae1a-60faa8eee791/${sanitizeFileName("Form 1040")}.pdf`, fieldInfo, item.value);
                } catch (error) {
                }
            }

        } catch (error) {

            console.error("Error in fillerAgentTest:", error);
            throw error;

        }
    }
)()
