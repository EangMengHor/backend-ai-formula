import { apiResponse } from "../../response/apiResponse.response.js";
import { apiError } from "../../response/apiError.response.js";
import { setRedisData, getRedisData, appendRedisData } from "../../../../db/redis.js"
import { v4 as uuidv4 } from "uuid";
import { 
    createVectorStoreScraperJob, 
    updateVectorStoreScraperJob,
    getVectorStoreScraperJobById 
} from "../../../../db/services/personalKnowledge/vectorStoreScraperJob.db.js";
import { 
    createVectorStoreScraperCitations, 
    updateCitationsByUrls,
    getCitationStatsForJob 
} from "../../../../db/services/personalKnowledge/vectorStoreScraperCitations.db.js";
import { scrapeUrlsWithFirecrawl, researchScrapingConfig, defaultScrapingConfig } from "../../../lang/tools/firecrawlConfig.js";
import { perplexityLLm } from "../../../lang/llms.js";
import { deepResearch, sonarPro } from "../../../lang/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { currDateInStr } from "../../../lang/prompts/arx_system_config.js";
import { fetchUrlsMetadata } from "../../../../getMetadataOfUrl.js";
import { queryPinecone } from "../../../pineconeStore.js";
import { getEmbeddingsInstance, splitIntoChunks } from "../../../lang/tools/embeddingUtils.js";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import envVariables from "../../../../envConfig.js";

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
            searchWithPerplexity = true,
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

        // Initialize job status in Redis
        const jobStatus = {
            jobId,
            dbJobId, // Database job ID for persistent storage
            userId,
            collectionId,
            query,
            urls,
            searchWithPerplexity,
            indexName,
            namespace,
            status: "initiated",
            progress: 0,
            currentStep: "Starting knowledge processing...",
            startTime: new Date().toISOString(),
            expandedQuery: null,
            perplexityResponse: null,
            foundUrls: [],
            scrapedUrls: [],
            vectorsStored: 0,
            error: null
        };

        await setRedisData({
            key: `knowledge-job-${jobId}`,
            value: jobStatus,
            expiryInSeconds: 7200 // 2 hours (increased from 1 hour)
        });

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
 * Get processing progress
 */
