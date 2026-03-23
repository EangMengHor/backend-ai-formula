import path from "path";
import fs from "fs";
import envVariables from "../config/envConfig.js";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { encoding_for_model } from "tiktoken";

/**
 * Count tokens for a given model and text.
 * Optionally enforce a tokenCap to get endIndex and truncated text.
 *
 * @param {string} model - e.g., "gpt-4.1", "gpt-3.5-turbo"
 * @param {string} text - Input string
 * @param {number} [tokenCap] - Optional max token limit
 * @returns {object} { tokenCount, endIndex, safeText }
 */
export function countTokens(model, text, tokenCap) {
    if (!text) {
        throw new Error("Text input is required");
    }

    // load encoding for the model
    const encoding = encoding_for_model(model || "gpt-4.1");
    const tokens = encoding.encode(text);
    const tokenCount = tokens.length;

    let endIndex = undefined;
    let safeText = text;

    if (tokenCap && tokenCount > tokenCap) {
        // slice tokens to tokenCap
        const truncatedTokens = tokens.slice(0, tokenCap);

        // decode back to string
        safeText = encoding.decode(truncatedTokens);
        endIndex = safeText.length; // char index of truncated string
    }

    return { tokenCount, endIndex, safeText };
}


export default function groupByExecutionThread(agents) {
    const grouped = {};

    for (const agent of agents) {
        const thread = agent.executionThread;
        if (!grouped[thread]) {
            grouped[thread] = [];
        }
        grouped[thread].push(agent);
    }

    return Object.keys(grouped)
        .sort((a, b) => Number(a) - Number(b))
        .map((thread) => ({
            items: grouped[thread],
        }));
}


export const logger = (message) => {
    if (process.env.NODE_ENV === "development") {
        console.log(message);
    }
}

export function isVerboseRequest(userMessage) {
    const lowerCaseMessage = userMessage.toLowerCase();
    const verbosityKeywords = [
        "verbose",
        "detailed",
        "thorough",
        "in-depth",
        "indepth",
        "explain",
        "pdf",
        "report",
        "comprehensive",
        "elaborate",
        "full explanation",
        "step by step",
        "step-by-step",
        "long answer",
        "extensive",
        "complete",
        "all details",
        "summary",
        "summarize",
        "analysis",
        "analytical",
        "whitepaper",
        "documentation",
        "doc",
        "case study",
        "case-study",
        "overview",
        "background",
        "deep dive",
        "deep-dive",
        "breakdown",
    ];

    return verbosityKeywords.some((keyword) =>
        lowerCaseMessage.includes(keyword)
    );
}

export function isHelloMessage(userMessage) {
    const lowerCaseMessage = userMessage.toLowerCase().trim();
    const helloKeywords = [
        "hello",
        "hi",
        "hey",
        "greetings",
        "howdy",
        "salutations",
        "what's up",
        "sup",
        "yo",
        "good morning",
        "good afternoon",
        "good evening",
        "hiya",
        "heya",
        "hey there",
        "hello there",
        "hi there",
        "hey!",
        "hi!",
        "hello!",
        "morning",
        "evening",
        "afternoon",
    ];

    // Check for exact match instead of substring inclusion
    return helloKeywords.includes(lowerCaseMessage);
}

