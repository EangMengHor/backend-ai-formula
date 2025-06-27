/**
 * OSINT Module Main Entry Point
 * Open Source Intelligence gathering system with multiple API integrations and vectorization
 */

import OSINTCore from './OSINTCore.js';
import { newVector } from '../../constants.js';

/**
 * Main OSINT class exports
 */
export { OSINTCore };

/**
 * Simple factory function to create OSINT instances
 * @param {Object} config - Configuration options
 * @returns {OSINTCore} Configured OSINT instance
 */
export function createOSINT(config = {}) {
    return new OSINTCore(config);
}

/**
 * Factory function to create Redis-powered OSINT instances (now the default)
 * @param {Object} config - Configuration options
 * @returns {OSINTCore} Configured Redis OSINT instance
 */
export function createRedisOSINT(config = {}) {
    return new OSINTCore(config);
}

/**
 * Quick OSINT search function for immediate use
 * @param {string} target - Target for intelligence gathering
 * @param {Object} options - Search options
 * @returns {Object} Intelligence results
 */
export async function quickOSINTSearch(target, options = {}) {
    const osint = new OSINTCore({
        indexName: newVector, // Use existing main index
        namespace: `quick-${Date.now()}`
    });
    
    return await osint.gatherIntelligence(target, {
        includePersonal: true,
        includeCompany: true,
        includeSocial: true,
        includeContacts: false, // Skip by default to avoid rate limits
        includeWebPresence: true,
        vectorize: true,
        deepAnalysis: false,
        ...options
    });
}

/**
 * Enhanced OSINT search with Redis caching and comprehensive data gathering
 * @param {string} target - Target for intelligence gathering
 * @param {Object} options - Search options
 * @returns {Object} Enhanced intelligence results
 */
export async function comprehensiveOSINTSearch(target, options = {}) {
    const osint = new OSINTCore({
        indexName: newVector, // Use existing main index instead of "osint-comprehensive"
        namespace: `comprehensive-${Date.now()}`,
        cacheExpiry: 24 * 60 * 60, // 24 hours
        ...options.config
    });
    
    return await osint.gatherIntelligence(target, {
        includePersonal: true,
        includeCompany: true,
        includeSocial: true,
        includeContacts: true,
        includeWebPresence: true,
        includeFinancial: true,
        includeNews: true,
        includeEducation: true,
        vectorize: true,
        deepAnalysis: true,
        comprehensiveMode: true,
        ...options
    });
}

/**
 * OSINT with vectorization for chat integration
 * @param {string} target - Target for intelligence gathering
 * @param {string} namespace - Vector store namespace
 * @param {Object} options - Additional options
 * @returns {Object} Intelligence results with vectorization
 */
export async function osintForChat(target, namespace, options = {}) {
    const osint = new OSINTCore({
        indexName: newVector, // Use existing main index
        namespace: namespace,
        cacheExpiry: 12 * 60 * 60, // 12 hours for chat
        ...options
    });
    
    return await osint.gatherIntelligence(target, {
        includePersonal: true,
        includeCompany: true,
        includeSocial: true,
        includeContacts: true,
        includeWebPresence: true,
        includeFinancial: options.includeFinancial || false,
        includeNews: options.includeNews || false,
        includeEducation: options.includeEducation || false,
        vectorize: true,
        deepAnalysis: true,
        ...options
    });
}

/**
 * Query existing OSINT data from vector store
 * @param {string} query - Search query
 * @param {string} namespace - Vector store namespace
 * @param {number} limit - Maximum results
 * @returns {Object} Search results
 */
export async function queryOSINTData(query, namespace, limit = 10) {
    const osint = new OSINTCore({
        indexName: newVector, // Use existing main index
        namespace: namespace
    });
    
    return await osint.queryIntelligence(query, limit);
}

/**
 * Add intelligence data to vector store
 * @param {string} textData - Text data to add
 * @param {Object} metadata - Associated metadata
 * @param {string} namespace - Vector store namespace
 * @returns {boolean} Success status
 */
export async function addOSINTData(textData, metadata, namespace) {
    const osint = new OSINTCore({
        indexName: newVector, // Use existing main index
        namespace: namespace
    });
    
    return await osint.addToVectorStore(textData, metadata);
}

/**
 * Progress tracking for Redis OSINT jobs
 * @param {string} jobId - Job ID to track
 * @returns {Object} Progress information
 */
export async function trackOSINTProgress(jobId) {
    const osint = new OSINTCore();
    return await osint.getJobProgress(jobId);
}

/**
 * Get results from completed Redis OSINT job
 * @param {string} jobId - Job ID to retrieve results for
 * @returns {Object} Job results
 */
export async function getOSINTResults(jobId) {
    const osint = new OSINTCore();
    return await osint.getJobResults(jobId);
}

/**
 * Cancel active Redis OSINT job
 * @param {string} jobId - Job ID to cancel
 * @returns {boolean} Success status
 */
export async function cancelOSINTJob(jobId) {
    const osint = new OSINTCore();
    return await osint.cancelJob(jobId);
}

/**
 * Clear cache for specific target
 * @param {string} target - Target to clear cache for
 * @returns {boolean} Success status
 */
export async function clearOSINTCache(target) {
    const osint = new OSINTCore();
    return await osint.clearCache(target);
}

/**
 * Example usage and documentation
 */
