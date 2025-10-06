import { spawn } from "child_process";
import fs from "fs/promises";
import path from "path";
import { constants } from "fs";

async function fileExists(filePath) {
    return await fs
        .access(filePath, constants.F_OK)
        .then(() => true)
        .catch(() => false);
}

function spawnWithTimeout(command, args, options, timeoutMs = 35000) {
    return new Promise((resolve, reject) => {
        const proc = spawn(command, args, options);
        let output = "";
        let error = "";
        let timedOut = false;
        const timeout = setTimeout(() => {
            timedOut = true;
            proc.kill("SIGKILL");
        }, timeoutMs);
        proc.stdout.on("data", (data) => (output += data.toString()));
        proc.stderr.on("data", (data) => (error += data.toString()));
        proc.on("error", reject);
        proc.on("close", (code) => {
            clearTimeout(timeout);
            if (timedOut) {
                return reject(new Error(`Process timed out after ${timeoutMs} ms`));
            }
            resolve({ code, output, error });
        });
    });
}

// --- Robust JSON block extractor from verbatim ---
function extractJsonBlocks(text) {
    const blocks = [];
    const verbatimRegex = /\\begin{verbatim}([\s\S]*?)\\end{verbatim}/g;
    let match;

    while ((match = verbatimRegex.exec(text)) !== null) {
        const raw = match[1].trim();

        // balance braces inside block
        let braceCount = 0;
        let buffer = "";
        let inside = false;
        for (const ch of raw) {
            if (ch === "{") {
                if (!inside) inside = true;
                braceCount++;
            }
            if (inside) buffer += ch;
            if (ch === "}") {
                braceCount--;
                if (braceCount === 0 && buffer) {
                    blocks.push(buffer.trim());
                    buffer = "";
                    inside = false;
                }
            }
        }
    }
    return blocks;
}

// --- Clean JSON: drop "Primary Source URL" and repair ---
function cleanJsonString(raw) {
    let cleaned = raw.replace(
        /"Primary\s*Source\s*URL"\s*:\s*"[^"]*",?/gi,
        ""
    );
    // remove dangling commas before closing brace/bracket
    cleaned = cleaned.replace(/,(\s*[}\]])/g, "$1");
    return cleaned;
}

