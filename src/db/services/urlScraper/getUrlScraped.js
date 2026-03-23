import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { urlScraperCitations } from "../../tables.js";

export async function getUrlScraperDb(jobId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const batchSize = 1000;
        let allData = [];
        let from = 0;
        let to = batchSize - 1;
        let more = true;

        while (more) {
            const { data, error } = await supabaseClient
                .from(urlScraperCitations)
                .select("*")
                .eq("urlScraperJobId", typeof jobId === "string" ? Number(jobId) : jobId)
                .range(from, to);

            if (error) {
                console.error("Error fetching URL scraper data:", error);
                throw new Error("Internal Server Error");
            }

            if (data && data.length > 0) {
                allData = allData.concat(data);
                if (data.length < batchSize) {
                    more = false;
                } else {
                    from += batchSize;
                    to += batchSize;
                }
            } else {
                more = false;
            }
        }

        return allData;
    } catch (error) {
        console.error("Error in getUrlScraper:", error);
        throw new Error("Internal Server Error");
    }
}