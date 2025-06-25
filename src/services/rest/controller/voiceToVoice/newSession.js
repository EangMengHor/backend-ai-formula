import envVariables from "../../../../envConfig.js";

export async function newSession(req, res) {
    try {
        const MODEL = 'gpt-4o-realtime-preview';

        const openaiRes = await fetch('https://api.openai.com/v1/realtime/sessions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${envVariables.OPENAI_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                "model": "gpt-4o-realtime-preview",
                "modalities": ["audio", "text"],
                "instructions": "You are a friendly assistant."
            })
        });

        if (!openaiRes.ok) {
            return res.status(openaiRes.status).send(await openaiRes.text());
        }

        const { id, client_secret, expires } = await openaiRes.json();
        res.json({ session_id: id, client_secret, expires });
    } catch (e) {
        console.error(e);
        res.status(500).send('failed to create session');
    }
}

