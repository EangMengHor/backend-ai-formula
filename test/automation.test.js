import { addToDbDoc } from "../src/db/services/generatedDoc/addToDbDoc.js";
import { getDbDoc } from "../src/db/services/generatedDoc/getDbDoc.js";

// console.log(await addToDbDoc([
//     {
//         title: "AI in Healthcare",
//     },
//     {
//         title: "Introduction",
//     }
// ]))

console.log(await getDbDoc(1))