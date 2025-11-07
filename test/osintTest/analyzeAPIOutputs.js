/**
 * OSINT API Output Structure Analyzer
 * 
 * This script calls each working API and documents the output structure
 * so we can understand what data we get and plan the workflow accordingly
 */

import { OSINTNew } from '../../src/services/osintModule/OSINTNew.js';
import fs from 'fs';

const osint = new OSINTNew();

// Test data
const TEST_DATA = {
    email: 'john.doe@example.com',
    domain: 'example.com',
    name: 'John Doe',
    phone: '+1234567890',
    username: 'johndoe123',
    linkedin: 'https://www.linkedin.com/in/johndoe/'
};

const outputStructures = {};

console.log('\n🔍 OSINT API OUTPUT STRUCTURE ANALYZER');
console.log('='.repeat(80));
console.log('Purpose: Understand what data each API returns\n');

// ============================================================================
// DEHASHED API TESTS
// ============================================================================

console.log('\n📊 TESTING DEHASHED API');
console.log('='.repeat(80));

async function testDehashedEmail() {
    console.log('\n1️⃣ Dehashed - Email Search');
    console.log('-'.repeat(80));
    
    const result = await osint.dehashedSearch(`email:${TEST_DATA.email}`);
    
    console.log('Raw Result Structure:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.entries && result.entries.length > 0) {
        console.log('\n📋 Sample Entry (first result):');
        console.log(JSON.stringify(result.entries[0], null, 2));
        
        console.log('\n🔑 Available Fields in Entry:');
        console.log(Object.keys(result.entries[0]).join(', '));
    }
    
    outputStructures.dehashed_email = {
        topLevel: Object.keys(result),
        sampleEntry: result.entries?.[0] || {},
        totalCount: result.count,
        description: 'Dehashed email search returns entries array with breach data'
    };
}

async function testDehashedDomain() {
    console.log('\n\n2️⃣ Dehashed - Domain Search');
    console.log('-'.repeat(80));
    
    const result = await osint.dehashedSearch(`email:@${TEST_DATA.domain}`);
    
    console.log('Total Results:', result.count);
    console.log('Top-level keys:', Object.keys(result).join(', '));
    
    if (result.entries && result.entries.length > 0) {
        console.log('\n📋 First Entry Fields:');
        const entry = result.entries[0];
        Object.keys(entry).forEach(key => {
            console.log(`  - ${key}: ${typeof entry[key]} = ${entry[key] ? 'HAS_VALUE' : 'null'}`);
        });
    }
    
    outputStructures.dehashed_domain = {
        topLevel: Object.keys(result),
        entryStructure: result.entries?.[0] ? Object.keys(result.entries[0]) : [],
        description: 'Returns all emails from a specific domain'
    };
}

async function testDehashedName() {
    console.log('\n\n3️⃣ Dehashed - Name Search');
    console.log('-'.repeat(80));
    
    const result = await osint.dehashedSearch(`name:${TEST_DATA.name}`);
    
    console.log('Total Results:', result.count);
    
    if (result.entries && result.entries.length > 0) {
        console.log('\n🎯 What we can extract from name search:');
        const entry = result.entries[0];
        console.log(`  Email: ${entry.email || 'N/A'}`);
        console.log(`  Phone: ${entry.phone || 'N/A'}`);
        console.log(`  Username: ${entry.username || 'N/A'}`);
        console.log(`  Address: ${entry.address || 'N/A'}`);
    }
    
    outputStructures.dehashed_name = {
        canExtract: ['email', 'phone', 'username', 'address', 'database_name'],
        description: 'Returns person records that can lead to emails, phones, usernames'
    };
}

