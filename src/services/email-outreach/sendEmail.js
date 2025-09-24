import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { emailContentSchema } from "./schema.js";
import envVariables from "../../envConfig.js";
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

(
    async function () {
        try {

            const data = await sentEmail({
                articleId: "article123",
                articleContent: `
An illustration of a tokamak nuclear fusion reactor chamber  Credit: Shutterstock
Nuclear fusion reactors, if and when they become practical, will need a steady supply of fuel. The source of that fuel is the uncommon lithium isotope lithium-6. And the established process to obtain Li-6 was banned in the US in 1963 because of the harmful mercury waste it generates.

Now researchers have invented a simple electrochemical route to selectively grab Li-6 from aqueous solutions of lithium salt (Chem 2025, DOI: 10.1016/j.chempr.2025.102486). The new mercury-free method works as well as the one based on the poisonous metal and could clear the path for industrial-scale production of fusion fuel, its developers say.

Lithium exists in natural sources mainly as the isotope Li-7. Just 7.5% occurs as Li-6, which is critical for nuclear fusion. Bombarding Li-6 with neutrons generates the hydrogen isotope tritium, the most common fuel for fusion.

Powering nuclear fusion reactors of the future will require hundreds of metric tons of Li-6. But separating Li-6 from Li-7 in natural sources is “really difficult because the two isotopes are so similar in properties,” says Sarbajit Banerjee, a chemist at Texas A&M University. The separation method used historically relies on the solubility of Li-6 in liquid mercury.


Four types of interstitial sites in ζ-vanadium oxide crystals (smaller red spheres) trap lithium-6 ions (larger green spheres).  Credit: Andrew Ezazi, Texas A&M University
Banerjee and colleagues’ new process separates the isotopes based on the principle behind lithium-ion batteries, namely intercalation: the insertion and release of lithium ions from a layered cathode material. The cathode material they use is a polymorph of vanadium oxide called ζ-V2O5 (or zeta-V2O5), which has an atomic structure composed of long 1D tunnels that are a few atoms wide.

The researchers coupled the cathode with a carbon anode in an electrochemical cell. When they pumped an aqueous lithium solution through the cell while applying a voltage, lithium ions entered the tunnels of ζ-V2O5. But only Li-6 ions were trapped; they got stuck at four types of interstitial sites in the ζ-V2O5 crystal.

The researchers admit they don’t fully understand why the material selectively traps Li-6, and they want to explore the effect with modeling and experiments. But Andrew Ezazi, a postdoctoral researcher in Banerjee’s group, says their theory is that it has to do with the two isotopes’ different bonding ability and travel speeds through the tunnels. The lighter lithium-6 rushes in, makes a strong bond with the ζ-V2O5, and becomes trapped, while the Li-7 slowly migrates through the material.

Reversing the voltage releases the Li-6 back into the solution, boosting the concentration of the rarer isotope. One electrochemical cycle enriches the solution by 5.7%, Ezazi says. “The amount of enriched lithium-6 you need for fusion is 30–90%, depending on reactor design and fuel needs. We can achieve that in 25–40 cycles.”

This work “presents a stunning new idea that will be quite transformative,” says Partha P. Mukherjee, a mechanical engineer at Purdue University. He is also impressed by the synchrotron-based X-ray scattering and spectroscopy studies that the researchers undertook to understand the insertion and trapping of lithium ions in the ζ-V2O5. “Despite its apparent technological relevance, this work shows the importance of deep fundamental chemistry,” he says.

Amy Prieto, a chemist at Colorado State University, calls the work “incredibly creative and elegant. This could enable a lower-cost, scalable method to achieve efficient [Li-6] separation without the use of mercury.” Electrochemical processes are known to be scalable, so provided that ζ-V2O5 can be made on a large scale, this approach would be very practical for separating Li-6, she says.

Send the reporter feedback`,
                authorEmail: "nikunjsheth402@gmail.com",
                authorName: "Will Knight",
                pitchDeskPrompt: "i want to pitch for our new institute called  'caden' on nuclear research",
            })

        } catch (error) {



        }
    }
)()