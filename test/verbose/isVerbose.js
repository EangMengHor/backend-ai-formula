import { isVerboseSection, verboseSection } from "../../src/config/Schema.js";
import { GPT4_1 } from "../../src/services/lang/llmModels.js";
import { openaiLLm } from "../../src/services/lang/llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export default async function verbosityFinder({ prompt }) {
    try {
        const chatMemory = ">"
        const llm = openaiLLm(GPT4_1)
        const verboseDecisionFinderWithStructuredResponse = llm.withStructuredOutput(isVerboseSection)
        const verboseSectionFinder = llm.withStructuredOutput(verboseSection)
        // find verbosity
        const verboseDecisionFinder = await verboseDecisionFinderWithStructuredResponse.invoke([
            new SystemMessage(`You will be given the chat memory and the user’s prompt.  
Your task is to determine if the user requires a large, verbose response.  

- If the user’s request is general, casual, or does not explicitly/implicitly ask for extended detail, return false.  
- If the user directly or indirectly specifies the need for detailed, extended, or verbose output, return true.  

Always return the result :  
 true | false 

 if you think that the response can't be given under 1000 tokens then return true so verbosity can be marked
`),
            new HumanMessage(`Chat Memory : ${chatMemory}`),
            new HumanMessage(`User Prompt : ${prompt}`),
        ]);
        console.log("user Require Verbose output , ", verboseDecisionFinder.verbosityRequirement ? "Yes" : "No")



        if (verboseDecisionFinder.verbosityRequirement) {
            const verboseResponse = await verboseSectionFinder.invoke([
                new SystemMessage(`you will be given the chat memory and user prompt and need to understand the user's intent and expand and create the complete blueprint of the response. so other agent can follow the  blueprint to get the complete and verbose response. you can assume that every item or section will be of 1200 tokens (less if section is last section) so based on that generate group of sections.`),
                new SystemMessage(`make sure that this is not just expanding any question to generic blueprint like - intro - description - appendix - conclusion etc. you need to provide a intelligent blueprint that is tailored to the user's specific request.`),
                new SystemMessage(`some examples can be like
                    1. give me complete report on sales data. 
                    - your answer can be complete section by section blueprint of the report

                    2. give me 400 topics on why AI can't be morally aware
                    - your answer should glue each section and instruct the other agent to go chunk by chunk
                    - ["process 1-50 sections","process 51-100 sections", ... ,"process 350-400 sections"]

                    that means that based on the intent you dont just have to generate generic normal sections your answer must be tailored and glued so when multiple agent work on your instruction then the overall response doesn't look like unaware of the context of previous response and overall rhythm of the response
                    `),
                new HumanMessage(`Chat Memory : ${chatMemory}`),
                new HumanMessage(`User Prompt : ${prompt}`),
            ]);
            console.log(verboseResponse.verboseSection)
        }
    } catch (error) {
        console.error("Error in verbosityFinder:", error);
        throw new Error("Verbosity detection failed: " + (error.message || "Unknown error"));
    }
}

// Test cases with diverse complexity and verbosity requirements
const testCases = [
    // Explicit verbosity requests
    "give me 500 prompts for AI",
    "bitcoin price today",
    "provide a comprehensive analysis of quantum computing with detailed explanations",
    "create an exhaustive report on climate change impacts",
    "I need a thorough breakdown of machine learning algorithms with examples",

    // Implicit verbosity (complex topics)
    "explain the entire blockchain ecosystem",
    "walk me through the complete process of drug discovery from research to market",
    "analyze the geopolitical implications of the Russia-Ukraine war",
    "describe the evolution of programming languages from assembly to modern frameworks",

    // Simple/concise requests
    "what is AI?",
    "how to install node.js",
    "define photosynthesis",

    // Ambiguous requests
    "tell me about space",
    "explain markets",
    "how does the internet work",
    "what is consciousness",

    // List/enumeration requests
    "list 10 programming languages",
    "give me 100 business ideas",
    "name all planets in the solar system",
    "provide 50 cooking recipes",

    // Tutorial/step-by-step requests
    "how to build a web application from scratch",
    "guide me through setting up a data science environment",
    "teach me advanced Python programming",
    "show me how to create a startup",

    // Research/analytical requests
    "compare different database technologies",
    "analyze the pros and cons of renewable energy",
    "research the impact of social media on mental health",
    "evaluate different investment strategies",

    // Creative/open-ended requests
    "write a story about time travel",
    "design a futuristic city",
    "create a marketing campaign for electric vehicles",
    "brainstorm innovative solutions for food waste"
];

console.log("Testing verbosity finder with diverse prompts...\n");

for (let i = 0; i < testCases.length; i++) {
    const prompt = testCases[i];
    console.log(`\n=== Test ${i + 1}: "${prompt}" ===`);

    try {
        await verbosityFinder({
            prompt: prompt
        });
    } catch (error) {
        console.error(`Error in test ${i + 1}:`, error.message);
    }

    // Add a small delay between tests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
}