import { splitWideTablesInLatex } from "../../src/services/docGenModule/splitTableInTwo.js";
import { serviceShortCircuit } from "../../src/services/short-circuit.js";

(
    async function () {
        try {
            console.log("before : ", serviceShortCircuit.docGen.dummySection)

            const split = splitWideTablesInLatex(serviceShortCircuit.docGen.dummySection, {
                maxCols: 5,
                captionSuffixA: " (Part 1)",
                captionSuffixB: " (Part 2)",
                forceQCols: true,
                convertTblrToLongtblr: true,
                longtableMinFrac: 0.06,
                debug: false
            })

            console.log("after : ", split)

            await new Promise((resolve) => setTimeout(resolve, 1000 * 121212));

        } catch (error) {
            console.error("❌ Error in parallel image generation:", error);
        }
    }
)()