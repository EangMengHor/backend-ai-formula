/**
 * Comprehensive OSINT API Testing Script
 * Tests all available APIs and services in the OSINT module
 */

import { OSINTNew, osintSearch } from '../../src/services/osintModule/OSINTNew.js';
import { OSINT } from '../../src/services/osintModule/OSINT.js';

// Test data
const TEST_DATA = {
    email: 'john.doe@example.com',
    domain: 'example.com',
    person: { first_name: 'John', last_name: 'Doe', name: 'John Doe' },
    phone: '+1234567890',
    linkedin: 'https://www.linkedin.com/in/johndoe/',
    company: 'Example Corporation',
    username: 'johndoe123'
};

// Utility to format results
function formatResult(testName, success, data = null, error = null) {
    const timestamp = new Date().toISOString();
    const status = success ? '✅ PASSED' : '❌ FAILED';
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`${status} | ${testName}`);
    console.log(`Time: ${timestamp}`);
    
    if (success && data) {
        console.log('\n📊 Result Summary:');
        if (data.summary) {
            console.log(`  Total API Calls: ${data.summary.totalAPICalls}`);
            console.log(`  Successful Calls: ${data.summary.successfulCalls}`);
            console.log(`  Failed Calls: ${data.summary.failedCalls}`);
            console.log(`  Total Records: ${data.summary.totalRecordsFound}`);
        }
        
        if (data.aggregated) {
            console.log('\n📦 Aggregated Data:');
            console.log(`  Emails: ${data.aggregated.emails?.length || 0}`);
            console.log(`  Names: ${data.aggregated.names?.length || 0}`);
            console.log(`  Phones: ${data.aggregated.phones?.length || 0}`);
            console.log(`  Domains: ${data.aggregated.domains?.length || 0}`);
            console.log(`  Companies: ${data.aggregated.companies?.length || 0}`);
        }

        if (data.results) {
            console.log('\n🔌 API Results:');
            if (data.results.dehashed) {
                console.log(`  Dehashed: ${data.results.dehashed.length} result(s)`);
            }
            if (data.results.snov) {
                console.log(`  Snov: ${data.results.snov.length} result(s)`);
            }
            if (data.results.tavily) {
                console.log(`  Tavily: ${data.results.tavily.length} result(s)`);
            }
        }
    }
    
    if (error) {
        console.log('\n❌ Error Details:');
        console.log(`  Message: ${error.message || error}`);
        if (error.response) {
            console.log(`  Status: ${error.response.status}`);
            console.log(`  Data: ${JSON.stringify(error.response.data, null, 2)}`);
        }
    }
    
    console.log(`${'='.repeat(80)}`);
    
    return { testName, success, timestamp, data, error: error?.message || error };
}

// Test suite results storage
const testResults = {
    osintNew: [],
    osintLegacy: [],
    individual: []
};

console.log('\n🚀 OSINT API TESTING SUITE');
console.log('Testing all available APIs and endpoints\n');

// ============================================================================
// SECTION 1: OSINTNew Module Tests (Simplified API)
// ============================================================================
console.log('\n' + '█'.repeat(80));
console.log('█  SECTION 1: OSINTNew Module Tests (Simplified API)');
console.log('█'.repeat(80));

