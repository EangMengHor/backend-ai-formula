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
            "content": "\\documentclass{article}\n\\usepackage[a4paper,margin=1in,top=0.7in]{geometry}\n\\usepackage{graphicx}\n\\usepackage{subcaption}\n\\usepackage{wrapfig}\n\\usepackage{ragged2e}\n\\usepackage{hyperref}\n\\usepackage{amsmath, amssymb}\n\\usepackage{tabularray}\n\\usepackage{eso-pic}\n\\newcommand{\\safeincludegraphics}[2][]{%\n  \\IfFileExists{#2}{\\includegraphics[#1]{#2}}{}%\n}\n\\newcommand\\\\SetContentBackground[1]{%\n  \\\\AddToShipoutPictureBG{%\n    \\\\includegraphics[width=\\\\paperwidth,height=\\\\paperheight]{#1}%\n  }%\n}\n\\newcommand\\\\ClearBackground{%\n  \\\\ClearShipoutPictureBG\n}\n\\begin{document}\n\\setlength{\\parskip}{1em}\n\\setlength{\\parindent}{0pt}\n\\justifying\n\n\\newgeometry{margin=0cm}\n\\begin{titlepage}\n  \\AddToShipoutPictureBG*{%\n    \\includegraphics[width=\\paperwidth,height=\\paperheight]{frontCover_89bc7222-15c7-4b07-bd85-e0f02de4bec5.png}%\n  }\n  \\centering\n  \\vspace*{2.5cm}\n  {\\Huge\\bfseries Bitcoin Market Update: August 2025 \\par}\n  \\vspace{1.2em}\n  {\\Large\\bfseries Executive Brief on Volatility, Institutional Flows, and Regulatory Shifts \\par}\n  \\vspace{2.5cm}\n  \\begin{minipage}{0.82\\textwidth}\n    \\RaggedRight\n    \\large\n    The Bitcoin market in August 2025 is defined by pronounced volatility, record-setting price levels, and an unprecedented surge in institutional participation. This executive brief distills the latest data and analysis to equip decision-makers with a rapid, actionable overview of current market dynamics. Key focus areas include real-time price action, drivers of volatility, shifting institutional sentiment, and the evolving regulatory landscape. Designed for high-level investors and executives, this report delivers concise insights and forward-looking perspectives critical for strategic positioning in a rapidly changing digital asset environment.\n  \\end{minipage}\n  \\vfill\n  \\begin{minipage}{0.95\\textwidth}\n    \\centering\n    \\safeincludegraphics[width=0.45\\textwidth]{visual/visual_b81a1853-bb04-4c32-968a-39e052e48337.png}\n    \\hspace{1.5em}\n    \\safeincludegraphics[width=0.45\\textwidth]{visual/visual_9f48f934-53c8-4300-b609-32c2e25402ab.png}\n  \\end{minipage}\n  \\vspace{2em}\n  \\begin{minipage}{0.82\\textwidth}\n    \\RaggedRight\n    \\normalsize\n    \\textbf{Next:} The following pages provide a deep dive into the latest price data, volatility metrics, institutional flows, and regulatory developments shaping the Bitcoin market as of August 2025.\n  \\end{minipage}\n\\end{titlepage}\n\\restoregeometry\n\n\\SetContentBackground{contentTheme_9082a65a-e993-4e98-8318-be14197d7bfe.png}",
            "isLoading": false,
            "isCompleted": true,
            "sectionInfo": "- section: Cover Page and Executive Introduction\n- instruction: Create a visually striking cover page for a two-page executive brief on Bitcoin activity as of August 2025. The cover should feature high-impact images that reflect Bitcoin's volatility (e.g., dramatic price charts or market turbulence imagery) and institutional market presence (e.g., corporate logos or financial institution symbols). Include a bold title such as 'Bitcoin Market Update: August 2025' and a subtitle like 'Executive Brief on Volatility, Institutional Flows, and Regulatory Shifts.' Add a brief introductory paragraph (3-4 sentences) below the title to set the context, highlighting the purpose of the brief (to provide a concise, data-driven snapshot for executive decision-making) and previewing key focus areas: price action, volatility, institutional sentiment, and actionable insights. Ensure the tone is professional and urgent, tailored for quick consumption by high-level investors. Format the cover page for visual engagement, using a clean, modern layout with strong contrast and relevant imagery. Transition smoothly by noting that the following pages will dive into detailed data and insights.\n- is continuation: false\n- previous summary: N/A\n- next agent note: Do NOT summarize or conclude—leave open for the next agent.",
            "visualization": {
                "description": "Visualization 1: A dynamic cover image montage combining a volatile Bitcoin price chart (showing sharp ups and downs for August 2025) with overlaid imagery of institutional symbols (e.g., Wall Street buildings or major fund logos) to emphasize market turbulence and corporate involvement. The visual should use bold colors (reds and greens) to highlight price swings and a professional dark background to convey executive gravitas, serving as the focal point of the cover page to immediately draw attention to Bitcoin's dual nature of risk and opportunity.",
                "numOfVisualization": 1
            },
            "internetSearch": [
                "Latest Bitcoin price chart data for August 2025",
                "Images of Wall Street or institutional financial symbols for Bitcoin market context"
            ]
        },
        {
            "content": "\n    \\section*{Bitcoin Price Action and Volatility Events: August 2025}\n\\vspace{0.5em}\n\nBitcoin experienced pronounced volatility throughout August 2025, with prices fluctuating between a monthly low of \\$109,882.20 (August 25) and a high exceeding \\$124,000 (August 13) \\cite{statista, vaneck}. The month opened near \\$112,000 and peaked mid-month, before retracing to the \\$110,000–\\$118,800 range by August 26. Overall, Bitcoin posted a 10.72\\% gain over the last 30 days, with a 1.21\\% increase in the past week, reflecting both bullish momentum and heightened risk \\cite{charts.bitbo.io}.\n\n\\subsection*{Major Volatility Events}\n\\vspace{0.5em}\n\n\\begin{itemize}\n    \\item \\textbf{August 11: Implied Volatility Spike and Spot Rally} \\\\\n    Implied volatility (DVOL) surged from 33 to 37, marking a transition from multi-year lows to sudden turbulence. This triggered a spot rally, driving Bitcoin from \\$116,000 to \\$122,000 as open interest trended lower, signaling aggressive position unwinding and increased speculative activity \\cite{coindesk}.\n    \n    \\item \\textbf{August 13: CPI Data Release and Fed Policy Uncertainty} \\\\\n    The release of US CPI data, coupled with uncertainty surrounding Federal Reserve policy and political developments, led to heightened volatility. Bitcoin faced a risk of breakdown below \\$110,530, with \\$1.1 billion in liquidations—92\\% of which were Bybit long positions—underscoring the impact of leveraged trading and macroeconomic triggers \\cite{ainvest}.\n    \n    \\item \\textbf{August 25: Institutional Order Book Manipulation and Market Cap Drop} \\\\\n    Institutional players targeted key liquidity clusters (\\$102,349, \\$105,000, \\$112,000, \\$120,000), resulting in mass liquidations and a sharp price drop below \\$112,000—a six-week low. This coincided with Federal Reserve comments that erased \\$200 billion from the total crypto market cap, highlighting the sensitivity of digital assets to macro policy signals \\cite{ainvest, onesafe}.\n\\end{itemize}\n\n\\subsection*{Macroeconomic and Regulatory Developments}\n\\vspace{0.5em}\n\nAugust 2025 saw several pivotal regulatory and macroeconomic shifts influencing Bitcoin’s price trajectory. The Federal Reserve Board announced the sunset of its \"novel activities supervision program,\" integrating digital asset oversight into standard supervisory processes and signaling greater regulatory clarity for banks engaged in crypto activities \\cite{lw}. Concurrently, the SEC and CFTC advanced initiatives to modernize custody requirements and facilitate regulated trading of both security and non-security crypto assets, while state regulators advocated for robust antifraud protections as federal legislation progressed \\cite{dlapiper, sidley, gibsondunn}. These developments, alongside elevated CME basis funding rates (9\\%) and a record 31.5\\% US share of global mining hashrate, shaped both market sentiment and institutional positioning \\cite{vaneck}.\n\n\\begin{figure}[htbp]\n    \\centering\n    \\safeincludegraphics[width=0.9\\textwidth]{visual/visual_5257c476-a775-4a63-a757-6fed760e1baf.png}\n    \\caption{Bitcoin daily price movement for August 2025, annotated with major volatility events and macroeconomic triggers.}\n    \\label{fig:btc-aug2025-daily}\n\\end{figure}\n\nAs the next section will explore, institutional flows and sentiment provide critical insight into the underlying dynamics driving these pronounced market moves.\n    \\clearpage\n    % Clear persistent content background before end cover\n    \\ClearShipoutPictureBG\n    \\newgeometry{margin=0cm}\n    \\begin{titlepage}\n      \\AddToShipoutPictureBG*{%\n        \\includegraphics[width=\\paperwidth,height=\\paperheight]{endCover_79eabef0-8542-4d05-a105-9fdaa871740b.png}%\n      }\n      \\centering\n      \\vspace*{0.6\\textheight}\n    \\end{titlepage}\n    \\restoregeometry\n",
            "isLoading": false,
            "isCompleted": true,
            "sectionInfo": "- section: Bitcoin Price Action and Volatility Events\n- instruction: Develop a concise, data-driven section summarizing Bitcoin's price action and major volatility events for August 2025, spanning approximately half a page. Begin with a brief overview (2-3 sentences) of Bitcoin's price trend for the month, referencing specific high and low points (use placeholders like [Price Data: Aug 1 High] if exact data is unavailable) and overall percentage change. Highlight 2-3 significant volatility events (e.g., sudden price drops or spikes tied to market or macro triggers), using bullet points for clarity and citing potential causes such as macroeconomic shifts (e.g., interest rate changes) or market sentiment. Include a short paragraph (3-4 sentences) on key macro/regulatory developments impacting price, such as new SEC guidelines or global policy shifts, with placeholders for specifics (e.g., [Regulatory Update: SEC Aug 2025]). Use a professional, succinct tone aimed at executives, prioritizing hard data over speculation, and format with clear headings and subheadings for quick readability. End by transitioning to the next section, noting that institutional flows and sentiment will provide deeper context on market dynamics.\n- is continuation: false\n- previous summary: The cover page set the stage with a high-impact visual and introductory context on Bitcoin's market turbulence.\n- next agent note: Do NOT summarize or conclude—leave open for the next agent.",
            "visualization": {
                "description": "Visualization 1: A line chart displaying Bitcoin's daily price movement for August 2025, with data points ranging from August 1 to August 31 (use placeholders if exact data is unavailable). Annotate the chart with markers for 2-3 major volatility events (e.g., significant price spikes or drops) and label potential triggers (e.g., macro announcements or market sentiment shifts). The chart should use a clear, professional design with red for declines and green for increases, aiming to provide executives with an at-a-glance understanding of price trends and critical events driving market turbulence.",
                "numOfVisualization": 1
            },
            "internetSearch": [
                "Bitcoin price data for August 2025",
                "Major Bitcoin volatility events in August 2025",
                "Macroeconomic and regulatory updates affecting Bitcoin in August 2025"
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