async function testDehashedPhone() {
    console.log('\n\n4️⃣ Dehashed - Phone Search');
    console.log('-'.repeat(80));
    
    const result = await osint.dehashedSearch(`phone:${TEST_DATA.phone}`);
    
    console.log('Total Results:', result.count);
    
    if (result.entries && result.entries.length > 0) {
        console.log('\n🎯 What we can extract from phone search:');
        const entry = result.entries[0];
        console.log(`  Email: ${entry.email || 'N/A'}`);
        console.log(`  Name: ${entry.name || 'N/A'}`);
        console.log(`  Username: ${entry.username || 'N/A'}`);
        console.log(`  Address: ${entry.address || 'N/A'}`);
    }
    
    outputStructures.dehashed_phone = {
        canExtract: ['email', 'name', 'username', 'address'],
        description: 'Returns records associated with a phone number'
    };
}

async function testDehashedUsername() {
    console.log('\n\n5️⃣ Dehashed - Username Search');
    console.log('-'.repeat(80));
    
    const result = await osint.dehashedSearch(`username:${TEST_DATA.username}`);
    
    console.log('Total Results:', result.count);
    
    if (result.entries && result.entries.length > 0) {
        console.log('\n🎯 What we can extract from username search:');
        const entry = result.entries[0];
        console.log(`  Email: ${entry.email || 'N/A'}`);
        console.log(`  Name: ${entry.name || 'N/A'}`);
        console.log(`  Phone: ${entry.phone || 'N/A'}`);
        console.log(`  Password: ${entry.password ? 'YES' : 'NO'}`);
    }
    
    outputStructures.dehashed_username = {
        canExtract: ['email', 'name', 'phone', 'password'],
        description: 'Returns accounts associated with a username'
    };
}

// ============================================================================
// SNOV.IO API TESTS
// ============================================================================

console.log('\n\n\n📊 TESTING SNOV.IO API');
console.log('='.repeat(80));

async function testSnovProfileByEmail() {
    console.log('\n6️⃣ Snov - Get Profile by Email');
    console.log('-'.repeat(80));
    
    const result = await osint.snovGetProfileByEmail(TEST_DATA.email);
    
    if (result.error) {
        console.log('Error:', result.error);
        outputStructures.snov_profile = { error: result.error };
        return;
    }
    
    console.log('Raw Result:');
    console.log(JSON.stringify(result, null, 2));
    
    console.log('\n🎯 What we can extract:');
    console.log(`  Name: ${result.name || result.firstName + ' ' + result.lastName || 'N/A'}`);
    console.log(`  Company: ${result.company || 'N/A'}`);
    console.log(`  Position: ${result.position || 'N/A'}`);
    console.log(`  LinkedIn: ${result.linkedinUrl || 'N/A'}`);
    console.log(`  Emails: ${result.emails ? result.emails.length : 0}`);
    console.log(`  Social Links: ${result.socialLinks ? Object.keys(result.socialLinks).length : 0}`);
    
    outputStructures.snov_profile = {
        topLevelKeys: Object.keys(result),
        canExtract: ['name', 'firstName', 'lastName', 'company', 'position', 'linkedinUrl', 'emails', 'socialLinks', 'locality', 'country'],
        description: 'Returns professional profile with company and social info'
    };
}

async function testSnovDomainCount() {
    console.log('\n\n7️⃣ Snov - Get Domain Emails Count');
    console.log('-'.repeat(80));
    
    const result = await osint.snovGetDomainEmailsCount(TEST_DATA.domain);
    
    console.log('Raw Result:');
    console.log(JSON.stringify(result, null, 2));
    
    console.log('\n🎯 What we can extract:');
    console.log(`  Email Count: ${result.result || 'N/A'}`);
    console.log(`  Company Name: ${result.companyName || 'N/A'}`);
    
    outputStructures.snov_domain_count = {
        topLevelKeys: Object.keys(result),
        canExtract: ['result (count)', 'companyName'],
        description: 'Returns count of emails in domain (useful for validation)'
    };
}

