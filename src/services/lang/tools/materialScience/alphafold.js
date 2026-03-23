import { tool } from "@langchain/core/tools";
import { alphafoldToolSchame } from "../../../../config/Schema.js";
import { getAlphafoldData } from "../../../alphafold.js";
import { alphaFoldOutputPrompt } from "../../chat/SYSTEM_PROMPT.js";
import { alphafoldUniProtToolSchemaDefination } from "../toolSchemaDefination.js";

export function alphaFoldTool(userContextObject) {


    if (!userContextObject || !userContextObject.wrapUserContext) {
        throw new Error("AlphaFold tool is not available in the user context.");
    }

    const wrappedAlphaFoldTool = userContextObject.wrapUserContext(
        async function (ctx, props) {
            const socket = ctx.socket;
            const uniProtId = props.uniProtId
            if (!uniProtId) {
                throw new Error("UniProt ID is required to query AlphaFold.");
            }
            try {
                socket.emitLoadingStatus(`Querying AlphaFold for UniProt ID: ${uniProtId}`);

                const data = await getAlphafoldData(uniProtId);
                socket.emitLoadingStatus(`AlphaFold query completed for UniProt ID: ${uniProtId}`);

                return {
                    status: "Success",
                    data: JSON.stringify(data, null, 2),
                    outputFormatter: `follow this format when presenting or outputting the data : ${alphaFoldOutputPrompt}`,
                    uniProtForOutput: uniProtId
                };
            } catch (error) {
                socket.emitLoadingStatus(`Error: ${error.message}`);
                return {
                    error: `Failed to query AlphaFold: ${error.message} : Uni prot : ${uniProtId}`,
                }
            }
        }
    )



    return tool(
        wrappedAlphaFoldTool,
        alphafoldUniProtToolSchemaDefination
    )
}