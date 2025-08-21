import { changeTriggerStatus } from "../../../../../db/services/trigger/changeTriggerStatus.js";

export async function waitAndChangeStatus(triggerId, delay) {
    try {
        // Add ±2 minutes random jitter to make timing less predictable
        const jitterMs = (Math.random() - 0.5) * 2 * 120000; // ±2 minutes in milliseconds
        const finalDelay = Math.max(1000, delay + jitterMs); // Ensure minimum 1 second delay
        console.log(`⏰ Scheduling status change for trigger ${triggerId} in ${Math.round(finalDelay / 1000)}s (base: ${delay / 1000}s, jitter: ${Math.round(jitterMs / 1000)}s)`);
        await new Promise(resolve => setTimeout(resolve, finalDelay));
        await changeTriggerStatus(triggerId, false);
    } catch (error) {
        console.log("can't change the status of the trigger", error);

    }
}
