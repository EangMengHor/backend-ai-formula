import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { urlScraperCitations, urlScraperJob } from "../../tables.js";

export async function storeUrlScraper(citations) {
    try {

        const supabaseClient = await getSupabaseClient()

        const { data, error } = await supabaseClient
            .from(urlScraperJob)
            .insert({})
            .select();

        if (error) {
            console.error("Error inserting new URL scraper job:", error);
            throw new Error("Internal Server Error");
        }

        const jobId = data[0].id;
        console.log("New URL scraper job created with ID:", jobId);

        // Correctly map citations to include jobId
        const storingValue = citations.map(citation => ({
            title: citation.title || "",
            description: citation.description || "",
            url: citation.url || "",
            urlScraperJobId: jobId,
        }));
        console.log(storingValue, "is the storing value");

        // Use correct destructuring for Supabase response
        const { data: urlData, error: urlError } = await supabaseClient
            .from(urlScraperCitations)
            .insert(storingValue)
            .select();

        if (urlError) {
            console.error("error inserting urls", urlError)
            throw new Error("Internal Server Error");
        }

        console.log(urlData, "is here")
        return jobId
    } catch (error) {

        console.error("Error in storeUrlScraper:", error);
        throw new Error("Internal Server Error");

    }
}