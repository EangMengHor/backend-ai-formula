import { getAutomationJobData } from "../../../db/services/agenticAutomation/getAutomationJobData.js";
import { apiError } from "../../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../../services/rest/response/apiResponse.response.js";

export async function getJobDataByJobId(req, res) {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res
        .status(400)
        .json(new apiError(400, "Bad Request", "Job ID is required."));
    }

    const jobData = await getAutomationJobData(jobId);

    console.log(jobData, "Job Data is here");

    if (!jobData || jobData.length === 0) {
      return res
        .status(404)
        .json(
          new apiError(
            404,
            "Not Found",
            "No job data found for the provided Job ID."
          )
        );
    }

    return res
      .status(200)
      .json(new apiResponse(200, jobData, "Job data retrieved successfully"));
  } catch (error) {
    console.error("Error in getJobDataByJobId:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
