import { splitWideTablesInLatex } from "../../src/services/docGenModule/splitTableInTwo.js";

// Test 1: Table with many columns (8+ columns) - Tests content shrinking issue
const largeTable1 = String.raw`
\begin{longtblr}[
    caption = {Key Monitoring and Evaluation Metrics for 100 Ultra-Premium Services in Mizoram},
    label = {tbl:monitoring-metrics}
]{
    colspec = {|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|},
    width = \textwidth,
    rowhead = 1,
    hlines, vlines
}
\textbf{Metric/Indicator} & \textbf{Definition/Measurement Approach} & \textbf{Data Source/Collection Linkages} & \textbf{Service Linkages} & \textbf{Transparency/Compliance Use In} \\
Project Delay Reduction (\%) & Share of projects with timeline deviation >10\% reduced (quarter-over-quarter, sector-wide) & Automated milestone tracking, project dashboards, scenario simulator logs & Service 11 (Project Delay Early Warning), Dashboard MCE Dashboard Synthesizer) & Public dashboard (RTI auto-publish), CAG audit, PMU review \\
Funding Acquisition Increase (\%) & Percentage and absolute growth in federal, donor, and PPP funding secured for eligible projects & Centralized grant tracker, proposal success rate DB & Service 12 (Funding Gap Intelligence) & Finance ministry open data, donor transparency logs \\
\end{longtblr}
`;

// Test 2: Table with 10 columns - Tests content erased issue
const largeTable2 = String.raw`
\begin{longtblr}[
    caption = {Disaster Resilience Outcomes in Mizoram's Key Infrastructure Projects (2016–2025) (Continued)},
    label = {tbl:disaster-resilience}
]{
    colspec = {|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|Q[1,l]|},
    width = \textwidth,
    rowhead = 1,
    hlines, vlines
}
\textbf{Project/Infrastructure} & \textbf{Location/Operational Risk Evaluation} & \textbf{Hazard/Exposure Gaps/Failures (2016-2019)} & \textbf{Hazard Types (post-2019 inclusive)} & \textbf{Historical Data} & \textbf{Recent Events} & \textbf{Mitigation Steps} & \textbf{Current Status} & \textbf{Compliance Level} & \textbf{Recommendations} \\
Urban Flood Desilting (Aizawl, Lunglei, Champhai) & Aizawl-Lunglei-Champhai silt-choked streams (JVMR compliance: seasonal) & Monsoon drainage bottlenecks drainage at disaster-prone points & Localized seasonal heavy floods (2016-2024) & Silt-deposits recorded; historical back-logs & Cloudburst (2021) caused damages & De-silting at regular intervals; pre-monsoonal channel back-logs & 2025 target 100% clear & JVMR 70-85\% (incomplete Sedimentation forecasting forecasting forecasting forecasting forecasting) & Standard drainage systems; sedimentation modeling adaptation stormwater integration; restoration forecasting forecasting forecasting forecasting forecasting forecasting forecasting \\
Horizontal Road Slope Upgradation to Seismic & Western Mizoram roads seismic upgradation linked to seismic retrofits (2018-2025) & Still Sub-standard; subsuboptimal multi-layered con-; lackluster multi-layered multi-risk hazard blocked; multi-risk hazard sedimentation hazard sedimentation sedimentation con & High Con Multi-risk hazard hazard \\
\end{longtblr}
`;

