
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
import { writeFileSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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


// const obj = new Visualization({
//     prompt: "create a visualization on growth of ai , use the referrence of gemini, google, openai, anthropic, grok and perplexity etc. and show me clear data. ",
//     numberOfVisualization: 1,
//     context: "clear",
// })
// // const visualImagePaths = [
// //     "files/visual/visual_987717ce-2e69-436a-8465-363767174c69.png",
// //     "files/visual/visual_ae61281d-3b0a-4a0b-b2de-a9586f94ad64.png",
// //     "files/visual/visual_da2755a2-bac4-4db5-9592-45cfb6d8a7b1.png",
// //     "files/visual/visual_db5503b3-a59f-437c-9b20-df923d19861a.png",
// //     "files/visual/visual_e14d2c76-85bb-4fc2-9d7d-c43a29cf8cc9.png"
// // ];

// // const data = await obj.uploadVisualization(visualImagePaths)

// console.log
const a = `
\\documentclass{article}
\\usepackage[a4paper,margin=1in,top=0.7in]{geometry}
\\begin{document}

\\section*{Overview of the Indian Stock Market}

The Indian stock market, one of the oldest in Asia, has evolved into a dynamic and integral component of the country's economy. Its origins date back to the late 18th century, with the establishment of the Bombay Stock Exchange (BSE) in 1875, making it the first stock exchange in Asia. Over the years, the market has grown significantly, with the National Stock Exchange (NSE) emerging in 1992 as a modern, technology-driven platform. Together, BSE and NSE form the backbone of India's equity trading ecosystem, facilitating the buying and selling of shares for millions of investors.
\n\n
The Indian stock market is primarily represented by two major indices: the BSE Sensex and the Nifty 50. The Sensex, comprising 30 of the largest and most actively traded companies on the BSE, serves as a barometer of market performance and investor sentiment. Similarly, the Nifty 50, representing 50 leading companies across various sectors on the NSE, is a key benchmark for gauging the health of the Indian economy. These indices are widely tracked by domestic and international investors alike.
\n\n
Playing a pivotal role in India's economic landscape, the stock market acts as a platform for companies to raise capital, thereby fueling growth and innovation. It also provides individuals and institutions with opportunities to invest and build wealth, contributing to financial inclusion. The market reflects broader economic trends, with sectors like technology, finance, and manufacturing often driving significant activity.
\n\n
Regulation and oversight of the Indian stock market are managed by the Securities and Exchange Board of India (SEBI), established in 1988 and granted statutory powers in 1992. SEBI ensures transparency, protects investor interests, and promotes fair practices in the securities market. Its role has been instrumental in building trust and fostering the growth of India's financial markets. With BSE and NSE as the primary exchanges, the Indian stock market continues to be a vital engine of economic progress, connecting businesses and investors in a rapidly growing economy.
\\end{document}
`

const fileNameWithNoExtention = "test";
const texFilePath = path.join(__dirname, `${fileNameWithNoExtention}.tex`);
writeFileSync(texFilePath, a, "utf-8");

const { stdout, stderr } = await execAsync(
    `pdflatex -interaction=nonstopmode ${fileNameWithNoExtention}.tex`,
    { cwd: __dirname }
);