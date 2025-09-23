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
        // your full ~190 objects dataset goes here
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
