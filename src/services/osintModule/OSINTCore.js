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
import { initializeRedis, setRedisData, getRedisData, deleteRedisData, appendRedisData, getRedisStream } from "../../db/redis.js";
import { v4 as uuidv4 } from "uuid";
import envVariables from "../../envConfig.js";
import { newVector, fileDataVector } from "../../constants.js";
import axios from "axios";

/**
 * OSINT (Open Source Intelligence) Core Class
 * Comprehensive intelligence gathering with multiple API sources, Redis caching, vectorization, and query capabilities
 */
export class OSINTCore {
    constructor(config = {}) {
        this.config = {
            indexName: config.indexName || newVector,
            namespace: config.namespace || `osint-${Date.now()}`,
            userId: config.userId || null,
            sessionId: config.sessionId || uuidv4(),
            maxConcurrentJobs: config.maxConcurrentJobs || 5,
            cacheExpiry: config.cacheExpiry || 24 * 60 * 60, // 24 hours
            queueExpiry: config.queueExpiry || 60 * 60, // 1 hour
            ...config
        };

        // Initialize Redis
        this.redis = initializeRedis();
        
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
        
        // Job queue and cache keys
        this.keys = {
            cache: (target) => `osint:cache:${this.normalizeTarget(target)}`,
            queue: (jobId) => `osint:queue:${jobId}`,
            session: (sessionId) => `osint:session:${sessionId}`,
            progress: (jobId) => `osint:progress:${jobId}`,
            results: (jobId) => `osint:results:${jobId}`,
            jobs: () => 'osint:active_jobs',
            enrichment: (target) => `osint:enriched:${this.normalizeTarget(target)}`,
            metadata: (target) => `osint:meta:${this.normalizeTarget(target)}`
        };

        // Job tracking
        this.activeJobs = new Map();
        this.completedJobs = new Map();
    }

