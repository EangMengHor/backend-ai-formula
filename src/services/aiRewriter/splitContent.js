// chunkLatex.js
// Robust LaTeX chunker with logical boundaries + soft token limits
// No external deps. ESM module.

export function chunkLatex(latex, opts = {}) {
    const cfg = {
        targetTokens: 2000,
        softOverflowPct: 0.12,          // allow up to +12% overflow to keep a unit intact
        softOverflowTokensMin: 250,     // or up to +250 tokens overflow, whichever larger
        minChunkTokens: 50,            // avoid tiny chunks when possible
        paragraphNewlines: 2,           // paragraph break on ≥ 2 consecutive newlines
        estimate: estimateTokens,       // token estimator function
        ...opts,
    };

    // 1) Token estimator shortcut
    const est = (s) => Math.max(1, cfg.estimate(s));

    // 2) Build a flat stream of logical units with offsets
    const units = scanUnits(latex);

    // 3) Post-process: attach types + token estimates
    for (const u of units) {
        u.tokens = est(u.text);
    }

    // 4) Pack units into chunks with soft limit
    const chunks = packUnits(units, latex, cfg);

    // 5) Assign compact IDs (AA, AB, ..., AZ, BA, ...)
    for (let i = 0; i < chunks.length; i++) {
        chunks[i].id = toAAId(i); // e.g., 0 -> AA
    }

    return chunks;
}

/* -------------------------------------------------------------------------- */
/*                                Unit scanner                                */
/* -------------------------------------------------------------------------- */

function scanUnits(src) {
    const envAtomic = new Set([
        "tblr", "longtable", "tabular", "tabularx", "table", "figure",
        "equation", "align", "gather", "multline", "tikzpicture", "axis",
        "verbatim", "lstlisting", "minted", "tabular*", "tabu", "tabularray"
    ]);
    const listEnvs = new Set(["itemize", "enumerate", "description"]);
    const codeEnvs = new Set(["verbatim", "lstlisting", "minted"]);

    // Sectioning commands (order matters; higher-level first)
    const sectionCmds = [
        "section", "subsection", "subsubsection", "paragraph", "subparagraph"
    ];

    const units = [];
    let i = 0;

    while (i < src.length) {
        // Skip comments-only lines while preserving offsets
        // (We still include comments if they are embedded inside blocks.)
        // Here we just look for structural boundaries first.

        // 1) Sectioning command?
        const sec = matchSectioning(src, i, sectionCmds);
        if (sec) {
            units.push({
                type: "header",
                level: sec.level,
                name: sec.name,
                start: sec.start,
                end: sec.end,
                text: src.slice(sec.start, sec.end),
            });
            i = sec.end;
            continue;
        }

        // 2) Environment?
        const env = matchEnvironment(src, i);
        if (env) {
            const name = env.name;
            const type =
                envAtomic.has(name) ? `env:${name}` :
                    listEnvs.has(name) ? "list" :
                        codeEnvs.has(name) ? "code" : `env:${name}`;
            units.push({
                type,
                start: env.start,
                end: env.end,
                text: src.slice(env.start, env.end),
            });
            i = env.end;
            continue;
        }

        // 3) Display math: \[...\] or $$...$$ (atomic)
        const math = matchDisplayMath(src, i);
        if (math) {
            units.push({
                type: "math",
                start: math.start,
                end: math.end,
                text: src.slice(math.start, math.end),
            });
            i = math.end;
            continue;
        }

        // 4) Plain text segment until next boundary
        const nextIdx = findNextBoundary(src, i);
        const segment = src.slice(i, nextIdx);

        // Split this segment by paragraphs (blank-line separated)
        const paraUnits = splitParagraphs(segment, i);
        for (const p of paraUnits) {
            // ignore whitespace-only
            if (!/\S/.test(p.text)) continue;
            units.push(p);
        }

        i = nextIdx;
    }

    // Merge a header with immediately following whitespace-only paragraph units
    // (keeps headers cleanly attached to content)
    return coalesceWhitespaceAfterHeader(units);
}

/* ------------------------------ match helpers ----------------------------- */

