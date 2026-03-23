
import { OpenAIEmbeddings } from "@langchain/openai";
import { wrapWithRetry } from "../../../../../../utils/utils.js";
import { addDocuments } from "../../../../../pineconeStore.js";
import { textLarge3 } from "../../../../../../config/constants.js";
import envVariables from "../../../../../../config/envConfig.js";

export async function selfImprovement(ctx, _) {
    try {
        const longTermImprovements = ctx.HELIOS_Aud_agent_Response.longTermImprovements || [];
        const domain = ctx.HELIOS_Metadata.domain || "general";
        ctx?.socket?.emitLoadingStatus("Improving Future Responses");

        if (longTermImprovements.length === 0 || !domain) {
            console.log("No long term improvements or domain found, skipping self-improvement.", {
                longTermImprovements,
                domain
            });
            return null;
        }

        const embedder = new OpenAIEmbeddings({
            openAIApiKey: envVariables.OPENAI_API_KEY,
            model: textLarge3,
            dimensions: 1024
        });

        const documents = [
            {
                pageContent: longTermImprovements.join("\n"),
                metadata: { domain }
            }
        ]

        const namespace = "selfImprove";
        const indexName = "selfimprove";

        const pineconeAddDocumentWithRetry = wrapWithRetry(addDocuments, 3, 2000);
        await pineconeAddDocumentWithRetry({
            documents,
            embedder,
            indexName,
            chunkOverlap: 20,
            chunkSize: 150,
            namespace,
        })
        ctx.HELIOS_finalAnswer += `<selfImprovement>Stored Self Improvement on ${domain}</selfImprovement>`
        return {
            heliosWorkDone: "stored self improvement !"
        }

    } catch (error) {
        console.error("Error in selfImprovement:", error);
        throw new Error(`Error While Self Improvement: ${error.message}`);
    }
}