    /**
     * Normalize target name for consistent caching
     */
    normalizeTarget(target) {
        return target.toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    /**
     * Enhanced intelligence gathering with Redis caching and queuing
     * @param {string} target - Target for intelligence gathering
     * @param {Object} options - Gathering options
     * @returns {Object} Comprehensive intelligence results
     */
    async gatherIntelligence(target, options = {}) {
        const jobId = uuidv4();
        const normalizedTarget = this.normalizeTarget(target);
        
        console.log(`🚀 Starting enhanced OSINT gathering for: "${target}" (Job: ${jobId})`);

        try {
            // Check cache first
            const cachedResult = await this.getCachedResult(target);
            if (cachedResult && !options.forceRefresh) {
                console.log(`✅ Found cached result for "${target}"`);
                return {
                    ...cachedResult,
                    cached: true,
                    jobId: jobId
                };
            }

            // Initialize job tracking
            await this.initializeJob(jobId, target, options);

            // Start comprehensive intelligence gathering
            const gatheringOptions = {
                includePersonal: options.includePersonal !== false,
                includeCompany: options.includeCompany !== false,
                includeSocial: options.includeSocial !== false,
                includeContacts: options.includeContacts !== false,
                includeWebPresence: options.includeWebPresence !== false,
                includeFinancial: options.includeFinancial || false,
                includeNews: options.includeNews || false,
                includeEducation: options.includeEducation || false,
                vectorize: options.vectorize !== false,
                deepAnalysis: options.deepAnalysis || false,
                comprehensiveMode: options.comprehensiveMode || false,
                ...options
            };

            // Execute intelligence gathering phases
            const result = await this.executeComprehensiveGathering(jobId, target, gatheringOptions);

            // Cache the result
            await this.cacheResult(target, result);

            // Clean up job tracking
            await this.completeJob(jobId, result);

            console.log(`✅ Enhanced OSINT gathering completed for "${target}"`);
            return result;

        } catch (error) {
            console.error(`❌ Enhanced OSINT gathering failed for "${target}":`, error);
            await this.failJob(jobId, error);
            
            return {
                success: false,
                error: error.message,
                jobId: jobId,
                target: target,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Execute comprehensive intelligence gathering in phases
     */
    async executeComprehensiveGathering(jobId, target, options) {
        const phases = [
            { name: 'Basic Intelligence', weight: 20 },
            { name: 'Contact Intelligence', weight: 15 },
            { name: 'Social Intelligence', weight: 15 },
            { name: 'Web Presence', weight: 15 },
            { name: 'News & Media', weight: 10 },
            { name: 'Financial Data', weight: 10 },
            { name: 'Educational Background', weight: 5 },
            { name: 'Deep Analysis', weight: 10 }
        ];

        let completedWeight = 0;
        const totalWeight = phases.reduce((sum, phase) => sum + phase.weight, 0);

        // Initialize result structure
        const result = {
            success: true,
            jobId: jobId,
            target: target,
            sessionId: this.config.sessionId,
            data: {
                personalInfo: {},
                companyInfo: {},
                socialProfiles: {},
                emailsPhones: [],
                webPresence: [],
                newsArticles: [],
                financialData: {},
                educationalBackground: {},
                citations: [],
                metadata: {
                    gatheringPhases: [],
                    confidence: {},
                    sources: new Set()
                }
            },
            phases: phases.map(p => ({ ...p, completed: false, data: null })),
            timestamp: new Date().toISOString()
        };

        // Phase 1: Basic Intelligence (Core OSINTCore functionality)
        if (options.includePersonal || options.includeCompany) {
            await this.updateProgress(jobId, 'Gathering basic intelligence...', completedWeight / totalWeight * 100);
            
            try {
                const basicResult = await this.gatherBasicIntelligence(target, {
                    includePersonal: options.includePersonal,
                    includeCompany: options.includeCompany
                });

                if (basicResult.success) {
                    result.data.personalInfo = { ...result.data.personalInfo, ...basicResult.data.personalInfo };
                    result.data.companyInfo = { ...result.data.companyInfo, ...basicResult.data.companyInfo };
                    result.data.citations.push(...basicResult.data.citations);
                    result.phases[0].completed = true;
                    result.phases[0].data = { 
                        personalFields: Object.keys(basicResult.data.personalInfo).length,
                        companyFields: Object.keys(basicResult.data.companyInfo).length
                    };
                }
            } catch (error) {
                console.error('Phase 1 failed:', error);
                result.phases[0].error = error.message;
            }
            
            completedWeight += phases[0].weight;
        }

        // Phase 2: Enhanced Contact Intelligence
        if (options.includeContacts) {
            await this.updateProgress(jobId, 'Gathering enhanced contact intelligence...', completedWeight / totalWeight * 100);
            
            try {
                const contactData = await this.gatherEnhancedContacts(target);
                result.data.emailsPhones.push(...contactData.contacts);
                result.data.citations.push(...contactData.citations);
                result.phases[1].completed = true;
                result.phases[1].data = { contactsFound: contactData.contacts.length };
            } catch (error) {
                console.error('Phase 2 failed:', error);
                result.phases[1].error = error.message;
            }
            
            completedWeight += phases[1].weight;
        }

        // Phase 3: Comprehensive Social Intelligence
        if (options.includeSocial) {
            await this.updateProgress(jobId, 'Gathering comprehensive social intelligence...', completedWeight / totalWeight * 100);
            
            try {
                const socialData = await this.gatherComprehensiveSocial(target);
                result.data.socialProfiles = { ...result.data.socialProfiles, ...socialData.profiles };
                result.data.citations.push(...socialData.citations);
                result.phases[2].completed = true;
                result.phases[2].data = { profilesFound: Object.keys(socialData.profiles).length };
            } catch (error) {
                console.error('Phase 3 failed:', error);
                result.phases[2].error = error.message;
            }
            
            completedWeight += phases[2].weight;
        }

        // Phase 4: Enhanced Web Presence
        if (options.includeWebPresence) {
            await this.updateProgress(jobId, 'Analyzing enhanced web presence...', completedWeight / totalWeight * 100);
            
            try {
                const webData = await this.gatherEnhancedWebPresence(target);
                result.data.webPresence.push(...webData.websites);
                result.data.citations.push(...webData.citations);
                result.phases[3].completed = true;
                result.phases[3].data = { websitesFound: webData.websites.length };
            } catch (error) {
                console.error('Phase 4 failed:', error);
                result.phases[3].error = error.message;
            }
            
            completedWeight += phases[3].weight;
        }

        // Phase 5: News & Media Intelligence
        if (options.includeNews) {
            await this.updateProgress(jobId, 'Gathering news and media intelligence...', completedWeight / totalWeight * 100);
            
            try {
                const newsData = await this.gatherNewsIntelligence(target);
                result.data.newsArticles.push(...newsData.articles);
                result.data.citations.push(...newsData.citations);
                result.phases[4].completed = true;
                result.phases[4].data = { articlesFound: newsData.articles.length };
            } catch (error) {
                console.error('Phase 5 failed:', error);
                result.phases[4].error = error.message;
            }
            
            completedWeight += phases[4].weight;
        }

        // Phase 6: Financial Intelligence
        if (options.includeFinancial) {
            await this.updateProgress(jobId, 'Gathering financial intelligence...', completedWeight / totalWeight * 100);
            
            try {
                const financialData = await this.gatherFinancialIntelligence(target);
                result.data.financialData = { ...result.data.financialData, ...financialData.data };
                result.data.citations.push(...financialData.citations);
                result.phases[5].completed = true;
                result.phases[5].data = { dataPoints: Object.keys(financialData.data).length };
            } catch (error) {
                console.error('Phase 6 failed:', error);
                result.phases[5].error = error.message;
            }
            
            completedWeight += phases[5].weight;
        }

        // Phase 7: Educational Background
        if (options.includeEducation) {
            await this.updateProgress(jobId, 'Gathering educational background...', completedWeight / totalWeight * 100);
            
            try {
                const educationData = await this.gatherEducationalBackground(target);
                result.data.educationalBackground = { ...result.data.educationalBackground, ...educationData.data };
                result.data.citations.push(...educationData.citations);
                result.phases[6].completed = true;
                result.phases[6].data = { institutionsFound: Object.keys(educationData.data).length };
            } catch (error) {
                console.error('Phase 7 failed:', error);
                result.phases[6].error = error.message;
            }
            
            completedWeight += phases[6].weight;
        }

        // Phase 8: Deep Analysis & Enrichment
        if (options.deepAnalysis) {
            await this.updateProgress(jobId, 'Performing deep analysis and enrichment...', completedWeight / totalWeight * 100);
            
            try {
                const analysisData = await this.performEnhancedAnalysis(target, result.data);
                result.data.metadata.deepAnalysis = analysisData.analysis;
                result.data.metadata.confidence = analysisData.confidence;
                result.data.metadata.crossReferences = analysisData.crossReferences;
                result.phases[7].completed = true;
                result.phases[7].data = { analysisLength: analysisData.analysis.length };
            } catch (error) {
                console.error('Phase 8 failed:', error);
                result.phases[7].error = error.message;
            }
            
            completedWeight += phases[7].weight;
        }

        // Vectorization phase
        if (options.vectorize) {
            await this.updateProgress(jobId, 'Vectorizing gathered intelligence...', 95);
            
            try {
                await this.vectorizeEnhancedData(result);
                result.vectorized = true;
            } catch (error) {
                console.error('Vectorization failed:', error);
                result.vectorized = false;
                result.vectorizationError = error.message;
            }
        }

        // Generate enhanced report
        await this.updateProgress(jobId, 'Generating comprehensive report...', 98);
        result.report = await this.generateEnhancedReport(result);

        await this.updateProgress(jobId, 'Intelligence gathering completed!', 100);

        return result;
    }

    /**
     * Enhanced contact intelligence gathering
     */
    async gatherEnhancedContacts(target) {
        const contacts = [];
        const citations = [];

        // Use multiple contact discovery methods
        const contactMethods = [
            () => this.apiModules.peoplesDataLab.searchPerson(target),
            () => this.apiModules.dehashed.searchCredentials(target),
            () => this.apiModules.snov.findEmails(target),
            () => this.searchEmailPatterns(target),
            () => this.searchPhonePatterns(target)
        ];

        const contactResults = await Promise.allSettled(contactMethods.map(method => method()));

        contactResults.forEach((result, index) => {
            if (result.status === 'fulfilled' && result.value) {
                const data = result.value;
                if (data.emails) {
                    contacts.push(...data.emails.map(email => ({ 
                        type: 'email', 
                        value: email, 
                        source: this.getContactMethodName(index),
                        confidence: this.calculateContactConfidence(email, 'email')
                    })));
                }
                if (data.phones) {
                    contacts.push(...data.phones.map(phone => ({ 
                        type: 'phone', 
                        value: phone, 
                        source: this.getContactMethodName(index),
                        confidence: this.calculateContactConfidence(phone, 'phone')
                    })));
                }
                if (data.citations) {
                    citations.push(...data.citations);
                }
            }
        });

        return { contacts: this.deduplicateContacts(contacts), citations };
    }

    /**
     * Comprehensive social intelligence gathering
     */
    async gatherComprehensiveSocial(target) {
        const profiles = {};
        const citations = [];

        // Enhanced social media discovery using Perplexity search
        const socialPlatforms = [
            'LinkedIn', 'Twitter', 'Facebook', 'Instagram', 'GitHub', 
            'YouTube', 'TikTok', 'Reddit', 'Medium', 'AngelList'
        ];

        for (const platform of socialPlatforms) {
            try {
                const socialQuery = `"${target}" ${platform.toLowerCase()} profile social media account`;
                const profileData = await this.apiModules.perplexity.search(socialQuery);
                
                if (profileData && profileData.content) {
                    const extractedProfiles = this.extractSocialProfilesFromContent(profileData.content, platform);
                    if (extractedProfiles.length > 0) {
                        profiles[platform.toLowerCase()] = extractedProfiles;
                        citations.push(...(profileData.citations || []));
                    }
                }
            } catch (error) {
                console.warn(`Social search failed for ${platform}:`, error.message);
            }
        }

        return { profiles, citations };
    }

    /**
     * Enhanced web presence analysis
     */
    async gatherEnhancedWebPresence(target) {
        const websites = [];
        const citations = [];

        try {
            // Use multiple web discovery methods
            const webResult = await this.apiModules.perplexity.searchWebPresence(target);
            
            if (webResult && webResult.citations) {
                // Enhanced web scraping with better content analysis
                const scrapedData = await this.apiModules.webScraper.scrapeUrls(
                    webResult.citations.slice(0, 10) // More URLs for comprehensive analysis
                );
                
                websites.push(...scrapedData.websites.map(site => ({
                    ...site,
                    relevanceScore: this.calculateRelevanceScore(site.content, target),
                    contentAnalysis: this.analyzeWebContent(site.content),
                    lastUpdated: new Date().toISOString()
                })));
                
                citations.push(...webResult.citations);
            }
        } catch (error) {
            console.error('Enhanced web presence gathering failed:', error);
        }

        return { websites, citations };
    }

    /**
     * News and media intelligence gathering
     */
    async gatherNewsIntelligence(target) {
        const articles = [];
        const citations = [];

        try {
            // Search for news articles and media mentions
            const newsQuery = `"${target}" news articles recent mentions media coverage press`;
            const newsResult = await this.apiModules.perplexity.search(newsQuery);
            
            if (newsResult && newsResult.content) {
                // Extract and analyze news mentions
                const newsData = this.extractNewsInformation(newsResult.content, target);
                articles.push(...newsData.articles);
                citations.push(...(newsResult.citations || []));
            }
        } catch (error) {
            console.error('News intelligence gathering failed:', error);
        }

        return { articles, citations };
    }

    /**
     * Financial intelligence gathering
     */
    async gatherFinancialIntelligence(target) {
        const data = {};
        const citations = [];

        try {
            // Search for financial information
            const financialQuery = `"${target}" net worth salary income investments financial wealth assets`;
            const financialResult = await this.apiModules.perplexity.search(financialQuery);
            
            if (financialResult && financialResult.content) {
                data.financialMentions = this.extractFinancialData(financialResult.content);
                citations.push(...(financialResult.citations || []));
            }
        } catch (error) {
            console.error('Financial intelligence gathering failed:', error);
        }

        return { data, citations };
    }

    /**
     * Educational background gathering
     */
    async gatherEducationalBackground(target) {
        const data = {};
        const citations = [];

        try {
            // Search for educational information
            const educationQuery = `"${target}" education university college degree alma mater academic background`;
            const educationResult = await this.apiModules.perplexity.search(educationQuery);
            
            if (educationResult && educationResult.content) {
                data.educationalMentions = this.extractEducationalData(educationResult.content);
                citations.push(...(educationResult.citations || []));
            }
        } catch (error) {
            console.error('Educational background gathering failed:', error);
        }

        return { data, citations };
    }

    /**
     * Enhanced analysis and cross-referencing
     */
    async performEnhancedAnalysis(target, gatheredData) {
        try {
            const analysisPrompt = `Perform comprehensive OSINT analysis for "${target}":

Personal Info: ${Object.keys(gatheredData.personalInfo).length} fields
Company Info: ${Object.keys(gatheredData.companyInfo).length} fields
Social Profiles: ${Object.keys(gatheredData.socialProfiles).length} platforms
Contacts: ${gatheredData.emailsPhones.length} found
Web Presence: ${gatheredData.webPresence.length} websites
News Articles: ${gatheredData.newsArticles.length} mentions
Financial Data: ${Object.keys(gatheredData.financialData).length} data points

Provide:
1. Profile reliability assessment
2. Data consistency analysis
3. Cross-reference verification
4. Risk factors identification
5. Investigation recommendations`;

            const analysis = await perplexityLLm(sonarPro).invoke([
                new SystemMessage("You are an OSINT analysis expert. Provide detailed intelligence analysis."),
                new HumanMessage(analysisPrompt)
            ]);
            
            return {
                analysis: analysis?.content || 'Analysis generation failed',
                confidence: this.calculateDataConfidence(gatheredData),
                crossReferences: this.performCrossReferenceAnalysis(gatheredData),
                networkAnalysis: this.analyzePersonalNetwork(gatheredData)
            };
        } catch (error) {
            console.error('Enhanced analysis failed:', error);
            return {
                analysis: 'Analysis failed due to technical error',
                confidence: { overall: 'low' },
                crossReferences: [],
                networkAnalysis: {}
            };
        }
    }

    /**
     * Job management methods
     */
    async initializeJob(jobId, target, options) {
        const jobData = {
            id: jobId,
            target: target,
            options: options,
            status: 'initializing',
            progress: 0,
            startTime: new Date().toISOString(),
            phases: []
        };

        await setRedisData({
            key: this.keys.queue(jobId),
            value: jobData,
            expiryInSeconds: this.config.queueExpiry
        });

        this.activeJobs.set(jobId, jobData);
    }

    async updateProgress(jobId, message, percentage) {
        const progressData = {
            jobId: jobId,
            message: message,
            percentage: Math.round(percentage),
            timestamp: new Date().toISOString()
        };

        await setRedisData({
            key: this.keys.progress(jobId),
            value: progressData,
            expiryInSeconds: this.config.queueExpiry
        });

        // Update active job tracking
        if (this.activeJobs.has(jobId)) {
            const job = this.activeJobs.get(jobId);
            job.progress = percentage;
            job.currentMessage = message;
            this.activeJobs.set(jobId, job);
        }

        console.log(`📊 Job ${jobId}: ${percentage}% - ${message}`);
    }

    async completeJob(jobId, result) {
        const completionData = {
            jobId: jobId,
            status: 'completed',
            result: result,
            completedAt: new Date().toISOString()
        };

        await setRedisData({
            key: this.keys.results(jobId),
            value: completionData,
            expiryInSeconds: this.config.cacheExpiry
        });

        this.activeJobs.delete(jobId);
        this.completedJobs.set(jobId, completionData);
    }

    async failJob(jobId, error) {
        const failureData = {
            jobId: jobId,
            status: 'failed',
            error: error.message,
            failedAt: new Date().toISOString()
        };

        await setRedisData({
            key: this.keys.results(jobId),
            value: failureData,
            expiryInSeconds: this.config.cacheExpiry
        });

        this.activeJobs.delete(jobId);
        this.completedJobs.set(jobId, failureData);
    }

    /**
     * Caching methods
     */
    async getCachedResult(target) {
        try {
            return await getRedisData(this.keys.cache(target));
        } catch (error) {
            console.error('Cache retrieval failed:', error);
            return null;
        }
    }

    async cacheResult(target, result) {
        try {
            await setRedisData({
                key: this.keys.cache(target),
                value: result,
                expiryInSeconds: this.config.cacheExpiry
            });
        } catch (error) {
            console.error('Cache storage failed:', error);
        }
    }

    /**
     * Utility methods for enhanced data processing
     */
    getContactMethodName(index) {
        const methods = ['PeoplesDataLab', 'Dehashed', 'Snov', 'EmailPatterns', 'PhonePatterns'];
        return methods[index] || 'Unknown';
    }

    extractSocialProfilesFromContent(content, platform) {
        const profiles = [];
        const platformPatterns = {
            linkedin: /linkedin\.com\/in\/[\w\-]+/gi,
            twitter: /twitter\.com\/[\w\-]+/gi,
            facebook: /facebook\.com\/[\w\-\.]+/gi,
            instagram: /instagram\.com\/[\w\-\.]+/gi,
            github: /github\.com\/[\w\-]+/gi,
            youtube: /youtube\.com\/[@\w\-]+/gi
        };

        const pattern = platformPatterns[platform.toLowerCase()];
        if (pattern) {
            const matches = content.match(pattern);
            if (matches) {
                profiles.push(...matches.map(match => ({
                    url: match.startsWith('http') ? match : `https://${match}`,
                    platform: platform,
                    confidence: 0.8
                })));
            }
        }

        return profiles;
    }

    calculateContactConfidence(contact, type) {
        let confidence = 0.5;
        
        if (type === 'email') {
            if (contact.includes('@')) confidence += 0.3;
            if (contact.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) confidence += 0.2;
        } else if (type === 'phone') {
            if (contact.match(/^\+?[\d\s\-\(\)]+$/)) confidence += 0.3;
            if (contact.length >= 10) confidence += 0.2;
        }
        
        return Math.min(confidence, 1.0);
    }

    deduplicateContacts(contacts) {
        const seen = new Set();
        return contacts.filter(contact => {
            const key = `${contact.type}:${contact.value}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    }

    calculateRelevanceScore(content, target) {
        if (!content || !target) return 0;
        
        const targetLower = target.toLowerCase();
        const contentLower = content.toLowerCase();
        
        let score = 0;
        if (contentLower.includes(targetLower)) score += 0.5;
        
        const nameParts = targetLower.split(' ');
        nameParts.forEach(part => {
            if (contentLower.includes(part)) score += 0.1;
        });
        
        return Math.min(score, 1.0);
    }

    analyzeWebContent(content) {
        return {
            wordCount: content ? content.split(' ').length : 0,
            hasContactInfo: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(content),
            hasSocialLinks: /(linkedin|twitter|facebook|instagram)/.test(content),
            language: 'en'
        };
    }

    extractNewsInformation(content, target) {
        const articles = [];
        const sentences = content.split('.');
        
        sentences.forEach(sentence => {
            if (sentence.toLowerCase().includes(target.toLowerCase()) && 
                (sentence.includes('news') || sentence.includes('report') || sentence.includes('announced'))) {
                articles.push({
                    snippet: sentence.trim(),
                    relevance: this.calculateRelevanceScore(sentence, target),
                    extractedAt: new Date().toISOString()
                });
            }
        });
        
        return { articles };
    }

    extractFinancialData(content) {
        const patterns = {
            netWorth: /net worth.*?\$?[\d,.]+(billion|million|thousand)?/gi,
            salary: /salary.*?\$?[\d,.]+(billion|million|thousand)?/gi,
            investment: /invest(ed|ment).*?\$?[\d,.]+(billion|million|thousand)?/gi
        };
        
        const extracted = {};
        Object.entries(patterns).forEach(([key, pattern]) => {
            const matches = content.match(pattern);
            if (matches) {
                extracted[key] = matches;
            }
        });
        
        return extracted;
    }

    extractEducationalData(content) {
        const patterns = {
            university: /(university|college) of [a-zA-Z\s]+/gi,
            degree: /(bachelor|master|phd|doctorate).*?(in|of) [a-zA-Z\s]+/gi,
            graduation: /graduat(ed|ion).*?\d{4}/gi
        };
        
        const extracted = {};
        Object.entries(patterns).forEach(([key, pattern]) => {
            const matches = content.match(pattern);
            if (matches) {
                extracted[key] = matches;
            }
        });
        
        return extracted;
    }

    calculateDataConfidence(gatheredData) {
        return {
            personal: this.calculateFieldConfidence(gatheredData.personalInfo),
            company: this.calculateFieldConfidence(gatheredData.companyInfo),
            social: Object.keys(gatheredData.socialProfiles).length > 0 ? 'medium' : 'low',
            contacts: gatheredData.emailsPhones.length > 0 ? 'medium' : 'low',
            web: gatheredData.webPresence.length > 0 ? 'medium' : 'low',
            overall: 'medium'
        };
    }

    calculateFieldConfidence(fieldData) {
        const fieldCount = Object.keys(fieldData).length;
        if (fieldCount > 10) return 'high';
        if (fieldCount > 5) return 'medium';
        if (fieldCount > 0) return 'low';
        return 'none';
    }

    performCrossReferenceAnalysis(gatheredData) {
        const crossRefs = [];
        
        gatheredData.emailsPhones.forEach(contact => {
            if (contact.type === 'email' && contact.value.includes('@')) {
                const domain = contact.value.split('@')[1];
                if (gatheredData.companyInfo && 
                    JSON.stringify(gatheredData.companyInfo).toLowerCase().includes(domain.toLowerCase())) {
                    crossRefs.push({
                        type: 'email_company_match',
                        confidence: 'high',
                        description: `Email domain ${domain} matches company information`
                    });
                }
            }
        });
        
        return crossRefs;
    }

    analyzePersonalNetwork(gatheredData) {
        return {
            socialConnections: Object.keys(gatheredData.socialProfiles).length,
            webPresence: gatheredData.webPresence.length,
            professionalAssociations: [],
            personalAssociations: []
        };
    }

    async searchEmailPatterns(target) {
        return { emails: [], citations: [] };
    }

    async searchPhonePatterns(target) {
        return { phones: [], citations: [] };
    }

    async vectorizeEnhancedData(result) {
        try {
            const dataToVectorize = this.compileEnhancedData(result.data);
            
            if (dataToVectorize.length > 100) {
                await this.vectorModule.storeIntelligence(
                    dataToVectorize,
                    {
                        ...result.data.metadata,
                        target: result.target,
                        sessionId: result.sessionId,
                        enhanced: true
                    },
                    this.config.namespace
                );
            }
        } catch (error) {
            console.error('Enhanced vectorization failed:', error);
            throw error;
        }
    }

    compileEnhancedData(data) {
        const textParts = [
            JSON.stringify(data.personalInfo),
            JSON.stringify(data.companyInfo),
            JSON.stringify(data.socialProfiles),
            JSON.stringify(data.financialData),
            JSON.stringify(data.educationalBackground),
            data.emailsPhones.map(c => c.value).join(', '),
            data.webPresence.map(w => w.content).join('\n\n'),
            data.newsArticles.map(a => a.snippet).join('\n\n')
        ];
        
        return textParts.filter(part => part && part.length > 10).join('\n\n');
    }

    async generateEnhancedReport(result) {
        try {
            const reportPrompt = `Generate comprehensive OSINT report for "${result.target}":

Data Summary:
- Personal Info: ${Object.keys(result.data.personalInfo).length} fields
- Company Info: ${Object.keys(result.data.companyInfo).length} fields  
- Social Profiles: ${Object.keys(result.data.socialProfiles).length} platforms
- Contacts: ${result.data.emailsPhones.length} found
- Web Presence: ${result.data.webPresence.length} websites
- Citations: ${result.data.citations.length} sources

Provide professional intelligence report with executive summary, key findings, confidence assessment, and recommendations.`;

            const report = await perplexityLLm(sonarPro).invoke([
                new SystemMessage("You are a professional intelligence analyst. Generate comprehensive OSINT reports."),
                new HumanMessage(reportPrompt)
            ]);
            return report?.content || 'Enhanced report generation failed';
        } catch (error) {
            console.error('Enhanced report generation failed:', error);
            return 'Enhanced report generation failed due to technical error';
        }
    }

    /**
     * Public API methods for job management
     */
    async getJobProgress(jobId) {
        try {
            return await getRedisData(this.keys.progress(jobId));
        } catch (error) {
            console.error('Failed to get job progress:', error);
            return null;
        }
    }

    async getJobResults(jobId) {
        try {
            return await getRedisData(this.keys.results(jobId));
        } catch (error) {
            console.error('Failed to get job results:', error);
            return null;
        }
    }

    async cancelJob(jobId) {
        try {
            await deleteRedisData(this.keys.queue(jobId));
            await deleteRedisData(this.keys.progress(jobId));
            this.activeJobs.delete(jobId);
            return true;
        } catch (error) {
            console.error('Failed to cancel job:', error);
            return false;
        }
    }

    getActiveJobs() {
        return Array.from(this.activeJobs.values());
    }

    async clearCache(target) {
        try {
            await deleteRedisData(this.keys.cache(target));
            return true;
        } catch (error) {
            console.error('Failed to clear cache:', error);
            return false;
        }
    }

    /**
     * Basic intelligence gathering (replacing the original osintCore.gatherIntelligence call)
     */
    async gatherBasicIntelligence(target, options = {}) {
        const result = {
            success: true,
            data: {
                personalInfo: {},
                companyInfo: {},
                citations: []
            }
        };

        try {
            // Use Perplexity for basic personal and company information
            if (options.includePersonal) {
                const personalQuery = `"${target}" biography background personal information career`;
                const personalResult = await perplexityLLm(sonarPro).invoke([
                    new SystemMessage("You are a helpful research assistant. Provide comprehensive and accurate information based on current web sources."),
                    new HumanMessage(personalQuery)
                ]);
                if (personalResult?.content) {
                    result.data.personalInfo = this.extractPersonalInfo(personalResult.content, target);
                    if (personalResult.additional_kwargs?.citations) {
                        result.data.citations.push(...personalResult.additional_kwargs.citations);
                    }
                }
            }

            if (options.includeCompany) {
                const companyQuery = `"${target}" company organization work employment position`;
                const companyResult = await perplexityLLm(sonarPro).invoke([
                    new SystemMessage("You are a helpful research assistant. Provide comprehensive and accurate information based on current web sources."),
                    new HumanMessage(companyQuery)
                ]);
                if (companyResult?.content) {
                    result.data.companyInfo = this.extractCompanyInfo(companyResult.content, target);
                    if (companyResult.additional_kwargs?.citations) {
                        result.data.citations.push(...companyResult.additional_kwargs.citations);
                    }
                }
            }

            return result;
        } catch (error) {
            console.error('Basic intelligence gathering failed:', error);
            return {
                success: false,
                error: error.message,
                data: { personalInfo: {}, companyInfo: {}, citations: [] }
            };
        }
    }

    /**
     * Extract personal information from content
     */
    extractPersonalInfo(content, target) {
        const personalInfo = {};
        
        // Extract basic information using regex patterns
        const patterns = {
            age: /age (\d+)|(\d+) years old/i,
            born: /born (?:in )?(\d{4})|birth year (\d{4})/i,
            education: /(university|college|graduated|degree) ([^.]+)/i,
            location: /lives? in ([^,]+)|based in ([^,]+)|from ([^,]+)/i
        };

        Object.entries(patterns).forEach(([key, pattern]) => {
            const match = content.match(pattern);
            if (match) {
                personalInfo[key] = match[1] || match[2] || match[0];
            }
        });

        // Add target name
        personalInfo.name = target;
        
        return personalInfo;
    }

    /**
     * Extract company information from content
     */
    extractCompanyInfo(content, target) {
        const companyInfo = {};
        
        // Extract company information using regex patterns
        const patterns = {
            company: /works? at ([^,]+)|employed by ([^,]+)|CEO of ([^,]+)|founder of ([^,]+)/i,
            position: /position ([^,]+)|title ([^,]+)|role ([^,]+)/i,
            industry: /industry ([^,]+)|sector ([^,]+)/i
        };

        Object.entries(patterns).forEach(([key, pattern]) => {
            const match = content.match(pattern);
            if (match) {
                companyInfo[key] = match[1] || match[2] || match[3] || match[0];
            }
        });
        
        return companyInfo;
    }

    /**
     * Query intelligence from vector store
     */
    async queryIntelligence(query, limit = 10) {
        return await this.queryModule.searchIntelligence(query, limit);
    }

    /**
     * Add data to vector store
     */
    async addToVectorStore(textData, metadata) {
        return await this.vectorModule.storeIntelligence(textData, metadata, this.config.namespace);
    }
}

/**
 * API Module Classes
 */

/**
 * Perplexity Search Module
 */
class PerplexityModule {
    constructor() {
        this.apiKey = envVariables.PERPLEXITY_API_KEY;
    }

    async search(query) {
        try {
            if (!this.apiKey) {
                throw new Error("Perplexity API key not configured");
            }

            const messages = [
                new SystemMessage("You are a helpful research assistant. Provide comprehensive and accurate information based on current web sources."),
                new HumanMessage(query)
            ];

            const response = await perplexityLLm(sonarPro).invoke(messages);
            
            return {
                content: response.content || response,
                citations: this.extractCitations(response.content || response),
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error("Perplexity search failed:", error);
            throw error;
        }
    }

    async searchWebPresence(target) {
        const query = `"${target}" website blog personal site professional profile online presence`;
        return await this.search(query);
    }

    extractCitations(content) {
        // Extract URLs from content
        const urlPattern = /https?:\/\/[^\s\)]+/g;
        const urls = content.match(urlPattern) || [];
        
        return urls.map(url => ({
            url: url,
            source: new URL(url).hostname,
            type: 'web'
        }));
    }
}

/**
 * People's Data Lab Module
 */
class PeoplesDataLabModule {
    constructor() {
        this.apiKey = envVariables.PEOPLES_DATA_LAB_API_KEY;
        this.baseUrl = "https://api.peopledatalabs.com/v5";
    }

    async searchPerson(name) {
        try {
            if (!this.apiKey) {
                console.warn("People's Data Lab API key not configured");
                return { personalInfo: {}, emails: [], phones: [], citations: [] };
            }

            const params = new URLSearchParams({
                query: JSON.stringify({
                    bool: {
                        must: [
                            { term: { full_name: name } }
                        ]
                    }
                }),
                size: 10
            });

            const response = await axios.get(`${this.baseUrl}/person/search?${params}`, {
                headers: {
                    'X-Api-Key': this.apiKey,
                    'Content-Type': 'application/json'
                }
            });

            return this.formatPDLResponse(response.data);
        } catch (error) {
            console.error("People's Data Lab search failed:", error);
            return { personalInfo: {}, emails: [], phones: [], citations: [] };
        }
    }

    formatPDLResponse(data) {
        const result = {
            personalInfo: {},
            emails: [],
            phones: [],
            citations: []
        };

        if (data.data && data.data.length > 0) {
            const person = data.data[0];
            
            result.personalInfo = {
                name: person.full_name,
                location: person.location_name,
                industry: person.industry,
                job_title: person.job_title,
                company: person.job_company_name
            };

            if (person.emails) {
                result.emails = person.emails.map(email => email.address).filter(Boolean);
            }

            if (person.phone_numbers) {
                result.phones = person.phone_numbers.filter(Boolean);
            }

            result.citations.push({
                source: "People's Data Lab",
                type: "people_database",
                timestamp: new Date().toISOString()
            });
        }

        return result;
    }
}

/**
 * Dehashed Module
 */
class DehashedModule {
    constructor() {
        this.apiKey = envVariables.DEHASHED_API_KEY;
        this.username = envVariables.DEHASHED_USERNAME || "default";
        this.baseUrl = "https://api.dehashed.com/search";
    }

    async searchCredentials(query) {
        try {
            if (!this.apiKey) {
                console.warn("Dehashed API key not configured");
                return { emails: [], phones: [], usernames: [], citations: [] };
            }

            const params = new URLSearchParams({
                query: `name:${query}`,
                size: 100
            });

            const response = await axios.get(`${this.baseUrl}?${params}`, {
                headers: {
                    'Accept': 'application/json'
                },
                auth: {
                    username: this.username,
                    password: this.apiKey
                }
            });

            return this.formatDehashedResponse(response.data);
        } catch (error) {
            console.warn("Dehashed search failed:", error.message);
            // Return empty results instead of throwing error
            return { emails: [], phones: [], usernames: [], citations: [] };
        }
    }

    formatDehashedResponse(data) {
        const result = {
            emails: [],
            phones: [],
            usernames: [],
            citations: []
        };

        if (data.entries) {
            const emails = new Set();
            const phones = new Set();
            const usernames = new Set();

            data.entries.forEach(entry => {
                if (entry.email) emails.add(entry.email);
                if (entry.phone) phones.add(entry.phone);
                if (entry.username) usernames.add(entry.username);
            });

            result.emails = Array.from(emails);
            result.phones = Array.from(phones);
            result.usernames = Array.from(usernames);

            result.citations.push({
                source: "Dehashed",
                type: "breach_database",
                timestamp: new Date().toISOString(),
                count: data.entries.length
            });
        }

        return result;
    }
}

/**
 * Snov Module
 */
class SnovModule {
    constructor() {
        this.userId = envVariables.SNOV_USER_ID;
        this.secretKey = envVariables.SNOV_SECRET_KEY;
        this.baseUrl = "https://api.snov.io/v1";
    }

    async findEmails(domain) {
        try {
            if (!this.userId || !this.secretKey) {
                console.warn("Snov credentials not configured");
                return { emails: [], citations: [] };
            }

            // Extract domain from company name if needed
            const searchDomain = domain.includes('.') ? domain : `${domain.toLowerCase().replace(/\s+/g, '')}.com`;

            const params = new URLSearchParams({
                user_id: this.userId,
                secret: this.secretKey,
                domain: searchDomain
            });

            const response = await axios.get(`${this.baseUrl}/domain-emails-count?${params}`);
            
            if (response.data && response.data.emails) {
                return {
                    emails: response.data.emails.map(email => email.email),
                    citations: [{
                        source: "Snov",
                        type: "email_finder",
                        timestamp: new Date().toISOString()
                    }]
                };
            }

            return { emails: [], citations: [] };
        } catch (error) {
            console.warn("Snov email search failed:", error.message);
            // Return empty results instead of throwing error
            return { emails: [], citations: [] };
        }
    }
}

/**
 * Prospecting Toolkit Module
 */
class ProspectingToolkitModule {
    constructor() {
        this.apiKey = envVariables.PROSPECTING_TOOLKIT_API_KEY;
    }

    async searchSocial(name) {
        try {
            if (!this.apiKey) {
                console.warn("Prospecting Toolkit API key not configured");
                return { profiles: {}, citations: [] };
            }

            // This would integrate with Prospecting Toolkit API
            // For now, return empty results
            return { profiles: {}, citations: [] };
        } catch (error) {
            console.error("Prospecting Toolkit search failed:", error);
            return { profiles: {}, citations: [] };
        }
    }
}

/**
 * Web Scraper Module (Firecrawl integration)
 */
class WebScraperModule {
    constructor() {
        this.apiKey = envVariables.FIRECRAWL_API_KEY;
    }

    async scrapeUrls(urls) {
        try {
            const websites = [];
            
            for (const url of urls.slice(0, 5)) { // Limit to 5 URLs
                try {
                    const scrapedData = await scrapeUrlsWithFirecrawl([url], researchScrapingConfig);
                    if (scrapedData && scrapedData.length > 0) {
                        websites.push({
                            url: url,
                            content: scrapedData[0].content || scrapedData[0],
                            title: scrapedData[0].title || '',
                            timestamp: new Date().toISOString()
                        });
                    }
                } catch (error) {
                    console.warn(`Failed to scrape ${url}:`, error.message);
                }
            }

            return { websites };
        } catch (error) {
            console.error("Web scraping failed:", error);
            return { websites: [] };
        }
    }
}

/**
 * Vectorization Module
 */
class VectorizationModule {
    constructor(config) {
        this.config = config;
        this.pinecone = new Pinecone({ apiKey: envVariables.PINECONE_API_KEY });
    }

    async storeIntelligence(textData, metadata, namespace) {
        try {
            // Create chunks
            const chunks = splitIntoChunks(textData, this.config.chunkSize || 8000);
            
            // Get embeddings
            const embeddings = getEmbeddingsInstance();
            
            // Store in Pinecone
            const index = this.pinecone.index(this.config.indexName || newVector);
            
            const vectors = [];
            for (let i = 0; i < chunks.length; i++) {
                const embedding = await embeddings.embedQuery(chunks[i]);
                vectors.push({
                    id: `${metadata.sessionId}-${Date.now()}-${i}`,
                    values: embedding,
                    metadata: {
                        ...metadata,
                        content: chunks[i],
                        chunkIndex: i,
                        totalChunks: chunks.length
                    }
                });
            }

            if (namespace) {
                await index.namespace(namespace).upsert(vectors);
            } else {
                await index.upsert(vectors);
            }

            return true;
        } catch (error) {
            console.error("Vectorization failed:", error);
            throw error;
        }
    }
}

/**
 * Query Retrieval Module
 */
class QueryRetrievalModule {
    constructor(config) {
        this.config = config;
    }

    async searchIntelligence(query, limit = 10) {
        try {
            const results = await queryPinecone(query, limit, {
                indexName: this.config.indexName || newVector,
                namespace: this.config.namespace,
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
            console.error("Query search failed:", error);
            return {
                success: false,
                results: [],
                query: query,
                error: error.message
            };
        }
    }
}

export default OSINTCore;
