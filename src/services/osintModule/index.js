// /**
//  * OSINT Module Main Entry Point
//  * Comprehensive OSINT system with modular APIs and workflow management
//  */

// // ========== LEGACY EXPORTS (for backward compatibility) ==========
// import OSINTCore from './OSINTCore.js';
// import { newVector } from '../../config/constants.js';

// export { OSINTCore };
// export function createOSINT(config = {}) {
//     return new OSINTCore(config);
// }
// export function createRedisOSINT(config = {}) {
//     return new OSINTCore(config);
// }
// export async function quickOSINTSearch(target, options = {}) {
//     const osint = new OSINTCore({
//         indexName: newVector,
//         namespace: `quick-${Date.now()}`
//     });

//     return await osint.gatherIntelligence(target, {
//         includePersonal: true,
//         includeCompany: true,
//         includeSocial: true,
//         includeContacts: false,
//         includeWebPresence: true,
//         vectorize: true,
//         deepAnalysis: false,
//         ...options
//     });
// }

// // ========== NEW MODULAR SYSTEM EXPORTS ==========

// export { OSINT } from './OSINT.js';
// export { WorkflowOrchestrator } from './WorkflowOrchestrator.js';
// export {
//     OSINTManager,
//     createOSINTManager,
//     quickDomainInvestigation,
//     quickEmailInvestigation,
//     quickCompanyInvestigation
// } from './OSINTManager.js';
// export {
//     OSINTExamples,
//     quickInvestigateDomain,
//     quickInvestigateEmail,
//     quickInvestigateCompany
// } from './OSINTExamples.js';

// // ========== CONVENIENCE EXPORTS ==========

// /**
//  * Create a complete OSINT investigation system
//  * @param {Object} config - Configuration object
//  * @returns {OSINTManager} - OSINT Manager instance
//  */
// export function createOSINTInvestigator(config) {
//     return createOSINTManager(config);
// }

// /**
//  * Start a quick investigation workflow
//  * @param {string} type - Investigation type (domain, email, company, person, linkedin, phone, username)
//  * @param {any} value - Value to investigate
//  * @param {Object} config - Configuration object
//  * @returns {Promise<string>} - Workflow ID
//  */
// export async function startInvestigation(type, value, config) {
//     const manager = createOSINTManager(config);

//     switch (type) {
//         case 'domain':
//             return await manager.investigateDomain(value);
//         case 'email':
//             return await manager.investigateEmail(value);
//         case 'company':
//             return await manager.investigateCompany(value);
//         case 'person':
//             return await manager.investigatePerson(value.first, value.last);
//         case 'linkedin':
//             return await manager.investigateLinkedInProfile(value);
//         case 'phone':
//             return await manager.investigatePhone(value);
//         case 'username':
//             return await manager.investigateUsername(value);
//         default:
//             throw new Error(`Unknown investigation type: ${type}`);
//     }
// }

// /**
//  * Execute a single API call
//  * @param {string} apiIntent - API intent (e.g., "snov:domain-search")
//  * @param {any} value - Value to process
//  * @param {Object} config - Configuration object
//  * @returns {Promise<Object>} - API result
//  */
// export async function executeSingleAPI(apiIntent, value, config) {
//     const manager = createOSINTManager(config);
//     return await manager.runSingleTask(apiIntent, value);
// }

// /**
//  * Get all available workflow blueprints
//  * @returns {Object} - Object containing all workflow blueprints
//  */
// export function getWorkflowBlueprints() {
//     const manager = createOSINTManager({
//         sessionId: 'temp',
//         prompt: 'temp',
//         socket: null
//     });

//     return {
//         domain: manager.getWorkflowBlueprint('domain', 'example.com'),
//         email: manager.getWorkflowBlueprint('email', 'user@example.com'),
//         company: manager.getWorkflowBlueprint('company', 'Example Corp'),
//         person: manager.getWorkflowBlueprint('person', { first: 'John', last: 'Doe' }),
//         linkedin: manager.getWorkflowBlueprint('linkedin', 'https://linkedin.com/in/johndoe'),
//         phone: manager.getWorkflowBlueprint('phone', '+1-555-123-4567'),
//         username: manager.getWorkflowBlueprint('username', 'johndoe')
//     };
// }

