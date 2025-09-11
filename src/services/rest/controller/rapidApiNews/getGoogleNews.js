import axios from "axios";
import { RAPID_API_NEWS } from "../../../../../constants/RAPID_API_ENDPOINT.js";
import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export default async function getGoogleNews(req, res) {
  try {
    // Merge default 'lr' if not present
    const params = { lr: "en-US", ...req.query };
    // Ensure all values are primitives
    const primitiveParams = {};
    Object.keys(params).forEach((key) => {
      const value = params[key];
      if (typeof value === "object" && value !== null) {
        primitiveParams[key] = JSON.stringify(value);
      } else {
        primitiveParams[key] = value;
      }
    });
    const endpoint = RAPID_API_NEWS.GOOGLE_NEWS.LATEST;
    const query = new URLSearchParams(primitiveParams).toString();
    const url = query ? `${endpoint}?${query}` : endpoint;
    console.log("url: ", url);
    const response = await axios.get(url, {
      headers: {
        "X-RapidAPI-Key": envVariables.RAPID_API_KEY,
        "X-RapidAPI-Host": envVariables.RAPID_API_GOOGLE_HOST,
      },
    });

    // Check for error in the API response
    if (response.data && response.data.status === "error") {
      return res
        .status(400)
        .json(
          new apiError(400, response.data.message || "Google News API error")
        );
    }

    return res
      .status(200)
      .json(new apiResponse(200, response.data, "Successfully fetched"));
  } catch (error) {
    console.error("Google News API error:", error);
    return res
      .status(500)
      .json(
        new apiError(
          500,
          error?.response?.data?.message ||
            error.message ||
            "Internal Server Error"
        )
      );
  }
}
