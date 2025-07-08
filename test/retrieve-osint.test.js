#!/usr/bin/env node

/**
 * OSINT Data Retrieval Script
 * Query and retrieve previously gathered intelligence data
 * 
 * Usage:
 * node retrieve-osint.js query "search terms" [namespace]
 * node retrieve-osint.js session [session-id]
 * node retrieve-osint.js list
 * node retrieve-osint.js summary [namespace]
 * 
 * Examples:
 * node retrieve-osint.js query "Elon Musk background"
 * node retrieve-osint.js query "Tesla CEO" osint-session-123
 * node retrieve-osint.js session test-1704067200000
 * node retrieve-osint.js list
 * node retrieve-osint.js summary
 */

import { queryOSINTData, OSINTCore } from '../src/services/osintModule/index.js';
import { queryPinecone } from '../src/services/pineconeStore.js';
import { Pinecone } from "@pinecone-database/pinecone";
import envVariables from '../src/envConfig.js';
import { newVector, fileDataVector } from '../src/constants.js';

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

// Available Pinecone indexes in the project
const AVAILABLE_INDEXES = {
    main: newVector,                    // "newvector1" - main knowledge index
    fileData: fileDataVector,          // "ai-formula-session-001" - file data index
    personalKnowledge: "personal-knowledge",  // personal knowledge collections
    osintIntelligence: "osint-intelligence"   // OSINT-specific index (may not exist)
};

function showUsage() {
    logHeader('OSINT Data Retrieval Script');
    console.log('Usage: node retrieve-osint.js [command] [arguments]');
    console.log('');
    console.log('Commands:');
    console.log('  query <search-terms> [namespace] [index]  - Search gathered intelligence');
    console.log('  session <session-id> [index]             - Retrieve data by session ID');
    console.log('  list [index]                              - List available namespaces');
    console.log('  summary [namespace] [index]               - Show summary of gathered data');
    console.log('  recent [limit] [index]                    - Show recent intelligence data');
    console.log('  indexes                                   - Show available indexes');
    console.log('  test                                      - Run a test to gather new OSINT data');
    console.log('');
    console.log('Available Indexes:');
    Object.entries(AVAILABLE_INDEXES).forEach(([key, indexName]) => {
        console.log(`  ${key.padEnd(15)} - ${indexName}`);
    });
    console.log('');
    console.log('Examples:');
    console.log('  node test/retrieve-osint.test.js query "Elon Musk background"');
    console.log('  node test/retrieve-osint.test.js query "Tesla CEO" osint-session-123 main');
    console.log('  node test/retrieve-osint.test.js session test-1704067200000 fileData');
    console.log('  node test/retrieve-osint.test.js list main');
    console.log('  node test/retrieve-osint.test.js summary');
    console.log('  node test/retrieve-osint.test.js recent 10 main');
    console.log('  node test/retrieve-osint.test.js indexes');
    console.log('  node test/retrieve-osint.test.js test');
    console.log('');
}

async function showAvailableIndexes() {
    logHeader('Available Pinecone Indexes');
    
    try {
        const pinecone = new Pinecone({
            apiKey: envVariables.PINECONE_API_KEY
        });
        
        const indexes = await pinecone.listIndexes();
        
        if (indexes.indexes && indexes.indexes.length > 0) {
            log('✅ Found the following indexes:', 'green');
            
            console.log('\nConfigured Indexes in Project:');
            Object.entries(AVAILABLE_INDEXES).forEach(([key, indexName]) => {
                const exists = indexes.indexes.some(idx => idx.name === indexName);
                const status = exists ? '✅ Exists' : '❌ Missing';
                const color = exists ? 'green' : 'red';
                log(`  ${key.padEnd(15)} - ${indexName.padEnd(25)} ${status}`, color);
            });
            
            console.log('\nAll Available Indexes:');
            indexes.indexes.forEach(index => {
                console.log(`📁 ${index.name}`);
                if (index.dimension) console.log(`   Dimension: ${index.dimension}`);
                if (index.metric) console.log(`   Metric: ${index.metric}`);
                console.log('');
            });
        } else {
            log('❌ No indexes found', 'yellow');
        }
        
    } catch (error) {
        log('❌ Failed to list indexes:', 'red');
        console.error(error.message);
    }
}

