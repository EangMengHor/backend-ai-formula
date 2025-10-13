import axios from "axios";
import envVariables from "../../envConfig.js";

/**
 * OSINTNew - Simplified OSINT Module
 * 
 * Takes a query and type, determines which APIs to call,
 * executes them, and returns structured JSON results.
 * 
 * No workflow storage, no vector store - just pure API orchestration.
 */

export class OSINTNew {
    constructor() {
        // Snov.io token management
        this.snovAccessToken = null;
        this.snovTokenExpiry = null;
    }

    /**
     * Main entry point - takes query and type, returns structured results
     * @param {string} query - The search query (email, domain, name, etc.)
     * @param {string} type - Type of search: 'email', 'domain', 'person', 'phone', 'linkedin', 'company', 'username'
     * @returns {Object} Structured results from all applicable APIs
     */
    async search(query, type) {
        try {
            console.log(`[OSINTNew] Starting search for type: ${type}, query: ${query}`);
            
            // Validate input
            if (!query || !type) {
                throw new Error("Query and type are required");
            }

            // Determine which APIs to call based on type
            const apisToCall = this.determineAPIs(type);
            
            if (apisToCall.length === 0) {
                return {
                    success: false,
                    error: `Unsupported search type: ${type}`,
                    supportedTypes: ['email', 'domain', 'person', 'phone', 'linkedin', 'company', 'username']
                };
            }

            // Execute all API calls in parallel
            const results = await this.executeAPIs(apisToCall, query, type);
            
            // Structure and return results
            return this.structureResults(query, type, results);
            
        } catch (error) {
            console.error(`[OSINTNew] Search failed:`, error.message);
            return {
                success: false,
                query,
                type,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Determine which APIs to call based on search type
     * @param {string} type - Search type
     * @returns {Array} List of API methods to call
     */
    determineAPIs(type) {
        const apiMap = {
            email: [
                { service: 'dehashed', method: 'searchByEmail' },
                { service: 'snov', method: 'getProfileByEmail' }
            ],
            domain: [
                { service: 'dehashed', method: 'searchByDomain' },
                { service: 'tavily', method: 'webSearch' },
                { service: 'snov', method: 'getDomainEmailsCount' }
            ],
            person: [
                { service: 'dehashed', method: 'searchByName' }
            ],
            phone: [
                { service: 'dehashed', method: 'searchByPhone' }
            ],
            linkedin: [
                { service: 'snov', method: 'addUrlForSearch' },
                { service: 'snov', method: 'getEmailsFromUrl' }
            ],
            company: [
                { service: 'snov', method: 'getCompanyDomain' },
                { service: 'tavily', method: 'webSearch' }
            ],
            username: [
                { service: 'tavily', method: 'webSearch' },
                { service: 'dehashed', method: 'searchByUsername' }
            ]
        };

        return apiMap[type] || [];
    }

    /**
     * Execute all API calls in parallel
     * @param {Array} apisToCall - List of APIs to call
     * @param {string} query - Search query
     * @param {string} type - Search type
     * @returns {Array} Results from all API calls
     */
    async executeAPIs(apisToCall, query, type) {
        const promises = apisToCall.map(async (api) => {
            try {
                console.log(`[OSINTNew] Calling ${api.service}.${api.method} for: ${query}`);
                
                let result;
                switch (api.service) {
                    case 'dehashed':
                        result = await this.callDehashedAPI(api.method, query);
                        break;
                    case 'snov':
                        result = await this.callSnovAPI(api.method, query);
                        break;
                    case 'tavily':
                        result = await this.callTavilyAPI(api.method, query, type);
                        break;
                    default:
                        result = { error: `Unknown service: ${api.service}` };
                }

                return {
                    service: api.service,
                    method: api.method,
                    success: !result.error,
                    data: result,
                    timestamp: new Date().toISOString()
                };
                
            } catch (error) {
                console.error(`[OSINTNew] ${api.service}.${api.method} failed:`, error.message);
                return {
                    service: api.service,
                    method: api.method,
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                };
            }
        });

        return await Promise.allSettled(promises);
    }

    /**
     * Structure the results into a clean, deconstructed JSON format
     */
    structureResults(query, type, results) {
        const structured = {
            success: true,
            query,
            type,
            timestamp: new Date().toISOString(),
            summary: {
                totalAPICalls: results.length,
                successfulCalls: 0,
                failedCalls: 0,
                totalRecordsFound: 0
            },
            results: {
                dehashed: null,
                snov: null,
                tavily: null
            },
            aggregated: {
                emails: [],
                names: [],
                phones: [],
                addresses: [],
                companies: [],
                domains: [],
                socialProfiles: []
            }
        };

        // Process each result
        results.forEach((result) => {
            if (result.status === 'fulfilled' && result.value) {
                const apiResult = result.value;
                
                if (apiResult.success) {
                    structured.summary.successfulCalls++;
                    
                    // Store by service
                    if (!structured.results[apiResult.service]) {
                        structured.results[apiResult.service] = [];
                    }
                    structured.results[apiResult.service].push({
                        method: apiResult.method,
                        data: apiResult.data,
                        timestamp: apiResult.timestamp
                    });

                    // Aggregate data
                    this.aggregateData(structured.aggregated, apiResult);
                    
                } else {
                    structured.summary.failedCalls++;
                }
            } else {
                structured.summary.failedCalls++;
            }
        });

        // Calculate total records
        structured.summary.totalRecordsFound = 
            structured.aggregated.emails.length +
            structured.aggregated.names.length +
            structured.aggregated.phones.length +
            structured.aggregated.companies.length +
            structured.aggregated.domains.length;

        // Remove duplicates from aggregated data
        structured.aggregated.emails = [...new Set(structured.aggregated.emails)];
        structured.aggregated.phones = [...new Set(structured.aggregated.phones)];
        structured.aggregated.domains = [...new Set(structured.aggregated.domains)];
        
        return structured;
    }

    /**
     * Aggregate data from API results into common fields
     */
    aggregateData(aggregated, apiResult) {
        const data = apiResult.data;
        
        // Dehashed data aggregation
        if (apiResult.service === 'dehashed' && data.entries) {
            data.entries.forEach(entry => {
                if (entry.email) aggregated.emails.push(entry.email);
                if (entry.name) aggregated.names.push(entry.name);
                if (entry.phone) aggregated.phones.push(entry.phone);
                if (entry.address) aggregated.addresses.push(entry.address);
                if (entry.domain) aggregated.domains.push(entry.domain);
            });
        }

        // Snov data aggregation
        if (apiResult.service === 'snov') {
            if (data.emails) {
                data.emails.forEach(email => aggregated.emails.push(email));
            }
            if (data.domain) {
                aggregated.domains.push(data.domain);
            }
            if (data.company) {
                aggregated.companies.push(data.company);
            }
        }

        // Tavily data aggregation
        if (apiResult.service === 'tavily' && data.results) {
            data.results.forEach(result => {
                if (result.url) {
                    const domain = this.extractDomain(result.url);
                    if (domain) aggregated.domains.push(domain);
                }
            });
        }
    }

    /**
     * Extract domain from URL
     */
    extractDomain(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname;
        } catch {
            return null;
        }
    }

    // ==================== DEHASHED API METHODS ====================

    async callDehashedAPI(method, query) {
        switch (method) {
            case 'searchByEmail':
                return await this.dehashedSearch(`email:${query}`);
            case 'searchByDomain':
                return await this.dehashedSearch(`email:@${query}`);
            case 'searchByName':
                return await this.dehashedSearch(`name:${query}`);
            case 'searchByPhone':
                return await this.dehashedSearch(`phone:${query}`);
            case 'searchByUsername':
                return await this.dehashedSearch(`username:${query}`);
            default:
                return { error: `Unknown Dehashed method: ${method}` };
        }
    }

    async dehashedSearch(query, page = 1) {
        try {
            const apiKey = envVariables.DEHASHED_API_KEY;

            if (!apiKey) {
                return { error: "DEHASHED_API_KEY not configured" };
            }

            const response = await axios.post(
                'https://api.dehashed.com/v2/search',
                {
                    query: query,
                    page: page || 1,
                    size: 500,
                    regex: false,
                    wildcard: false,
                    de_dupe: false
                },
                {
                    headers: {
                        'Dehashed-Api-Key': apiKey,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000
                }
            );

            const { entries, total } = response.data;
            
            return {
                entries: entries || [],
                total: total || 0,
                count: entries?.length || 0,
                page
            };

        } catch (error) {
            console.error("[OSINTNew] Dehashed search failed:", error.response?.data || error.message);
            return {
                error: error.response?.data?.message || error.message,
                entries: [],
                count: 0
            };
        }
    }

    // ==================== SNOV.IO API METHODS ====================

    async getSnovAccessToken() {
        try {
            const now = Date.now();
            if (this.snovAccessToken && this.snovTokenExpiry && now < (this.snovTokenExpiry - 300000)) {
                return this.snovAccessToken;
            }

            console.log("[OSINTNew] Refreshing Snov.io access token...");
            const response = await axios.post('https://api.snov.io/v1/oauth/access_token', {
                grant_type: 'client_credentials',
                client_id: envVariables.SNOV_USER_ID,
                client_secret: envVariables.SNOV_SECRET_KEY
            }, {
                timeout: 10000
            });

            this.snovAccessToken = response.data.access_token;
            this.snovTokenExpiry = now + (3600 * 1000);

            return this.snovAccessToken;

        } catch (error) {
            console.error("[OSINTNew] Failed to get Snov.io access token:", error.response?.data || error.message);
            throw new Error("Failed to authenticate with Snov.io API");
        }
    }

    async makeAuthenticatedSnovRequest(url, method = 'GET', data = null) {
        const token = await this.getSnovAccessToken();
        const config = {
            method,
            url,
            headers: {
                'Authorization': `Bearer ${token}`
            },
            timeout: 30000
        };

        if (data && method !== 'GET') {
            if (data instanceof URLSearchParams) {
                config.headers['Content-Type'] = 'application/x-www-form-urlencoded';
                config.data = data.toString();
            } else {
                config.headers['Content-Type'] = 'application/json';
                config.data = data;
            }
        }

        return axios(config);
    }

    async callSnovAPI(method, query) {
        switch (method) {
            case 'getProfileByEmail':
                return await this.snovGetProfileByEmail(query);
            case 'getDomainEmailsCount':
                return await this.snovGetDomainEmailsCount(query);
            case 'getCompanyDomain':
                return await this.snovGetCompanyDomain(query);
            case 'addUrlForSearch':
                return await this.snovAddUrlForSearch(query);
            case 'getEmailsFromUrl':
                return await this.snovGetEmailsFromUrl(query);
            default:
                return { error: `Unknown Snov method: ${method}` };
        }
    }

    async snovGetProfileByEmail(email) {
        try {
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/get-profile-by-email',
                'POST',
                { email }
            );

            return response.data || { error: "No data returned" };
        } catch (error) {
            console.error("[OSINTNew] Snov getProfileByEmail failed:", error.response?.data || error.message);
            return { error: error.response?.data?.message || error.message };
        }
    }

    async snovGetDomainEmailsCount(domain) {
        try {
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/get-domain-emails-count',
                'POST',
                { domain }
            );

            return response.data || { error: "No data returned" };
        } catch (error) {
            console.error("[OSINTNew] Snov getDomainEmailsCount failed:", error.response?.data || error.message);
            return { error: error.response?.data?.message || error.message };
        }
    }

    async snovGetCompanyDomain(companyName) {
        try {
            const body = new URLSearchParams();
            body.append('names[]', companyName);

            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/company-domain-by-name/start',
                'POST',
                body
            );

            const taskHash = response.data?.data?.task_hash || response.data?.meta?.task_hash;
            
            if (!taskHash) {
                return { error: "No task hash returned" };
            }

            // Poll for results
            return await this.pollSnovTask(taskHash, 'company-domain-by-name');
        } catch (error) {
            console.error("[OSINTNew] Snov getCompanyDomain failed:", error.response?.data || error.message);
            return { error: error.response?.data?.message || error.message };
        }
    }

