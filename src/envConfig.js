import dotenv from 'dotenv'
dotenv.config()

const requiredEnvVariables = [
    "OPENAI_API_KEY",
    "PINECONE_API_KEY",
    "PINECONE_ENVIRONMENT",
    "LANGSMITH_TRACING",
    "LANGSMITH_ENDPOINT",
    "LANGSMITH_API_KEY",
    "LANGSMITH_PROJECT",
    "PERPLEXITY_API_KEY",
    "ANTHROPIC_API_KEY",
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "CHATHISTORY_CONTEXT",
    "OPENROUTER_API_KEY",
    "KNOWLEDGEBASE_SUPABASE_URL",
    "KNOWLEDGEBASE_SUPABASE_ANON_KEY",
    "NEO4J_URI",
    "NEO4J_USERNAME",
    "NEO4J_PASSWORD",
    "REDIS_CONNECTION_STRING"
];

requiredEnvVariables.forEach((key) => {
    if (!process.env[key]) {
        console.error(`Environment variable ${key} is missing.`);
        process.exit(1);
    }
});

const envVariables = {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    LANGSMITH_API_KEY: process.env.LANGSMITH_API_KEY,
    LANGSMITH_PROJECT: process.env.LANGSMITH_PROJECT,
    PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    SUPABASE_URL: process.env.SUPABASE_URL,
    CHATHISTORY_CONTEXT: process.env.CHATHISTORY_CONTEXT || 30000,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    KNWOWLEDGEBASE_SUPABASE_URL: process.env.KNOWLEDGEBASE_SUPABASE_URL,
    KNOWLEDGEBASE_SUPABASE_ANON_KEY: process.env.KNOWLEDGEBASE_SUPABASE_ANON_KEY,
    NEO4J_URI: process.env.NEO4J_URI,
    NEO4J_USERNAME: process.env.NEO4J_USERNAME,
    NEO4J_PASSWORD: process.env.NEO4J_PASSWORD,
    REDIS_CONNECTION_STRING: process.env.REDIS_CONNECTION_STRING,
};

export default envVariables;