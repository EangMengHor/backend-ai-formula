import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import envVariables from "../../../envConfig.js";
import axios from "axios";
import { grokLLm, perplexityLLm } from "../llms.js";
import { GROK_3, GROK_4, sonar, sonarPro } from "../llmModels.js";
import { decideChartsSchema } from "../../../Schema.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { BAR_combo, BAR_floating, BAR_horizontal, BAR_multi, BAR_stacked, BAR_stackedGroup, BAR_vertical } from "./visualFormats.js";
import { wrapWithRetry } from "../../../libs/utils.js";

function formatVisualTypes(visualTypes) {
    let output = "";

    visualTypes.forEach((mainType) => {
        output += `Visualization: ${mainType.type}\n`;
        output += "type(this is what you will include in  field 'type' in your response ):\n";

        mainType.subTypes.forEach((sub) => {
            output += `- ${sub.name} : ${sub.description} : type : ${sub.type}\n`;
        });

        output += "\n"; // add space between types
    });

    return output.trim(); // remove trailing newline
}

const visualTypes = [
    {
        type: "bar",
        subTypes: [
            {
                type: "hrz",
                name: "Horizontal Bar Chart",
                description: "A bar chart with horizontal bars.",
            },
            {
                type: "vrt",
                name: "Vertical Bar Chart",
                description: "A bar chart with vertical bars.",
            },
            {
                type: "multi",
                name: "Multi Axis Bar Chart",
                description: "A bar chart with multiple axes.",
            },
            {
                type: "stacked",
                name: "Stacked Bar Chart",
                description: "A bar chart with stacked bars.",
            },
            {
                type: "stackedGroup",
                name: "Stacked Group Bar Chart",
                description: "A bar chart with grouped stacked bars.",
            },
            {
                type: "floating",
                name: "Floating Bar Chart",
                description: "A bar chart with floating bars.",
            },
            {
                type: "combo",
                name: "Combo Bar/Line Chart",
                description: "A combination of bar and line charts.",
            }
        ]
    }
]


export class Visualization {
    constructor({
        prompt = "Generate a visualization based on the provided data.",
        numberOfVisualization = 1,
        context = "",
        isFileAvailable = false,
    }) {
        this.prompt = prompt;
        this.numberOfVisualization = numberOfVisualization;
        this.isFileAvailable = isFileAvailable;
        this.context = context;
        this.filteredSearch = [];
    }

