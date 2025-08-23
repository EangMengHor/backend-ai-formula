import { runPdflatex } from '../renderPdf.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ========================================
// ENTER YOUR LATEX CODE HERE
// ========================================
const data = [
  {
    "content": "\\documentclass{article}\n\\usepackage[a4paper,margin=1in,top=0.7in]{geometry}\n\\usepackage{graphicx}\n\\usepackage{subcaption}\n\\usepackage{wrapfig}\n\\usepackage{ragged2e}\n\\usepackage{tabularray}\n\\usepackage{hyperref}\n\\usepackage{amsmath, amssymb}\n\\begin{document}\n\\setlength{\\parskip}{1em}\n\\setlength{\\parindent}{0pt}\n\\justifying\n\nThis report provides a comprehensive overview of the current state of major USA stocks, with a particular focus on the constituents of the S\\&P 500 and NASDAQ 100 indices as of the latest available data up to August 23, 2025. The primary objective is to equip institutional and individual investors with timely, actionable intelligence grounded in rigorous data analysis and advanced methodologies.\n\nLeveraging cutting-edge frameworks such as Quantum Asset Segmentation and cross-domain inference, this document delves into sectoral trends, behavioral market patterns, and institutional positioning. These analytical tools enable a nuanced understanding of the forces shaping equity markets, facilitating the identification of emerging opportunities and latent risks across diverse industry groups.\n\nThe structure of this report is designed for clarity and utility. It begins with tabulated stock price data for major index constituents, followed by expert commentary that contextualizes recent market movements. Subsequent sections provide actionable insights, highlight sector-specific risk signals, and present scenario analyses to support robust investment decision-making. All data are sourced from authoritative financial platforms, with explicit attributions included to ensure full transparency and traceability.\n\nThis professional, data-driven report aims to serve as a reliable resource for investors seeking to navigate the complexities of the US equity landscape. The following sections will present detailed stock price tables and in-depth analytical perspectives, establishing a foundation for informed portfolio strategies.",
    "isLoading": false,
    "isCompleted": true,
    "sectionInfo": "- section: Introduction to Major USA Stocks Report\n- instruction: Begin the 2-page report with a concise introduction that outlines the purpose and scope. Clearly state that this report covers current stock prices for major USA stocks, specifically constituents of the S&P 500 and NASDAQ 100, as of the latest available data up to August 23, 2025. Emphasize the integration of advanced analytical frameworks like Quantum Asset Segmentation and cross-domain inference to provide insights into sector trends, behavioral patterns, and institutional positioning. Highlight the report's structure, noting that it includes tabulated data, commentary, actionable insights, risk signals, and scenario analysis. Mention that all data is sourced from authoritative financial platforms, with attributions provided for transparency. Set the tone for a professional, data-driven document aimed at supporting investment decision-making. Ensure the introduction is brief (approximately 150-200 words) to fit within the 2-page limit, and transition smoothly by indicating that the following sections will dive into detailed stock price data and analytical insights. Avoid any conclusive language, keeping the content open for further development by the next agent.\n- is continuation: false\n- previous summary: N/A\n- next agent note: Do NOT summarize or conclude—leave open for the next agent to continue with detailed stock price data and analysis.",
    "visualization": {
      "description": "not",
      "numOfVisualization": 0
    },
    "internetSearch": [
      "Latest S&P 500 and NASDAQ 100 stock prices as of August 2025",
      "Current sector trends and institutional positioning for major USA stocks"
    ]
  },
  {
    "content": "\\section*{Stock Price Data and Sector Overview}\n\\vspace{0.5em}\n\n\\begin{longtblr}[\n  caption = {Table With Wrapped Text and Borders},\n  label   = {tab:example}\n]{\n  colspec = {|p{3cm}|p{2cm}|p{2cm}|p{3cm}|p{3.5cm}|},\n  hlines\n}\n\\textbf{Company Name} & \\textbf{Ticker Symbol} & \\textbf{Current Price (USD)} & \\textbf{Sector} & \\textbf{Source Attribution} \\\\\nApple & AAPL & 227.76 (Aug 22, 2025) & Technology & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nAmazon & AMZN & 228.84 (Aug 22, 2025) & Consumer Discretionary & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nMeta Platforms & META & 754.79 (Aug 22, 2025) & Communication Services & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nBroadcom & AVGO & 294.00 (Aug 22, 2025) & Technology & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nAlphabet & GOOGL & 206.09 (Aug 22, 2025) & Communication Services & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nTesla & TSLA & 340.01 (Aug 22, 2025) & Consumer Discretionary & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nJPMorgan Chase & JPM & 296.24 (Aug 22, 2025) & Financials & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nWalmart & WMT & 96.83 (Aug 22, 2025) & Consumer Staples & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nOracle & ORCL & 236.37 (Aug 22, 2025) & Information Technology & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\nVisa & V & 350.04 (Aug 22, 2025) & Financials & tradingeconomics\\hyperref[ref1]{[tradingeconomics]} \\\\\n\\end{longtblr}\n\n\\vspace{0.5em}\n\nThe table above presents a cross-section of major U.S. stocks from the S\\&P 500 and NASDAQ 100 indices, reflecting prices as of August 22, 2025\\hyperref[ref1]{[tradingeconomics]}. Technology giants such as Apple, Amazon, and Meta Platforms continue to anchor the market, with Apple trading at \\$227.76 and Meta at an impressive \\$754.79 per share. Notably, Nvidia (not shown due to data constraints) and other AI/semiconductor leaders have driven sector-wide gains, propelling the S\\&P 500 to record highs\\hyperref[ref2]{[certuity]}\\hyperref[ref3]{[morningstar]}. The Technology sector's dominance is further underscored by Broadcom and Oracle, both exhibiting robust price levels and benefiting from surging demand in AI and cloud infrastructure.\n\nIn the Financials sector, JPMorgan Chase and Visa highlight continued investor confidence, with JPMorgan at \\$296.24 and Visa at \\$350.04. However, the sector faces valuation headwinds, as the ratio of overvalued to undervalued financial stocks stands at 3:1\\hyperref[ref3]{[morningstar]}. This overvaluation, coupled with labor market softening and heightened interest rate sensitivity, signals a need for caution among portfolio managers\\hyperref[ref4]{[morganstanley]}\\hyperref[ref5]{[carnegieinvest]}.\n\nConsumer Discretionary and Staples are represented by Amazon and Walmart, respectively. Amazon's price of \\$228.84 reflects its continued leadership in e-commerce and cloud services, while Walmart's \\$96.83 underscores the defensive appeal of staples amid market volatility.\n\n\\textbf{Actionable Insights:}\n\\begin{itemize}\n    \\item \\textbf{Technology:} Given the outsized influence of mega-cap tech stocks, consider diversifying exposure within the sector to mitigate concentration risk. Monitor earnings reports closely, as elevated valuations increase downside risk if growth disappoints\\hyperref[ref3]{[morningstar]}.\n    \\item \\textbf{Financials:} Rebalance portfolios to reduce overweight positions in overvalued financials. Pay attention to macroeconomic indicators such as payroll trends and bond yields, which may foreshadow sector corrections\\hyperref[ref4]{[morganstanley]}.\n    \\item \\textbf{Consumer Sectors:} Defensive names like Walmart provide stability during periods of heightened volatility, while discretionary leaders like Amazon offer growth but are more sensitive to shifts in consumer sentiment.\n\\end{itemize}\n\nApplying Quantum Asset Segmentation, institutional flows appear increasingly defensive in non-tech sectors, while retail participation remains elevated in high-momentum technology names. This behavioral divergence may amplify volatility if macro or policy shocks emerge.\n\nThe following section will expand on scenario analysis and broader market implications, delving deeper into sectoral interdependencies and forward-looking risk assessments.\n\n\\clearpage\n\\centerline{***}\n\\section*{References}\n\\begin{enumerate}\n  \\item \\hypertarget{ref1}{}tradingeconomics. Retrieved from \\href{https://tradingeconomics.com/united-states/stock-market}{tradingeconomics.com}\n  \\item \\hypertarget{ref2}{}certuity. Retrieved from \\href{https://certuity.com/insights/us-stocks-august-2025/}{certuity.com}\n  \\item \\hypertarget{ref3}{}morningstar. Retrieved from \\href{https://www.morningstar.com/stocks/august-2025-stock-market-outlook-where-we-see-investing-opportunities}{morningstar.com}\n  \\item \\hypertarget{ref4}{}morganstanley. Retrieved from \\href{https://www.morganstanley.com/insights/articles/us-stock-market-risks-2025-stocks-rally}{morganstanley.com}\n  \\item \\hypertarget{ref5}{}carnegieinvest. Retrieved from \\href{https://blog.carnegieinvest.com/monthly-market-commentary-august-2025}{carnegieinvest.com}\n\\end{enumerate}",
    "isLoading": false,
    "isCompleted": true,
    "sectionInfo": "- section: Stock Price Data and Sector Overview\n- instruction: Present a detailed overview of current stock prices for a representative sample of major USA stocks from the S&P 500 and NASDAQ 100 indices, ensuring data is as current as possible up to August 23, 2025. Organize the data in a clear, structured table format, including columns for Company Name, Ticker Symbol, Current Price (USD), Sector, and Source Attribution (e.g., Yahoo Finance, Bloomberg). Due to space constraints in a 2-page report, select 10-15 key stocks across diverse sectors (e.g., Technology, Finance, Healthcare) to highlight significant players. Accompany the table with a brief commentary (200-250 words) discussing notable price movements, sector trends, and any immediate risk signals derived from the data. Leverage frameworks like Quantum Asset Segmentation to infer institutional positioning or behavioral patterns where relevant, ensuring the analysis is accessible yet insightful for professional readers. Include at least one actionable insight per highlighted sector based on the latest market dynamics. Ensure all price data is attributed to authoritative sources, with placeholders for real-time data if exact figures are unavailable (e.g., 'Latest price as per [Source] on [Date]'). Transition to the next section by noting that deeper scenario analysis and broader market implications will follow, maintaining an open-ended tone for the next agent to build upon.\n- is continuation: true\n- previous summary: The introduction outlined the report's purpose, scope, and analytical approach for covering major USA stocks.\n- next agent note: Do NOT summarize or conclude—leave open for the next agent to provide scenario analysis and broader market insights.",
    "visualization": {
      "description": "Create a table visualizing stock price data for 10-15 key stocks from the S&P 500 and NASDAQ 100, including columns for Company Name, Ticker Symbol, Current Price (USD), Sector, and Source Attribution. Ensure the table is clear and professionally formatted for easy readability within the 2-page report limit.",
      "numOfVisualization": 1
    },
    "internetSearch": [
      "Current stock prices for top S&P 500 and NASDAQ 100 companies as of August 2025",
      "Sector trends and risk signals for major USA stocks in Technology, Finance, and Healthcare"
    ]
  }
]
const latexCode = data.map(i => i.content).join('\n\n -- \n\n');

