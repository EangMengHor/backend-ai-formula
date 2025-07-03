import axios from "axios";
import { appendToOSINTDump } from "../src/db/services/osint/appendToOSINTDump.js";
import { OSINT } from "../src/services/osintModule/OSINT.js";
import envVariables from "../src/envConfig.js";

const osint = new OSINT({
    sessonId: "c1d2153b-c639-481c-b7f6-cd67559f3fbe",
    prompt: "parshv sheth is a software engineer"
})

await osint.init();


console.log("[osint] namespace : ", osint.osintNamespaces)

console.log("[osint] pdl : ", await osint.searchPerson("parshv sheth"));

console.log("[osint] dehashed : ", await osint.dehashedAndStore("parshv sheth", 1));


console.log("[osint] snov : ", osint);
const query = "parshv sheth";
const page = 1; // Set the page number as needed

const apiKey = envVariables.DEHASHED_API_KEY;

if (!apiKey) {
    console.warn("Dehashed API key not configured.");
}

const response = await axios.post(
    'https://api.dehashed.com/v2/search',
    {
        query: query,
        page: page || 1,
        size: 1000,
        regex: false,
        wildcard: false,
        de_dupe: false
    },
    {
        headers: {
            'Dehashed-Api-Key': apiKey,
            'Content-Type': 'application/json'
        }
    }
);

console.log("Dehashed v2 response:", response.data);

const dbData = await appendToOSINTDump("dehashed", response.data);

console.log("[osint] dehashed dbData : ", dbData);


// wait 



await new Promise(resolve => setTimeout(resolve, 100000));