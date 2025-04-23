import { fetchUrlsMetadata } from "../../getMetadataOfUrl.js";
import { chatSchema } from "../../Schema.js";
import { chat } from "../lang/chat/main.js";
import { GPT4o_mini } from "../lang/llmModels.js";
import { openaiLLm } from "../lang/llms.js";

class SocketEmitter {
    constructor(socket) {
        this.socket = socket;
    }

    emitDefineGoal() {
        this.socket.emit('event', { type: "defineGoal" });
    }

    emitContent(content) {
        this.socket.emit('event', { content });
    }

    // emitEstimation(estimatedSteps, estimatedTime) {
    //     this.socket.emit('event', { estimatedSteps, estimatedTime });
    // }

    emitThinking() {
        this.socket.emit('event', { type: "thinking" });
    }

    emitThinkingContent(content) {
        this.socket.emit('event', { content });
    }

    emitStepAgent() {
        this.socket.emit('event', { type: "stepAgent" });
    }

    emitStepAgentGoal() {
        this.socket.emit('event', { type: "stepAgentGoal" });
    }

    emitStepAgentGoalContent(content) {
        this.socket.emit('event', { type: "stepAgentGoal", content });
    }


    emitKnowledge() {
        this.socket.emit('event', { type: "knowledge" });
    }

    emitKnowledgeItems(items) {
        this.socket.emit('event', { items });
    }

    emitSearch() {
        this.socket.emit('event', { type: "search" });
    }

    emitFileData() {
        this.socket.emit('event', { type: "fileData" })
    }

    async emitSearchUrls(urls) {
        console.log("urls", urls)
        const metadata = await fetchUrlsMetadata(urls);
        console.log("metadata", metadata)
        this.socket.emit('event', {
            type: "searchUrls",
            urls: metadata
        });
    }
    emitFinalResponse(content) {
        this.socket.emit('event', { type: "finalResponse", content });
    }
    emitFinish() {
        this.socket.emit('event', { type: "finish" });
    }

    // swarm()
    emitSwarmMap(obj) {
        this.socket.emit('event', { type: "swarmMap", swarmMap: obj })
    }

    emitSwarmId(id) {
        this.socket.emit('event', { type: "swarmId", swarmId: id })
    }

    emit(key,value){
        this.socket.emit(key, value)
    }

    // acknowledge


}


