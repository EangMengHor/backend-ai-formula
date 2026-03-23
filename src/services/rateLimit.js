import envVariables from "../config/envConfig.js";

const rateLimit = {
    tavily: {
        request: envVariables.NODE_ENV === "production" ? 1000 : 100, // requests
        per: 60 * 1000
    },
    grok_4_fast: {
        request: 470,
        per: 60 * 1000
    }
}

export default rateLimit;