import { ChatOpenAI } from "@langchain/openai";
import { articleFinderExpansionSchema } from "./schema.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import envVariables from "../../config/envConfig.js";
import getArticals from "./getArticals.js";
import getAuthorName from "./getAuthorName.js";
import hunterGetEmail from "./hunterGetEmail.js";
import { parseAuthorName, extractDomainFromUrl, sanitizeAuthorData, createAuthorDataObject } from "./authorUtils.js";
import { emailJobTable } from "../../db/services/emailOutreach/createNewEmailJob.js";
import { storeEmailArticle } from "../../db/services/emailOutreach/storeEmailArticle.js";
import { storeEmailAuthorData } from "../../db/services/emailOutreach/storeEmailAuthorData.js";
import { updateMessageId } from "../../db/services/emailOutreach/updateMessageId.js";
import { sentEmail } from "./sendEmail.js";
import { searchPodcastsWithFreshness } from "./listenNote.js";
import { updatePodcastEntryOutreachData } from "../../db/services/emailOutreach/updatePodcastEntryOutreachData.js";


export async function emailOutreachModule({
    jobId = null,
    query,
    freshness = "week",
    numberOfArticles = 100,
    userId = null,
    // email content generation
    pitchDeskPrompt = "create collabration pitch desk to author",
    senderName = "James Scott",
    isPodcastApi = false,
}) {
    if (!query) {
        throw new Error("Query is required");
    }

    // Initialize tracking variables
    let allResults = [];
    let allArticles = [];
    let usedQueries = new Set();
    let iterationCount = 0;
    const maxIterations = 30; // Prevent infinite loops

    // Create or update job in database
    let currentJobId = jobId;
    if (!currentJobId) {
        const jobData = await emailJobTable({
            expandedQuery: [],
            userPrompt: query,
            numberOfArticles,
            userId,
            pitchDeskPrompt,
            options: { isCreateNew: true, isUpdate: false }
        });
        currentJobId = jobData.id;
    }

    try {
        const llm = new ChatOpenAI({
            model: "gpt-4.1-2025-04-14",
            apiKey: envVariables.OPENAI_API_KEY,
            temperature: 0.2,
        });

        if (isPodcastApi) {
            // Podcast API logic - iterative expansion like firecrawl
            console.log("🎙️ Using Podcast API for outreach");

            // Iterative expansion loop for podcasts
            while (iterationCount < maxIterations) {
                iterationCount++;

                // Calculate current deduplicated count for podcasts
                const currentEmailMap = new Map();
                allResults.forEach(result => {
                    if (result.email) {
                        currentEmailMap.set(result.email.toLowerCase(), result);
                    }
                });
                const currentDeduplicatedCount = currentEmailMap.size;

                console.log(`\n🔄 Podcast Iteration ${iterationCount}: Have ${currentDeduplicatedCount}/${numberOfArticles} emails`);

                // Check if we have exactly the target
                if (currentDeduplicatedCount === numberOfArticles) {
                    console.log(`🎯 Target of ${numberOfArticles} podcast emails reached exactly!`);
                    break;
                }

                // If we have more than target, we need to trim
                if (currentDeduplicatedCount > numberOfArticles) {
                    console.log(`⚠️ Have ${currentDeduplicatedCount} podcast emails, trimming to ${numberOfArticles}`);
                    break;
                }

                // Calculate expansions needed for this iteration
                const remainingNeeded = numberOfArticles - currentDeduplicatedCount;
                const expansionsNeeded = Math.max(1, Math.ceil(remainingNeeded / 50)); // Smaller batches for podcasts

                // Generate expanded queries with retry and uniqueness enforcement
                let expandedQueries = null;
                let retryCount = 0;
                const maxRetries = 3;
                const usedQueryList = Array.from(usedQueries).map(q => q.split('-')[0]); // Extract just the query part

                while (retryCount < maxRetries && !expandedQueries?.expandedQuery?.length) {
                    try {
                        const currentPrompt = `
You are a podcast query expansion assistant. Generate ${expansionsNeeded} different search queries for finding podcasts based on: "${query}"
Each query should be 2-5 words, related to podcast topics.
Focus on podcast-specific terms like "podcast", "episode", "show", etc.
Avoid these previously used queries: ${usedQueryList.join(', ')}
Format as JSON array of objects with "query" and "source" fields (use "web" for source).
                        `;
                        const currentMessage = `Generate ${expansionsNeeded} unique podcast query expansions for: "${query}". Do not repeat: ${usedQueryList.join(', ')}`;

                        const llmWithExpansionResponse = llm.withStructuredOutput(
                            articleFinderExpansionSchema(expansionsNeeded),
                            { strict: retryCount === 0 }
                        );

                        expandedQueries = await llmWithExpansionResponse.invoke([
                            new SystemMessage(currentPrompt),
                            new HumanMessage(currentMessage)
                        ]);

                        if (!expandedQueries?.expandedQuery?.length) {
                            console.log(`❌ Podcast expansion attempt ${retryCount + 1} failed to generate expansions`);
                            retryCount++;
                        }
                    } catch (error) {
                        console.error(`❌ Podcast expansion attempt ${retryCount + 1} error:`, error.message);
                        retryCount++;
                    }
                }

                // Fallback: Manual expansion if all retries fail
                if (!expandedQueries?.expandedQuery?.length) {
                    console.log("🔧 Using fallback manual podcast expansion");
                    expandedQueries = {
                        expandedQuery: generateFallbackPodcastExpansions(query, expansionsNeeded, usedQueries)
                    };
                }

                if (!expandedQueries?.expandedQuery || expandedQueries.expandedQuery.length === 0) {
                    console.log("❌ No podcast expansions found even with fallback, but continuing with existing data");
                    continue;
                }

                // Filter out already used queries
                const newQueries = expandedQueries.expandedQuery.filter(exp => {
                    const queryKey = `${exp.query}-${exp.source.join(',')}`;
                    if (usedQueries.has(queryKey)) {
                        return false;
                    }
                    usedQueries.add(queryKey);
                    return true;
                });

                if (newQueries.length === 0) {
                    console.log("⚠️ No new unique podcast queries found this iteration, continuing with next iteration");
                    continue;
                }
                console.log("📊 New unique podcast queries found this iteration:", JSON.stringify(newQueries));
                console.log(`📊 Processing ${newQueries.length} new podcast queries this iteration`);

                // Update job with new expanded queries
                const currentExpandedQueries = Array.from(usedQueries).map(q => {
                    const [query, sources] = q.split('-');
                    return { query, source: sources.split(',') };
                });

                await emailJobTable({
                    id: currentJobId,
                    expandedQuery: currentExpandedQueries.map(i => i.query),
                    options: { isUpdate: true, isCreateNew: false }
                });

                // Process each new podcast expansion
                for (const expansion of newQueries) {
                    console.log("🔍 Processing podcast expansion:", expansion.query);

                    try {
                        // For podcasts, we want to search comprehensively, not stop at limit
                        // The function will search until it finds limit podcasts with emails or exhausts results
                        const podcasts = await searchPodcastsWithFreshness({
                            query: expansion.query,
                            freshness,
                            limit: Math.min(100, remainingNeeded * 2), // Allow more comprehensive search
                            jobId: currentJobId
                        });

                        // Filter out already processed podcasts
                        const newPodcasts = podcasts.filter(podcast =>
                            !allResults.some(existing => existing.email === podcast.email)
                        );

                        if (newPodcasts.length === 0) {
                            console.log(`⚠️ No new podcasts found for "${expansion.query}"`);
                            continue;
                        }

                        allResults.push(...newPodcasts);
                        console.log(`✅ Found ${newPodcasts.length} new podcast emails this iteration`);

                        // Recalculate deduplicated count after adding new results
                        const tempEmailMap = new Map();
                        allResults.forEach(result => {
                            if (result.email) {
                                tempEmailMap.set(result.email.toLowerCase(), result);
                            }
                        });
                        const tempDeduplicatedCount = tempEmailMap.size;

                        console.log(`📊 Current podcast deduplicated total: ${tempDeduplicatedCount}/${numberOfArticles}`);

                        // Check if we have exactly the target
                        if (tempDeduplicatedCount === numberOfArticles) {
                            console.log(`🎯 Podcast target reached during iteration!`);
                            break;
                        }

                        // If we have more than target, we need to trim
                        if (tempDeduplicatedCount > numberOfArticles) {
                            console.log(`⚠️ Exceeded podcast target, will trim later`);
                            break;
                        }

                    } catch (expansionError) {
                        console.error("❌ Podcast expansion error:", expansionError.message);
                    }
                }

                // Safety check to prevent infinite loops
                if (iterationCount >= maxIterations) {
                    console.log("⚠️ Reached maximum podcast iterations, stopping to prevent infinite loop");
                    break;
                }
            }

            console.log(`📊 Found ${allResults.length} total podcast results`);
        } else {
            // Firecrawl API logic
            console.log("🔥 Using Firecrawl API for outreach");


            // Iterative expansion loop
            while (iterationCount < maxIterations) {
                iterationCount++;

                // Calculate current deduplicated count
                const currentEmailMap = new Map();
                allResults.forEach(result => {
                    if (result.authorEmail) {
                        currentEmailMap.set(result.authorEmail.toLowerCase(), result);
                    }
                });
                const currentDeduplicatedCount = currentEmailMap.size;

                console.log(`\n🔄 Iteration ${iterationCount}: Have ${currentDeduplicatedCount}/${numberOfArticles} emails`);

                // Check if we have exactly the target
                if (currentDeduplicatedCount === numberOfArticles) {
                    console.log(`🎯 Target of ${numberOfArticles} emails reached exactly!`);
                    break;
                }

                // If we have more than target, we need to trim
                if (currentDeduplicatedCount > numberOfArticles) {
                    console.log(`⚠️ Have ${currentDeduplicatedCount} emails, trimming to ${numberOfArticles}`);
                    break;
                }

                // Calculate expansions needed for this iteration
                const remainingNeeded = numberOfArticles - currentDeduplicatedCount;
                const expansionsNeeded = Math.max(1, Math.ceil(remainingNeeded / 100)); // Smaller batches per iteration

                // Generate expanded queries with retry and uniqueness enforcement
                let expandedQueries = null;
                let retryCount = 0;
                const maxRetries = 3;
                const usedQueryList = Array.from(usedQueries).map(q => q.split('-')[0]); // Extract just the query part

                while (retryCount < maxRetries && !expandedQueries?.expandedQuery?.length) {
                    try {
                        const currentPrompt = `
You are a query expansion assistant. Generate ${expansionsNeeded} different search queries based on: "${query}"
Each query should be 2-5 words, related to the original topic.
Sources can be "web" or "news".
Avoid these previously used queries: ${usedQueryList.join(', ')}
Format as JSON array of objects with "query" and "source" fields.
                        `;
                        const currentMessage = `Generate ${expansionsNeeded} unique query expansions for: "${query}". Do not repeat: ${usedQueryList.join(', ')}`;

                        const llmWithExpansionResponse = llm.withStructuredOutput(
                            articleFinderExpansionSchema(expansionsNeeded),
                            { strict: retryCount === 0 }
                        );

                        expandedQueries = await llmWithExpansionResponse.invoke([
                            new SystemMessage(currentPrompt),
                            new HumanMessage(currentMessage)
                        ]);

                        if (!expandedQueries?.expandedQuery?.length) {
                            console.log(`❌ Attempt ${retryCount + 1} failed to generate expansions`);
                            retryCount++;
                        }
                    } catch (error) {
                        console.error(`❌ Expansion attempt ${retryCount + 1} error:`, error.message);
                        retryCount++;
                    }
                }

                // Fallback: Manual expansion if all retries fail
                if (!expandedQueries?.expandedQuery?.length) {
                    console.log("🔧 Using fallback manual expansion");
                    expandedQueries = {
                        expandedQuery: generateFallbackExpansions(query, expansionsNeeded, usedQueries)
                    };
                }

                if (!expandedQueries?.expandedQuery || expandedQueries.expandedQuery.length === 0) {
                    console.log("❌ No expansions found even with fallback, but continuing with existing data");
                    continue;
                }

                // Filter out already used queries
                const newQueries = expandedQueries.expandedQuery.filter(exp => {
                    const queryKey = `${exp.query}-${exp.source.join(',')}`;
                    if (usedQueries.has(queryKey)) {
                        return false;
                    }
                    usedQueries.add(queryKey);
                    return true;
                });

                if (newQueries.length === 0) {
                    console.log("⚠️ No new unique queries found this iteration, continuing with next iteration");
                    continue;
                }
                console.log("📊 New unique queries found this iteration:", JSON.stringify(newQueries));
                console.log(`📊 Processing ${newQueries.length} new queries this iteration`);

                // Update job with new expanded queries
                const currentExpandedQueries = Array.from(usedQueries).map(q => {
                    const [query, sources] = q.split('-');
                    return { query, source: sources.split(',') };
                });

                await emailJobTable({
                    id: currentJobId,
                    expandedQuery: currentExpandedQueries.map(i => i.query),
                    options: { isUpdate: true, isCreateNew: false }
                });

                // Process each new expansion
                for (const expansion of newQueries) {
                    console.log("🔍 Processing expansion:", expansion.query);

                    try {
                        const articles = await getArticals({
                            query: expansion.query,
                            sources: expansion.source,
                            freshness,
                            limit: Math.min(100, remainingNeeded * 2)
                        });

                        // Filter out already processed articles
                        const newArticles = articles.filter(article =>
                            !allArticles.some(existing => existing.url === article.url)
                        );

                        if (newArticles.length === 0) {
                            console.log(`⚠️ No new articles found for "${expansion.query}"`);
                            continue;
                        }

                        allArticles.push(...newArticles);

                        // Parallel fetch metadata
                        const metadataPromises = newArticles.map(article =>
                            getAuthorName({ url: article.url }).catch(err => {
                                console.error(`❌ Metadata fetch error for ${article.url}:`, err.message);
                                return null;
                            })
                        );
                        const metadatas = await Promise.all(metadataPromises);

                        // Collect author data with article references
                        const authorDataList = [];
                        const articlesToStore = [];

                        metadatas.forEach((metadata, index) => {
                            const article = newArticles[index];
                            if (metadata && metadata.author && Array.isArray(metadata.author) && metadata.author.length > 0) {
                                // Mark article as having authors
                                article.hasAuthors = true;
                                article.contentSnippet = metadata.articleContent?.substring(0, 25000) || null; // Store content for email sending

                                // Store article in database
                                articlesToStore.push({
                                    emailJobId: currentJobId,
                                    contentSnippet: metadata.articleContent?.substring(0, 25000) || null,
                                    articleLink: article.url,
                                    articleCreationDate: metadata.publishedTime,
                                    originalArticle: article // Keep reference to original article
                                });

                                metadata.author.forEach((authorObj, authorIndex) => {
                                    const authorName = typeof authorObj === 'string' ? authorObj : (authorObj.name || null);
                                    if (authorName) {
                                        const { firstName, lastName } = parseAuthorName(authorName);
                                        const domain = extractDomainFromUrl(article.url);
                                        if (domain && firstName) {
                                            authorDataList.push({
                                                article,
                                                metadata,
                                                authorName,
                                                firstName,
                                                lastName,
                                                domain
                                            });

                                            // Log multiple authors
                                            if (metadata.author.length > 1) {
                                                console.log(`👥 Article has ${metadata.author.length} authors. Processing author ${authorIndex + 1}: ${authorName}`);
                                            }
                                        }
                                    }
                                });
                            } else {
                                // Mark article as not having authors
                                article.hasAuthors = false;
                            }
                        });


                        // Store articles in database and capture their IDs
                        const storedArticles = [];
                        for (const articleData of articlesToStore) {
                            try {
                                const storedArticle = await storeEmailArticle({
                                    emailJobId: articleData.emailJobId,
                                    contentSnippet: articleData.contentSnippet,
                                    articleLink: articleData.articleLink,
                                    articleCreationDate: articleData.articleCreationDate,
                                    articleSummary: articleData.articleSummary
                                });
                                storedArticles.push({
                                    storedArticle,
                                    originalArticle: articleData.originalArticle
                                });

                            } catch (dbError) {
                                console.error("❌ Database error storing article:", dbError.message);
                            }
                        }
                        console.log(`✅ Stored ${storedArticles.length}/${articlesToStore.length} articles in database`, storedArticles);
                        // Parallel fetch hunter data
                        const hunterPromises = authorDataList.map(data =>
                            hunterGetEmail({ domain: data.domain, firstName: data.firstName, lastName: data.lastName }).catch(err => {
                                console.error(`❌ Hunter error for ${data.domain}:`, err.message);
                                return null;
                            })
                        );
                        const hunterResults = await Promise.all(hunterPromises);

                        // Build results and store in database
                        const iterationResults = [];
                        for (const [index, hunterData] of hunterResults.entries()) {
                            const data = authorDataList[index];
                            const obj = createAuthorDataObject({
                                url: data.article.url,
                                authorName: data.authorName,
                                authorEmail: hunterData?.email || null,
                                authorEmailMatchConfidence: hunterData?.confidenceScore || null,
                                authorFirstName: data.firstName,
                                authorLastName: data.lastName,
                                authorPosition: hunterData?.raw?.position || null,
                                authorPhoneNumber: hunterData?.raw?.phone_number || null,
                                authorLinkedin: hunterData?.raw?.linkedin_url || null,
                                authorTwitter: hunterData?.raw?.twitter || null,
                                authorVerificationDate: hunterData?.raw?.date || new Date().toISOString(),
                                authorVerificationStatus: hunterData?.raw?.status || (hunterData ? 'verified' : 'pending'),
                                authorSources: hunterData?.raw?.sources || []
                            });

                            // Only keep entries with emails
                            if (obj.authorEmail) {
                                // Find the correct article ID from stored articles
                                const storedArticleEntry = storedArticles.find(entry =>
                                    entry.originalArticle.url === data.article.url
                                );
                                const articleId = storedArticleEntry?.storedArticle?.id || null;

                                // Store author data in database with correct article ID and capture the author ID
                                let storedAuthorId = null;
                                try {
                                    const storedAuthor = await storeEmailAuthorData({
                                        articleId: articleId,
                                        authorName: obj.authorName,
                                        authorEmail: obj.authorEmail,
                                        author_twitter: obj.authorTwitter,
                                        author_linkedin: obj.authorLinkedin,
                                        sources: obj.authorSources, // JSONB field - pass array directly, no stringify
                                        confidenceScore: obj.authorEmailMatchConfidence,
                                        authorPosition: obj.authorPosition,
                                        authorPhoneNumber: obj.authorPhoneNumber
                                    });
                                    storedAuthorId = storedAuthor?.id || null;
                                } catch (dbError) {
                                    console.error("❌ Database error storing author:", dbError.message);
                                }

                                // Add database IDs to the author object for later email sending
                                obj.articleId = articleId;
                                obj.authorId = storedAuthorId;

                                iterationResults.push(obj);
                            }
                        }

                        allResults.push(...iterationResults);
                        console.log(`✅ Found ${iterationResults.length} new emails this iteration`);

                        // Recalculate deduplicated count after adding new results
                        const tempEmailMap = new Map();
                        allResults.forEach(result => {
                            if (result.authorEmail) {
                                tempEmailMap.set(result.authorEmail.toLowerCase(), result);
                            }
                        });
                        const tempDeduplicatedCount = tempEmailMap.size;

                        console.log(`📊 Current deduplicated total: ${tempDeduplicatedCount}/${numberOfArticles}`);

                        // Check if we have exactly the target
                        if (tempDeduplicatedCount === numberOfArticles) {
                            console.log(`🎯 Target reached during iteration!`);
                            break;
                        }

                        // If we have more than target, we need to trim
                        if (tempDeduplicatedCount > numberOfArticles) {
                            console.log(`⚠️ Exceeded target, will trim later`);
                            break;
                        }

                    } catch (expansionError) {
                        console.error("❌ Expansion error:", expansionError.message);
                    }
                }

                // Safety check to prevent infinite loops
                if (iterationCount >= maxIterations) {
                    console.log("⚠️ Reached maximum iterations, stopping to prevent infinite loop");
                    break;
                }
            }
        }

        // Deduplicate results
        let deduplicatedResults = [];
        if (isPodcastApi) {
            const emailMap = new Map();
            allResults.forEach(result => {
                if (result.email) {
                    emailMap.set(result.email.toLowerCase(), result);
                }
            });
            deduplicatedResults = Array.from(emailMap.values());
        } else {
            const emailMap = new Map();
            allResults.forEach(result => {
                if (result.authorEmail) {
                    emailMap.set(result.authorEmail.toLowerCase(), result);
                }
            });
            deduplicatedResults = Array.from(emailMap.values());
        }

        // Trim to exactly the target number if we have more
        if (deduplicatedResults.length > numberOfArticles) {
            console.log(`✂️ Trimming ${deduplicatedResults.length} emails down to ${numberOfArticles}`);
            deduplicatedResults = deduplicatedResults.slice(0, numberOfArticles);
        }

        // Calculate final statistics
        const stats = {
            totalArticles: isPodcastApi ? 0 : allArticles.length,
            articlesWithAuthors: isPodcastApi ? 0 : allArticles.filter(a => a.hasAuthors).length,
            articlesWithMultipleAuthors: isPodcastApi ? 0 : allArticles.filter(article => {
                const authorCount = allResults.filter(author => author.url === article.url).length;
                return authorCount > 1;
            }).length,
            totalAuthorsExtracted: isPodcastApi ? 0 : allResults.length,
            authorsWithEmail: deduplicatedResults.length,
            authorsWithLinkedIn: deduplicatedResults.filter(a => a.authorLinkedin || a.linkedin).length,
            authorsWithTwitter: deduplicatedResults.filter(a => a.authorTwitter || a.twitter).length,
            duplicatesRemoved: (isPodcastApi ? allResults.length : allResults.length) - deduplicatedResults.length,
            iterationsPerformed: isPodcastApi ? 1 : iterationCount,
            targetReached: deduplicatedResults.length === numberOfArticles,
            finalUniqueEmails: deduplicatedResults.length,
            apiUsed: isPodcastApi ? 'podcast' : 'firecrawl'
        };


        // Send emails to all authors after data collection is complete
        console.log(`📧 Starting email sending process for ${deduplicatedResults.length} ${isPodcastApi ? 'podcasts' : 'authors'}...`);
        const emailSendingResults = [];
        let emailsSent = 0;
        let emailsFailed = 0;

        for (const result of deduplicatedResults) {
            try {
                let articleContent;
                let authorName;
                let authorEmail;
                let dbId;
                let authorDbId;

                if (isPodcastApi) {
                    articleContent = result.episode_data?.description_original?.substring(0, 30000) || "Podcast content not available";
                    authorName = result.name?.firstName ? `${result.name.firstName} ${result.name.lastName || ''}`.trim() : result.host || "Podcast Host";
                    authorEmail = result.email;
                    dbId = result.dbId;
                    console.log(`📧 Sending email to ${authorName} (${authorEmail}) for podcast...`);
                } else {
                    // Find the corresponding article for this author
                    const authorArticle = allArticles.find(article => article.url === result.url);
                    articleContent = authorArticle ? authorArticle.contentSnippet || authorArticle.description || "Article content not available" : "Article content not available";

                    // Check if this article has multiple authors
                    const articleAuthorCount = allResults.filter(a => a.url === result.url).length;
                    if (articleAuthorCount > 1) {
                        console.log(`📧 Sending email to ${result.authorName} (1 of ${articleAuthorCount} authors for this article)`);
                    } else {
                        console.log(`📧 Sending email to ${result.authorName} (${result.authorEmail})...`);
                    }

                    authorName = result.authorName;
                    authorEmail = result.authorEmail;
                    authorDbId = result.authorId;
                }

                const emailResult = await sentEmail({
                    isPodcast: isPodcastApi,
                    dbId: dbId,
                    authorDbId: authorDbId,
                    articleContent: articleContent,
                    authorEmail: authorEmail,
                    authorName: authorName,
                    pitchDeskPrompt: pitchDeskPrompt,
                    senderName: senderName
                });

                if (emailResult && emailResult.messageId) {
                    emailsSent++;

                    // Update database with message ID and article summary
                    if (isPodcastApi) {
                        try {
                            await updatePodcastEntryOutreachData({
                                podcastEntry: result.dbId,
                                isOutreached: true,
                                pitchdeskEmailContent: emailResult.articleSummary,
                            });
                        } catch (error) {
                            console.error(`❌ Failed to update podcast entry for ${authorName}:`, error.message);
                        }
                    }
                    else {
                        try {
                            console.log(result, "resultsdjfhgkjsdhf");
                            await updateMessageId({
                                articleId: result.articleId,
                                authorId: result.authorId,
                                messageId: emailResult.messageId,
                                emailContent: emailResult.articleSummary
                            });
                            console.log(`✅ Database updated with message ID for ${authorName}`);
                        } catch (updateError) {
                            console.error(`❌ Failed to update database for ${authorName}:`, updateError.message);
                        }
                    }

                    emailSendingResults.push({
                        authorEmail: authorEmail,
                        authorName: authorName,
                        status: 'sent',
                        messageId: emailResult.messageId
                    });
                } else {
                    emailsFailed++;
                    emailSendingResults.push({
                        authorEmail: authorEmail,
                        authorName: authorName,
                        status: 'failed',
                        error: 'No message ID returned'
                    });
                    console.log(`❌ Email failed to send to ${authorName}`);
                }

                // Add a small delay between emails to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 1000));

            } catch (emailError) {
                emailsFailed++;
                emailSendingResults.push({
                    authorEmail: result.email || result.authorEmail,
                    authorName: result.name?.firstName ? `${result.name.firstName} ${result.name.lastName || ''}`.trim() : result.host || result.authorName,
                    status: 'failed',
                    error: emailError.message
                });
                console.error(`❌ Email sending error for ${result.email || result.authorEmail}:`, emailError.message);
            }
        }

        console.log(`📧 Email sending completed: ${emailsSent} sent, ${emailsFailed} failed`);
        console.log(`
================================================================================
📊 EMAIL OUTREACH STATISTICS
================================================================================
📄 Total Articles Found: ${stats.totalArticles}
👥 Articles with Author Names: ${stats.articlesWithAuthors} (${((stats.articlesWithAuthors / stats.totalArticles) * 100).toFixed(1)}%)
� Articles with Multiple Authors: ${stats.articlesWithMultipleAuthors}
�👤 Total Authors Extracted: ${stats.totalAuthorsExtracted}
📧 Authors with Email: ${stats.authorsWithEmail} (${((stats.authorsWithEmail / stats.totalAuthorsExtracted) * 100).toFixed(1)}%)
💼 Authors with LinkedIn: ${stats.authorsWithLinkedIn} (${((stats.authorsWithLinkedIn / stats.authorsWithEmail) * 100).toFixed(1)}%)
🐦 Authors with Twitter: ${stats.authorsWithTwitter} (${((stats.authorsWithTwitter / stats.authorsWithEmail) * 100).toFixed(1)}%)
🔄 Duplicates Removed: ${stats.duplicatesRemoved}
🎯 Target Emails: ${numberOfArticles}
✅ Final Unique Emails: ${stats.finalUniqueEmails}
🔄 Iterations Performed: ${stats.iterationsPerformed}
📧 Emails Sent: ${emailsSent}
📧 Emails Failed: ${emailsFailed}
${stats.targetReached ? '✅ Target Reached' : '⚠️ Target Not Fully Reached'}
================================================================================
        `);
        // Mark job as completed in database
        try {
            await emailJobTable({
                id: currentJobId,
                isCompleted: true,
                isError: false,
                options: { isUpdate: true, isCreateNew: false },
                mode: isPodcastApi ? "podcast" : "firecrawl"
            });
            console.log(`✅ Job ${currentJobId} marked as completed`);
        } catch (completionError) {
            console.error("❌ Failed to mark job as completed:", completionError.message);
            // Don't throw here - we still want to return the results
        }

        return {
            jobId: currentJobId,
            statistics: stats,
            articles: allArticles,
            authors: deduplicatedResults,
            totalEmailsFound: stats.finalUniqueEmails,
            targetReached: stats.targetReached,
            emailSendingResults: {
                totalEmails: deduplicatedResults.length,
                emailsSent: emailsSent,
                emailsFailed: emailsFailed,
                results: emailSendingResults
            }
        };

    } catch (error) {
        console.error("❌ Email outreach error:", error);

        // Mark job as completed even on error
        try {
            if (currentJobId) {
                await emailJobTable({
                    id: currentJobId,
                    isCompleted: true,
                    isError: true,
                    options: { isUpdate: true, isCreateNew: false }
                });
                console.log(`✅ Job ${currentJobId} marked as completed (with errors)`);
            }
        } catch (completionError) {
            console.error("❌ Failed to mark job as completed on error:", completionError.message);
        }

        throw error;
    }
}