export const OSINT_EXAMPLES = {
    basicUsage: `
// Basic OSINT gathering
import { createOSINT } from './osintModule/index.js';

const osint = createOSINT({
    userId: 'user123',
    sessionId: 'session456'
});

const result = await osint.gatherIntelligence('Elon Musk');
console.log(result.data);
`,
    
    redisEnhancedUsage: `
// Redis-enhanced OSINT with caching and comprehensive data
import { createRedisOSINT } from './osintModule/index.js';

const osint = createRedisOSINT({
    userId: 'user123',
    sessionId: 'session456',
    cacheExpiry: 24 * 60 * 60 // 24 hours
});

const result = await osint.gatherIntelligence('Tim Cook', {
    includePersonal: true,
    includeCompany: true,
    includeSocial: true,
    includeContacts: true,
    includeWebPresence: true,
    includeFinancial: true,
    includeNews: true,
    includeEducation: true,
    vectorize: true,
    deepAnalysis: true,
    comprehensiveMode: true
});

console.log(result.report);
`,
    
    quickSearch: `
// Quick search without configuration
import { quickOSINTSearch } from './osintModule/index.js';

const result = await quickOSINTSearch('Tim Cook', {
    deepAnalysis: true
});
console.log(result.report);
`,

    comprehensiveSearch: `
// Comprehensive search with Redis caching
import { comprehensiveOSINTSearch } from './osintModule/index.js';

const result = await comprehensiveOSINTSearch('Jeff Bezos', {
    includeFinancial: true,
    includeNews: true,
    includeEducation: true,
    deepAnalysis: true
});

console.log(\`Found \${result.data.citations.length} sources\`);
console.log(\`Job ID: \${result.jobId}\`);
`,
    
    chatIntegration: `
// For chat integration with vectorization
import { osintForChat, queryOSINTData } from './osintModule/index.js';

// Gather and vectorize intelligence
await osintForChat('Jeff Bezos', 'chat-session-123', {
    useRedis: true,
    includeFinancial: true,
    includeNews: true
});

// Query the vectorized data later
const results = await queryOSINTData('Amazon CEO background', 'chat-session-123');
console.log(results);
`,

    progressTracking: `
// Track progress of Redis OSINT jobs
import { comprehensiveOSINTSearch, trackOSINTProgress, getOSINTResults } from './osintModule/index.js';

// Start comprehensive search
const result = await comprehensiveOSINTSearch('Satya Nadella');
const jobId = result.jobId;

// Track progress
const progress = await trackOSINTProgress(jobId);
console.log(\`Progress: \${progress.percentage}% - \${progress.message}\`);

// Get final results
const finalResults = await getOSINTResults(jobId);
console.log(finalResults);
`,

    cacheManagement: `
// Cache management
import { clearOSINTCache, createRedisOSINT } from './osintModule/index.js';

// Clear cache for specific target
await clearOSINTCache('Tim Cook');

// Force refresh (bypass cache)
const osint = createRedisOSINT();
const result = await osint.gatherIntelligence('Tim Cook', {
    forceRefresh: true
});
`
};

/**
 * Configuration guide for API keys and Redis
 */
export const REDIS_OSINT_GUIDE = {
    required: [
        'OPENAI_API_KEY - Required for AI processing and query enhancement',
        'PERPLEXITY_API_KEY - Required for web search and intelligence gathering',
        'PINECONE_API_KEY - Required for vector storage and retrieval',
        'REDIS_CONNECTION_STRING - Required for caching and job queuing'
    ],
    available: [
        'PEOPLES_DATA_LAB_API_KEY - For people search and contact information',
        'DEHASHED_API_KEY - For credential and breach data search',
        'SNOV_USER_ID - For Snov email finding (with SNOV_SECRET_KEY)',
        'SNOV_SECRET_KEY - For Snov email finding (with SNOV_USER_ID)',
        'PROSPECTING_TOOLKIT_API_KEY - For social media profile discovery'
    ],
    redisFeatures: [
        'Intelligent caching - Avoid duplicate API calls for same targets',
        'Job queuing - Track progress of long-running intelligence gathering',
        'Result persistence - Store and retrieve results across sessions',
        'Load balancing - Distribute processing across multiple instances',
        'Progress tracking - Real-time updates on gathering progress'
    ],
    setup: `
Add these to your environment variables:
export OPENAI_API_KEY="your-openai-key"
export PERPLEXITY_API_KEY="your-perplexity-key" 
export PINECONE_API_KEY="your-pinecone-key"
export REDIS_CONNECTION_STRING="redis://localhost:6379"

# Available API integrations
export PEOPLES_DATA_LAB_API_KEY="your-pdl-key"
export DEHASHED_API_KEY="your-dehashed-key"
export SNOV_USER_ID="your-snov-user-id"
export SNOV_SECRET_KEY="your-snov-secret-key"
export PROSPECTING_TOOLKIT_API_KEY="your-pt-key"
`
};

/**
 * Performance comparison between basic and Redis-enhanced OSINT
 */
export const PERFORMANCE_COMPARISON = {
    basicOSINT: {
        caching: 'None',
        parallelization: 'Limited',
        progressTracking: 'No',
        jobPersistence: 'No',
        loadBalancing: 'No',
        bestFor: 'Quick, one-time searches'
    },
    redisOSINT: {
        caching: 'Intelligent Redis caching',
        parallelization: 'Full parallel processing',
        progressTracking: 'Real-time progress updates',
        jobPersistence: 'Jobs survive restarts',
        loadBalancing: 'Distributed across instances',
        bestFor: 'Production systems, comprehensive analysis'
    }
};

// Default export
export default OSINTCore;