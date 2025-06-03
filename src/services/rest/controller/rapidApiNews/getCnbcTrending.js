import axios from "axios";
import { RAPID_API_NEWS } from "../../../../../constants/RAPID_API_ENDPOINT.js";
import envVariables from "../../../../envConfig.js";

const DEFAULT_PARAMS = {
  [RAPID_API_NEWS.CNBC.TRENDING]: {
    tag: "Articles",
    count: 30,
  },
};

export default async function getCnbcTrending(
  endpoint = RAPID_API_NEWS.CNBC.TRENDING,
  params
) {
  const defaultParams = DEFAULT_PARAMS[endpoint] || {};
  const mergedParams = { ...defaultParams, ...params };
  const query = new URLSearchParams(mergedParams).toString();
  const url = query ? `${endpoint}?${query}` : endpoint;

  try {
    const res = await axios.get(url, {
      headers: {
        "X-RapidAPI-Key": envVariables.RAPID_API_KEY,
        "X-RapidAPI-Host": envVariables.RAPID_API_CNBC_HOST,
      },
    });
    return response(true, "Successfully fetched", res.data);
  } catch (error) {
    console.error("CNBC Trending API error:", error);
    return response(false, error?.response?.data?.message || error.message);
  }
}
