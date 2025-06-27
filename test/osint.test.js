#!/usr/bin/env node

/**
 * OSINT Module Test Script
 * Run from terminal: node test-osint.js [test-type] [target]
 * 
 * Test Types:
 * - quick: Quick functionality test
 * - full: Comprehensive test suite
 * - api: Test individual API modules
 * - gather: Test intelligence gathering
 * 
 * Examples:
 * node test-osint.js quick "Elon Musk"
 * node test-osint.js full "Tim Cook"
 * node test-osint.js api
 * node test-osint.js gather "Jeff Bezos"
 */

import { createOSINT, runQuickOSINTTest, runFullOSINTTest, OSINTTest } from '../src/services/osintModule/index.js';
import envVariables from '../src/envConfig.js';

// Console colors for better output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(title) {
    console.log('\n' + '='.repeat(60));
    log(title, 'cyan');
    console.log('='.repeat(60));
}

function logSection(title) {
    console.log('\n' + '-'.repeat(40));
    log(title, 'yellow');
    console.log('-'.repeat(40));
}

function showUsage() {
    logHeader('OSINT Module Test Script');
    console.log('Usage: node test-osint.js [test-type] [target]');
    console.log('');
    console.log('Test Types:');
    console.log('  quick   - Quick functionality test (default)');
    console.log('  full    - Comprehensive test suite');
    console.log('  api     - Test individual API modules');
    console.log('  gather  - Test intelligence gathering');
    console.log('  config  - Show API configuration status');
    console.log('');
    console.log('Examples:');
    console.log('  node test/osint.test.js quick "Elon Musk"');
    console.log('  node test/osint.test.js quick Mark Zuckerberg      # Multi-word names');
    console.log('  node test/osint.test.js full "Tim Cook"');
    console.log('  node test/osint.test.js api');
    console.log('  node test/osint.test.js gather "Jeff Bezos"');
    console.log('  node test/osint.test.js config');
    console.log('');
}

function checkConfiguration() {
    logSection('API Configuration Status');
    
    const requiredKeys = {
        'OPENAI_API_KEY': envVariables.OPENAI_API_KEY,
        'PERPLEXITY_API_KEY': envVariables.PERPLEXITY_API_KEY,
        'PINECONE_API_KEY': envVariables.PINECONE_API_KEY
    };
    
    const optionalKeys = {
        'PEOPLES_DATA_LAB_API_KEY': envVariables.PEOPLES_DATA_LAB_API_KEY,
        'DEHASHED_API_KEY': envVariables.DEHASHED_API_KEY,
        'SNOV_USER_ID': envVariables.SNOV_USER_ID,
        'SNOV_SECRET_KEY': envVariables.SNOV_SECRET_KEY,
        'PROSPECTING_TOOLKIT_API_KEY': envVariables.PROSPECTING_TOOLKIT_API_KEY
    };
    
    console.log('Required APIs:');
    for (const [key, value] of Object.entries(requiredKeys)) {
        const status = value ? '✅ Configured' : '❌ Missing';
        const color = value ? 'green' : 'red';
        const length = value ? value.substring(0, 8) + '...' : 'Not set';
        log(`  ${key.padEnd(25)} ${status} (${length})`, color);
    }
    
    console.log('\nOptional APIs:');
    for (const [key, value] of Object.entries(optionalKeys)) {
        const status = value ? '✅ Configured' : '⚠️  Not configured';
        const color = value ? 'green' : 'yellow';
        const length = value ? value.substring(0, 8) + '...' : 'Not set';
        log(`  ${key.padEnd(25)} ${status} (${length})`, color);
    }
    
    const configuredOptional = Object.values(optionalKeys).filter(Boolean).length;
    console.log('');
    log(`Total configured optional APIs: ${configuredOptional}/${Object.keys(optionalKeys).length}`, 'cyan');
    
    // Additional diagnostics
    if (envVariables.PEOPLES_DATA_LAB_API_KEY) {
        console.log('\n💡 Note: If People\'s Data Lab shows 401 errors, the API key may be invalid or expired');
    }
}

async function runQuickTest(target = 'Elon Musk') {
    logHeader(`Quick OSINT Test - Target: ${target}`);
    
    try {
        const startTime = Date.now();
        const result = await runQuickOSINTTest(target);
        const duration = Date.now() - startTime;
        
        if (result.success) {
            log('✅ Quick test PASSED', 'green');
            console.log(`Target: ${result.target}`);
            console.log(`Sources found: ${result.sourcesFound}`);
            console.log(`Has data: ${result.hasData ? 'Yes' : 'No'}`);
            console.log(`Duration: ${duration}ms`);
        } else {
            log('❌ Quick test FAILED', 'red');
            console.log(`Error: ${result.error}`);
        }
        
        return result;
    } catch (error) {
        log('❌ Quick test ERROR', 'red');
        console.error(error.message);
        return { success: false, error: error.message };
    }
}

