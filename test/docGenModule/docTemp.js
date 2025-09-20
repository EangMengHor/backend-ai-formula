// test case for section expansion

import { addToDbDoc } from "../../src/db/services/generatedDoc/addToDbDoc.js";
import { DocumentGenerator } from "../../src/services/docGenModule/doc.js";

(
    async function () {
        try {

            const docGen = new DocumentGenerator({
                prompt: "using the  hacker profile rep[ort template, the list of apts, and all the attached vector stores and attached frameworks and information, write the most superior APT and Hacker Profile  Report ever written. List the top 100 hacker groups, deep analysys on each, use the complete templatre for each hacker group have a copyright page for Institute for Critical Infrastructure Cybersecurity,  make sure the page numbers match. have an intreoduction, then get to the profiles. Apply all frameworks for accuracty, verrification, and truthful content. use APA style citations",
                fireNForget: false,
            })
            docGen.on("sectionExpansionComplete", (data) => {
                console.log("Section expansion complete:", data);
            });
            const params = {
                pages: 2,
                completeGoal: "using the  hacker profile rep[ort template, the list of apts, and all the attached vector stores and attached frameworks and information, write the most superior APT and Hacker Profile  Report ever written. List the top 100 hacker groups, deep analysys on each, use the complete templatre for each hacker group have a copyright page for Institute for Critical Infrastructure Cybersecurity,  make sure the page numbers match. have an intreoduction, then get to the profiles. Apply all frameworks for accuracty, verrification, and truthful content. use APA style citations",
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