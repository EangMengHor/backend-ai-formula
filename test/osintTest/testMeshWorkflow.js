/**
 * Test the OSINT Mesh Workflow
 * Demonstrates the phased approach to OSINT gathering
 */

import { OSINTMeshWorkflow, osintMeshSearch } from '../../src/services/osintModule/OSINTMeshWorkflow.js';

console.log('\n' + '🌐'.repeat(40));
console.log('OSINT MESH WORKFLOW - DEMO & TEST');
console.log('🌐'.repeat(40) + '\n');

// Test data - use ONE of these at a time
const TEST_INPUTS = {
    email: 'john.doe@example.com',
    phone: '+1234567890',
    name: 'John Doe',
    username: 'johndoe123'
};

// ============================================================================
// Test 1: Email-based Mesh Search
// ============================================================================

async function testEmailMesh() {
    console.log('\n' + '='.repeat(80));
    console.log('TEST 1: Email-based Mesh Workflow');
    console.log('='.repeat(80));
    
    const result = await osintMeshSearch(TEST_INPUTS.email, 'email');
    
    displayResults(result);
}

// ============================================================================
// Test 2: Phone-based Mesh Search
// ============================================================================

async function testPhoneMesh() {
    console.log('\n' + '='.repeat(80));
    console.log('TEST 2: Phone-based Mesh Workflow');
    console.log('='.repeat(80));
    
    const result = await osintMeshSearch(TEST_INPUTS.phone, 'phone');
    
    displayResults(result);
}

// ============================================================================
// Test 3: Name-based Mesh Search
// ============================================================================

async function testNameMesh() {
    console.log('\n' + '='.repeat(80));
    console.log('TEST 3: Name-based Mesh Workflow');
    console.log('='.repeat(80));
    
    const result = await osintMeshSearch(TEST_INPUTS.name, 'name');
    
    displayResults(result);
}

// ============================================================================
// Test 4: Username-based Mesh Search
// ============================================================================

async function testUsernameMesh() {
    console.log('\n' + '='.repeat(80));
    console.log('TEST 4: Username-based Mesh Workflow');
    console.log('='.repeat(80));
    
    const result = await osintMeshSearch(TEST_INPUTS.username, 'username');
    
    displayResults(result);
}

// ============================================================================
// Display Results
// ============================================================================