export function generateFullProfileParagraph(rawProfile) {
    if (!rawProfile || typeof rawProfile !== "object") return "";

    // Normalize key names from snake_case or lowercase to camelCase
    const normalizeKeys = (obj) => {
        const keyMap = {
            fullname: "fullName",
            entityname: "entityName",
            geographicresidency: "geographicResidency",
            preferredassetclasses: "preferredAssetClasses",
            esgpreferences: "esgPreferences",
            liquidityhorizon: "liquidityHorizon",
            risktolerance: "riskTolerance",
            positionmetrics: "positionMetrics",
            portfoliometrics: "portfolioMetrics",
            transactions: "transactions",
            strategicallocation: "strategicAllocation",
            actualallocation: "actualAllocation",
            privateequitycommitments: "privateEquityCommitments",
            jurisdictionalexposure: "jurisdictionalExposure",
            taxoptimizationstrategies: "taxOptimizationStrategies",
            crossborderconstraints: "crossBorderConstraints",
            optimizationgoals: "optimizationGoals",
            constraints: "constraints",
        };

        const normalized = {};
        for (const key in obj) {
            const newKey = keyMap[key] || key;
            normalized[newKey] = obj[key];
        }
        return normalized;
    };

    const profile = normalizeKeys(rawProfile);

    const formatCurrency = (num) =>
        typeof num === "number" ? `$${num.toLocaleString("en-US")}` : null;

    const preserveAcronyms = new Set([
        "ESG",
        "QSBS",
        "US",
        "EU",
        "APAC",
        "NVDA",
        "AAPL",
        "MSFT",
        "TSLA",
        "VTI",
        "SG-US",
        "UK-US",
    ]);

    const formatText = (str) =>
        preserveAcronyms.has(str.toUpperCase())
            ? str.toUpperCase()
            : str.replace(/([A-Z])/g, " $1").toLowerCase();

    const formatList = (list) => {
        if (!list?.length) return "";
        const readable = list.map((item) => formatText(item));
        return readable.length > 1
            ? `${readable.slice(0, -1).join(", ")}, and ${readable.slice(-1)}`
            : readable[0];
    };

    const formatAlloc = (alloc) =>
        Object.entries(alloc)
            .map(([key, val]) => `${formatText(key)} (${val}%)`)
            .join(", ");

    const formatExposure = (exposure) =>
        exposure
            .map((e) => `${e.jurisdiction.toUpperCase()} (${e.exposurePercentage}%)`)
            .join(", ");

    const formatLimits = (limits) =>
        Object.entries(limits)
            .map(([k, v]) => `${formatText(k.replace(/Pct$/, ""))} (${v}%)`)
            .join(", ");

    const {
        fullName,
        entityName,
        geographicResidency,
        jurisdictions,
        preferredAssetClasses,
        esgPreferences,
        liquidityHorizon,
        riskTolerance,
        securities,
        positionMetrics,
        portfolioMetrics,
        transactions,
        strategicAllocation,
        actualAllocation,
        privateEquityCommitments,
        jurisdictionalExposure,
        taxOptimizationStrategies,
        crossBorderConstraints,
        optimizationGoals,
        constraints,
    } = profile;

    let paragraph = "";

    if (fullName && entityName && geographicResidency) {
        paragraph += `Person Name : ${fullName} is associated with Entity(company,organization) : ${entityName}, primarily residing in the ${geographicResidency}.\n`;
    }

    if (jurisdictions?.length) {
        const j = jurisdictions;
        paragraph += `The individual operates across jurisdictions including ${j.slice(0, -1).join(", ")}, and the ${j.slice(-1)}.\n`;
    }

    if (preferredAssetClasses?.length)
        paragraph += `Their preferred asset classes include ${formatList(preferredAssetClasses)}.\n`;

    if (esgPreferences?.length)
        paragraph += `They prioritize Environmental, Social, and Governance (ESG) preferences such as ${formatList(esgPreferences)}.\n`;

    if (liquidityHorizon)
        paragraph += `The liquidity horizon is considered ${liquidityHorizon}.\n`;

    if (riskTolerance)
        paragraph += `Their risk tolerance is categorized as ${riskTolerance}.\n`;

    if (securities?.length) {
        const holdings = securities
            .map((sec) => `${sec.quantity.toLocaleString()} shares of ${sec.ticker}`)
            .join(", ");
        paragraph += `The portfolio currently holds ${holdings}.\n`;
    }

    if (positionMetrics) {
        const { unrealizedGains, beta, sharpeRatio, sortinoRatio } =
            positionMetrics;
        paragraph += `Position metrics reflect ${formatCurrency(unrealizedGains)}, a beta of ${beta}, a Sharpe ratio of ${sharpeRatio}, and a Sortino ratio of ${sortinoRatio}.\n`;
    }

    if (portfolioMetrics) {
        const { var: VaR, cvar, maxDrawdown, esgWeightedBeta } = portfolioMetrics;
        paragraph += `Portfolio metrics include a Value at Risk (VaR) of ${VaR}%, a Conditional Value at Risk (CVaR) of ${cvar}%, a maximum drawdown of ${maxDrawdown}%, and an ESG-weighted beta of ${esgWeightedBeta}.\n`;
    }

    if (transactions?.length) {
        const tx = transactions[0];
        paragraph += `A recent transaction includes a ${tx.type} of ${tx.amount} shares of ${tx.ticker} at ${formatCurrency(tx.price)} on ${tx.date}.\n`;
    }

    if (strategicAllocation)
        paragraph += `The strategic asset allocation targets are: ${formatAlloc(strategicAllocation)}.\n`;

    if (actualAllocation)
        paragraph += `The actual allocations are: ${formatAlloc(actualAllocation)}.\n`;

    if (privateEquityCommitments?.length) {
        const pe = privateEquityCommitments[0];
        paragraph += `The user has committed ${formatCurrency(pe.commitmentAmount)} to ${pe.fund} (Vintage ${pe.vintage}), of which ${formatCurrency(pe.calledAmount)} has been called and ${formatCurrency(pe.distributionAmount)} distributed.\n`;
    }

    if (jurisdictionalExposure?.length)
        paragraph += `Geographically, the portfolio is exposed to ${formatExposure(jurisdictionalExposure)}.\n`;

    if (taxOptimizationStrategies?.length) {
        const readableStrategies = taxOptimizationStrategies
            .map((s) =>
                typeof s === "string"
                    ? s === "QSBS"
                        ? "Qualified Small Business Stock (QSBS)"
                        : formatText(s)
                    : null
            )
            .filter(Boolean);
        paragraph += `Tax strategies being employed include ${readableStrategies.join(", ").replace(/, ([^,]*)$/, ", and $1")}.\n`;
    }

    if (crossBorderConstraints) {
        const treaties = crossBorderConstraints.withholdingTreaties?.join(", ");
        const facts = [];
        if (crossBorderConstraints.FATCA)
            facts.push("Foreign Account Tax Compliance Act (FATCA)");
        if (crossBorderConstraints.CRS)
            facts.push("Common Reporting Standard (CRS)");
        paragraph += `Cross-border constraints include compliance with ${facts.join(" and ")}${treaties ? `, and applicable treaties such as ${treaties}` : ""}.\n`;
    }

    if (optimizationGoals?.length)
        paragraph += `The optimization goals are centered around ${formatList(optimizationGoals)}.\n`;

    if (constraints) {
        const { liquidity, exposureLimits, drawdownCeilings } = constraints;
        if (liquidity !== undefined)
            paragraph += `Liquidity constraints require at least ${liquidity}% liquid assets.\n`;
        if (exposureLimits)
            paragraph += `Exposure limits include ${formatLimits(exposureLimits)}.\n`;
        if (drawdownCeilings !== undefined)
            paragraph += `The portfolio is also subject to a drawdown ceiling of ${drawdownCeilings}%.\n`;
    }

    return paragraph.trim();
}
export function flattenObjectToText(obj, prefix = '') {
    let result = [];

    if (Array.isArray(obj)) {
        obj.forEach((item, index) => {
            const keyPrefix = `${prefix}[${index}]`;
            if (typeof item === 'object' && item !== null) {
                result.push(flattenObjectToText(item, keyPrefix));
            } else {
                result.push(`${keyPrefix}: ${item}`);
            }
        });
    } else {
        for (const key in obj) {
            if (!obj.hasOwnProperty(key)) continue;

            const value = obj[key];
            const fullKey = prefix ? `${prefix}.${key}` : key;

            if (Array.isArray(value)) {
                result.push(flattenObjectToText(value, fullKey));
            } else if (value && typeof value === 'object') {
                result.push(flattenObjectToText(value, fullKey));
            } else {
                result.push(`${fullKey}: ${value}`);
            }
        }
    }

    return result.join(' | ');
}

