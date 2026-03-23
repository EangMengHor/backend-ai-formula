import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailPodTable } from "../../tables.js";

export async function updatePodcastEntryOutreachData({ podcastEntry, isOutreached, pitchdeskEmailContent }) {
    try {
        console.log({ podcastEntry, isOutreached, pitchdeskEmailContent }, "updasdh3870123870124")
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(emailPodTable)
            .update({ isOutreached, pitchDeskEmail: pitchdeskEmailContent })
            .eq('id', podcastEntry)
            .select();

        if (error) {
            throw new Error("Update failed: " + error.message);
        }

        return data;
    } catch (error) {

        throw error;

    }
}