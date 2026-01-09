// splitTables.js
// Robust LaTeX table splitter for tabularray (longtblr/tblr) and classic longtable.
// ESM module; no external deps.

/**
 * Public API
 *
 * @param {string} latexSrc - full LaTeX document
 * @param {object} opts
 *  - maxCols: number (default 5) -> if colCount > maxCols, split
 *  - captionSuffixA/B: strings appended to captions
 *  - forceQCols: boolean -> when not splitting tabularray, normalize to Q[]+width=\textwidth
 *  - convertTblrToLongtblr: boolean -> when splitting tblr, emit longtblr (page breaks)
 *  - longtableMinFrac: minimal column fraction for longtable p{<frac>\textwidth}
 *  - debug: boolean -> console.debug
 *
 * @returns {string} transformed LaTeX
 */
export function splitWideTablesInLatex(latexSrc, opts = {}) {
    console.log("🚀 Starting table split process...", latexSrc);
    const cfg = {
        maxCols: 5,
        captionSuffixA: " (Part 1)",
        captionSuffixB: " (Part 2)",
        forceQCols: true,
        convertTblrToLongtblr: true,
        longtableMinFrac: 0.06, // 6% of \textwidth min per column
        debug: false,
        // new knobs (safe defaults)
        parts: null,                // e.g. 3 → force 3 parts; null → auto
        stickyCols: 1,              // repeat first N columns in each part
        maxColsPerPart: null,       // cap columns per part (incl. sticky)
        captionSuffixFmt: " (Part {i})", // used when parts > 2
        ...opts,
    };

    let out = latexSrc;
    out = processEnv(out, "longtblr", (blk) => splitTabularray(blk, "longtblr", cfg));
    out = processEnv(out, "tblr", (blk) => splitTabularray(blk, "tblr", cfg));
    out = processEnv(out, "longtable", (blk) => splitLongtable(blk, cfg));
    console.log("✅ Table split process completed.", out);
    return out;
}

/* -------------------------------------------------------------------------- */
/*                               Env extraction                               */
/* -------------------------------------------------------------------------- */

function processEnv(src, env, transform) {
    let i = 0, out = "";
    for (; ;) {
        const begin = src.indexOf(`\\begin{${env}}`, i);
        if (begin === -1) { out += src.slice(i); break; }
        out += src.slice(i, begin);

        const block = extractEnvBlock(src, begin, env);
        if (!block) { out += src.slice(begin); break; }

        const next = transform(block);
        out += next;
        i = begin + block.length;
    }
    return out;
}

function extractEnvBlock(src, beginIdx, env) {
    const beginTok = `\\begin{${env}}`;
    const endTok = `\\end{${env}}`;

    // Start *after* the initial \begin and set depth=1 for that opener
    let depth = 1;
    let j = beginIdx + beginTok.length;

    while (j < src.length) {
        const nextBegin = src.indexOf(beginTok, j);
        const nextEnd = src.indexOf(endTok, j);

        if (nextEnd === -1) return null; // unterminated

        if (nextBegin !== -1 && nextBegin < nextEnd) {
            // nested begin
            depth++;
            j = nextBegin + beginTok.length;
            continue;
        }

        // we saw an end
        depth--;
        j = nextEnd + endTok.length;

        if (depth === 0) {
            // matched the initial begin
            return src.slice(beginIdx, j);
        }
    }
    return null;
}


/* -------------------------------------------------------------------------- */
/*                              Balanced scanners                             */
/* -------------------------------------------------------------------------- */

function takeBalanced(src, startIdx, openChar, closeChar) {
    if (src[startIdx] !== openChar) return null;
    let depth = 0;
    for (let i = startIdx; i < src.length; i++) {
        const ch = src[i];
        const prev = src[i - 1];

        // Skip escaped next char: "\{" "\[" "\]"
        if (ch === "\\" && prev !== "\\") { i += 1; continue; }

        if (ch === openChar) depth++;
        else if (ch === closeChar) depth--;

        if (depth === 0) return { text: src.slice(startIdx, i + 1), end: i + 1 };
    }
    return null; // unbalanced
}

const stripComments = (s) => s.replace(/(^|[^\\])%[^\n]*$/gm, "$1");