function displayResults(result) {
    if (!result.success) {
        console.log('\n❌ Search Failed:', result.error);
        return;
    }
    
    console.log('\n' + '✅ SEARCH COMPLETED SUCCESSFULLY'.repeat(1));
    console.log('='.repeat(80));
    
    // Summary
    console.log('\n📊 SUMMARY');
    console.log('-'.repeat(80));
    console.log(`Duration: ${result.duration}`);
    console.log(`API Calls Made: ${result.totalAPICalls}`);
    console.log(`\nData Discovered:`);
    console.log(`  📧 Emails: ${result.summary.totalEmails}`);
    console.log(`  📱 Phones: ${result.summary.totalPhones}`);
    console.log(`  👤 Names: ${result.summary.totalNames}`);
    console.log(`  🔑 Usernames: ${result.summary.totalUsernames}`);
    console.log(`  🌐 Domains: ${result.summary.totalDomains}`);
    console.log(`  🏢 Companies: ${result.summary.totalCompanies}`);
    console.log(`  ⚠️  Data Breaches: ${result.summary.totalDataBreaches}`);
    
    // Knowledge Cards
    console.log('\n\n🎴 KNOWLEDGE CARDS');
    console.log('='.repeat(80));
    
    result.knowledgeCards.forEach((card, index) => {
        displayKnowledgeCard(card, index + 1);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('✨ Test Complete\n');
}

function displayKnowledgeCard(card, index) {
    console.log(`\n📋 Card ${index}: ${card.type.toUpperCase()}`);
    console.log(`   Confidence: ${card.confidence}`);
    console.log('-'.repeat(80));
    
    switch (card.type) {
        case 'person':
            displayPersonCard(card.data);
            break;
        case 'contact_info':
            displayContactCard(card.data);
            break;
        case 'digital_footprint':
            displayFootprintCard(card.data);
            break;
        case 'company':
            displayCompanyCard(card.data);
            break;
    }
}

function displayPersonCard(data) {
    console.log(`\n👤 PRIMARY IDENTITY`);
    console.log(`   Name: ${data.primaryName}`);
    console.log(`   Verified by ${data.totalSources} source(s)`);
    
    if (data.alternateNames && data.alternateNames.length > 0) {
        console.log(`\n   Alternate Names:`);
        data.alternateNames.slice(0, 3).forEach(name => {
            console.log(`     - ${name}`);
        });
    }
    
    if (data.employment && data.employment.length > 0) {
        console.log(`\n💼 EMPLOYMENT`);
        data.employment.slice(0, 3).forEach(job => {
            console.log(`   ${job.position || 'Position unknown'} at ${job.company}`);
            if (job.domain) console.log(`   Domain: ${job.domain}`);
        });
    }
    
    if (data.dataBreaches && data.dataBreaches.length > 0) {
        console.log(`\n⚠️  DATA BREACHES (${data.dataBreaches.length} found)`);
        data.dataBreaches.slice(0, 3).forEach(breach => {
            console.log(`   - ${breach.source}`);
            console.log(`     Exposed: ${breach.exposedData.join(', ')}`);
        });
        if (data.dataBreaches.length > 3) {
            console.log(`   ... and ${data.dataBreaches.length - 3} more breaches`);
        }
    }
}

function displayContactCard(data) {
    if (data.emails && data.emails.length > 0) {
        console.log(`\n📧 EMAIL ADDRESSES (${data.emails.length} found)`);
        data.emails.slice(0, 5).forEach((item, idx) => {
            const verified = item.verified ? '✓' : '○';
            console.log(`   ${idx + 1}. ${verified} ${item.email}`);
            console.log(`      Found in ${item.sources} source(s)`);
        });
        if (data.emails.length > 5) {
            console.log(`   ... and ${data.emails.length - 5} more emails`);
        }
    }
    
    if (data.phones && data.phones.length > 0) {
        console.log(`\n📱 PHONE NUMBERS (${data.phones.length} found)`);
        data.phones.slice(0, 5).forEach((item, idx) => {
            const verified = item.verified ? '✓' : '○';
            console.log(`   ${idx + 1}. ${verified} ${item.phone}`);
            console.log(`      Found in ${item.sources} source(s)`);
        });
        if (data.phones.length > 5) {
            console.log(`   ... and ${data.phones.length - 5} more phones`);
        }
    }
    
    if (data.addresses && data.addresses.length > 0) {
        console.log(`\n🏠 ADDRESSES (${data.addresses.length} found)`);
        data.addresses.slice(0, 3).forEach((address, idx) => {
            console.log(`   ${idx + 1}. ${address}`);
        });
    }
}

function displayFootprintCard(data) {
    if (data.usernames && data.usernames.length > 0) {
        console.log(`\n🔑 USERNAMES (${data.usernames.length} found)`);
        data.usernames.slice(0, 10).forEach((username, idx) => {
            console.log(`   ${idx + 1}. ${username}`);
        });
    }
    
    if (data.linkedinProfiles && data.linkedinProfiles.length > 0) {
        console.log(`\n💼 LINKEDIN PROFILES`);
        data.linkedinProfiles.forEach((url, idx) => {
            console.log(`   ${idx + 1}. ${url}`);
        });
    }
    
    if (data.domains && data.domains.length > 0) {
        console.log(`\n🌐 ASSOCIATED DOMAINS (${data.domains.length} found)`);
        data.domains.slice(0, 10).forEach((domain, idx) => {
            console.log(`   ${idx + 1}. ${domain}`);
        });
    }
}

function displayCompanyCard(data) {
    console.log(`\n🏢 COMPANY: ${data.name}`);
    if (data.domain) console.log(`   Domain: ${data.domain}`);
    if (data.position) console.log(`   Position: ${data.position}`);
    if (data.locality) console.log(`   Location: ${data.locality}`);
    if (data.emailCount) console.log(`   Known Emails: ${data.emailCount}`);
}

// ============================================================================
// Interactive Menu
// ============================================================================

function displayMenu() {
    console.log('\n🎯 SELECT TEST TO RUN:');
    console.log('='.repeat(80));
    console.log('1. Email-based Mesh Search');
    console.log('2. Phone-based Mesh Search');
    console.log('3. Name-based Mesh Search');
    console.log('4. Username-based Mesh Search');
    console.log('5. Run All Tests');
    console.log('='.repeat(80));
}

// ============================================================================
// Main Runner
// ============================================================================

(async function main() {
    // Change this to test different inputs
    const TEST_TO_RUN = 1; // 1=Email, 2=Phone, 3=Name, 4=Username, 5=All
    
    displayMenu();
    console.log(`\n▶️  Running Test ${TEST_TO_RUN}...\n`);
    
    try {
        switch (TEST_TO_RUN) {
            case 1:
                await testEmailMesh();
                break;
            case 2:
                await testPhoneMesh();
                break;
            case 3:
                await testNameMesh();
                break;
            case 4:
                await testUsernameMesh();
                break;
            case 5:
                await testEmailMesh();
                await testPhoneMesh();
                await testNameMesh();
                await testUsernameMesh();
                break;
            default:
                console.log('❌ Invalid test selection');
        }
    } catch (error) {
        console.error('\n❌ TEST FAILED:', error);
        console.error(error.stack);
    }
})();