// Fallback expansion generator when LLM fails
function generateFallbackExpansions(baseQuery, count, usedQueries) {
    const words = baseQuery.toLowerCase().split(/\s+/);
    const expansions = [];
    const variations = [
        // Add common modifiers
        ...words.map(word => `${word} trends`),
        ...words.map(word => `${word} news`),
        ...words.map(word => `${word} latest`),
        ...words.map(word => `${word} developments`),
        ...words.map(word => `${word} insights`),
        // Combine words
        words.length > 1 ? [`${words[0]} ${words[1]} trends`, `${words[0]} ${words[1]} news`] : [],
        // Add "and" combinations if multiple words
        words.length > 2 ? [`${words[0]} and ${words[1]}`, `${words[1]} and ${words[2]}`] : []
    ].filter(v => v && v !== baseQuery.toLowerCase());

    // Remove duplicates and already used
    const uniqueVariations = [...new Set(variations)].filter(variation => {
        const queryKey = `${variation}-web`; // Assume web source for fallback
        return !usedQueries.has(queryKey) && variation.length > 2;
    });

    // Generate the requested number
    for (let i = 0; i < Math.min(count, uniqueVariations.length); i++) {
        expansions.push({
            query: uniqueVariations[i],
            source: ["web"] // Default to web for fallback
        });
    }

    // If still not enough, add some generic variations
    while (expansions.length < count) {
        const fallbackQuery = `${baseQuery} ${expansions.length + 1}`;
        const queryKey = `${fallbackQuery}-web`;
        if (!usedQueries.has(queryKey)) {
            expansions.push({
                query: fallbackQuery,
                source: ["web"]
            });
        } else {
            break; // Prevent infinite loop
        }
    }

    console.log(`🔧 Generated ${expansions.length} fallback expansions:`, expansions.map(e => e.query));
    return expansions;
}

