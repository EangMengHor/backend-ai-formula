/**
 * Test Snov.io APIs with REAL data to see actual responses
 * 
 * NOTE: Use publicly available information only for testing
 */

import { OSINTNew } from '../../src/services/osintModule/OSINTNew.js';

const osint = new OSINTNew();

console.log('\n🔍 TESTING SNOV.IO WITH REAL DATA');
console.log('='.repeat(80));
console.log('Note: Using publicly available professional information\n');

// Real examples (use publicly known professionals or your own email for testing)
const REAL_TEST_DATA = {
    // Example: Tech company domain
    domain: 'google.com',  // Large company with many employees
    
    // Example: Professional email pattern (won't work with fake data)
    // You could test with your own work email if you want
    email: 'elon@tesla.com',  // Public figure
    
    // Example: Public LinkedIn profile
    // Note: This would need to be a real, public profile
    linkedin: 'https://www.linkedin.com/in/williamhgates/'  // Bill Gates
};

async function testRealData() {
    console.log('📧 Test 1: Real Company Domain');
    console.log('-'.repeat(80));
    try {
        const result = await osint.snovGetDomainEmailsCount(REAL_TEST_DATA.domain);
        console.log(JSON.stringify(result, null, 2));
        
        if (result.result > 0) {
            console.log(`\n✅ SUCCESS! Found ${result.result} emails in this domain`);
        } else if (result.webmail) {
            console.log('\n⚠️ This is marked as webmail domain (personal email provider)');
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
    
    console.log('\n\n📧 Test 2: Professional Email');
    console.log('-'.repeat(80));
    console.log('Note: This likely won\'t return data unless it\'s in Snov\'s database');
    try {
        const result = await osint.snovGetProfileByEmail(REAL_TEST_DATA.email);
        console.log(JSON.stringify(result, null, 2));
        
        if (result.success) {
            console.log('\n✅ SUCCESS! Found profile');
        } else {
            console.log('\n⚠️ No profile found - person not in Snov database');
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
    
    console.log('\n\n💼 Test 3: LinkedIn Profile');
    console.log('-'.repeat(80));
    console.log('Note: Requires public profile with current employment');
    try {
        const result = await osint.snovAddUrlForSearch(REAL_TEST_DATA.linkedin);
        console.log(JSON.stringify(result, null, 2));
        
        if (result.success) {
            console.log('\n✅ SUCCESS! Profile added');
        } else {
            console.log('\n⚠️', result.message || 'Failed to add profile');
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
}

console.log('\n📋 UNDERSTANDING SNOV.IO DATA COVERAGE\n');
console.log('Snov.io is a B2B lead generation tool, NOT a breach database.');
console.log('It specializes in:');
console.log('  ✅ Business emails (company domains)');
console.log('  ✅ LinkedIn professional profiles');
console.log('  ✅ Company employee directories');
console.log('  ✅ Contact information for sales/marketing\n');

console.log('It does NOT have:');
console.log('  ❌ Personal emails (gmail, yahoo, etc.)');
console.log('  ❌ Fake/example data');
console.log('  ❌ Private individuals without public profiles');
console.log('  ❌ Historical breach data\n');

console.log('Comparison with Dehashed:');
console.log('  Dehashed: Breach data (anyone who\'s been in a data breach)');
console.log('  Snov.io: Professional/business data (LinkedIn, company websites)\n');

console.log('='.repeat(80));
console.log('\n🎯 KEY INSIGHT FOR YOUR WORKFLOW:\n');
console.log('Use Snov.io APIs ONLY when:');
console.log('  1. You have a REAL business email (e.g., john@company.com)');
console.log('  2. You have a REAL LinkedIn URL');
console.log('  3. You\'re investigating a REAL company domain');
console.log('  4. You need professional/employment context\n');

console.log('For general OSINT (personal info, breach data, etc.):');
console.log('  → Use Dehashed as PRIMARY source');
console.log('  → Use Tavily for web intelligence');
console.log('  → Use Snov.io only for business/professional enrichment\n');

console.log('='.repeat(80));
console.log('\nRunning tests with real data...\n');

testRealData().then(() => {
    console.log('\n\n' + '='.repeat(80));
    console.log('✨ TESTS COMPLETE');
    console.log('='.repeat(80));
    console.log('\n💡 WORKFLOW RECOMMENDATION:\n');
    console.log('Based on test results, your workflow should:');
    console.log('  1. Always start with Dehashed (works with any data)');
    console.log('  2. Use Tavily for web context (works with any query)');
    console.log('  3. Only call Snov.io IF you find business emails/domains');
    console.log('     in Dehashed results');
    console.log('\nExample flow:');
    console.log('  Input: phone number');
    console.log('  → Dehashed phone search (finds email: john@company.com)');
    console.log('  → Extract domain: company.com');
    console.log('  → NOW call Snov.io to enrich with company info');
    console.log('  → If Dehashed found personal email (gmail), skip Snov.io\n');
}).catch(console.error);
