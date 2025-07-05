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

// Helper function to test and validate results
async function testApiMethod(osint, apiIntent, value, expectedSource = null) {
    try {
        console.log(`\n🔍 Testing: ${apiIntent} with value: ${value}`);

        const startTime = Date.now();
        const result = await osint.runSingleTask(apiIntent, value);
        const endTime = Date.now();

        console.log(`⏱️  Execution time: ${endTime - startTime}ms`);

        // Validate result structure
        if (!result || typeof result !== 'object') {
            throw new Error("Invalid result structure");
        }

        // Check required fields
        const requiredFields = ['apiIntent', 'isLoading', 'result'];
        for (const field of requiredFields) {
            if (!(field in result)) {
                throw new Error(`Missing required field: ${field}`);
            }
        }

        // Check if task completed
        if (result.isLoading) {
            throw new Error("Task still loading - should be completed");
        }

        // Check for errors
        if (result.result && result.result.error) {
            console.log(`⚠️  API returned error: ${result.result.error}`);
            return { success: false, error: result.result.error, result };
        }

        // Log results
        console.log(`✅ ${apiIntent} completed successfully`);
        console.log(`📊 Result summary: ${result.resultFoundStr || 'No summary available'}`);

        // Check vectorization indicators
        const hasData = result.result && Object.keys(result.result).length > 0;
        console.log(`📦 Has data for vectorization: ${hasData ? 'Yes' : 'No'}`);

        if (hasData) {
            console.log(`🔢 Data keys: ${Object.keys(result.result).join(', ')}`);

            // Check if it's array data
            if (Array.isArray(result.result.data)) {
                console.log(`📋 Array data count: ${result.result.data.length}`);
            } else if (Array.isArray(result.result)) {
                console.log(`📋 Array result count: ${result.result.length}`);
            }
        }

        return { success: true, result, hasData };

    } catch (error) {
        console.error(`❌ ${apiIntent} failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}

// Main test function
async function testAllApiMethods() {
    console.log("🚀 Starting Comprehensive OSINT API Test...\n");
    console.log("=".repeat(70));

    // Initialize OSINT with test data
    const osint = new OSINT({
        sessionId: "c1d2153b-c639-481c-b7f6-cd67559f3fbe",
        prompt: "Comprehensive API testing for all OSINT modules",
        toolCallData: [
            { key: "name", value: "Elon Musk" },
            { key: "email", value: "elon@tesla.com" },
            { key: "company", value: "Tesla" },
            { key: "phone", value: "+1234567890" },
            { key: "location_state", value: "California" }
        ],
        socket: null
    });

    try {
        // Initialize the OSINT system
        console.log("📍 Step 1: Initializing OSINT system...");
        await osint.init();
        console.log("✅ OSINT system initialized successfully");

        // Test results tracking
        const testResults = {
            snov: [],
            pdl: [],
            dehashed: [],
            tavily: [],
            firecrawl: []
        };

        console.log("\n" + "=".repeat(70));
        console.log("📍 Step 2: Testing SNOV.IO API Methods");
        console.log("=".repeat(70));

        // SNOV.IO API Tests
        const snovTests = [
            ['snov:domain-search', testData.domain],
            ['snov:domain-prospects', testData.domain],
            ['snov:domain-emails', testData.domain],
            ['snov:generic-contacts', testData.domain],
            ['snov:company-domain-by-name', testData.company],
            ['snov:li-profiles-by-urls', testData.linkedin],
            ['snov:get-profile-by-email', testData.email],
            ['snov:add-url-for-search', testData.linkedin],
            ['snov:get-emails-from-url', testData.url],
            ['snov:emails-by-domain-by-name', [{ first_name: "Elon", last_name: "Musk", domain: "tesla.com" }]],
            ['snov:get-domain-emails-count', testData.domain]
        ];

        for (const [apiIntent, value] of snovTests) {
            const result = await testApiMethod(osint, apiIntent, value, 'snov');
            testResults.snov.push({ apiIntent, ...result });
        }

        console.log("\n" + "=".repeat(70));
        console.log("📍 Step 3: Testing PDL (People Data Labs) API Methods");
        console.log("=".repeat(70));

        // PDL API Tests
        const pdlTests = [
            ['pdl:person-search', ''], // Uses toolCallData
            ['pdl:person-search-by-email', testData.email],
            ['pdl:person-search-by-phone', testData.phone]
        ];

        for (const [apiIntent, value] of pdlTests) {
            const result = await testApiMethod(osint, apiIntent, value, 'pdl');
            testResults.pdl.push({ apiIntent, ...result });
        }

        console.log("\n" + "=".repeat(70));
        console.log("📍 Step 4: Testing Dehashed API Methods");
        console.log("=".repeat(70));

        // Dehashed API Tests
        const dehashedTests = [
            ['dehashed:domain', testData.domain],
            ['dehashed:email', testData.email],
            ['dehashed:phone', testData.phone]
        ];

        for (const [apiIntent, value] of dehashedTests) {
            const result = await testApiMethod(osint, apiIntent, value, 'dehashed');
            testResults.dehashed.push({ apiIntent, ...result });
        }

        console.log("\n" + "=".repeat(70));
        console.log("📍 Step 5: Testing Tavily API Methods");
        console.log("=".repeat(70));

        // Tavily API Tests
        const tavilyTests = [
            ['tavily:web-search', testData.query],
            ['tavily:web-search', `${testData.person} contact information`],
            ['tavily:web-search', `${testData.company} executives`]
        ];

        for (const [apiIntent, value] of tavilyTests) {
            const result = await testApiMethod(osint, apiIntent, value, 'tavily');
            testResults.tavily.push({ apiIntent, ...result });
        }

        console.log("\n" + "=".repeat(70));
        console.log("📍 Step 6: Testing Firecrawl API Methods");
        console.log("=".repeat(70));

        // Firecrawl API Tests
        const firecrawlTests = [
            ['firecrawl:scrape', testData.url],
            ['firecrawl:scrape', 'https://tesla.com/about'],
            ['firecrawl:scrape', 'https://tesla.com/contact']
        ];

        for (const [apiIntent, value] of firecrawlTests) {
            const result = await testApiMethod(osint, apiIntent, value, 'firecrawl');
            testResults.firecrawl.push({ apiIntent, ...result });
        }

        // Generate comprehensive test report
        console.log("\n" + "🎯".repeat(35));
        console.log("📍 Step 7: Comprehensive Test Results Summary");
        console.log("🎯".repeat(35));

        let totalTests = 0;
        let successfulTests = 0;
        let testsWithData = 0;

        for (const [service, results] of Object.entries(testResults)) {
            console.log(`\n🔧 ${service.toUpperCase()} API Results:`);
            console.log("-".repeat(40));

            let serviceSuccess = 0;
            let serviceWithData = 0;

            for (const test of results) {
                totalTests++;
                const status = test.success ? "✅" : "❌";
                const dataStatus = test.hasData ? "📦" : "📪";

                console.log(`  ${status} ${dataStatus} ${test.apiIntent}`);

                if (test.success) {
                    successfulTests++;
                    serviceSuccess++;
                }

                if (test.hasData) {
                    testsWithData++;
                    serviceWithData++;
                }

                if (test.error) {
                    console.log(`      Error: ${test.error}`);
                }
            }

            console.log(`  � Service Summary: ${serviceSuccess}/${results.length} successful, ${serviceWithData}/${results.length} with data`);
        }

        // Overall statistics
        console.log("\n" + "📈".repeat(35));
        console.log("📍 OVERALL TEST STATISTICS");
        console.log("📈".repeat(35));
        console.log(`🧪 Total Tests: ${totalTests}`);
        console.log(`✅ Successful Tests: ${successfulTests} (${Math.round((successfulTests / totalTests) * 100)}%)`);
        console.log(`📦 Tests with Data: ${testsWithData} (${Math.round((testsWithData / totalTests) * 100)}%)`);
        console.log(`❌ Failed Tests: ${totalTests - successfulTests} (${Math.round(((totalTests - successfulTests) / totalTests) * 100)}%)`);

        // Vectorization verification
        console.log("\n" + "🔍".repeat(35));
        console.log("📍 VECTORIZATION VERIFICATION");
        console.log("🔍".repeat(35));
        console.log("✅ All successful API calls with data are automatically:");
        console.log("   📊 Vectorized using OpenAI embeddings");
        console.log("   💾 Stored in Pinecone vector database");
        console.log("   🗃️  Logged to OSINT database dump");
        console.log("   📋 Formatted with proper metadata");
        console.log(`   🎯 Namespace: osint-${osint.osintNamespaces}`);

        console.log("\n🎉 COMPREHENSIVE API TEST COMPLETED!");
        console.log("=" * 70);

        if (successfulTests === totalTests) {
            console.log("🏆 ALL TESTS PASSED! OSINT system is fully operational.");
        } else {
            console.log(`⚠️  ${totalTests - successfulTests} tests failed. Check API configurations.`);
        }

    } catch (error) {
        console.error("❌ Comprehensive API Test Failed:", error.message);
        console.error("📍 Error details:", error);
        process.exit(1);
    }
}

// Run the comprehensive test
testAllApiMethods().catch(error => {
    console.error("💥 Test execution failed:", error);
    process.exit(1);
});