/* -------------------------------------------------------------------------- */
/*                              Tabularray parser                             */
/* -------------------------------------------------------------------------- */

function parseTabularrayHeader(block, envName) {
    const beginTok = `\\begin{${envName}}`;
    const endTok = `\\end{${envName}}`;
    const b = block.indexOf(beginTok);
    if (b < 0) return null;

    let i = b + beginTok.length;

    // skip whitespace/comments
    while (i < block.length) {
        if (/\s/.test(block[i])) { i++; continue; }
        if (block[i] === "%" && block[i - 1] !== "\\") { while (i < block.length && block[i] !== "\n") i++; continue; }
        break;
    }

    // [options]?
    let optBracket = "";
    if (block[i] === "[") {
        const opt = takeBalanced(block, i, "[", "]");
        if (!opt) return null;
        optBracket = opt.text;
        i = opt.end;
        while (i < block.length && /\s/.test(block[i])) i++;
    }

    // {spec}?
    let specBrace = "";
    if (block[i] === "{") {
        const spec = takeBalanced(block, i, "{", "}");
        if (!spec) return null;
        specBrace = spec.text;
        i = spec.end;
    }

    const e = block.lastIndexOf(endTok);
    if (e < 0) return null;
    const body = block.slice(i, e);
    return { optBracket, specBrace, body };
}

/* -------------------------------------------------------------------------- */
/*                               longtable parser                             */
/* -------------------------------------------------------------------------- */

function parseLongtableHeader(block) {
    const beginTok = `\\begin{longtable}`;
    const endTok = `\\end{longtable}`;
    const b = block.indexOf(beginTok);
    if (b < 0) return null;

    let i = b + beginTok.length;
    while (i < block.length && /\s/.test(block[i])) i++;

    const spec = takeBalanced(block, i, "{", "}");
    if (!spec) return null;
    const specBrace = spec.text;
    i = spec.end;

    const e = block.lastIndexOf(endTok);
    if (e < 0) return null;
    const body = block.slice(i, e);

    return { specBrace, body };
}

/* -------------------------------------------------------------------------- */
/*                             Row/Cell tokenizers                            */
/* -------------------------------------------------------------------------- */

function rowSplit(body) {
    const norm = body.replace(/\r\n/g, "\n").trim();
    const rawLines = norm.split(/\n+/).map(s => s.trim()).filter(Boolean);

    const rows = [];
    let cur = "";
    for (const line of rawLines) {
        // Skip pure LaTeX commands that aren't row content
        if (/^\\(hline|cline|toprule|midrule|bottomrule|arrayrulecolor|rowcolor)/.test(line)) continue;

        cur += (cur ? " " : "") + line;
        const ampCount = (cur.match(/(^|[^\\])&/g) || []).length;

        // End of row: has \\ or \tabularnewline, or we have multiple ampersands (multi-column)
        if (/(\\\\|\\tabularnewline)\s*$/.test(cur) || ampCount > 0) {
            const cleaned = cur.replace(/(\\\\|\\tabularnewline)\s*$/, "").trim();
            if (cleaned && /(^|[^\\])&/.test(cleaned)) {
                rows.push(cleaned);
            }
            cur = "";
        }
    }
    // Handle any remaining content
    if (cur.trim()) {
        const cleaned = cur.replace(/(\\\\|\\tabularnewline)\s*$/, "").trim();
        if (cleaned && /(^|[^\\])&/.test(cleaned)) {
            rows.push(cleaned);
        }
    }

    return rows;
}

function splitCells(row) {
    const cells = [];
    let buf = "";
    let brace = 0, bracket = 0, math = 0;

    for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        const prev = row[i - 1];

        // toggle math mode on unescaped $
        if (ch === "$" && prev !== "\\") { math = 1 - math; buf += ch; continue; }

        if (!math) {
            if (ch === "{" && prev !== "\\") { brace++; buf += ch; continue; }
            if (ch === "}" && prev !== "\\") { brace = Math.max(0, brace - 1); buf += ch; continue; }
            if (ch === "[" && prev !== "\\") { bracket++; buf += ch; continue; }
            if (ch === "]" && prev !== "\\") { bracket = Math.max(0, bracket - 1); buf += ch; continue; }

            if (ch === "&" && prev !== "\\" && brace === 0 && bracket === 0) {
                cells.push(buf.trim());
                buf = "";
                continue;
            }
        }

        buf += ch;
    }
    // Always push the final buffer (even if empty, to preserve column count)
    cells.push(buf.trim());
    return cells;
}

