import axios from "axios";
import { knowledgeGraphVtV } from "../../../../constants.js";
import { currDateInStr } from "../../../lang/prompts/arx_system_config.js";

export async function newSession(req, res) {
    try {
        const apiKey = process.env.OPENAI_API_KEY;

        const payload = {
            model: "gpt-4o-realtime-preview-2025-06-03",
            voice: "verse",
            modalities: ["audio", "text"],
            instructions:
                `Your knowledge cutoff is 2023-10. you are helpsfull ARX agent and you have to speak in english by default only speak in english nothing else.
                here is context that : frameworks that we have, use the different tools to handle this knowledge , apply and embedd this knowledge to make the response hyper superior for problem statement for user. ${knowledgeGraphVtV}
                 you dont just have to use them , you have to apply them ,embed them and calculate them to give the best response, it must be ingisted into response rather then just telling user have to do that, rather telling how to do that, we need to use them directly, calculate,think and predict using the all frameworks, never tell user how to do that rather perform the action using the frameworks and tools that we have | that said current date is : ${currDateInStr()} so make sure you dont give any hellucinated data you have 4096 max tokens to use in response.

                 when you call visualization tool it will give you element to be shown on frontend like <dataChart> etc. so just show that in frontend and frontend will automatically show the visualization to user.
                `,
            input_audio_noise_reduction: {
                type: "near_field"
            },
            input_audio_transcription: {
                model: "gpt-4o-transcribe",
                language: "en",
                prompt: "expect word in english"
            },
            max_response_output_tokens: 4096,
            tool_choice: "auto"
        };

        console.log("🔁 Creating session with payload:", JSON.stringify(payload, null, 2));

        const response = await axios.post(
            "https://api.openai.com/v1/realtime/sessions",
            payload,
            {
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                }
            }
        );

        console.log("✅ Session created:", response.data);
        res.json(response.data);

    } catch (error) {
        console.error("❌ Token generation error:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to generate token" });
    }
}