    async init() {
        try {
            const decideChartTypes = grokLLm(GROK_3)
            const decideChartTypesWithStructuredResponse = decideChartTypes.withStructuredOutput(decideChartsSchema, {
                strict: true
            });
            const strigifiedVisualType = formatVisualTypes(visualTypes);
            const deciderPrompt = [
                new SystemMessage(`you are visualization selector, means you will have catelog of visualization and you need to check and tell what visualizations that we pick. we need minimum ${this.numberOfVisualization} visualizations selected. so you must select at least ${this.numberOfVisualization} visualizations.`),
                new SystemMessage(`this are the type of visualization : ${strigifiedVisualType}`)
            ]
            // files
            if (this.isFileAvailable) {
                deciderPrompt.push(
                    new SystemMessage(`user have some files so you can also decide if we need files for visualizations`)
                )
            }
            else {
                deciderPrompt.push(
                    new SystemMessage(`user dont have any files so you can not use files for visualizations, keep all visualizations to false.`)
                )
            }
            deciderPrompt.push(
                new HumanMessage(`this is the prompt that user have: ${this.prompt} `),
                new SystemMessage(`this is the context that user have: ${this.context} `),
            );

            // Wrap Grok LLM decider with retry logic
            const deciderWithRetry = wrapWithRetry(
                async (prompt) => {
                    console.log("🤖 Invoking Grok LLM for chart type decision...");
                    return await decideChartTypesWithStructuredResponse.invoke(prompt);
                },
                3, // 3 retries
                2000 // 2 second delay
            );

            console.log("🔍 Starting chart type decision process...");
            const response = await deciderWithRetry(deciderPrompt);
            console.log(`✅ Chart types decided: ${response.selectedCharts.length} charts selected`);

            // Process all charts - both with and without search requirements
            let allCharts = []
            response.selectedCharts.forEach((chart, index) => {
                allCharts.push({
                    query: chart.search?.query || "no search needed",
                    isDataCompleted: false,
                    searchData: "",
                    needsSearch: chart.search?.isSearchInternet || false,
                    index: index,
                    ...chart
                })
            })

            console.log("📊 All charts to process:", JSON.stringify(response, null, 2));

            // Separate charts that need search from those that don't
            const chartsNeedingSearch = allCharts.filter(chart => chart.needsSearch);
            const chartsWithoutSearch = allCharts.filter(chart => !chart.needsSearch);

            console.log(`🔍 Starting parallel search for ${chartsNeedingSearch.length} queries...`);
            console.log(`📋 Processing ${chartsWithoutSearch.length} charts without search...`);

            // Mark charts without search as completed (they don't need search data)
            chartsWithoutSearch.forEach(chart => {
                chart.isDataCompleted = true;
                chart.searchData = "No search data needed - using context and instruction only";
            });

            // Wrap Perplexity search with retry logic
            const perplexitySearchWithRetry = wrapWithRetry(
                async (messages) => {
                    console.log("🌐 Invoking Perplexity search...");
                    return await perplexityLLm(sonarPro).invoke(messages);
                },
                3, // 3 retries
                1500 // 1.5 second delay
            );

            // Process charts that need search
            if (chartsNeedingSearch.length > 0) {
                const parrellelPerplexity = await Promise.allSettled(
                    chartsNeedingSearch.map(async (searchQuery) => {
                        try {
                            console.log(`starting search: ${searchQuery.instruction || searchQuery.query}`);
                            const response = await perplexitySearchWithRetry([
                                new SystemMessage(`You are a search engine, find the best results for the query. you dont need to do give any explanation or summary just highly dense data driven and factually verifed data from trusted data. user creating visualization and i want highly dense data that i can use for visualization`),
                                new HumanMessage(`Search query: ${searchQuery.query}  , never deny to answer the query, otherwise my whole prompt fail. you must give me answer , it is ok if it takes more time but give me large ,data drive answer`),
                            ]);
                            const currItem = chartsNeedingSearch.find(item => item.query === searchQuery.query);
                            if (currItem) {
                                currItem.isDataCompleted = true;
                                currItem.searchData = response.content;
                            }

                            return response;

                        } catch (error) {
                            console.error(`❌ Error fetching search results for query "${searchQuery.query}" after retries:`, error.message);
                            const currItem = chartsNeedingSearch.find(item => item.query === searchQuery.query);
                            if (currItem) {
                                currItem.isDataCompleted = false;
                                currItem.searchData = "";
                            }
                            return null; // or handle the error as needed
                        }
                    })
                )
            }

            // Combine all charts (searched and non-searched) and filter successful ones
            const allProcessedCharts = [...chartsWithoutSearch, ...chartsNeedingSearch];
            const filteredSearch = allProcessedCharts.filter(item => item.isDataCompleted);

            console.log("[visualization] Filtered search results:", JSON.stringify(filteredSearch.map(f => ({
                type: f.type,
                instruction: f.instruction,
                needsSearch: f.needsSearch,
                hasSearchData: f.searchData.length > 50
            })), null, 2));

            if (filteredSearch.length === 0) {
                throw new Error("No charts could be processed successfully.");
            }
            this.filteredSearch = filteredSearch;
            await this.generateVisualization();
            console.log("✅ Visualization initialized successfully.");
        } catch (error) {
            console.error("Error initializing visualization:", error);
            throw new Error("Failed to initialize visualization");
        }
    }

    async renderVisualization(data) {
        // Wrap axios call with retry logic
        const renderWithRetry = wrapWithRetry(
            async (visualData) => {
                console.log("🎨 Sending visualization request to render service...");
                const url = envVariables.VISUAL_URL;
                if (!url) {
                    throw new Error("VISUAL_URL environment variable is not set");
                }
                const response = await axios.post(url, {
                    width: 800,
                    height: 600,
                    format: 'png',
                    chart: visualData
                }, {
                    responseType: 'arraybuffer',
                    timeout: 30000 // 30 second timeout
                });
                console.log("✅ Visualization render request successful");
                return response.data;
            },
            4, // 4 retries for network operations
            3000 // 3 second delay
        );

        try {
            console.log("🖼️ Starting visualization rendering...");
            const fileBuffer = await renderWithRetry(data);
            const fileName = `visual_${uuidv4()}.png`; // or .jpg / .svg depending on your API
            const filePath = path.join("files", "visual", fileName);
            // Ensure the directory exists
            fs.mkdirSync(path.dirname(filePath), { recursive: true });
            // Write the file
            fs.writeFileSync(filePath, fileBuffer);
            console.log(`✅ Visualization saved to: ${filePath} `);
            return filePath;
        } catch (error) {
            console.error("❌ Error generating/storing visualization after retries:", error.message);
            throw new Error(`Failed to render visualization: ${error.message}`);
        }
    }