// ========================================
// PDF GENERATION FUNCTION
// ========================================
async function generatePdf() {
    try {
        console.log('🚀 Starting PDF generation...');

        // Create output directory if it doesn't exist
        const outputDir = path.join(__dirname, 'output');
        await fs.mkdir(outputDir, { recursive: true });

        // Write LaTeX code to .tex file
        const texFileName = 'test-document.tex';
        const texFilePath = path.join(outputDir, texFileName);

        console.log(`📝 Writing LaTeX code to: ${texFilePath}`);
        await fs.writeFile(texFilePath, latexCode, 'utf8');

        // Generate PDF using renderPdf.js function
        console.log('⚙️  Running pdflatex...');
        const result = await runPdflatex(texFilePath, outputDir, {
            runs: 2,
            timeout: 35000
        });

        console.log('✅ PDF generation completed successfully!');
        console.log(`📄 PDF file: ${result.pdf}`);
        console.log(`📋 Log file: ${result.log}`);

        if (result.warnings && result.warnings.length > 0) {
            console.log('⚠️  Warnings:');
            result.warnings.forEach(warning => console.log(`   ${warning}`));
        }

        // Check if PDF file exists and show its size
        try {
            const stats = await fs.stat(result.pdf);
            console.log(`📊 PDF file size: ${(stats.size / 1024).toFixed(2)} KB`);
        } catch (err) {
            console.log('❌ Could not get PDF file stats');
        }

        console.log(`\n🎉 Success! Your PDF has been generated at:\n${result.pdf}`);

    } catch (error) {
        console.error('❌ Error generating PDF:');
        console.error(error.message);

        if (error.message.includes('pdflatex')) {
            console.log('\n💡 Troubleshooting tips:');
            console.log('1. Make sure xelatex is installed (part of TeX Live or MiKTeX)');
            console.log('2. Check that xelatex is in your system PATH');
            console.log('3. Verify your LaTeX syntax is correct');
            console.log('4. Check the log files for detailed error information');
        }
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Function to clean up generated files (optional)
async function cleanup() {
    try {
        const outputDir = path.join(__dirname, 'output');
        await fs.rm(outputDir, { recursive: true, force: true });
        console.log('🧹 Cleaned up generated files');
    } catch (err) {
        console.log('⚠️  Could not clean up files:', err.message);
    }
}

// Function to show help
function showHelp() {
    console.log(`
📖 LaTeX PDF Generator Help
===========================

To use this tool:

1. Edit the 'latexCode' variable above with your LaTeX content
2. Run: node showPdf.js
3. Your PDF will be generated in the 'output' folder

Available commands:
- node showPdf.js          : Generate PDF from LaTeX code
- node showPdf.js clean    : Clean up generated files
- node showPdf.js help     : Show this help message

The generated files will be saved in: ${path.join(__dirname, 'output')}

LaTeX Tips:
- Use double backslashes (\\\\) for line breaks in math mode
- Escape special characters properly
- Make sure to include necessary packages in your preamble
    `);
}

// ========================================
// MAIN EXECUTION
// ========================================
async function main() {
    const args = process.argv.slice(2);

    if (args.includes('help') || args.includes('-h') || args.includes('--help')) {
        showHelp();
        return;
    }

    if (args.includes('clean')) {
        await cleanup();
        return;
    }

    // Default action: generate PDF
    await generatePdf();
}

// Run the main function
main().catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
});