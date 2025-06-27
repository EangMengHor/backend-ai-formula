#!/usr/bin/env node

/**
 * OSINT Module Test Script
 * Run from terminal: node test/osint.test.js [test-type] [target]
 * 
 * Test Types:
 * - quick: Quick OSINT test
 * - comprehensive: Full comprehensive intelligence gathering
 * - progress: Test progress tracking functionality
 * - cache: Test caching functionality
 * - parallel: Test parallel processing capabilities
 * 
 * Examples:
 * node test/osint.test.js quick "Elon Musk"
 * node test/osint.test.js comprehensive "Tim Cook"
 * node test/osint.test.js progress "Jeff Bezos"
 * node test/osint.test.js cache "Mark Zuckerberg"
 * node test/osint.test.js parallel
 */

import { 
    createOSINT, 
    comprehensiveOSINTSearch, 
    trackOSINTProgress, 
    getOSINTResults,
    cancelOSINTJob,
    clearOSINTCache 
} from '../src/services/osintModule/index.js';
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
    console.log('Usage: node test/osint.test.js [test-type] [target]');
    console.log('');
    console.log('Test Types:');
    console.log('  quick         - Quick OSINT test (default)');
    console.log('  comprehensive - Full comprehensive intelligence gathering');
    console.log('  progress      - Test progress tracking functionality');
    console.log('  cache         - Test caching functionality');
    console.log('  parallel      - Test parallel processing capabilities');
    console.log('  config        - Show Redis and API configuration status');
    console.log('');
    console.log('Examples:');
    console.log('  node test/osint.test.js quick "Elon Musk"');
    console.log('  node test/osint.test.js comprehensive "Tim Cook"');
    console.log('  node test/osint.test.js progress "Jeff Bezos"');
    console.log('  node test/osint.test.js cache "Mark Zuckerberg"');
    console.log('  node test/osint.test.js parallel');
    console.log('  node test/osint.test.js config');
    console.log('');
}

function checkConfiguration() {
    logSection('Redis OSINT Configuration Status');
    
    const requiredKeys = {
        'OPENAI_API_KEY': envVariables.OPENAI_API_KEY,
        'PERPLEXITY_API_KEY': envVariables.PERPLEXITY_API_KEY,
        'PINECONE_API_KEY': envVariables.PINECONE_API_KEY,
        'REDIS_CONNECTION_STRING': envVariables.REDIS_CONNECTION_STRING
    };
    
    const optionalKeys = {
        'PEOPLES_DATA_LAB_API_KEY': envVariables.PEOPLES_DATA_LAB_API_KEY,
        'DEHASHED_API_KEY': envVariables.DEHASHED_API_KEY,
        'SNOV_USER_ID': envVariables.SNOV_USER_ID,
        'SNOV_SECRET_KEY': envVariables.SNOV_SECRET_KEY,
        'PROSPECTING_TOOLKIT_API_KEY': envVariables.PROSPECTING_TOOLKIT_API_KEY
    };
    
    console.log('Required APIs and Services:');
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
    
    // Redis-specific information
    if (envVariables.REDIS_CONNECTION_STRING) {
        console.log('\n💡 Redis Features Enabled:');
        console.log('  - Intelligent caching and deduplication');
        console.log('  - Real-time progress tracking');
        console.log('  - Job persistence across restarts');
        console.log('  - Parallel processing capabilities');
        console.log('  - Load balancing support');
    } else {
        log('\n❌ Redis not configured - advanced features unavailable', 'red');
    }
}

async function runQuickTest(target = 'Elon Musk') {
    logHeader(`Quick OSINT Test - Target: ${target}`);
    
    try {
        const startTime = Date.now();
        
        log('🚀 Starting quick OSINT test...', 'cyan');
        
        const osint = createOSINT({
            userId: 'test-user',
            sessionId: `quick-test-${Date.now()}`,
            cacheExpiry: 60 * 60 // 1 hour for testing
        });

        const result = await osint.gatherIntelligence(target, {
            includePersonal: true,
            includeCompany: true,
            includeSocial: true,
            includeContacts: false, // Skip to avoid rate limits in testing
            includeWebPresence: true,
            includeFinancial: false,
            includeNews: false,
            includeEducation: false,
            vectorize: true,
            deepAnalysis: false
        });

        const duration = Date.now() - startTime;
        
        if (result.success) {
            log('✅ Quick OSINT test PASSED', 'green');
            console.log(`Target: ${result.target}`);
            console.log(`Job ID: ${result.jobId}`);
            console.log(`Cached: ${result.cached ? 'Yes' : 'No'}`);
            console.log(`Sources found: ${result.data.citations.length}`);
            console.log(`Personal info fields: ${Object.keys(result.data.personalInfo).length}`);
            console.log(`Company info fields: ${Object.keys(result.data.companyInfo).length}`);
            console.log(`Social profiles: ${Object.keys(result.data.socialProfiles).length}`);
            console.log(`Web presence: ${result.data.webPresence.length}`);
            console.log(`Vectorized: ${result.vectorized ? 'Yes' : 'No'}`);
            console.log(`Duration: ${duration}ms`);
            
            if (result.phases) {
                console.log('\nPhase Results:');
                result.phases.forEach(phase => {
                    const status = phase.completed ? '✅' : '❌';
                    const color = phase.completed ? 'green' : 'red';
                    log(`  ${status} ${phase.name}`, color);
                    if (phase.data) {
                        console.log(`     ${JSON.stringify(phase.data)}`);
                    }
                    if (phase.error) {
                        log(`     Error: ${phase.error}`, 'red');
                    }
                });
            }
        } else {
            log('❌ Quick OSINT test FAILED', 'red');
            console.log(`Error: ${result.error}`);
        }
        
        return result;
    } catch (error) {
        log('❌ Quick OSINT test ERROR', 'red');
        console.error(error.message);
        return { success: false, error: error.message };
    }
}

