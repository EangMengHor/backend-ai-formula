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
    prompt: "create a visualization on growth of ai , use the referrence of gemini, google, openai, anthropic, grok and perplexity etc. and show me clear data. ",
    numberOfVisualization: 1,
    context: "clear",
})


obj.init().then(() => {
    console.log("✅ Visualization initialized successfully.");
}).catch((error) => {
    console.error("❌ Error initializing visualization:", error);
});


