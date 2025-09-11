import axios from "axios";
import { RAPID_API_NEWS } from "../../../../../constants/RAPID_API_ENDPOINT.js";
import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export default async function getFacebookRealtimeEngagement(req, res) {
  try {
    const {
      type = "engagement",
      profile_id,
      page_id,
      query,
      date_posted,
    } = req.query;
    let endpoint;
    if (type === "trends") {
      if (!query) {
        return res
          .status(400)
          .json(new apiError(400, "query is required for trends"));
      }
      endpoint = `${RAPID_API_NEWS.FACEBOOK_REALTIMEAPI.TRENDS}?query=${encodeURIComponent(query)}`;
      if (date_posted) {
        endpoint += `&date_posted=${encodeURIComponent(date_posted)}`;
      }
      console.log("[FacebookRealtimeAPI][Trends] Final URL:", endpoint);
    } else if (type === "audience_insights") {
      if (!page_id) {
        return res
          .status(400)
          .json(new apiError(400, "page_id is required for audience insights"));
      }
      endpoint = RAPID_API_NEWS.FACEBOOK_REALTIMEAPI.AUDIENCE_INSIGHTS.replace(
        "{page_id}",
        page_id
      );
      console.log(
        "[FacebookRealtimeAPI][Audience Insights] Final URL:",
        endpoint
      );
    } else if (type === "page_details") {
      if (!page_id) {
        return res
          .status(400)
          .json(new apiError(400, "page_id is required for page details"));
      }
      endpoint = `https://facebook-realtimeapi.p.rapidapi.com/facebook/pages/${encodeURIComponent(page_id)}/details`;
      console.log("[FacebookRealtimeAPI][Page Details] Final URL:", endpoint);
    } else {
      // Default to engagement (profile likes)
      if (!profile_id) {
        return res
          .status(400)
          .json(new apiError(400, "profile_id is required for engagement"));
      }
      endpoint = RAPID_API_NEWS.FACEBOOK_REALTIMEAPI.PROFILE_LIKES.replace(
        "{profile_id}",
        profile_id
      );
      console.log("[FacebookRealtimeAPI][Engagement] Final URL:", endpoint);
    }

    const response = await axios.get(endpoint, {
      headers: {
        "x-rapidapi-key": envVariables.RAPID_API_KEY,
        "x-rapidapi-host": envVariables.RAPID_API_FACEBOOK_REALTIMEAPI_HOST,
      },
    });

    return res
      .status(200)
      .json(new apiResponse(200, response.data, "Successfully fetched"));
  } catch (error) {
    return res
      .status(500)
      .json(new apiError(500, error.message || "Internal Server Error"));
  }
}
