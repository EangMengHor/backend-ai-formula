import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailArticlesTable, emailAuthorTable, emailJobsTable, emailPodTable } from "../../tables.js";

export async function getEmailJobDetails(emailJobId, isReplyFilter = false) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data: jobData, error: jobError } = await supabaseClient
            .from(emailJobsTable)
            .select("*")
            .eq("id", emailJobId)
            .single();

        if (jobError) {
            throw new Error("Fetch failed: " + jobError.message);
        }

        const mode = jobData.mode || 'firecrawl'; // Default to firecrawl if mode is not set

        if (mode === 'podcast') {
            // Handle podcast mode - return raw email_pod data
            const { data: podcastData, error: podcastError } = await supabaseClient
                .from(emailPodTable)
                .select('*')
                .eq('jobId', emailJobId)
                .order('created_at', { ascending: false });

            if (podcastError) {
                throw new Error("Fetch failed: " + podcastError.message);
            }

            console.log(`[getEmailJobDetails] Job ${emailJobId} - Mode: podcast, Podcasts found: ${podcastData?.length || 0}, isCompleted: ${jobData.isCompleted}`);
            return { jobDetails: jobData, podcasts: podcastData || [] };

        } else {
            // Handle firecrawl mode (existing logic)
            const { data: allArticles, error: articlesError } = await supabaseClient
                .from(emailArticlesTable)
                .select('*')
                .eq('emailJobId', emailJobId)
                .order('created_at', { ascending: false });

            if (articlesError) {
                throw new Error("Fetch failed: " + articlesError.message);
            }

            if (!allArticles || allArticles.length === 0) {
                return { jobDetails: jobData, articles: [] };
            }

            const allArticleId = allArticles.map(article => article.id);
            console.log("All article IDs:", allArticleId);

            let authorData = null;
            let authorError = null;
            if (isReplyFilter) {

                const dbData = await supabaseClient
                    .from(emailAuthorTable)
                    .select('*')
                    .in('articleId', allArticleId)
                    .not('replyOutboundIds', 'is', null);
                authorData = dbData.data;
                authorError = dbData.error;
            }

            else {
                const dbData = await supabaseClient
                    .from(emailAuthorTable)
                    .select('*')
                    .in('articleId', allArticleId);

                authorData = dbData.data;
                authorError = dbData.error;

                // Also get authors with null articleId that might belong to these articles
                // (for backward compatibility with old data)
                if (!authorError && (!authorData || authorData.length === 0)) {
                    const nullArticleIdData = await supabaseClient
                        .from(emailAuthorTable)
                        .select('*')
                        .is('articleId', null);

                    if (!nullArticleIdData.error && nullArticleIdData.data) {
                        // Try to match authors to articles based on URL
                        const matchedAuthors = nullArticleIdData.data.filter(author => {
                            return allArticles.some(article => article.articleLink === author.url);
                        });
                        authorData = [...authorData, ...matchedAuthors];
                    }
                }

                authorData = authorData || [];
                authorError = authorError;
            }
            console.log("Author data fetched:", authorData);
            if (authorError) {
                throw new Error("Fetch failed: " + authorError.message);
            }

            // Ensure authorData is an array
            authorData = authorData || [];

            const articleWithAuthor = allArticles.map(article => {
                const authorsForArticle = authorData.filter(author =>
                    author.articleId === article.id ||
                    (author.articleId === null && author.url === article.articleLink)
                );
                return { ...article, authors: authorsForArticle };
            });

            return { jobDetails: jobData, articles: articleWithAuthor };
        }

    } catch (error) {
        throw error;
    }
}