// Fallback expansion generator for podcasts when LLM fails
function generateFallbackPodcastExpansions(baseQuery, count, usedQueries) {
    const words = baseQuery.toLowerCase().split(/\s+/);
    const expansions = [];
    const variations = [
        // Add podcast-specific modifiers
        ...words.map(word => `${word} podcast`),
        ...words.map(word => `${word} episode`),
        ...words.map(word => `${word} show`),
        ...words.map(word => `${word} talk`),
        ...words.map(word => `${word} discussion`),
        // Combine words with podcast terms
        words.length > 1 ? [`${words[0]} ${words[1]} podcast`, `${words[0]} ${words[1]} show`] : [],
        // Add "and" combinations if multiple words
        words.length > 2 ? [`${words[0]} and ${words[1]} podcast`, `${words[1]} and ${words[2]} show`] : []
    ].filter(v => v && v !== baseQuery.toLowerCase());

    // Remove duplicates and already used
    const uniqueVariations = [...new Set(variations)].filter(variation => {
        const queryKey = `${variation}-web`; // Assume web source for fallback
        return !usedQueries.has(queryKey) && variation.length > 2;
    });

    // Generate the requested number
    for (let i = 0; i < Math.min(count, uniqueVariations.length); i++) {
        expansions.push({
            query: uniqueVariations[i],
            source: ["web"] // Default to web for fallback
        });
    }

    // If still not enough, add some generic podcast variations
    while (expansions.length < count) {
        const fallbackQuery = `${baseQuery} podcast ${expansions.length + 1}`;
        const queryKey = `${fallbackQuery}-web`;
        if (!usedQueries.has(queryKey)) {
            expansions.push({
                query: fallbackQuery,
                source: ["web"]
            });
        } else {
            break; // Prevent infinite loop
        }
    }

    console.log(`🔧 Generated ${expansions.length} fallback podcast expansions:`, expansions.map(e => e.query));
    return expansions;
}
