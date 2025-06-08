import { tool } from "@langchain/core/tools";
import { alphafoldToolSchame } from "../../../../Schema.js";
import { getAlphafoldData } from "../../../alphafold.js";
import { alphaFoldOutputPrompt } from "../../chat/SYSTEM_PROMPT.js";

export function alphaFoldTool(socket) {
    return tool(
        async function ({ uniProtId }) {
            try {
                socket.emitLoadingStatus(`Querying AlphaFold for UniProt ID: ${uniProtId}`);

                const data = await getAlphafoldData(uniProtId);
                socket.emitLoadingStatus(`AlphaFold query completed for UniProt ID: ${uniProtId}`);

                return {
                    status: "Success",
                    data,
                    outputFormatter: `follow this format when presenting or outputting the data : ${alphaFoldOutputPrompt}`,
                    uniProtForOutput: uniProtId
                };
            } catch (error) {
                socket.emitLoadingStatus(`Error: ${error.message}`);
                return {
                    error: `Failed to query AlphaFold: ${error.message} : Uni prot : ${uniProtId}`,
                }
            }
        },
        {
            name: "alphafold_tool",
            description: `This tool is used to query the AlphaFold database for protein structure predictions.
        It can be used to retrieve predicted protein structures based on UniProt IDs or other identifiers.`,
            schema: alphafoldToolSchame
        }
    )
}