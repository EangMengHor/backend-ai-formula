import axios from "axios";
import { financialQueryExpanderAgent } from "./queryExpanderAgent.js";
import envVariables from "../../../config/envConfig.js";

export async function financialModelTool(prompt) {
    try {

        const layerOneExpander = financialQueryExpanderAgent(
            prompt,
            1
        );
        const layerTwoExpander = financialQueryExpanderAgent(
            prompt,
            2
        );

        const [layerOneResponse, layerTwoResponse] = await Promise.all([
            layerOneExpander,
            layerTwoExpander
        ]);

        // Helper to safely invoke a layer and catch errors per-request
        const safeInvokeLayer = async (layer, item) => {
            if (item.toLowerCase().includes("prompt not applicable")) {
                return "done";
            }
            try {
                return await invokeLayer(layer, item);
            } catch (err) {
                // Log error and skip this result
                console.error(`Error invoking layer ${layer} for item:`, item, err);
                return null;
            }
        };

        const layerOneData = await Promise.all(
            layerOneResponse.map(item => safeInvokeLayer(1, item))
        );
        const layerTwoData = await Promise.all(
            layerTwoResponse.map(item => safeInvokeLayer(2, item))
        );

        const finalResults = [
            ...(layerOneData || []),
            ...(layerTwoData || [])
        ].filter(result => result && result !== "done");

        const finalData = finalResults.map(result => result.data);

        return finalData.map(item => {
            if (item?.content) {
                return item.content;
            }
        }).filter(Boolean)
    } catch (error) {
        console.error("Error in financialModelTool:", error);
        throw new Error("An error occurred while creating the financial model.");
    }
}

const invokeLayer = async (layer, prompt) => {
    try {
        const response = await axios.post(
            `${envVariables.N8N_SERVER_URL}/${layer == 1 ? "arx-finance" : "arx-finance-2"}`,
            { prompt: prompt },
            { timeout: 120000 } // 2 minutes in milliseconds
        );
        return response;
    } catch (error) {
        console.error(`Error in layer ${layer} expansion:`, error);
        throw new Error(`An error occurred while expanding the financial query for layer ${layer}.`);
    }
}