/* -------------------------------------------------------------------------- */
/*                        Common helpers / formatting                         */
/* -------------------------------------------------------------------------- */

function hasSpanning(s) {
    return /(\\multicolumn|\\multirow|\\SetCell\[[^\]]*?(r=|c=))/i.test(s);
}

function range(a, b) { const v = []; for (let k = a; k < b; k++)v.push(k); return v; }
function pick(arr, idxs) { return idxs.map(i => arr[i] ?? ""); }

function splitTopLevelKeyVals(s) {
    const out = [];
    let key = "", val = "", buf = "", eq = false, brace = 0, bracket = 0;
    const push = () => { const k = key.trim(); const v = (eq ? val : buf).trim(); if (k) out.push([k, v || ""]); key = ""; val = ""; buf = ""; eq = false; };
    for (let i = 0; i < s.length; i++) {
        const ch = s[i], p = s[i - 1];
        if (ch === "{" && p !== "\\") brace++;
        else if (ch === "}" && p !== "\\") brace = Math.max(0, brace - 1);
        else if (ch === "[" && p !== "\\") bracket++;
        else if (ch === "]" && p !== "\\") bracket = Math.max(0, bracket - 1);
        if (!eq && ch === "=" && brace === 0 && bracket === 0) { key = buf; buf = ""; eq = true; continue; }
        if (ch === "," && brace === 0 && bracket === 0) { if (eq) { val = buf; push(); } else { key = buf; push(); } continue; }
        buf += ch;
    }
    if (buf.trim()) { if (eq) { val = buf; push(); } else { key = buf; push(); } }
    return out;
}

