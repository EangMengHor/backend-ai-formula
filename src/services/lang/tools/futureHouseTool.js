// import { tool } from "@langchain/core/tools"
// import { futureHouseToolSchema } from "../../../config/Schema.js"
// import { futureHouseService } from "../../futureHouseService.js";

// export const futureHouseTool = (socket) => {
//     return tool(
//         async function ({ question, model }) {
//             socket.emitLoadingStatus(
//                 `Waking Future House For ${question} With Model ${model}`
//             );
//             // 5 second delay
//             try {
//                 const data = await futureHouseService(question, model);
//                 console.log("Future House Data:", data);
//                 return data;
//             } catch (error) {
//                 console.error("Error in futureHouseTool:", error);
//                 throw new Error("Internal server error: " + error.message);
//             }

//         },
//         {
//             name: "future_house_ai_tool",
//             descriptions: `
//             dont directly call this tool. before calling this tool you have to properly tell user that 

//             "ok i am using future house ..."

//             then call tool
//             then response
//             When evaluating a user’s request, the AI agent should analyze the goal and choose the appropriate FutureHouse model: use Crow for quick, high‐level literature queries with concise summaries and citations; Falcon for in‐depth, structured reviews across large corpora; Owl for checking prior art or validating whether a specific experiment or synthesis already exists; and Phoenix for detailed chemistry protocol planning and reagent recommendations. If the use case involves programmatic, high‐throughput, or chained multi‐agent workflows, the agent should access FutureHouse via its API to orchestrate calls and handle metadata automatically.
// FutureHouse Agents and Their Primary Use Cases

// Crow

// Purpose: General‐purpose literature search and concise Q&A.

// When to Use:

// User needs a quick, high‐level answer to “What does the literature say about X?”

// Task requires a short summary with in‐text citations to primary sources.

// Falcon

// Purpose: Deep, structured literature reviews across large corpora and specialized databases.

// When to Use:

// User requests a comprehensive survey (e.g., “Survey all recent clinical trials on drug Y”).

// Task involves synthesizing methods, results, and discussion from dozens or hundreds of papers.

// Owl (formerly HasAnyone)

// Purpose: Precedent‐checking and “has this been done before?” queries.

// When to Use:

// User wants to verify novelty or find prior art (e.g., “Has anyone synthesized compound Z using method A?”).

// Task requires detecting methodological overlap or patent/literature precedents.

// Phoenix (experimental)

// Purpose: Chemistry experiment planning and protocol design (built on ChemCrow).

// When to Use:

// User asks for detailed bench protocols (e.g., “Plan a green‐chemistry synthesis route for molecule Q”).

// Task involves reagent selection, step‐by‐step procedures, and safety considerations.
// `,
//             schema: futureHouseToolSchema
//         }
//     )
// }