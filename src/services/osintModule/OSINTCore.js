import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { perplexityLLm, openaiLLm } from "../lang/llms.js";
import { sonarPro, deepResearch, GPT4_1 } from "../lang/llmModels.js";
import { queryPinecone } from "../pineconeStore.js";
import { getEmbeddingsInstance, splitIntoChunks } from "../lang/tools/embeddingUtils.js";
import { fetchUrlsMetadata } from "../../getMetadataOfUrl.js";
import { scrapeUrlsWithFirecrawl, researchScrapingConfig } from "../lang/tools/firecrawlConfig.js";
import { currDateInStr } from "../lang/prompts/arx_system_config.js";
import envVariables from "../../envConfig.js";
import { newVector, fileDataVector } from "../../constants.js";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

/**
 * OSINT (Open Source Intelligence) Core Class
 * Comprehensive intelligence gathering with multiple API sources, vectorization, and query capabilities
 */
export class OSINTCore {
    constructor(config = {}) {
        this.config = {
            indexName: config.indexName || newVector, // Use existing main index instead of hardcoded one
            namespace: config.namespace || `osint-${Date.now()}`,
            userId: config.userId || null,
            sessionId: config.sessionId || uuidv4(),
            maxResults: config.maxResults || 50,
            chunkSize: config.chunkSize || 8000,
            ...config
        };

        // Initialize API modules
        this.apiModules = {
            perplexity: new PerplexityModule(),
            peoplesDataLab: new PeoplesDataLabModule(),
            dehashed: new DehashedModule(),
            snov: new SnovModule(),
            prospectingToolkit: new ProspectingToolkitModule(),
            webScraper: new WebScraperModule()
        };

        // Initialize vectorization module
        this.vectorModule = new VectorizationModule(this.config);
        
        // Initialize query retrieval module
        this.queryModule = new QueryRetrievalModule(this.config);

        // Intelligence cache
        this.cache = new Map();
        this.gatheredData = {
            personalInfo: {},
            companyInfo: {},
            socialProfiles: {},
            emailsPhones: [],
            webPresence: [],
            citations: [],
            metadata: {}
        };
    }

