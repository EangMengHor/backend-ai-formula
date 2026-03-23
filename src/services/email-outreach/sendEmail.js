import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { emailContentSchema } from "./schema.js";
import envVariables from "../../config/envConfig.js";
import sendCoreEmail from "../emails/sendCoreEmail.js";


const MAX_ARTICLE_CONTENT_LENGTH = 4000; // Adjust based on token limits and other message lengths



export async function sentEmail({
    isPodcast = false,
    dbId,
    authorDbId,
    articleContent,
    authorEmail,
    authorName,
    pitchDeskPrompt,
    senderName = "James Scott"
}) {
    try {
        console.log("sentEmail called with:", {
            isPodcast,
            dbId,
            authorDbId,
            articleContent,
            authorEmail,
            authorName,
            pitchDeskPrompt,
            senderName
        })
        const llm = new ChatOpenAI({
            model: "gpt-4.1-2025-04-14",
            apiKey: envVariables.OPENAI_API_KEY
        })

        const llmWithStructuredResponse = llm.withStructuredOutput(emailContentSchema, {
            strict: true
        });

        const emailContent = await llmWithStructuredResponse.invoke([
            new SystemMessage(`
You are a professional AI assistant that writes highly personalized, human-sounding pitch deck outreach emails. 
Your role:
- Read the given article content carefully.
- Write an email on behalf of the user that feels authentic, natural, and human-written.
- The email must compliment the author and their article in a way that shows the user has read and appreciated it.
- Maintain a warm, respectful, and professional tone that avoids generic or AI-sounding phrases.
- Keep sentences varied and conversational (avoid repetitive sentence structures).
- Always generate both:
   1. A compelling subject line (title).
   2. A clean, concise pitch deck email body.
`),

            new HumanMessage(`
Here is the article content (truncated if too long): 
${articleContent.slice(0, MAX_ARTICLE_CONTENT_LENGTH)}

Author name: ${authorName}  
My name (sender): ${senderName}
`),

            new HumanMessage(`
Here is my pitch deck intent: 
${pitchDeskPrompt}

Now generate:
1. A personalized subject line (title).  
2. A complete pitch deck email body that achieves my intent while sounding genuinely human and contextualized to the author’s article.
`)
        ]);


        console.log("Generated Email Content:", emailContent);

        // send email

        const messageId = await sendCoreEmail({
            senderName: senderName,
            recipientEmail: authorEmail,
            subject: emailContent.title,
            emailContent: emailContent.pitchDesk,
            id: isPodcast ? dbId : authorDbId,
            isPodcast: isPodcast
        })

        if (!messageId) {
            throw new Error("Failed to send email, no message ID returned");
        }

        return {
            messageId: messageId?.messageId,
            articleSummary: emailContent.pitchDesk
        }

    } catch (error) {
        console.error("Error in sentEmail:", error);
        throw error;

    }
}

