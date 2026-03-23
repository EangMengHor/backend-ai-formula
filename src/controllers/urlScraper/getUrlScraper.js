import { getUrlScraperDb } from "../../db/services/urlScraper/getUrlScraped.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUrlScraper(req, res) {
    try {

        const { jobId } = req.params;
        console.log("jobId", jobId);
        if (!jobId) {
            return res.status(400).json(new apiError(400, "Missing Required Fields"));
        }


        const dbData = await getUrlScraperDb(jobId);


        if (!dbData || dbData.length === 0) {
            return res.status(404).json(
                new apiError(404, "No data found for the given job ID")
            );
        }

        return res.status(200).json(
            new apiResponse(200, dbData, "Data retrieved successfully")
        );



    } catch (error) {

        console.error("Error in getUrlScraper:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error")
        );

    }
}