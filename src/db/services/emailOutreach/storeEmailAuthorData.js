import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailAuthorTable } from "../../tables.js";

export async function storeEmailAuthorData({
    articleId,
    authorName,
    authorEmail,
    author_twitter,
    author_linkedin,
    sources,
    confidenceScore,
    authorPosition,
    authorPhoneNumber
}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(emailAuthorTable)
            .insert([{
                articleId,
                authorName,
                authorEmail,
                author_twitter,
                author_linkedIn: author_linkedin,
                sources,
                confidenceScore,
                authorPosition,
                authorPhoneNumber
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