async function runComprehensiveTest(target = 'Tim Cook') {
    logHeader(`Comprehensive OSINT Test - Target: ${target}`);
    
    try {
        const startTime = Date.now();
        
        log('🚀 Starting comprehensive OSINT test...', 'cyan');
        
        const result = await comprehensiveOSINTSearch(target, {
            includeFinancial: true,
            includeNews: true,
            includeEducation: true,
            deepAnalysis: true,
            config: {
                userId: 'test-user',
                sessionId: `comprehensive-test-${Date.now()}`,
                cacheExpiry: 2 * 60 * 60 // 2 hours for comprehensive data
            }
        });

        const duration = Date.now() - startTime;
        
        if (result.success) {
            log('✅ Comprehensive OSINT test PASSED', 'green');
            
            logSection('Comprehensive Results Summary');
            console.log(`Target: ${result.target}`);
            console.log(`Job ID: ${result.jobId}`);
            console.log(`Cached: ${result.cached ? 'Yes' : 'No'}`);
            console.log(`Duration: ${duration}ms`);
            console.log(`Vectorized: ${result.vectorized ? 'Yes' : 'No'}`);
            
            console.log('\nData Collection Summary:');
            console.log(`  Personal Info: ${Object.keys(result.data.personalInfo).length} fields`);
            console.log(`  Company Info: ${Object.keys(result.data.companyInfo).length} fields`);
            console.log(`  Social Profiles: ${Object.keys(result.data.socialProfiles).length} platforms`);
            console.log(`  Contacts: ${result.data.emailsPhones.length} found`);
            console.log(`  Web Presence: ${result.data.webPresence.length} websites`);
            console.log(`  News Articles: ${result.data.newsArticles.length} mentions`);
            console.log(`  Financial Data: ${Object.keys(result.data.financialData).length} data points`);
            console.log(`  Educational Data: ${Object.keys(result.data.educationalBackground).length} entries`);
            console.log(`  Total Citations: ${result.data.citations.length} sources`);
            
            if (result.phases) {
                logSection('Phase Execution Results');
                result.phases.forEach(phase => {
                    const status = phase.completed ? '✅' : '❌';
                    const color = phase.completed ? 'green' : 'red';
                    log(`${status} ${phase.name} (Weight: ${phase.weight}%)`, color);
                    if (phase.data) {
                        console.log(`   Data: ${JSON.stringify(phase.data)}`);
                    }
                    if (phase.error) {
                        log(`   Error: ${phase.error}`, 'red');
                    }
                });
            }
            
            if (result.data.metadata.confidence) {
                logSection('Data Confidence Assessment');
                Object.entries(result.data.metadata.confidence).forEach(([category, confidence]) => {
                    const color = confidence === 'high' ? 'green' : confidence === 'medium' ? 'yellow' : 'red';
                    log(`  ${category.padEnd(12)}: ${confidence}`, color);
                });
            }
            
            if (result.report && result.report.length > 100) {
                logSection('AI Report Preview');
                console.log(result.report.substring(0, 500) + '...');
            }
            
        } else {
            log('❌ Comprehensive OSINT test FAILED', 'red');
            console.log(`Error: ${result.error}`);
        }
        
        return result;
    } catch (error) {
        log('❌ Comprehensive OSINT test ERROR', 'red');
        console.error(error.message);
        return { success: false, error: error.message };
    }
}