    /**
     * Main intelligence gathering method - the primary entry point
     * @param {string} prompt - Query prompt (person name, company, etc.)
     * @param {Object} options - Gathering options
     * @returns {Object} Comprehensive intelligence data
     */
    async gatherIntelligence(prompt, options = {}) {
        try {
            console.log(`🔍 Starting OSINT gathering for: "${prompt}"`);
            
            const gatheringOptions = {
                includePersonal: options.includePersonal !== false,
                includeCompany: options.includeCompany !== false,
                includeSocial: options.includeSocial !== false,
                includeContacts: options.includeContacts !== false,
                includeWebPresence: options.includeWebPresence !== false,
                vectorize: options.vectorize !== false,
                deepAnalysis: options.deepAnalysis || false,
                ...options
            };

            // Step 1: Query expansion and classification
            const enhancedQuery = await this.enhanceQuery(prompt);
            console.log(`📝 Enhanced query: ${enhancedQuery.expandedQuery}`);

            // Step 2: Parallel intelligence gathering from all sources
            const intelligencePromises = [];

            if (gatheringOptions.includePersonal || gatheringOptions.includeCompany) {
                intelligencePromises.push(this.gatherBasicIntelligence(enhancedQuery));
            }

            if (gatheringOptions.includeContacts) {
                intelligencePromises.push(this.gatherContactIntelligence(enhancedQuery));
            }

            if (gatheringOptions.includeSocial) {
                intelligencePromises.push(this.gatherSocialIntelligence(enhancedQuery));
            }

            if (gatheringOptions.includeWebPresence) {
                intelligencePromises.push(this.gatherWebPresenceIntelligence(enhancedQuery));
            }

            // Execute all gathering operations in parallel
            const intelligenceResults = await Promise.allSettled(intelligencePromises);
            
            // Process results and handle failures gracefully
            this.processIntelligenceResults(intelligenceResults);

            // Step 3: Deep analysis if requested
            if (gatheringOptions.deepAnalysis) {
                await this.performDeepAnalysis(enhancedQuery);
            }

            // Step 4: Vectorize gathered data
            if (gatheringOptions.vectorize) {
                await this.vectorizeGatheredData();
            }

            // Step 5: Generate comprehensive report
            const report = await this.generateIntelligenceReport();

            console.log(`✅ OSINT gathering completed. Found ${this.gatheredData.citations.length} sources`);
            
            return {
                success: true,
                sessionId: this.config.sessionId,
                query: enhancedQuery,
                data: this.gatheredData,
                report,
                vectorized: gatheringOptions.vectorize,
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            console.error("❌ OSINT gathering failed:", error);
            return {
                success: false,
                error: error.message,
                sessionId: this.config.sessionId,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Query existing vectorized intelligence data
     * @param {string} query - Search query
     * @param {number} limit - Maximum results
     * @returns {Object} Search results
     */
    async queryIntelligence(query, limit = 10) {
        return await this.queryModule.searchIntelligence(query, limit, this.config.namespace);
    }

    /**
     * Add data to vector store directly
     * @param {string} textData - Text data to vectorize
     * @param {Object} metadata - Associated metadata
     * @returns {boolean} Success status
     */
    async addToVectorStore(textData, metadata = {}) {
        try {
            await this.vectorModule.storeIntelligence(textData, metadata, this.config.namespace);
            return true;
        } catch (error) {
            console.error("Failed to add data to vector store:", error);
            return false;
        }
    }

    /**
     * Enhance and classify the query for better intelligence gathering
     */
    async enhanceQuery(prompt) {
        try {
            const llm = await openaiLLm(GPT4_1).invoke([
                new SystemMessage(`You are an OSINT query enhancement specialist. Analyze the input and:
1. Classify the query type (person, company, email, domain, etc.)
2. Extract key identifiers (names, companies, locations, etc.)
3. Expand the query with related terms and variations
4. Suggest intelligence gathering strategies

Current Date: ${currDateInStr()}`),
                new HumanMessage(`Analyze and enhance this OSINT query: "${prompt}"

Provide a JSON response with:
- queryType: "person" | "company" | "email" | "domain" | "mixed"
- expandedQuery: enhanced search terms
- keyIdentifiers: extracted names/entities
- strategies: suggested gathering approaches`)
            ]);

            let parsedResponse;
            try {
                parsedResponse = JSON.parse(llm.content);
            } catch {
                // Fallback if JSON parsing fails
                parsedResponse = {
                    queryType: "mixed",
                    expandedQuery: prompt,
                    keyIdentifiers: [prompt],
                    strategies: ["web_search", "social_lookup"]
                };
            }

            return {
                originalQuery: prompt,
                ...parsedResponse
            };
        } catch (error) {
            console.error("Query enhancement failed:", error);
            return {
                originalQuery: prompt,
                queryType: "mixed",
                expandedQuery: prompt,
                keyIdentifiers: [prompt],
                strategies: ["web_search"]
            };
        }
    }

    /**
     * Gather basic intelligence from multiple sources
     */
    async gatherBasicIntelligence(enhancedQuery) {
        // Extract the primary name for People's Data Lab search
        const primaryName = enhancedQuery.originalQuery || enhancedQuery.keyIdentifiers[0] || enhancedQuery.expandedQuery;
        
        console.log(`🔍 Basic intelligence gathering for: "${primaryName}"`);
        
        const promises = [
            this.apiModules.perplexity.search(enhancedQuery.expandedQuery),
            this.apiModules.peoplesDataLab.searchPerson(primaryName)
        ];

        const results = await Promise.allSettled(promises);
        
        results.forEach((result, index) => {
            if (result.status === 'fulfilled' && result.value) {
                const source = index === 0 ? 'perplexity' : 'peoplesDataLab';
                this.mergeIntelligenceData(result.value, source);
                console.log(`✅ ${source} data merged successfully`);
            } else if (result.status === 'rejected') {
                const source = index === 0 ? 'perplexity' : 'peoplesDataLab';
                console.warn(`⚠️ ${source} failed:`, result.reason?.message || 'Unknown error');
            }
        });
    }

    /**
     * Gather contact intelligence (emails, phones)
     */
    async gatherContactIntelligence(enhancedQuery) {
        const primaryIdentifier = enhancedQuery.keyIdentifiers[0] || enhancedQuery.originalQuery;
        
        const promises = [
            this.apiModules.snov.findEmails(primaryIdentifier),
            this.apiModules.dehashed.searchCredentials(primaryIdentifier)
        ];

        const results = await Promise.allSettled(promises);
        
        results.forEach((result, index) => {
            if (result.status === 'fulfilled' && result.value) {
                const source = index === 0 ? 'snov' : 'dehashed';
                this.mergeContactData(result.value, source);
            }
        });
    }

    /**
     * Gather social media intelligence
     */
    async gatherSocialIntelligence(enhancedQuery) {
        const primaryIdentifier = enhancedQuery.keyIdentifiers[0] || enhancedQuery.originalQuery;
        
        const promises = [
            this.apiModules.prospectingToolkit.searchSocial(primaryIdentifier),
            this.apiModules.perplexity.searchSocial(enhancedQuery.expandedQuery)
        ];

        const results = await Promise.allSettled(promises);
        
        results.forEach((result, index) => {
            if (result.status === 'fulfilled' && result.value) {
                const source = index === 0 ? 'prospectingToolkit' : 'perplexity';
                this.mergeSocialData(result.value, source);
            }
        });
    }

    /**
     * Gather web presence intelligence
     */
    async gatherWebPresenceIntelligence(enhancedQuery) {
        try {
            // Search for web presence using Perplexity
            const webData = await this.apiModules.perplexity.searchWebPresence(enhancedQuery.expandedQuery);
            
            if (webData && webData.citations && webData.citations.length > 0) {
                // Scrape key websites for additional intelligence
                const scrapedData = await this.apiModules.webScraper.scrapeUrls(
                    webData.citations.slice(0, 5) // Limit to top 5 URLs
                );
                
                this.mergeWebPresenceData(scrapedData, 'webScraper');
            }
        } catch (error) {
            console.error("Web presence gathering failed:", error);
        }
    }

    /**
     * Perform deep analysis on gathered data
     */
    async performDeepAnalysis(enhancedQuery) {
        try {
            const allGatheredText = this.compileAllGatheredText();
            
            const analysis = await openaiLLm(GPT4_1).invoke([
                new SystemMessage(`You are an expert intelligence analyst. Analyze the gathered OSINT data and provide:
1. Key insights and connections
2. Risk assessment
3. Verification status of information
4. Additional investigation suggestions`),
                new HumanMessage(`Analyze this OSINT data for "${enhancedQuery.originalQuery}":

${allGatheredText}

Provide structured analysis with insights, risks, and recommendations.`)
            ]);

            this.gatheredData.metadata.deepAnalysis = analysis.content;
        } catch (error) {
            console.error("Deep analysis failed:", error);
        }
    }

    /**
     * Vectorize all gathered data for future retrieval
     */
    async vectorizeGatheredData() {
        try {
            const dataToVectorize = this.compileAllGatheredText();
            
            if (dataToVectorize.length > 100) {
                await this.vectorModule.storeIntelligence(
                    dataToVectorize,
                    this.gatheredData.metadata,
                    this.config.namespace
                );
                console.log("📊 Intelligence data vectorized successfully");
            }
        } catch (error) {
            console.error("Vectorization failed:", error);
        }
    }

    /**
     * Generate comprehensive intelligence report
     */
    async generateIntelligenceReport() {
        try {
            const reportData = {
                personal: this.gatheredData.personalInfo,
                company: this.gatheredData.companyInfo,
                contacts: this.gatheredData.emailsPhones,
                social: this.gatheredData.socialProfiles,
                webPresence: this.gatheredData.webPresence,
                citationCount: this.gatheredData.citations.length
            };

            const report = await openaiLLm(GPT4_1).invoke([
                new SystemMessage(`Generate a professional OSINT intelligence report. Include:
1. Executive Summary
2. Key Findings
3. Confidence Levels
4. Source Reliability
5. Recommendations`),
                new HumanMessage(`Generate report from this intelligence data:
${JSON.stringify(reportData, null, 2)}`)
            ]);

            return report.content;
        } catch (error) {
            console.error("Report generation failed:", error);
            return "Report generation failed. Raw data available in data field.";
        }
    }

    /**
     * Helper methods for data processing
     */
    processIntelligenceResults(results) {
        results.forEach((result, index) => {
            if (result.status === 'rejected') {
                console.warn(`Intelligence gathering operation ${index} failed:`, result.reason);
            }
        });
    }

    mergeIntelligenceData(data, source) {
        if (data.personalInfo) {
            this.gatheredData.personalInfo = { ...this.gatheredData.personalInfo, ...data.personalInfo };
        }
        if (data.companyInfo) {
            this.gatheredData.companyInfo = { ...this.gatheredData.companyInfo, ...data.companyInfo };
        }
        if (data.citations) {
            this.gatheredData.citations.push(...data.citations.map(c => ({ ...c, source })));
        }
    }

    mergeContactData(data, source) {
        if (data.emails) {
            this.gatheredData.emailsPhones.push(...data.emails.map(e => ({ type: 'email', value: e, source })));
        }
        if (data.phones) {
            this.gatheredData.emailsPhones.push(...data.phones.map(p => ({ type: 'phone', value: p, source })));
        }
    }

    mergeSocialData(data, source) {
        if (data.profiles) {
            this.gatheredData.socialProfiles = { ...this.gatheredData.socialProfiles, ...data.profiles };
        }
    }

    mergeWebPresenceData(data, source) {
        if (data.websites) {
            this.gatheredData.webPresence.push(...data.websites.map(w => ({ ...w, source })));
        }
    }

    compileAllGatheredText() {
        const textParts = [
            JSON.stringify(this.gatheredData.personalInfo),
            JSON.stringify(this.gatheredData.companyInfo),
            JSON.stringify(this.gatheredData.socialProfiles),
            this.gatheredData.emailsPhones.map(c => c.value).join(', '),
            JSON.stringify(this.gatheredData.webPresence)
        ];
        
        return textParts.filter(part => part && part.length > 10).join('\n\n');
    }
}

/**
 * Perplexity API Module - leverages existing functionality
 */
class PerplexityModule {
    async search(query) {
        try {
            const response = await perplexityLLm(sonarPro).invoke([
                new SystemMessage("Provide comprehensive information with authoritative sources. Focus on verified, recent data."),
                new HumanMessage(`Research: ${query}. Current Date: ${currDateInStr()}`)
            ]);

            const citations = response.additional_kwargs.citations || [];
            const metadata = await fetchUrlsMetadata(citations);

            return {
                content: response.content,
                citations: metadata,
                personalInfo: this.extractPersonalInfo(response.content),
                companyInfo: this.extractCompanyInfo(response.content)
            };
        } catch (error) {
            console.error("Perplexity search failed:", error);
            return null;
        }
    }

    async searchSocial(query) {
        try {
            const response = await perplexityLLm(sonarPro).invoke([
                new SystemMessage("Find social media profiles and online presence. Include LinkedIn, Twitter, Facebook, and professional networks."),
                new HumanMessage(`Find social media profiles for: ${query}`)
            ]);

            return {
                profiles: this.extractSocialProfiles(response.content),
                citations: response.additional_kwargs.citations || []
            };
        } catch (error) {
            console.error("Social search failed:", error);
            return null;
        }
    }

    async searchWebPresence(query) {
        try {
            const response = await perplexityLLm(deepResearch).invoke([
                new SystemMessage("Find websites, blogs, publications, and online presence."),
                new HumanMessage(`Find web presence and online footprint for: ${query}`)
            ]);

            return {
                content: response.content,
                citations: response.additional_kwargs.citations || []
            };
        } catch (error) {
            console.error("Web presence search failed:", error);
            return null;
        }
    }

    extractPersonalInfo(content) {
        // Basic extraction - can be enhanced with more sophisticated parsing
        return {};
    }

    extractCompanyInfo(content) {
        // Basic extraction - can be enhanced with more sophisticated parsing
        return {};
    }

    extractSocialProfiles(content) {
        // Basic extraction - can be enhanced with more sophisticated parsing
        return {};
    }
}

/**
 * People's Data Lab API Module
 */
class PeoplesDataLabModule {
    constructor() {
        this.apiKey = envVariables.PEOPLES_DATA_LAB_API_KEY;
        this.baseUrl = "https://api.peopledatalabs.com/v5";
    }

    async searchPerson(name) {
        if (!this.apiKey) {
            console.warn("People's Data Lab API key not configured");
            return null;
        }

        if (!name || name.trim() === '') {
            console.warn("People's Data Lab: No name provided for search");
            return null;
        }

        try {
            console.log(`PDL: Searching for "${name}"`);
            
            // Use the correct PDL Person Search API format with structured query
            const searchQuery = {
                query: {
                    bool: {
                        must: [
                            {
                                term: {
                                    "full_name": name.trim()
                                }
                            }
                        ]
                    }
                },
                size: 10
            };

            const response = await axios.post(`${this.baseUrl}/person/search`, searchQuery, {
                headers: { 
                    'X-Api-Key': this.apiKey,
                    'Content-Type': 'application/json'
                },
                timeout: 30000 // 30 second timeout
            });

            console.log(`PDL: Response status ${response.status}`);
            return this.formatPersonData(response.data);
        } catch (error) {
            if (error.response) {
                console.error(`People's Data Lab API Error: ${error.response.status} - ${error.response.statusText}`);
                console.error('PDL Error details:', error.response.data);
                
                if (error.response.status === 401) {
                    console.error("PDL: Invalid API key or unauthorized access");
                } else if (error.response.status === 400) {
                    console.error("PDL: Bad request - check query format");
                } else if (error.response.status === 403) {
                    console.error("PDL: Forbidden - possibly insufficient credits");
                }
            } else {
                console.error("People's Data Lab search failed:", error.message);
            }
            return null;
        }
    }

    formatPersonData(data) {
        return {
            personalInfo: data.data?.[0] || {},
            emails: data.data?.[0]?.emails || [],
            phones: data.data?.[0]?.phone_numbers || []
        };
    }
}

/**
 * Dehashed API Module
 */
class DehashedModule {
    constructor() {
        this.apiKey = envVariables.DEHASHED_API_KEY;
        this.username = envVariables.DEHASHED_USERNAME || "default";
        this.baseUrl = "https://api.dehashed.com/search";
    }

    async searchCredentials(query) {
        if (!this.apiKey) {
            console.warn("Dehashed API key not configured");
            return null;
        }

        if (!query || query.trim() === '') {
            console.warn("Dehashed: No query provided for search");
            return null;
        }

        try {
            console.log(`Dehashed: Searching for "${query}"`);
            
            const response = await axios.get(this.baseUrl, {
                headers: { 
                    'Authorization': `Basic ${Buffer.from(`${this.username}:${this.apiKey}`).toString('base64')}` 
                },
                params: { 
                    query: query.trim() // Ensure query is not undefined
                },
                timeout: 30000 // 30 second timeout
            });

            console.log(`Dehashed: Response status ${response.status}`);
            return this.formatDehashedData(response.data);
        } catch (error) {
            if (error.response) {
                console.error(`Dehashed API Error: ${error.response.status} - ${error.response.statusText}`);
                console.error('Dehashed Error details:', error.response.data);
                
                if (error.response.status === 401) {
                    console.error("Dehashed: Invalid API key or unauthorized access");
                } else if (error.response.status === 400) {
                    console.error("Dehashed: Bad request - check query format");
                } else if (error.response.status === 403) {
                    console.error("Dehashed: Forbidden - possibly insufficient credits");
                }
            } else {
                console.error("Dehashed search failed:", error.message);
            }
            return null;
        }
    }

    formatDehashedData(data) {
        return {
            emails: data.entries?.map(e => e.email).filter(Boolean) || [],
            phones: data.entries?.map(e => e.phone).filter(Boolean) || [],
            usernames: data.entries?.map(e => e.username).filter(Boolean) || []
        };
    }
}

/**
 * Snov API Module
 */
class SnovModule {
    constructor() {
        this.userId = envVariables.SNOV_USER_ID;
        this.secretKey = envVariables.SNOV_SECRET_KEY;
        this.baseUrl = "https://api.snov.io/v1";
        this.accessToken = null;
    }

    async getAccessToken() {
        if (!this.userId || !this.secretKey) {
            console.warn("Snov credentials not configured");
            return null;
        }

        if (this.accessToken) {
            return this.accessToken;
        }

        try {
            console.log('Snov: Attempting authentication...');
            
            // Use the correct Snov API endpoint for getting access token
            const response = await axios.post(`${this.baseUrl}/get-user-id`, {
                user_id: this.userId,
                secret: this.secretKey
            }, {
                timeout: 30000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            console.log(`Snov: Authentication response status ${response.status}`);
            
            if (response.data && response.data.access_token) {
                this.accessToken = response.data.access_token;
                console.log('Snov: Authentication successful');
                return this.accessToken;
            } else {
                console.error('Snov: No access token in response:', response.data);
                return null;
            }
        } catch (error) {
            if (error.response) {
                console.error(`Snov API Error: ${error.response.status} - ${error.response.statusText}`);
                console.error('Snov Error details:', error.response.data);
                
                if (error.response.status === 401) {
                    console.error("Snov: Invalid credentials");
                } else if (error.response.status === 400) {
                    console.error("Snov: Bad request - check credentials format");
                } else if (error.response.status === 404) {
                    console.error("Snov: Endpoint not found - API may have changed");
                }
            } else {
                console.error("Snov authentication failed:", error.message);
            }
            return null;
        }
    }

    async findEmails(query) {
        const accessToken = await this.getAccessToken();
        if (!accessToken) {
            return null;
        }

        try {
            // Try to extract domain from query, or use query as domain
            const domain = this.extractDomain(query);
            
            console.log(`Snov: Searching emails for domain "${domain}"`);
            
            const response = await axios.post(`${this.baseUrl}/get-domain-emails-with-info`, {
                domain: domain,
                type: 'all',
                limit: 100,
                access_token: accessToken
            }, {
                timeout: 30000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            console.log(`Snov: Email search response status ${response.status}`);
            return this.formatSnovData(response.data);
        } catch (error) {
            if (error.response) {
                console.error(`Snov email search error: ${error.response.status} - ${error.response.statusText}`);
                console.error('Snov Error details:', error.response.data);
            } else {
                console.error("Snov email search failed:", error.message);
            }
            return null;
        }
    }

    extractDomain(query) {
        // If query contains @, extract domain part
        if (query.includes('@')) {
            return query.split('@')[1];
        }
        
        // If query looks like a domain
        if (query.includes('.') && !query.includes(' ')) {
            return query;
        }
        
        // Otherwise, try to create a reasonable domain guess
        const cleanQuery = query.toLowerCase().replace(/[^a-z0-9]/g, '');
        return `${cleanQuery}.com`;
    }

    formatSnovData(data) {
        return {
            emails: data.emails?.map(e => e.email) || []
        };
    }
}

/**
 * Prospecting Toolkit API Module
 */
class ProspectingToolkitModule {
    constructor() {
        this.apiKey = envVariables.PROSPECTING_TOOLKIT_API_KEY;
        this.baseUrl = "https://api.prospectingtoolkit.com/v1";
    }

    async searchSocial(query) {
        if (!this.apiKey) {
            console.warn("Prospecting Toolkit API key not configured");
            return null;
        }

        try {
            const response = await axios.get(`${this.baseUrl}/social-search`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` },
                params: { query: query }
            });

            return this.formatProspectingData(response.data);
        } catch (error) {
            console.error("Prospecting Toolkit search failed:", error);
            return null;
        }
    }

    formatProspectingData(data) {
        return {
            profiles: data.profiles || {}
        };
    }
}

/**
 * Web Scraper Module - leverages existing Firecrawl functionality
 */
class WebScraperModule {
    async scrapeUrls(urls) {
        try {
            const scrapedData = await scrapeUrlsWithFirecrawl(urls, researchScrapingConfig);
            
            return {
                websites: scrapedData.map(item => ({
                    url: item.metadata?.url,
                    title: item.metadata?.title,
                    content: item.content?.substring(0, 2000), // Limit content
                    scrapedAt: new Date().toISOString()
                }))
            };
        } catch (error) {
            console.error("Web scraping failed:", error);
            return { websites: [] };
        }
    }
}

/**
 * Vectorization Module - leverages existing embedding utilities
 */
class VectorizationModule {
    constructor(config) {
        this.config = config;
        this.embeddings = getEmbeddingsInstance();
    }

    async storeIntelligence(textData, metadata, namespace) {
        try {
            const chunks = splitIntoChunks(textData, this.config.chunkSize);
            
            if (chunks.length === 0) return;

            // Use existing queryPinecone infrastructure instead of direct Pinecone calls
            const documents = chunks.map((chunk, i) => ({
                pageContent: chunk,
                metadata: {
                    ...metadata,
                    chunkIndex: i,
                    totalChunks: chunks.length,
                    sessionId: this.config.sessionId,
                    timestamp: new Date().toISOString()
                }
            }));

            // Use the existing Pinecone setup from the project
            const pinecone = new Pinecone({
                apiKey: envVariables.PINECONE_API_KEY
            });
            
            const index = pinecone.Index(this.config.indexName);

            const vectorStore = await PineconeStore.fromExistingIndex(this.embeddings, {
                pineconeIndex: index,
                namespace: namespace
            });

            await vectorStore.addDocuments(documents);
            console.log(`Stored ${documents.length} intelligence chunks in vector database`);
        } catch (error) {
            console.error("Intelligence vectorization failed:", error);
            throw error;
        }
    }
}

/**
 * Query Retrieval Module - leverages existing Pinecone functionality
 */
class QueryRetrievalModule {
    constructor(config) {
        this.config = config;
    }

    async searchIntelligence(query, limit = 10, namespace) {
        try {
            const results = await queryPinecone(query, limit, {
                indexName: this.config.indexName,
                namespace: namespace,
                embeddingModel: "text-embedding-ada-002"
            });

            return {
                success: true,
                results: results.map(doc => ({
                    content: doc.pageContent,
                    metadata: doc.metadata,
                    score: doc.score || 0
                })),
                query: query,
                totalResults: results.length
            };
        } catch (error) {
            console.error("Intelligence query failed:", error);
            return {
                success: false,
                error: error.message,
                results: []
            };
        }
    }

    async getIntelligenceHistory(sessionId) {
        try {
            const results = await queryPinecone("*", 100, {
                indexName: this.config.indexName,
                namespace: this.config.namespace,
                embeddingModel: "text-embedding-ada-002"
            }, { sessionId: sessionId });

            return {
                success: true,
                history: results,
                sessionId: sessionId
            };
        } catch (error) {
            console.error("Intelligence history retrieval failed:", error);
            return {
                success: false,
                error: error.message,
                history: []
            };
        }
    }
}

export default OSINTCore; 