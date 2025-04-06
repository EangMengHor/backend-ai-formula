// chat schema

import { array, z } from "zod";

export const chatSchema = z.object({
    prompt: z.string().min(1, "Prompt is required").max(5000, "Prompt is too long"),
    sessionId:z.string("Invalid session ID"),
})


// CHAT ROUTER
export const chatRouter = z.object({
    next:z.enum(["thinkMore","executeTask", "finalExecution"]).describe(
        "there are 3 verticals from for this workflow choose one of them based on the current phase of the process ,context and workflow that we need to follow to archive the end goal"
    ),
    reason:z.string().describe("this is the reason of why you are choosing this next workflow, this is important to understand the context and workflow that we need to follow to archive the end goal"),
})

export const userQuerRouter = z.object({
    next:z.enum(["oneShot","inDepthAnalysisResearch"]).describe(
        "this are 2 verticals that you have responsibility to route the workflow, there are 2 verticals 1. oneShot 2. inDepthAnalysisResearch, meansing : 1. oneShot: this means next workflow that will execute will directly give response to user without any thinking ,research or analysis process. 2. inDepthAnalysisResearch: this means next workflow that will execute will do in depth analysis and research on the given query and then give response to user. you have to identify 1 of them. use oneShot if you think the query is simple and can be answered directly with given input variables like small followup based on previous chat context and analysis and if you identify that the given query require in depth analysis and research then use inDepthAnalysisResearch. this is your responsibility to identify the next workflow based on the given query and context. you have to identify 1 of them. with exact wording and cases."
    )
})

const a  = z.array(z.object({
    name:z.string().describe("name of the agent"),
    persona:z.string().describe("persona of the agent"),
    goal:z.string().describe("goal of the agent"),
})).describe("generate array of object with this data structure the main goal is to create team of agent for the goal that you are provided!")

export const test1= z.object({
    agents:a
})
// vector database tool schema

export const vectorDatabaseToolItem = z.object({
    name:z.string().describe("name of the search query, this will be used for similarity search in vector base so provide stand alone term to be searched , it can be formula or framework or it's other details"),
    description:z.string().describe("description of why we are searching this and what we will do with this and how it will be applied in small words and 2-3 small lines"),
    numOfDocument:z.number().describe("number of documents to be fetched from vector base(range must be 5-50)"),
})

export const vectorDatabaseToolSchema = z.array(vectorDatabaseToolItem).describe("provide the list of items to be searched in vector base, this will be used for similarity search in vector base so provide stand alone term to be searched , it can be formula or framework or it's other details to archive the goal")

export const internetSearch = z.object({
    searchQuery:z.string().describe("provide in depth search query for internet search "),
})

export const deepResearchOnInternet = z.object({
    searchQuery:z.string().describe("provide in depth search query for internet search "),
})

export const fileDataSchema = z.object({
    searchQuery:z.string().describe("provide query of what to search inside file for user "),
})