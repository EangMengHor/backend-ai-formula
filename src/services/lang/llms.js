import { ChatOpenAI, OpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatPerplexity } from "@langchain/community/chat_models/perplexity";
import envVariables from "../../envConfig.js";

export function openaiLLm(model, maxToken, timeout, maxRetries) {
    return new ChatOpenAI({
        model: model || "gpt-3.5-turbo-instruct",
        maxTokens: maxToken,
        timeout: timeout,
        maxRetries: maxRetries || 2,
        apiKey: envVariables.OPENAI_API_KEY,
    });
}

export function anthropicLLm(model, maxToken, timeout, maxRetries) {
    return new ChatAnthropic({
        model: model || "claude-sonnet",
        temperature: 0,
        maxTokens: maxToken,
        timeout: timeout,
        maxRetries: maxRetries || 2,
        apiKey: envVariables.ANTHROPIC_API_KEY,
    });
}

export function perplexityLLm(model, maxToken = undefined, timeout = undefined, maxRetries) {
    return new ChatPerplexity({
        model: model || "sonar",
        temperature: 0,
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
    maxTokens: maxToken,
    timeout: timeout,
    maxRetries: maxRetries || 2,
    streaming: true,
    openAIApiKey: envVariables.OPENROUTER_API_KEY,
    openaiApiBase: "https://openrouter.ai/api/v1/chat/completions", // Correct parameter and URL without trailing slash
  });
}