export default async function handleSocketSerivce(socket) {
    socket.on('connect', () => {
        console.log('Client connected:', socket.id);
        socket.emit('event', {
            type: "swarmId", swarmId:
                3375
        })
    });

    // Create an instance of the SocketEmitter
    const socketEmitter = new SocketEmitter(socket);

    // Helper function to add delay
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms == 75 ? ms : 1000));

    // Handle incoming messages from the client
    socket.on('test', async function ({ prompt, sessionId, model }) {
        console.log('Received message:', prompt, sessionId);

        try {
            // const thinkingChunks = `# Dummy Markdown Document\n## Introduction\nThis is a dummy markdown document used for testing purposes. It includes various markdown elements such as headings, lists, tables, code blocks, and images.\n---\n## Table of Contents\n1. [Introduction](#introduction)\n2. [Text Formatting](#text-formatting)\n3. [Lists](#lists)\n4. [Code Blocks](#code-blocks)\n5. [Tables](#tables)\n6. [Images](#images)\n7. [Blockquotes](#blockquotes)\n8. [Links](#links)\n9. [Conclusion](#conclusion)\n---\n## Text Formatting\n**Bold Text**\n*Italic Text*\n~~Strikethrough~~\nInline Code\n> Blockquote Example\n---\n## Lists\n### Unordered List\n- Item 1\n- Item 2\n  - Sub-item 1\n  - Sub-item 2\n- Item 3\n### Ordered List\n1. First item\n2. Second item\n3. Third item\n---\n## Code Blocks\n### JavaScript Example\njavascript\nfunction greet(name) {\n    return Hello,!;\n}\nconsole.log(greet(\"World\"));\n\n### Python Example\npython\ndef greet(name):\n    return f\"Hello, {name}!\"\nprint(greet(\"World\"))\n\n---\n## Tables\n| Name  | Age | Occupation  |\n|--------|----|------------|\n| Alice  | 25 | Engineer   |\n| Bob    | 30 | Designer   |\n| Charlie| 22 | Developer  |\n---\n## Images\n![Dummy Image](https://via.placeholder.com/150)\n---\n## Blockquotes\n> \"This is a sample blockquote to test markdown formatting.\"\n---\n## Links\n[OpenAI](https://openai.com)\n---\n## Conclusion\nThis concludes the dummy markdown document. It serves as a template for testing and validation of markdown rendering.`
            //     .split(" ");
            // console.log(thinkingChunks)
            // for (const chunk of thinkingChunks) {
            //     socketEmitter.emitFinalResponse(chunk + " ");
            // }

            const llm = openaiLLm(GPT4o_mini)
            const data = await llm.stream([

                {
                    role: "human",
                    content: "give me detailed report on indian culture  with proper formatting"
                }
            ])
            console.log(data, "is here")
            for await (const chunk of data) {
                socketEmitter.emitFinalResponse(chunk.content);
            }


            // // Start by defining the goal
            // socketEmitter.emitDefineGoal();
            // await delay(500); // Add delay
            // socketEmitter.emitContent("Gather information about LVDI formulas and their applications in advanced science");
            // await delay(500); // Add delay

            // // Emit estimation of steps and time
            // socketEmitter.emitEstimation(14, 1.4);
            // await delay(500); // Add delay

            // // Emit thinking states
            // socketEmitter.emitThinking();
            // await delay(500); // Add delay
            // const thinkingChunks = "Ok, let me start by gathering some initial information about LVDI formulas.Ok, let me start by gathering some initial information about LVDI formulas.Ok, let me start by gathering some initial information about LVDI formulas.Ok, let me start by gathering some initial information about LVDI formulas.Ok, let me start by gathering some initial information about LVDI formulas.Ok, let me start by gathering some initial information about LVDI formulas.".split(" ");
            // console.log(thinkingChunks)
            // for (const chunk of thinkingChunks) {
            //     socketEmitter.emitThinkingContent(chunk + " ");
            //     await delay(75); // Add delay
            // }

            // // When starting a step agent
            // socketEmitter.emitStepAgent();
            // await delay(500); // Add delay
            // socketEmitter.emitStepAgentGoal();
            // await delay(500); // Add delay
            // socketEmitter.emitStepAgentGoalContent("Use LVDI to gather some information about advanced scientific formulas and their applications in research");
            // await delay(500); // Add delay

            // // Emitting knowledge items
            // socketEmitter.emitKnowledge();
            // await delay(500); // Add delay
            // socketEmitter.emitKnowledgeItems([
            //     {
            //         name: "LVDI",
            //         text: "gathered formula for LVDI to analyze complex systems with multiple variables and non-linear relationships."
            //     }
            // ]);
            // await delay(500); // Add delay
            // socketEmitter.emitKnowledgeItems([
            //     {
            //         name: "LVDI1",
            //         text: "gathered formula for LVDI to analyze complex systems with multiple variables and non-linear relationships."
            //     }
            // ]);
            // await delay(500); // Add delay

            // // Emitting search results
            // socketEmitter.emitSearch();
            // await delay(500); // Add delay
            // socketEmitter.emitSearchUrls([
            //     "google.com/blog/ai-agents",
            //     "research.science/lvdi-applications",
            //     "academic.papers/quantum-computing-lvdi"
            // ]);
            // await delay(500); // Add delay

            // // Emitting re-evaluation
            // socketEmitter.emitReEvaluating();
            // await delay(500); // Add delay
            // socketEmitter.emitReEvaluatingContent("Ok first I have to use LVDI to get more specific information.");
            // await delay(500); // Add delay

            // // Finally, when the process is complete
            // socketEmitter.emitFinish();


        } catch (error) {
            console.error("Error in AI processing:", error);
            socket.emit('error', { message: "An error occurred during processing" });
        }
    });


    socket.on('chat', async function ({ prompt, sessionId, mode, isSwarm, swarmIds, isAutoSwarm }) {

        const validate = chatSchema.parse({ prompt, sessionId })
        if (validate.error) {
            socket.emit('error', { message: validate.error.details[0].message });
            return;
        }
        console.log("prompt", prompt, sessionId, mode, isSwarm, swarmIds, isAutoSwarm);
        const data = await chat(prompt, sessionId, mode, isSwarm, swarmIds, isAutoSwarm, socketEmitter)
        // const data = await getChatData(sessionId)
        // console.log(data,"is here")
        // shrink if tokens are too large
        // const newChat = trimMessages()
    })
} 