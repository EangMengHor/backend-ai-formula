import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { constants } from 'fs';

async function fileExists(filePath) {
    return await fs
        .access(filePath, constants.F_OK)
        .then(() => true)
        .catch(() => false);
}

function spawnWithTimeout(command, args, options, timeoutMs = 35000) {
    return new Promise((resolve, reject) => {
        const proc = spawn(command, args, options);
        let output = '';
        let error = '';
        let timedOut = false;
        const timeout = setTimeout(() => {
            timedOut = true;
            proc.kill('SIGKILL');
        }, timeoutMs);
        proc.stdout.on('data', (data) => {
            output += data.toString();
        });
        proc.stderr.on('data', (data) => {
            error += data.toString();
        });
        proc.on('error', reject);
        proc.on('close', (code) => {
            clearTimeout(timeout);
            if (timedOut) {
                return reject(new Error(`Process timed out after ${timeoutMs} ms`));
            }
            resolve({ code, output, error });
        });
    });
}

// --- NEW: same as runPdflatex but uses static LaTeX string ---
export async function runStaticPdflatex(cwd, { runs = 2, timeout = 35000 } = {}) {
    const texFileName = 'static.tex';
    const baseName = 'static';
    const texFilePath = path.join(cwd, 'files/' + texFileName);

    // ⬇️ IMPORTANT: use texDir like original code
    const texDir = path.dirname(texFilePath);
    const logPath = path.join(texDir, baseName + '.log');
    const pdfPath = path.join(texDir, baseName + '.pdf');
    const outLogPath = path.join(texDir, 'pdflatex-output.log');

    // ✨ Static LaTeX stringc
    const data = [
  {
    "content": "\n\\documentclass{article}\n\\usepackage[margin=0.5cm]{geometry}\n\\usepackage{graphicx}\n\\usepackage{subcaption}\n\\usepackage{wrapfig}\n\\usepackage{ragged2e}\n\\usepackage{hyperref}\n\\usepackage{amsmath, amssymb}\n\\usepackage{tabularray}\n\\usepackage{eso-pic}   % for full-page background images\n\n% --- Safe graphics ---\n\\newcommand{\\safeincludegraphics}[2][]{%\n  \\IfFileExists{#2}{\\includegraphics[#1]{#2}}{}%\n}\n\n% --- Background helpers ---\n\\newcommand{\\SetContentBackground}[1]{%\n  \\AddToShipoutPictureBG{%\n    \\IfFileExists{#1}{\\includegraphics[width=\\paperwidth,height=\\paperheight]{#1}}{}%\n  }%\n}\n\\newcommand{\\ClearBackground}{%\n  \\ClearShipoutPictureBG\n}\n\n\\begin{document}\n\\setlength{\\parskip}{1em}\n\\setlength{\\parindent}{0pt}\n\\justifying\n\n\n\\newgeometry{margin=0cm}\n\\begin{titlepage}\n  \\AddToShipoutPictureBG*{%\n    \\IfFileExists{frontCover_88261ae4-3bfd-4da7-bb9b-75bd878956a9.png}{%\n      \\includegraphics[width=\\paperwidth,height=\\paperheight]{frontCover_88261ae4-3bfd-4da7-bb9b-75bd878956a9.png}%\n    }{}%\n  }\n  \\centering\n  \\vspace*{0.6\\textheight}\n\\end{titlepage}\n\\restoregeometry\n\n\n% --- Apply content background for all following pages ---\n\n\\SetContentBackground{contentTheme_8e64713d-3d0f-4432-86e3-7eac9de1c9e7.png}\n\n\n\\section*{Introduction to Recent Bitcoin Activity}\n\nAs of August 27, 2025, Bitcoin continues to assert its significance as the preeminent decentralized digital asset, serving both as a store of value and a speculative vehicle in an era marked by pronounced global economic uncertainty. Amid persistent inflation concerns, shifting central bank policies, and heightened geopolitical tensions, Bitcoin's role in the financial landscape has become increasingly prominent. Investors and institutions alike are closely monitoring its performance as a barometer for risk appetite and as a hedge against traditional market volatility.\n\n\\begin{figure}[h!]\n    \\centering\n    \\includegraphics[width=0.85\\textwidth]{bitcoin_price_chart_aug2025.png}\n    \\caption{Bitcoin Price Movement, August 2025.}\n    \\label{fig:btc-price-aug2025}\n\\end{figure}\n\n\\textbf{Market Overview:} On August 27, 2025, Bitcoin's price stood at \\textbf{\\$111,440} (06:11 UTC), reflecting a modest decline of \\$333 or 0.30\\% from the previous session\\footnote{Source: tradingeconomics.com}. The 24-hour trading volume reached \\$23,367,104,436, with a total market capitalization of \\$2,217,607,690,368 and a circulating supply of 19.91 million BTC\\footnote{Source: coindesk.com}. Notably, the monthly price change reveals a 5.51\\% decrease over the last four weeks, while the annual gain remains robust at 88.37\\footnote{Source: tradingeconomics.com}.\n\n\\textbf{Macro Environment:} The current macroeconomic backdrop is characterized by uncertainty surrounding US Federal Reserve policy, particularly in anticipation of potential rate cuts following the latest Consumer Price Index (CPI) release, which showed July headline inflation at 2.9\\% and core inflation at 3.0\\footnote{Source: cryptodnes.bg}. The Jackson Hole Symposium in late August has further amplified market volatility, as investors parse central bank commentary for signals on future monetary tightening or easing\\footnote{Source: blog.mexc.com}. Additionally, surges in energy prices and ongoing regulatory developments—such as the Ripple v. SEC case—have contributed to a complex and dynamic environment for crypto assets\\footnote{Source: collegian.com, cryptodnes.bg}.\n\n\\textbf{Market Sentiment and Microstructure:} Sentiment indicators for August 2025 reveal a market leaning slightly bearish, with 60\\% of participants expressing caution versus 40\\% bullishness, and a Fear \\& Greed Index reading of 48 (neutral)\\footnote{Source: changelly.com}. Whale and institutional activity has been particularly notable: major entities have rotated capital from Bitcoin to Ethereum, with a single whale liquidating \\$2 billion in BTC to purchase ETH\\footnote{Source: ig.com}. Spot ETF flows recorded net outflows of \\$1.2 billion during mid-August, despite isolated inflows following sharp price corrections\\footnote{Source: ig.com}. Meanwhile, digital asset treasuries and exchange-traded products collectively acquired over 126,000 BTC in July, underscoring ongoing institutional engagement\\footnote{Source: vaneck.com}.\n\n\\textbf{Technical Price Action:} Intraday lows dipped below \\$109,000, with technical analysts identifying the next key support at \\$105,000\\footnote{Source: dailyforex.com}. Despite these corrections, 92\\% of onchain holdings remain in profit, and the prevailing narrative among traders frames recent dips as strategic buying opportunities rather than signals of structural weakness\\footnote{Source: vaneck.com, blockchain.news}.\n\nUnderstanding these intertwined dynamics—macro policy shifts, technical price action, and the evolving microstructure of institutional and whale flows—is essential for interpreting Bitcoin's recent activity. The following section will delve deeper into the nuances of price action and volatility, providing a granular analysis of the forces shaping Bitcoin's short-term trajectory.\n\n\\section*{References for Data Sources}\ntradingeconomics.com: https://tradingeconomics.com/btcusd:cur\n\ncoindesk.com: https://www.coindesk.com/price/bitcoin\n\ncoinmarketcap.com: https://coinmarketcap.com/currencies/bitcoin/historical-data/\n\nchangelly.com: https://changelly.com/blog/bitcoin-price-prediction/\n\nvaneck.com: https://www.vaneck.com/us/en/blogs/digital-assets/matthew-sigel-vaneck-mid-august-2025-bitcoin-chaincheck/\n\nig.com: https://www.ig.com/en/news-and-trade-ideas/bitcoin-ether-retreat-250826\n\ndailyforex.com: https://www.dailyforex.com/forex-technical-analysis/2025/08/btcusd-forex-signal-27-august-2025/233174\n\nblockchain.news: https://blockchain.news/news/20250827-btc-price-analysis-prediction\n\ncryptodnes.bg: https://cryptodnes.bg/en/three-key-events-in-august-that-could-move-the-crypto-market/\n\nblog.mexc.com: https://blog.mexc.com/how-jackson-hole-uncertainty-and-macro-headwinds-triggered-august-2025s-market-correction/\n\ncollegian.com: https://collegian.com/sponsored/2025/08/global-economic-events-and-their-influence-on-bitcoin-prices/\n",
    "isLoading": false,
    "isCompleted": true,
    "sectionInfo": "- section: Introduction to Recent Bitcoin Activity\n- instruction: Begin the document with a concise introduction to Bitcoin's market context as of August 27, 2025. Provide a brief overview of Bitcoin's role in the current financial landscape, highlighting its significance as a decentralized asset amid global economic uncertainty. Reference real-time data (to be sourced via internet search) on Bitcoin's price and market sentiment. Discuss the macro environment briefly, including any notable geopolitical or economic events influencing crypto markets (e.g., central bank policies, inflation signals). Emphasize the importance of understanding recent activity through both technical price action and microstructure dynamics (e.g., whale movements, institutional flows). Ensure the tone is professional and data-driven, setting the stage for deeper analysis in subsequent sections. Keep content to approximately half a page to fit within the two-page limit. Connect to the next section by introducing the focus on price action and volatility.\n- is continuation: false\n- previous summary: N/A\n- next agent note: Do NOT summarize or conclude—leave open for the next agent.",
    "visualization": {
      "description": "not",
      "numOfVisualization": 0
    },
    "internetSearch": [
      "Bitcoin price data August 27 2025",
      "Bitcoin market sentiment August 2025",
      "Global economic events impacting crypto markets August 2025"
    ]
  },
  {
    "content": "\n\\section*{Price Action, Volatility, and Key Market Flows}\n\n\\textbf{Recent Price Action:}  \nAs of August 27, 2025, Bitcoin traded at \\textbf{\\$118,838.03} (06:12 UTC) \\cite{bitbo}. Over the past week, Bitcoin's price has shown a modest uptrend, gaining \\textbf{1.21\\%} (\\$1,424.30) compared to seven days prior. On a monthly basis, the price increased by \\textbf{10.72\\%} (\\$11,503.82), while the six-month change stands at \\textbf{17.24\\%} (\\$17,475.51) \\cite{bitbo}. The lowest observed price in August was \\$110,192.00 (August 26) \\cite{changelly}, and the highest was a forecasted \\$121,184.11 \\cite{changelly}. Notably, Bitcoin surpassed \\$112,778.34 on August 20, 2025, marking a new all-time high for the period \\cite{statista}.\n\n\\textbf{Support and Resistance Levels:}  \nKey technical levels identified for late August include support near \\$110,000--\\$112,000 and resistance in the \\$121,000--\\$123,000 range. The sharp dip to \\$110,192.00 on August 26 was quickly bought, suggesting strong demand at that level. Conversely, attempts to break above \\$121,000 have met with selling pressure, indicating a significant resistance zone \\cite{changelly, bitbo}.\n\n\\begin{figure}[htbp]\n    \\centering\n    \\safeincludegraphics[width=0.9\\textwidth]{visual/visual_6ae88d2e-77b5-4041-b576-c73d5ca4dabb.png}\n    \\caption{Bitcoin price trend over the past month as of August 27, 2025, with annotated support and resistance levels.}\n    \\label{fig:btc-price-trend-aug2025}\n\\end{figure}\n\n\\textbf{Volatility Metrics:}  \nBitcoin's volatility in August 2025 has been pronounced. Implied volatility (IV) ranged from \\textbf{33\\%} to \\textbf{38.29\\%} between August 11 and 27, with a notable spike to \\textbf{38.29\\%} ahead of major options expiry on August 22--27 \\cite{ainvest, coindesk}. The Deribit Volatility Index (DVOL) reached \\textbf{37\\%} on August 11, while realized volatility hovered in the high 20s\\% as of August 26 \\cite{youtube}. Short-term IV (1-week) hit a multi-year low of \\textbf{26\\%} in early August before rebounding sharply. The 30-day price volatility was measured at \\textbf{2.03\\%} \\cite{changelly}.\n\nA major driver of this volatility was the expiration of \\$14.6 billion in open interest on August 22, which triggered 48-hour price swings and liquidity shifts \\cite{ainvest}. Earlier in the month, an \\$11 billion sell-off led to \\$822 million in long liquidations, pushing BTC below \\$110,000 for the first time in six weeks \\cite{ainvest}. These events underscored the sensitivity of Bitcoin's price to derivatives market dynamics and leveraged positioning.\n\n\\textbf{Microstructure: Whale Transactions and Institutional Flows}  \nAugust 2025 saw several high-impact whale transactions. On August 24--25, a single whale sold 24,000 BTC (\\$2.7 billion), triggering a rapid \\$4,000 drop in price to as low as \\$108,890 before a partial recovery \\cite{economictimes, bitcoinmagazine, ainvest}. Despite this, the whale still holds 152,874 BTC (over \\$17 billion) \\cite{economictimes}. Dormant wallets reactivated, with one OG whale liquidating 100,784 BTC (\\$642 million) and reallocating into Ethereum \\cite{ainvest}. The number of wallets holding at least 1,000 BTC increased by 13 in August, reaching 2,087 \\cite{blockchain}.\n\nInstitutional flows were equally significant. U.S.-listed spot Bitcoin ETFs saw a net inflow of \\$219 million on August 25, reversing a prior \\$972 million outflow streak for the month \\cite{ainvest}. However, unless nearly \\$1 billion in new inflows materialize before month-end, August is on track for the second-largest monthly ETF outflow on record \\cite{coindesk}. In July, exchange-traded products and digital asset treasuries added over 126,000 BTC, reflecting ongoing institutional engagement \\cite{vaneck}. Meanwhile, Ethereum ETFs posted \\$3.23 billion in inflows, highlighting a structural shift in capital allocation \\cite{coindesk}.\n\n\\textbf{Market Sentiment and Technicals:}  \nSentiment indicators remain mixed. The Fear \\& Greed Index stood at \\textbf{48} (neutral) as of August 26, with 43\\% green days in the last 30-day period \\cite{changelly}. Technical readings, such as RSI-7 at 40.72 post-crash, suggest oversold conditions but no immediate reversal signal \\cite{economictimes}. Institutional buying during price dips is seen as strategic accumulation, while ETF outflows earlier in August reflected profit-taking and risk management amid macro uncertainty \\cite{ainvest, mexc}.\n\nThese intertwined price, volatility, and flow dynamics set the stage for deeper analysis of risk factors and behavioral signals, which will be explored in the next section using advanced analytical frameworks.\n\n\\clearpage\n\\centerline{***}\n\\section*{References}\n\\begin{enumerate}\n  \\item \\href{https://charts.bitbo.io/price/}{https://charts.bitbo.io/price/}\n  \\item \\href{https://changelly.com/blog/bitcoin-price-prediction/}{https://changelly.com/blog/bitcoin-price-prediction/}\n  \\item \\href{https://www.statista.com/statistics/326707/bitcoin-price-index/}{https://www.statista.com/statistics/326707/bitcoin-price-index/}\n  \\item \\href{https://www.ainvest.com/news/strategic-positioning-volatility-navigating-bitcoin-ether-options-expiry-august-2025-2508/}{https://www.ainvest.com/news/strategic-positioning-volatility-navigating-bitcoin-ether-options-expiry-august-2025-2508/}\n  \\item \\href{https://www.coindesk.com/markets/2025/08/11/calm-before-the-storm-expected-as-bitcoin-volatility-wakes-up}{https://www.coindesk.com/markets/2025/08/11/calm-before-the-storm-expected-as-bitcoin-volatility-wakes-up}\n  \\item \\href{https://www.youtube.com/watch?v=eta4xHYk9dc}{https://www.youtube.com/watch?v=eta4xHYk9dc}\n  \\item \\href{https://economictimes.com/news/international/us/bitcoin-whale-dumps-24000-btc-triggers-flash-crash-but-still-sits-on-17-billion-fortune/articleshow/123525145.cms}{https://economictimes.com/news/international/us/bitcoin-whale-dumps-24000-btc-triggers-flash-crash-but-still-sits-on-17-billion-fortune/articleshow/123525145.cms}\n  \\item \\href{https://bitcoinmagazine.com/markets/bitcoin-price-crashes-below-110000-after-whale-sold-24000-btc}{https://bitcoinmagazine.com/markets/bitcoin-price-crashes-below-110000-after-whale-sold-24000-btc}\n  \\item \\href{https://blockchain.news/flashnews/btc-1k-wallets-up-13-to-2-087-and-eth-10k-wallets-up-48-to-1-275-in-august-2025-reinforcing-crypto-rebound-momentum}{https://blockchain.news/flashnews/btc-1k-wallets-up-13-to-2-087-and-eth-10k-wallets-up-48-to-1-275-in-august-2025-reinforcing-crypto-rebound-momentum}\n  \\item \\href{https://www.ainvest.com/news/crypto-flash-crash-august-2025-buying-opportunity-chaos-2508/}{https://www.ainvest.com/news/crypto-flash-crash-august-2025-buying-opportunity-chaos-2508/}\n  \\item \\href{https://www.ainvest.com/news/bitcoin-whale-activity-shifting-power-dynamics-btc-eth-2508/}{https://www.ainvest.com/news/bitcoin-whale-activity-shifting-power-dynamics-btc-eth-2508/}\n  \\item \\href{https://www.ainvest.com/news/bitcoin-etf-inflows-bull-market-threshold-strategic-entry-point-institutional-capital-2508/}{https://www.ainvest.com/news/bitcoin-etf-inflows-bull-market-threshold-strategic-entry-point-institutional-capital-2508/}\n  \\item \\href{https://www.coindesk.com/markets/2025/08/26/bitcoin-etfs-need-to-pull-in-nearly-usd1b-this-week-to-avoid-second-biggest-monthly-outflow-on-record}{https://www.coindesk.com/markets/2025/08/26/bitcoin-etfs-need-to-pull-in-nearly-usd1b-this-week-to-avoid-second-biggest-monthly-outflow-on-record}\n  \\item \\href{https://www.vaneck.com/us/en/blogs/digital-assets/matthew-sigel-vaneck-mid-august-2025-bitcoin-chaincheck/}{https://www.vaneck.com/us/en/blogs/digital-assets/matthew-sigel-vaneck-mid-august-2025-bitcoin-chaincheck/}\n  \\item \\href{https://blog.mexc.com/how-jackson-hole-uncertainty-and-macro-headwinds-triggered-august-2025s-market-correction/}{https://blog.mexc.com/how-jackson-hole-uncertainty-and-macro-headwinds-triggered-august-2025s-market-correction/}\n\\end{enumerate}\n\\clearpage\n% Clear persistent content background before end cover\n\\ClearShipoutPictureBG\n\\newgeometry{margin=0cm}\n\\begin{titlepage}\n  \\AddToShipoutPictureBG*{%\n    \\IfFileExists{endCover_9992cbec-33b4-478f-b025-c79cb8541591.png}{%\n      \\includegraphics[width=\\paperwidth,height=\\paperheight]{endCover_9992cbec-33b4-478f-b025-c79cb8541591.png}%\n    }{}%\n  }\n  \\centering\n  \\vspace*{0.6\\textheight}\n\\end{titlepage}\n\\restoregeometry\n",
    "isLoading": false,
    "isCompleted": true,
    "sectionInfo": "- section: Price Action, Volatility, and Key Market Flows\n- instruction: Focus on Bitcoin's recent price action and volatility trends as of August 27, 2025, using real-time data to be sourced via internet search. Provide a detailed yet concise analysis of price movements over the past week or month (if data permits), identifying key support/resistance levels, percentage changes, and any breakout or reversal patterns. Quantify volatility using standard metrics (e.g., daily price range, implied volatility from derivatives if available) to highlight risk levels. Incorporate microstructure insights by discussing notable whale transactions or institutional flows (e.g., large wallet movements, exchange inflows/outflows) that may signal market direction. Use a data-driven tone, avoiding speculation, and keep content to approximately half a page. Transition smoothly to the next section by noting that deeper risk dynamics and behavioral signals will be explored using advanced analytical frameworks.\n- is continuation: true\n- previous summary: The introduction provided an overview of Bitcoin's market context and macro influences as of August 27, 2025.\n- next agent note: Do NOT summarize or conclude—leave open for the next agent.",
    "visualization": {
      "description": "Visualization 1: A line chart displaying Bitcoin's price trend over the past week or month (as data allows) as of August 27, 2025. The chart should include key support and resistance levels as annotations, with the x-axis representing time (daily intervals) and the y-axis representing price in USD. The analytical purpose is to visually convey recent price movements and critical technical levels to readers, supporting the textual analysis of price action and volatility.",
      "numOfVisualization": 1
    },
    "internetSearch": [
      "Bitcoin price trends August 2025",
      "Bitcoin volatility data August 2025",
      "Bitcoin whale transactions August 2025",
      "Bitcoin institutional flows August 2025"
    ]
  }
]
    const staticLatex = data.map(item => item?.content).join('\n');


    // Write to tex file in same dir
    await fs.writeFile(texFilePath, staticLatex, 'utf8');

    let allOutput = '';
    let allError = '';
    let result;

    // Pre-checks
    if (!(await fileExists(texFilePath))) {
        throw new Error(`.tex file not found: ${texFilePath}`);
    }

    try {
        await fs.access(cwd, constants.W_OK);
    } catch {
        throw new Error(`No write permission in directory: ${cwd}`);
    }

    // Run xelatex multiple times (same as original)
    for (let i = 0; i < runs; i++) {
        try {
            result = await spawnWithTimeout(
                'xelatex',
                ['-interaction=nonstopmode', texFileName],
                { cwd: texDir },
                timeout
            );
            allOutput += result.output;
            allError += result.error;
        } catch (e) {
            throw new Error(`pdflatex crashed on pass ${i + 1}: ${e.message}`);
        }
    }

    // Save logs
    await fs.writeFile(outLogPath, allOutput + '\n' + allError);

    // Read .log for LaTeX errors
    let logContent = '';
    let latexErrors = [];

    try {
        logContent = await fs.readFile(logPath, 'utf8');
        const lines = logContent.split('\n');
        latexErrors = lines.filter(
            (line) =>
                line.trim().startsWith('!') ||
                /Undefined control sequence|Missing number|Too many|Illegal unit|Runaway argument/.test(
                    line
                )
        );
    } catch (e) {
        throw new Error(`Missing or unreadable log file: ${logPath}`);
    }

    const pdfGenerated = await fileExists(pdfPath);

    if (!pdfGenerated) {
        throw new Error(
            `pdflatex failed to produce PDF.\nExit Code: ${result?.code}\nErrors:\n${latexErrors.join('\n') || allError
            }`
        );
    }

    if (result.code !== 0 || latexErrors.length > 0) {
        console.warn(`pdflatex completed with warnings:\n${latexErrors.join('\n')}`);
    }

    return {
        code: result.code,
        output: allOutput,
        error: allError,
        warnings: latexErrors,
        pdf: pdfPath,
        log: outLogPath,
    };
}

(async () => {
    try {
        const result = await runStaticPdflatex(process.cwd());
        console.log('PDF generated at:', result.pdf);
    } catch (err) {
        console.error('Error:', err);
    }
})();
