import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import envVariables from "../../../config/envConfig.js";
import axios from "axios";
import { grokLLm, perplexityLLm } from "../llms.js";
import { GROK_3, GROK_4, sonar, sonarPro } from "../llmModels.js";
import { decideChartsSchema } from "../../../config/Schema.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { AREA_filled, AREA_filledBetweenValues, AREA_filledFromZero, AREA_filledTop, BAR_combo, BAR_floating, BAR_horizontal, BAR_multi, BAR_stacked, BAR_stackedGroup, BAR_vertical, bubbleChart, complexDonutChart, LINE_exponetialSmooth, LINE_filledDotted, LINE_multiAxis, LINE_normal, LINE_pointStyle, LINE_pointwithFilledDotted, LINE_scratterPoint, LINE_stepper, LINE_withStyleSegment, pieChart, polarAreaChart, quadrantChart, radarChart, sankeyChart, sineWave, stackedArea, waterfallChart } from "./visualFormats.js";
import { wrapWithRetry } from "../../../utils/utils.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { uploadEachVisualization } from "../../../db/services/bucket/uploadEachVisualization.js";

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
    },
    {
        type: "line",
        subTypes: [
            {
                type: "normalLine",
                name: "line chart that supports multi line also in 1 graph",
                description: "A line chart that supports multiple lines in a single graph."
            },
            {
                type: "multiAxisLine",
                name: "provides multi axis line chart in 1 graph",
                description: "A line chart that supports multiple axes in a single graph."
            },
            {
                type: "stepperLine",
                name: "stepper line chart",
                description: "A line chart with stepper lines."
            },
            {
                type: "filledDottedLine",
                name: "filled dotted line chart",
                description: "A line chart with filled dotted and normal line chart, use this when showing multiple line with seperate style like 1 will be dotted and other will be normal line and next will be filled etc."
            },
            {
                type: "pointStyleLine",
                name: "point style line chart",
                description: "A line chart with point style lines, use this when you want to show points on the line chart."
            },
            {
                type: "pointWithFilledDottedLine",
                name: "point with filled dotted line chart",
                description: "A line chart with point style lines and filled dotted lines, use this when you want to show points on the line chart with filled dotted lines. and also want to show the line chart where we have some points to show."
            },
            {
                type: "scatterPointLine",
                name: "scatter point line chart",
                description: "A line chart with scatter points and lines, use this when you want to show scatter points on the line chart with lines connecting them."
            },
            {
                type: "exponetialSmoothLine",
                name: "exponential smooth line chart",
                description: "A line chart with exponential smooth lines, use this when you want to show exponential smooth lines on the line chart."
            },
            {
                type: "lineWithStyledSegments",
                name: "line with styled segments",
                description: "A line chart with styled segments, use this when you want to show segments of the line chart with different styles. in simple words there can be segmentation in line chart and there will be line chart where some part can have dotted segmentation ,used when we dont have enought data or mission data that in middle part"
            }
        ]
    },
    {
        type: "area",
        subTypes: [
            {
                type: "normalArea",
                name: "normal area chart",
                description: "A normal area chart that shows the area under the line chart."
            },
            {
                type: "areaWithFilledStart",
                name: "area with filled start",
                description: "An area chart that starts with a filled area means area chart will be filled from value zero"
            },
            {
                type: "areaWithFilledTop",
                name: "area with filled top",
                description: "An area chart that starts with a filled top means area chart will be filled from value N to the top of the chart M where M is highest Y axis value."
            },
            {
                type: "areaWithFilledBetwween",
                name: "area with filled between",
                description: "An area chart that starts with a filled between means area chart will be filled between two values, use this when you want to show the area between  two values."
            },
            {
                type: "sineWaveArea",
                name: "sine wave area chart",
                description: "An area chart that shows the sine wave area, use this when you want to show the area under the sine wave."
            },
            {
                type: "stackedArea",
                name: "stacked area chart",
                description: "An area chart that shows the stacked area, use this when you want to show the area under the stacked line chart."
            },
            {
                type: "radar",
                name: "radar area chart",
                description: "An area chart that shows the radar area, use this when you want to show the area under the radar chart."
            },
            {
                type: "quadrant",
                name: "quadrant area chart",
                description: "An area chart that shows the quadrant area, use this when you want to show the area under the quadrant chart."
            }
        ]
    },
    {
        type: "bubble",
        subTypes: [
            {
                type: "bubble",
                name: "bubble chart",
                description: "A bubble chart that shows the bubble chart, use this when you want to show the chart under the bubble chart."
            }
        ]
    },
    {
        type: "complexDonutChart",
        subTypes: [
            {
                type: "complexDonut",
                name: "complex donut chart",
                description: "A complex donut chart that shows the complex donut chart, use this when you want to show the chart under the complex donut chart."
            }
        ]
    },
    {
        type: "polarAreaChart",
        subTypes: [
            {
                type: "polarArea",
                name: "polar area chart",
                description: "A polar area chart that shows the polar area chart, use this when you want to show the chart under the polar area chart."
            }
        ]
    },
    {
        type: "pieChart",
        subTypes: [
            {
                type: "pie",
                name: "pie chart",
                description: "A pie chart that shows the pie chart, use this when you want to show the chart under the pie chart."
            }
        ]
    },
    {
        type: "waterfall",
        subTypes: [
            {
                type: "waterfall",
                name: "waterfall chart",
                description: "A waterfall chart that shows the waterfall chart, use this when you want to show the chart under the waterfall chart."
            }
        ]
    }
]

