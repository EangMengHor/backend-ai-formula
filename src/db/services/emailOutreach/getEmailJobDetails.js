import { getSupabaseClient } from "../../connectdb.db.js";
import { emailArticlesTable, emailAuthorTable, emailJobsTable } from "../../tables.js";

export async function getEmailJobDetails(emailJobId, isReplyFilter = false) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(emailJobsTable)
            .select("*")
            .eq("id", emailJobId)
            .single();

        if (error) {
            throw new Error("Fetch failed: " + error.message);
        }

        const { data: allArticles, error: articlesError } = await supabaseClient
            .from(emailArticlesTable)
            .select('*')
            .eq('emailJobId', emailJobId)
            .order('created_at', { ascending: false });

        if (articlesError) {
            throw new Error("Fetch failed: " + articlesError.message);
        }

        if (!allArticles || allArticles.length === 0) {
            return { jobDetails: data, articles: [] };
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
        }
        console.log("Author data fetched:", authorData);
        if (authorError) {
            throw new Error("Fetch failed: " + authorError.message);
        }

        const articleWithAuthor = allArticles.map(article => {
            const authorsForArticle = authorData.filter(author => author.articleId === article.id);
            return { ...article, authors: authorsForArticle };
        });

        return { jobDetails: data, articles: articleWithAuthor };

    } catch (error) {
        throw error;
    }
}