function matchSectioning(src, i, sectionCmds) {
    // Accept starred or unstarred: \section{...}, \section*{...}
    // Must start at a backslash for safety.
    if (src[i] !== "\\") return null;

    for (let idx = 0; idx < sectionCmds.length; idx++) {
        const name = sectionCmds[idx];
        const re = new RegExp(
            String.raw`\\${name}\*?\s*(\[[^\]]*\]\s*)?\{`, "y"
        );
        re.lastIndex = i;
        const m = re.exec(src);
        if (m) {
            // Find the balanced {...} that starts at m.lastIndex-1 (we matched the '{')
            const braceStart = re.lastIndex - 1;
            const br = takeBalanced(src, braceStart, "{", "}");
            if (!br) return null;
            const end = br.end;
            return { start: i, end, name, level: idx + 1 };
        }
    }
    return null;
}

function matchEnvironment(src, i) {
    // \begin{env}...[balanced]...\end{env}
    const beginRe = /\s*\\begin\{([a-zA-Z*]+)\}/y;
    beginRe.lastIndex = i;
    const m = beginRe.exec(src);
    if (!m) return null;

    const name = m[1];
    const block = takeEnvBlock(src, m.index + m[0].length, name);
    if (!block) return null;

    return { name, start: m.index, end: block.end };
}

function takeEnvBlock(src, afterBeginIdx, name) {
    const beginTok = `\\begin{${name}}`;
    const endTok = `\\end{${name}}`;
    let depth = 1;
    let j = afterBeginIdx;

    while (j < src.length) {
        const b = src.indexOf(beginTok, j);
        const e = src.indexOf(endTok, j);
        if (e === -1) return null;

        if (b !== -1 && b < e) {
            depth++;
            j = b + beginTok.length;
            continue;
        } else {
            depth--;
            j = e + endTok.length;
            if (depth === 0) {
                return { end: j };
            }
        }
    }
    return null;
}

function matchDisplayMath(src, i) {
    // $$ ... $$   or   \[ ... \]
    // We only trigger if exactly "$$" or "\[" appears at i (whitespace ignored before is fine).
    if (src.startsWith("$$", i)) {
        const close = src.indexOf("$$", i + 2);
        if (close !== -1) {
            return { start: i, end: close + 2 };
        }
    }
    if (src.startsWith("\\[", i)) {
        const close = src.indexOf("\\]", i + 2);
        if (close !== -1) {
            return { start: i, end: close + 2 };
        }
    }
    return null;
}

function findNextBoundary(src, from) {
    // Next: \section-like, \begin{...}, $$, \[
    const idxs = [];
    const b1 = findRegexForward(src, /\\(section|subsection|subsubsection|paragraph|subparagraph)\*?\s*(\[[^\]]*\]\s*)?\{/g, from);
    if (b1 !== -1) idxs.push(b1);
    const b2 = findRegexForward(src, /\\begin\{[a-zA-Z*]+\}/g, from);
    if (b2 !== -1) idxs.push(b2);
    const b3 = src.indexOf("$$", from);
    if (b3 !== -1) idxs.push(b3);
    const b4 = src.indexOf("\\[", from);
    if (b4 !== -1) idxs.push(b4);

    if (idxs.length === 0) return src.length;
    return Math.min(...idxs);
}

function findRegexForward(src, re, from) {
    re.lastIndex = from;
    const m = re.exec(src);
    return m ? m.index : -1;
}

function splitParagraphs(segment, baseIdx, paragraphNewlines = 2) {
    // Split on N or more consecutive newlines (default 2)
    const re = paragraphNewlines >= 2
        ? new RegExp(`(?:\\r?\\n){${paragraphNewlines},}`, "g")
        : /\r?\n/g;

    const out = [];
    let last = 0, m;
    while ((m = re.exec(segment)) !== null) {
        const a = last;
        const b = m.index;
        if (b > a) {
            const start = baseIdx + a;
            const end = baseIdx + b;
            out.push({ type: "paragraph", start, end, text: segment.slice(a, b) });
        }
        last = re.lastIndex;
    }
    if (last < segment.length) {
        const start = baseIdx + last;
        const end = baseIdx + segment.length;
        out.push({ type: "paragraph", start, end, text: segment.slice(last) });
    }
    return out;
}

function coalesceWhitespaceAfterHeader(units) {
    const out = [];
    for (let i = 0; i < units.length; i++) {
        const u = units[i];
        if (u.type === "header" && i + 1 < units.length) {
            const n = units[i + 1];
            // If next is paragraph AND only whitespace, merge into header
            if (n.type === "paragraph" && !/\S/.test(n.text)) {
                out.push({
                    ...u,
                    end: n.end,
                    text: u.text + n.text
                });
                i++; // skip next
                continue;
            }
        }
        out.push(u);
    }
    return out;
}

