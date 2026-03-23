import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { setRedisData, getRedisData, appendRedisData } from "../../db/connections/redis.js"
import { v4 as uuidv4 } from "uuid";
import {
    createVectorStoreScraperJob,
    updateVectorStoreScraperJob,
    getVectorStoreScraperJobById
} from "../../db/services/personalKnowledge/vectorStoreScraperJob.db.js";
import {
    createVectorStoreScraperCitations,
    updateCitationsByUrls,
    getCitationStatsForJob
} from "../../db/services/personalKnowledge/vectorStoreScraperCitations.db.js";
import { scrapeUrlsWithFirecrawl, researchScrapingConfig, defaultScrapingConfig } from "../../services/lang/tools/personalKnowledge/firecrawlConfig.js";
import { openaiLLm, perplexityLLm } from "../../services/lang/llms.js";
import { deepResearch, GPT4_1, sonar, sonarPro } from "../../services/lang/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { currDateInStr } from "../../services/lang/prompts/arx_system_config.js";
import { fetchUrlsMetadata } from "../../utils/getMetadataOfUrl.js";
import { queryPinecone } from "../../services/pineconeStore.js";
import { getEmbeddingsInstance, splitIntoChunks } from "../../services/lang/tools/personalKnowledge/embeddingUtils.js";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import envVariables from "../../config/envConfig.js";
import { expandedSectionResponse } from "../../config/Schema.js";
import FirecrawlApp from "@mendable/firecrawl-js";

/**
 * Start async knowledge processing
 */
