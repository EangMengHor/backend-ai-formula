import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { access, constants } from 'fs';

async function fileExists(filePath) {
    return await fs.access(filePath, constants.F_OK).then(() => true).catch(() => false);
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

        proc.stdout.on('data', (data) => { output += data.toString(); });
        proc.stderr.on('data', (data) => { error += data.toString(); });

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

export async function runPdflatex(texFilePath, cwd, { runs = 2, timeout = 35000 } = {}) {
    const texFileName = path.basename(texFilePath);
    const baseName = texFileName.replace(/\.tex$/, '');
    // Always look for outputs in the same folder as the .tex file
    const texDir = path.dirname(texFilePath);
    const logPath = path.join(texDir, baseName + '.log');
    const pdfPath = path.join(texDir, baseName + '.pdf');
    const outLogPath = path.join(texDir, 'pdflatex-output.log');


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

    // Run pdflatex multiple times
    for (let i = 0; i < runs; i++) {
        try {
            result = await spawnWithTimeout('xelatex', ['-interaction=nonstopmode', texFileName], { cwd }, timeout);
            allOutput += result.output;
            allError += result.error;
        } catch (e) {
            throw new Error(`pdflatex crashed on pass ${i + 1}: ${e.message}`);
        }
    }

    // Save combined output logs
    await fs.writeFile(outLogPath, allOutput + '\n' + allError);

    // Read .log file for LaTeX errors
    let logContent = '';
    let latexErrors = [];

    try {
        logContent = await fs.readFile(logPath, 'utf8');
        const lines = logContent.split('\n');
        latexErrors = lines.filter(line =>
            line.trim().startsWith('!') ||
            /Undefined control sequence|Missing number|Too many|Illegal unit|Runaway argument/.test(line)
        );
    } catch (e) {
        throw new Error(`Missing or unreadable log file: ${logPath}`);
    }

    const pdfGenerated = await fileExists(pdfPath);

    // Robust error handling
    if (!pdfGenerated) {
        throw new Error(`pdflatex failed to produce PDF.\nExit Code: ${result?.code}\nErrors:\n${latexErrors.join('\n') || allError}`);
    }

    // If PDF exists, we consider it successful, but can warn if there were issues
    if (result.code !== 0 || latexErrors.length > 0) {
        console.warn(`pdflatex completed with warnings:\n${latexErrors.join('\n')}`);
    }

    return {
        code: result.code,
        output: allOutput,
        error: allError,
        warnings: latexErrors,
        pdf: pdfPath,
        log: outLogPath
    };
}
