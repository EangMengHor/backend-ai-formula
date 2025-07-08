/*  individual-api-test.js
 *  ---------------------
 *  Test individual OSINT APIs one by one
 *  Call specific API methods and save results
 */

import { OSINT } from "../src/services/osintModule/OSINT.js";
import fs from 'fs';
import path from 'path';

// Create results directory
const resultsDir = path.join(process.cwd(), 'api-test-results');
if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
}

// Save results helper
function saveResults(apiName, data) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${apiName}-${timestamp}.json`;
    const filepath = path.join(resultsDir, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
    console.log(`💾 Saved: ${filename}`);
}

async function testIndividualAPI(apiName, testFunction) {
    console.log(`\n🔍 Testing: ${apiName}`);
    console.log("=" + "=".repeat(apiName.length + 12));

    try {
        const startTime = Date.now();
        const result = await testFunction();
        const endTime = Date.now();

        const testResult = {
            apiName,
            success: true,
            duration: endTime - startTime,
            timestamp: new Date().toISOString(),
            data: result
        };

        saveResults(apiName, testResult);
        console.log(`✅ ${apiName} - SUCCESS (${testResult.duration}ms)`);

        return testResult;

    } catch (error) {
        const testResult = {
            apiName,
            success: false,
            timestamp: new Date().toISOString(),
            error: error.message,
            stack: error.stack
        };

        saveResults(apiName + '-ERROR', testResult);
        console.log(`❌ ${apiName} - FAILED: ${error.message}`);

        return testResult;
    }
}

async function main() {
    console.log("🚀 Individual API Testing Suite");
    console.log("===============================\n");

    // Initialize OSINT
    const osint = new OSINT({
        sessionId: "individual-test-" + Date.now(),
        prompt: "Individual API testing",
        toolCallData: [
            { key: "name", value: "John Doe" },
            { key: "email", value: "john@example.com" },
            { key: "company", value: "Example Corp" }
        ],
        socket: null
    });

    await osint.init();

    const testResults = [];    // Test Snov.io Domain Search (with polling)
    const domainResult = await testIndividualAPI("snov-domain-search", async () => {
        const taskStart = await osint.startDomainSearch("openai.com");
        if (taskStart.task_hash) {
            return await osint.pollSnovTask(taskStart.task_hash, taskStart.task_type);
        }
        return taskStart;
    });
    testResults.push(domainResult);

    // Test Snov.io Profile by Email (direct result)
    const emailResult = await testIndividualAPI("snov-profile-by-email", async () => {
        return await osint.getProfileByEmail("elon@tesla.com");
    });
    testResults.push(emailResult);

    // Test PDL Person Search by Email (direct result)
    const pdlEmailResult = await testIndividualAPI("pdl-person-by-email", async () => {
        return await osint.searchPersonByEmail("elon@tesla.com");
    });
    testResults.push(pdlEmailResult);

    // Test PDL Person Search by Phone (direct result)
    const pdlPhoneResult = await testIndividualAPI("pdl-person-by-phone", async () => {
        return await osint.searchPersonByPhone("+14155552671");
    });
    testResults.push(pdlPhoneResult);

    // Test Dehashed Domain Search (direct result)
    const dehashedResult = await testIndividualAPI("dehashed-domain", async () => {
        return await osint.dehashedAndStore("domain:openai.com");
    });
    testResults.push(dehashedResult);

    // Test Tavily Web Search (direct result)
    const tavilyResult = await testIndividualAPI("tavily-web-search", async () => {
        return await osint.tavilyWebSearch("OpenAI contact information");
    });
    testResults.push(tavilyResult);

    // Test Firecrawl Scrape (direct result)
    const firecrawlResult = await testIndividualAPI("firecrawl-scrape", async () => {
        return await osint.firecrawlScrape("https://openai.com");
    });
    testResults.push(firecrawlResult);

    // Generate summary
    const summary = {
        totalTests: testResults.length,
        successfulTests: testResults.filter(r => r.success).length,
        failedTests: testResults.filter(r => !r.success).length,
        timestamp: new Date().toISOString(),
        results: testResults
    };

    saveResults("TEST-SUMMARY", summary);

    console.log("\n📊 Test Summary:");
    console.log("================");
    console.log(`✅ Successful: ${summary.successfulTests}`);
    console.log(`❌ Failed: ${summary.failedTests}`);
    console.log(`📈 Total: ${summary.totalTests}`);
    console.log(`📁 Results saved in: ${resultsDir}`);

    console.log("\n🎉 Individual API testing completed!");
}

main().catch(err => {
    console.error("💥 Test execution failed:", err);
    process.exit(1);
});
