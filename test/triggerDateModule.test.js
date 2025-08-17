// import { storeTriggerOutput } from "../src/db/services/trigger/storeTriggerOutput.js"

import { deleteTriggerService } from "../src/db/services/trigger/deleteTriggerService.js";
import { getAllJobs } from "../src/db/services/trigger/getAllJob.js";
import { getDashboardRecommendataion } from "../src/db/services/trigger/getDashboardRecommendation.js";
import { getUserTrigger } from "../src/db/services/trigger/getUserTrigger.js";
import { perplexityWithHighMultiMediaContent } from "../src/services/lang/llms.js";

// (
//     async function () {
//         console.log(await storeTriggerOutput(
//             {
//                 output: "test output",
//                 title: "test title",
//                 citations: ["citation1", "citation2"],
//                 images: ["image1.png", "image2.png"],
//                 triggerId: 33,
//                 triggerLogId: 1
//             }
//         ))
//     }
// )()


(
    async function () {
        const data = await deleteTriggerService(34)
        console.log(data);
    }
)()