async function runTestOSINT() {
    logHeader('Running Test OSINT Data Gathering');
    
    try {
        const osint = new OSINTCore({
            indexName: newVector, // Use existing main index
            namespace: `test-osint-${Date.now()}`,
            userId: "test-user",
            sessionId: `test-session-${Date.now()}`
        });

        log('🔍 Gathering fresh OSINT data for testing...', 'cyan');
        
        const result = await osint.gatherIntelligence("Tim Cook", {
            includePersonal: true,
            includeCompany: true,
            includeSocial: false,
            includeContacts: false,
            includeWebPresence: false,
            vectorize: true,
            deepAnalysis: false
        });

        if (result.success) {
            log('✅ OSINT data gathering successful!', 'green');
            console.log(`Session ID: ${result.sessionId}`);
            console.log(`Sources found: ${result.data.citations.length}`);
            console.log(`Personal info fields: ${Object.keys(result.data.personalInfo).length}`);
            console.log(`Company info fields: ${Object.keys(result.data.companyInfo).length}`);
            
            if (result.vectorized) {
                log('📊 Data has been vectorized and stored for retrieval', 'green');
                console.log('You can now query this data using:');
                console.log(`  node test/retrieve-osint.test.js query "Tim Cook" ${result.sessionId}`);
            }
        } else {
            log('❌ OSINT data gathering failed:', 'red');
            console.log(`Error: ${result.error}`);
        }
        
    } catch (error) {
        log('❌ Test OSINT gathering failed:', 'red');
        console.error(error.message);
    }
}

async function queryIntelligence(searchTerms, namespace = null, indexKey = 'main', limit = 10) {
    logHeader(`Intelligence Query: "${searchTerms}"`);
    
    const indexName = AVAILABLE_INDEXES[indexKey] || indexKey;
    log(`🗃️ Using index: ${indexName}`, 'cyan');
    
    if (namespace) {
        log(`🔍 Searching in namespace: ${namespace}`, 'cyan');
    } else {
        log('🔍 Searching across all available data', 'cyan');
    }
    
    try {
        let results;
        
        if (namespace) {
            // Query specific namespace using OSINT module
            results = await queryOSINTData(searchTerms, namespace, limit);
        } else {
            // Query using the existing queryPinecone function with proper configuration
            const queryConfig = {
                indexName: indexName,
                embeddingModel: "text-embedding-ada-002"
            };
            
            if (namespace) {
                queryConfig.namespace = namespace;
            }
            
            const pineconeResults = await queryPinecone(searchTerms, limit, queryConfig);
            
            // Format results to match expected structure
            results = {
                success: true,
                results: pineconeResults.map(doc => ({
                    content: doc.pageContent,
                    metadata: doc.metadata,
                    score: doc.score || 0
                })),
                query: searchTerms,
                totalResults: pineconeResults.length
            };
        }
        
        if (results.success && results.results.length > 0) {
            log(`✅ Found ${results.results.length} relevant results`, 'green');
            
            logSection('Search Results');
            
            results.results.forEach((result, index) => {
                console.log(`\n${index + 1}. Relevance Score: ${(result.score * 100).toFixed(1)}%`);
                
                if (result.metadata) {
                    if (result.metadata.sessionId) {
                        console.log(`   Session: ${result.metadata.sessionId}`);
                    }
                    if (result.metadata.timestamp) {
                        console.log(`   Date: ${new Date(result.metadata.timestamp).toLocaleString()}`);
                    }
                    if (result.metadata.source) {
                        console.log(`   Source: ${result.metadata.source}`);
                    }
                    if (result.metadata.chunkIndex !== undefined) {
                        console.log(`   Chunk: ${result.metadata.chunkIndex + 1}/${result.metadata.totalChunks}`);
                    }
                    if (result.metadata.fileName) {
                        console.log(`   File: ${result.metadata.fileName}`);
                    }
                    if (result.metadata.url) {
                        console.log(`   URL: ${result.metadata.url}`);
                    }
                }
                
                console.log(`   Content: ${result.content.substring(0, 300)}${result.content.length > 300 ? '...' : ''}`);
                
                if (index < results.results.length - 1) {
                    console.log('   ' + '-'.repeat(50));
                }
            });
            
        } else {
            log('❌ No results found for your query', 'red');
            console.log('Try:');
            console.log('- Using broader search terms');
            console.log('- Checking different indexes with: node test/retrieve-osint.test.js indexes');
            console.log('- Checking available namespaces with: node test/retrieve-osint.test.js list');
            console.log('- Running new intelligence gathering with: node test/retrieve-osint.test.js test');
        }
        
        return results;
        
    } catch (error) {
        log('❌ Query failed:', 'red');
        console.error(error.message);
        
        if (error.message.includes('404')) {
            console.log('');
            log('💡 Index might not exist. Available options:', 'yellow');
            console.log('- Use a different index: node test/retrieve-osint.test.js query "search" namespace main');
            console.log('- Check available indexes: node test/retrieve-osint.test.js indexes');
        }
        
        return { success: false, error: error.message };
    }
}