async function testSnovAddUrl() {
    console.log('\n\n8️⃣ Snov - Add URL for Search');
    console.log('-'.repeat(80));
    
    const result = await osint.snovAddUrlForSearch(TEST_DATA.linkedin);
    
    console.log('Raw Result:');
    console.log(JSON.stringify(result, null, 2));
    
    console.log('\n🎯 What we can extract:');
    console.log('  Top-level keys:', Object.keys(result).join(', '));
    
    outputStructures.snov_add_url = {
        topLevelKeys: Object.keys(result),
        description: 'Adds LinkedIn URL to scraping queue'
    };
}

async function testSnovGetEmailsFromUrl() {
    console.log('\n\n9️⃣ Snov - Get Emails from URL');
    console.log('-'.repeat(80));
    
    const result = await osint.snovGetEmailsFromUrl(TEST_DATA.linkedin);
    
    console.log('Raw Result:');
    console.log(JSON.stringify(result, null, 2));
    
    console.log('\n🎯 What we can extract:');
    if (result.emails) {
        console.log(`  Emails: ${result.emails.length}`);
    }
    if (result.phones) {
        console.log(`  Phones: ${result.phones.length}`);
    }
    console.log(`  Company: ${result.companyName || 'N/A'}`);
    console.log(`  Name: ${result.firstName} ${result.lastName}`);
    
    outputStructures.snov_get_emails = {
        topLevelKeys: Object.keys(result),
        canExtract: ['emails', 'phones', 'firstName', 'lastName', 'companyName', 'position'],
        description: 'Extracts emails and phones from LinkedIn profile'
    };
}

// ============================================================================
// TAVILY API TESTS
// ============================================================================

console.log('\n\n\n📊 TESTING TAVILY API');
console.log('='.repeat(80));

async function testTavilyWebSearch() {
    console.log('\n🔟 Tavily - Web Search');
    console.log('-'.repeat(80));
    
    const result = await osint.tavilyWebSearch(`${TEST_DATA.name} email contact`);
    
    console.log('Raw Result Structure:');
    console.log('Top-level keys:', Object.keys(result).join(', '));
    console.log('Results count:', result.results?.length || 0);
    
    if (result.results && result.results.length > 0) {
        console.log('\n📋 Sample Result Entry:');
        console.log(JSON.stringify(result.results[0], null, 2));
        
        console.log('\n🎯 What we can extract:');
        console.log(`  AI Answer: ${result.answer ? 'YES' : 'NO'}`);
        console.log(`  URLs: ${result.results.length}`);
        console.log(`  Content: ${result.results[0].content ? 'YES' : 'NO'}`);
    }
    
    outputStructures.tavily_search = {
        topLevelKeys: Object.keys(result),
        resultStructure: result.results?.[0] ? Object.keys(result.results[0]) : [],
        canExtract: ['answer (AI summary)', 'results[].url', 'results[].content', 'results[].title'],
        description: 'Returns web search results with AI-generated answer. Can parse content for emails/phones'
    };
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

(async function main() {
    try {
        // Test Dehashed APIs
        await testDehashedEmail();
        await testDehashedDomain();
        await testDehashedName();
        await testDehashedPhone();
        await testDehashedUsername();
        
        // Test Snov.io APIs
        await testSnovProfileByEmail();
        await testSnovDomainCount();
        await testSnovAddUrl();
        await testSnovGetEmailsFromUrl();
        
        // Test Tavily API
        await testTavilyWebSearch();
        
        // Save structured output to file
        console.log('\n\n' + '='.repeat(80));
        console.log('💾 SAVING OUTPUT STRUCTURE DOCUMENTATION');
        console.log('='.repeat(80));
        
        const documentation = {
            generated: new Date().toISOString(),
            testData: TEST_DATA,
            apiStructures: outputStructures,
            summary: {
                totalAPIs: Object.keys(outputStructures).length,
                dehashedAPIs: 5,
                snovAPIs: 4,
                tavilyAPIs: 1
            }
        };
        
        fs.writeFileSync(
            './test/osintTest/api_output_structures.json',
            JSON.stringify(documentation, null, 2)
        );
        
        console.log('\n✅ Documentation saved to: api_output_structures.json');
        
        // Generate workflow suggestions
        generateWorkflowSuggestions();
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error.stack);
    }
})();