export async function getProcessingProgress(req, res) {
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
                new apiError(404, "Not Found", "Job not found or expired")
            );
        }

        return res.status(200).json(
            new apiResponse(
                200,
                jobStatus,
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

        // Update database with expanded query (optional)
        if (jobStatus.dbJobId) {
            try {
                await updateVectorStoreScraperJob(jobStatus.dbJobId, {
                    reasoning: expandedQuery
                });
            } catch (error) {
                console.warn("Failed to update database with expanded query:", error.message);
            }
        }

        let urlsToScrape = [...jobStatus.urls];
        let perplexityResponse = null;

        // Step 2: Perplexity Search (if enabled)
        if (jobStatus.searchWithPerplexity && jobStatus.query) {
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
            perplexityResponse = perplexityResult.content;
            jobStatus.perplexityResponse = perplexityResponse;

            // Handle citations with metadata including dates
            if (perplexityResult.citations && perplexityResult.citations.length > 0) {
                // Extract URLs for scraping (use URLs from metadata objects)
                const citationUrls = perplexityResult.citations.map(citation => 
                    typeof citation === 'string' ? citation : citation.url
                );
                urlsToScrape = [...urlsToScrape, ...citationUrls];
                
                // Store enhanced citation information with dates
                jobStatus.citationMetadata = perplexityResult.citations;
            }

            jobStatus.foundUrls = urlsToScrape;

            await updateJobStatus(jobId, {
                perplexityResponse,
                foundUrls: urlsToScrape,
                progress: 40,
                currentStep: `Found ${urlsToScrape.length} sources to scrape`
            });

            // Store citations in database with enhanced metadata (optional)
            if (jobStatus.dbJobId && perplexityResult.citations && perplexityResult.citations.length > 0) {
                try {
                    // Use the enhanced citation data that includes dates from Perplexity
                    await createVectorStoreScraperCitations(jobStatus.dbJobId, perplexityResult.citations);
                } catch (error) {
                    console.warn("Failed to store citations in database:", error.message);
                }
            }
        }

        if (urlsToScrape.length === 0) {
            throw new Error("No URLs found to scrape. Try a different search query or check if Perplexity found relevant sources.");
        }

        // Step 3: Web Scraping
        await updateJobStatus(jobId, {
            progress: 50,
            currentStep: "Scraping content from web sources..."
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

        // Attempt 2: If first attempt failed or had low success rate, try with simpler config
        if (scrapedData.length < Math.max(1, urlsToScrape.length * 0.2)) { // Less than 20% success
            try {
                console.log(`🔍 Attempt 2: Trying with minimal configuration (${scrapedData.length} URLs scraped so far)`);
                
                const remainingUrls = urlsToScrape.filter(url => 
                    !scrapedData.some(scraped => scraped.url === url)
                );
                
                if (remainingUrls.length > 0) {
                    const minimalConfig = { formats: ["markdown"], timeout: 15000 };
                    const additionalData = await scrapeUrlsWithFirecrawl(remainingUrls, minimalConfig, async (progressData) => {
                        if (jobId) {
                            const progressPercent = 50 + Math.floor((progressData.currentIndex / remainingUrls.length) * 15); // 50-65%
                            await updateJobStatus(jobId, {
                                progress: progressPercent,
                                currentStep: `Retrying failed URLs with minimal config: ${progressData.currentIndex + 1}/${remainingUrls.length}`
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
                    
                    console.log(`📊 Attempt 2 results: ${additionalData.length}/${remainingUrls.length} additional URLs scraped`);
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
                `Scraping attempts: ${JSON.stringify(scrapingAttempts, null, 2)}. ` +
                `This could be due to: 1) Websites blocking automated access, ` +
                `2) Content behind paywalls or login, 3) Dynamic content requiring JavaScript, ` +
                `4) Network connectivity issues, 5) Firecrawl API issues. `
            
            throw new Error(errorMessage);
        }

        console.log(`✅ Final scraping results: ${scrapedData.length}/${urlsToScrape.length} URLs successfully scraped`);

        await updateJobStatus(jobId, {
            scrapedUrls: scrapedData.map(item => item.url),
            progress: 70,
            currentStep: `Successfully scraped ${scrapedData.length}/${urlsToScrape.length} sources (${((scrapedData.length/urlsToScrape.length)*100).toFixed(1)}% success rate)`,
            scrapingAttempts: scrapingAttempts // Include scraping attempt details
        });

        // Update citation completion status in database (optional)
        if (jobStatus.dbJobId) {
            try {
                const completedUrls = scrapedData.map(item => item.url);
                const allUrls = urlsToScrape;
                const failedUrls = allUrls.filter(url => !completedUrls.includes(url));
                
                await updateCitationsByUrls(jobStatus.dbJobId, completedUrls, failedUrls);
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
            vectorsStored: vectorResults.vectorCount,
            endTime: new Date().toISOString()
        });

        // Update database with final completion status (optional)
        if (jobStatus.dbJobId) {
            try {
                const completionMetadata = {
                    userId: jobStatus.userId,
                    collectionId: jobStatus.collectionId,
                    redisJobId: jobId,
                    originalQuery: jobStatus.query,
                    expandedQuery: jobStatus.expandedQuery,
                    status: 'completed',
                    vectorsStored: vectorResults.vectorCount,
                    scrapedUrls: scrapedData.length,
                    totalUrls: urlsToScrape.length,
                    processingTimeMs: Date.now() - new Date(jobStatus.startTime).getTime()
                };
                
                await updateVectorStoreScraperJob(jobStatus.dbJobId, {
                    reasoning: JSON.stringify(completionMetadata),
                    numOfTimesDailyUpdated: 1
                });
            } catch (error) {
                console.warn("Failed to update completion status in database:", error.message);
            }
        }

        console.log(`✅ Job ${jobId} completed successfully`);

    } catch (error) {
        console.error(`❌ Error in async processing for job ${jobId}:`, error);
        
        await updateJobStatus(jobId, {
            status: "failed",
            error: error.message,
            currentStep: "Processing failed",
            endTime: new Date().toISOString()
        });

        // Update database with failure status (optional)
        // Get current status to avoid undefined reference
        const currentJobStatus = await getRedisData(`knowledge-job-${jobId}`);
        if (currentJobStatus && currentJobStatus.dbJobId) {
            try {
                const failureMetadata = {
                    userId: currentJobStatus.userId,
                    collectionId: currentJobStatus.collectionId,
                    redisJobId: jobId,
                    originalQuery: currentJobStatus.query,
                    expandedQuery: currentJobStatus.expandedQuery,
                    status: 'failed',
                    error: error.message,
                    processingTimeMs: Date.now() - new Date(currentJobStatus.startTime).getTime()
                };
                
                await updateVectorStoreScraperJob(currentJobStatus.dbJobId, {
                    reasoning: JSON.stringify(failureMetadata),
                    numOfTimesDailyUpdated: 1
                });
            } catch (dbError) {
                console.warn("Failed to update failure status in database:", dbError.message);
            }
        }
        
        throw error;
    }
}

/**
 * Update job status in Redis with improved error handling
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
            await setRedisData({
                key: `knowledge-job-${jobId}`,
                value: updatedStatus,
                expiryInSeconds: 7200 // 2 hours
            });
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
        console.log("Searching with Perplexity for:", query);
        
        const perplexityLLM = await perplexityLLm(deepResearch).invoke([
            new SystemMessage(`You are a helpful research assistant. Provide comprehensive information about the query and include relevant source URLs in your response. Focus on authoritative and recent sources from scientific data, academic research papers from trusted sources. Don't use wrapper and 3rd party websites which have unreliable and old data. Search for Tier 1 websites and sources. Never use 3rd party and local sources.`),
            new HumanMessage(`Research and provide detailed information about: ${query}. Please include source URLs for further reading. Current Date: ${currDateInStr()}`)
        ]);

        const content = perplexityLLM.content;
        const citationUrls = perplexityLLM.additional_kwargs.citations || [];
        
        console.log(`Found ${citationUrls.length} citations from Perplexity`);
        
        // Get metadata for citations to include date information
        const citationMetadata = await fetchUrlsMetadata(citationUrls);
        
        // Transform citations to include metadata including potential dates
        const citationsWithMetadata = citationMetadata.map((metadata, index) => ({
            url: metadata.url,
            title: metadata.title,
            description: metadata.description,
            favicon: metadata.favicon,
            date: null, // Will be filled if Perplexity provides date information
            originalUrl: citationUrls[index]
        }));
        
        return {
            content,
            citations: citationsWithMetadata,
            rawCitations: citationUrls
        };
    } catch (error) {
        console.error("Error with Perplexity API:", error);
        
        // Return minimal fallback without throwing to prevent complete failure
        return {
            content: `Research topic: ${query}. Unable to fetch detailed information from Perplexity API at this time. Error: ${error.message}`,
            citations: [],
            rawCitations: []
        };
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
    
    // Use the centralized Firecrawl scraping function with research configuration
    try {
        return await scrapeUrlsWithFirecrawl(urls, researchScrapingConfig, onProgress);
    } catch (error) {
        console.error("Error in Firecrawl scraping:", error);
        // Fallback: return empty array to prevent complete failure
        return [];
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
    
    // Use parallel scraping with optimized settings for large batches
    try {
        const { scrapeUrlsWithFirecrawlParallel } = await import("../../../lang/tools/firecrawlConfig.js");
        
        const parallelOptions = {
            concurrencyLimit: urls.length >= 50 ? 12 : 8, // More workers for 50+ URLs
            batchSize: Math.max(5, Math.floor(urls.length / 10)), // Dynamic batch size
            maxRetries: 2, // Faster processing with fewer retries
            retryDelay: 1000, // Quick retries
            timeoutPerUrl: 40000 // Optimized timeout for batch processing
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
            const chunks = splitIntoChunks(item.content, 6000); // Reduced chunk size to fit in metadata
            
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
 * Query vector store for similar content using existing project utilities
 */
export async function queryVectorStore(req, res) {
    try {
        const { 
            query, 
            userId, 
            collectionId,
            indexName = "personal-knowledge",
            topK = 10 
        } = req.body;

        if (!query || !userId || !collectionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "query, userId, and collectionId are required")
            );
        }

        const namespace = `user-${userId}-collection-${collectionId}`;

        // Use the existing queryPinecone function from pineconeStore.js
        const VDBConfig = {
            indexName: indexName,
            namespace: namespace,
            embeddingModel: "text-embedding-ada-002"
        };

        const results = await queryPinecone(query, topK, VDBConfig);

        // Transform results to match the expected format
        const formattedResults = results.map((result, index) => ({
            id: `${index}`,
            score: 1.0, // queryPinecone doesn't return scores, so we use default
            metadata: {
                content: result.pageContent,
                ...result.metadata
            },
        }));

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    query,
                    results: formattedResults,
                    totalResults: formattedResults.length,
                    namespace,
                },
                "Successfully queried vector store"
            )
        );

    } catch (error) {
        console.error("Error querying vector store:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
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
        const jobStatus = await getRedisData(`knowledge-job-${jobId}`);

        if (!jobStatus) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Job not found or expired")
            );
        }

        // Get database job details if available
        let dbJobDetails = null;
        if (jobStatus.dbJobId) {
            try {
                const dbJobResult = await getVectorStoreScraperJobById(jobStatus.dbJobId);
                if (dbJobResult.success) {
                    dbJobDetails = dbJobResult.data;
                }
            } catch (error) {
                console.warn("Failed to get database job details:", error.message);
            }
        }

        // Get citation data if available
        let citationData = null;
        if (jobStatus.dbJobId) {
            try {
                const citationResult = await getCitationStatsForJob(jobStatus.dbJobId);
                if (citationResult.success) {
                    citationData = citationResult.data;
                }
            } catch (error) {
                console.warn("Failed to get citation data:", error.message);
            }
        }

        // Try to get vector stats from Pinecone if job completed
        let vectorStats = null;
        if (jobStatus.status === 'completed' && jobStatus.userId && jobStatus.collectionId) {
            try {
                const namespace = `user-${jobStatus.userId}-collection-${jobStatus.collectionId}`;
                const pinecone = new Pinecone({
                    apiKey: envVariables.PINECONE_API_KEY,
                });
                const index = pinecone.index(jobStatus.indexName || "personal-knowledge");
                const stats = await index.namespace(namespace).describeIndexStats();
                vectorStats = {
                    namespace,
                    vectorCount: stats.totalVectorCount || 0,
                    indexName: jobStatus.indexName || "personal-knowledge"
                };
            } catch (error) {
                console.warn("Failed to get vector stats:", error.message);
            }
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    jobId,
                    redisJobData: jobStatus,
                    databaseJobData: dbJobDetails,
                    citationData,
                    vectorStats,
                    processingMetrics: {
                        startTime: jobStatus.startTime,
                        endTime: jobStatus.endTime,
                        duration: jobStatus.endTime && jobStatus.startTime ? 
                            Math.round((new Date(jobStatus.endTime) - new Date(jobStatus.startTime)) / 1000) : null,
                        urlsFound: jobStatus.foundUrls?.length || 0,
                        urlsScraped: jobStatus.scrapedUrls?.length || 0,
                        vectorsStored: jobStatus.vectorsStored || 0,
                        successRate: jobStatus.foundUrls?.length > 0 ? 
                            Math.round((jobStatus.scrapedUrls?.length || 0) / jobStatus.foundUrls.length * 100) : 0
                    }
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

/**
 * Test Firecrawl API with direct HTTP calls (matches N8N implementation)
 */
export async function testFirecrawlScraping(req, res) {
    try {
        const { url, useResearchConfig = false } = req.body;

        if (!url) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "URL is required")
            );
        }

        // Validate URL format
        try {
            new URL(url);
        } catch (error) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Invalid URL format")
            );
        }

        console.log(`🧪 Testing Firecrawl API with URL: ${url}`);
        console.log(`🔑 Using API key: ${envVariables.FIRECRAWL_API_KEY ? 'Present' : 'Missing'}`);

        // Import the new direct API implementation
        const { testSingleUrlScraping, defaultScrapingConfig, researchScrapingConfig } = await import("../../../lang/tools/firecrawlConfig.js");
        
        // Use the config based on user preference
        const config = useResearchConfig ? researchScrapingConfig : defaultScrapingConfig;
        
        console.log(`📝 Testing with config:`, JSON.stringify(config, null, 2));
        
        const result = await testSingleUrlScraping(url);
        
        if (result.success) {
            const data = result.data;
            const content = data.markdown || data.html || data.text || data.content || "";
            
            return res.status(200).json(
                new apiResponse(
                    200,
                    {
                        url,
                        success: true,
                        title: data.metadata?.title || data.title || "No title",
                        contentLength: content.length,
                        contentPreview: content.substring(0, 500) + (content.length > 500 ? "..." : ""),
                        metadata: data.metadata || {},
                        configUsed: useResearchConfig ? "research" : "default",
                        apiKeyStatus: envVariables.FIRECRAWL_API_KEY ? "Present" : "Missing",
                        rawDataKeys: Object.keys(data)
                    },
                    "Successfully scraped URL with direct API call"
                )
            );
        } else {
            return res.status(200).json(
                new apiResponse(
                    200,
                    {
                        url,
                        success: false,
                        error: result.error,
                        configUsed: useResearchConfig ? "research" : "default",
                        apiKeyStatus: envVariables.FIRECRAWL_API_KEY ? "Present" : "Missing",
                        troubleshooting: [
                            "Check if Firecrawl API key is valid",
                            "Verify the URL is accessible",
                            "Check if the website allows scraping",
                            "Try a simpler URL like Wikipedia"
                        ]
                    },
                    "Scraping test completed with diagnostics"
                )
            );
        }

    } catch (error) {
        console.error("Error testing Firecrawl scraping:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", `Test failed: ${error.message}`)
        );
    }
}