async function testCaching(target = 'Mark Zuckerberg') {
    logHeader(`Caching Test - Target: ${target}`);
    
    try {
        log('🚀 Starting caching test...', 'cyan');
        
        const osint = createOSINT({
            userId: 'test-user',
            sessionId: `cache-test-${Date.now()}`,
            cacheExpiry: 10 * 60 // 10 minutes for testing
        });
        
        // Clear any existing cache
        await clearOSINTCache(target);
        log('🧹 Cleared existing cache', 'yellow');
        
        // First request (should not be cached)
        log('📥 Making first request (no cache)...', 'cyan');
        const startTime1 = Date.now();
        
        const result1 = await osint.gatherIntelligence(target, {
            includePersonal: true,
            includeCompany: true,
            includeSocial: true,
            includeContacts: false,
            includeWebPresence: false,
            vectorize: false,
            deepAnalysis: false
        });
        
        const duration1 = Date.now() - startTime1;
        
        if (result1.success) {
            log(`✅ First request completed in ${duration1}ms (cached: ${result1.cached})`, 'green');
        }
        
        // Second request (should be cached)
        log('📥 Making second request (should be cached)...', 'cyan');
        const startTime2 = Date.now();
        
        const result2 = await osint.gatherIntelligence(target, {
            includePersonal: true,
            includeCompany: true,
            includeSocial: true,
            includeContacts: false,
            includeWebPresence: false,
            vectorize: false,
            deepAnalysis: false
        });
        
        const duration2 = Date.now() - startTime2;
        
        if (result2.success) {
            log(`✅ Second request completed in ${duration2}ms (cached: ${result2.cached})`, 'green');
            
            if (result2.cached && duration2 < duration1) {
                log('✅ Caching working correctly - second request was faster', 'green');
            } else if (!result2.cached) {
                log('⚠️  Second request was not cached', 'yellow');
            }
        }
        
        // Test force refresh
        log('📥 Making third request with force refresh...', 'cyan');
        const startTime3 = Date.now();
        
        const result3 = await osint.gatherIntelligence(target, {
            includePersonal: true,
            includeCompany: true,
            includeSocial: true,
            includeContacts: false,
            includeWebPresence: false,
            vectorize: false,
            deepAnalysis: false,
            forceRefresh: true
        });
        
        const duration3 = Date.now() - startTime3;
        
        if (result3.success) {
            log(`✅ Third request (force refresh) completed in ${duration3}ms (cached: ${result3.cached})`, 'green');
            
            if (!result3.cached) {
                log('✅ Force refresh working correctly - cache was bypassed', 'green');
            }
        }
        
        logSection('Caching Test Summary');
        console.log(`First request (no cache):  ${duration1}ms`);
        console.log(`Second request (cached):   ${duration2}ms`);
        console.log(`Third request (refresh):   ${duration3}ms`);
        
        const speedup = duration1 > 0 ? ((duration1 - duration2) / duration1 * 100).toFixed(1) : 0;
        console.log(`Cache speedup: ${speedup}%`);
        
        return { success: true, cacheSpeedup: speedup };
        
    } catch (error) {
        log('❌ Caching test ERROR', 'red');
        console.error(error.message);
        return { success: false, error: error.message };
    }
}

async function testParallelProcessing() {
    logHeader('Parallel Processing Test');
    
    try {
        log('🚀 Starting parallel processing test...', 'cyan');
        
        const targets = ['Satya Nadella', 'Sundar Pichai', 'Andy Jassy'];
        
        log(`📊 Processing ${targets.length} targets in parallel...`, 'cyan');
        
        const startTime = Date.now();
        
        // Process all targets in parallel
        const promises = targets.map(target => 
            comprehensiveOSINTSearch(target, {
                includeFinancial: false,
                includeNews: false,
                includeEducation: false,
                deepAnalysis: false,
                config: {
                    userId: 'test-user',
                    sessionId: `parallel-test-${target.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}`
                }
            })
        );
        
        const results = await Promise.allSettled(promises);
        const duration = Date.now() - startTime;
        
        logSection('Parallel Processing Results');
        console.log(`Total processing time: ${duration}ms`);
        console.log(`Average per target: ${Math.round(duration / targets.length)}ms`);
        
        let successCount = 0;
        results.forEach((result, index) => {
            const target = targets[index];
            if (result.status === 'fulfilled' && result.value.success) {
                successCount++;
                const data = result.value.data;
                log(`✅ ${target}: ${data.citations.length} sources found`, 'green');
            } else {
                log(`❌ ${target}: Failed`, 'red');
                if (result.reason) {
                    console.log(`   Error: ${result.reason.message}`);
                }
            }
        });
        
        log(`\nParallel processing completed: ${successCount}/${targets.length} successful`, 
             successCount === targets.length ? 'green' : 'yellow');
        
        return { success: true, successRate: successCount / targets.length };
        
    } catch (error) {
        log('❌ Parallel processing test ERROR', 'red');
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
                
            case 'comprehensive':
                checkConfiguration();
                await runComprehensiveTest(target);
                break;
                
            case 'cache':
                checkConfiguration();
                await testCaching(target);
                break;
                
            case 'parallel':
                checkConfiguration();
                await testParallelProcessing();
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