export function sanitizeMetadata(obj) {
    const sanitized = {};

    for (const key in obj) {
        if (!obj.hasOwnProperty(key)) continue;

        const val = obj[key];

        if (
            typeof val === 'string' ||
            typeof val === 'number' ||
            typeof val === 'boolean'
        ) {
            sanitized[key] = val;
        } else if (Array.isArray(val)) {
            if (val.every(item => typeof item === 'string')) {
                sanitized[key] = val; // valid string array
            } else {
                sanitized[key] = JSON.stringify(val); // stringify array of objects or mixed types
            }
        } else if (val && typeof val === 'object') {
            sanitized[key] = JSON.stringify(val); // nested object
        }
    }
    delete sanitized.raw_content;
    return sanitized;
}


// retry promise 

export function wrapWithRetry(fn, retries = 5, delay = 2000, factor = 4) {
    return async function wrappedFn(...args) {
        let currentDelay = delay;

        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                return await fn(...args);
            } catch (err) {
                if (attempt === retries) throw err;
                await new Promise(res => setTimeout(res, currentDelay));
                currentDelay *= factor; // exponential backoff
            }
        }
    };
}


export function extractWrappedStrings(input) {
    const regex = /<\|([\s\S]*?)\|>/g;
    const matches = new Set();
    let match;

    while ((match = regex.exec(input)) !== null) {
        matches.add(match[1].trim());
    }

    return Array.from(matches).slice(0, 20);
}