async function runFullTest(target = 'Tim Cook') {
    logHeader(`Full OSINT Test Suite - Target: ${target}`);
    
    try {
        const startTime = Date.now();
        const result = await runFullOSINTTest(target);
        const duration = Date.now() - startTime;
        
        logSection('Test Results Summary');
        const summary = result.report.summary;
        
        console.log(`Total Tests: ${summary.totalTests}`);
        log(`Passed: ${summary.passedTests}`, 'green');
        log(`Failed: ${summary.failedTests}`, summary.failedTests > 0 ? 'red' : 'green');
        log(`Pass Rate: ${summary.passRate}`, summary.passRate === '100.00%' ? 'green' : 'yellow');
        console.log(`Duration: ${duration}ms`);
        
        if (result.report.details && result.report.details.length > 0) {
            logSection('Detailed Test Results');
            result.report.details.forEach(test => {
                const status = test.passed ? '✅' : '❌';
                const color = test.passed ? 'green' : 'red';
                log(`${status} ${test.testName}: ${test.message}`, color);
            });
        }
        
        if (result.report.recommendations && result.report.recommendations.length > 0) {
            logSection('Recommendations');
            result.report.recommendations.forEach(rec => {
                if (rec.includes('✅')) {
                    log(rec, 'green');
                } else if (rec.includes('❌')) {
                    log(rec, 'red');
                } else {
                    console.log(rec);
                }
            });
        }
        
        return result;
    } catch (error) {
        log('❌ Full test ERROR', 'red');
        console.error(error.message);
        return { success: false, error: error.message };
    }
}

async function testAPIs(target = 'Mark Zuckerberg') {
    logHeader(`API Module Testing - Target: ${target}`);
    
    try {
        const osint = createOSINT();
        const apiModules = osint.apiModules;
        
        logSection('Testing Individual API Modules');
        
        // Test Perplexity
        try {
            log('Testing Perplexity...', 'cyan');
            const perplexityResult = await apiModules.perplexity.search(target);
            if (perplexityResult && perplexityResult.content) {
                log('✅ Perplexity: Working', 'green');
                console.log(`  Content length: ${perplexityResult.content.length} chars`);
                console.log(`  Citations: ${perplexityResult.citations?.length || 0}`);
            } else {
                log('❌ Perplexity: No data returned', 'red');
            }
        } catch (error) {
            log(`❌ Perplexity: ${error.message}`, 'red');
        }
        
                 // Test People's Data Lab
         try {
             log('Testing People\'s Data Lab...', 'cyan');
             const pdlResult = await apiModules.peoplesDataLab.searchPerson(target);
             if (pdlResult && pdlResult.personalInfo) {
                 log('✅ People\'s Data Lab: Working', 'green');
                 console.log(`  Personal info fields: ${Object.keys(pdlResult.personalInfo).length}`);
                 console.log(`  Emails found: ${pdlResult.emails?.length || 0}`);
             } else if (!apiModules.peoplesDataLab.apiKey) {
                 log('⚠️  People\'s Data Lab: API key not configured', 'yellow');
             } else {
                 log('❌ People\'s Data Lab: No data returned', 'red');
             }
         } catch (error) {
             if (error.response?.status === 401) {
                 log('❌ People\'s Data Lab: Invalid API key (401 Unauthorized)', 'red');
                 console.log('  Please check your PEOPLES_DATA_LAB_API_KEY');
             } else if (error.response?.status === 400) {
                 log('❌ People\'s Data Lab: Bad request (400)', 'red');
                 console.log('  Check API parameters and request format');
             } else if (error.response?.status === 403) {
                 log('❌ People\'s Data Lab: Insufficient credits (403 Forbidden)', 'red');
             } else {
                 log(`❌ People's Data Lab: ${error.message}`, 'red');
                 if (error.response?.data) {
                     console.log('  API Response:', JSON.stringify(error.response.data, null, 2));
                 }
             }
         }
        
        // Test Dehashed
        try {
            log('Testing Dehashed...', 'cyan');
            const dehashedResult = await apiModules.dehashed.searchCredentials(target);
            if (dehashedResult && (dehashedResult.emails || dehashedResult.phones || dehashedResult.usernames)) {
                log('✅ Dehashed: Working', 'green');
                console.log(`  Emails found: ${dehashedResult.emails?.length || 0}`);
                console.log(`  Phones found: ${dehashedResult.phones?.length || 0}`);
                console.log(`  Usernames found: ${dehashedResult.usernames?.length || 0}`);
            } else if (!apiModules.dehashed.apiKey) {
                log('⚠️  Dehashed: API key not configured', 'yellow');
            } else {
                log('❌ Dehashed: No data returned', 'red');
            }
        } catch (error) {
            log(`❌ Dehashed: ${error.message}`, 'red');
        }
        
        // Test Snov
        try {
            log('Testing Snov...', 'cyan');
            const snovResult = await apiModules.snov.findEmails(target);
            if (snovResult && snovResult.emails && snovResult.emails.length > 0) {
                log('✅ Snov: Working', 'green');
                console.log(`  Emails found: ${snovResult.emails.length}`);
            } else if (!apiModules.snov.userId || !apiModules.snov.secretKey) {
                log('⚠️  Snov: Credentials not configured', 'yellow');
            } else {
                log('❌ Snov: No emails found', 'red');
            }
        } catch (error) {
            log(`❌ Snov: ${error.message}`, 'red');
        }
        
        // Test Prospecting Toolkit
        try {
            log('Testing Prospecting Toolkit...', 'cyan');
            const ptResult = await apiModules.prospectingToolkit.searchSocial(target);
            if (ptResult && ptResult.profiles) {
                log('✅ Prospecting Toolkit: Working', 'green');
                console.log(`  Profiles found: ${Object.keys(ptResult.profiles).length}`);
            } else if (!apiModules.prospectingToolkit.apiKey) {
                log('⚠️  Prospecting Toolkit: API key not configured', 'yellow');
            } else {
                log('❌ Prospecting Toolkit: No data returned', 'red');
            }
        } catch (error) {
            log(`❌ Prospecting Toolkit: ${error.message}`, 'red');
        }
        
    } catch (error) {
        log('❌ API testing ERROR', 'red');
        console.error(error.message);
    }
}

