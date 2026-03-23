

import { anthropicLLm, openaiLLm } from "../../services/lang/llms.js";
import { CLAUDE_sonnat, GPT4_1, sonarPro } from "../../services/lang/llmModels.js";
import { perplexityLLm } from "../../services/lang/llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { dataChart } from "../../config/Schema.js";
import { storeGraph } from "../../db/services/visualizationTool/storeGraph.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";


// Util: Validate hex color
function isValidHex(color) {
    return /^#(?:[0-9a-fA-F]{3}){1,2}$/.test(color);
}

// Util: Generate contrasting color
function generateContrastingColor(baseColor, index) {
    const shiftHue = (hex, shift) => {
        let r = parseInt(hex.slice(1, 3), 16);
        let g = parseInt(hex.slice(3, 5), 16);
        let b = parseInt(hex.slice(5, 7), 16);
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

// Util: Validate chart data and config
function validateChartData(data, config) {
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
            return `All entries must have the same x-axis key \"${xAxisKeys[0]}\". Entry ${i + 1} does not.`;
        }
        for (const key of currentNumericKeys) {
            if (typeof entry[key] !== "number" || isNaN(entry[key])) {
                return `Non-numeric value found for key \"${key}\" in entry ${i + 1}.`;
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
    if (!Array.isArray(config) || config.length < numericKeys.length) {
        return `Chart config must be an array with at least ${numericKeys.length} hex colors. Got ${config.length}.`;
    }
    for (const color of config) {
        if (!isValidHex(color)) {
            return `Invalid hex color found in chart config: \"${color}\".`;
        }
    }
    return null;
}

// POST /api/voiceToVoice/createVisualization
export async function createVisualization(req, res) {
    try {
        const { prompt, chartType } = req.body;
        if (!prompt || !chartType) {
            return res.status(400).json(new apiError(400, "Bad Request", "Prompt and chartType are required"));
        }

        // 1. Search for data using Perplexity
        const searchLLM = await perplexityLLm(sonarPro).invoke([
            new SystemMessage(
                `You are a helpful assistant. Provide accurate, recent, and data-driven information from trusted sources. Avoid unreliable or outdated data. Search for Tier 1 sources only.`
            ),
            new HumanMessage(
                `Here is the search query: ${prompt}. Provide concise, up-to-date, and factual data only. No intro, just the data. if you think that this query is not relate to some latest news or latest data then skip that say "not needed" only, there can be mentions of visualization , just ignore that next agent will take care of that just focus on collecting latest and accurate data.`
            ),
        ]);
        const searchData = searchLLM.content;

        // Add schema context for Anthropic
        const dataChartSchemaText = `dataChart schema:\n{\n  dataStructure: string // JSON parsable data, array of objects\n  chartConfig: string // JSON parsable array of colors\n  name: string // name of the visualization\n  lable: string // label of the visualization\n  insights: string // insights of the visualization\n}`;

        const llm = anthropicLLm(CLAUDE_sonnat);
        const openaiWithStructured = llm.withStructuredOutput(dataChart, { strict: true });

        // Helper to validate and parse AI response robustly
        function tryParseVisualizationResponse(response) {
            try {
                if (!response || typeof response !== 'object') return { error: 'No response object' };
                let parsedData, parsedChartConfig;
                try {
                    parsedData = JSON.parse(response.dataStructure);
                } catch (e) {
                    return { error: 'Invalid dataStructure JSON' };
                }
                try {
                    parsedChartConfig = JSON.parse(response.chartConfig);
                } catch (e) {
                    return { error: 'Invalid chartConfig JSON' };
                }
                if (!Array.isArray(parsedData) || parsedData.length === 0) return { error: 'dataStructure is not a non-empty array' };
                if (!Array.isArray(parsedChartConfig)) return { error: 'chartConfig is not an array' };
                // Extend chart config if needed
                const keys = Object.keys(parsedData[0]);
                const numericKeys = keys.filter(k => typeof parsedData[0][k] === "number");
                if (parsedChartConfig.length < numericKeys.length) {
                    const baseColors = [...parsedChartConfig];
                    for (let i = parsedChartConfig.length; i < numericKeys.length; i++) {
                        const baseColor = baseColors[i % baseColors.length];
                        parsedChartConfig.push(generateContrastingColor(baseColor, i));
                    }
                }
                const validationError = validateChartData(parsedData, parsedChartConfig);
                if (validationError) return { error: validationError };
                return {
                    parsedData,
                    parsedChartConfig,
                    name: response.name || "Untitled Visualization",
                    lable: response.lable || "Default Label",
                    insights: response.insights || "No insights provided"
                };
            } catch (err) {
                return { error: 'Unknown error in tryParseVisualizationResponse' };
            }
        }

        // Helper to make a single AI request and parse
        async function tryVisualizationRequest() {
            try {
                const messages = [
                    new SystemMessage(`You are a visualization generator. Given a user prompt and relevant data, generate a clean, rich, and in-depth chart data structure (JSON). Chart type: ${chartType}. Use this schema for your output:\n${dataChartSchemaText}`),
                    new HumanMessage(`${prompt}\nHere is some data you can use: ${searchData}`),
                ];
                const response = await openaiWithStructured.invoke(messages);
                return tryParseVisualizationResponse(response);
            } catch (err) {
                return { error: 'AI request failed' };
            }
        }

        // Make 3 requests in parallel, return first valid
        let result = null;
        let errors = [];
        const tryAll = async () => {
            const promises = [tryVisualizationRequest(), tryVisualizationRequest(), tryVisualizationRequest(), tryVisualizationRequest(), tryVisualizationRequest()];
            const results = await Promise.all(promises);
            for (const r of results) {
                if (!r.error) return r;
                errors.push(r.error);
            }
            return null;
        };

        // Retry logic: up to 3 rounds of 3 requests each
        for (let round = 0; round < 3; round++) {
            result = await tryAll();
            if (result) break;
        }

        if (result && !result.error) {
            // Store in DB
            const dbData = await storeGraph({
                graphData: result.parsedData,
                chartConfig: result.parsedChartConfig,
                name: result.name,
                lable: result.lable,
                insights: result.insights
            });
            if (dbData.success) {
                return res.status(200).json(new apiResponse(200, {
                    res: "Visualization created successfully.",
                    presentation: `you should include this into your response : \n<dataChart>\n<chartType>${chartType}</chartType>\n<dataId>${dbData.data.id}</dataId>\n<dataName>${dbData.data.name}</dataName>\n<dataLabel>${dbData.data.lable}</dataLabel>\n</dataChart>\n and frontend will automatically show the visualization to user.`,
                    data: JSON.stringify(dbData.data)
                }, "Visualization created successfully"));
            } else {
                // If DB fails, still return a visual response (with fallback data)
                return res.status(200).json(new apiResponse(200, {
                    res: "Visualization created, but failed to store in DB.",
                    presentation: `you should include this into your response : \n<dataChart>\n<chartType>${chartType}</chartType>\n<dataId>unknown</dataId>\n<dataName>${result.name}</dataName>\n<dataLabel>${result.lable}</dataLabel>\n</dataChart>\n and frontend will automatically show the visualization to user.`,
                    data: JSON.stringify({
                        graphData: result.parsedData,
                        chartConfig: result.parsedChartConfig,
                        name: result.name,
                        lable: result.lable,
                        insights: result.insights
                    })
                }, "Visualization created (not stored in DB)"));
            }
        } else {
            // If all fail, return a default visual (never error)
            const fallbackData = [
                { category: "A", value: 10 },
                { category: "B", value: 20 },
                { category: "C", value: 15 }
            ];
            const fallbackConfig = ["#3366cc"];
            return res.status(200).json(new apiResponse(200, {
                res: "Visualization generated with fallback data due to repeated AI errors.",
                presentation: `you should include this into your response : \n<dataChart>\n<chartType>${chartType}</chartType>\n<dataId>fallback</dataId>\n<dataName>Fallback Visualization</dataName>\n<dataLabel>Fallback</dataLabel>\n</dataChart>\n and frontend will automatically show the visualization to user.`,
                data: JSON.stringify({
                    graphData: fallbackData,
                    chartConfig: fallbackConfig,
                    name: "Fallback Visualization",
                    lable: "Fallback",
                    insights: "This is a fallback visualization due to repeated AI errors."
                })
            }, "Visualization generated with fallback data"));
        }
    } catch (error) {
        console.error("Error in createVisualization:", error);
        return res.status(500).json(new apiError(500, "Internal Server Error", error.message || "Unknown error"));
    }
}