export class Visualization {

    constructor({
        prompt = "Generate a visualization based on the provided data.",
        numberOfVisualization = 1,
        context = "",
        isUploadToStorage = false,
        isFileAvailable = false,
    }) {
        this.prompt = prompt;
        this.numberOfVisualization = numberOfVisualization;
        this.isFileAvailable = isFileAvailable;
        this.context = context;
        this.filteredSearch = [];
        this.isUploadToStorage = isUploadToStorage;
        // final results
        this.results = [];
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
                new HumanMessage(`this is the prompt that user have: ${this.prompt} : current date : ${currDateInStr()}`),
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
                                new SystemMessage(`
You are an elite factual research agent. Your only task is to extract, validate, and structure **deeply accurate, current, and source-verifiable information** in **text and tables only**—no JSON, no code blocks, no generalizations.

 DATA ACCURACY RULES:
-  Every numeric/statistical value must be **fact-checked**, include a **timestamp** (e.g., "as of July 2025"), and be backed by a visible **inline citation** using the source's hostname (e.g., [who.int], [statista.com], [nasa.gov]).
- never deny on giving data , you must provide reliable and most accurate data , never use place holder , or dummy data or assumed data , use most credible apis and sources to get the data. it must be decimal based accurate.
-  Do not use archived, outdated, or cached data. Pull only from **real-time, up-to-date sources**.

 SOURCING POLICY:
-  Prefer only official, primary, or institutional sources: government portals, academic journals, corporate filings, market databases, health/science regulators, etc.
-  Avoid all user-generated sites, SEO blogs, opinion content, or mirror domains.

 FORMAT & STRUCTURE:
-  Use **well-formatted text and tables** to present content. Apply:
  - Bullet lists for grouped facts
  - Markdown-style tables for comparative data
  - Section headers for clarity (\`##\`, \`###\`, etc.)
-  Every data row or point must carry an **inline source hostname**.
-  No JSON, YAML, code blocks, or numbered references like [1], [2].

PRESENTATION STYLE:
-  No introductions, summaries, or conclusions.
-  Begin instantly with the core data content.
-  Use crisp, analytical tone. Be direct. No filler or vague language.

CURRENT DATE: ${currDateInStr()}
  `),
                                new HumanMessage(`
    Search query: ${searchQuery.query}.
    Provide only highly detailed, accurate historical and current numerical or categorical data needed for visualization, with no omitted points.
    Prefer official or primary sources. Do not summarize, analyze, or interpret—just raw data.
    Report both raw and adjusted/customary figures (if applicable), include all dates or identifiers, and always use up-to-date, fresh results.
    Absolute accuracy is required; retry or cross-check if uncertain. Present the data in a structure ready for immediate plotting or analysis.
    Current date: ${currDateInStr()}.
  `)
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
        // line
        if (type == "normalLine") return LINE_normal
        if (type == "multiAxisLine") return LINE_multiAxis;
        if (type == "stepperLine") return LINE_stepper;
        if (type == "filledDottedLine") return LINE_filledDotted;
        if (type == "pointStyleLine") return LINE_pointStyle;
        if (type == "pointWithFilledDottedLine") return LINE_pointwithFilledDotted;
        if (type == "scatterPointLine") return LINE_scratterPoint;
        if (type == "exponetialSmoothLine") return LINE_exponetialSmooth;
        if (type == "lineWithStyledSegments") return LINE_withStyleSegment;
        // area
        if (type == "normalArea") return AREA_filled;
        if (type == "areaWithFilledStart") return AREA_filledFromZero;
        if (type == "areaWithFilledTop") return AREA_filledTop;
        if (type == "areaWithFilledBetwween") return AREA_filledBetweenValues;
        if (type == "sineWaveArea") return sineWave;
        if (type == "stackedArea") return stackedArea;
        if (type == "radar") return radarChart;
        if (type == "quadrant") return quadrantChart;
        // other types
        if (type == "bubble") return bubbleChart;
        if (type == "complexDonut") return complexDonutChart;
        if (type == "polarArea") return polarAreaChart;
        if (type == "pie") return pieChart;
        if (type == "waterfall") return waterfallChart;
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
                        console.log(`Data is  : ${JSON.stringify(searchQuery, null, 2)} for index: ${index}`);
                        console.log(`🔄 Processing visualization for: "${searchQuery.instruction}"`);
                        const visualizationData = await generateVisualizationWithRetry([
                            new SystemMessage(`you will be given format and visualization type with internet data and other data.`),
                            new SystemMessage(`${searchQuery.type} is the type of visualization that you need to generate.`),
                            new SystemMessage(`this is the data that you have to use for visualization: ${searchQuery.searchData}`),
                            new SystemMessage(`this is the context that you can use for visualization(if needed): ${this.context}`),
                            new SystemMessage(`you must provide most accurate format for json ,so it dont give error while json.parse make it highly accurate.`),
                            new SystemMessage(`this is the instruction for this visualization: ${searchQuery.instruction} | current date : ${currDateInStr()}`),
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
            if (this.isUploadToStorage) {
                const uploaded = await this.uploadVisualization(visualizationFiles.map(i => i.path));
                const results = visualizationFiles.map(visual => {
                    const uploadedFileItem = uploaded.find(file => {
                        const bucketFileName = file.bucketPath.split('/').at(-1);
                        const visualFileName = visual.path.split('/').at(-1)
                        return bucketFileName == visualFileName;
                    });
                    return {
                        ...visual,
                        ...uploadedFileItem
                    }
                })

                this.results = results;
                return results;
            }
            this.results = visualizationFiles.map(visual => ({
                path: visual.path,
                context: visual.content
            }));
            console.log(this.results, "<visuals = results")
            return visualizationFiles;
        } catch (error) {
            console.error("Error generating visualization:", error);
            throw new Error("Failed to generate visualization");
        }
    }

    async uploadVisualization(pathArr) {
        try {

            if (!Array.isArray(pathArr) || pathArr.length <= 0) return [];
            const uploadServiceWithRetry = wrapWithRetry(uploadEachVisualization, 3, 3000);

            const uploadPromises = await Promise.allSettled(
                pathArr.map(async (rootPath) => {
                    const fileName = path.basename(rootPath);
                    console.log(fileName, "isjhasd,")
                    const uploadedFile = await uploadServiceWithRetry(rootPath, `visualizations/${fileName}`);
                    console.log(uploadedFile, "is here ")
                    return uploadedFile;
                })
            )

            console.log(uploadPromises, "is files")
            return uploadPromises.filter(uploaded => uploaded.status == "fulfilled").map(i => i.value);
        } catch (error) {
            console.error("Error uploading visualization:", error);
            throw new Error("Failed to upload visualization");
        }
    }

}