function stripTexForWeight(s) {
    return s
        .replace(/\\[a-zA-Z]+\*?(?:\[[^\]]*\])?(?:\{[^}]*\})?/g, " ")
        .replace(/[{}]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/* -------------------------------------------------------------------------- */
/*                        Tabularray (longtblr/tblr) path                     */
/* -------------------------------------------------------------------------- */

function splitTabularray(block, envName, cfg) {
    if (hasSpanning(block)) return block;

    const parsed = parseTabularrayHeader(block, envName);
    if (!parsed) return block;

    const { optBracket, specBrace, body } = parsed;
    const rows = rowSplit(stripComments(body));
    if (!rows.length) return block;

    // header MUST be computed before we can know colCount
    const headerRow = splitCells(rows[0]);
    const colCount = headerRow.length;
    if (cfg.debug) console.debug(`[${envName}] detected columns:`, colCount);

    if (colCount <= cfg.maxCols) {
        return cfg.forceQCols
            ? rebuildSingleTabularray(envName, optBracket, specBrace, rows, cfg)
            : block;
    }
    // normalize header + data rows to the same length
    const normalizedRows = [
        headerRow,
        ...rows.slice(1).map(r => {
            const c = splitCells(r);
            while (c.length < colCount) c.push("");
            return c.slice(0, colCount);
        })
    ];
    const header = normalizedRows[0];
    const dataRows = normalizedRows.slice(1);

    const caption = readTabularrayOption(optBracket, "caption");
    const label = readTabularrayOption(optBracket, "label");

    // Calculate widths and enhance config for width-based splitting
    const headerWidths = calculateColumnWidths(header);
    const enhancedCfg = { ...cfg, headerWidths };

    // Decide parts with enhanced config
    const { parts: partIdxSets } = computeParts(colCount, enhancedCfg);
    const outEnv = (envName === "tblr" && cfg.convertTblrToLongtblr) ? "longtblr" : envName;

    const blocks = partIdxSets.map((idxs, i) => {
        const hdr = pick(header, idxs);
        const rowsPicked = dataRows.map(r => pick(r, idxs));
        const cap = captionForPart(caption, i, partIdxSets.length, cfg);
        const lab = label ? (label + alphaSuffix(i)) : undefined;

        return buildTabularrayBlock(
            outEnv, optBracket, specBrace, hdr, rowsPicked, cfg, cap, lab
        );
    });

    return blocks.join("\n\n");


}

function readTabularrayOption(optB, key) {
    if (!optB) return "";
    const inside = optB.startsWith("[") && optB.endsWith("]") ? optB.slice(1, -1) : optB;
    const kv = splitTopLevelKeyVals(inside);
    for (const [k, v] of kv) if (k.trim() === key) return String(v || "").replace(/^\{|\}$/g, "").trim();
    return "";
}

function rebuildTabularrayOptions(optB, caption, label) {
    const inside = optB && optB.startsWith("[") && optB.endsWith("]") ? optB.slice(1, -1) : (optB || "");
    const kv = inside ? splitTopLevelKeyVals(inside) : [];
    const dict = Object.fromEntries(kv);
    if (caption) dict.caption = `{${caption}}`;
    if (label) dict.label = `{${label}}`;
    const rebuilt = Object.entries(dict).map(([k, v]) => `${k}=${v}`).join(", ");
    return rebuilt ? `[${rebuilt}]` : "";
}

function buildQColspec(headerArr) {
    // IMPROVED: Calculate weights based on actual content length with better scaling
    const lens = headerArr.map(h => Math.max(1, stripTexForWeight(h).length));
    const sum = lens.reduce((a, b) => a + b, 0) || 1;

    const weights = lens.map(L => {
        const proportional = L / sum;
        const scaled = proportional * headerArr.length;
        // More generous bounds: 0.5-5.0 instead of 0.8-3.0
        const bounded = Math.min(5.0, Math.max(0.5, scaled));
        return Number(bounded.toFixed(2));
    });

    // Normalize to preserve total width
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const normalized = weights.map(w => Number((w * headerArr.length / weightSum).toFixed(2)));

    return `{|${normalized.map(w => `Q[${w},l]`).join("|")}|}`;
}

function normalizeTabularraySpec(specB, qspec) {
    const raw = (specB || "").trim();
    const inner = raw.startsWith("{") && raw.endsWith("}") ? raw.slice(1, -1) : raw;

    // No existing spec -> synthesize a clean one.
    if (!inner) {
        return `{ colspec = ${qspec}, width = \\textwidth, rowhead = 1, hlines, vlines }`;
    }

    const pairs = splitTopLevelKeyVals(inner);
    const dict = Object.fromEntries(pairs);

    // Force sane defaults/overrides
    dict.width = "\\textwidth";
    dict.colspec = qspec;                 // ← keep braces, e.g. "{|Q[1,l]|...|}"
    dict.rowhead = dict.rowhead || "1";

    // Ensure bare keys (no "= hlines")
    if ("hlines" in dict) dict.hlines = "";
    if ("vlines" in dict) dict.vlines = "";
    if (!("hlines" in dict)) dict.hlines = "";
    if (!("vlines" in dict)) dict.vlines = "";

    const rebuilt = Object.entries(dict)
        .map(([k, v]) => (v === "" ? k : `${k} = ${v}`))
        .join(", ");
    return `{ ${rebuilt} }`;
}


function rebuildSingleTabularray(envName, optB, specB, allRows, cfg) {
    const hdr = splitCells(allRows[0]);
    const qspec = buildQColspec(hdr);
    const specKV = normalizeTabularraySpec(specB, qspec);
    const outEnv = (envName === "tblr" && cfg.convertTblrToLongtblr) ? "longtblr" : envName;
    const bodyText = allRows.map(r => r + " \\\\").join("\n\n");
    return `\\begin{${outEnv}}${optB || ""}\n${specKV}\n${bodyText}\n\\end{${outEnv}}`;
}

function buildTabularrayBlock(envName, optB, specB, headerArr, rows, cfg, captionMaybe, labelMaybe) {
    const qspec = buildQColspec(headerArr);
    const specKV = normalizeTabularraySpec(specB, qspec);
    const newOpt = rebuildTabularrayOptions(optB, captionMaybe, labelMaybe);

    const hdrLine = headerArr.join(" & ") + " \\\\";
    const rowsText = rows.map(r => r.join(" & ") + " \\\\").join("\n\n");

    return `\\begin{${envName}}${newOpt}\n${specKV}\n${hdrLine}\n\n${rowsText}\n\\end{${envName}}`;
}

/* -------------------------------------------------------------------------- */
/*                               longtable path                               */
/* -------------------------------------------------------------------------- */

function splitLongtable(block, cfg) {
    // refuse if advanced head/foot sections exist; or spanning
    if (/\\endfirsthead|\\endhead|\\endfoot|\\endlastfoot/.test(block)) return block;
    if (hasSpanning(block)) return block;

    const parsed = parseLongtableHeader(block);
    if (!parsed) return block;

    const { specBrace, body } = parsed;

    // Capture caption and (optional) label on same logical line; remove from body for row parsing
    let caption = "";
    let label = "";
    let bodyForRows = body;

    const capRe = /\\caption\s*\{([^}]*)\}\s*(?:\\label\{([^}]*)\})?\s*\\\\?/m;
    const mCap = capRe.exec(body);
    if (mCap) {
        caption = mCap[1].trim();
        label = (mCap[2] || "").trim();
        bodyForRows = body.replace(mCap[0], "").trim();
    }

    const rows = rowSplit(stripComments(bodyForRows));
    if (!rows.length) return block;

    const headerRaw = splitCells(rows[0]);
    const colCount = headerRaw.length;
    if (cfg.debug) console.debug(`[longtable] detected columns:`, colCount);

    if (colCount <= cfg.maxCols) return block;

    // Normalize ALL rows (including header) to ensure consistent cell counts
    const normalized = rows.map(r => {
        const c = splitCells(r);
        while (c.length < colCount) c.push("");
        return c.slice(0, colCount);
    });
    const header = normalized[0];  // Use normalized header
    const dataRows = normalized.slice(1);

    // Calculate widths and enhance config for width-based splitting
    const headerWidths = calculateColumnWidths(header);
    const enhancedCfg = { ...cfg, headerWidths };

    const { parts: partIdxSets } = computeParts(colCount, enhancedCfg);

    const blocks = partIdxSets.map((idxs, i) => {
        const hdr = pick(header, idxs);
        const rowsPicked = dataRows.map(r => pick(r, idxs));
        const cap = caption ? captionForPart(caption, i, partIdxSets.length, cfg) : "";
        const lab = label ? (label + alphaSuffix(i)) : "";

        return buildLongtableBlock(
            cap, lab, buildLongtableColspec(hdr, cfg), hdr, rowsPicked
        );
    });

    return blocks.join("\n\n");

}

