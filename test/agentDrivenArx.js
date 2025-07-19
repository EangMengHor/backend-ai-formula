// import { writeFileSync } from "fs";
// import { exec } from "child_process";
// import { promisify } from "util";
// import path from "path";
// import { fileURLToPath } from "url";
// import https from "https";
// import fs from "fs";
// const execAsync = promisify(exec);
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

import { Visualization } from "../src/services/lang/visualizations/visualization.js";

// // STEP 1: Create chart config and encode it
// const chartSpec = {
//     type: "bar",
//     data: {
//         labels: ["2012", "2013", "2014", "2015", "2016"],
//         datasets: [{
//             label: "Users",
//             data: [120, 60, 50, 180, 120],
//             backgroundColor: "rgba(75,192,192,0.5)"
//         }]
//     },
//     options: {
//         plugins: {
//             title: {
//                 display: true,
//                 text: "User Growth by Year"
//             }
//         }
//     }
// };

// const chartUrl = "https://quickchart.io/chart?c=" + encodeURIComponent(JSON.stringify(chartSpec));
// const chartImagePath = path.join(__dirname, "chart.png");

// // STEP 2: Download the chart image
// const downloadChart = async (url, dest) => {
//     return new Promise((resolve, reject) => {
//         const file = fs.createWriteStream(dest); // Use createWriteStream instead of writeFileSync
//         https.get(url, (response) => {
//             if (response.statusCode !== 200) {
//                 reject(new Error(`Failed to get image: ${response.statusCode}`));
//                 return;
//             }
//             response.pipe(file); // Pipe the response to the writable stream
//             file.on("finish", () => {
//                 file.close(resolve); // Close the file and resolve the promise
//             });
//             file.on("error", (err) => {
//                 fs.unlink(dest, () => reject(err)); // Delete the file on error
//             });
//         }).on("error", (err) => {
//             fs.unlink(dest, () => reject(err)); // Handle request errors
//         });
//     });
// };

// // STEP 3: Create LaTeX content using the local chart image
// const latexContent = `
// \\documentclass{article}
// \\usepackage{graphicx}
// \\usepackage{float}

// \\begin{document}

// \\section*{User Growth (Auto-rendered)}

// \\begin{figure}[H]
//   \\centering
//   \\includegraphics[width=0.9\\textwidth]{chart.png}
//   \\caption{User growth over years}
// \\end{figure}

// \\end{document}
// `;

// const texPath = path.join(__dirname, "report.tex");

// (async () => {
//     try {
//         await downloadChart(chartUrl, chartImagePath);
//         console.log("📊 Chart image downloaded.");

//         writeFileSync(texPath, latexContent, "utf-8");
//         console.log("📄 LaTeX file saved.");

//         const { stdout, stderr } = await execAsync(`pdflatex -interaction=nonstopmode report.tex`, {
//             cwd: __dirname
//         });

//         if (stderr) console.warn("⚠️ Warnings:", stderr);
//         console.log("✅ Compilation complete:\n", stdout);
//         console.log("📂 Output PDF: report.pdf");
//     } catch (err) {
//         console.error("❌ Failed to compile LaTeX:", err);
//     }
// })();


const obj = new Visualization({
    prompt: "create a visualization on growth of ai , use the referrence of gemini, google, openai, anthropic, grok and perplexity etc. and show me clear data",
    numberOfVisualization: 5,
    context: "tesla stock data from 2012 to 2022",
})


obj.init().then(() => {
    console.log("✅ Visualization initialized successfully.");
}).catch((error) => {
    console.error("❌ Error initializing visualization:", error);
});


