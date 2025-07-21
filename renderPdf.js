import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';

export async function runPdflatex(texFilePath, cwd, { runs = 2 } = {}) {
    const texFileName = path.basename(texFilePath);
    const logPath = path.join(cwd, texFileName.replace(/\.tex$/, '.log'));
    const pdfPath = path.join(cwd, texFileName.replace(/\.tex$/, '.pdf'));
    let lastOutput = '';
    let lastError = '';

    async function singlePass() {
        return new Promise((resolve, reject) => {
            const pdflatex = spawn('xelatex', [
                '-interaction=nonstopmode',
                texFileName
            ], { cwd });

            let output = '';
            let error = '';

            pdflatex.stdout.on('data', (data) => { output += data.toString(); });
            pdflatex.stderr.on('data', (data) => { error += data.toString(); });

            pdflatex.on('close', (code) => {
                lastOutput = output;
                lastError = error;
                resolve({ code, output, error });
            });

            pdflatex.on('error', reject);
        });
    }

    // Run pdflatex the required number of times
    let result;
    for (let i = 0; i < runs; i++) {
        result = await singlePass();
        // Optionally, break early if fatal error (e.g. code !== 0) on first run
    }

    // Save combined log for debugging
    await fs.writeFile(path.join(cwd, 'pdflatex-output.log'), lastOutput + '\n' + lastError);

    // Parse the .log file for errors
    let logContent = '';
    let errorLines = [];
    try {
        logContent = await fs.readFile(logPath, 'utf8');
        errorLines = logContent.split('\n').filter(line => line.startsWith('!'));
    } catch (e) {
        // .log file missing, treat as error
        throw new Error(`pdflatex did not produce a log file.\nSTDERR:\n${lastError}`);
    }

    // Removed PDF size check

    if (result.code !== 0 || errorLines.length > 0) {
        let msg = `pdflatex failed (code=${result.code})\n`;
        if (errorLines.length) {
            msg += 'LaTeX errors:\n' + errorLines.join('\n') + '\n';
        }
        msg += '\nLast 40 lines of log:\n' + logContent.split('\n').slice(-40).join('\n');
        msg += '\nSTDERR:\n' + lastError;
        throw new Error(msg);
    }

    return { code: result.code, output: lastOutput, error: lastError, pdf: pdfPath };
}
