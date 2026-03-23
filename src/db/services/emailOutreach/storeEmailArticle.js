import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailArticlesTable } from "../../tables.js";

export async function storeEmailArticle({
    emailJobId,
    contentSnippet,
    articleLink,
    articleCreationDate = null,
    articleSummary
}) {
    try {

        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(emailArticlesTable)
            .insert([{
                emailJobId,
                contentSnippet,
                articleLink,
                articleCreationDate,
                articleSummary
            }])
            .select("*")
            .single();
        if (error) {
            throw new Error("Insert failed: " + error.message);
        }

        return data;
    } catch (error) {

        throw error;

    }
}