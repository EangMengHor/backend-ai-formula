import envVariables from "../../../../envConfig.js";

export async function newSession(req, res) {
    try {
        const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${envVariables.OPENAI_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'gpt-4o-realtime-preview-2024-12-17',
                voice: 'alloy',
                modalities: ['audio', 'text'],
                instructions: "You are a helpful AI assistant. Respond naturally and conversationally. Keep responses concise and engaging. Speak and respond in the language of the user.",
                tool_choice: 'auto',
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('OpenAI API Error:', errorText);
            return res.status(response.status).json({
                error: 'Failed to create session',
                details: errorText
            });
        }

        const data = await response.json();
        
        // Return the complete session data
        res.json(data);
    } catch (error) {
        console.error('Session creation error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
}
