import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailJobsTable } from "../../tables.js";

export async function getUserEmailJobs(userId) {
    try {

        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(emailJobsTable)
            .select("*")
            .eq("userId", userId)
            .order('created_at', { ascending: false });

        if (error) {
            throw new Error("Fetch failed: " + error.message);
        }

        return data;

    } catch (error) {

        throw error;

    }
}