/* ------------------------------ balanced scan ----------------------------- */

function takeBalanced(src, startIdx, openChar, closeChar) {
    if (src[startIdx] !== openChar) return null;
    let depth = 0;
    for (let i = startIdx; i < src.length; i++) {
        const ch = src[i];
        const prev = src[i - 1];
        if (ch === "\\" && prev !== "\\") { i += 1; continue; } // skip escaped next char
        if (ch === openChar) depth++;
        else if (ch === closeChar) depth--;
        if (depth === 0) return { end: i + 1 };
    }
    return null;
}

/* -------------------------------------------------------------------------- */
/*                                Pack into chunks                            */
/* -------------------------------------------------------------------------- */

function packUnits(units, src, cfg) {
    const chunks = [];
    const softMax = (n) => Math.max(n * (1 + cfg.softOverflowPct), n + cfg.softOverflowTokensMin);

    let curStart = null;
    let curEnd = null;
    let curTokens = 0;
    let curParts = [];    // array of units or sub-units for the current chunk
    let curTypes = new Set();
    let lastType = null;

    const flush = () => {
        if (!curParts.length) return;
        const text = src.slice(curStart, curEnd);
        chunks.push({
            id: "", // filled later
            type: decideChunkType(curTypes, lastType),
            isNextPart: false, // updated below for splits
            content: text,
            start: curStart,
            end: curEnd,
            tokens: curTokens
        });
        curStart = curEnd = null;
        curTokens = 0;
        curParts = [];
        curTypes = new Set();
    };

    const addUnit = (u) => {
        if (curParts.length === 0) {
            curStart = u.start;
            curEnd = u.end;
            curTokens = u.tokens;
            curParts = [u];
            curTypes.add(u.type);
            lastType = u.type;
            return;
        }
        curEnd = u.end;
        curTokens += u.tokens;
        curParts.push(u);
        curTypes.add(u.type);
        lastType = u.type;
    };

    const trySplitTextUnit = (u, target, src) => {
        // Split paragraphs/text (not atomic) by sentences, then by words if needed
        if (u.type !== "paragraph" && u.type !== "text-block" && u.type !== "env:longtblr") return [u]; // no split
        const est = cfg.estimate;

        // If it fits with softMax, keep whole
        if (est(u.text) <= Math.floor(target * (1 + cfg.softOverflowPct)) + cfg.softOverflowTokensMin) {
            return [u];
        }

        // 1) Sentence split
        const sentPieces = splitSentences(u.text).map(({ start, end }) => ({
            type: u.type, start: u.start + start, end: u.start + end, text: u.text.slice(start, end)
        }));
        if (sentPieces.length > 1) {
            const res = rePackPieces(sentPieces, target, est);
            if (res.length) return res;
        }

        // 2) Word split fallback
        const wordPieces = splitWords(u.text).map(({ start, end }) => ({
            type: u.type, start: u.start + start, end: u.start + end, text: u.text.slice(start, end)
        }));
        return rePackPieces(wordPieces, target, est);
    };

    const softMaxTokens = (n) => Math.floor(softMax(n));

    for (let idx = 0; idx < units.length; idx++) {
        const u = units[idx];

        // If adding u keeps us under target → add
        if (curTokens + u.tokens <= cfg.targetTokens) {
            addUnit(u);
            continue;
        }

        // If adding u exceeds, but within soft overflow → add
        const would = curTokens + u.tokens;
        if (would <= softMaxTokens(cfg.targetTokens) || (curTokens < cfg.minChunkTokens && would < 2 * cfg.targetTokens)) {
            addUnit(u);
            continue;
        }

        // If current chunk has something, flush it
        if (curParts.length) flush();

        // Now u alone is too big. If atomic, keep as single oversize chunk.
        if (isAtomicType(u.type)) {
            addUnit(u);
            flush();
            continue;
        }

        // Try to split text/paragraph unit
        const pieces = trySplitTextUnit(u, cfg.targetTokens, src);
        if (pieces.length === 1) {
            // Could not split meaningfully; accept oversize
            addUnit(u);
            flush();
            continue;
        }

        // Re-add the split pieces as their own units (they already carry offsets/text)
        for (let k = 0; k < pieces.length; k++) {
            const p = pieces[k];
            p.tokens = cfg.estimate(p.text);
            if (curTokens + p.tokens > cfg.targetTokens) {
                if (curParts.length) flush();
            }
            addUnit(p);
            // If a single piece is still very large, force flush to avoid infinite packing
            if (p.tokens > softMaxTokens(cfg.targetTokens)) {
                flush();
            }
        }
        flush();
    }

    flush();

    // Mark isNextPart where consecutive chunks came from splitting a single unit
    // (We detect by adjacency of offsets and type continuity.)
    for (let i = 1; i < chunks.length; i++) {
        const prev = chunks[i - 1];
        const cur = chunks[i];
        // If current immediately follows previous and they are both the same type and likely a split
        if (prev.end === cur.start && (prev.type === cur.type || prev.type.startsWith("paragraph") && cur.type.startsWith("paragraph"))) {
            cur.isNextPart = true;
        }
    }

    return chunks;
}

