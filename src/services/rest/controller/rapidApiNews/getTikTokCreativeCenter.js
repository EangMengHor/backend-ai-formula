import axios from "axios";
import { RAPID_API_NEWS } from "../../../../../constants/RAPID_API_ENDPOINT.js";
import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

const DEFAULT_PARAMS = {
  [RAPID_API_NEWS.TIKTOK_CREATIVE_CENTER.TRENDING_VIDEOS]: {
    page: 1,
    limit: 20,
    period: 30,
    order_by: "vv",
    country: "US",
  },
};

export default async function getTikTokCreativeCenter(req, res) {
  try {
    const endpoint = RAPID_API_NEWS.TIKTOK_CREATIVE_CENTER.TRENDING_VIDEOS;
    const defaultParams = DEFAULT_PARAMS[endpoint] || {};
    const params = { ...defaultParams, ...req.query };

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

    const response = await axios.get(url, {
      headers: {
        "X-RapidAPI-Key": envVariables.RAPID_API_KEY,
        "X-RapidAPI-Host": envVariables.RAPID_API_TIKTOK_CREATIVE_CENTER_HOST,
      },
    });

    if (response.data && response.data.status === "error") {
      return res
        .status(400)
        .json(
          new apiError(
            400,
            response.data.message || "TikTok Creative Center API error"
          )
        );
    }

    return res
      .status(200)
      .json(
        new apiResponse(
          200,
          response.data,
          "Successfully fetched TikTok trending videos"
        )
      );
  } catch (error) {
    console.error("TikTok Creative Center API error:", error);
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