// Test 3: Table with varied column content lengths - Tests uneven splitting issue
const largeTable3 = String.raw`
\begin{longtblr}[
    caption = {Ultra-Premium Digital Services for Mizo Government Execution (Services 91–100): Digital Transformation and Data-Driven Governance (Continued)},
    label = {tbl:digital-services}
]{
    colspec = {|Q[1,l]|Q[1,l]|Q[2,l]|Q[3,l]|Q[2,l]|},
    width = \textwidth,
    rowhead = 1,
    hlines, vlines
}
\textbf{Service Title} & \textbf{Result / Operational Input Format} & \textbf{Page-Plat-form Prompt} & \textbf{Usage Intent/Compliance} \\
Integrated Beneficiary Social Audit Visualizer & Aggregated, validated, and privacy-protected audit trail of all direct beneficiaries for every project, with demographic/geographic/equity grouping & Beneficiary database; all infrastructure/procurement programs; audit logs, social ADPC, and user feedback & Visualize Powers social trust, pre-serve/procure/programs benefit-beneficiation-driven mapping, auto-documents audit/compliance, ensures Data Bill and ARCF compliance \\
\end{longtblr}
`;

// Test 4: Cross-Border Infrastructure table - Tests complex splitting
const largeTable4 = String.raw`
\begin{longtblr}[
    caption = {Key Opportunities and Challenges for Cross-Border Infrastructure in Mizoram (2026–2030)},
    label = {tbl:cross-border}
]{
    colspec = {|Q[1,l]|Q[1,l]|Q[2,l]|Q[2,l]|Q[1,l]|Q[1,l]|Q[1,l]|},
    width = \textwidth,
    rowhead = 1,
    hlines, vlines
}
\textbf{Corridor/Initiative} & \textbf{Primary/Risk Category} & \textbf{Ultra-Premium Service} & \textbf{Opportunity} & \textbf{Challenge} & \textbf{Status} & \textbf{Priority} \\
Kaladan Multimodal Transit & Multi-Track/Disaster/Infrastructure & Trans-India-Myanmar/Disaster Area/Trans-infrastructural-connectivity by sector ~7100-inch kilometre up to 41\% International vessel-velocity, local gain expansions ex-ports to ASEAN & Cross-Border/Disaster-Infra-stru Infrastructure-Expansion by sector-Kaladan ~7100-inch Zofring complexity-related Multi-risk catastrophe Disaster-infrastructure-security, investor, Reverse-Vector International Bangladesh & Planning & High \\
\end{longtblr}
`;

console.log("🧪 Testing Table Splitter with Multiple Large Tables\n");
console.log("=" .repeat(80));

// Test Configuration
const config = {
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

// Run Tests
console.log("\n📊 TEST 1: Monitoring Metrics Table (6 columns)");
console.log("-".repeat(80));
const result1 = splitWideTablesInLatex(largeTable1, config);
console.log("✅ Result length:", result1.length, "characters");
console.log("Parts generated:", (result1.match(/\\begin{longtblr}/g) || []).length);

console.log("\n📊 TEST 2: Disaster Resilience Table (10 columns)");
console.log("-".repeat(80));
const result2 = splitWideTablesInLatex(largeTable2, config);
console.log("✅ Result length:", result2.length, "characters");
console.log("Parts generated:", (result2.match(/\\begin{longtblr}/g) || []).length);

console.log("\n📊 TEST 3: Digital Services Table (5 columns with varied content)");
console.log("-".repeat(80));
const result3 = splitWideTablesInLatex(largeTable3, config);
console.log("✅ Result length:", result3.length, "characters");
console.log("Parts generated:", (result3.match(/\\begin{longtblr}/g) || []).length);

console.log("\n📊 TEST 4: Cross-Border Infrastructure Table (7 columns)");
console.log("-".repeat(80));
const result4 = splitWideTablesInLatex(largeTable4, config);
console.log("✅ Result length:", result4.length, "characters");
console.log("Parts generated:", (result4.match(/\\begin{longtblr}/g) || []).length);

console.log("\n" + "=".repeat(80));
console.log("🎉 All tests completed!\n");

// Output results for inspection
console.log("\n📄 DETAILED OUTPUT - TEST 1:\n");
console.log(result1);

console.log("\n📄 DETAILED OUTPUT - TEST 2:\n");
console.log(result2);

console.log("\n📄 DETAILED OUTPUT - TEST 3:\n");
console.log(result3);

console.log("\n📄 DETAILED OUTPUT - TEST 4:\n");
console.log(result4);