export async function runStaticPdflatex(cwd, { runs = 2, timeout = 35000 } = {}) {
    const texFileName = "static.tex";
    const baseName = "static";
    const texFilePath = path.join(cwd, "files", texFileName);

    const texDir = path.dirname(texFilePath);
    const pdfPath = path.join(texDir, baseName + ".pdf");
    const outLogPath = path.join(texDir, "pdflatex-output.log");

    // --- Load your dataset (adapt to new structure) ---
    const data = [
        {
            content: `\\documentclass{article}
\\usepackage[a4paper,margin=1in,top=0.7in]{geometry}
\\usepackage{graphicx}
\\usepackage{subcaption}
\\usepackage{wrapfig}
\\usepackage{ragged2e}
\\usepackage{hyperref}
\\usepackage{amsmath, amssymb}
\\usepackage{tabularray}
\\usepackage{eso-pic}
\\newcommand{\\safeincludegraphics}[2][]{%
  \\IfFileExists{#2}{\\includegraphics[#1]{#2}}{}%
}
\\newcommand{\\SetContentBackground}[1]{%
  \\AddToShipoutPictureBG{%
    \\includegraphics[width=\\paperwidth,height=\\paperheight]{#1}%
  }%
}
\\newcommand{\\ClearBackground}{%
  \\ClearShipoutPictureBG
}
\\begin{document}
% === Auto Title Page ===
\\newgeometry{margin=0cm}
\\begin{titlepage}
  \\centering
  \\vspace*{0.4\\textheight}
  {\\Huge stock market analysis \\par}
  \\vspace{2cm}
  {\\Large 2025-09-25 \\par}
\\end{titlepage}
\\restoregeometry
% === End Title Page ===


% === Auto Table of Contents ===
\\clearpage
\\phantomsection
\\tableofcontents
\\vspace*{\\fill}
\\clearpage
% === End TOC ===


\\setlength{\\parskip}{1em}
\\setlength{\\parindent}{0pt}
\\justifying

\\section{Stock Market Overview: 2025 Context and Trends}

As of September 2025, the global stock market landscape is characterized by heightened volatility, shifting investor sentiment, and a recalibration of growth expectations following the robust gains of the previous two years. The S\\&P 500 and Dow Jones Industrial Average, two of the most widely tracked indices, have both experienced significant fluctuations throughout the year, reflecting the complex interplay of macroeconomic forces, policy developments, and technological advancements.

\\subsection{Current Trends and Performance of Major Indices}

The S\\&P 500 entered 2025 with strong momentum, building on double-digit returns from 2023 and 2024. However, the trajectory for this year has been notably more muted. Most major investment firms project single-digit returns for the S\\&P 500, with year-end targets ranging between 5,600 and 6,100 points. Notably, Goldman Sachs revised its forecast downward to 5,700, while JPMorgan and UBS set targets at 6,000 and 6,600, respectively. As of September 2025, the S\\&P 500 is up approximately 12--13\\% year-to-date, yet the forward price-to-earnings (P/E) ratio remains elevated at around 22.5, the highest since the dot-com era.

The Dow Jones Industrial Average has mirrored this volatility, with pronounced swings driven by trade policy uncertainty and macroeconomic headwinds. In April 2025, the Dow fell 3.2\\% for the month, briefly entering bear market territory before rebounding on speculation of tariff pauses. Such episodes have underscored the market's sensitivity to geopolitical developments and policy signals, with the index experiencing sharp intraday moves---including drops exceeding 1,000 points---before recovering as investor sentiment shifted.

\\begin{figure}[htbp]
    \\centering
    \\safeincludegraphics[width=0.9\\textwidth]{visual/visual_50493b7c-2a40-48b6-b975-2d3b60021383.png}
    \\caption{Projected performance trends of major stock indices (S\\&P 500, Dow Jones) for 2025, highlighting key periods of volatility and shifts in investor sentiment from January to September 2025.}
    \\label{fig:stock-market-trends-2025}
\\end{figure}

\\subsection*{Key Drivers and Challenges}

Several pivotal factors are shaping the market environment in 2025:

\\begin{itemize}
    \\item \\textbf{Technological Advancements:} The ongoing boom in artificial intelligence (AI) and digital productivity continues to drive earnings growth, particularly among mega-cap technology companies. This sector remains a central engine of market capitalization expansion and investor optimism.
    \\item \\textbf{Economic Conditions:} Persistent inflationary pressures---exacerbated by new tariffs---and signs of labor market cooling have introduced uncertainty. Elevated valuations, with the S\\&P 500's forward P/E ratio near cycle highs, raise concerns about sustainability and potential corrections.
    \\item \\textbf{Volatility and Sentiment:} 2025 has been marked by whiplash'' in investor sentiment. Bearish sentiment spiked to 43.2\\% in August, only to be followed by a rebound in optimism to 41.7\\% in September. These swings reflect broader uncertainty but also suggest that contrarian opportunities may emerge as cash is redeployed during periods of pessimism.
    \\item \\textbf{Market Breadth:} While mega-cap tech stocks continue to lead, there is growing interest in small-cap and value stocks, which remain undervalued relative to historical norms. This diversification may provide resilience against sector-specific shocks.
\\end{itemize}

\\subsection*{Market Capitalization and Participation}

Despite increased volatility, overall market capitalization has continued to expand, albeit at a slower pace than in previous years. The third year of the current bull market cycle is typically associated with more modest returns, and 2025 appears to be following this historical pattern. Broad market participation has improved, with sectors beyond technology---including industrials and financials---showing signs of renewed investor interest.

\\subsection*{Outlook and Thematic Connections}

Looking ahead, the consensus among analysts is that 2025 represents a \\pause'' year: positive but subdued returns, greater volatility, and heightened sensitivity to macroeconomic and policy developments. The interplay between technological innovation (particularly AI) and evolving economic conditions will be critical in shaping market dynamics. These themes---the impact of AI and broader economic forces---will be explored in detail in the subsequent sections, providing a comprehensive analysis of their influence on market structure, performance, and investor strategy.

\\subsection{1.1 Impact of Artificial Intelligence on the Stock Market}

Artificial intelligence (AI) has emerged as the central force reshaping the global stock market in 2025, fundamentally altering trading strategies, market prediction methodologies, and risk management frameworks. The rapid proliferation of AI technologies has not only propelled major indices---such as the S\\&P 500, which surpassed 6,500 points largely due to AI-driven gains among the "Magnificent Seven" tech stocks---but also introduced new paradigms for both institutional and retail investors.

\\subsubsection*{AI-Driven Trading Strategies}

AI-powered algorithmic trading has become the dominant approach in financial markets, with the global algorithmic trading market valued at approximately \\$18.5 billion in 2025. Machine learning and deep learning models now underpin the majority of high-frequency and quantitative trading strategies, enabling the analysis and execution of trades at speeds and scales unattainable by human traders. These systems leverage vast datasets---including historical prices, real-time order books, news sentiment, and alternative data sources such as social media and satellite imagery---to identify patterns and execute trades within milliseconds.

Retail participation in AI-enabled trading has surged, with automated expert advisors and robo-advisors narrowing the gap between institutional and individual investors. In 2025, retail traders represent 43.1\\% of the algorithmic trading market share, reflecting the democratization of advanced trading tools. North America remains the leading region, accounting for 39.7\\% of global market activity, while cloud-based trading platforms and expansion into alternative asset classes (e.g., cryptocurrencies, tokenized assets) further broaden market accessibility.

\\begin{figure}[htbp]
    \\centering
    \\safeincludegraphics[width=0.9\\textwidth]{visual/visual_7de09677-a1e2-4982-8450-101638aa6884.png}
    \\caption{Adoption rate of AI technologies in stock market trading strategies for 2025, comparing algorithmic trading, predictive analytics, and portfolio management tools.}
    \\label{fig:ai-adoption-stock-market-2025}
\\end{figure}

\\subsubsection*{Predictive Analytics and Market Forecasting}

AI-driven predictive analytics have revolutionized market forecasting. The U.S. predictive AI market is valued at \\$295.7 million in 2025, with a projected compound annual growth rate (CAGR) of 16.8\\% through 2034. Advanced machine learning algorithms, including long short-term memory (LSTM) neural networks and ensemble models, process millions of data points to forecast price movements, volatility spikes, and sector rotations.

AI-powered hedge funds are outperforming traditional funds, delivering returns nearly triple the global industry average. Some AI systems achieve up to 80\\% accuracy in stock price predictions, particularly when leveraging alternative data and sentiment analysis. However, accuracy varies by method: while time series forecasting often approaches 50\\% accuracy (akin to random guessing), sentiment analysis---especially in cryptocurrency markets---can reach 66\\% accuracy, highlighting the importance of data diversity and model selection.

\\subsubsection*{AI in Portfolio Management and Risk Assessment}

Portfolio management has been transformed by AI integration. Automated portfolio optimization tools use real-time analytics to rebalance holdings, manage risk exposure, and dynamically adjust asset allocations based on evolving market conditions. AI-driven risk assessment models evaluate credit, liquidity, and systemic risks by continuously monitoring market signals and stress-testing portfolios against a range of scenarios.

The global AI predictive analytics sector is expected to reach \\$50.87 billion by 2029, underscoring the scale and influence of these technologies in investment decision-making. AI-powered platforms provide objective, data-driven recommendations, mitigating emotional bias and cognitive limitations inherent in human judgment.

\\subsubsection*{Opportunities and Risks of AI Integration}

\\textbf{Opportunities:}
\\begin{itemize}
    \\item \\textbf{Increased Efficiency:} AI systems process and analyze vast datasets in real time, enabling faster and more informed trading decisions.
    \\item \\textbf{Enhanced Decision-Making:} Objective, data-driven insights reduce behavioral biases and improve portfolio outcomes.
    \\item \\textbf{Market Democratization:} Widespread availability of AI-powered tools narrows the gap between institutional and retail investors.
    \\item \\textbf{Superior Performance:} AI hedge funds and trading platforms consistently outperform traditional approaches, with some achieving industry-leading returns.
\\end{itemize}

\\textbf{Risks:}
\\begin{itemize}
    \\item \\textbf{Over-Reliance on Algorithms:} Excessive dependence on AI models can amplify losses during unforeseen market events, as algorithms may fail to adapt to black swan scenarios.
    \\item \\textbf{Systemic Errors and Market Instability:} Correlated trading behaviors among AI systems increase concentration risk and can trigger flash crashes or market shocks.
    \\item \\textbf{Bias and Ethical Concerns:} AI models trained on historical data may perpetuate market biases or create unintended distortions.
    \\item \\textbf{Technical Vulnerabilities:} Overfitting, adversarial learning, and LLM hallucinations can lead to erroneous trading signals and increased regulatory scrutiny.
\\end{itemize}

The integration of AI into the stock market in 2025 presents a dual-edged transformation: while opportunities for efficiency, performance, and democratization abound, significant risks related to stability, ethics, and systemic resilience must be actively managed. The subsequent summary subsection (1.1.1) will consolidate these insights, providing a holistic perspective on AI's evolving role in shaping the future of financial markets.
\\end{document}`
        }
    ];

    const jsonObjects = [];

    for (const item of data) {
        if (!item?.content) continue;

        const blocks = extractJsonBlocks(item.content);
        for (let raw of blocks) {
            raw = cleanJsonString(raw);
            try {
                const parsed = JSON.parse(raw);
                jsonObjects.push(parsed);
            } catch {
                // fallback: keep as raw string if parsing fails
                jsonObjects.push(raw);
            }
        }
    }

    console.log("✅ Extracted JSON count:", jsonObjects.length);

    // Write all JSON to static.json
    await fs.mkdir(texDir, { recursive: true });
    await fs.writeFile(
        path.join(texDir, "static.json"),
        JSON.stringify(jsonObjects, null, 2),
        "utf8"
    );

    // --- Build LaTeX ---
    const preamble = `
\\documentclass{article}
\\usepackage{listings}
\\usepackage{xcolor}
\\lstset{
  breaklines=true,
  breakatwhitespace=false,
  basicstyle=\\ttfamily\\small,
  columns=fullflexible,
  frame=single,
  xleftmargin=0.5cm,
  xrightmargin=0.5cm
}
\\begin{document}
`;

    const listingsBlocks = jsonObjects
        .map((obj) => {
            const jsonStr =
                typeof obj === "string" ? obj : JSON.stringify(obj, null, 2);
            return `\\begin{lstlisting}[language=json]\n${jsonStr}\n\\end{lstlisting}`;
        })
        .join("\n\n");

    const endDoc = "\n\\end{document}";
    const staticLatex = preamble + listingsBlocks + endDoc;

    await fs.writeFile(texFilePath, staticLatex, "utf8");

    // --- Run xelatex ---
    let allOutput = "";
    let allError = "";
    let result;

    for (let i = 0; i < runs; i++) {
        result = await spawnWithTimeout(
            "xelatex",
            ["-interaction=nonstopmode", texFileName],
            { cwd: texDir },
            timeout
        );
        allOutput += result.output;
        allError += result.error;
    }

    await fs.writeFile(outLogPath, allOutput + "\n" + allError);

    const pdfGenerated = await fileExists(pdfPath);
    if (!pdfGenerated) {
        throw new Error(
            `pdflatex failed to produce PDF.\nExit Code: ${result?.code}\nErrors:\n${allError}`
        );
    }

    return {
        code: result.code,
        output: allOutput,
        error: allError,
        pdf: pdfPath,
        log: outLogPath,
    };
}

// --- Run directly ---
(async () => {
    try {
        const result = await runStaticPdflatex(process.cwd());
        console.log("✅ PDF generated at:", result.pdf);
    } catch (err) {
        console.error("❌ Error:", err);
    }
})();
