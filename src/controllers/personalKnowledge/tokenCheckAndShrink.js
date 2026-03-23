import { encoding_for_model } from "tiktoken";

const TOKEN_LIMIT = 1000;
const MODEL = "gpt-4"; // or your preferred model

function countTokens(text) {
    // Always convert input to string to avoid tiktoken errors
    const safeText = (typeof text === "string") ? text : (text == null ? "" : String(text));
    const enc = encoding_for_model(MODEL);
    const tokens = enc.encode(safeText);
    enc.free();
    return tokens.length;
}

function shrinkTextToTokenLimit(text, limit = TOKEN_LIMIT) {
    // Split by paragraphs for better context preservation
    const paragraphs = (typeof text === "string" ? text : String(text)).split(/\n{2,}/g);
    let result = [];
    let tokenCount = 0;

    // Even-odd discard: keep even-indexed paragraphs first, then odd if needed
    for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < paragraphs.length; i++) {
            if (i % 2 === pass) {
                const para = paragraphs[i];
                const paraTokens = countTokens(para);
                if (tokenCount + paraTokens > limit) continue;
                result.push(para);
                tokenCount += paraTokens;
            }
        }
        if (tokenCount >= limit) break;
    }

    // If still over, truncate
    let finalText = result.join("\n\n");
    while (countTokens(finalText) > limit && result.length > 0) {
        result.pop();
        finalText = result.join("\n\n");
    }

    // If nothing fits, try to fit as much as possible from the start
    if ((!finalText || !finalText.trim()) && paragraphs.length > 0) {
        let fallback = [];
        let fallbackTokens = 0;
        for (const para of paragraphs) {
            const paraTokens = countTokens(para);
            if (fallbackTokens + paraTokens > limit) break;
            fallback.push(para);
            fallbackTokens += paraTokens;
        }
        finalText = fallback.join("\n\n");
    }

    // If still nothing fits, take the first N tokens from the text
    if ((!finalText || !finalText.trim()) && text) {
        const enc = encoding_for_model(MODEL);
        const tokens = enc.encode(text);
        const sliced = tokens.slice(0, limit);
        finalText = enc.decode(sliced);
        enc.free();
    }

    return finalText;
}

export async function tokenCheckAndShrink(req, res) {
    try {
        const { text } = req.body;
        if (typeof text !== "string" || !text.trim()) {
            return res.status(400).json({ error: "Text is required and must be a non-empty string" });
        }

        const tokenCount = countTokens(text);
        if (tokenCount <= TOKEN_LIMIT) {
            return res.status(200).json({ text, tokenCount });
        }

        const shrunkText = shrinkTextToTokenLimit(text, TOKEN_LIMIT);
        return res.status(200).json({
            text: shrunkText,
            originalTokenCount: tokenCount,
            shrunkTokenCount: countTokens(shrunkText),
        });
    } catch (error) {
        console.error("Error in tokenCheckAndShrink:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
}

