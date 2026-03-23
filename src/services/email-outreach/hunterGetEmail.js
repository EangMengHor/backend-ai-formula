import axios from "axios";
import Bottleneck from "bottleneck";
import envVariables from "../../config/envConfig.js";

// Hunter limits: 15/sec, 500/min
const limiter = new Bottleneck({
    minTime: 120,               // ~12-13/sec, safer margin
    reservoir: 400,            // slightly under 500/min to avoid hard cutoff
    reservoirRefreshAmount: 400,
    reservoirRefreshInterval: 60 * 1500,
});

async function hunterGetEmail({ domain, firstName, lastName }) {
    console.log("hunterGetEmail called with:", { domain, firstName, lastName });
    if (!domain || !firstName || !lastName) {
        throw new Error("domain, firstName, and lastName are required");
    }

    return limiter.schedule(async () => {
        try {
            const resp = await axios.get("https://api.hunter.io/v2/email-finder", {
                params: {
                    domain,
                    first_name: firstName,
                    last_name: lastName,
                    api_key: envVariables.HUNTER_API_KEY,
                },
                timeout: 30000,
            });

            const { email, score, first_name, last_name, domain: respDomain } = resp.data?.data || {};
            console.log("hunterGetEmail response data:", resp.data);
            return {
                email: email || null,
                confidenceScore: score || null,
                firstName: first_name || null,
                lastName: last_name || null,
                domain: respDomain || domain,
                raw: resp.data?.data,
            };
        } catch (error) {
            console.error("hunterGetEmail error:", error.response?.data || error.message);
            throw error;
        }
    });
}

//iify
// (
//     async () => {
//         // Test call
//         try {
//             const result = await hunterGetEmail({
//                 domain: "wired.com",
//                 firstName: "Will",
//                 lastName: "Knight"
//             });
//             console.log("Test hunterGetEmail result:", JSON.stringify(result, null, 2));
//         } catch (err) {
//             console.error("Test hunterGetEmail error:", err.message);
//         }
//     }
// )();
export default hunterGetEmail;