import { Annotation, StateGraph } from "@langchain/langgraph";
import { openaiLLm, perplexityWithHighMultiMediaContent } from "../llms.js";
import {
    deepResearch as deepResearchLLM,
    GPT4_1,
    GPT4_1_NANO,
    GPTo3_mini,
    sonar,
} from "../llmModels.js";
import {
    agenticAutomationMetadataGen,
    expandedSectionResponse,
} from "../../../Schema.js";
import {
    deepResearchAgentHumanPrompt,
    deepResearchAgentSystemPrompt,
    expandSectionAgentHumanPrompt,
    expandSectionAgentPrompt,
} from "./prompts.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { adasda } from "../../../constants.js";
import { successStoreAutomationData } from "../../../db/services/agenticAutomation/successStoreAutomationData.js";
import { getRedisData, setRedisData } from "../../../db/redis.js";
import { dbIsAdminAvailable } from "../../../db/services/auth/dbIsAdminAvailable.js";
import { restrictedAccessOfSystem } from "../chat/SYSTEM_PROMPT.js";
import { automationEmail } from "../../emails/automationEmail.js";

export async function automation(data) {
    console.log(data);
    if (
        !data ||
        !data.task ||
        !data.outputFormat ||
        !data.knowledge ||
        !data.userId
    ) {
        throw new Error("Invalid data provided for automation service", data);
    }
    let isAdmin = false;

    // state
    const StateAnnotation = Annotation.Root({
        // direct inputs
        isAdmin: Annotation,
        knowledge: Annotation,
        task: Annotation,
        outputFormat: Annotation,
        selfImprovement: Annotation,
        otherInstruction: Annotation,
        email: Annotation,
        phone: Annotation,
        // generated
        // agent 1 : expand the user's task report
        expandedFormat: Annotation,
        // agent 2 : deepResearch Query creator agent
        deepResearchQuery: Annotation,
        // agent 3 : deep research performance output
        deepResearchResultArray: Annotation,
        citations: Annotation,
        images: Annotation,
        citations: Annotation,
        // finalAgent:
        finalReport: Annotation,
        // metadata agent
        metaDataAgentOutput: Annotation,
    });

    // knowledge:data.knowledge || "no knowledge",
    // task:data.task,
    // outputFormat:data.outputFormat,
    // selfImprovement:data.selfImprovement,
    // otherInstruction:data.otherInstructions,
    // email:data.email,
    // phone:data.phone_no,

    // utils

    // get images
    async function getImages(task) {
        const imagesPromise = [1].map(async (i) => {
            try {
                const res = await perplexityWithHighMultiMediaContent({
                    userPrompt: `Do not generate a written answer.

Your task is to fetch visually rich, emotionally engaging images that are suitable as homepage banners or blog feature images.

🎯 Focus:
Use the topic "${task}" and interpret it visually and creatively — not literally. Aim for strong editorial, cinematic, or thematic visuals that a user would find engaging when browsing a modern blog or news portal.

✅ The ideal images should:
- Be high-resolution and modern
- Represent the **core theme** of the task visually (e.g., finance, technology, innovation, markets, risk, environment, etc.)
- Feel like blog thumbnails, hero covers, or editorial visuals
- Use abstract or metaphorical visual cues if appropriate
- whenever possible try to get the image of actual scene(like personal,place etc.) rather then bookish stuff
❌ Avoid:
- Low-quality screenshots
- YouTube thumbnails
- Charts, graphs, or data visualizations unless they are stylized
- Conference banners or corporate panel scenes unless directly relevant

Only return metadata about the images and their citations. End your response with the message:  
**"Citations and images are ready."**
Date: (get most latest images not old onces.)
${currDateInStr()}
`,
                    model: sonar,
                    maxRetries: 3,
                    timeout: 1000 * 60 * 60, // 1 H
                    searchContextSize: "medium",
                    returnImages: true,
                });

                return res.images;
            } catch (error) {
                console.error("Error in image generation:", error);
                throw new Error("Failed to generate images for deep research");
            }
        });

        const images = await Promise.all(imagesPromise);

        // Flatten and extract all valid image objects (if nested)
        const flatImages = images.flatMap((item) => item);

        // Deduplicate based on image_url
        const uniqueImagesMap = new Map();

        flatImages.forEach((img) => {
            const url = img?.value?.image_url || img?.image_url;
            if (url && !uniqueImagesMap.has(url)) {
                uniqueImagesMap.set(url, img);
            }
        });

        const uniqueImages = Array.from(uniqueImagesMap.values());
        console.log(uniqueImages, "✅ unique images");
        return uniqueImages;
    }

    console.log("i am generating");
    // agents
    async function expandSectionAgent(state) {
        try {
            const llm = openaiLLm(GPT4_1);
            console.log("generating expanded Sections . . . ");

            console.log(state.knowledge, "knowledge");

            let sections = [];
            let attempts = 0;
            const minSections = 3;
            let expandedSections;

            while (attempts < 5) {
                expandedSections = await llm.invoke([
                    new SystemMessage(
                        expandSectionAgentPrompt(
                            state.knowledge,
                            state.selfImprovement,
                            state.otherInstruction
                        )
                    ),
                    new HumanMessage(
                        expandSectionAgentHumanPrompt(state.task, state.outputFormat)
                        + `${attempts > 0 && `you are in your ${attempts || 2} attempt , `}`
                    ),
                ]);
                console.log(expandedSections, "is raw data.")
                sections = expandedSections.content.split("||").map((section) => section.trim());
                if (!Array.isArray(sections)) {
                    sections = [sections];
                }
                console.log(sections, "is section")
                if (sections.length >= minSections) {
                    break;
                }
                console.warn(
                    `expandSectionAgent: Only ${sections.length} sections generated, retrying... (attempt ${attempts + 1})`
                );
                attempts++;
            }

            if (sections.length < minSections) {
                throw new Error(
                    `Failed to generate at least ${minSections} sections after ${attempts} attempts`
                );
            }

            console.log(sections);
            return {
                expandedFormat: sections,
            };
        } catch (error) {
            console.error("Error in expandSectionAgent:", error);
            throw new Error("Failed to expand sections in automation");
        }
    }

    async function deepResearch(state) {
        try {
            // generate proper query for deep research
            const llm = openaiLLm(GPT4_1);
            console.log("generating deep research query . . . ");

            const allExpandedSections = state.expandedFormat;
            console.log(allExpandedSections, "all expanded sections");

            const deepResearchQueryPromise = allExpandedSections.map(
                async (section) => {
                    console.log("section", section);
                    const query = await llm.invoke([
                        new SystemMessage(
                            deepResearchAgentSystemPrompt(allExpandedSections, state.task)
                        ),
                        new HumanMessage(deepResearchAgentHumanPrompt(section)),
                    ]);
                    return query.content;
                }
            );
            const allDeepResearchQuery = await Promise.all(deepResearchQueryPromise);
            console.log(allDeepResearchQuery, "all deep research queries");
            // 2 requests for images
            const images = await getImages(state.task);
            // perplexity deep research
            const perplexityDeepResearchPromise = allDeepResearchQuery.map(
                async (query) => {
                    try {
                        const res = await perplexityWithHighMultiMediaContent({
                            userPrompt: query + "very quick and small",
                            //   model: deepResearchLLM,
                            model: sonar,
                            maxRetries: 3,
                            timeout: 1000 * 60 * 60, // 1 H
                            searchContextSize: "medium",
                            returnImages: true,
                        });
                        return {
                            search_results: res.search_results,
                            response: res.choices[0].message.content,
                        };
                    } catch (error) {
                        console.error("Error in perplexity deep research:", error);
                        throw new Error("Failed to perform deep research in automation");
                    }
                }
            );

            const allDeepResearchResults = await Promise.all(
                perplexityDeepResearchPromise
            );
            // const allDeepResearchResults = adasda
            console.log(allDeepResearchResults, "all deep research results");
            const allCitations = allDeepResearchResults.flatMap(
                (result) => result.search_results
            );

            // Deduplicate by URL (primary) or title (fallback)
            const uniqueCitationsMap = new Map();

            allCitations.forEach((citation) => {
                const key = citation.url || citation.title;
                if (key && !uniqueCitationsMap.has(key)) {
                    uniqueCitationsMap.set(key, citation);
                }
            });

            const uniqueCitations = Array.from(uniqueCitationsMap.values());

            // response
            const allResponses = allDeepResearchResults.map(
                (result) => result.response
            );

            console.log(uniqueCitations, "✅ deduplicated citations", allResponses);
            // Optionally, return or store in state

            // final output
            const finalOutputs = [];
            let previousOutput = ""; // Holds prior agent's result

            for (let i = 0; i < allDeepResearchResults.length; i++) {
                // for (let i = 0; i < 2; i++) {
                const result = allDeepResearchResults[i];
                const section = allExpandedSections[i];

                const systemPrompt = `
You are a final report generator agent. You will be given one section of a comprehensive report. Your job is to write this section in a consistent tone and structure with the rest of the report.

Maintain:
- Analytical and professional tone
- Formal markdown formatting (## for headings, bullet points, etc.)
- No repetitive introductions or conclusions
- Seamless continuity from the previous section if provided

Section: ${section}
Deep Research Result: ${result.response}
Prior Agent Output: ${previousOutput} (continue smoothly from here if it's not empty)
Knowledge Base: ${state.knowledge}
-all this framework and formula must be rooted and embedded properly and should not tell how to apply it rather directly apply them and make th response.
citations : ${JSON.stringify(uniqueCitations)}
Frameworks and formulas available: ${state.task}
Use them if relevant. Output should not feel disconnected or standalone — this is a collective report.
`;
                if (i == section.length - 1) {
                    console.log(
                        "this is last section so make sure to wrap up the report nicely"
                    );
                } else if (i == 0) {
                    console.log(
                        "this is first section so make sure to provide a strong introduction to the topic"
                    );
                } else {
                    console.log(
                        "this is neither first nor last section so dont try to add any into or summary or outro step just focus on the section"
                    );
                }
                console.log("admin in automatio :", state.isAdmin);
                const messages = [
                    new SystemMessage(systemPrompt),
                    new HumanMessage(`
                        ${!state.isAdmin && restrictedAccessOfSystem}
You're writing part ${i + 1} of a multi-section report. Here's what to do:
${i === 0
                            ? `
- Begin with a strong executive introduction to the topic.
- Then proceed with the current section.
`
                            : i === section.length - 1
                                ? `
- This is the final section. Conclude this section and then wrap up the entire report with a summary and final remarks.
dont add moving forward or anything.
`
                                : `
- This is a middle section. Do not add any intro or summary.

so next section after this is ${i + 2} and that section  is ${allExpandedSections[i + 1] ? allExpandedSections[i + 1] : "not available"}. so after your content ends add some connecting lines like 
"moving to next section {...} let's see {...}"
or some more better template like this which shows connection between sections.
`
                        }

Avoid repeating prior content. Use clean markdown with clear headings.

Section: ${section}

this section is direction to reach to ${state?.task || "user task"}
Continue seamlessly if prior content is available.

Date: (get most latest data not old onces.)
${currDateInStr()}
`),
                ];
                console.log("messages", messages);
                const res = await llm.invoke(messages);
                const content = res.content;

                finalOutputs.push(content);
                previousOutput = content; // Set for the next loop
            }

            const finalReport = finalOutputs.join("\n\n---\n\n");
            console.log(finalReport);

            // meta data generations agents
            const metaDataAgentStructuredResponse = llm.withStructuredOutput(
                agenticAutomationMetadataGen
            );

            const metaDataAgentOutput = await metaDataAgentStructuredResponse.invoke([
                new SystemMessage(`
                    you will be given large paragraph you have to give that a good title for blog post and estimate the reading time in minutes.
                    `),
                new HumanMessage(`
                        Content to analyze : ${finalReport}
                        Task that end user selected so create metadata in this context: ${state.task}
                        Output format: ${state.outputFormat} (output format just for context.)

                        Date: (get most latest images not old onces.)
${currDateInStr()}

                        `),
            ]);
            console.log(metaDataAgentOutput, "meta data agent output");
            return {
                deepResearchQuery: allDeepResearchQuery,
                deepResearchResultArray: allDeepResearchResults,
                citations: uniqueCitations,
                images: images,
                finalReport: finalReport,
                metaDataAgentOutput: metaDataAgentOutput,
            };
        } catch (error) {
            console.log("error");
            throw new Error("Failed to perform deep research in automation" + error);
        }
    }

    async function storeAndshareEmailToUser(state) {
        try {
            // console.log(state)

            const resData = {
                automationId: data.id,
                jobId: data.jobId || 1,
                finalReport: state.finalReport,
                citations: state.citations,
                images: state.images,
                timeToReadInMin:
                    state.metaDataAgentOutput.estimatedTimeToReadInMin || 8,
                title: state.metaDataAgentOutput.title,
                hook: state.metaDataAgentOutput.hook || "",
            };
            console.log("resData", resData);
            const successEntry = await successStoreAutomationData(resData);

            console.log("successEntry", successEntry);
            if (isAdmin) {
                await automationEmail({
                    link: `https://ai.jamesscott.tech/automationJobs/${successEntry.job.data.id}`,
                    timeToRead: state.metaDataAgentOutput.estimatedTimeToReadInMin,
                    title: state.metaDataAgentOutput.title,
                    content: state.finalReport,
                    email: `js@embassyrowproject.org,comms@embassyrowproject.org,nikunjsheth402@gmail.com`,
                })
            }
            return {
                jobId: successEntry.job.id,
                automationId: data.id,
                finalReport: successEntry.job.finalReport,
                citations: successEntry.job.citations,
                images: successEntry.job.images,
                timeToReadInMin: successEntry.job.timeToReadInMin,
                title: successEntry.job.title,
                metaData: {
                    estimatedTimeToReadInMin:
                        state.metaDataAgentOutput.estimatedTimeToReadInMin,
                    title: state.metaDataAgentOutput.title,
                },
                email: data.email,
                phone: data.phone,
            };
        } catch (error) {
            console.log("error" + error);
            throw new Error(error);
        }
    }

    // check if user is admin
    const userId = data.userId;
    try {
        const cache = await getRedisData(`user:${userId}`);
        if (!cache) {
            console.log("cache miss !!!!!!!!!!!!!!!");
            const dbIsAdmin = await dbIsAdminAvailable(userId);
            isAdmin = dbIsAdmin; // Attach isAdmin to user object
            await setRedisData({
                key: `user:${userId}`,
                value: JSON.stringify({ isAdmin: dbIsAdmin }),
                expiryInSeconds: 60 * 60 * 24,
            }); // Cache for 24 hours
        } else {
            console.log("cache hit !!!!!!!!!!!!!!!");
            isAdmin = JSON.parse(cache).isAdmin; // Attach isAdmin to user object from cache
        }
    } catch (error) {
        console.error("Error checking admin status:", error);
    }

    const automationGraph = new StateGraph(StateAnnotation)
        .addNode("expandSections", expandSectionAgent)
        .addNode("parrellalDeepResearch", deepResearch)
        .addNode("storeAutomation", storeAndshareEmailToUser)
        .addEdge("__start__", "expandSections")
        .addEdge("expandSections", "parrellalDeepResearch")
        .addEdge("parrellalDeepResearch", "storeAutomation")
        .addEdge("storeAutomation", "__end__")
        .compile();
    const auto = await automationGraph.invoke({
        isAdmin: isAdmin ? isAdmin : false,
        knowledge: data.knowledge || "no knowledge",
        task: data.task,
        outputFormat: data.outputFormat,
        selfImprovement: data.selfImprovement,
        otherInstruction: data.otherInstructions,
        email: data.email,
        phone: data.phone_no,
    });
}