// obj.renderVisualization({
//     "type": "horizontalBar",
//     "data": {
//         "labels": [
//             "2012",
//             "2013",
//             "2014",
//             "2015",
//             "2016",
//             "2017",
//             "2018",
//             "2019",
//             "2020",
//             "2021",
//             "2022"
//         ],
//         "datasets": [
//             {
//                 "label": "Jan",
//                 "backgroundColor": "rgba(255, 99, 132, 0.5)",
//                 "borderColor": "rgb(255, 99, 132)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.83,
//                     2.5,
//                     7,
//                     7.2,
//                     9,
//                     11.5,
//                     15,
//                     18.5,
//                     22,
//                     28,
//                     34
//                 ]
//             },
//             {
//                 "label": "Feb",
//                 "backgroundColor": "rgba(54, 162, 235, 0.5)",
//                 "borderColor": "rgb(54, 162, 235)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.9,
//                     2.32,
//                     6.5,
//                     7,
//                     9.2,
//                     11.8,
//                     15.3,
//                     18.8,
//                     22.5,
//                     28.5,
//                     34.5
//                 ]
//             },
//             {
//                 "label": "Mar",
//                 "backgroundColor": "rgba(255, 206, 86, 0.5)",
//                 "borderColor": "rgb(255, 206, 86)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.95,
//                     2.53,
//                     6.8,
//                     7.1,
//                     9.4,
//                     12.1,
//                     15.6,
//                     19.1,
//                     23,
//                     29,
//                     35
//                 ]
//             },
//             {
//                 "label": "Apr",
//                 "backgroundColor": "rgba(75, 192, 192, 0.5)",
//                 "borderColor": "rgb(75, 192, 192)",
//                 "borderWidth": 1,
//                 "data": [
//                     2.21,
//                     3.6,
//                     7.2,
//                     7.3,
//                     9.6,
//                     12.4,
//                     15.9,
//                     19.4,
//                     23.5,
//                     29.5,
//                     35.5
//                 ]
//             },
//             {
//                 "label": "May",
//                 "backgroundColor": "rgba(153, 102, 255, 0.5)",
//                 "borderColor": "rgb(153, 102, 255)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.97,
//                     6.52,
//                     7.5,
//                     7.5,
//                     9.8,
//                     12.7,
//                     16.2,
//                     19.7,
//                     24,
//                     30,
//                     36
//                 ]
//             },
//             {
//                 "label": "Jun",
//                 "backgroundColor": "rgba(255, 159, 64, 0.5)",
//                 "borderColor": "rgb(255, 159, 64)",
//                 "borderWidth": 1,
//                 "data": [
//                     2.09,
//                     7.16,
//                     7.8,
//                     7.6,
//                     10,
//                     13,
//                     16.5,
//                     20,
//                     24.5,
//                     30.5,
//                     36.5
//                 ]
//             },
//             {
//                 "label": "Jul",
//                 "backgroundColor": "rgba(201, 203, 207, 0.5)",
//                 "borderColor": "rgb(201, 203, 207)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.83,
//                     8.95,
//                     8.1,
//                     7.8,
//                     10.2,
//                     13.3,
//                     16.8,
//                     20.3,
//                     25,
//                     31,
//                     37
//                 ]
//             },
//             {
//                 "label": "Aug",
//                 "backgroundColor": "rgba(255, 99, 71, 0.5)",
//                 "borderColor": "rgb(255, 99, 71)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.9,
//                     11.27,
//                     8.3,
//                     8,
//                     10.4,
//                     13.6,
//                     17.1,
//                     20.6,
//                     25.5,
//                     31.5,
//                     37.5
//                 ]
//             },
//             {
//                 "label": "Sep",
//                 "backgroundColor": "rgba(123, 104, 238, 0.5)",
//                 "borderColor": "rgb(123, 104, 238)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.95,
//                     9.8,
//                     8,
//                     8.2,
//                     10.6,
//                     13.9,
//                     17.4,
//                     20.9,
//                     26,
//                     32,
//                     38
//                 ]
//             },
//             {
//                 "label": "Oct",
//                 "backgroundColor": "rgba(60, 179, 113, 0.5)",
//                 "borderColor": "rgb(60, 179, 113)",
//                 "borderWidth": 1,
//                 "data": [
//                     1.88,
//                     8.2,
//                     7.9,
//                     8.4,
//                     10.8,
//                     14.2,
//                     17.7,
//                     21.2,
//                     26.5,
//                     32.5,
//                     38.5
//                 ]
//             },
//             {
//                 "label": "Nov",
//                 "backgroundColor": "rgba(218, 165, 32, 0.5)",
//                 "borderColor": "rgb(218, 165, 32)",
//                 "borderWidth": 1,
//                 "data": [
//                     2.26,
//                     7.1,
//                     7.6,
//                     8.6,
//                     11,
//                     14.5,
//                     18,
//                     21.5,
//                     27,
//                     33,
//                     39
//                 ]
//             },
//             {
//                 "label": "Dec",
//                 "backgroundColor": "rgba(220, 20, 60, 0.5)",
//                 "borderColor": "rgb(220, 20, 60)",
//                 "borderWidth": 1,
//                 "data": [
//                     2.26,
//                     6.8,
//                     7.4,
//                     8.8,
//                     11.2,
//                     14.8,
//                     18.3,
//                     21.8,
//                     27.5,
//                     33.5,
//                     39.5
//                 ]
//             }
//         ]
//     },
//     "options": {
//         "elements": {
//             "rectangle": {
//                 "borderWidth": 2
//             }
//         },
//         "responsive": true,
//         "legend": {
//             "position": "right"
//         },
//         "title": {
//             "display": true,
//             "text": "Tesla (TSLA) Monthly Average Trading Volume (2012-2022)"
//         },
//         "scales": {
//             "xAxes": [
//                 {
//                     "scaleLabel": {
//                         "display": true,
//                         "labelString": "Volume (Millions of Shares)"
//                     }
//                 }
//             ],
//             "yAxes": [
//                 {
//                     "scaleLabel": {
//                         "display": true,
//                         "labelString": "Year"
//                     }
//                 }
//             ]
//         }
//     }
// }
// )