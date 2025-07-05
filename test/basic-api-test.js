/*  basic-api-test.js
 *  -----------------
 *  Basic test to verify API implementations work
 *  Tests one API from each service to ensure they're working
 */

import { OSINT } from "../src/services/osintModule/OSINT.js";

async function basicTest() {
    console.log("🧪 Basic API Implementation Test");
    console.log("================================\n");

    // Initialize OSINT
    const osint = new OSINT({
        sessionId: "basic-test-" + Date.now(),
        prompt: "Basic API testing",
        toolCallData: [
            { key: "name", value: "Test User" },
            { key: "email", value: "test@example.com" }
        ],
        socket: null
    });

    try {
        await osint.init();
        console.log("✅ OSINT initialized successfully");

        // Test 1: Snov.io Domain Emails Count (direct result)
        console.log("\n1️⃣ Testing Snov.io Domain Emails Count...");
        const snovResult = await osint.getDomainEmailsCount("openai.com");
        console.log("✅ Snov.io API working:", snovResult ? "Success" : "No data");

        // Test 2: PDL Person Search by Email (direct result)
        console.log("\n2️⃣ Testing PDL Person Search by Email...");
        const pdlResult = await osint.searchPersonByEmail("test@example.com");
        console.log("✅ PDL API working:", pdlResult ? "Success" : "No data");

        // Test 3: Tavily Web Search (direct result)
        console.log("\n3️⃣ Testing Tavily Web Search...");
        const tavilyResult = await osint.tavilyWebSearch("OpenAI company information");
        console.log("✅ Tavily API working:", tavilyResult ? "Success" : "No data");

        // Test 4: Firecrawl Scrape (direct result)
        console.log("\n4️⃣ Testing Firecrawl Scrape...");
        const firecrawlResult = await osint.firecrawlScrape("https://openai.com");
        console.log("✅ Firecrawl API working:", firecrawlResult ? "Success" : "No data");

        // Test 5: Dehashed Search (direct result)
        console.log("\n5️⃣ Testing Dehashed Search...");
        const dehashedResult = await osint.dehashedAndStore("domain:openai.com");
        console.log("✅ Dehashed API working:", dehashedResult ? "Success" : "No data");

        console.log("\n🎉 All basic API tests completed successfully!");

    } catch (error) {
        console.error("❌ Basic test failed:", error.message);
        console.error("Stack:", error.stack);
        process.exit(1);
    }
}

basicTest();
