import axios from "axios";
import { RAPID_API_NEWS } from "../../../../../constants/RAPID_API_ENDPOINT.js";
import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

const ENDPOINTS = {
  posts: RAPID_API_NEWS.INSTAGRAM_SCRAPPER.POSTS,
  reels: RAPID_API_NEWS.INSTAGRAM_SCRAPPER.REELS,
  stories: RAPID_API_NEWS.INSTAGRAM_SCRAPPER.STORIES,
};

export default async function getInstagramScrapper(req, res) {
  try {
    const { type = "posts", username_or_url } = req.query;

    if (!username_or_url) {
      return res
        .status(400)
        .json(new apiError(400, "username_or_url is required"));
    }

    const endpoint = ENDPOINTS[type] || ENDPOINTS.posts;

    // Send data as a string, exactly like the example
    const data = `username_or_url=${username_or_url}`;

    const response = await axios.post(endpoint, data, {
      headers: {
        "X-RapidAPI-Key": envVariables.RAPID_API_KEY,
        "X-RapidAPI-Host": envVariables.RAPID_API_INSTAGRAM_SCRAPPER_HOST,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (response.data && response.data.status === "error") {
      return res
        .status(400)
        .json(
          new apiError(
            400,
            response.data.message || "Instagram Scrapper API error"
          )
        );
    }

    return res
      .status(200)
      .json(new apiResponse(200, response.data, "Successfully fetched"));
  } catch (error) {
    console.error("Instagram Scrapper API error:", error);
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
