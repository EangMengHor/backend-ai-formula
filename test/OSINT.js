/**
 * Comprehensive OSINT Testing Suite
 * Tests all search types and saves results to JSON files
 */

import { osintSearch, OSINTNew } from "../src/services/osintModule/OSINTNew.js";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create output directory for test results
const outputDir = path.join(__dirname, 'osint_results');
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// Utility function to save results
function saveResults(filename, data) {
    const filePath = path.join(outputDir, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`✅ Saved: ${filename}`);
    return filePath;
}

// Utility function to format time
function formatDuration(ms) {
    return `${(ms / 1000).toFixed(2)}s`;
}

// Test configuration with realistic and diverse test cases
const testConfig = {
    // Email Tests - Mix of common, corporate, and breach-prone emails
    email: [
        'contact@adobe.com',              // Known breach target
        'support@linkedin.com',           // Corporate email
        'info@dropbox.com',               // Business email
        'admin@yahoo.com',                // Common provider
        'security@equifax.com',           // Known breach victim
        'hello@canva.com',                // SaaS company
        'data@marriott.com'               // Hotel chain (breach history)
    ],
    
    // Domain Tests - Mix of tech, social, and enterprise domains
    domain: [
        'twitter.com',                    // Social media
        'facebook.com',                   // Social media giant
        'adobe.com',                      // Known breaches
        'linkedin.com',                   // Professional network
        'github.com',                     // Developer platform
        'dropbox.com',                    // Cloud storage
        'yahoo.com',                      // Email provider (breach history)
        'uber.com',                       // Gig economy
        'canva.com'                       // Design platform
    ],
    
    // Person Tests - Mix of common names, formats, and variations
    person: [
        'Mark Zuckerberg',                // Public figure
        'Elon Musk',                      // Tech CEO
        'Satya Nadella',                  // Microsoft CEO
        'Tim Cook',                       // Apple CEO
        'Sundar Pichai',                  // Google CEO
        'Jeff Bezos',                     // Amazon founder
        'Bill Gates',                     // Microsoft founder
        'John Smith',                     // Most common name
        'Sarah Johnson'                   // Common name
    ],
    
    // Phone Tests - Various formats and country codes
    phone: [
        '+1-555-0123',                    // US format with dashes
        '14155552671',                    // US without formatting
        '+44 20 7946 0958',               // UK format
        '(415) 555-2671',                 // US with parentheses
        '+91 22 1234 5678',               // India format
        '1-800-692-7753'                  // US toll-free (Apple support)
    ],
    
    // LinkedIn Tests - Mix of real profiles and formats
    linkedin: [
        'https://www.linkedin.com/in/satyanadella',        // Microsoft CEO
        'https://linkedin.com/in/jeffweiner08',            // LinkedIn exec
        'https://www.linkedin.com/in/williamhgates',       // Bill Gates
        'https://linkedin.com/in/reid-hoffman-43b92',      // LinkedIn founder
        'https://www.linkedin.com/in/shreyas-doshi',       // Product leader
        'https://linkedin.com/in/lenny-rachitsky'          // Product advisor
    ],
    
    // Company Tests - Mix of sizes and industries
    company: [
        'Microsoft Corporation',          // Tech giant
        'Apple Inc',                      // Consumer tech
        'Google LLC',                     // Search/advertising
        'Amazon.com',                     // E-commerce
        'Tesla Inc',                      // Electric vehicles
        'Meta Platforms',                 // Social media
        'Netflix',                        // Streaming
        'Uber Technologies',              // Ride-sharing
        'Airbnb',                         // Hospitality
        'Stripe',                         // Fintech
        'OpenAI',                         // AI research
        'SpaceX'                          // Aerospace
    ],
    
    // Username Tests - Common patterns and real usernames
    username: [
        'elonmusk',                       // Known Twitter/X handle
        'billgates',                      // Microsoft founder
        'tim_cook',                       // Apple CEO
        'satyanadella',                   // Microsoft CEO
        'sundarpichai',                   // Google CEO
        'jeffbezos',                      // Amazon founder
        'zuck',                           // Facebook founder
        'jack',                           // Twitter founder (short handle)
        'admin',                          // Common admin username
        'root',                           // System username
        'support',                        // Support username
        'info'                            // Info username
    ]
};