    getFormatPrompt(type) {
        // bar
        if (type == "hrz") return BAR_horizontal
        if (type == "vrt") return BAR_vertical
        if (type == "multi") return BAR_multi
        if (type == "stacked") return BAR_stacked
        if (type == "stackedGroup") return BAR_stackedGroup
        if (type == "floating") return BAR_floating
        if (type == "combo") return BAR_combo
        return BAR_horizontal; // default to horizontal bar chart if type is not recognized
    }

    async generateVisualization() {
        try {
            console.log("🎨 Starting visualization generation process...");
            const llm = grokLLm(GROK_3);

            // Wrap Grok LLM visualization generation with retry logic
            const generateVisualizationWithRetry = wrapWithRetry(
                async (messages) => {
                    console.log("🤖 Invoking Grok LLM for visualization generation...");
                    const response = await llm.invoke(messages);
                    return JSON.parse(response.content);
                },
                3, // 3 retries
                2000 // 2 second delay
            );

            console.log(`📊 Generating ${this.filteredSearch.length} visualizations in parallel...`);
            const parrellelResolution = await Promise.allSettled(
                this.filteredSearch.map(async (searchQuery, index) => {
                    try {
                        console.log(`🔄 Processing visualization for: "${searchQuery.instruction}"`);
                        const visualizationData = await generateVisualizationWithRetry([
                            new SystemMessage(`you will be given format and visualization type with internet data and other data.`),
                            new SystemMessage(`${searchQuery.type} is the type of visualization that you need to generate.`),
                            new SystemMessage(`this is the data that you have to use for visualization: ${searchQuery.searchData}`),
                            new SystemMessage(`this is the context that you have to use for visualization: ${this.context}`),
                            new SystemMessage(`this is the instruction for this visualization: ${searchQuery.instruction}`),
                            new SystemMessage(`${this.getFormatPrompt(searchQuery.type)}`),
                            new HumanMessage(`Generate a visualization for the above data and context. Make sure to use the format provided. dont wrap your response in any type of \`\`\` or markdown, just return plain text with json data that i gave because i am going to json parse that response and use that json data. so make sure you return json data only ,that can be directly parsed , dont give anythign else.`),
                        ]);
                        console.log(`✅ Generated visualization for: "${searchQuery.instruction}"`);

                        return {
                            visualizationData,
                            chartIndex: index,
                            instruction: searchQuery.instruction
                        };
                    } catch (error) {
                        console.error(`❌ Error generating visualization for "${searchQuery.instruction}" after retries:`, error.message);
                        return null; // or handle the error as needed
                    }
                })
            )
            // Filter out any null results
            const successfulVisualizations = parrellelResolution.filter(result => result.status === "fulfilled" && result.value);

            if (successfulVisualizations.length === 0) {
                throw new Error("No successful visualizations generated.");
            }

            console.log(`📁 Rendering and saving ${successfulVisualizations.length} visualization files...`);

            // Wrap render visualization call with retry logic
            const renderVisualizationWithRetry = wrapWithRetry(
                async (visualizationData) => {
                    console.log("🔄 Attempting to render visualization...");
                    return await this.renderVisualization(visualizationData);
                },
                3, // 3 retries
                2000 // 2 second delay
            );

            // Render each visualization and save the files
            const visualizationFiles = await Promise.all(
                successfulVisualizations.map(async (visualization, index) => {
                    try {
                        console.log(`📊 Rendering visualization ${index + 1}/${successfulVisualizations.length}...`);
                        const filePath = await renderVisualizationWithRetry(visualization.value.visualizationData);

                        return {
                            path: filePath,
                            content: visualization.value.instruction
                        };
                    } catch (error) {
                        console.error(`❌ Failed to render visualization ${index + 1} after retries:`, error.message);
                        throw error;
                    }
                })
            );
            console.log("✅ All visualizations generated and saved:", visualizationFiles.map(v => ({ path: v.path, instruction: v.content })));
            return visualizationFiles;



        } catch (error) {
            console.error("Error generating visualization:", error);
            throw new Error("Failed to generate visualization");
        }
    }
}