function buildLongtableColspec(headerArr, cfg) {
    // IMPROVED: Better proportional sizing for longtable
    const lens = headerArr.map(h => Math.max(1, stripTexForWeight(h).length));
    const sum = lens.reduce((a, b) => a + b, 0) || 1;

    const min = cfg.longtableMinFrac;

    // True proportional fractions (was buggy: multiplied by 1)
    let fracs = lens.map(L => {
        const proportion = L / sum;
        return Math.max(min, proportion * 0.95);
    });

    // Normalize to ensure sum <= 0.95
    const tot = fracs.reduce((a, b) => a + b, 0);
    if (tot > 0.95) {
        fracs = fracs.map(f => (f * 0.95) / tot);
    }

    const cols = fracs.map(f => `p{${f.toFixed(3)}\\textwidth}`);
    return `|${cols.join("|")}|`;
}

function buildLongtableBlock(caption, label, pspec, headerArr, rows) {
    const capLine = caption
        ? (`\\caption{${caption}}` + (label ? `\\label{${label}}` : "") + `\\\\\n`)
        : "";
    const hdr = headerArr.join(" & ") + " \\\\";
    const rowsText = rows.map(r => r.join(" & ") + " \\\\").join("\n\n");
    return `\\begin{longtable}{${pspec}}\n${capLine}${hdr}\n\\hline\n${rowsText}\n\\end{longtable}`;
}
function alphaSuffix(i) { // 0->a, 1->b, 2->c ...
    const a = "abcdefghijklmnopqrstuvwxyz";
    return "-" + (i < a.length ? a[i] : ("p" + (i + 1)));
}
function captionForPart(base, i, total, cfg) {
    if (!base) return "";
    if (total === 2 && (i === 0 || i === 1)) {
        return i === 0 ? base + cfg.captionSuffixA : base + cfg.captionSuffixB;
    }
    return base + cfg.captionSuffixFmt.replace("{i}", String(i + 1));
}

