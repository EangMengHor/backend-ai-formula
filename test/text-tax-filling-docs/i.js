

// Example usage
// (async function () {
//     try {
//         const pdfPath = "processingIRSFile/3f88077d-8477-44e6-ae1a-60faa8eee791/form-1040.pdf";

//         const allScreenshots = await pdfToBase64Screenshots(pdfPath);

//         console.log(`\n📊 Results:`);
//         console.log(`Total screenshots: ${allScreenshots.length}`);
//         console.log(`First screenshot size: ${(allScreenshots[0].length / 1024).toFixed(2)} KB (base64)`);

//         // Example: Save first page to file for verification
//         if (allScreenshots.length > 0) {
//             fs.writeFileSync(
//                 "test-page-1.png",
//                 Buffer.from(allScreenshots[0], "base64")
//             );
//             console.log(`✓ Saved first page to test-page-1.png for verification`);
//         }

//         const llm = grokLLm(GROK_4)

//         const summary = await llm.invoke([
//             new HumanMessage({
//                 content: [
//                     {
//                         type: "image_url",
//                         image_url: {
//                             url: `data:image/png;base64,${allScreenshots[0]}`
//                         }
//                     },
//                     {
//                         type: "text",
//                         text: "summarize this"
//                     }
//                 ]
//             })
//         ])
//         console.log("Summary response from LLM:", summary);
//     } catch (error) {
//         console.error("Error in taxFilling service:", error);
//     }
// })();