// Test results summary
const testSummary = {
    startTime: new Date().toISOString(),
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    testResults: [],
    totalDuration: 0
};

/**
 * Run a single OSINT search test
 */
async function runTest(type, query, testIndex) {
    const testName = `test_${type}_${testIndex + 1}`;
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🔍 Running Test: ${testName}`);
    console.log(`   Type: ${type}`);
    console.log(`   Query: ${query}`);
    console.log(`${'='.repeat(60)}`);

    const startTime = Date.now();
    
    try {
        // Execute search
        const results = await osintSearch(query, type);
        const duration = Date.now() - startTime;

        // Test result
        const testResult = {
            testName,
            type,
            query,
            success: results.success,
            duration: formatDuration(duration),
            durationMs: duration,
            timestamp: new Date().toISOString(),
            summary: results.summary,
            aggregatedCounts: {
                emails: results.aggregated?.emails?.length || 0,
                names: results.aggregated?.names?.length || 0,
                phones: results.aggregated?.phones?.length || 0,
                domains: results.aggregated?.domains?.length || 0,
                companies: results.aggregated?.companies?.length || 0
            },
            apiResults: {
                dehashed: results.results?.dehashed ? 'available' : 'null',
                snov: results.results?.snov ? 'available' : 'null',
                tavily: results.results?.tavily ? 'available' : 'null'
            }
        };

        // Save full results
        const filename = `${testName}_${query.replace(/[^a-z0-9]/gi, '_')}.json`;
        saveResults(filename, results);

        // Print summary
        console.log(`\n📊 Test Results:`);
        console.log(`   Success: ${results.success ? '✅' : '❌'}`);
        console.log(`   Duration: ${formatDuration(duration)}`);
        console.log(`   Total API Calls: ${results.summary?.totalAPICalls || 0}`);
        console.log(`   Successful Calls: ${results.summary?.successfulCalls || 0}`);
        console.log(`   Failed Calls: ${results.summary?.failedCalls || 0}`);
        console.log(`   Total Records Found: ${results.summary?.totalRecordsFound || 0}`);
        
        console.log(`\n📦 Aggregated Data:`);
        console.log(`   Emails: ${testResult.aggregatedCounts.emails}`);
        console.log(`   Names: ${testResult.aggregatedCounts.names}`);
        console.log(`   Phones: ${testResult.aggregatedCounts.phones}`);
        console.log(`   Domains: ${testResult.aggregatedCounts.domains}`);
        console.log(`   Companies: ${testResult.aggregatedCounts.companies}`);

        console.log(`\n🔍 API Results:`);
        console.log(`   Dehashed: ${testResult.apiResults.dehashed}`);
        console.log(`   Snov: ${testResult.apiResults.snov}`);
        console.log(`   Tavily: ${testResult.apiResults.tavily}`);

        // Update summary
        testSummary.passedTests++;
        testSummary.totalDuration += duration;
        testSummary.testResults.push(testResult);

        return { success: true, testResult };

    } catch (error) {
        const duration = Date.now() - startTime;
        
        console.error(`\n❌ Test Failed:`);
        console.error(`   Error: ${error.message}`);
        console.error(`   Duration: ${formatDuration(duration)}`);

        const testResult = {
            testName,
            type,
            query,
            success: false,
            duration: formatDuration(duration),
            durationMs: duration,
            timestamp: new Date().toISOString(),
            error: error.message,
            stack: error.stack
        };

        // Save error result
        const filename = `${testName}_ERROR.json`;
        saveResults(filename, testResult);

        // Update summary
        testSummary.failedTests++;
        testSummary.totalDuration += duration;
        testSummary.testResults.push(testResult);

        return { success: false, testResult, error };
    }
}

/**
 * Run all tests for a specific type
 */
async function runTestsForType(type) {
    console.log(`\n\n${'█'.repeat(70)}`);
    console.log(`█  Testing Type: ${type.toUpperCase()}`);
    console.log(`█  Queries: ${testConfig[type].length}`);
    console.log(`${'█'.repeat(70)}`);

    const typeResults = [];

    for (let i = 0; i < testConfig[type].length; i++) {
        const query = testConfig[type][i];
        testSummary.totalTests++;
        
        const result = await runTest(type, query, i);
        typeResults.push(result);

        // Add delay between tests to avoid rate limiting
        if (i < testConfig[type].length - 1) {
            console.log(`\n⏳ Waiting 2 seconds before next test...`);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    // Save type summary
    const typeSummary = {
        type,
        totalTests: typeResults.length,
        passedTests: typeResults.filter(r => r.success).length,
        failedTests: typeResults.filter(r => !r.success).length,
        results: typeResults
    };

    saveResults(`summary_${type}.json`, typeSummary);

    return typeSummary;
}

/**
 * Test supported types validation
 */
function testSupportedTypes() {
    console.log(`\n\n${'█'.repeat(70)}`);
    console.log(`█  Testing: Supported Types Validation`);
    console.log(`${'█'.repeat(70)}`);

    const supportedTypes = OSINTNew.getSupportedTypes();
    console.log(`\n📋 Supported Types: ${supportedTypes.join(', ')}`);
    console.log(`   Total: ${supportedTypes.length}`);

    const validationTests = [
        { type: 'email', expected: true },
        { type: 'domain', expected: true },
        { type: 'invalid', expected: false },
        { type: 'test123', expected: false },
    ];

    console.log(`\n✅ Validation Tests:`);
    validationTests.forEach(test => {
        const result = OSINTNew.isValidType(test.type);
        const status = result === test.expected ? '✅' : '❌';
        console.log(`   ${status} isValidType('${test.type}'): ${result} (expected: ${test.expected})`);
    });

    const validationResult = {
        supportedTypes,
        validationTests: validationTests.map(test => ({
            type: test.type,
            result: OSINTNew.isValidType(test.type),
            expected: test.expected,
            passed: OSINTNew.isValidType(test.type) === test.expected
        }))
    };

    saveResults('validation_tests.json', validationResult);
}

/**
 * Test invalid type handling
 */
async function testInvalidType() {
    console.log(`\n\n${'█'.repeat(70)}`);
    console.log(`█  Testing: Invalid Type Handling`);
    console.log(`${'█'.repeat(70)}`);

    try {
        const result = await osintSearch('test', 'invalid_type');
        console.log(`\n📊 Result:`);
        console.log(`   Success: ${result.success}`);
        console.log(`   Error: ${result.error}`);
        console.log(`   Supported Types: ${result.supportedTypes?.join(', ')}`);

        saveResults('invalid_type_test.json', result);
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
    }
}

/**
 * Run all tests
 */
async function runAllTests() {
    console.log(`\n${'█'.repeat(70)}`);
    console.log(`█${''.padEnd(68)}█`);
    console.log(`█  🧪 OSINT MODULE - COMPREHENSIVE TEST SUITE`.padEnd(69) + `█`);
    console.log(`█${''.padEnd(68)}█`);
    console.log(`${'█'.repeat(70)}\n`);

    console.log(`📅 Start Time: ${testSummary.startTime}`);
    console.log(`📁 Output Directory: ${outputDir}\n`);

    // Test 1: Supported types validation
    testSupportedTypes();

    // Test 2: Invalid type handling
    await testInvalidType();

    // Test 3: Run all search type tests
    const allTypes = Object.keys(testConfig);
    console.log(`\n📋 Test Configuration:`);
    console.log(`   Total Types: ${allTypes.length}`);
    console.log(`   Total Queries: ${Object.values(testConfig).flat().length}`);
    console.log(`   Types: ${allTypes.join(', ')}\n`);

    for (const type of allTypes) {
        await runTestsForType(type);
    }

    // Finalize summary
    testSummary.endTime = new Date().toISOString();
    testSummary.totalDurationFormatted = formatDuration(testSummary.totalDuration);
    testSummary.averageDuration = formatDuration(testSummary.totalDuration / testSummary.totalTests);

    // Print final summary
    console.log(`\n\n${'█'.repeat(70)}`);
    console.log(`█${''.padEnd(68)}█`);
    console.log(`█  📊 FINAL TEST SUMMARY`.padEnd(69) + `█`);
    console.log(`█${''.padEnd(68)}█`);
    console.log(`${'█'.repeat(70)}\n`);

    console.log(`📅 Start Time: ${testSummary.startTime}`);
    console.log(`📅 End Time: ${testSummary.endTime}`);
    console.log(`⏱️  Total Duration: ${testSummary.totalDurationFormatted}`);
    console.log(`⏱️  Average Duration: ${testSummary.averageDuration}`);
    console.log(`\n📊 Test Results:`);
    console.log(`   Total Tests: ${testSummary.totalTests}`);
    console.log(`   ✅ Passed: ${testSummary.passedTests}`);
    console.log(`   ❌ Failed: ${testSummary.failedTests}`);
    console.log(`   Success Rate: ${((testSummary.passedTests / testSummary.totalTests) * 100).toFixed(2)}%`);

    // Group results by type
    console.log(`\n📋 Results by Type:`);
    allTypes.forEach(type => {
        const typeTests = testSummary.testResults.filter(r => r.type === type);
        const passed = typeTests.filter(r => r.success).length;
        const failed = typeTests.filter(r => !r.success).length;
        console.log(`   ${type.padEnd(10)}: ${passed}/${typeTests.length} passed`);
    });

    // Save final summary
    saveResults('FINAL_SUMMARY.json', testSummary);

    console.log(`\n📁 All results saved to: ${outputDir}`);
    console.log(`\n${'█'.repeat(70)}\n`);

    // Create index file
    createIndexFile();

    return testSummary;
}

/**
 * Create an index.json file with all test files
 */
function createIndexFile() {
    const files = fs.readdirSync(outputDir)
        .filter(f => f.endsWith('.json'))
        .sort();

    const index = {
        generatedAt: new Date().toISOString(),
        totalFiles: files.length,
        outputDirectory: outputDir,
        files: files.map(filename => ({
            filename,
            path: path.join(outputDir, filename),
            size: fs.statSync(path.join(outputDir, filename)).size,
            type: filename.includes('ERROR') ? 'error' :
                  filename.includes('summary') ? 'summary' :
                  filename.includes('FINAL') ? 'final-summary' :
                  filename.includes('validation') ? 'validation' :
                  filename.includes('invalid') ? 'invalid-test' : 'result'
        })),
        filesByType: {
            results: files.filter(f => !f.includes('summary') && !f.includes('ERROR') && !f.includes('validation') && !f.includes('invalid')).length,
            summaries: files.filter(f => f.includes('summary')).length,
            errors: files.filter(f => f.includes('ERROR')).length,
            validation: files.filter(f => f.includes('validation')).length,
            other: files.filter(f => f.includes('invalid') || f.includes('FINAL')).length
        }
    };

    saveResults('INDEX.json', index);
    console.log(`📑 Index file created with ${files.length} entries`);
}

// Run all tests
console.log(`🚀 Starting OSINT test suite...\n`);
runAllTests()
    .then(summary => {
        console.log(`✅ All tests completed successfully!`);
        process.exit(0);
    })
    .catch(error => {
        console.error(`❌ Test suite failed:`, error);
        process.exit(1);
    });