// Utility function to remove thinking tokens from model response
export function removeThinkingTokens(content) {
    if (!content || typeof content !== 'string') {
        return content;
    }

    // Find the last occurrence of </think> and return everything after it
    const lastThinkEndIndex = content.lastIndexOf('</think>');
    if (lastThinkEndIndex !== -1) {
        return content.substring(lastThinkEndIndex + 8).trim(); // 8 is length of '</think>'
    }

    // If no </think> found, return original content
    return content;
}

// Utility function to reindex citations in content based on merged citation array
export function reindexCitations(content, originalCitations, startIndex) {
    if (!content || !originalCitations || originalCitations.length === 0) {
        return content;
    }

    let reindexedContent = content;

    // Replace citation indices in the content (process in reverse order to avoid conflicts)
    for (let i = originalCitations.length - 1; i >= 0; i--) {
        const oldIndex = i + 1; // Perplexity uses 1-based indexing
        const newIndex = startIndex + i + 1; // Convert to merged array index (1-based)

        // Use global replace with word boundaries to avoid partial matches
        const regex = new RegExp(`\\[${oldIndex}\\]`, 'g');
        reindexedContent = reindexedContent.replace(regex, `[${newIndex}]`);
    }

    return reindexedContent;
}

// Utility function to merge search results and reindex all citations
export function mergeSearchResultsWithCitations(searchResults) {
    const mergedCitations = [];
    const reindexedResults = [];
    let currentIndex = 0;

    for (const result of searchResults) {
        if (!result.success) {
            reindexedResults.push(result);
            continue;
        }

        const { content, citations, query, complexity } = result;

        // Reindex the content based on the current merged citation array position
        const reindexedContent = reindexCitations(content, citations, currentIndex);

        // Add citations to merged array
        mergedCitations.push(...citations);

        // Store reindexed result
        reindexedResults.push({
            ...result,
            content: reindexedContent,
            originalCitationCount: citations.length,
            citationStartIndex: currentIndex,
            citationEndIndex: currentIndex + citations.length - 1
        });

        // Update current index for next iteration
        currentIndex += citations.length;
    }

    return {
        mergedCitations,
        reindexedResults,
        totalCitations: currentIndex
    };
}

// Utility function to create citation-aware final prompt
export function createCitationAwarePrompt(mergedContent, totalCitations) {
    if (totalCitations === 0) {
        return mergedContent;
    }

    return `${mergedContent}

    ---- 
    Utility Instruction for Ai Agent
IMPORTANT: When referencing information in your response, use the citation numbers [1], [2], [3], etc. that appear in the research content above. These citations correspond to the sources that support each claim. Always include relevant citation numbers when stating facts or figures. properly add that with each figure and never leave the data driven answer without citations indicator [1] etc. make sure all citation numbers are properly embedded into the response.

Most Important :dont include any section for citaitons in response just add them where you have used data given by this tool. make sure the citation indicators are accurately place and correct as per the data used by this tool.

so never include dedicated list of citations 
`;
}

