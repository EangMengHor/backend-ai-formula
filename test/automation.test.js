// import { addToDbDoc } from "../src/db/services/generatedDoc/addToDbDoc.js";
// import { getDbDoc } from "../src/db/services/generatedDoc/getDbDoc.js";

import { uploadEachVisualization } from "../src/db/services/bucket/uploadEachVisualization.js";

// // console.log(await addToDbDoc([
// //     {
// //         title: "AI in Healthcare",
// //     },
// //     {
// //         title: "Introduction",
// //     }
// // ]))

// console.log(await getDbDoc(1))


console.log(await uploadEachVisualization('files/visual/visual_ae61281d-3b0a-4a0b-b2de-a9586f94ad64.png', 'visualizations/visual_ae61281d-3b0a-4a0b-b2de-a9586f94ad64.png'));