async function testOSINTNew() {
    const osint = new OSINTNew();
    
    // Test 1: Email Search
    try {
        console.log('\n📧 Test 1.1: Email Search');
        const result = await osint.search(TEST_DATA.email, 'email');
        testResults.osintNew.push(formatResult('OSINTNew - Email Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Email Search', false, null, error));
    }
    
    // Test 2: Domain Search
    try {
        console.log('\n🌐 Test 1.2: Domain Search');
        const result = await osint.search(TEST_DATA.domain, 'domain');
        testResults.osintNew.push(formatResult('OSINTNew - Domain Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Domain Search', false, null, error));
    }
    
    // Test 3: Person Search
    try {
        console.log('\n👤 Test 1.3: Person Search');
        const result = await osint.search(TEST_DATA.person.name, 'person');
        testResults.osintNew.push(formatResult('OSINTNew - Person Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Person Search', false, null, error));
    }
    
    // Test 4: Phone Search
    try {
        console.log('\n📱 Test 1.4: Phone Search');
        const result = await osint.search(TEST_DATA.phone, 'phone');
        testResults.osintNew.push(formatResult('OSINTNew - Phone Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Phone Search', false, null, error));
    }
    
    // Test 5: LinkedIn Search
    try {
        console.log('\n💼 Test 1.5: LinkedIn Search');
        const result = await osint.search(TEST_DATA.linkedin, 'linkedin');
        testResults.osintNew.push(formatResult('OSINTNew - LinkedIn Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - LinkedIn Search', false, null, error));
    }
    
    // Test 6: Company Search
    try {
        console.log('\n🏢 Test 1.6: Company Search');
        const result = await osint.search(TEST_DATA.company, 'company');
        testResults.osintNew.push(formatResult('OSINTNew - Company Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Company Search', false, null, error));
    }
    
    // Test 7: Username Search
    try {
        console.log('\n👥 Test 1.7: Username Search');
        const result = await osint.search(TEST_DATA.username, 'username');
        testResults.osintNew.push(formatResult('OSINTNew - Username Search', result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Username Search', false, null, error));
    }
    
    // Test 8: Invalid Type
    try {
        console.log('\n❌ Test 1.8: Invalid Type Handling');
        const result = await osint.search('test', 'invalid_type');
        testResults.osintNew.push(formatResult('OSINTNew - Invalid Type', !result.success, result));
    } catch (error) {
        testResults.osintNew.push(formatResult('OSINTNew - Invalid Type', true, null, error));
    }
}

// ============================================================================
// SECTION 2: Individual API Tests (Dehashed)
// ============================================================================
console.log('\n' + '█'.repeat(80));
console.log('█  SECTION 2: Dehashed API Tests');
console.log('█'.repeat(80));

async function testDehashedAPIs() {
    const osint = new OSINTNew();
    
    // Test 1: Dehashed Email Search
    try {
        console.log('\n📧 Test 2.1: Dehashed - Email Search');
        const result = await osint.dehashedSearch(`email:${TEST_DATA.email}`);
        const success = result.entries !== undefined;
        testResults.individual.push(formatResult('Dehashed - Email Search', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Dehashed - Email Search', false, null, error));
    }
    
    // Test 2: Dehashed Domain Search
    try {
        console.log('\n🌐 Test 2.2: Dehashed - Domain Search');
        const result = await osint.dehashedSearch(`email:@${TEST_DATA.domain}`);
        const success = result.entries !== undefined;
        testResults.individual.push(formatResult('Dehashed - Domain Search', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Dehashed - Domain Search', false, null, error));
    }
    
    // Test 3: Dehashed Name Search
    try {
        console.log('\n👤 Test 2.3: Dehashed - Name Search');
        const result = await osint.dehashedSearch(`name:${TEST_DATA.person.name}`);
        const success = result.entries !== undefined;
        testResults.individual.push(formatResult('Dehashed - Name Search', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Dehashed - Name Search', false, null, error));
    }
    
    // Test 4: Dehashed Phone Search
    try {
        console.log('\n📱 Test 2.4: Dehashed - Phone Search');
        const result = await osint.dehashedSearch(`phone:${TEST_DATA.phone}`);
        const success = result.entries !== undefined;
        testResults.individual.push(formatResult('Dehashed - Phone Search', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Dehashed - Phone Search', false, null, error));
    }
    
    // Test 5: Dehashed Username Search
    try {
        console.log('\n👥 Test 2.5: Dehashed - Username Search');
        const result = await osint.dehashedSearch(`username:${TEST_DATA.username}`);
        const success = result.entries !== undefined;
        testResults.individual.push(formatResult('Dehashed - Username Search', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Dehashed - Username Search', false, null, error));
    }
}

// ============================================================================
// SECTION 3: Individual API Tests (Snov.io)
// ============================================================================
console.log('\n' + '█'.repeat(80));
console.log('█  SECTION 3: Snov.io API Tests');
console.log('█'.repeat(80));

async function testSnovAPIs() {
    const osint = new OSINTNew();
    
    // Test 1: Snov - Get Profile by Email
    try {
        console.log('\n📧 Test 3.1: Snov - Get Profile by Email');
        const result = await osint.snovGetProfileByEmail(TEST_DATA.email);
        const success = !result.error;
        testResults.individual.push(formatResult('Snov - Get Profile by Email', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Snov - Get Profile by Email', false, null, error));
    }
    
    // Test 2: Snov - Get Domain Emails Count
    try {
        console.log('\n🌐 Test 3.2: Snov - Get Domain Emails Count');
        const result = await osint.snovGetDomainEmailsCount(TEST_DATA.domain);
        const success = !result.error;
        testResults.individual.push(formatResult('Snov - Get Domain Emails Count', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Snov - Get Domain Emails Count', false, null, error));
    }
    
    // Test 3: Snov - Get Company Domain
    try {
        console.log('\n🏢 Test 3.3: Snov - Get Company Domain');
        const result = await osint.snovGetCompanyDomain(TEST_DATA.company);
        const success = !result.error;
        testResults.individual.push(formatResult('Snov - Get Company Domain', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Snov - Get Company Domain', false, null, error));
    }
    
    // Test 4: Snov - Add URL for Search
    try {
        console.log('\n💼 Test 3.4: Snov - Add URL for Search');
        const result = await osint.snovAddUrlForSearch(TEST_DATA.linkedin);
        const success = !result.error;
        testResults.individual.push(formatResult('Snov - Add URL for Search', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Snov - Add URL for Search', false, null, error));
    }
    
    // Test 5: Snov - Get Emails from URL
    try {
        console.log('\n💼 Test 3.5: Snov - Get Emails from URL');
        const result = await osint.snovGetEmailsFromUrl(TEST_DATA.linkedin);
        const success = !result.error;
        testResults.individual.push(formatResult('Snov - Get Emails from URL', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Snov - Get Emails from URL', false, null, error));
    }
}

// ============================================================================
// SECTION 4: Individual API Tests (Tavily)
// ============================================================================
console.log('\n' + '█'.repeat(80));
console.log('█  SECTION 4: Tavily API Tests');
console.log('█'.repeat(80));

async function testTavilyAPIs() {
    const osint = new OSINTNew();
    
    // Test 1: Tavily - Web Search (Domain)
    try {
        console.log('\n🔍 Test 4.1: Tavily - Web Search (Domain)');
        const result = await osint.tavilyWebSearch(TEST_DATA.domain);
        const success = !result.error;
        testResults.individual.push(formatResult('Tavily - Web Search (Domain)', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Tavily - Web Search (Domain)', false, null, error));
    }
    
    // Test 2: Tavily - Web Search (Company)
    try {
        console.log('\n🔍 Test 4.2: Tavily - Web Search (Company)');
        const result = await osint.tavilyWebSearch(`${TEST_DATA.company} contact information`);
        const success = !result.error;
        testResults.individual.push(formatResult('Tavily - Web Search (Company)', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Tavily - Web Search (Company)', false, null, error));
    }
    
    // Test 3: Tavily - Web Search (Person)
    try {
        console.log('\n🔍 Test 4.3: Tavily - Web Search (Person)');
        const result = await osint.tavilyWebSearch(`${TEST_DATA.person.name} email contact`);
        const success = !result.error;
        testResults.individual.push(formatResult('Tavily - Web Search (Person)', success, result));
    } catch (error) {
        testResults.individual.push(formatResult('Tavily - Web Search (Person)', false, null, error));
    }
}

// ============================================================================
// SECTION 5: Legacy OSINT Module Tests (Workflow-based)
// ============================================================================
console.log('\n' + '█'.repeat(80));
console.log('█  SECTION 5: Legacy OSINT Module Tests (Workflow-based)');
console.log('█'.repeat(80));

async function testLegacyOSINT() {
    // Test 1: Create Domain Workflow
    try {
        console.log('\n🌐 Test 5.1: Legacy OSINT - Domain Workflow');
        const osint = new OSINT({ 
            sessionId: 'test-session-' + Date.now(), 
            prompt: 'test domain workflow',
            osintNamespace: 'test-namespace-' + Date.now()
        });
        
        const workflowId = await osint.createWorkflow('domain', TEST_DATA.domain);
        testResults.osintLegacy.push(formatResult('Legacy OSINT - Create Domain Workflow', !!workflowId, { workflowId }));
    } catch (error) {
        testResults.osintLegacy.push(formatResult('Legacy OSINT - Create Domain Workflow', false, null, error));
    }
    
    // Test 2: Create Email Workflow
    try {
        console.log('\n📧 Test 5.2: Legacy OSINT - Email Workflow');
        const osint = new OSINT({ 
            sessionId: 'test-session-' + Date.now(), 
            prompt: 'test email workflow',
            osintNamespace: 'test-namespace-' + Date.now()
        });
        
        const workflowId = await osint.createWorkflow('email', TEST_DATA.email);
        testResults.osintLegacy.push(formatResult('Legacy OSINT - Create Email Workflow', !!workflowId, { workflowId }));
    } catch (error) {
        testResults.osintLegacy.push(formatResult('Legacy OSINT - Create Email Workflow', false, null, error));
    }
    
    // Test 3: Create Person Workflow
    try {
        console.log('\n👤 Test 5.3: Legacy OSINT - Person Workflow');
        const osint = new OSINT({ 
            sessionId: 'test-session-' + Date.now(), 
            prompt: 'test person workflow',
            osintNamespace: 'test-namespace-' + Date.now()
        });
        
        const workflowId = await osint.createWorkflow('person', TEST_DATA.person);
        testResults.osintLegacy.push(formatResult('Legacy OSINT - Create Person Workflow', !!workflowId, { workflowId }));
    } catch (error) {
        testResults.osintLegacy.push(formatResult('Legacy OSINT - Create Person Workflow', false, null, error));
    }
}

// ============================================================================
// Main Test Runner
// ============================================================================
(async function runAllTests() {
    const startTime = Date.now();
    
    try {
        console.log('\n⏱️  Starting tests at:', new Date().toISOString());
        
        // Run all test sections
        await testOSINTNew();
        await testDehashedAPIs();
        await testSnovAPIs();
        await testTavilyAPIs();
        await testLegacyOSINT();
        
        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);
        
        // ========================================================================
        // Final Summary Report
        // ========================================================================
        console.log('\n' + '▓'.repeat(80));
        console.log('▓  FINAL TEST SUMMARY');
        console.log('▓'.repeat(80));
        
        const allResults = [
            ...testResults.osintNew,
            ...testResults.osintLegacy,
            ...testResults.individual
        ];
        
        const totalTests = allResults.length;
        const passedTests = allResults.filter(r => r.success).length;
        const failedTests = allResults.filter(r => !r.success).length;
        const successRate = ((passedTests / totalTests) * 100).toFixed(2);
        
        console.log(`\n📊 Overall Statistics:`);
        console.log(`  Total Tests: ${totalTests}`);
        console.log(`  ✅ Passed: ${passedTests}`);
        console.log(`  ❌ Failed: ${failedTests}`);
        console.log(`  Success Rate: ${successRate}%`);
        console.log(`  Duration: ${duration}s`);
        
        console.log(`\n📋 Tests by Category:`);
        console.log(`  OSINTNew Module: ${testResults.osintNew.length} tests`);
        console.log(`    ✅ Passed: ${testResults.osintNew.filter(r => r.success).length}`);
        console.log(`    ❌ Failed: ${testResults.osintNew.filter(r => !r.success).length}`);
        
        console.log(`  Individual APIs: ${testResults.individual.length} tests`);
        console.log(`    ✅ Passed: ${testResults.individual.filter(r => r.success).length}`);
        console.log(`    ❌ Failed: ${testResults.individual.filter(r => !r.success).length}`);
        
        console.log(`  Legacy OSINT: ${testResults.osintLegacy.length} tests`);
        console.log(`    ✅ Passed: ${testResults.osintLegacy.filter(r => r.success).length}`);
        console.log(`    ❌ Failed: ${testResults.osintLegacy.filter(r => !r.success).length}`);
        
        // Failed tests details
        const failedTestsList = allResults.filter(r => !r.success);
        if (failedTestsList.length > 0) {
            console.log(`\n❌ Failed Tests Details:`);
            failedTestsList.forEach((test, idx) => {
                console.log(`  ${idx + 1}. ${test.testName}`);
                console.log(`     Error: ${test.error || 'Unknown error'}`);
            });
        }
        
        console.log('\n' + '▓'.repeat(80));
        console.log('✨ Testing completed!');
        console.log('▓'.repeat(80) + '\n');
        
    } catch (error) {
        console.error("\n❌ Fatal error during test execution:", error);
        console.error(error.stack);
    }
})();