// ============================================================================
// WORKFLOW SUGGESTIONS BASED ON OUTPUT STRUCTURES
// ============================================================================

function generateWorkflowSuggestions() {
    console.log('\n\n' + '🎯'.repeat(40));
    console.log('WORKFLOW SUGGESTIONS BASED ON API OUTPUTS');
    console.log('🎯'.repeat(40));
    
    console.log('\n📧 EMAIL INPUT WORKFLOW:');
    console.log('-'.repeat(80));
    console.log('Phase 1:');
    console.log('  1. Dehashed email search → get: names, phones, usernames, addresses');
    console.log('  2. Snov get profile → get: company, position, LinkedIn, social links');
    console.log('  3. Extract domain from email → use for Tavily search');
    console.log('\nPhase 2 (use discoveries from Phase 1):');
    console.log('  - For each phone found → Dehashed phone search');
    console.log('  - For each username found → Dehashed username search + Tavily');
    console.log('  - For each name found → Dehashed name search');
    console.log('  - For domain → Snov domain count + Tavily search');
    console.log('  - For LinkedIn URL → Snov add URL + get emails from URL');
    
    console.log('\n\n📱 PHONE INPUT WORKFLOW:');
    console.log('-'.repeat(80));
    console.log('Phase 1:');
    console.log('  1. Dehashed phone search → get: emails, names, usernames, addresses');
    console.log('\nPhase 2 (use discoveries):');
    console.log('  - For each email found → Dehashed email + Snov profile');
    console.log('  - For each username found → Dehashed username + Tavily');
    console.log('  - For each name found → Dehashed name search');
    
    console.log('\n\n👤 NAME INPUT WORKFLOW:');
    console.log('-'.repeat(80));
    console.log('Phase 1:');
    console.log('  1. Dehashed name search → get: emails, phones, usernames, addresses');
    console.log('  2. Tavily web search → get: web mentions, possible social profiles');
    console.log('\nPhase 2 (use discoveries):');
    console.log('  - For each email found → Dehashed email + Snov profile');
    console.log('  - For each phone found → Dehashed phone search');
    console.log('  - For each username found → Dehashed username + Tavily');
    
    console.log('\n\n🔑 USERNAME INPUT WORKFLOW:');
    console.log('-'.repeat(80));
    console.log('Phase 1:');
    console.log('  1. Dehashed username search → get: emails, names, phones');
    console.log('  2. Tavily web search → get: social profiles, websites');
    console.log('\nPhase 2 (use discoveries):');
    console.log('  - For each email found → Dehashed email + Snov profile');
    console.log('  - For each phone found → Dehashed phone search');
    console.log('  - For each name found → Dehashed name search');
    
    console.log('\n\n🔑 KEY INSIGHTS:');
    console.log('='.repeat(80));
    console.log('✅ Dehashed is the PRIMARY data source - returns the most extractable data');
    console.log('✅ Snov is SECONDARY - good for professional/LinkedIn info');
    console.log('✅ Tavily is SUPPLEMENTARY - good for web context and AI summaries');
    console.log('\n🎯 EXTRACTION PRIORITY:');
    console.log('  1. Emails (most valuable for Phase 2 searches)');
    console.log('  2. Names (second most valuable)');
    console.log('  3. Phones (moderate value)');
    console.log('  4. Usernames (good for social footprint)');
    console.log('  5. Domains (for company intelligence)');
    console.log('\n⚠️  IMPORTANT:');
    console.log('  - Limit Phase 2 searches to top 3-5 results to avoid API overload');
    console.log('  - Deduplicate before each phase');
    console.log('  - Track what has been searched to avoid loops');
    console.log('='.repeat(80) + '\n');
}
