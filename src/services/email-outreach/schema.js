// metadata generation
import { z } from "zod";

const eachExpandedQuery = z.object({
    query: z.string().describe("query with 2-5 words, and matches exactly with user's intent(10-20% varience in wording is allowed)"),
    source: z.array(z.enum(["web", "news"])).describe("understand user's intent and choose 1 of them or both. if intent is related to news content then pick news, if intent is related to general content then pick web, if intent matches both or not sure then pick both"),

})

export const articleFinderExpansionSchema = function (numOfExpansion = 1) {
    return z.object({
        expandedQuery: z.array(eachExpandedQuery).describe(`provide ${Math.floor(numOfExpansion)} expanded queries based on user's intent`),
    })
}

export const emailContentSchema = z.object({
    pitchDesk: z.string().describe("a short and personalized pitch desk to author of this article , based on pitch desk prompt user provided, keep the email pitch desk clean and crisp, in markdown"),
    title: z.string().describe("a short and catchy email subject line, max 10 words, based on pitch desk"),
}).describe("email pitch desk to author of the article, keep it short and personalized")


export const filesSchema = z.array(
    z.object({
        fileName: z.string().min(1, "fileName cannot be empty"),
        text: z.string().min(1, "text cannot be empty"),
        usage: z.string().optional()
    })
)

export const formatSchema = z.enum(["normal", "json"])