async function getSessionData(sessionId, indexKey = 'main') {
    logHeader(`Session Data: ${sessionId}`);
    
    const indexName = AVAILABLE_INDEXES[indexKey] || indexKey;
    log(`🗃️ Using index: ${indexName}`, 'cyan');
    
    try {
        // Query for all data with this session ID using existing infrastructure
        const results = await queryPinecone("*", 50, {
            indexName: indexName,
            embeddingModel: "text-embedding-ada-002"
        }, { sessionId: sessionId });
        
        if (results && results.length > 0) {
            log(`✅ Found ${results.length} records for session ${sessionId}`, 'green');
            
            // Organize results by chunk/type
            const organizedData = {
                personalInfo: [],
                companyInfo: [],
                contacts: [],
                citations: [],
                fileData: [],
                other: []
            };
            
            results.forEach(doc => {
                const content = doc.pageContent;
                const metadata = doc.metadata;
                
                if (content.includes('personalInfo') || content.includes('personal')) {
                    organizedData.personalInfo.push({ content, metadata });
                } else if (content.includes('companyInfo') || content.includes('company')) {
                    organizedData.companyInfo.push({ content, metadata });
                } else if (content.includes('email') || content.includes('phone')) {
                    organizedData.contacts.push({ content, metadata });
                } else if (content.includes('citation') || content.includes('source')) {
                    organizedData.citations.push({ content, metadata });
                } else if (metadata.fileName) {
                    organizedData.fileData.push({ content, metadata });
                } else {
                    organizedData.other.push({ content, metadata });
                }
            });
            
            // Display organized data
            Object.entries(organizedData).forEach(([category, data]) => {
                if (data.length > 0) {
                    logSection(`${category.toUpperCase()} (${data.length} items)`);
                    
                    data.slice(0, 3).forEach((item, index) => { // Show first 3 items
                        console.log(`${index + 1}. ${item.content.substring(0, 200)}${item.content.length > 200 ? '...' : ''}`);
                        if (item.metadata.timestamp) {
                            console.log(`   Gathered: ${new Date(item.metadata.timestamp).toLocaleString()}`);
                        }
                        if (item.metadata.fileName) {
                            console.log(`   File: ${item.metadata.fileName}`);
                        }
                        console.log('');
                    });
                    
                    if (data.length > 3) {
                        console.log(`   ... and ${data.length - 3} more items`);
                    }
                }
            });
            
        } else {
            log('❌ No data found for this session ID', 'red');
            console.log('Available options:');
            console.log('- Check session ID format');
            console.log('- Try different index: node test/retrieve-osint.test.js session <id> fileData');
            console.log('- Use: node test/retrieve-osint.test.js list - to see available namespaces');
        }
        
        return results;
        
    } catch (error) {
        log('❌ Session retrieval failed:', 'red');
        console.error(error.message);
        return null;
    }
}

