import { ChatOpenAI, OpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatPerplexity } from "@langchain/community/chat_models/perplexity";
import envVariables from "../../envConfig.js";
import { GPTo3_mini, GPT4_1, GPT4_1_NANO, GROK_4 } from "./llmModels.js";
import axios from "axios";
import { ChatXAI } from "@langchain/xai";

export function grokLLm(
    model = GROK_4,
) {
    const mainModel = new ChatXAI({
        apiKey: envVariables.XAI_API_KEY,
        temperature: 0.3, // still deterministic but allows topic growth
        maxRetries: 3,
        model: model,
    })
    const openaiFallback = openaiLLm(GPT4_1)
    const modelWithFallback = mainModel.withFallbacks([
        openaiFallback
    ])
    return modelWithFallback;
}


export function openaiLLm(
    model,
    reason = "medium",
    maxToken,
    maxRetries
) {
    const defaultConfig = {
        model: model || GPT4_1,
        maxRetries: maxRetries || 2,
        apiKey: envVariables.OPENAI_API_KEY,
        temperature: 0.3, // still deterministic but allows topic growth
        topP: 1,
        frequencyPenalty: 0.0, // don’t penalize repetition too much
        presencePenalty: 0.3, // actively encourages new content and topic exploration
    };

    // Set appropriate maxTokens based on model and use case
    if (maxToken) {
        defaultConfig.maxTokens = maxToken;
    } else if (model === GPT4_1) {
        // Use higher token limit for GPT-4.1 to enable longer responses
        defaultConfig.maxTokens = 25000; // Using half of 32K to leave room for prompt
    } else if (model === GPT4_1_NANO) {
        defaultConfig.maxTokens = 4000;
    }

    if (model == GPTo3_mini) {
        defaultConfig.reasoningEffort = reason;
    }
    return new ChatOpenAI(defaultConfig);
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
        maxRetries: maxRetries || 2,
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
        Authorization: `Bearer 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`,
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