export async function startProcessingKnowledge(req, res) {
    try {
        const {
            userId,
            collectionId,
            query,
            urls = [],
            indexName = "personal-knowledge"
        } = req.body;

        // Validate required fields
        if (!userId || !collectionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId and collectionId are required")
            );
        }

        if (!query && urls.length === 0) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Either query for search or URLs for scraping are required")
            );
        }

        // Generate unique job ID
        const jobId = uuidv4();
        const namespace = `user-${userId}-collection-${collectionId}`;

        // Create persistent database record (optional - continue if fails)
        let dbJobId = null;
        try {
            const dbJobResult = await createVectorStoreScraperJob({
                jobName: `Knowledge Processing - ${query || 'Web Scraping'}`,
                prompt: query,
                reasoning: null, // Will be updated with expanded query
                userId,
                collectionId,
                originalQuery: query,
                expandedQuery: null,
                jobId // Redis job ID for cross-reference
            });

            if (dbJobResult.success) {
                dbJobId = dbJobResult.data.id;
                console.log(`Created database job record with ID: ${dbJobId}`);
            } else {
                console.warn("Failed to create database job record (continuing without DB):", dbJobResult.error);
            }
        } catch (error) {
            console.warn("Database operation failed (continuing without DB):", error.message);
        }

        // Initialize job status in Redis with extended expiry
        const jobStatus = {
            jobId,
            dbJobId, // Database job ID for persistent storage
            userId,
            collectionId,
            query,
            urls,
            indexName,
            namespace,
            status: "initiated",
            progress: 0,
            currentStep: "Starting knowledge processing...",
            startTime: new Date().toISOString(),
            scrapeCitations: [], // <-- new field, replaces foundUrls/scrapedUrls/etc
            error: null
        };

        await setRedisData({
            key: `knowledge-job-${jobId}`,
            value: jobStatus,
            expiryInSeconds: 14400 // 4 hours (increased from 2 hours)
        });

        // Store initial job status in database for persistence
        if (dbJobId) {
            try {
                await updateVectorStoreScraperJob(dbJobId, {
                    reasoning: JSON.stringify({
                        jobStatus: 'initiated',
                        progress: 0,
                        currentStep: 'Starting knowledge processing...',
                        redisJobId: jobId,
                        timestamp: new Date().toISOString()
                    })
                });
            } catch (error) {
                console.warn("Failed to store initial status in database:", error.message);
            }
        }

        // Start async processing (don't await) - This ensures background processing
        setImmediate(() => {
            processKnowledgeAsync(jobId, jobStatus).catch(async (error) => {
                console.error(`Job ${jobId} failed:`, error);
                await updateJobStatus(jobId, {
                    status: "failed",
                    error: error.message,
                    currentStep: "Processing failed",
                    endTime: new Date().toISOString()
                });
            });
        });

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    jobId,
                    dbJobId,
                    status: "initiated",
                    message: "Knowledge processing started. Use the progress API to track status."
                },
                "Knowledge processing job initiated successfully"
            )
        );

    } catch (error) {
        console.error("Error starting knowledge processing:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Get processing progress with fallback to database
 */
export async function getProcessingProgress(req, res) {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "jobId is required")
            );
        }

        // Try to get from Redis first
        let jobStatus = await getRedisData(`knowledge-job-${jobId}`);

        // If not found in Redis, try to reconstruct from database
        if (!jobStatus) {
            console.log(`Job ${jobId} not found in Redis, attempting database recovery...`);

            try {
                // Try to find the database job by Redis jobId
                // Note: You might need to add a method to search by jobId instead of ID
                const dbJobResult = await getVectorStoreScraperJobById(jobId);

                if (dbJobResult.success) {
                    const dbJob = dbJobResult.data;

                    // Reconstruct basic job status from database
                    jobStatus = {
                        jobId: jobId,
                        dbJobId: dbJob.id,
                        userId: dbJob.userId,
                        collectionId: dbJob.collectionId,
                        query: dbJob.originalQuery || dbJob.prompt,
                        status: "unknown", // Default status when Redis is expired
                        progress: 100, // Assume completed if found in DB
                        currentStep: "Redis data expired - check database for completion status",
                        startTime: dbJob.createdAt,
                        scrapeCitations: dbJob.scrapeCitations ? JSON.parse(dbJob.scrapeCitations) : [],
                        error: null,
                        recoveredFromDatabase: true,
                        lastUpdated: new Date().toISOString()
                    };

                    // Try to parse reasoning field for additional status info
                    if (dbJob.reasoning) {
                        try {
                            const reasoningData = JSON.parse(dbJob.reasoning);
                            if (reasoningData.jobStatus) {
                                jobStatus.status = reasoningData.jobStatus;
                            }
                            if (reasoningData.progress) {
                                jobStatus.progress = reasoningData.progress;
                            }
                            if (reasoningData.currentStep) {
                                jobStatus.currentStep = reasoningData.currentStep;
                            }
                            if (reasoningData.vectorsStored) {
                                jobStatus.vectorsStored = reasoningData.vectorsStored;
                            }
                        } catch (parseError) {
                            console.warn("Failed to parse reasoning data:", parseError.message);
                        }
                    }

                    // Get citation data if available
                    try {
                        const citationResult = await getCitationStatsForJob(dbJob.id);
                        if (citationResult.success && citationResult.data) {
                            jobStatus.foundUrlsMetadata = citationResult.data.citations || [];
                            jobStatus.foundUrls = citationResult.data.citations?.map(c => c.url) || [];
                            jobStatus.scrapedUrls = citationResult.data.completedCitations?.map(c => c.url) || [];
                            jobStatus.failedUrls = citationResult.data.failedCitations?.map(c => c.url) || [];
                        }
                    } catch (citationError) {
                        console.warn("Failed to get citation data:", citationError.message);
                    }
                } else {
                    return res.status(404).json(
                        new apiError(404, "Not Found", "Job not found in Redis or database")
                    );
                }
            } catch (dbError) {
                console.error("Database recovery failed:", dbError.message);
                return res.status(404).json(
                    new apiError(404, "Not Found", "Job not found or expired, and database recovery failed")
                );
            }
        }

        // Only return the new structure
        return res.status(200).json(
            new apiResponse(
                200,
                {
                    jobId: jobStatus.jobId,
                    dbJobId: jobStatus.dbJobId,
                    userId: jobStatus.userId,
                    collectionId: jobStatus.collectionId,
                    query: jobStatus.query,
                    status: jobStatus.status,
                    progress: jobStatus.progress,
                    currentStep: jobStatus.currentStep,
                    startTime: jobStatus.startTime,
                    scrapeCitations: jobStatus.scrapeCitations || [],
                    error: jobStatus.error,
                    lastUpdated: jobStatus.lastUpdated,
                    recoveredFromDatabase: jobStatus.recoveredFromDatabase
                },
                jobStatus.recoveredFromDatabase ?
                    "Job status recovered from database (Redis data expired)" :
                    "Job status retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error getting processing progress:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Check if job has been cancelled
 */
async function checkJobCancellation(jobId) {
    const currentStatus = await getRedisData(`knowledge-job-${jobId}`);
    return currentStatus?.status === "cancelled";
}

/**
 * Async processing function with improved error handling and cancellation support
 */
async function processKnowledgeAsync(jobId, initialStatus) {
    let jobStatus = { ...initialStatus };

    try {
        // Step 1: Query Expansion
        await updateJobStatus(jobId, {
            status: "processing",
            progress: 10,
            currentStep: "Expanding query for better search results..."
        });

        // Check for cancellation
        if (await checkJobCancellation(jobId)) {
            console.log(`Job ${jobId} was cancelled during query expansion`);
            return;
        }

        const expandedQuery = await expandQuery(jobStatus.query);
        jobStatus.expandedQuery = expandedQuery;

        await updateJobStatus(jobId, {
            expandedQuery,
            progress: 20,
            currentStep: "Query expanded successfully"
        });

        // Step 2: Perplexity Search (if enabled)
        let urlsToScrape = [...jobStatus.urls];
        let scrapeCitations = [];
        let citationMetadata = [];

        // Step 2: Perplexity Search (if enabled)
        if (jobStatus.urls.length > 0) {
            // If user provided URLs, create initial scrapeCitations
            scrapeCitations = jobStatus.urls.map(url => ({
                url,
                originalUrl: url,
                title: "",
                description: "",
                favicon: "",
                isProcessing: false,
                isCompleted: false,
                isFailed: false,
                reason: ""
            }));
        }

        if (jobStatus.query) {
            console.log("entering")
            await updateJobStatus(jobId, {
                progress: 30,
                currentStep: "Searching for relevant sources with AI..."
            });

            // Check for cancellation
            if (await checkJobCancellation(jobId)) {
                console.log(`Job ${jobId} was cancelled during Perplexity search`);
                return;
            }

            const perplexityResult = await searchWithPerplexityAPI(expandedQuery);
            jobStatus.perplexityResponse = "";
            console.log(perplexityResult, "is here")
            urlsToScrape = [...urlsToScrape, ...(perplexityResult.rawCitations || [])];
            citationMetadata = perplexityResult.citations || [];
            console.log(urlsToScrape, " urlsToScrape after perplexity")
            // Handle citations with complete metadata
            if (perplexityResult.citations && perplexityResult.citations.length > 0) {
                // Merge user URLs and Perplexity citations, dedupe by URL
                const allCitations = [
                    ...scrapeCitations,
                    ...perplexityResult.citations.map(c => ({
                        url: c.url,
                        originalUrl: c.originalUrl || c.url,
                        title: c.title || "",
                        description: c.description || "",
                        isProcessing: false,
                        isCompleted: false,
                        isFailed: false,
                        reason: ""
                    }))
                ];
                // Deduplicate by URL
                const seen = new Set();
                scrapeCitations = allCitations.filter(citation => {
                    if (seen.has(citation.url)) return false;
                    seen.add(citation.url);
                    return true;
                });
            }

            await updateJobStatus(jobId, {
                scrapeCitations,
                foundUrls: jobStatus.foundUrls,
                foundUrlsMetadata: citationMetadata,
                progress: 40,
                currentStep: `Found ${urlsToScrape.length} sources to scrape`
            });

            // Store citations in database with enhanced metadata
            if (jobStatus.dbJobId && citationMetadata && citationMetadata.length > 0) {
                try {
                    console.log("Storing citations in database:", citationMetadata);
                    await createVectorStoreScraperCitations(jobStatus.dbJobId, citationMetadata);
                } catch (error) {
                    console.warn("Failed to store citations in database:", error.message);
                }
            }
        }
        console.log(urlsToScrape, " urlsToScrape")
        if (urlsToScrape.length === 0) {
            throw new Error("No URLs found to scrape. Try a different search query or check if Perplexity found relevant sources.");
        }

        // Step 3: Web Scraping
        await updateJobStatus(jobId, {
            progress: 50,
            currentStep: "Scraping content from web sources...",
            scrapeCitations
        });

        // Check for cancellation before expensive scraping operation
        if (await checkJobCancellation(jobId)) {
            console.log(`Job ${jobId} was cancelled before web scraping`);
            return;
        }

        // Try different scraping approaches if the first one fails
        let scrapedData = [];
        let scrapingAttempts = [];

        // Attempt 1: Use configured scraping method
        try {
            console.log(`🔍 Attempt 1: Using ${urlsToScrape.length >= 10 ? 'parallel' : 'sequential'} scraping`);

            // Get updated job status to ensure we have latest scrapeCitations
            jobStatus = await getRedisData(`knowledge-job-${jobId}`) || jobStatus;

            scrapedData = urlsToScrape.length >= 10
                ? await scrapeURLsWithProgressParallel(urlsToScrape, jobId)
                : await scrapeURLsWithProgress(urlsToScrape, jobId);

            scrapingAttempts.push({
                method: urlsToScrape.length >= 10 ? 'parallel' : 'sequential',
                success: scrapedData.length > 0,
                urlsAttempted: urlsToScrape.length,
                urlsScraped: scrapedData.length,
                successRate: ((scrapedData.length / urlsToScrape.length) * 100).toFixed(1)
            });

            console.log(`📊 Attempt 1 results: ${scrapedData.length}/${urlsToScrape.length} URLs scraped`);
        } catch (scrapingError) {
            console.error(`❌ Attempt 1 failed:`, scrapingError.message);
            scrapingAttempts.push({
                method: urlsToScrape.length >= 10 ? 'parallel' : 'sequential',
                success: false,
                error: scrapingError.message,
                urlsAttempted: urlsToScrape.length,
                urlsScraped: 0
            });
        }

        // Get latest job status with updated scrapeCitations
        jobStatus = await getRedisData(`knowledge-job-${jobId}`) || jobStatus;
        scrapeCitations = jobStatus.scrapeCitations || scrapeCitations;

        // Attempt 2: If first attempt failed or had low success rate, try with simpler config
        if (scrapedData.length < Math.max(1, urlsToScrape.length * 0.2)) {
            try {
                console.log(`🔍 Attempt 2: Trying with minimal configuration`);

                const remainingUrls = urlsToScrape.filter(url =>
                    !scrapedData.some(scraped => scraped.url === url)
                );

                if (remainingUrls.length > 0) {
                    const minimalConfig = { formats: ["markdown"], timeout: 15000 };
                    const additionalData = await scrapeUrlsWithFirecrawl(remainingUrls, minimalConfig, async (progressData) => {
                        if (jobId) {
                            const progressPercent = 50 + Math.floor((progressData.currentIndex / remainingUrls.length) * 15);
                            await updateJobStatus(jobId, {
                                progress: progressPercent,
                                currentStep: `Retrying failed URLs: ${progressData.currentIndex + 1}/${remainingUrls.length}`
                            });
                        }
                    });

                    scrapedData = [...scrapedData, ...additionalData];

                    scrapingAttempts.push({
                        method: 'minimal-config-retry',
                        success: additionalData.length > 0,
                        urlsAttempted: remainingUrls.length,
                        urlsScraped: additionalData.length,
                        successRate: remainingUrls.length > 0 ? ((additionalData.length / remainingUrls.length) * 100).toFixed(1) : 0
                    });
                }
            } catch (retryError) {
                console.error(`❌ Attempt 2 failed:`, retryError.message);
                scrapingAttempts.push({
                    method: 'minimal-config-retry',
                    success: false,
                    error: retryError.message
                });
            }
        }

        // Final check and error handling
        if (scrapedData.length === 0) {
            const errorMessage = `Failed to scrape any content from ${urlsToScrape.length} URLs. ` +
                `Scraping attempts: ${JSON.stringify(scrapingAttempts, null, 2)}`;

            throw new Error(errorMessage);
        }

        // Get final list of scraped and failed URLs
        const scrapedUrls = scrapedData.map(item => item.url);
        const failedUrls = urlsToScrape.filter(url => !scrapedUrls.includes(url));

        // Get latest job status with updated scrapeCitations
        jobStatus = await getRedisData(`knowledge-job-${jobId}`) || jobStatus;
        scrapeCitations = jobStatus.scrapeCitations || scrapeCitations;

        // Final update for consistency (should be mostly redundant if real-time updates worked)
        scrapeCitations = scrapeCitations.map(citation => {
            if (scrapedUrls.includes(citation.url) && !citation.isCompleted) {
                return { ...citation, isProcessing: false, isCompleted: true, isFailed: false, reason: "" };
            } else if (failedUrls.includes(citation.url) && !citation.isFailed) {
                return { ...citation, isProcessing: false, isCompleted: false, isFailed: true, reason: "Scraping failed" };
            }
            return citation;
        });

        await updateJobStatus(jobId, {
            scrapeCitations,
            progress: 70,
            currentStep: `Successfully scraped ${scrapedData.length}/${scrapeCitations.length} sources (${((scrapedData.length / scrapeCitations.length) * 100).toFixed(1)}% success rate)`,
            scrapingAttempts
        });

        // Update citation completion status in database
        if (jobStatus.dbJobId) {
            try {
                await updateCitationsByUrls(jobStatus.dbJobId, scrapedUrls, failedUrls);
            } catch (error) {
                console.warn("Failed to update citation status in database:", error.message);
            }
        }

        // Step 4: Generate embeddings and store in Pinecone
        await updateJobStatus(jobId, {
            progress: 80,
            currentStep: "Generating embeddings and storing in vector database..."
        });

        const vectorResults = await storeInPinecone(
            scrapedData,
            jobStatus.indexName,
            jobStatus.namespace,
            { userId: jobStatus.userId, collectionId: jobStatus.collectionId, query: jobStatus.query },
            jobId
        );

        // Step 5: Complete
        await updateJobStatus(jobId, {
            status: "completed",
            progress: 100,
            currentStep: "Knowledge processing completed successfully",
            endTime: new Date().toISOString(),
            scrapeCitations
        });

        console.log(`✅ Job ${jobId} completed successfully`);

    } catch (error) {
        console.error(`❌ Error in async processing for job ${jobId}:`, error);

        await updateJobStatus(jobId, {
            status: "failed",
            error: error.message,
            currentStep: "Processing failed",
            endTime: new Date().toISOString()
        });

        throw error;
    }
}

/**
 * Update job status in Redis AND database for persistence
 */
async function updateJobStatus(jobId, updates) {
    try {
        const currentStatus = await getRedisData(`knowledge-job-${jobId}`);
        if (currentStatus) {
            const updatedStatus = {
                ...currentStatus,
                ...updates,
                lastUpdated: new Date().toISOString()
            };

            // Update Redis
            await setRedisData({
                key: `knowledge-job-${jobId}`,
                value: updatedStatus,
                expiryInSeconds: 14400 // 4 hours
            });

            // Also update database for persistence
            if (updatedStatus.dbJobId) {
                try {
                    // Persist scrapeCitations as JSON string
                    await updateVectorStoreScraperJob(updatedStatus.dbJobId, {
                        scrapeCitations: JSON.stringify(updatedStatus.scrapeCitations || []),
                        reasoning: JSON.stringify({
                            jobStatus: updatedStatus.status,
                            progress: updatedStatus.progress,
                            currentStep: updatedStatus.currentStep,
                            error: updatedStatus.error,
                            redisJobId: jobId,
                            timestamp: new Date().toISOString()
                        }),
                        numOfTimesDailyUpdated: 1
                    });
                } catch (dbError) {
                    console.warn("Failed to update database status:", dbError.message);
                }
            }
        } else {
            console.warn(`Job ${jobId} not found in Redis, cannot update status`);
        }
    } catch (error) {
        console.error(`Error updating job status for ${jobId}:`, error);
        // Don't throw error to prevent breaking the main process
    }
}

/**
 * Expand query using Perplexity LLM following project patterns
 */
async function expandQuery(originalQuery) {
    try {
        console.log("Expanding query:", originalQuery);

        const perplexityLLM = await perplexityLLm(sonarPro).invoke([
            new SystemMessage(`You are an expert research query expansion specialist. Your task is to analyze and expand user queries to create superior research queries that will find the most relevant and authoritative sources.

CHAIN OF THOUGHT PROCESS:
1. First, identify the core topic and intent
2. Determine the domain/field of knowledge  
3. Identify key concepts and related terms
4. Consider different perspectives and approaches
5. Add technical terms, synonyms, and variations
6. Include temporal aspects if relevant (recent, current, historical)
7. Consider authoritative source types (academic, industry, news)

EXPANSION GUIDELINES:
- Preserve the original intent while adding depth
- Include domain-specific terminology
- Add related concepts and methodologies
- Consider multiple angles and perspectives
- Include qualifiers for quality sources (research, analysis, expert, study)
- Keep focus while broadening scope strategically

FORMAT: Return only the expanded query, no explanation or reasoning text.`),
            new HumanMessage(`Analyze and expand this query using chain of thought reasoning: "${originalQuery}" | Current Date: ${currDateInStr()}`)
        ]);

        const expandedQuery = perplexityLLM.content.trim();
        console.log("Query expanded successfully:", expandedQuery);

        // Fallback: if expansion seems too short or failed, enhance it manually
        if (expandedQuery.length < originalQuery.length + 20) {
            const manualExpansion = await enhanceQueryManually(originalQuery);
            console.log("Using manual enhancement:", manualExpansion);
            return manualExpansion;
        }

        return expandedQuery;
    } catch (error) {
        console.error("Error expanding query:", error);
        // Fallback to manual enhancement
        return await enhanceQueryManually(originalQuery);
    }
}

/**
 * Manual query enhancement as fallback
 */
async function enhanceQueryManually(originalQuery) {
    try {
        // Simple keyword-based enhancement
        const commonEnhancements = {
            'stock': 'stock market analysis financial research investment',
            'analysis': 'comprehensive analysis research study report',
            'AI': 'artificial intelligence machine learning deep learning',
            'market': 'market research trends analysis data',
            'investment': 'investment strategy portfolio analysis financial planning',
            'technology': 'technology innovation trends research development',
            'crypto': 'cryptocurrency blockchain digital assets trading',
            'business': 'business strategy management analysis case study'
        };

        let enhanced = originalQuery;

        // Add quality indicators
        enhanced += ' research analysis study report expert';

        // Add temporal relevance
        const currentYear = new Date().getFullYear();
        enhanced += ` ${currentYear} current latest recent`;

        // Add specific enhancements based on keywords
        for (const [keyword, enhancement] of Object.entries(commonEnhancements)) {
            if (originalQuery.toLowerCase().includes(keyword)) {
                enhanced += ` ${enhancement}`;
                break; // Only add one enhancement to avoid overloading
            }
        }

        return enhanced;
    } catch (error) {
        console.error("Error in manual enhancement:", error);
        return originalQuery; // Final fallback
    }
}

/**
 * Search using Perplexity LLM following project patterns
 */
async function searchWithPerplexityAPI(query) {
    try {
        console.log("Searching with FireCrawl for:", query);

        const llm = openaiLLm(GPT4_1);
        const llmWithStructuredOutput = llm.withStructuredOutput(expandedSectionResponse);
        const expandedQuery = await llmWithStructuredOutput.invoke([
            new SystemMessage(`user is trying to scrape the web so expand this query to be searched on internet for different sites.`),
            new HumanMessage(`Expand this query for web search: "${query}". Focus on authoritative and recent sources. Current Date: ${currDateInStr()}`),
            new SystemMessage(`Return only the expanded query, no explanation or reasoning text.`)
        ]);

        const expandedQueries = Array.isArray(expandedQuery.expandedSections)
            ? expandedQuery.expandedSections
            : [expandedQuery.expandedSections];

        console.log("Expanded query for FireCrawl:", expandedQueries);

        const app = new FirecrawlApp({ apiKey: envVariables.FIRECRAWL_API_KEY });

        const searchResults = await Promise.allSettled(
            expandedQueries.map(q => app.search(q, { limit: 50 }))
        );

        const allResults = searchResults
            .filter(r => r.status === "fulfilled" && r.value.success)
            .flatMap(r => r.value.data);

        const uniqueByUrl = {};
        allResults.forEach(item => {
            if (!uniqueByUrl[item.url]) {
                uniqueByUrl[item.url] = item;
            }
        });

        const dedupedResults = Object.values(uniqueByUrl);

        if (dedupedResults.length === 0) {
            throw new Error("No URLs found to scrape. Try a different search query or check if FireCrawl found relevant sources.");
        }

        const content = dedupedResults.map((item, idx) =>
            `${idx + 1}. ${item.title} — ${item.description}`
        ).join('\n\n');

        const citationUrls = dedupedResults.map(item => item.url);
        const citationMetadata = await fetchUrlsMetadata(citationUrls);

        const citationsWithMetadata = citationMetadata.map((metadata, index) => ({
            url: metadata.url,
            title: metadata.title,
            description: metadata.description,
        }));

        console.log(`Found ${citationsWithMetadata.length} unique citations from FireCrawl`);

        return {
            content,
            citations: citationsWithMetadata,
            rawCitations: citationUrls
        };
    } catch (error) {
        console.error("Error with FireCrawl search:", error);

        return {
            content: `Research topic: ${query}. Unable to fetch detailed information from FireCrawl API at this time. Error: ${error.message}`,
            citations: [],
            rawCitations: []
        };
    }
}


/**
 * Parallel wrapper for Firecrawl scraping optimized for 50+ URLs
 */
async function scrapeURLsWithProgressParallel(urls, jobId = null) {
    // Create progress callback for job updates with batch progress
    const onProgress = async (progressData) => {
        if (jobId) {
            const progressPercent = 50 + Math.floor((progressData.currentIndex / progressData.totalUrls) * 20); // 50-70%
            await updateJobStatus(jobId, {
                progress: progressPercent,
                currentStep: `Scraping batch progress: ${progressData.successCount}/${progressData.totalUrls} completed (${progressData.errorCount} failed)`
            });
        }
    };

    // Get current job status to update scraping citations
    let currentStatus = null;
    if (jobId) {
        currentStatus = await getRedisData(`knowledge-job-${jobId}`);
    }

    // Create URL status tracker function
    const updateUrlStatus = async (url, status, reason = "") => {
        if (!jobId || !currentStatus) return;

        // Update citation status for this specific URL
        const updatedCitations = currentStatus.scrapeCitations.map(citation => {
            if (citation.url === url) {
                return {
                    ...citation,
                    isProcessing: status === 'processing',
                    isCompleted: status === 'completed',
                    isFailed: status === 'failed',
                    reason: reason
                };
            }
            return citation;
        });

        // Update Redis with the updated citations
        await updateJobStatus(jobId, {
            scrapeCitations: updatedCitations
        });

        // Update local reference for future updates
        currentStatus.scrapeCitations = updatedCitations;
    };

    // Use parallel scraping with optimized settings for large batches
    try {
        const { scrapeUrlsWithFirecrawlParallel } = await import("../../../lang/tools/personalKnowledge/firecrawlConfig.js");

        const parallelOptions = {
            concurrencyLimit: urls.length >= 50 ? 12 : 8, // More workers for 50+ URLs
            batchSize: Math.max(5, Math.floor(urls.length / 10)), // Dynamic batch size
            maxRetries: 2, // Faster processing with fewer retries
            retryDelay: 1000, // Quick retries
            timeoutPerUrl: 40000, // Optimized timeout for batch processing
            onUrlStart: async (url) => {
                console.log(`🔄 Starting to process URL: ${url}`);
                await updateUrlStatus(url, 'processing');
            },
            onUrlComplete: async (url, success, error = null) => {
                if (success) {
                    console.log(`✅ Successfully scraped URL: ${url}`);
                    await updateUrlStatus(url, 'completed');
                } else {
                    console.log(`❌ Failed to scrape URL: ${url} - ${error || 'Unknown error'}`);
                    await updateUrlStatus(url, 'failed', error || 'Scraping failed');
                }
            }
        };

        console.log(`🚀 Using parallel processing for ${urls.length} URLs with ${parallelOptions.concurrencyLimit} workers`);

        return await scrapeUrlsWithFirecrawlParallel(urls, researchScrapingConfig, onProgress, parallelOptions);
    } catch (error) {
        console.error("Error in parallel Firecrawl scraping:", error);
        // Fallback to sequential processing
        console.log("Falling back to sequential processing...");
        return await scrapeURLsWithProgress(urls, jobId);
    }
}

/**
 * Wrapper for Firecrawl scraping using project configuration (sequential)
 */
async function scrapeURLsWithProgress(urls, jobId = null) {
    // Create progress callback for job updates
    const onProgress = async (progressData) => {
        if (jobId) {
            const progressPercent = 50 + Math.floor((progressData.currentIndex / progressData.totalUrls) * 20); // 50-70%
            await updateJobStatus(jobId, {
                progress: progressPercent,
                currentStep: `Scraping ${progressData.currentIndex + 1}/${progressData.totalUrls}: ${progressData.hostname}`
            });
        }
    };

    // Get current job status to update scraping citations
    let currentStatus = null;
    if (jobId) {
        currentStatus = await getRedisData(`knowledge-job-${jobId}`);
    }

    // Use the centralized Firecrawl scraping function with research configuration
    try {
        // Modified scraping with URL status updates
        const scrapedData = [];
        const maxRetries = 2;

        for (let i = 0; i < urls.length; i++) {
            const url = urls[i];

            // Update progress
            if (onProgress) {
                await onProgress({
                    currentIndex: i,
                    totalUrls: urls.length,
                    currentUrl: url,
                    hostname: new URL(url).hostname || "unknown"
                });
            }

            // Set URL to processing state
            if (jobId && currentStatus) {
                const updatedCitations = currentStatus.scrapeCitations.map(citation => {
                    if (citation.url === url) {
                        return { ...citation, isProcessing: true, isCompleted: false, isFailed: false, reason: "" };
                    }
                    return citation;
                });

                await updateJobStatus(jobId, {
                    scrapeCitations: updatedCitations
                });

                // Update local reference
                currentStatus.scrapeCitations = updatedCitations;
            }

            // Attempt to scrape the URL
            let success = false;
            let error = null;

            try {
                const result = await scrapeUrlsWithFirecrawl([url], researchScrapingConfig);
                if (result && result.length > 0) {
                    scrapedData.push(result[0]);
                    success = true;
                } else {
                    error = "No data returned from scraper";
                }
            } catch (err) {
                error = err.message;
                console.error(`Error scraping ${url}:`, err);
            }

            // Update URL completion status immediately
            if (jobId && currentStatus) {
                const updatedCitations = currentStatus.scrapeCitations.map(citation => {
                    if (citation.url === url) {
                        return {
                            ...citation,
                            isProcessing: false,
                            isCompleted: success,
                            isFailed: !success,
                            reason: !success ? (error || "Failed to scrape") : ""
                        };
                    }
                    return citation;
                });

                await updateJobStatus(jobId, {
                    scrapeCitations: updatedCitations
                });

                // Update local reference
                currentStatus.scrapeCitations = updatedCitations;
            }
        }

        return scrapedData;
    } catch (error) {
        console.error("Error in Firecrawl scraping:", error);
        // Fallback: return empty array to prevent complete failure
        return [];
    }
}

/**
 * Estimate the payload size of a vector batch
 */
function estimatePayloadSize(vectors) {
    // Use JSON.stringify on a sample to get accurate size estimation
    if (vectors.length === 0) return 0;

    const sampleSize = JSON.stringify(vectors[0]).length;
    const totalEstimate = sampleSize * vectors.length;

    // Add overhead for JSON structure and Pinecone API wrapper
    return Math.ceil(totalEstimate * 1.1); // 10% overhead buffer
}

/**
 * Truncate content fields that are too large to fit in Pinecone metadata
 */
function truncateVectorContent(vector, maxContentLength = 30000) {
    const truncatedVector = { ...vector };

    // Truncate content field if too large
    if (truncatedVector.metadata.content && truncatedVector.metadata.content.length > maxContentLength) {
        truncatedVector.metadata.content = truncatedVector.metadata.content.substring(0, maxContentLength) + "... [truncated]";
        console.log(`📏 Truncated content for vector ${vector.id} from ${vector.metadata.content.length} to ${maxContentLength} characters`);
    }

    // Truncate originalMetadata if the JSON string is too large
    if (truncatedVector.metadata.originalMetadata && truncatedVector.metadata.originalMetadata.length > 10000) {
        try {
            const parsed = JSON.parse(truncatedVector.metadata.originalMetadata);
            const truncated = {
                title: parsed.title?.substring(0, 500) || "",
                description: parsed.description?.substring(0, 1000) || "",
                author: parsed.author?.substring(0, 200) || "",
                publishDate: parsed.publishDate || "",
                sourceUrl: parsed.sourceUrl || "",
                contentLength: parsed.contentLength || 0,
                scrapedAt: parsed.scrapedAt || "",
                note: "Metadata truncated due to size limits"
            };
            truncatedVector.metadata.originalMetadata = JSON.stringify(truncated);
            console.log(`📏 Truncated originalMetadata for vector ${vector.id}`);
        } catch (e) {
            // If parsing fails, just truncate the string
            truncatedVector.metadata.originalMetadata = truncatedVector.metadata.originalMetadata.substring(0, 5000) + "... [truncated]";
        }
    }

    return truncatedVector;
}

/**
 * Generate embeddings and store in Pinecone using existing project configurations
 */
async function storeInPinecone(scrapedData, indexName, namespace, metadata = {}, jobId = null) {
    try {
        // Initialize Pinecone client using project patterns
        const pinecone = new Pinecone({
            apiKey: envVariables.PINECONE_API_KEY,
        });

        // Check if index exists, create if not
        const indexList = await pinecone.listIndexes();
        const indexExists = indexList.indexes?.some(index => index.name === indexName);

        if (!indexExists) {
            console.log(`Creating Pinecone index: ${indexName}`);
            if (jobId) {
                await updateJobStatus(jobId, {
                    currentStep: "Creating vector database index..."
                });
            }

            await pinecone.createIndex({
                name: indexName,
                dimension: 1536, // OpenAI embedding dimension
                metric: "cosine",
                spec: {
                    serverless: {
                        cloud: "aws",
                        region: "us-east-1",
                    },
                },
            });

            // Wait for index to be ready
            await new Promise(resolve => setTimeout(resolve, 10000));
        }

        const index = pinecone.index(indexName);
        const embeddings = getEmbeddingsInstance();
        const vectors = [];

        for (let i = 0; i < scrapedData.length; i++) {
            const item = scrapedData[i];

            if (jobId) {
                const progressPercent = 70 + Math.floor((i / scrapedData.length) * 10); // 70-80%
                await updateJobStatus(jobId, {
                    progress: progressPercent,
                    currentStep: `Processing embeddings ${i + 1}/${scrapedData.length}`
                });
            }

            // Split content into chunks with optimized size for Pinecone metadata limits
            const chunks = splitIntoChunks(item.content, 1000); // Reduced chunk size to fit in metadata

            for (let j = 0; j < chunks.length; j++) {
                const chunk = chunks[j];

                // Generate embedding using project's embedding utility
                const embedding = await embeddings.embedQuery(chunk);

                // Helper function to safely convert to string and limit length
                const safeString = (value, maxLength) => {
                    if (value === null || value === undefined) return "";
                    const str = String(value);
                    return str.length > maxLength ? str.substring(0, maxLength) : str;
                };

                // Helper function to safely convert to number
                const safeNumber = (value, defaultValue = 0) => {
                    if (typeof value === 'number' && !isNaN(value)) return value;
                    const num = Number(value);
                    return isNaN(num) ? defaultValue : num;
                };

                // Ensure all metadata values are Pinecone-compatible (string, number, boolean, or list of strings)
                const pineconeMetadata = {
                    // Core identifiers
                    userId: safeString(metadata.userId, 100),
                    collectionId: safeString(metadata.collectionId, 50),
                    query: safeString(metadata.query, 1000),

                    // Content metadata (with size limits)
                    url: safeString(item.url, 500),
                    title: safeString(item.title, 500),
                    content: safeString(chunk, 25000),
                    chunkIndex: Number(j),
                    totalChunks: Number(chunks.length),

                    // Enhanced metadata (size-limited)
                    description: safeString(item.metadata?.description, 1000),
                    keywords: safeString(item.metadata?.keywords, 500),
                    publishDate: safeString(item.metadata?.publishDate, 50),
                    sourceUrl: safeString(item.metadata?.sourceUrl || item.url, 500),

                    // Technical metadata
                    createdAt: new Date().toISOString(),
                    contentLength: safeNumber(item.metadata?.contentLength || chunk.length),
                    retryCount: safeNumber(item.metadata?.retryCount, 0),
                    processingTimeMs: safeNumber(item.metadata?.processingTimeMs, 0),
                };

                // Create initial vector
                let vector = {
                    id: `${item.url.replace(/[^a-zA-Z0-9]/g, '-')}-chunk-${j}-${Date.now()}`,
                    values: embedding,
                    metadata: pineconeMetadata,
                };

                // Apply content truncation to ensure size limits
                vector = truncateVectorContent(vector);

                // Add simplified originalMetadata after truncation
                vector.metadata.originalMetadata = JSON.stringify({
                    title: safeString(item.metadata?.title, 200),
                    description: safeString(item.metadata?.description, 500),
                    author: safeString(item.metadata?.author, 100),
                    scrapedAt: item.metadata?.scrapedAt || new Date().toISOString(),
                    note: "Simplified metadata for size optimization"
                });

                vectors.push(vector);
            }
        }

        // Optimized vector storage for large batches with payload size management
        if (vectors.length > 0) {
            if (jobId) {
                await updateJobStatus(jobId, {
                    progress: 85,
                    currentStep: `Storing ${vectors.length} vectors in database...`
                });
            }

            // Calculate estimated payload size per vector for dynamic batching
            const sampleVector = vectors[0];
            const estimatedVectorSize = estimatePayloadSize([sampleVector]);

            // Pinecone has a 4MB (4194304 bytes) payload limit
            const maxPayloadSize = 3500000; // Use 3.5MB as safe limit (leave buffer for headers)
            const maxVectorsPerBatch = Math.floor(maxPayloadSize / estimatedVectorSize);

            // Dynamic batch sizing with safeguards
            let batchSize;
            if (vectors.length >= 1000) {
                batchSize = Math.min(50, maxVectorsPerBatch); // Very large datasets: smaller batches
            } else if (vectors.length >= 500) {
                batchSize = Math.min(100, maxVectorsPerBatch); // Large datasets: medium batches
            } else {
                batchSize = Math.min(200, maxVectorsPerBatch); // Smaller datasets: larger batches
            }

            // Ensure minimum batch size for efficiency but respect payload limits
            batchSize = Math.max(10, Math.min(batchSize, maxVectorsPerBatch));

            const totalBatches = Math.ceil(vectors.length / batchSize);

            console.log(`📦 Storing ${vectors.length} vectors in ${totalBatches} batches of ~${batchSize} vectors each`);
            console.log(`📏 Estimated vector size: ${Math.round(estimatedVectorSize)} bytes, Max vectors per batch: ${maxVectorsPerBatch}`);

            // Process batches with size monitoring
            for (let i = 0; i < vectors.length; i += batchSize) {
                const batch = vectors.slice(i, i + batchSize);
                const batchIndex = Math.floor(i / batchSize) + 1;

                // Double-check batch payload size before sending
                const batchPayloadSize = estimatePayloadSize(batch);

                if (batchPayloadSize > maxPayloadSize) {
                    console.warn(`⚠️ Batch ${batchIndex} payload too large (${Math.round(batchPayloadSize / 1024)}KB), splitting further...`);

                    // Split oversized batch into smaller chunks
                    const smallerBatchSize = Math.floor(batch.length / 2);
                    for (let j = 0; j < batch.length; j += smallerBatchSize) {
                        const smallerBatch = batch.slice(j, j + smallerBatchSize);
                        const smallerPayloadSize = estimatePayloadSize(smallerBatch);

                        if (smallerPayloadSize > maxPayloadSize) {
                            console.error(`❌ Even smaller batch is too large (${Math.round(smallerPayloadSize / 1024)}KB). Skipping vectors ${i + j} to ${i + j + smallerBatch.length - 1}`);
                            continue;
                        }

                        try {
                            await index.namespace(namespace).upsert(smallerBatch);
                            console.log(`✅ Stored smaller batch part ${Math.floor(j / smallerBatchSize) + 1} (${smallerBatch.length} vectors, ${Math.round(smallerPayloadSize / 1024)}KB)`);
                        } catch (error) {
                            console.error(`❌ Error storing smaller batch part ${Math.floor(j / smallerBatchSize) + 1}:`, error.message);

                            // If even smaller batches fail, try individual vectors
                            if (error.message.includes('message length too large')) {
                                console.log(`🔍 Attempting individual vector storage for batch part ${Math.floor(j / smallerBatchSize) + 1}...`);

                                for (const vector of smallerBatch) {
                                    try {
                                        await index.namespace(namespace).upsert([vector]);
                                    } catch (vectorError) {
                                        console.error(`❌ Failed to store individual vector ${vector.id}:`, vectorError.message);
                                    }
                                }
                            } else {
                                throw error; // Re-throw non-size-related errors
                            }
                        }
                    }
                } else {
                    // Normal batch processing
                    try {
                        await index.namespace(namespace).upsert(batch);
                        console.log(`✅ Stored batch ${batchIndex}/${totalBatches} (${batch.length} vectors, ${Math.round(batchPayloadSize / 1024)}KB)`);

                        // Update progress
                        if (jobId && batchIndex % 2 === 0) { // Update every 2 batches to reduce overhead
                            const batchProgress = 85 + Math.floor((i / vectors.length) * 10); // 85-95%
                            await updateJobStatus(jobId, {
                                progress: batchProgress,
                                currentStep: `Stored batch ${batchIndex}/${totalBatches} (${i + batch.length}/${vectors.length} vectors)`
                            });
                        }
                    } catch (error) {
                        console.error(`❌ Error storing batch ${batchIndex}:`, error.message);

                        // Handle size errors with fallback strategy
                        if (error.message.includes('message length too large')) {
                            console.log(`🔄 Batch ${batchIndex} too large, splitting into individual vectors...`);

                            // Fallback: store vectors individually
                            for (let k = 0; k < batch.length; k++) {
                                try {
                                    await index.namespace(namespace).upsert([batch[k]]);
                                    if (k % 10 === 0) {
                                        console.log(`📝 Individual storage progress: ${k + 1}/${batch.length} in batch ${batchIndex}`);
                                    }
                                } catch (vectorError) {
                                    console.error(`❌ Failed to store individual vector ${batch[k].id}:`, vectorError.message);
                                }
                            }
                        } else {
                            // Re-throw non-size-related errors
                            throw error;
                        }
                    }
                }

                // Add delay between batches to avoid rate limiting
                if (i + batchSize < vectors.length) {
                    await new Promise(resolve => setTimeout(resolve, 100)); // 100ms delay
                }
            }

            console.log(`✅ Successfully processed ${vectors.length} vectors in Pinecone namespace: ${namespace}`);
        }

        return {
            vectorCount: vectors.length,
            indexName,
            namespace,
        };

    } catch (error) {
        console.error("Error storing in Pinecone:", error);
        throw error;
    }
}

/**
 * Get detailed information about stored vectors in a collection
 */
export async function getCollectionVectorStats(req, res) {
    try {
        const { userId, collectionId, indexName = "personal-knowledge" } = req.params;

        if (!userId || !collectionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId and collectionId are required")
            );
        }

        const namespace = `user-${userId}-collection-${collectionId}`;

        // Initialize Pinecone client
        const pinecone = new Pinecone({
            apiKey: envVariables.PINECONE_API_KEY,
        });

        const index = pinecone.index(indexName);
        const stats = await index.namespace(namespace).describeIndexStats();

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    namespace,
                    vectorCount: stats.totalVectorCount || 0,
                    indexStats: stats,
                    indexName
                },
                "Successfully retrieved vector stats"
            )
        );

    } catch (error) {
        console.error("Error getting vector stats:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Get comprehensive knowledge processing job details including scraped content
 */
export async function getKnowledgeJobDetails(req, res) {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "jobId is required")
            );
        }

        // Get job status from Redis
        let jobStatus = await getRedisData(`knowledge-job-${jobId}`);

        // If not in Redis, try DB
        if (!jobStatus) {
            const dbJobResult = await getVectorStoreScraperJobById(jobId);
            if (dbJobResult.success) {
                const dbJob = dbJobResult.data;
                jobStatus = {
                    jobId: dbJob.jobId,
                    dbJobId: dbJob.id,
                    userId: dbJob.userId,
                    collectionId: dbJob.collectionId,
                    query: dbJob.originalQuery || dbJob.prompt,
                    status: dbJob.jobStatus || "unknown",
                    progress: dbJob.progress || 100,
                    currentStep: dbJob.currentStep || "",
                    startTime: dbJob.createdAt,
                    scrapeCitations: dbJob.scrapeCitations ? JSON.parse(dbJob.scrapeCitations) : [],
                    error: dbJob.error || null,
                    lastUpdated: dbJob.lastUpdated || new Date().toISOString(),
                    recoveredFromDatabase: true
                };
            }
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    jobId: jobStatus.jobId,
                    dbJobId: jobStatus.dbJobId,
                    userId: jobStatus.userId,
                    collectionId: jobStatus.collectionId,
                    query: jobStatus.query,
                    status: jobStatus.status,
                    progress: jobStatus.progress,
                    currentStep: jobStatus.currentStep,
                    startTime: jobStatus.startTime,
                    scrapeCitations: jobStatus.scrapeCitations || [],
                    error: jobStatus.error,
                    lastUpdated: jobStatus.lastUpdated,
                    recoveredFromDatabase: jobStatus.recoveredFromDatabase
                },
                "Successfully retrieved job details"
            )
        );
    } catch (error) {
        console.error("Error getting knowledge job details:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Cleanup completed or expired Redis jobs
 */
export async function cleanupExpiredJobs(req, res) {
    try {
        const { olderThanHours = 24 } = req.query;
        const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);

        // This would require Redis key scanning - for now, return a simple response
        // In production, you might want to use Redis SCAN to find and clean up old jobs

        return res.status(200).json(
            new apiResponse(
                200,
                { message: "Job cleanup would be performed here" },
                "Cleanup endpoint available"
            )
        );
    } catch (error) {
        console.error("Error in cleanup:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Get job statistics for monitoring
 */
export async function getJobStatistics(req, res) {
    try {
        // This would get Redis statistics in a real implementation
        // For now, return basic stats

        const stats = {
            totalActiveJobs: 0,
            completedJobs: 0,
            failedJobs: 0,
            avgProcessingTime: 0
        };

        return res.status(200).json(
            new apiResponse(
                200,
                stats,
                "Job statistics retrieved"
            )
        );
    } catch (error) {
        console.error("Error getting job statistics:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Cancel a running job
 */
export async function cancelProcessingJob(req, res) {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "jobId is required")
            );
        }

        const jobStatus = await getRedisData(`knowledge-job-${jobId}`);

        if (!jobStatus) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Job not found or already expired")
            );
        }

        if (jobStatus.status === "completed" || jobStatus.status === "failed") {
            return res.status(400).json(
                new apiError(400, "Bad Request", `Cannot cancel job that is already ${jobStatus.status}`)
            );
        }

        // Update job status to cancelled
        await updateJobStatus(jobId, {
            status: "cancelled",
            currentStep: "Job cancelled by user",
            endTime: new Date().toISOString(),
            error: "Cancelled by user request"
        });

        // Update database if job has database record
        if (jobStatus.dbJobId) {
            try {
                const cancellationMetadata = {
                    userId: jobStatus.userId,
                    collectionId: jobStatus.collectionId,
                    redisJobId: jobId,
                    originalQuery: jobStatus.query,
                    expandedQuery: jobStatus.expandedQuery,
                    status: 'cancelled',
                    reason: 'Cancelled by user request',
                    processingTimeMs: Date.now() - new Date(jobStatus.startTime).getTime()
                };

                await updateVectorStoreScraperJob(jobStatus.dbJobId, {
                    reasoning: JSON.stringify(cancellationMetadata),
                    numOfTimesDailyUpdated: 1
                });
            } catch (error) {
                console.warn("Failed to update cancellation status in database:", error.message);
            }
        }

        return res.status(200).json(
            new apiResponse(
                200,
                { jobId, status: "cancelled" },
                "Job cancelled successfully"
            )
        );

    } catch (error) {
        console.error("Error cancelling job:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}
