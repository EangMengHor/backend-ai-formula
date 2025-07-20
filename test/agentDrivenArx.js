// BATTLE TEST for Visualization class
// 🧪 Runs each supported chart type multiple times with varied prompts

import { Visualization } from "../src/services/lang/visualizations/visualization.js";

const testCases = [
    // BAR charts
    // { prompt: "Show horizontal bar chart of Top 5 laptop brands by global market share in 2024.", type: "hrz" },
    // { prompt: "Visualize car sales using horizontal bar: Toyota, BMW, Tesla, Ford in Q2.", type: "hrz" },
    // { prompt: "Use vertical bar chart to show inflation rate by country in 2023.", type: "vrt" },
    // { prompt: "Monthly revenue per department: HR, Marketing, R&D, using vertical bar chart.", type: "vrt" },
    // { prompt: "Multi-axis bar: Compare CPU vs GPU shipments in 2023 (in units and revenue).", type: "multi" },
    // { prompt: "Stacked bar: Revenue split by category in Amazon, eBay, and Walmart.", type: "stacked" },
    // { prompt: "Grouped stacked bar: Browser usage by age group in 2023.", type: "stackedGroup" },
    // { prompt: "Floating bar chart of stock price ranges for AAPL, MSFT, GOOGL.", type: "floating" },
    // { prompt: "Combo bar-line chart showing sales (bar) and profit margin (line) for 5 products.", type: "combo" },

    // // LINE charts
    // { prompt: "Normal line chart: Daily temperature in Mumbai for 7 days.", type: "normalLine" },
    // { prompt: "Multi-axis line: Plot rainfall and humidity in Bangalore over 12 months.", type: "multiAxisLine" },
    // { prompt: "Stepper line for number of support tickets resolved over 10 days.", type: "stepperLine" },
    // { prompt: "Filled dotted line: Plot server uptime and downtime events.", type: "filledDottedLine" },
    // { prompt: "Point style line: Stock price of Tesla with earnings call markers.", type: "pointStyleLine" },
    // { prompt: "Point + filled dotted line chart of marketing spend vs conversions.", type: "pointWithFilledDottedLine" },
    // { prompt: "Scatter point line: Exam score vs study hours with trend line.", type: "scatterPointLine" },
    // { prompt: "Exponential smooth line: COVID-19 case growth curve.", type: "exponetialSmoothLine" },
    // { prompt: "Styled segments in line chart for incomplete climate sensor data.", type: "lineWithStyledSegments" },

    // // AREA charts
    // { prompt: "Area chart: Daily user growth of ChatGPT.", type: "normalArea" },
    // { prompt: "Area filled from zero: Power consumption by appliance.", type: "areaWithFilledStart" },
    // { prompt: "Area filled from top: Memory usage drop during process kill.", type: "areaWithFilledTop" },
    // { prompt: "Filled between two lines: CPU usage vs GPU usage.", type: "areaWithFilledBetwween" },
    // { prompt: "Sine wave area: Plot alternating current over time.", type: "sineWaveArea" },
    { prompt: "Stacked area chart of sales by region use orange shade as primary color only orange nothing else .", type: "stackedArea" },
    // { prompt: "Radar chart of smartphone features: Camera, Battery, Display, OS.", type: "radar" },
    // { prompt: "Quadrant chart of marketing tactics: Cost vs Impact.", type: "quadrant" },

    // // OTHER charts
    // { prompt: "Bubble chart of customer LTV vs frequency vs rating.", type: "bubble" },
    // { prompt: "Complex donut chart of product revenue by sub-category.", type: "complexDonut" },
    // { prompt: "Polar area chart of developer skill set proportions.", type: "polarArea" },
    // { prompt: "Pie chart of global browser usage in 2024.", type: "pie" },
    // { prompt: "Waterfall chart: Breakdown of net profit from revenue.", type: "waterfall" },
];

async function runBattleTests() {
    for (const [i, test] of testCases.entries()) {
        console.log(`\n🧪 Test ${i + 1}/${testCases.length}: ${test.type} | ${test.prompt}`);
        try {
            const instance = new Visualization({
                prompt: test.prompt,
                numberOfVisualization: 1,
                isFileAvailable: false,
                context: "",
                isUploadToStorage: true,
            });
            await instance.init();
            console.log(`✅ Passed: ${test.type}`);
        } catch (err) {
            console.error(`❌ Failed: ${test.type} | Reason: ${err.message}`);
        }
    }
}

runBattleTests();
