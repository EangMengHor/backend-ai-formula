import fs from "fs";
import path from "path";
import { DocumentGenerator } from "../../src/services/docGenModule/doc.js";

// Path to JSON file where URLs will be stored
const outputFile = path.join(process.cwd(), "docGen.json");

(async () => {
    console.log("🚀 Starting DocumentGenerator test...\n");

    const docGen = new DocumentGenerator({
        prompt: `now using the  hacker profile report template, the list of apts, and all the attached vector stores and attached frameworks and information, write the most superior APT and Hacker Profile  Report ever written. List the top 40 hacker groups, deep analysis on each, use the complete template for each hacker group have a copyright page for Institute for Critical Infrastructure Cybersecurity, have a table of contents and make sure the page numbers match. have an introduction, then get to the profiles. Apply all frameworks for accuracy, verification, and truthful content. use APA style citations`,
        fireNForget: false, // so you can await .generate()
    });

    // Attach only the events you want
    docGen.on("sectionExpansionStart", (e) => console.log(`[Event] sectionExpansionStart:`, e));
    docGen.on("sectionBatchGenerated", (e) => console.log(`[Event] sectionBatchGenerated:`, e));
    docGen.on("sectionExpansionComplete", (e) => console.log(`[Event] sectionExpansionComplete:`, e));

    try {
        const result = await docGen.generate({
            pages: 75,
            coverPage: {
                isCreativeCoverPage: true,
                title: `The Ultimate Hacker and APT Group Compendium`,
                themeColorCode: "black",
            },
            completeGoal: `now using the  hacker profile report template, the list of apts, and all the attached vector stores and attached frameworks and information, write the most superior APT and Hacker Profile  Report ever written. List the top 40 hacker groups, deep analysis on each, use the complete template for each hacker group have a copyright page for Institute for Critical Infrastructure Cybersecurity, have a table of contents and make sure the page numbers match. have an introduction, then get to the profiles. Apply all frameworks for accuracy, verification, and truthful content. use APA style citations`,
        });

        console.log("\n✅ Document generation complete!");
        console.log("Result:", result);

        // Save result to JSON
        await fs.promises.writeFile(outputFile, JSON.stringify(result, null, 2));
        console.log(`📁 Saved output to ${outputFile}`);
        // wait
        await new Promise((resolve) => setTimeout(resolve, 1000 * 12000));
    } catch (err) {
        console.error("❌ Error generating document:", err);
    }
})();
