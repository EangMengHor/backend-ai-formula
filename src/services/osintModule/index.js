/**
 * OSINT Module Main Entry Point
 * Open Source Intelligence gathering system with multiple API integrations and vectorization
 */

import OSINTCore from './OSINTCore.js';
import OSINTTest, { runQuickOSINTTest, runFullOSINTTest } from './OSINTTest.js';

/**
 * Main OSINT class export
 */
export { OSINTCore };

/**
 * Testing utilities
 */
export { OSINTTest, runQuickOSINTTest, runFullOSINTTest };

/**
 * Simple factory function to create OSINT instances
 * @param {Object} config - Configuration options
 * @returns {OSINTCore} Configured OSINT instance
 */
export function createOSINT(config = {}) {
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
        indexName: "osint-quick",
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
 * OSINT with vectorization for chat integration
 * @param {string} target - Target for intelligence gathering
 * @param {string} namespace - Vector store namespace
 * @param {Object} options - Additional options
 * @returns {Object} Intelligence results with vectorization
 */
export async function osintForChat(target, namespace, options = {}) {
    const osint = new OSINTCore({
        indexName: "osint-chat",
        namespace: namespace,
        ...options
    });
    
    return await osint.gatherIntelligence(target, {
        includePersonal: true,
        includeCompany: true,
        includeSocial: true,
        includeContacts: true,
        includeWebPresence: true,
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
        indexName: "osint-chat",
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
        indexName: "osint-chat",
        namespace: namespace
    });
    
    return await osint.addToVectorStore(textData, metadata);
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
    
    quickSearch: `
// Quick search without configuration
import { quickOSINTSearch } from './osintModule/index.js';

const result = await quickOSINTSearch('Tim Cook', {
    deepAnalysis: true
});
console.log(result.report);
`,
    
    chatIntegration: `
// For chat integration with vectorization
import { osintForChat, queryOSINTData } from './osintModule/index.js';

// Gather and vectorize intelligence
await osintForChat('Jeff Bezos', 'chat-session-123');

// Query the vectorized data later
const results = await queryOSINTData('Amazon CEO background', 'chat-session-123');
console.log(results);
`,
    
    testing: `
// Run tests to validate functionality
import { runQuickOSINTTest, runFullOSINTTest } from './osintModule/index.js';

// Quick test
const quickResult = await runQuickOSINTTest('Mark Zuckerberg');
console.log(quickResult);

// Full test suite
const fullResult = await runFullOSINTTest('Bill Gates');
console.log(fullResult.report);
`
};

/**
 * Configuration guide for API keys
 */
export const API_KEY_GUIDE = {
    required: [
        'OPENAI_API_KEY - Required for AI processing and query enhancement',
        'PERPLEXITY_API_KEY - Required for web search and intelligence gathering',
        'PINECONE_API_KEY - Required for vector storage and retrieval'
    ],
    available: [
        'PEOPLES_DATA_LAB_API_KEY - For people search and contact information',
        'DEHASHED_API_KEY - For credential and breach data search',
        'SNOV_USER_ID - For Snov email finding (with SNOV_SECRET_KEY)',
        'SNOV_SECRET_KEY - For Snov email finding (with SNOV_USER_ID)',
        'PROSPECTING_TOOLKIT_API_KEY - For social media profile discovery'
    ],
    optional: [
        'DEHASHED_USERNAME - For Dehashed searches (defaults to "default")',
        'FIRECRAWL_API_KEY - For web scraping (already configured in system)'
    ],
    setup: `
Add these to your environment variables:
export OPENAI_API_KEY="your-openai-key"
export PERPLEXITY_API_KEY="your-perplexity-key" 
export PINECONE_API_KEY="your-pinecone-key"

# Available API integrations
export PEOPLES_DATA_LAB_API_KEY="your-pdl-key"
export DEHASHED_API_KEY="your-dehashed-key"
export SNOV_USER_ID="your-snov-user-id"
export SNOV_SECRET_KEY="your-snov-secret-key"
export PROSPECTING_TOOLKIT_API_KEY="your-pt-key"
`
};

// Default export
export default OSINTCore; 