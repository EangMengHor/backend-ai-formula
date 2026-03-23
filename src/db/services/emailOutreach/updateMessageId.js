import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailArticlesTable, emailAuthorTable } from "../../tables.js";

export async function updateMessageId({
    articleId,
    authorId,
    messageId,
    emailContent
}) {
    console.log({
        articleId,
        authorId,
        messageId,
        emailContent
    })
    try {
        const supabaseClient = await getSupabaseClient()
        const { data: articleData, error: articleError } = await supabaseClient
            .from(emailArticlesTable)
            .update({
                articleSummary: emailContent,
            })
            .eq("id", articleId)
            .select("*")
            .single();
        if (articleError) {
            throw new Error("Update failed: " + articleError.message);
        }
        const { data: authorData, error: authorError } = await supabaseClient
            .from(emailAuthorTable)
            .update({
                outboundMessageId: messageId,
                isOutreached: true
            })
            .eq("articleId", articleData.id)
            .eq("id", authorId)
            .select("*")
            .single();
        if (authorError) {
            throw new Error("Update failed: " + authorError.message);
        }
        return { articleData, authorData };
    } catch (error) {
        throw error;
    }
}