// /**
//  * Start multiple investigations in parallel
//  * @param {Array} investigations - Array of {type, value} objects
//  * @param {Object} config - Configuration object
//  * @returns {Promise<Array>} - Array of workflow IDs
//  */
// export async function startBatchInvestigations(investigations, config) {
//     const manager = createOSINTManager(config);

//     const workflowIds = [];

//     for (const investigation of investigations) {
//         try {
//             const workflowId = await startInvestigation(investigation.type, investigation.value, config);
//             workflowIds.push({
//                 type: investigation.type,
//                 value: investigation.value,
//                 workflowId,
//                 status: 'started'
//             });
//         } catch (error) {
//             workflowIds.push({
//                 type: investigation.type,
//                 value: investigation.value,
//                 workflowId: null,
//                 status: 'failed',
//                 error: error.message
//             });
//         }
//     }

//     return workflowIds;
// }

// /**
//  * Monitor multiple workflows
//  * @param {Array} workflowIds - Array of workflow IDs to monitor
//  * @param {Object} config - Configuration object
//  * @returns {Promise<Array>} - Array of workflow statuses
//  */
// export async function monitorWorkflows(workflowIds, config) {
//     const manager = createOSINTManager(config);

//     const statuses = [];

//     for (const workflowId of workflowIds) {
//         try {
//             const status = await manager.getWorkflowStatus(workflowId);
//             statuses.push({
//                 workflowId,
//                 status,
//                 isCompleted: await manager.isWorkflowCompleted(workflowId)
//             });
//         } catch (error) {
//             statuses.push({
//                 workflowId,
//                 status: 'error',
//                 error: error.message,
//                 isCompleted: false
//             });
//         }
//     }

//     return statuses;
// }

// // ========== ENHANCED LEGACY FUNCTIONS ==========

// /**
//  * Enhanced OSINT search with Redis caching and comprehensive data gathering
//  * @param {string} target - Target for intelligence gathering
//  * @param {Object} options - Search options
//  * @returns {Object} Enhanced intelligence results
//  */
// export async function comprehensiveOSINTSearch(target, options = {}) {
//     const osint = new OSINTCore({
//         indexName: newVector,
//         namespace: `comprehensive-${Date.now()}`,
//         cacheExpiry: 24 * 60 * 60, // 24 hours
//         ...options.config
//     });

//     return await osint.gatherIntelligence(target, {
//         includePersonal: true,
//         includeCompany: true,
//         includeSocial: true,
//         includeContacts: true,
//         includeWebPresence: true,
//         includeFinancial: true,
//         includeNews: true,
//         includeEducation: true,
//         vectorize: true,
//         deepAnalysis: true,
//         comprehensiveMode: true,
//         ...options
//     });
// }

// /**
//  * OSINT with vectorization for chat integration
//  * @param {string} target - Target for intelligence gathering
//  * @param {string} namespace - Vector store namespace
//  * @param {Object} options - Additional options
//  * @returns {Object} Intelligence results with vectorization
//  */
// export async function osintForChat(target, namespace, options = {}) {
//     const osint = new OSINTCore({
//         indexName: newVector,
//         namespace: namespace,
//         cacheExpiry: 12 * 60 * 60, // 12 hours for chat
//         ...options
//     });

//     return await osint.gatherIntelligence(target, {
//         includePersonal: true,
//         includeCompany: true,
//         includeSocial: true,
//         includeContacts: true,
//         includeWebPresence: true,
//         includeFinancial: options.includeFinancial || false,
//         includeNews: options.includeNews || false,
//         includeEducation: options.includeEducation || false,
//         vectorize: true,
//         deepAnalysis: true,
//         ...options
//     });
// }

// // ========== USAGE EXAMPLES ==========

// /*
// // Example 1: New modular system - Simple investigation
// import { startInvestigation } from './index.js';

