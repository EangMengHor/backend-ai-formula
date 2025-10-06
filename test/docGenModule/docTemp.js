// test case for section expansion

import { addToDbDoc } from "../../src/db/services/generatedDoc/addToDbDoc.js";
import { DocumentGenerator } from "../../src/services/docGenModule/doc.js";

(
    async function () {
        try {
            const go = `give me table with 14 columsna and 10 rows , of all the APT hackers that you know and create complete database`
            const docGen = new DocumentGenerator({
                prompt: go,
                fireNForget: false,
                isDebug: false
            })
            docGen.on("sectionExpansionComplete", (data) => {
                console.log("Section expansion complete:", data);
            });
            const params = {
                pages: 2,
                completeGoal: go,
            }
            const date = new Date()
            const document = await docGen.generateSections(params)
            const endDate = new Date()
            console.log("section generation completed in:", (endDate.getTime() - date.getTime()) / 1000, "seconds");
            const dbEntry = await addToDbDoc(document, "section generated")
            console.log("stored initial doc in db with id:", dbEntry);
            const doc = await docGen.generate({
                ...params,
                dbEntry: dbEntry,
                coverPage: {
                    isCreativeCoverPage: true,
                    title: "APT and Hacker Profile Report",
                    themeColorCode: "purple and black, hacker theme"
                }
            })

            console.log("Final document:", doc, "time:", (new Date().getTime() - date.getTime()) / 1000, "seconds");
            // wait 
            await new Promise((resolve) => setTimeout(resolve, 1000 * 121212));
        } catch (error) {


            console.error("Error in document generation test:", error);

        }
    }
)()