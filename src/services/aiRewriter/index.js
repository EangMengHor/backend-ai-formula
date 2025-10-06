// import { serviceShortCircuit } from "../short-circuit.js"
// import { chunkLatex } from "./splitContent.js"

// (
//     async function () {
//         try {
//             const content = serviceShortCircuit.docGen.dummySection
//             console.log("before chunking length:", content.length)
//             const d = chunkLatex(content, {
//                 targetTokens: 300,           // soft limit
//                 softOverflowPct: 0.05,        // allow +5%
//                 softOverflowTokensMin: 50,   // or +50 tokens
//             });
//             console.log("after chunking:", d, " total chunks:", d.length)
//         }
//         catch (error) {
//             console.error("❌ Error in parallel image generation:", error);
//         }
//     }
// )()