export function robustLatexPreamble(
    content,
    {
        isFirst = true,
        isVisual = true,
        documentclass = "article",
        geometry = "\\usepackage[a4paper,margin=1in,top=0.7in]{geometry}",
        additionalPackages = [],
    } = {}
) {
    // --- Helper Patterns ---
    const pkgRE = /^\\usepackage(\[[^\]]*\])?\{[^\}]*\}/;
    const docclassRE = /^\\documentclass(\[[^\]]*\])?\{[^\}]*\}/;
    const beginDocRE = /^\\begin\{document\}/;
    const setupLines = [
        /^\\setlength\{\\parskip\}/,
        /^\\setlength\{\\parindent\}/,
        /^\\justifying/,
    ];
    const safeIncludeRE = /^\\(re)?newcommand\{\\safeincludegraphics\}/;
    const bgHelperRE = /^\\(re)?newcommand\{\\SetContentBackground\}/;
    const clearBgRE = /^\\(re)?newcommand\{\\ClearBackground\}/;

    // --- Normalize input lines ---
    const lines = content.split("\n").map((l) => l.trimEnd());

    // --- Filter function: remove commented-out lines for preamble scan ---
    function isUncommented(line) {
        const noWhitespace = line.replace(/\s/g, "");
        return !noWhitespace.startsWith("%");
    }

    // --- Remove ALL preamble lines anywhere ---
    const userLines = [];
    for (let line of lines) {
        const trimmed = line.trim();
        if (!isUncommented(trimmed)) {
            userLines.push(line); // keep comments
            continue;
        }
        if (
            docclassRE.test(trimmed) ||
            pkgRE.test(trimmed) ||
            beginDocRE.test(trimmed) ||
            setupLines.some((re) => re.test(trimmed)) ||
            safeIncludeRE.test(trimmed) ||
            bgHelperRE.test(trimmed) ||   // 🚀 strip SetContentBackground
            clearBgRE.test(trimmed)       // 🚀 strip ClearBackground
        ) {
            continue; // strip this line
        }
        userLines.push(line);
    }

    // --- Remove empty lines at the top of body ---
    while (userLines.length && userLines[0].trim() === "") userLines.shift();

    if (!isFirst) {
        // Not first section, just return cleaned body
        return userLines.join("\n");
    }

    // --- Compose the definitive preamble ---
    const preamble = [
        `\\documentclass{${documentclass}}`,
        geometry,
        "\\usepackage{graphicx}",
        "\\usepackage{subcaption}",
        "\\usepackage{wrapfig}",
        "\\usepackage{ragged2e}",
        "\\usepackage{hyperref}",
        "\\usepackage{amsmath, amssymb}",
        "\\usepackage{tabularray}",
        "\\usepackage{eso-pic}", // full-page backgrounds
        ...(additionalPackages || []),

        // --- Safe graphics command (only once) ---
        "\\newcommand{\\safeincludegraphics}[2][]{%\n  \\IfFileExists{#2}{\\includegraphics[#1]{#2}}{}%\n}",

        // --- Background helpers (only once) ---
        "\\newcommand{\\SetContentBackground}[1]{%\n  \\AddToShipoutPictureBG{%\n    \\includegraphics[width=\\paperwidth,height=\\paperheight]{#1}%\n  }%\n}",
        "\\newcommand{\\ClearBackground}{%\n  \\ClearShipoutPictureBG\n}",

        // --- Document setup ---
        "\\begin{document}",
        "\\setlength{\\parskip}{1em}",
        "\\setlength{\\parindent}{0pt}",
        "\\justifying",
        "",
    ];

    // --- Deduplicate blank lines in body ---
    let cleanBody = userLines.join("\n").replace(/\n{3,}/g, "\n\n");
    cleanBody = cleanBody.replace(/^\s*\n/, ""); // remove leading blank line

    return [...preamble, cleanBody].join("\n");
}



export function formatCitation(searchCitations) {
    const formatted = searchCitations.map(i => {
        const url = new URL(i);
        // Extract the core domain: always the 2nd-to-last part of hostname
        const hostParts = url.hostname.split('.');
        const coreDomain = hostParts.length >= 2 ? hostParts[hostParts.length - 2] : url.hostname;
        return `${coreDomain} : ${i}`;
    });

    return formatted.length > 0 ? formatted.join('\n') : "No citations found.";
}


