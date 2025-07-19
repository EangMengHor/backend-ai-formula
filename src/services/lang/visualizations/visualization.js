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
            const response = await decideChartTypesWithStructuredResponse.invoke(
                deciderPrompt
            );

            // parrellel search 

            let searchNeeded = []

            response.selectedCharts.forEach((chart, index) => {
                if (chart.search.isSearchInternet) {
                    searchNeeded.push({
                        query: `${chart.search.query}`,
                        isDataCompleted: false,
                        searchData: "",
                        index: index,
                        ...chart
                    })
                }
            })

            const parrellelPerplexity = await Promise.allSettled(
                searchNeeded.map(async (searchQuery) => {
                    try {
                        const response = await perplexityLLm(sonarPro).invoke([
                            new SystemMessage(`You are a search engine, find the best results for the query. you dont need to do give any explanation or summary just highly dense data driven and factually verifed data from trusted data. user creating visualization and i want highly dense data that i can use for visualization`),
                            new HumanMessage(`Search query: ${searchQuery.query} , never deny to answer the query, otherwise my whole prompt fail. you must give me answer , it is ok if it takes more time but give me large ,data drive answer`),
                        ]);
                        const currItem = searchNeeded.find(item => item.query === searchQuery.query);
                        currItem.isDataCompleted = true;
                        currItem.searchData = response.content;

                        return response;

                    } catch (error) {
                        console.error(`❌ Error fetching search results for query "${searchQuery.query}":`, error);
                        const currItem = searchNeeded.find(item => item.query === searchQuery.query);
                        currItem.isDataCompleted = false;
                        currItem.searchData = "";
                        return null; // or handle the error as needed
                    }
                })
            )


            // drop the charts which are not done with isDataCompleted
            const filteredSearch = searchNeeded.filter(item => item.isDataCompleted);
            console.log("[visualization] Filtered search results:", JSON.stringify(filteredSearch, null, 2));
            if (filteredSearch.length === 0) {
                throw new Error("No search results found for the provided queries.");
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
        try {
            const url = envVariables.VISUAL_URL;
            const response = await axios.post(url, {
                width: 800,
                height: 600,
                format: 'png',
                chart: data
            }, {
                responseType: 'arraybuffer', // in case image or binary is returned
            });
            const fileBuffer = response.data;
            const fileName = `visual_${uuidv4()}.png`; // or .jpg / .svg depending on your API
            const filePath = path.join("files", "visual", fileName);
            // Ensure the directory exists
            fs.mkdirSync(path.dirname(filePath), { recursive: true });
            // Write the file
            fs.writeFileSync(filePath, fileBuffer);
            console.log(`✅ Visualization saved to: ${filePath} `);
            return filePath;
        } catch (error) {
            console.error("❌ Error generating/storing visualization:", error.message);
            throw error;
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
            const llm = grokLLm(GROK_3);
            const parrellelResolution = await Promise.allSettled(
                this.filteredSearch.map(async (searchQuery) => {
                    try {
                        const response = await llm.invoke([
                            new SystemMessage(`you will be given format and visualization type with internet data and other data.`),
                            new SystemMessage(`${searchQuery.type} is the type of visualization that you need to generate.`),
                            new SystemMessage(`this is the data that you have to use for visualization: ${searchQuery.searchData}`),
                            new SystemMessage(`this is the context that you have to use for visualization: ${this.context}`),
                            new SystemMessage(`${this.getFormatPrompt(searchQuery.type)}`),
                            new HumanMessage(`Generate a visualization for the above data and context. Make sure to use the format provided. dont wrap your response in any type of \`\`\` or markdown, just return plain text with json data that i gave because i am going to json parse that response and use that json data. so make sure you return json data only ,that can be directly parsed , dont give anythign else.`),
                        ])
                        const visualizationData = JSON.parse(response.content);
                        console.log(`✅ Generated visualization for query "${searchQuery.query}":`, JSON.stringify(visualizationData, null, 2));

                        return visualizationData;
                    } catch (error) {
                        console.error(`❌ Error generating visualization for query "${searchQuery.query}":`, error);
                        return null; // or handle the error as needed
                    }
                })
            )
            // Filter out any null results
            const successfulVisualizations = parrellelResolution.filter(result => result.status === "fulfilled" && result.value);

            if (successfulVisualizations.length === 0) {
                throw new Error("No successful visualizations generated.");
            }

            // Render each visualization and save the files
            const visualizationFiles = await Promise.all(
                successfulVisualizations.map(async (visualization) => {
                    const filePath = await this.renderVisualization(visualization.value);
                    return filePath;
                })
            );
            console.log("✅ All visualizations generated and saved:", visualizationFiles);
            return visualizationFiles;



        } catch (error) {

            console.error("Error generating visualization:", error);
            throw new Error("Failed to generate visualization");


        }

    }

}