/**
 * Calculate approximate column widths based on content
 * Returns array of relative widths (not normalized)
 */
function calculateColumnWidths(headerArr) {
    const lens = headerArr.map(h => Math.max(1, stripTexForWeight(h).length));
    const sum = lens.reduce((a, b) => a + b, 0) || 1;
    return lens.map(L => L / sum);
}

/**
 * Find optimal split points that balance total width
 * Returns array of split indices (not including 0 or colCount)
 */
function findWidthBalancedSplits(widths, numParts, stickyCount) {
    if (numParts <= 1) return [];

    const nonStickyWidths = widths.slice(stickyCount);
    const stickyWidth = widths.slice(0, stickyCount).reduce((a, b) => a + b, 0);
    const nonStickyTotal = nonStickyWidths.reduce((a, b) => a + b, 0);

    const targetWidth = (stickyWidth * numParts + nonStickyTotal) / numParts;

    const splits = [];
    let currentWidth = stickyWidth;
    let currentIdx = 0;

    for (let p = 0; p < numParts - 1; p++) {
        while (currentIdx < nonStickyWidths.length && currentWidth < targetWidth) {
            currentWidth += nonStickyWidths[currentIdx];
            currentIdx++;
        }
        splits.push(stickyCount + currentIdx);
        currentWidth = stickyWidth;
    }

    return splits;
}

function computeParts(colCount, cfg) {
    const sticky = Math.max(1, Math.min(cfg.stickyCols || 1, colCount - 1));
    const nonSticky = Math.max(1, colCount - sticky);

    let numParts = 2;

    if (cfg.maxColsPerPart && cfg.maxColsPerPart > sticky) {
        const chunk = Math.max(1, cfg.maxColsPerPart - sticky);
        numParts = Math.max(2, Math.ceil(nonSticky / chunk));
    } else if (cfg.maxCols && cfg.maxCols > sticky) {
        const chunk = Math.max(1, cfg.maxCols - sticky);
        numParts = Math.max(2, Math.ceil(nonSticky / chunk));
    } else if (cfg.parts && cfg.parts > 1) {
        numParts = cfg.parts;
    }

    const parts = [];

    // Width-based splitting if available
    if (cfg.headerWidths && cfg.headerWidths.length === colCount) {
        const splits = findWidthBalancedSplits(cfg.headerWidths, numParts, sticky);

        for (let p = 0; p < numParts; p++) {
            const idxs = [];

            // Sticky columns
            for (let s = 0; s < sticky; s++) {
                idxs.push(s);
            }

            // Non-sticky range
            const startCol = p === 0 ? sticky : splits[p - 1];
            const endCol = p === numParts - 1 ? colCount : splits[p];

            for (let k = startCol; k < endCol; k++) {
                idxs.push(k);
            }

            if (idxs.length > sticky) {
                parts.push(idxs);
            }
        }
    } else {
        // Improved column-count-based splitting (no gaps)
        for (let p = 0; p < numParts; p++) {
            const idxs = [];

            for (let s = 0; s < sticky; s++) {
                idxs.push(s);
            }

            // Fixed: continuous distribution
            const nonStickyStart = Math.floor(p * nonSticky / numParts);
            const nonStickyEnd = Math.floor((p + 1) * nonSticky / numParts);

            for (let k = nonStickyStart; k < nonStickyEnd; k++) {
                const actualIdx = sticky + k;
                if (actualIdx < colCount) {
                    idxs.push(actualIdx);
                }
            }

            if (idxs.length > sticky) {
                parts.push(idxs);
            }
        }
    }

    // Fallback
    if (parts.length < 2) {
        const mid = sticky + Math.ceil(nonSticky / 2);
        parts.length = 0;

        const part1 = [];
        const part2 = [];

        for (let s = 0; s < sticky; s++) {
            part1.push(s);
            part2.push(s);
        }

        for (let k = sticky; k < mid && k < colCount; k++) {
            part1.push(k);
        }
        for (let k = mid; k < colCount; k++) {
            part2.push(k);
        }

        if (part1.length > sticky) parts.push(part1);
        if (part2.length > sticky) parts.push(part2);

        if (parts.length === 0) {
            parts.push([...Array(colCount).keys()]);
        }
    }

    return { sticky, parts };
}
