import { ChatOpenAI, OpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatPerplexity } from "@langchain/community/chat_models/perplexity";
import envVariables from "../../envConfig.js";
import { GPTo3_mini, GPT4_1, GPT4_1_NANO } from "./llmModels.js";

export function openaiLLm(
    model,
    reason = "medium",
    maxToken,
    timeout = 1200000,
    maxRetries
) {
    const defaultConfig = {
        model: model || GPT4_1,
        timeout: timeout,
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
        apiKey: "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",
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