export function getUtcAndEasternTimestamps(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");

    const fmtParts = (d, timeZone) => {
        const dtf = new Intl.DateTimeFormat("en-CA", { // en-CA => YYYY-MM-DD order
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        });
        const parts = Object.fromEntries(dtf.formatToParts(d).map(p => [p.type, p.value]));
        return {
            y: parts.year, M: parts.month, d: parts.day,
            h: parts.hour, m: parts.minute, s: parts.second
        };
    };

    const formatYMD_HMS = ({ y, M, d, h, m, s }) => `${y}-${M}-${d} ${h}:${m}:${s}`;

    // Compute numeric GMT offset for a given IANA zone at the instant `date`
    const getOffsetMinutes = (d, timeZone) => {
        const { y, M, d: dd, h, m, s } = fmtParts(d, timeZone);
        // Interpret the zone’s wall time as if it were UTC to find the offset
        const asUTC = Date.UTC(+y, +M - 1, +dd, +h, +m, +s);
        return (asUTC - d.getTime()) / 60000;
    };
    const formatOffset = (mins) => {
        const sign = mins >= 0 ? "+" : "-";
        const abs = Math.abs(mins);
        return `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
    };

    // UTC string in your preferred style
    const utcStr = date.toISOString().replace("T", " ").split(".")[0];

    // Eastern (auto Daylight/Standard via America/New_York)
    const easternParts = fmtParts(date, "America/New_York");
    const easternStr = formatYMD_HMS(easternParts);

    // Friendly zone name -> abbreviation (EDT/EST)
    const easternName = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        timeZoneName: "long"
    }).formatToParts(date).find(p => p.type === "timeZoneName")?.value || "Eastern Time";
    const easternAbbr = /Daylight/i.test(easternName) ? "EDT" : "EST";

    const easternOffsetMins = getOffsetMinutes(date, "America/New_York");
    const easternOffset = `UTC${formatOffset(easternOffsetMins)}`;

    return {
        utc: utcStr,                                      // e.g., "2025-08-11 02:05:33"
        eastern: `${easternStr} ${easternAbbr} (${easternOffset})`, // "2025-08-10 22:05:33 EDT (UTC-04:00)"
        meta: {
            utcISO: date.toISOString(),
            easternZoneName: easternName,
            easternOffsetMinutes: easternOffsetMins
        }
    };
}
export function sanitizeGraphics(content, {
    fsBaseDir,
    allowedExts = [".png", ".jpg", ".jpeg", ".pdf", ".eps"],
    removeOrphanCaptions = true,
} = {}) {
    if (!fsBaseDir) throw new Error("sanitizeGraphics: fsBaseDir is required");

    // Capture all includegraphics occurrences
    const incGfxRE = /\\includegraphics(?:\s*\[[^\]]*\])?\s*\{([^}]+)\}/g;
    const figureBlockRE = /\\begin\{figure\}[\s\S]*?\\end\{figure\}/g;

    // Keep a map of includegraphics matches with their resolved decision
    const decisions = []; // {original, path, resolvedPath, exists, replacement}

    // Helper: resolve candidate with/without extension
    function resolvePath(p) {
        // Unescape common LaTeX escapes in paths (basic)
        const unescaped = p.replace(/\\_/g, "_").replace(/\\ /g, " ");
        // If it's quoted, strip quotes
        const raw = unescaped.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");

        const hasExt = path.extname(raw) !== "";
        const tryPaths = [];
        if (hasExt) {
            tryPaths.push(raw);
        } else {
            for (const ext of allowedExts) tryPaths.push(raw + ext);
        }

        for (const candidate of tryPaths) {
            const abs = path.isAbsolute(candidate) ? candidate : path.resolve(fsBaseDir, candidate);
            if (fs.existsSync(abs)) return { abs, used: candidate };
        }
        return null;
    }

    // First pass: decide which images exist
    let m;
    while ((m = incGfxRE.exec(content)) !== null) {
        const fullMatch = m[0];
        const relPath = m[1].trim();
        const resolved = resolvePath(relPath);

        if (resolved) {
            decisions.push({
                original: fullMatch,
                path: relPath,
                resolvedPath: resolved.abs,
                exists: true,
                replacement: fullMatch.replace(relPath, resolved.used) // normalize to the found ext if we added one
            });
        } else {
            decisions.push({
                original: fullMatch,
                path: relPath,
                resolvedPath: null,
                exists: false,
                replacement: "" // will be removed (or whole figure block removed)
            });
        }
    }

    let output = content;
    const kept = [];
    const removed = [];

    // Second pass: remove/keep in context
    // Remove entire figure block if it contains a non-existent includegraphics
    // Do multiple passes to handle multiple figures
    output = output.replace(figureBlockRE, (block) => {
        const hasInclude = [...block.matchAll(incGfxRE)];
        if (hasInclude.length === 0) return block;

        // If ANY includegraphics in this block is invalid, remove the whole block
        const hasInvalid = hasInclude.some(mm => {
            const full = mm[0];
            const decision = decisions.find(d => d.original === full);
            return decision && !decision.exists;
        });

        if (hasInvalid) {
            // Log removed ones contained here
            for (const mm of hasInclude) {
                const decision = decisions.find(d => d.original === mm[0]);
                if (decision) {
                    if (decision.exists) kept.push(decision.path);
                    else removed.push(decision.path);
                }
            }
            return ""; // drop the entire figure env
        }

        // Otherwise, rewrite any includegraphics to normalized path if needed
        let newBlock = block;
        for (const mm of hasInclude) {
            const decision = decisions.find(d => d.original === mm[0]);
            if (decision && decision.exists && decision.replacement !== decision.original) {
                newBlock = newBlock.replace(decision.original, decision.replacement);
            }
        }
        return newBlock;
    });

    // Third pass: for any invalid includegraphics NOT inside a figure env, remove just the line
    for (const dec of decisions) {
        if (!dec.exists) {
            const before = output;
            output = output.replace(dec.original, "");
            if (before !== output) removed.push(dec.path);
        } else if (dec.replacement !== dec.original) {
            output = output.replace(dec.original, dec.replacement);
            kept.push(dec.path);
        } else {
            kept.push(dec.path);
        }
    }

    // Optional: remove orphan captions/labels left behind after figure removal
    if (removeOrphanCaptions) {
        // Remove standalone \caption{...} or \label{...} lines that are not within figure envs
        output = output
            .replace(/^\s*\\caption\{[^}]*\}\s*$/gm, "")
            .replace(/^\s*\\label\{[^}]*\}\s*$/gm, "");
        // Collapse excessive blank lines
        output = output.replace(/\n{3,}/g, "\n\n");
    }

    return {
        content: output,
        report: {
            kept: Array.from(new Set(kept)),
            removed: Array.from(new Set(removed)),
        }
    };
}
export function middleTrim(str, keepChars = 6000) {
    if (str.length <= keepChars) return str; // no trimming needed

    const half = Math.floor(keepChars / 2);
    const start = str.slice(0, half);
    const end = str.slice(-half);
    const omittedCount = str.length - keepChars;

    return `${start} ....[ ignorable ${omittedCount} characters ].... ${end}`;
}

export function getGeneratedDocumentUrl(fileName) {
    return `${envVariables.SUPABASE_GENERATED_DOC_BUCKET}${fileName}`
}
export async function mergePDFs(pdfPaths, destPath) {
    if (!Array.isArray(pdfPaths) || pdfPaths.length === 0) {
        throw new Error("pdfPaths must be a non-empty array of file paths.");
    }

    const mergedPdf = await PDFDocument.create();

    for (const pdfPath of pdfPaths) {
        // check if file exist
        if(!fs.existsSync(pdfPath)){
            console.warn(`⚠️ PDF file not found, skipping: ${pdfPath}`);
            continue;
        }
        // Load input
        const pdfBytes = fs.readFileSync(pdfPath);
        const pdf = await PDFDocument.load(pdfBytes, { updateMetadata: false });

        // 🔑 Flatten forms if present
        const form = pdf.getForm();
        if (form) {
            const font = await pdf.embedFont(StandardFonts.Helvetica);
            form.updateFieldAppearances(font);
            form.flatten();
        }

        // Copy pages into merged doc
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedBytes = await mergedPdf.save({ useObjectStreams: false });
    fs.writeFileSync(destPath, mergedBytes);

    console.log(`📄 Merged PDF saved to: ${destPath}`);
}
export function stripAgentBlocks(input) {
    // Regex removes everything from <|agent|> up to <|end|>, including newlines
    return input.replace(/<\|agent\|>[\s\S]*?<\|end\|>/g, "").trim();
}
// maskEmailSimple(email, opts)
// opts = { showDomain: true, localKeepStart: 1, localKeepEnd: 0, domainKeepStart: 0, domainKeepTld: true }
export function maskEmailSimple(email, opts = {}) {
    if (!email || typeof email !== 'string') return '';
    const { showDomain = true, localKeepStart = 1, localKeepEnd = 0, domainKeepStart = 0, domainKeepTld = true } = opts;
    const parts = email.split('@');
    if (parts.length !== 2) return email; // invalid format, return as-is

    const local = parts[0];
    const domain = parts[1];

    // mask local part
    const start = local.slice(0, localKeepStart);
    const end = localKeepEnd > 0 ? local.slice(-localKeepEnd) : '';
    const hiddenLocalLen = Math.max(1, local.length - start.length - end.length);
    const maskedLocal = start + '*'.repeat(hiddenLocalLen) + end;

    if (!showDomain) {
        return maskedLocal + '@' + '*****';
    }

    // domain handling: keep TLD optionally
    const domainParts = domain.split('.');
    if (domainParts.length === 1) {
        const dStart = domain.slice(0, domainKeepStart);
        const dHidden = '*'.repeat(Math.max(1, domain.length - dStart.length));
        return `${maskedLocal}@${dStart}${dHidden}`;
    }

    const tld = domainParts.slice(1).join('.');
    const host = domainParts[0];
    const hostStart = host.slice(0, domainKeepStart);
    const hostHidden = '*'.repeat(Math.max(1, host.length - hostStart.length));
    const maskedDomain = domainKeepTld ? `${hostStart}${hostHidden}.${tld}` : `${hostStart}${hostHidden}.***`;
    return `${maskedLocal}@${maskedDomain}`;
}

// Examples
// maskEmailSimple('john.doe@gmail.com') => "j*******@gmail.com" (default)
export function generateOTP() {
    // Combine multiple Math.random() calls for better randomness
    const seed = Math.random() * Date.now();
    const otp = Math.floor(100000 + (seed % 900000));

    // Ensure 6-digit string output with leading zeros
    return otp.toString().padStart(6, '0');
}

export function sanitizeFileName(fileName) {
    return fileName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9\-_.]/g, "")
        .substring(0, 100);
}

async function createFlattenedForOCR(originalPath) {
    const originalBytes = fs.readFileSync(originalPath);
    const pdfDoc = await PDFDocument.load(originalBytes, {
        ignoreEncryption: true,
        updateMetadata: false
    });

    // This is the key: flatten form fields so text becomes visible
    const form = pdfDoc.getForm();
    if (form) {
        form.flatten({
            updateFieldAppearances: true  // ensures text looks exactly as user sees it
        });
    }

    // Save as new PDF bytes (in memory)
    const flattenedBytes = await pdfDoc.save({
        useObjectStreams: false   // better compatibility with some OCR engines
    });

    return flattenedBytes;
}
/**
 * Main OCR function – now works perfectly on filled digital forms
 */
export async function performOCROnPDF(originalPdfPath) {
    try {
        // Step 1: Create flattened version in memory (original stays unchanged!)
        const flattenedPdfBytes = await createFlattenedForOCR(originalPdfPath);

        // Step 2: Upload flattened version to OCR
        const formData = new FormData();
        const blob = new Blob([flattenedPdfBytes], { type: 'application/pdf' });

        formData.append('data0', blob, path.basename(originalPdfPath));
        formData.append('formName', 'sample');

        const response = await fetch('https://backend.jamesscott.tech/webhook/OCR', {
            method: 'POST',
            body: formData
            // No headers needed – fetch adds correct boundary
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`OCR API error ${response.status}: ${errorText}`);
        }

        const ocrResult = await response.json();

        if (Array.isArray(ocrResult) && ocrResult.length > 0) {
            return ocrResult;
        }

        return [];

    } catch (error) {
        console.error(`   OCR Failed:`, error.message);
        return [];
    }
}