import fs from "fs/promises";
import path from "path";
import { runPdflatex } from "./renderPdf.js";
import { splitWideTablesInLatex } from "./src/services/docGenModule/splitTableInTwo.js";

export async function runPdfWithTableSplitter(cwd, { runs = 2, timeout = 35000 } = {}) {
    const texFileName = "table-split-test.tex";
    const baseName = "table-split-test";
    const texFilePath = path.join(cwd, "files", texFileName);
    const texDir = path.dirname(texFilePath);
    const pdfPath = path.join(texDir, baseName + ".pdf");

    await fs.mkdir(texDir, { recursive: true });

    // --- Original LaTeX with Large Table (10 columns) ---
    const originalLatex = String.raw`\documentclass{article}
\usepackage[a4paper,margin=1in,top=0.7in]{geometry}
\usepackage{graphicx}
\usepackage{subcaption}
\usepackage{wrapfig}
\usepackage{ragged2e}
\usepackage{hyperref}
\usepackage{amsmath, amssymb}
\usepackage{tabularray}
\usepackage{pdflscape}

\begin{document}

\section*{Table Splitter Test - BEFORE Fix}

This document demonstrates the table splitter fixes for:
\begin{itemize}
    \item Content shrinking/compressing to the left
    \item Content being erased while headers remain intact
    \item Uneven table splitting
\end{itemize}

\begin{longtblr}[
    caption = {Disaster Resilience Outcomes in Mizoram's Key Infrastructure Projects (2016–2025)},
    label = {tbl:disaster-resilience}
]{
    colspec = {|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|},
    width = \textwidth,
    rowhead = 1,
    hlines, vlines
}
\textbf{Project/Infrastructure} & \textbf{Location/Operational Risk} & \textbf{Hazard/Exposure Gaps} & \textbf{Hazard Types} & \textbf{Historical Data} & \textbf{Recent Events} & \textbf{Mitigation Steps} & \textbf{Current Status} & \textbf{Compliance} & \textbf{Recommendations} \\
Urban Flood Desilting (Aizawl, Lunglei, Champhai) & Aizawl-Lunglei-Champhai silt-choked streams (JVMR compliance: seasonal) & Monsoon drainage bottlenecks at disaster-prone points & Localized seasonal heavy floods (2016-2024) & Silt-deposits recorded; historical back-logs & Cloudburst (2021) caused damages & De-silting at regular intervals; pre-monsoonal channel back-logs & 2025 target 100 percent clear & JVMR 70-85 percent (incomplete forecasting) & Standard drainage systems; sedimentation modeling \\
Horizontal Road Slope Upgradation to Seismic & Western Mizoram roads seismic upgradation linked to seismic retrofits (2018-2025) & Still Sub-standard; suboptimal multi-layered construction & High Multi-risk hazard zones & Historical seismic activity recorded & Recent earthquake assessments & Ongoing retrofitting work scheduled & In progress 40 percent complete & Partial compliance with building codes & Complete structural assessments \\
Water Supply Infrastructure Resilience & Urban water supply systems in Aizawl and major towns & Aging infrastructure vulnerable to landslides & Monsoon-triggered landslides and soil erosion & Previous supply disruptions documented & 2023 major landslide event & Pipe rerouting and protective structures & Ongoing improvements & 60 percent compliance & Comprehensive risk mapping needed \\
\end{longtblr}

\newpage
\section*{Testing Another Large Table}

\begin{longtblr}[
    caption = {Key Monitoring and Evaluation Metrics for Ultra-Premium Services in Mizoram},
    label = {tbl:monitoring-metrics}
]{
    colspec = {|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|},
    width = \textwidth,
    rowhead = 1,
    hlines, vlines
}
\textbf{Metric/Indicator} & \textbf{Definition/Measurement} & \textbf{Data Source} & \textbf{Service Linkages} & \textbf{Transparency/Compliance} & \textbf{Baseline Value} & \textbf{Target Value} & \textbf{Current Status} \\
Project Delay Reduction (\%) & Share of projects with timeline deviation greater than 10 percent reduced (quarter-over-quarter, sector-wide) & Automated milestone tracking, project dashboards, scenario simulator logs & Service 11 (Project Delay Early Warning), Dashboard Synthesizer & Public dashboard (RTI auto-publish), CAG audit, PMU review & 35 percent delays & 15 percent delays & 28 percent delays \\
Funding Acquisition Increase (\%) & Percentage and absolute growth in federal, donor, and PPP funding secured for eligible projects & Centralized grant tracker, proposal success rate database & Service 12 (Funding Gap Intelligence) & Finance ministry open data, donor transparency logs & 100 crore baseline & 150 crore target & 125 crore achieved \\
Compliance Score Improvement & Composite score across GDPR, HIPAA, RTI, CAG, and sectoral compliance audits & Automated compliance monitoring system, audit trail logs & Service 15 (Compliance Dashboard) & Public compliance reports, audit documentation & 70 percent compliance & 95 percent compliance & 82 percent compliance \\
\end{longtblr}

\end{document}`;

    // --- Apply Table Splitter ---
    console.log("\n🔧 Applying table splitter to LaTeX document...");

    const splitConfig = {
        maxCols: 5,
        captionSuffixA: " (Part 1)",
        captionSuffixB: " (Part 2)",
        forceQCols: true,
        convertTblrToLongtblr: true,
        longtableMinFrac: 0.06,
        debug: true,
        stickyCols: 1,
        captionSuffixFmt: " (Part {i})"
    };

    const processedLatex = splitWideTablesInLatex(originalLatex, splitConfig);

    console.log("\n📝 Writing processed LaTeX to file...");
    await fs.writeFile(texFilePath, processedLatex, "utf8");

    console.log("\n🔨 Compiling PDF with pdflatex...");
    const result = await runPdflatex(texFilePath, texDir, { runs });

    return {
        code: result.code,
        output: result.output,
        error: result.error,
        warnings: result.warnings,
        pdf: result.pdf,
        log: result.log,
        texPath: texFilePath,
        processedLatex: processedLatex
    };
}

// --- Run directly ---
(async () => {
    try {
        console.log("🚀 Starting Table Splitter PDF Test...");
        console.log("=" .repeat(80));

        const result = await runPdfWithTableSplitter(process.cwd());

        console.log("\n" + "=".repeat(80));
        console.log("✅ TEST COMPLETE!");
        console.log("=" .repeat(80));
        console.log(`📄 LaTeX file: ${result.texPath}`);
        console.log(`📕 PDF generated: ${result.pdf}`);
        console.log(`📊 Exit code: ${result.code}`);

        if (result.code === 0) {
            console.log("\n🎉 PDF successfully generated! Check the file:");
            console.log(`   ${result.pdf}`);
        } else {
            console.log("\n⚠️  PDF compilation had issues. Check logs:");
            console.log(`   ${result.log}`);
        }

    } catch (err) {
        console.error("\n❌ Error during test:", err);
        process.exit(1);
    }
})();