async function listNamespaces(indexKey = 'main') {
    logHeader('Available Namespaces and Sessions');
    
    const indexName = AVAILABLE_INDEXES[indexKey] || indexKey;
    log(`🗃️ Using index: ${indexName}`, 'cyan');
    
    try {
        const pinecone = new Pinecone({
            apiKey: envVariables.PINECONE_API_KEY
        });
        
        // Get index stats to see available namespaces
        const index = pinecone.Index(indexName);
        const stats = await index.describeIndexStats();
        
        if (stats.namespaces && Object.keys(stats.namespaces).length > 0) {
            log('✅ Found the following namespaces:', 'green');
            
            console.log('\nNamespace Overview:');
            Object.entries(stats.namespaces).forEach(([namespace, info]) => {
                console.log(`📁 ${namespace}`);
                console.log(`   Vectors: ${info.vectorCount || 0}`);
                console.log('');
            });
            
            // Try to get recent sessions by querying for session IDs
            logSection('Recent Sessions');
            try {
                const recentData = await queryPinecone("*", 20, {
                    indexName: indexName,
                    embeddingModel: "text-embedding-ada-002"
                });
                
                const sessions = new Set();
                const collections = new Set();
                
                recentData.forEach(doc => {
                    if (doc.metadata?.sessionId) {
                        sessions.add(doc.metadata.sessionId);
                    }
                    if (doc.metadata?.collectionId) {
                        collections.add(doc.metadata.collectionId);
                    }
                });
                
                if (sessions.size > 0) {
                    console.log('Recent session IDs:');
                    Array.from(sessions).slice(0, 10).forEach(sessionId => {
                        console.log(`🔍 ${sessionId}`);
                    });
                    
                    if (sessions.size > 10) {
                        console.log(`... and ${sessions.size - 10} more sessions`);
                    }
                }
                
                if (collections.size > 0) {
                    console.log('\nCollection IDs:');
                    Array.from(collections).slice(0, 10).forEach(collectionId => {
                        console.log(`📚 ${collectionId}`);
                    });
                    
                    if (collections.size > 10) {
                        console.log(`... and ${collections.size - 10} more collections`);
                    }
                }
                
                if (sessions.size === 0 && collections.size === 0) {
                    console.log('No session IDs or collection IDs found in metadata');
                }
                
            } catch (error) {
                console.log('Could not retrieve session list:', error.message);
            }
            
        } else {
            log('❌ No namespaces found or index is empty', 'yellow');
            console.log('Try:');
            console.log('- Using a different index: node test/retrieve-osint.test.js list fileData');
            console.log('- Gathering some intelligence first with: node test/retrieve-osint.test.js test');
        }
        
    } catch (error) {
        log('❌ Failed to list namespaces:', 'red');
        console.error(error.message);
        
        if (error.message.includes('404')) {
            console.log('');
            log('💡 Index might not exist. Try:', 'yellow');
            console.log('- node test/retrieve-osint.test.js indexes - to see available indexes');
            console.log('- node test/retrieve-osint.test.js list main - to use main index');
            console.log('- node test/retrieve-osint.test.js list fileData - to use file data index');
        }
    }
}

