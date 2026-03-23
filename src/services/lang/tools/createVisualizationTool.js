import { tool } from "@langchain/core/tools";
import { createVisualizationToolSchemaDefination } from "./toolSchemaDefination.js";
import { anthropicLLm } from "../llms.js";
import { CLAUDE_3_5_haiku, CLAUDE_sonnat } from "../llmModels.js";
import { visualizationToolSystemPrompt } from "../chat/SYSTEM_PROMPT.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { dataChart } from "../../../config/Schema.js";
import { storeGraph } from "../../../db/services/visualizationTool/storeGraph.js";
export function isValidHex(color) {
    return /^#(?:[0-9a-fA-F]{3}){1,2}$/.test(color);
}
function generateContrastingColor(baseColor, index) {
    // Simple hue shift logic: rotate hue by fixed degrees
    const shiftHue = (hex, shift) => {
        let r = parseInt(hex.slice(1, 3), 16);
        let g = parseInt(hex.slice(3, 5), 16);
        let b = parseInt(hex.slice(5, 7), 16);

        // Shift each color channel to generate visual contrast
        r = (r + shift * 45) % 256;
        g = (g + shift * 75) % 256;
        b = (b + shift * 105) % 256;

        return (
            "#" +
            r.toString(16).padStart(2, "0") +
            g.toString(16).padStart(2, "0") +
            b.toString(16).padStart(2, "0")
        );
    };

    return shiftHue(baseColor, index + 1);
}

export function validateChartData(data, config) {
    if (!Array.isArray(data) || data.length === 0) {
        return "Data must be a non-empty array.";
    }

    const keys = Object.keys(data[0]);
    const xAxisKeys = keys.filter(key => typeof data[0][key] === "string");
    const numericKeys = keys.filter(key => typeof data[0][key] === "number");

    if (xAxisKeys.length !== 1) {
        return `Each object must have exactly one string key for x-axis. Found ${xAxisKeys.length}.`;
    }

    for (let i = 0; i < data.length; i++) {
        const entry = data[i];
        const allKeys = Object.keys(entry);
        const currentXAxisKeys = allKeys.filter(k => typeof entry[k] === "string");
        const currentNumericKeys = allKeys.filter(k => typeof entry[k] === "number");

        if (currentXAxisKeys.length !== 1 || currentXAxisKeys[0] !== xAxisKeys[0]) {
            return `All entries must have the same x-axis key "${xAxisKeys[0]}". Entry ${i + 1} does not.`;
        }

        for (const key of currentNumericKeys) {
            if (typeof entry[key] !== "number" || isNaN(entry[key])) {
                return `Non-numeric value found for key "${key}" in entry ${i + 1}.`;
            }
        }
    }
    // Extend color array if needed
    if (Array.isArray(config) && config.length < numericKeys.length) {
        const baseColors = [...config];
        for (let i = config.length; i < numericKeys.length; i++) {
            const baseColor = baseColors[i % baseColors.length];
            config.push(generateContrastingColor(baseColor, i));
        }
    }

    // Now validate length
    if (!Array.isArray(config) || config.length < numericKeys.length) {
        return `Chart config must be an array with at least ${numericKeys.length} hex colors. Got ${config.length}.`;
    }

    // Validate hex colors
    for (const color of config) {
        if (!isValidHex(color)) {
            return `Invalid hex color found in chart config: "${color}".`;
        }
    }


    return null; // Valid
}


// Single visual module (no longer separated)
async function visualModule(ctx, prompt, chartType) {
    const llm = anthropicLLm(CLAUDE_sonnat);
    const llmWithStructuredResponse = llm.withStructuredOutput(dataChart);

    let maxRetries = 2;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const messages = [
            new SystemMessage(visualizationToolSystemPrompt(chartType) + `chat memory :  ${ctx.processedChatHistory} `),
            new HumanMessage(`${prompt} < I want this visual create very clean and rich and indepth data . I am giving some data if available so you can use that: ${ctx.cotSearchData}`),
        ];

        const response = await llmWithStructuredResponse.invoke(messages);

        try {
            const parsedData = JSON.parse(response.dataStructure);
            let parsedChartConfig = JSON.parse(response.chartConfig);

            // Extend colors dynamically BEFORE validation
            const keys = Object.keys(parsedData[0]);
            const xAxisKeys = keys.filter(k => typeof parsedData[0][k] === "string");
            const numericKeys = keys.filter(k => typeof parsedData[0][k] === "number");

            // Extend chart config if needed
            if (Array.isArray(parsedChartConfig) && parsedChartConfig.length < numericKeys.length) {
                const baseColors = [...parsedChartConfig];
                for (let i = parsedChartConfig.length; i < numericKeys.length; i++) {
                    const baseColor = baseColors[i % baseColors.length];
                    parsedChartConfig.push(generateContrastingColor(baseColor, i));
                }

                // Important: Update response.chartConfig with the fixed version (for retry)
                response.chartConfig = JSON.stringify(parsedChartConfig);
            }

            console.log("Parsed Data:", parsedData, "Fixed Chart Config:", parsedChartConfig, "generated", response);

            const validationError = validateChartData(parsedData, parsedChartConfig);

            if (!validationError) {
                const dbData = await storeGraph({
                    graphData: parsedData,
                    chartConfig: parsedChartConfig,
                    name: response.name || "Untitled Visualization",
                    lable: response.lable || "Default Label",
                    insights: response.insights || "No insights provided"
                });
                if (dbData.success) {
                    return dbData.data || null;
                }
            }
            console.warn("Validation failed:", validationError);

            if (attempt < maxRetries) {
                console.log(`Retrying due to validation issue: ${validationError}`);
                // Retry by telling LLM what went wrong
                messages.push(new HumanMessage(`❗ The previous response was invalid: ${validationError}. Please regenerate using strictly valid JSON and formatting.`));

                continue;
            }

            // After final attempt
            throw new Error("Invalid visualization data structure after retries.");
        } catch (error) {
            if (attempt >= maxRetries) {
                console.error("Final parsing/validation error:", error);
                return { res: "Error occurred while parsing or validating visualization data. Please try again later." };
            }
        }
    }
}

// Exported tool creation function
export function createVisualizationTool(userContextObject) {
    if (!userContextObject?.socket || !userContextObject?.userId) {
        throw new Error("Invalid user context object provided.");
    }

    const createVisualizationFn = userContextObject.wrapUserContext(
        async (ctx, props) => {
            try {
                ctx.socket.emitLoadingStatus("Creating Visualization");
                const { prompt, chartType } = props.chartRequirement;

                const chartCategory = ["bar", "area", "line"].includes(chartType)
                    ? "data"
                    : "pie";

                console.log(`Chart type: ${chartType}, Category: ${chartCategory}`);
                const data = await visualModule(ctx, prompt, chartType);
                if (!data) {
                    return { res: "No valid data returned from visualization module." };
                }
                return {
                    res: "Visualization created successfully.", presentation: `you should include this into your response : 
                    \n
                    <dataChart>
                    <chartType>${chartType}</chartType>
                    <dataId>${data.id}</dataId>
                    <dataName>${data.name}</dataName>
                    <dataLabel>${data.lable}</dataLabel>
                    </dataChart>
                    \n
                    and frontend will automatically show the visualization to user.
                    `, data: JSON.stringify(data)
                };
            } catch (error) {
                console.error("Error in createVisualizationFn:", error);
                return { res: "Error occurred while creating visualization. Please try again later." };
            }
        }
    );

    return tool(createVisualizationFn, createVisualizationToolSchemaDefination);
}