async function testGathering(target = 'Jeff Bezos') {
    logHeader(`Intelligence Gathering Test - Target: ${target}`);
    
    try {
        const osint = createOSINT({
            sessionId: `test-${Date.now()}`
        });
        
        log('Starting intelligence gathering...', 'cyan');
        const startTime = Date.now();
        
        const result = await osint.gatherIntelligence(target, {
            includePersonal: true,
            includeCompany: true,
            includeSocial: true,
            includeContacts: true,
            includeWebPresence: true,
            vectorize: true,
            deepAnalysis: false // Skip for faster testing
        });
        
        const duration = Date.now() - startTime;
        
        if (result.success) {
            log('✅ Intelligence gathering SUCCESSFUL', 'green');
            
            logSection('Gathered Data Summary');
            console.log(`Duration: ${duration}ms`);
            console.log(`Session ID: ${result.sessionId}`);
            console.log(`Vectorized: ${result.vectorized ? 'Yes' : 'No'}`);
            
            const data = result.data;
            console.log('\nData collected:');
            console.log(`  Personal info fields: ${Object.keys(data.personalInfo || {}).length}`);
            console.log(`  Company info fields: ${Object.keys(data.companyInfo || {}).length}`);
            console.log(`  Social profiles: ${Object.keys(data.socialProfiles || {}).length}`);
            console.log(`  Contacts: ${data.emailsPhones?.length || 0}`);
            console.log(`  Web presence: ${data.webPresence?.length || 0}`);
            console.log(`  Citations: ${data.citations?.length || 0}`);
            
            if (data.citations && data.citations.length > 0) {
                logSection('Top Sources');
                data.citations.slice(0, 5).forEach((citation, index) => {
                    console.log(`${index + 1}. [${citation.source || 'Unknown'}] ${citation.title || citation.url || 'No title'}`);
                });
            }
            
            if (result.report && result.report.length > 100) {
                logSection('AI Report Preview');
                console.log(result.report.substring(0, 500) + '...');
            }
            
        } else {
            log('❌ Intelligence gathering FAILED', 'red');
            console.log(`Error: ${result.error}`);
        }
        
        return result;
        
    } catch (error) {
        log('❌ Intelligence gathering ERROR', 'red');
        console.error(error.message);
        return { success: false, error: error.message };
    }
}

async function main() {
    const args = process.argv.slice(2);
    const testType = args[0] || 'quick';
    
    // Handle multi-word targets by joining remaining arguments
    let target;
    if (args.length > 2) {
        target = args.slice(1).join(' ');
    } else {
        target = args[1] || 'Elon Musk';
    }
    
    // Show header
    logHeader('OSINT Module Test Script');
    console.log(`Test Type: ${testType}`);
    console.log(`Target: ${target}`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    
    try {
        switch (testType.toLowerCase()) {
            case 'help':
            case '--help':
            case '-h':
                showUsage();
                break;
                
            case 'config':
                checkConfiguration();
                break;
                
            case 'quick':
                checkConfiguration();
                await runQuickTest(target);
                break;
                
            case 'full':
                checkConfiguration();
                await runFullTest(target);
                break;
                
            case 'api':
                checkConfiguration();
                await testAPIs(target);
                break;
                
            case 'gather':
                checkConfiguration();
                await testGathering(target);
                break;
                
            default:
                log(`Unknown test type: ${testType}`, 'red');
                showUsage();
                process.exit(1);
        }
        
        console.log('\n');
        log('Test completed!', 'green');
        
    } catch (error) {
        log('❌ Test script error:', 'red');
        console.error(error);
        process.exit(1);
    }
}

// Run the script
main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
}); 