function decideChunkType(types, lastType) {
    // Prefer the most recent non-paragraph atomic type if present
    const arr = Array.from(types);
    const atomic = arr.find(t => isAtomicType(t));
    if (atomic) return atomic;
    if (arr.includes("header") && arr.length === 1) return "header";
    if (arr.includes("header")) return "header+content";
    if (arr.length === 1) return arr[0];
    return lastType || "text-block";
}

function isAtomicType(t) {
    return t.startsWith("env:") || t === "math" || t === "list" || t === "code" || t === "figure" || t === "table";
}

/* ------------------------ paragraph/text splitting utils ------------------ */

function splitSentences(s) {
    // Very light-weight sentence splitter. Keeps offsets.
    // Split on . ! ? followed by whitespace/newline and a capital or end.
    const out = [];
    let start = 0;
    const re = /([.!?])(\s+|$)(?=[A-Z\\]|$)/g;
    let m;
    while ((m = re.exec(s)) !== null) {
        const end = m.index + m[1].length; // include the punctuation
        out.push({ start, end });
        start = m.index + m[0].length;
    }
    if (start < s.length) out.push({ start, end: s.length });
    return out.filter(({ start, end }) => end > start);
}

function splitWords(s) {
    const out = [];
    let start = 0;
    const re = /\s+/g;
    let m;
    while ((m = re.exec(s)) !== null) {
        const end = m.index;
        if (end > start) out.push({ start, end });
        start = re.lastIndex;
    }
    if (start < s.length) out.push({ start, end: s.length });
    return out;
}

function rePackPieces(pieces, target, estimate) {
    const chunks = [];
    let cur = [];
    let curTokens = 0;
    const allow = Math.floor(target * 1.12) + 250;

    for (const p of pieces) {
        const t = estimate(p.text);
        if (curTokens + t <= target || (curTokens + t <= allow && cur.length > 0)) {
            cur.push(p);
            curTokens += t;
        } else {
            if (cur.length) chunks.push(joinPieces(cur));
            cur = [p];
            curTokens = t;
        }
    }
    if (cur.length) chunks.push(joinPieces(cur));
    return chunks;
}

function joinPieces(ps) {
    const start = ps[0].start;
    const end = ps[ps.length - 1].end;
    const text = ps.map(p => p.text).join("");
    return { type: ps[0].type, start, end, text };
}

/* -------------------------------------------------------------------------- */
/*                              Token estimation                              */
/* -------------------------------------------------------------------------- */

function estimateTokens(s) {
    // Heuristic: ~4 chars/token (close enough for GPT-family).
    // Adjust by stripping most LaTeX markup so words dominate.
    const stripped = s
        .replace(/%[^\n]*\n/g, "\n")          // comments
        .replace(/\\[a-zA-Z]+(\*?)({[^}]*})?(\[[^\]]*\])?/g, " ") // commands
        .replace(/[{}]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const approxChars = Math.max(1, stripped.length);
    return Math.ceil(approxChars / 4);
}

/* -------------------------------------------------------------------------- */
/*                                   IDs                                      */
/* -------------------------------------------------------------------------- */

function toAAId(n) {
    // 0->AA, 1->AB, ... 25->AZ, 26->BA...
    const A = "A".charCodeAt(0);
    const letters = [];
    const base = 26;
    // Force at least two letters
    n = Number(n);
    let k = n;
    while (letters.length < 2 || k >= 0) {
        letters.push(String.fromCharCode(A + (k % base)));
        k = Math.floor(k / base) - 1;
        if (k < 0) break;
    }
    letters.reverse();
    // Ensure two letters min
    while (letters.length < 2) letters.unshift("A");
    return letters.join("");
}
