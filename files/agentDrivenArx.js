
// import { writeFileSync } from "fs";
// import { exec } from "child_process";
// import { promisify } from "util";
// import path from "path";
// import { fileURLToPath } from "url";
// import https from "https";
// import fs from "fs";
// const execAsync = promisify(exec);
// const __filename = f\\vspace{2cm}


import { Visualization } from "../src/services/lang/visualizations/visualization.js";
import { writeFileSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";
import { runPdflatex } from "../renderPdf.js";
import fs from 'fs/promises'
const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const a = ` \\documentclass[12pt]{article}
 \\usepackage[a4paper,margin=1in]{geometry}
 \\usepackage{hyperref}
 \\usepackage{xcolor}
 \\usepackage{fontspec}
 \\setmainfont{Noto Serif}
 \\definecolor{formBlue}{RGB}{0, 102, 204}
 \\definecolor{formGray}{RGB}{240, 240, 240}
 \\definecolor{formBorder}{RGB}{100, 100, 100}
 \\hypersetup{
 pdfborder=0 0 0,
 pdfproducer=PDFLaTeX,
 pdfversion=1.7
 }
 \\begin{document}
 \\begin{Form}
 \\section*{User Information Form}
 \\begin{tabular}{ll}
 \\textbf{First Name:} & \\TextField[width=5cm, name=firstName, bordercolor=formBorder, backgroundcolor=formGray]{ } \\\\
 \\textbf{Last Name:} & \\TextField[width=5cm, name=lastName, bordercolor=formBorder, backgroundcolor=formGray]{ } \\\\
 \\textbf{Gender:} & \\ChoiceMenu[radio, name=gender, bordercolor=formBorder]{ }{Male=M,Female=F,Other=O} \\\\
 \\textbf{Country:} & \\ChoiceMenu[combo, width=5cm, name=country, bordercolor=formBorder, backgroundcolor=formGray]{ }{USA,Canada,UK,Australia} \\\\
 \\textbf{Agree to Terms:} & \\CheckBox[name=agree, bordercolor=formBorder, backgroundcolor=formGray]{ } \\\\
 \\end{tabular}
 \\vspace{1em}
 \\Submit[bordercolor=formBorder, backgroundcolor=formBlue, color=white]{Submit}
 \\Reset[bordercolor=formBorder, backgroundcolor=formBlue, color=white]{Reset}
 \\end{Form}
 \\end{document}`;

const fileNameWithNoExtention = "professional_business_form";
const texFilePath = path.join(__dirname, `${fileNameWithNoExtention}.tex`);
await fs.writeFile(texFilePath, a, "utf-8");

try {
  // Add more detailed logging
  console.log("📄 Starting PDF compilation...");
  console.log("🔍 LaTeX file path:", texFilePath);
  console.log("📁 Working directory:", __dirname);

  await runPdflatex(texFilePath, __dirname);
  console.log("✅ PDF compilation successful!");
} catch (err) {
  console.error("❌ PDF compilation failed:");
  console.error("Error message:", err.message);

  // Try to read the log file for more details
  const logPath = path.join(__dirname, `${fileNameWithNoExtention}.log`);
  try {
    const logContent = await fs.readFile(logPath, 'utf-8');
    console.error("📋 Full LaTeX log:");
    console.error(logContent);
  } catch (logErr) {
    console.error("Could not read log file:", logErr.message);
  }
}