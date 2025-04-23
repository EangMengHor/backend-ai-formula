import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import pLimit from 'p-limit';

// Generic AI function tester
export async function runMultipleAIEvals({
    times = 10,
    moduleFn,
    stateGenerator,
    logPath = './logs/',
    concurrency = 5, // Default concurrency level
}) {
    if (!fs.existsSync(logPath)) {
        fs.mkdirSync(logPath, { recursive: true });
    }

    const limit = pLimit(concurrency);

    const tasks = Array.from({ length: times }, (_, i) => limit(async () => {
        const runId = uuidv4();
        const timestamp = new Date().toISOString();
        const inputState = typeof stateGenerator === 'function' ? stateGenerator(i) : stateGenerator;

        const log = {
            runId,
            timestamp,
            input: inputState,
            output: null,
            error: null,
        };

        try {
            const output = await moduleFn(...inputState);
            log.output = output;
        } catch (err) {
            log.error = {
                message: err.message,
                stack: err.stack,
            };
        }

        const logFilePath = path.join(logPath, `run-${i + 1}-${runId}.json`);
        fs.writeFileSync(logFilePath, JSON.stringify(log, null, 2));
        console.log(`✅ Logged Run ${i + 1} -> ${logFilePath}`);
    }));

    await Promise.all(tasks);

    console.log(`\n🎉 Completed ${times} evaluations. Logs saved to: ${logPath}`);
}
