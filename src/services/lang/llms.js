import { ChatOpenAI, OpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatPerplexity } from "@langchain/community/chat_models/perplexity";
import envVariables from "../../envConfig.js";
import { GPTo3_mini, GPT4_1, GPT4_1_NANO, GROK_4 } from "./llmModels.js";
import axios from "axios";
import { ChatXAI } from "@langchain/xai";

export function grokLLm(
    model = GROK_4,
    maxToken = null
) {
    const mainModel = new ChatXAI({
        apiKey: envVariables.XAI_API_KEY,
        temperature: 0.3, // still deterministic but allows topic growth
        maxRetries: 3,
        model: model,
        maxTokens: maxToken ? maxToken : 50000,
    })
    return mainModel;
}

export function openaiLLm(model, reason = "medium", maxToken, maxRetries = 10) {
    const maxOut =
        maxToken ?? (model === "gpt-4.1" ? 25000 : model === "gpt-4.1-nano" ? 4000 : 8000);

    const cfg = {
        model: model || "gpt-4.1",
        temperature: 0.3,
        topP: 1,
        frequencyPenalty: 0.0,
        presencePenalty: 0.3,
        maxTokens: maxOut,                 // ✅ Chat Completions knob
        // DO NOT set maxCompletionTokens or modelKwargs.max_completion_tokens here
        maxRetries: maxRetries || 5,
        apiKey: envVariables.OPENAI_API_KEY,
    };

    if (model === "gpt-4.1-mini" || model === "o4-mini") {
        // Only if your LangChain version maps this properly for Chat Completions
        cfg.reasoning = { effort: reason };
    }

    return new ChatOpenAI(cfg);
}


export function anthropicLLm(model, maxToken, timeout, maxRetries) {
    return new ChatAnthropic({
        model: model || "claude-sonnet",
        temperature: 0,
        topP: 0.1, // More deterministic output
        maxTokens: maxToken,
        timeout: timeout,
        maxRetries: maxRetries || 2,
        apiKey: envVariables.ANTHROPIC_API_KEY,
    });
}

export function perplexityLLm(
    model,
    maxToken = undefined,
    timeout = undefined,
    maxRetries
) {
    return new ChatPerplexity({
        model: model || "sonar",
        temperature: 0,
        topP: 0.1, // More deterministic output
        maxTokens: maxToken,
        timeout: timeout,
        maxRetries: maxRetries || 5,
        apiKey: envVariables.PERPLEXITY_API_KEY,
    });
}

export function openRouterLLm(
    model,
    maxToken = undefined,
    timeout = undefined,
    maxRetries
) {
    return new ChatOpenAI({
        model: model || "google/gemini-2.0-flash-001",
        temperature: 0,
        topP: 0.1, // More deterministic output
        frequencyPenalty: 0.2, // Reduce repetition
        presencePenalty: 0.1, // Improve diversity
        maxTokens: maxToken,
        timeout: timeout,
        maxRetries: maxRetries || 2,
        streaming: true,
        openAIApiKey: envVariables.OPENROUTER_API_KEY,
        openaiApiBase: "https://openrouter.ai/api/v1/chat/completions", // Correct parameter and URL without trailing slash
    });
}


/**
 * Calls Perplexity AI chat/completions API with customizable options.
 *
 * @param {Object} options
 * @param {string} options.apiKey - Your Perplexity API key (starts with pplx-)
 * @param {string} options.userPrompt - The actual user query string
 * @param {string} [options.model='sonar-pro'] - Model to use (e.g., sonar-pro)
 * @param {number} [options.maxRetries=3] - Max retry attempts
 * @param {number} [options.timeout=15000] - Timeout in ms
 * @param {string} [options.searchContextSize='high'] - Search context size: 'low' | 'medium' | 'high'
 * @param {boolean} [options.returnImages=true] - Whether to return images
 *
 * @returns {Promise<Object>} - API response data
 */
export async function perplexityWithHighMultiMediaContent({
    userPrompt,
    model = "sonar-pro",
    maxRetries = 3,
    timeout = 15000,
    searchContextSize = "high",
    returnImages = false,
}) {
    const url = "https://api.perplexity.ai/chat/completions";

    const headers = {
        Authorization: `Bearer ${envVariables.PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
    };

    const body = {
        model,
        messages: [
            {
                role: "system",
                content: "Be precise and concise.",
            },
            {
                role: "user",
                content: userPrompt,
            },
        ],
        return_images: returnImages,
        web_search_options: {
            search_context_size: searchContextSize,
        },
    };

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios.post(url, body, {
                headers,
                timeout,
            });
            return response.data;
        } catch (error) {
            if (attempt === maxRetries) {
                console.error(
                    "Max retries reached. Error:",
                    error.response?.data || error.message
                );
                throw error;
            }
            console.warn(
                `Retrying (${attempt}/${maxRetries}) due to:`,
                error.message
            );
        }
    }
}
