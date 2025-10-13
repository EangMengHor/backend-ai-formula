/**
 * Test file for OSINTNew module
 * 
 * This file demonstrates how to use the new OSINT module
 * Run with: node src/services/osintModule/OSINTNew.test.js
 */

import { OSINTNew, osintSearch } from './OSINTNew.js';

console.log('🔍 OSINTNew Module Tests\n');
console.log('='.repeat(50));

// Test 1: Check supported types
console.log('\n📋 Test 1: Supported Types');
console.log('-'.repeat(50));
const supportedTypes = OSINTNew.getSupportedTypes();
console.log('Supported types:', supportedTypes);
console.log('Total types:', supportedTypes.length);

// Test 2: Validate type
console.log('\n✅ Test 2: Type Validation');
console.log('-'.repeat(50));
console.log('Is "email" valid?', OSINTNew.isValidType('email'));
console.log('Is "invalid" valid?', OSINTNew.isValidType('invalid'));

// Test 3: Email Search (using convenience function)
console.log('\n📧 Test 3: Email Search');
console.log('-'.repeat(50));
async function testEmailSearch() {
    try {
        console.log('Searching for: test@example.com');
        const results = await osintSearch('test@example.com', 'email');
        
        console.log('\n📊 Results Summary:');
        console.log('  Success:', results.success);
        console.log('  Total API Calls:', results.summary.totalAPICalls);
        console.log('  Successful Calls:', results.summary.successfulCalls);
        console.log('  Failed Calls:', results.summary.failedCalls);
        console.log('  Total Records Found:', results.summary.totalRecordsFound);
        
        console.log('\n📦 Aggregated Data:');
        console.log('  Emails found:', results.aggregated.emails.length);
        console.log('  Names found:', results.aggregated.names.length);
        console.log('  Phones found:', results.aggregated.phones.length);
        console.log('  Domains found:', results.aggregated.domains.length);
        
        console.log('\n🔍 API Results:');
        if (results.results.dehashed) {
            console.log('  ✓ Dehashed:', results.results.dehashed.length, 'result(s)');
        }
        if (results.results.snov) {
            console.log('  ✓ Snov:', results.results.snov.length, 'result(s)');
        }
        
        // Show first email if found
        if (results.aggregated.emails.length > 0) {
            console.log('\n📧 First email found:', results.aggregated.emails[0]);
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Test 4: Domain Search (using class instance)
console.log('\n🌐 Test 4: Domain Search');
console.log('-'.repeat(50));
async function testDomainSearch() {
    try {
        const osint = new OSINTNew();
        console.log('Searching for: example.com');
        const results = await osint.search('example.com', 'domain');
        
        console.log('\n📊 Results Summary:');
        console.log('  Success:', results.success);
        console.log('  Total Records Found:', results.summary.totalRecordsFound);
        
        console.log('\n📦 Aggregated Data:');
        console.log('  Emails:', results.aggregated.emails.slice(0, 3)); // First 3
        console.log('  Domains:', results.aggregated.domains.slice(0, 3));
        
        if (results.results.tavily && results.results.tavily[0]) {
            console.log('\n🔎 Tavily Answer:');
            console.log(' ', results.results.tavily[0].data.answer || 'No answer provided');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Test 5: Invalid Type
console.log('\n❌ Test 5: Invalid Type Handling');
console.log('-'.repeat(50));
async function testInvalidType() {
    try {
        console.log('Attempting search with invalid type: "invalid"');
        const results = await osintSearch('test', 'invalid');
        
        console.log('Success:', results.success);
        console.log('Error:', results.error);
        console.log('Supported types:', results.supportedTypes);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Test 6: Company Search
console.log('\n🏢 Test 6: Company Search');
console.log('-'.repeat(50));
async function testCompanySearch() {
    try {
        console.log('Searching for: Microsoft');
        const results = await osintSearch('Microsoft', 'company');
        
        console.log('\n📊 Results Summary:');
        console.log('  Success:', results.success);
        console.log('  Successful Calls:', results.summary.successfulCalls);
        
        console.log('\n📦 Aggregated Data:');
        console.log('  Domains found:', results.aggregated.domains.length);
        console.log('  Companies found:', results.aggregated.companies.length);
        
        if (results.aggregated.domains.length > 0) {
            console.log('  Sample domains:', results.aggregated.domains.slice(0, 3));
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Test 7: Response Structure
console.log('\n📐 Test 7: Response Structure Validation');
console.log('-'.repeat(50));
async function testResponseStructure() {
    try {
        const results = await osintSearch('test@example.com', 'email');
        
        console.log('✓ Has success field:', 'success' in results);
        console.log('✓ Has query field:', 'query' in results);
        console.log('✓ Has type field:', 'type' in results);
        console.log('✓ Has timestamp field:', 'timestamp' in results);
        console.log('✓ Has summary object:', 'summary' in results);
        console.log('✓ Has results object:', 'results' in results);
        console.log('✓ Has aggregated object:', 'aggregated' in results);
        
        console.log('\n✓ Summary has all fields:', 
            'totalAPICalls' in results.summary &&
            'successfulCalls' in results.summary &&
            'failedCalls' in results.summary &&
            'totalRecordsFound' in results.summary
        );
        
        console.log('✓ Aggregated has all arrays:',
            Array.isArray(results.aggregated.emails) &&
            Array.isArray(results.aggregated.names) &&
            Array.isArray(results.aggregated.phones) &&
            Array.isArray(results.aggregated.domains)
        );
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Run all tests
async function runAllTests() {
    console.log('\n🚀 Starting all tests...\n');
    
    await testEmailSearch();
    
    console.log('\n' + '='.repeat(50));
    await testDomainSearch();
    
    console.log('\n' + '='.repeat(50));
    await testInvalidType();
    
    console.log('\n' + '='.repeat(50));
    await testCompanySearch();
    
    console.log('\n' + '='.repeat(50));
    await testResponseStructure();
    
    console.log('\n' + '='.repeat(50));
    console.log('\n✅ All tests completed!\n');
}

// Uncomment to run tests
// runAllTests();

// Export for use in other files
export {
    testEmailSearch,
    testDomainSearch,
    testInvalidType,
    testCompanySearch,
    testResponseStructure,
    runAllTests
};

// Quick usage examples
console.log('\n📚 Quick Usage Examples:');
console.log('-'.repeat(50));
console.log(`
// Example 1: Search by email
const results = await osintSearch('john@example.com', 'email');
console.log(results.aggregated.emails);

// Example 2: Search by domain
const results = await osintSearch('example.com', 'domain');
console.log(results.summary.totalRecordsFound);

// Example 3: Search by company
const results = await osintSearch('Acme Corp', 'company');
console.log(results.aggregated.domains);

// Example 4: Using class instance
const osint = new OSINTNew();
const results = await osint.search('test@example.com', 'email');

// Example 5: Check if type is valid
if (OSINTNew.isValidType('email')) {
    const results = await osintSearch('test@example.com', 'email');
}
`);

console.log('\n' + '='.repeat(50));
console.log('💡 To run tests, uncomment: runAllTests()');
console.log('='.repeat(50) + '\n');