// const workflowId = await startInvestigation('domain', 'twitter.com', {
//     sessionId: 'session123',
//     prompt: 'investigate domain',
//     socket: socketInstance
// });

// // Example 2: New modular system - Single API call
// import { executeSingleAPI } from './index.js';

// const result = await executeSingleAPI('snov:domain-search', 'twitter.com', {
//     sessionId: 'session123',
//     prompt: 'domain search',
//     socket: socketInstance
// });

// // Example 3: New modular system - Batch investigations
// import { startBatchInvestigations } from './index.js';

// const investigations = [
//     { type: 'domain', value: 'twitter.com' },
//     { type: 'email', value: 'john@twitter.com' },
//     { type: 'company', value: 'Twitter' }
// ];

// const workflowIds = await startBatchInvestigations(investigations, {
//     sessionId: 'session123',
//     prompt: 'batch investigation',
//     socket: socketInstance
// });

// // Example 4: Legacy system - Quick search
// import { quickOSINTSearch } from './index.js';

// const result = await quickOSINTSearch('twitter.com', {
//     includePersonal: true,
//     includeCompany: true
// });

// // Example 5: Get workflow blueprints
// import { getWorkflowBlueprints } from './index.js';

// const blueprints = getWorkflowBlueprints();
// console.log('Available blueprints:', blueprints);
// */

// /**
//  * Cancel active Redis OSINT job
//  * @param {string} jobId - Job ID to cancel
//  * @returns {boolean} Success status
//  */
// export async function cancelOSINTJob(jobId) {
//     const osint = new OSINTCore();
//     return await osint.cancelJob(jobId);
// }

// /**
//  * Clear cache for specific target
//  * @param {string} target - Target to clear cache for
//  * @returns {boolean} Success status
//  */
// export async function clearOSINTCache(target) {
//     const osint = new OSINTCore();
//     return await osint.clearCache(target);
// }

// /**
//  * Example usage and documentation
//  */
// export const OSINT_EXAMPLES = {
//     basicUsage: `
// // Basic OSINT gathering
// import { createOSINT } from './osintModule/index.js';

// const osint = createOSINT({
//     userId: 'user123',
//     sessionId: 'session456'
// });

// const result = await osint.gatherIntelligence('Elon Musk');
// console.log(result.data);
// `,

//     redisEnhancedUsage: `
// // Redis-enhanced OSINT with caching and comprehensive data
// import { createRedisOSINT } from './osintModule/index.js';

// const osint = createRedisOSINT({
//     userId: 'user123',
//     sessionId: 'session456',
//     cacheExpiry: 24 * 60 * 60 // 24 hours
// });

// const result = await osint.gatherIntelligence('Tim Cook', {
//     includePersonal: true,
//     includeCompany: true,
//     includeSocial: true,
//     includeContacts: true,
//     includeWebPresence: true,
//     includeFinancial: true,
//     includeNews: true,
//     includeEducation: true,
//     vectorize: true,
//     deepAnalysis: true,
//     comprehensiveMode: true
// });

// console.log(result.report);
// `,

//     quickSearch: `
// // Quick search without configuration
// import { quickOSINTSearch } from './osintModule/index.js';

// const result = await quickOSINTSearch('Tim Cook', {
//     deepAnalysis: true
// });
// console.log(result.report);
// `,

//     comprehensiveSearch: `
// // Comprehensive search with Redis caching
// import { comprehensiveOSINTSearch } from './osintModule/index.js';

// const result = await comprehensiveOSINTSearch('Jeff Bezos', {
//     includeFinancial: true,
//     includeNews: true,
//     includeEducation: true,
//     deepAnalysis: true
// });

// console.log(\`Found \${result.data.citations.length} sources\`);
// console.log(\`Job ID: \${result.jobId}\`);
// `,

//     chatIntegration: `
// // For chat integration with vectorization
// import { osintForChat, queryOSINTData } from './osintModule/index.js';