    async snovAddUrlForSearch(url) {
        try {
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/add-url-for-search',
                'POST',
                { url, social: true }
            );

            return response.data || { error: "No data returned" };
        } catch (error) {
            console.error("[OSINTNew] Snov addUrlForSearch failed:", error.response?.data || error.message);
            return { error: error.response?.data?.message || error.message };
        }
    }

    async snovGetEmailsFromUrl(url) {
        try {
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/get-emails-from-url',
                'POST',
                { url, social: true }
            );

            return response.data || { error: "No data returned" };
        } catch (error) {
            console.error("[OSINTNew] Snov getEmailsFromUrl failed:", error.response?.data || error.message);
            return { error: error.response?.data?.message || error.message };
        }
    }

    async pollSnovTask(taskHash, taskType, maxAttempts = 20, intervalMs = 3000) {
        try {
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                console.log(`[OSINTNew] Polling Snov task ${taskHash}, attempt ${attempt}/${maxAttempts}`);
                
                const response = await this.makeAuthenticatedSnovRequest(
                    `https://api.snov.io/v2/${taskType}/results?task_hash=${taskHash}`,
                    'GET'
                );

                const status = response.data?.data?.status || response.data?.status;
                
                if (status === 'complete' || status === 'completed') {
                    console.log(`[OSINTNew] Snov task ${taskHash} completed`);
                    return response.data;
                }

                if (status === 'error' || status === 'failed') {
                    return { error: `Task failed with status: ${status}` };
                }

                // Wait before next poll
                if (attempt < maxAttempts) {
                    await new Promise(resolve => setTimeout(resolve, intervalMs));
                }
            }

            return { error: `Task polling timed out after ${maxAttempts} attempts` };
            
        } catch (error) {
            console.error("[OSINTNew] Snov task polling failed:", error.message);
            return { error: error.message };
        }
    }

    // ==================== TAVILY API METHODS ====================

    async callTavilyAPI(method, query, type) {
        switch (method) {
            case 'webSearch':
                // Enhance query based on type
                let searchQuery = query;
                if (type === 'company') {
                    searchQuery = `${query} company information contact`;
                } else if (type === 'username') {
                    searchQuery = `${query} email contact information`;
                }
                return await this.tavilyWebSearch(searchQuery);
            default:
                return { error: `Unknown Tavily method: ${method}` };
        }
    }

    async tavilyWebSearch(query) {
        try {
            const response = await axios.post(
                "https://api.tavily.com/search",
                {
                    api_key: envVariables.TAVILY_API_KEY,
                    query: query,
                    search_depth: "advanced",
                    include_answer: true,
                    include_raw_content: false,
                    max_results: 5,
                    include_images: false,
                    format: "json"
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                    timeout: 30000
                }
            );

            return {
                results: response.data?.results || [],
                answer: response.data?.answer || null,
                count: response.data?.results?.length || 0
            };
            
        } catch (error) {
            console.error("[OSINTNew] Tavily web search failed:", error.response?.data || error.message);
            return {
                error: error.response?.data?.message || error.message,
                results: [],
                count: 0
            };
        }
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Get supported search types
     */
    static getSupportedTypes() {
        return ['email', 'domain', 'person', 'phone', 'linkedin', 'company', 'username'];
    }

    /**
     * Validate search type
     */
    static isValidType(type) {
        return OSINTNew.getSupportedTypes().includes(type);
    }
}

// Export convenience function
export async function osintSearch(query, type) {
    const osint = new OSINTNew();
    return await osint.search(query, type);
}
