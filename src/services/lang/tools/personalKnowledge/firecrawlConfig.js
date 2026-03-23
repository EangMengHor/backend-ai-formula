import axios from "axios";
import envVariables from "../../../../config/envConfig.js";

/**
 * Direct Firecrawl API call (matches N8N working implementation)
 */
async function callFirecrawlAPI(url, config = {}) {
    const firecrawlApiKey = envVariables.FIRECRAWL_API_KEY;

    if (!firecrawlApiKey) {
        throw new Error("FIRECRAWL_API_KEY environment variable is not set");
    }

    const payload = {
        url: url,
        formats: config.formats || ["markdown"],
        ...config
    };

    console.log(`🔥 Calling Firecrawl API for: ${url}`);
    console.log(`📝 Payload:`, JSON.stringify(payload, null, 2));

    try {
        const response = await axios.post("https://api.firecrawl.dev/v1/scrape", payload, {
            headers: {
                "Authorization": `Bearer ${firecrawlApiKey}`,
                "Content-Type": "application/json"
            },
            timeout: config.timeout || 30000
        });

        console.log(`✅ Firecrawl response for ${url}:`, {
            success: response.data.success,
            hasData: !!response.data.data,
            dataKeys: response.data.data ? Object.keys(response.data.data) : []
        });

        return response.data;
    } catch (error) {
        console.error(`❌ Firecrawl API error for ${url}:`, error.response?.data || error.message);
        throw error;
    }
}

/**
 * Simple and reliable scraping configuration
 */
export const defaultScrapingConfig = {
    formats: ["markdown"],
    timeout: 30000
};

/**
 * Enhanced scraping configuration for research purposes
 */
export const researchScrapingConfig = {
    formats: ["markdown"],
    onlyMainContent: true,
    timeout: 45000
};

/**
 * Fast scraping configuration for large batches
 */
export const fastBatchScrapingConfig = {
    formats: ["markdown"],
    timeout: 20000
};

/**
 * Minimal scraping configuration for problematic URLs
 */
export const minimalScrapingConfig = {
    formats: ["markdown"],
    timeout: 15000
};

/**
 * Test if a single URL can be scraped before batch processing
 */
