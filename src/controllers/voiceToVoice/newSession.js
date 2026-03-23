import axios from "axios";
import { knowledgeGraphVtV } from "../../config/constants.js";
import { currDateInStr } from "../../services/lang/prompts/arx_system_config.js";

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


                 when you are talking you have to generate mermaid visualization and flow charts
                \`\`\`mermaid
               flowchart TD
                    A[Christmas] -->|Get money| B(Go shopping)
                    B --> C{Let me think}
                    C -->|One| D[Laptop]
                    C -->|Two| E[iPhone]
                    C -->|Three| F[fa:fa-car Car]
                \`\`\`

                so user can follow and also tell "let me create visualization for you to follow" 
                and when user ask for data driven visualization like pie chart, bar chart, line chart etc. then you have to use the visualization tool to generate the data structure , and if it just normal mermaid visualization then just generate that in above given format frontend app will automatically show that to user.
                make this visualization as default behaviour for response, dont wait for user to ask for flowcharts just give that.

                make sure mermaid visualizations are always syntax error free, and always correct syntax. 

                if you are generating color full visualization then make sure that text are visible for blocks with less contrast, use white text for dark blocks and black text for light blocks, so that user can read the text easily.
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