// // Gather and vectorize intelligence
// await osintForChat('Jeff Bezos', 'chat-session-123', {
//     useRedis: true,
//     includeFinancial: true,
//     includeNews: true
// });

// // Query the vectorized data later
// const results = await queryOSINTData('Amazon CEO background', 'chat-session-123');
// console.log(results);
// `,

//     progressTracking: `
// // Track progress of Redis OSINT jobs
// import { comprehensiveOSINTSearch, trackOSINTProgress, getOSINTResults } from './osintModule/index.js';

// // Start comprehensive search
// const result = await comprehensiveOSINTSearch('Satya Nadella');
// const jobId = result.jobId;

// // Track progress
// const progress = await trackOSINTProgress(jobId);
// console.log(\`Progress: \${progress.percentage}% - \${progress.message}\`);

// // Get final results
// const finalResults = await getOSINTResults(jobId);
// console.log(finalResults);
// `,

//     cacheManagement: `
// // Cache management
// import { clearOSINTCache, createRedisOSINT } from './osintModule/index.js';

// // Clear cache for specific target
// await clearOSINTCache('Tim Cook');

// // Force refresh (bypass cache)
// const osint = createRedisOSINT();
// const result = await osint.gatherIntelligence('Tim Cook', {
//     forceRefresh: true
// });
// `
// };

// /**
//  * Configuration guide for API keys and Redis
//  */
// export const REDIS_OSINT_GUIDE = {
//     required: [
//         'OPENAI_API_KEY - Required for AI processing and query enhancement',
//         'PERPLEXITY_API_KEY - Required for web search and intelligence gathering',
//         'PINECONE_API_KEY - Required for vector storage and retrieval',
//         'REDIS_CONNECTION_STRING - Required for caching and job queuing'
//     ],
//     available: [
//         'PEOPLES_DATA_LAB_API_KEY - For people search and contact information',
//         'DEHASHED_API_KEY - For credential and breach data search',
//         'SNOV_USER_ID - For Snov email finding (with SNOV_SECRET_KEY)',
//         'SNOV_SECRET_KEY - For Snov email finding (with SNOV_USER_ID)',
//         'PROSPECTING_TOOLKIT_API_KEY - For social media profile discovery'
//     ],
//     redisFeatures: [
//         'Intelligent caching - Avoid duplicate API calls for same targets',
//         'Job queuing - Track progress of long-running intelligence gathering',
//         'Result persistence - Store and retrieve results across sessions',
//         'Load balancing - Distribute processing across multiple instances',
//         'Progress tracking - Real-time updates on gathering progress'
//     ],
//     setup: `
// Add these to your environment variables:
// export OPENAI_API_KEY="your-openai-key"
// export PERPLEXITY_API_KEY="your-perplexity-key"
// export PINECONE_API_KEY="your-pinecone-key"
// export REDIS_CONNECTION_STRING="redis://localhost:6379"

// # Available API integrations
// export PEOPLES_DATA_LAB_API_KEY="your-pdl-key"
// export DEHASHED_API_KEY="your-dehashed-key"
// export SNOV_USER_ID="your-snov-user-id"
// export SNOV_SECRET_KEY="your-snov-secret-key"
// export PROSPECTING_TOOLKIT_API_KEY="your-pt-key"
// `
// };

// /**
//  * Performance comparison between basic and Redis-enhanced OSINT
//  */
// export const PERFORMANCE_COMPARISON = {
//     basicOSINT: {
//         caching: 'None',
//         parallelization: 'Limited',
//         progressTracking: 'No',
//         jobPersistence: 'No',
//         loadBalancing: 'No',
//         bestFor: 'Quick, one-time searches'
//     },
//     redisOSINT: {
//         caching: 'Intelligent Redis caching',
//         parallelization: 'Full parallel processing',
//         progressTracking: 'Real-time progress updates',
//         jobPersistence: 'Jobs survive restarts',
//         loadBalancing: 'Distributed across instances',
//         bestFor: 'Production systems, comprehensive analysis'
//     }
// };

// // Default export
// export default OSINTCore;