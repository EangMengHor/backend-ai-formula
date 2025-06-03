import axios from "axios";
import { RAPID_API_NEWS } from "../../../../../constants/RAPID_API_ENDPOINT.js";
import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

const DEFAULT_PARAMS = {
  [RAPID_API_NEWS.NY_TIMES_NEWS.CATEGORY]: { category: "Soccer" },
  [RAPID_API_NEWS.NY_TIMES_NEWS.REGION]: { region: "Europe" },
};

export default async function getNyTimesNews(req, res) {
  try {
    const { type, ...queryParams } = req.query;
    let endpoint;
    let specificDefaultParams = {};

    if (type === "region") {
      endpoint = RAPID_API_NEWS.NY_TIMES_NEWS.REGION;
      specificDefaultParams = DEFAULT_PARAMS[endpoint] || {};
    } else {
      // Default to category
      endpoint = RAPID_API_NEWS.NY_TIMES_NEWS.CATEGORY;
      specificDefaultParams = DEFAULT_PARAMS[endpoint] || {};
    }

    const params = { ...specificDefaultParams, ...queryParams };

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

    const query = new URLSearchParams(primitiveParams).toString();
    const url = query ? `${endpoint}?${query}` : endpoint;
    console.log("url: ", url);
    const response = await axios.get(url, {
      headers: {
        "X-RapidAPI-Key": envVariables.RAPID_API_KEY,
        "X-RapidAPI-Host": envVariables.RAPID_API_NY_TIMES_HOST,
      },
    });

    if (response.data && response.data.status === "error") {
      return res
        .status(400)
        .json(
          new apiError(400, response.data.message || "NY Times News API error")
        );
    }

    return res
      .status(200)
      .json(new apiResponse(200, response.data, "Successfully fetched"));
  } catch (error) {
    console.error("NY Times News API error:", error);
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