export async function testSingleUrlScraping(url) {
    try {
        console.log(`🧪 Testing single URL scraping: ${url}`);

        const result = await callFirecrawlAPI(url, minimalScrapingConfig);

        if (result.success && result.data) {
            console.log(`✅ Test successful for ${url}`);
            return { success: true, data: result.data };
        } else {
            console.log(`❌ Test failed for ${url}:`, result);
            return { success: false, error: result.error || "No data returned" };
        }
    } catch (error) {
        console.log(`❌ Test error for ${url}:`, error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Parallel scraping function with direct API calls (matches N8N implementation)
 */
export async function scrapeUrlsWithFirecrawlParallel(urls, config = defaultScrapingConfig, onProgress = null, options = {}) {
    const {
        concurrencyLimit = 4,
        batchSize = 5,
        maxRetries = 2,
        retryDelay = 2000,
        timeoutPerUrl = 60000,
        onUrlStart = null,
        onUrlComplete = null
    } = options;

    const scrapedData = [];
    const errors = [];
    let completed = 0;

    console.log(`🚀 Starting parallel scraping of ${urls.length} URLs with ${concurrencyLimit} concurrent workers`);

    // Test API connection with a simple URL first
    console.log(`🧪 Testing API connection...`);
    try {
        const testResult = await testSingleUrlScraping("https://example.com");
        if (testResult.success) {
            console.log(`✅ API test successful, proceeding with batch scraping`);
        } else {
            console.log(`⚠️ API test failed:`, testResult.error);
        }
    } catch (testError) {
        console.warn(`⚠️ API test failed:`, testError.message);
    }

    // Create worker function for each URL with direct API calls
    const scrapeWorker = async (url, index) => {
        const startTime = Date.now();
        let success = false;
        let lastError = null;

        // Notify URL processing started
        if (typeof onUrlStart === 'function') {
            await onUrlStart(url);
        }

        // Skip obviously problematic URLs
        if (url.includes('youtube.com') || url.includes('youtu.be')) {
            errors.push({
                url,
                error: "YouTube URLs are not supported by Firecrawl",
                attempts: 0,
                processingTimeMs: 0
            });
            completed++;

            // Notify URL processing completed (with failure)
            if (typeof onUrlComplete === 'function') {
                await onUrlComplete(url, false, "YouTube URLs are not supported by Firecrawl");
            }
            return;
        }

        for (let retry = 0; retry <= maxRetries && !success; retry++) {
            // Check timeout per URL
            if (Date.now() - startTime > timeoutPerUrl) {
                lastError = new Error(`URL timeout exceeded (${timeoutPerUrl}ms)`);
                break;
            }

            try {
                if (retry > 0) {
                    console.log(`🔄 Retry ${retry}/${maxRetries} for ${new URL(url).hostname}`);
                    await new Promise(resolve => setTimeout(resolve, retryDelay * retry));
                }

                // Progressive config simplification for retries
                let currentConfig = config;
                if (retry === 1) {
                    currentConfig = fastBatchScrapingConfig;
                    console.log(`📝 Using fast config for retry ${retry}`);
                } else if (retry === 2) {
                    currentConfig = minimalScrapingConfig;
                    console.log(`📝 Using minimal config for retry ${retry}`);
                }

                // Direct API call (matches N8N implementation)
                const scrapeResult = await callFirecrawlAPI(url, currentConfig);

                if (scrapeResult.success && scrapeResult.data) {
                    // Extract content using the same approach as N8N
                    let content = "";
                    let title = "";

                    // Try different content extraction methods
                    if (scrapeResult.data.markdown) {
                        content = scrapeResult.data.markdown;
                    } else if (scrapeResult.data.html) {
                        content = scrapeResult.data.html;
                    } else if (scrapeResult.data.text) {
                        content = scrapeResult.data.text;
                    } else if (scrapeResult.data.content) {
                        content = scrapeResult.data.content;
                    }

                    // Try different title extraction methods
                    if (scrapeResult.data.metadata?.title) {
                        title = scrapeResult.data.metadata.title;
                    } else if (scrapeResult.data.title) {
                        title = scrapeResult.data.title;
                    }

                    console.log(`📄 Extracted content for ${url}: ${content.length} chars, title: "${title}"`);

                    // Content validation and cleaning
                    if (content && content.length > 50) {
                        const cleanedContent = content
                            .replace(/\n{3,}/g, '\n\n')
                            .replace(/\s{3,}/g, ' ')
                            .replace(/\[.*?\]\(javascript:.*?\)/g, '')
                            .replace(/\[.*?\]\(#.*?\)/g, '')
                            .trim();

                        if (cleanedContent.length > 50) {
                            const result = {
                                url,
                                title: title || `Content from ${new URL(url).hostname}`,
                                content: cleanedContent,
                                metadata: {
                                    description: scrapeResult.data.metadata?.description || "",
                                    keywords: scrapeResult.data.metadata?.keywords || "",
                                    author: scrapeResult.data.metadata?.author || "",
                                    publishDate: scrapeResult.data.metadata?.publishDate || "",
                                    scrapedAt: new Date().toISOString(),
                                    sourceUrl: url,
                                    contentLength: cleanedContent.length,
                                    retryCount: retry,
                                    configUsed: retry === 0 ? "default" : retry === 1 ? "fast" : "minimal",
                                    processingTimeMs: Date.now() - startTime,
                                    urlIndex: index,
                                    rawResponse: scrapeResult.data
                                },
                            };

                            scrapedData.push(result);
                            success = true;

                            console.log(`✅ Successfully scraped ${url} (${cleanedContent.length} chars, attempt ${retry + 1})`);

                            // Update progress
                            completed++;
                            if (completed % batchSize === 0 || completed === urls.length) {
                                console.log(`📈 Progress: ${completed}/${urls.length} URLs processed (${((completed / urls.length) * 100).toFixed(1)}%)`);

                                if (onProgress) {
                                    await onProgress({
                                        currentIndex: completed - 1,
                                        totalUrls: urls.length,
                                        successCount: scrapedData.length,
                                        errorCount: errors.length,
                                        hostname: new URL(url).hostname
                                    });
                                }
                            }
                        } else {
                            lastError = new Error(`Content too short after cleaning: ${cleanedContent.length} chars`);
                        }
                    } else {
                        lastError = new Error(`Scraped content too short or empty: ${content?.length || 0} chars`);
                    }
                } else {
                    const errorMsg = scrapeResult.error || 'No data returned from Firecrawl';
                    lastError = new Error(`${errorMsg}. Raw response: ${JSON.stringify(scrapeResult)}`);
                }
            } catch (error) {
                lastError = error;
                console.error(`❌ Error scraping ${url} (attempt ${retry + 1}):`, error.message);

                // Quick fail for certain errors
                if (error.response?.status === 404 ||
                    error.response?.status === 403 ||
                    error.message.includes('Invalid URL') ||
                    error.message.includes('ENOTFOUND') ||
                    error.message.includes('no longer supported')) {
                    console.log(`🚫 Permanent error detected, skipping retries for ${url}`);
                    break;
                }

                // Retry for temporary issues
                if (retry < maxRetries && (
                    error.code === 'ECONNRESET' ||
                    error.code === 'ETIMEDOUT' ||
                    error.response?.status >= 500 ||
                    error.response?.status === 429
                )) {
                    continue;
                }
                break;
            }
        }

        if (!success && lastError) {
            errors.push({
                url,
                error: lastError.message,
                attempts: maxRetries + 1,
                processingTimeMs: Date.now() - startTime
            });
            completed++;
            console.warn(`❌ Failed to scrape ${url} after ${maxRetries + 1} attempts: ${lastError.message}`);
        }

        // Notify URL processing completed (with success or failure)
        if (typeof onUrlComplete === 'function') {
            await onUrlComplete(url, success, success ? null : (lastError ? lastError.message : "Failed to scrape"));
        }
    };

    // Process URLs in smaller batches to avoid overwhelming the API
    const batches = [];
    for (let i = 0; i < urls.length; i += concurrencyLimit) {
        const batch = urls.slice(i, i + concurrencyLimit);
        batches.push(batch);
    }

    // Process each batch with delay between batches
    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        console.log(`📦 Processing batch ${batchIndex + 1}/${batches.length} (${batch.length} URLs)`);

        const batchPromises = batch.map((url, localIndex) =>
            scrapeWorker(url, batchIndex * concurrencyLimit + localIndex)
        );

        // Wait for current batch to complete before starting next batch
        await Promise.all(batchPromises);

        // Add delay between batches to avoid rate limiting
        if (batchIndex < batches.length - 1) {
            console.log(`⏳ Waiting 2 seconds before next batch...`);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    // Sort results by original URL order
    scrapedData.sort((a, b) => a.metadata.urlIndex - b.metadata.urlIndex);

    console.log(`\n📊 Parallel Scraping Summary:`);
    console.log(`  • URLs attempted: ${urls.length}`);
    console.log(`  • Successfully scraped: ${scrapedData.length}`);
    console.log(`  • Failed: ${errors.length}`);
    console.log(`  • Success rate: ${((scrapedData.length / urls.length) * 100).toFixed(1)}%`);
    console.log(`  • Total content size: ${scrapedData.reduce((sum, item) => sum + item.content.length, 0)} characters`);

    return scrapedData;
}

/**
 * Legacy sequential scraping function (for compatibility)
 */
export async function scrapeUrlsWithFirecrawl(urls, config = defaultScrapingConfig, onProgress = null) {
    // For small batches (< 5 URLs), use sequential processing
    if (urls.length < 5) {
        return scrapeUrlsSequential(urls, config, onProgress);
    }

    // For larger batches, automatically use parallel processing
    console.log(`🔄 Automatically switching to parallel processing for ${urls.length} URLs`);
    return scrapeUrlsWithFirecrawlParallel(urls, config, onProgress);
}

/**
 * Sequential scraping (for small batches)
 */
async function scrapeUrlsSequential(urls, config = defaultScrapingConfig, onProgress = null) {
    const scrapedData = [];
    const maxRetries = 2;
    const retryDelay = 3000;

    console.log(`🔄 Starting sequential scraping of ${urls.length} URLs`);

    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        let success = false;
        let lastError = null;

        // Skip YouTube URLs
        if (url.includes('youtube.com') || url.includes('youtu.be')) {
            console.log(`🚫 Skipping YouTube URL: ${url}`);
            continue;
        }

        // Update progress if callback provided
        if (onProgress) {
            await onProgress({
                currentIndex: i,
                totalUrls: urls.length,
                currentUrl: url,
                hostname: new URL(url).hostname
            });
        }

        for (let retry = 0; retry <= maxRetries && !success; retry++) {
            try {
                if (retry > 0) {
                    console.log(`🔄 Retry ${retry}/${maxRetries} for ${url}`);
                    await new Promise(resolve => setTimeout(resolve, retryDelay * retry));
                }

                console.log(`🔍 Scraping: ${url}`);

                // Try different configurations on retries
                let currentConfig = config;
                if (retry === 1) {
                    currentConfig = fastBatchScrapingConfig;
                    console.log(`📝 Using fast config for retry ${retry}`);
                } else if (retry === 2) {
                    currentConfig = minimalScrapingConfig;
                    console.log(`📝 Using minimal config for retry ${retry}`);
                }

                const scrapeResult = await callFirecrawlAPI(url, currentConfig);

                if (scrapeResult.success && scrapeResult.data) {
                    let content = scrapeResult.data.markdown || scrapeResult.data.html || scrapeResult.data.text || scrapeResult.data.content || "";
                    let title = scrapeResult.data.metadata?.title || scrapeResult.data.title || "";

                    if (content && content.length > 50) {
                        const cleanedContent = content
                            .replace(/\n{3,}/g, '\n\n')
                            .replace(/\s{3,}/g, ' ')
                            .replace(/\[.*?\]\(javascript:.*?\)/g, '')
                            .replace(/\[.*?\]\(#.*?\)/g, '')
                            .trim();

                        if (cleanedContent.length > 50) {
                            scrapedData.push({
                                url,
                                title: title || `Content from ${new URL(url).hostname}`,
                                content: cleanedContent,
                                metadata: {
                                    description: scrapeResult.data.metadata?.description || "",
                                    keywords: scrapeResult.data.metadata?.keywords || "",
                                    author: scrapeResult.data.metadata?.author || "",
                                    publishDate: scrapeResult.data.metadata?.publishDate || "",
                                    scrapedAt: new Date().toISOString(),
                                    sourceUrl: url,
                                    contentLength: cleanedContent.length,
                                    retryCount: retry,
                                    configUsed: retry === 0 ? "default" : retry === 1 ? "fast" : "minimal",
                                    rawResponse: scrapeResult.data
                                },
                            });
                            console.log(`✅ Successfully scraped ${url} (${cleanedContent.length} chars, attempt ${retry + 1})`);
                            success = true;
                        } else {
                            lastError = new Error(`Content too short after cleaning: ${cleanedContent.length} chars`);
                        }
                    } else {
                        lastError = new Error(`Scraped content too short or empty: ${content?.length || 0} chars`);
                    }
                } else {
                    lastError = new Error(scrapeResult.error || 'No data returned from Firecrawl');
                }
            } catch (error) {
                lastError = error;
                console.error(`❌ Error scraping ${url} (attempt ${retry + 1}):`, error.message);

                if (retry < maxRetries && (
                    error.code === 'ECONNRESET' ||
                    error.code === 'ETIMEDOUT' ||
                    error.response?.status >= 500 ||
                    error.response?.status === 429
                )) {
                    continue;
                }
            }
        }

        if (!success && lastError) {
            console.warn(`❌ Failed to scrape ${url} after ${maxRetries + 1} attempts: ${lastError.message}`);
        }
    }

    console.log(`\n📊 Sequential Scraping Summary:`);
    console.log(`  • URLs attempted: ${urls.length}`);
    console.log(`  • Successfully scraped: ${scrapedData.length}`);
    console.log(`  • Success rate: ${((scrapedData.length / urls.length) * 100).toFixed(1)}%`);
    console.log(`  • Total content size: ${scrapedData.reduce((sum, item) => sum + item.content.length, 0)} characters`);

    return scrapedData;
}

// For backward compatibility, export a function that doesn't require initialization
export function getFirecrawlInstance() {
    return {
        scrapeUrl: async (url, config) => {
            return await callFirecrawlAPI(url, config);
        }
    };
}