async function showSummary(namespace = null, indexKey = 'main') {
    logHeader('Intelligence Data Summary');
    
    const indexName = AVAILABLE_INDEXES[indexKey] || indexKey;
    log(`🗃️ Using index: ${indexName}`, 'cyan');
    
    try {
        let queryOptions = {
            indexName: indexName,
            embeddingModel: "text-embedding-ada-002"
        };
        
        if (namespace) {
            queryOptions.namespace = namespace;
            log(`📊 Summary for namespace: ${namespace}`, 'cyan');
        } else {
            log('📊 Overall intelligence summary', 'cyan');
        }
        
        // Get sample of data to analyze
        const sampleData = await queryPinecone("*", 50, queryOptions);
        
        if (sampleData && sampleData.length > 0) {
            log(`✅ Analyzing ${sampleData.length} records`, 'green');
            
            const analysis = {
                totalRecords: sampleData.length,
                sessions: new Set(),
                sources: new Set(),
                files: new Set(),
                collections: new Set(),
                timeRange: { earliest: null, latest: null },
                dataTypes: { personal: 0, company: 0, contacts: 0, citations: 0, files: 0, other: 0 }
            };
            
            sampleData.forEach(doc => {
                // Collect session IDs
                if (doc.metadata?.sessionId) {
                    analysis.sessions.add(doc.metadata.sessionId);
                }
                
                // Collect sources
                if (doc.metadata?.source) {
                    analysis.sources.add(doc.metadata.source);
                }
                
                // Collect file names
                if (doc.metadata?.fileName) {
                    analysis.files.add(doc.metadata.fileName);
                }
                
                // Collect collection IDs
                if (doc.metadata?.collectionId) {
                    analysis.collections.add(doc.metadata.collectionId);
                }
                
                // Analyze timestamps
                if (doc.metadata?.timestamp) {
                    const timestamp = new Date(doc.metadata.timestamp);
                    if (!analysis.timeRange.earliest || timestamp < analysis.timeRange.earliest) {
                        analysis.timeRange.earliest = timestamp;
                    }
                    if (!analysis.timeRange.latest || timestamp > analysis.timeRange.latest) {
                        analysis.timeRange.latest = timestamp;
                    }
                }
                
                // Categorize data types
                const content = doc.pageContent?.toLowerCase() || '';
                if (content.includes('personal') || content.includes('name') || content.includes('bio')) {
                    analysis.dataTypes.personal++;
                } else if (content.includes('company') || content.includes('business')) {
                    analysis.dataTypes.company++;
                } else if (content.includes('email') || content.includes('phone')) {
                    analysis.dataTypes.contacts++;
                } else if (content.includes('citation') || content.includes('source')) {
                    analysis.dataTypes.citations++;
                } else if (doc.metadata?.fileName) {
                    analysis.dataTypes.files++;
                } else {
                    analysis.dataTypes.other++;
                }
            });
            
            // Display summary
            logSection('Summary Statistics');
            console.log(`Total Records: ${analysis.totalRecords}`);
            console.log(`Unique Sessions: ${analysis.sessions.size}`);
            console.log(`Unique Collections: ${analysis.collections.size}`);
            console.log(`Data Sources: ${analysis.sources.size}`);
            console.log(`Files: ${analysis.files.size}`);
            
            if (analysis.timeRange.earliest && analysis.timeRange.latest) {
                console.log(`Date Range: ${analysis.timeRange.earliest.toLocaleDateString()} - ${analysis.timeRange.latest.toLocaleDateString()}`);
            }
            
            logSection('Data Types Distribution');
            Object.entries(analysis.dataTypes).forEach(([type, count]) => {
                const percentage = ((count / analysis.totalRecords) * 100).toFixed(1);
                console.log(`${type.padEnd(12)}: ${count.toString().padStart(3)} (${percentage}%)`);
            });
            
            if (analysis.sources.size > 0) {
                logSection('Data Sources');
                Array.from(analysis.sources).forEach(source => {
                    console.log(`📊 ${source}`);
                });
            }
            
            if (analysis.files.size > 0) {
                logSection('Files');
                Array.from(analysis.files).slice(0, 10).forEach(fileName => {
                    console.log(`📄 ${fileName}`);
                });
                if (analysis.files.size > 10) {
                    console.log(`... and ${analysis.files.size - 10} more files`);
                }
            }
            
            if (analysis.sessions.size > 0) {
                logSection('Recent Sessions');
                Array.from(analysis.sessions).slice(-5).forEach(session => {
                    console.log(`🔍 ${session}`);
                });
            }
            
        } else {
            log('❌ No data found', 'yellow');
            console.log('Try:');
            console.log('- Using a different index: node test/retrieve-osint.test.js summary namespace fileData');
            console.log('- Gathering intelligence first with: node test/retrieve-osint.test.js test');
        }
        
    } catch (error) {
        log('❌ Summary generation failed:', 'red');
        console.error(error.message);
    }
}