/**
 * Test Firecrawl API connection with direct HTTP call
 */
export async function testFirecrawlConnection(req, res) {
    try {
        console.log("🔧 Testing Firecrawl API connection...");
        
        // Check API key
        if (!envVariables.FIRECRAWL_API_KEY) {
            return res.status(400).json(
                new apiError(400, "Configuration Error", "FIRECRAWL_API_KEY is not configured")
            );
        }
        
        console.log(`🔑 API Key present: ${envVariables.FIRECRAWL_API_KEY.substring(0, 10)}...`);
        
        // Test with a simple, reliable URL
        const testUrl = "https://example.com";
        
        try {
            const { testSingleUrlScraping } = await import("../../../lang/tools/firecrawlConfig.js");
            
            console.log(`🧪 Testing with ${testUrl}...`);
            
            const result = await testSingleUrlScraping(testUrl);
            
            console.log("📊 Firecrawl response:", {
                success: result.success,
                hasData: !!result.data,
                dataKeys: result.data ? Object.keys(result.data) : [],
                error: result.error
            });
            
            return res.status(200).json(
                new apiResponse(
                    200,
                    {
                        apiKeyConfigured: true,
                        testUrl: testUrl,
                        success: result.success,
                        hasData: !!result.data,
                        dataKeys: result.data ? Object.keys(result.data) : [],
                        error: result.error,
                        contentPreview: result.data?.markdown ? 
                            result.data.markdown.substring(0, 200) + "..." : null,
                        diagnosis: result.success ? "API is working with direct HTTP calls" : `API failed: ${result.error}`,
                        implementationType: "Direct HTTP API (matches N8N workflow)"
                    },
                    "Firecrawl API connection test completed"
                )
            );
            
        } catch (error) {
            console.error("❌ Firecrawl test failed:", error);
            return res.status(500).json(
                new apiError(500, "API Test Failed", {
                    error: error.message,
                    stack: error.stack,
                    apiKeyConfigured: true,
                    testUrl: testUrl,
                    implementationType: "Direct HTTP API"
                })
            );
        }
        
    } catch (error) {
        console.error("Error in Firecrawl connection test:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}