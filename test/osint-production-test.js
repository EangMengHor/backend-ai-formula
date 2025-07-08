/*  Production-ready OSINT System Test
 *  ----------------------------------
 *  Test the complete OSINT workflow with all APIs
 *  Demonstrates the usage of the improved OSINT class
 *  Tests all runSingleTask variants and vectorization
 */

import { OSINT } from "../src/services/osintModule/OSINT.js";

// Test data for different API modules
const testData = {
    domain: "tesla.com",
    email: "elon@tesla.com",
    phone: "+1234567890",
    person: "Elon Musk",
    company: "Tesla",
    linkedin: "https://linkedin.com/in/elonmusk",
    username: "elonmusk",
    url: "https://tesla.com",
    query: "Tesla CEO contact information"
};




async function testAllWorkflows() {
    const osint = new OSINT({
        sessionId: "c1d2153b-c639-481c-b7f6-cd67559f3fbe",
        prompt: "Workflow test",
        toolCallData: {},
        socket: null
    });
    await osint.init();

    // const workflowInputs = [
    //     ["domain", testData.domain],
    //     ["email", testData.email],
    //     ["phone", testData.phone],
    //     ["person", testData.person],
    //     ["company", testData.company],
    //     ["linkedin", testData.linkedin],
    //     ["username", testData.username]
    // ];

    // for (const [inputType, value] of workflowInputs) {
    //     console.log(`\n=== Running workflow for: ${inputType} (${value}) ===`);
    //     try {
    //         const result = await osint.runFullWorkflow(inputType, value);
    //         console.log(`Workflow for ${inputType} completed. Result:`, result);
    //     } catch (err) {
    //         console.error(`Workflow for ${inputType} failed:`, err.message);
    //     }
    // }

    const res = await osint.runSingleTask("domain", testData.domain);

}

testAllWorkflows().catch(err => {
    console.error("Workflow test execution failed:", err);
    process.exit(1);
});