async function showRecentData(limit = 10, indexKey = 'main') {
    logHeader(`Recent Intelligence Data (${limit} items)`);
    
    const indexName = AVAILABLE_INDEXES[indexKey] || indexKey;
    log(`🗃️ Using index: ${indexName}`, 'cyan');
    
    try {
        const recentData = await queryPinecone("*", limit, {
            indexName: indexName,
            embeddingModel: "text-embedding-ada-002"
        });
        
        if (recentData && recentData.length > 0) {
            log(`✅ Retrieved ${recentData.length} recent records`, 'green');
            
            // Sort by timestamp if available
            const sortedData = recentData.sort((a, b) => {
                const timeA = a.metadata?.timestamp ? new Date(a.metadata.timestamp) : new Date(0);
                const timeB = b.metadata?.timestamp ? new Date(b.metadata.timestamp) : new Date(0);
                return timeB - timeA; // Most recent first
            });
            
            sortedData.forEach((doc, index) => {
                console.log(`\n${index + 1}. ${doc.metadata?.timestamp ? new Date(doc.metadata.timestamp).toLocaleString() : 'No timestamp'}`);
                
                if (doc.metadata?.sessionId) {
                    console.log(`   Session: ${doc.metadata.sessionId}`);
                }
                if (doc.metadata?.source) {
                    console.log(`   Source: ${doc.metadata.source}`);
                }
                if (doc.metadata?.fileName) {
                    console.log(`   File: ${doc.metadata.fileName}`);
                }
                if (doc.metadata?.collectionId) {
                    console.log(`   Collection: ${doc.metadata.collectionId}`);
                }
                
                console.log(`   Content: ${doc.pageContent.substring(0, 150)}${doc.pageContent.length > 150 ? '...' : ''}`);
            });
            
        } else {
            log('❌ No recent data found', 'yellow');
        }
        
    } catch (error) {
        log('❌ Failed to retrieve recent data:', 'red');
        console.error(error.message);
    }
}

async function main() {
    const args = process.argv.slice(2);
    const command = args[0] || 'help';
    
    try {
        switch (command.toLowerCase()) {
            case 'help':
            case '--help':
            case '-h':
                showUsage();
                break;
                
            case 'indexes':
                await showAvailableIndexes();
                break;
                
            case 'test':
                await runTestOSINT();
                break;
                
            case 'query':
                if (!args[1]) {
                    log('❌ Search terms required', 'red');
                    console.log('Usage: node test/retrieve-osint.test.js query "search terms" [namespace] [index]');
                    process.exit(1);
                }
                await queryIntelligence(args[1], args[2], args[3], args[4] ? parseInt(args[4]) : 10);
                break;
                
            case 'session':
                if (!args[1]) {
                    log('❌ Session ID required', 'red');
                    console.log('Usage: node test/retrieve-osint.test.js session <session-id> [index]');
                    process.exit(1);
                }
                await getSessionData(args[1], args[2]);
                break;
                
            case 'list':
                await listNamespaces(args[1]);
                break;
                
            case 'summary':
                await showSummary(args[1], args[2]);
                break;
                
            case 'recent':
                const limit = args[1] ? parseInt(args[1]) : 10;
                await showRecentData(limit, args[2]);
                break;
                
            default:
                log(`❌ Unknown command: ${command}`, 'red');
                showUsage();
                process.exit(1);
        }
        
        console.log('');
        log('Retrieval completed!', 'green');
        
    } catch (error) {
        log('❌ Script error:', 'red');
        console.error(error);
        process.exit(1);
    }
}

// Run the script
main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
}); 