import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezonePlugin from "dayjs/plugin/timezone.js";

// Extend dayjs with required plugins
dayjs.extend(utc);
dayjs.extend(timezonePlugin);

/**
 * Computes the next run time in UTC for an unconditional trigger
 * @param {Object} params - Trigger parameters
 * @param {string} params.frequency - Trigger frequency: "daily", "weekly", or "monthly"
 * @param {string[]} params.times - Array of times in HH:MM:SS format
 * @param {number[]} params.weekDays - Array of weekday numbers (1-7, Monday=1) for weekly frequency
 * @param {number[]} params.monthDays - Array of month day numbers (1-31) for monthly frequency
 * @param {string} params.timezone - Timezone string (e.g., "UTC", "America/New_York")
 * @returns {string} Next run time in UTC ISO string format
 * @throws {Error} If times array is empty or invalid parameters
 */
export function computeNextRunUTC({ frequency, times, weekDays, monthDays, timezone }) {
    console.log("computeNextRunUTC input:", { frequency, times, weekDays, monthDays, timezone });

    // Validation
    if (!times || !times.length) {
        throw new Error("Times must be non-empty");
    }

    if (!frequency) {
        throw new Error("Frequency is required");
    }

    if (!timezone) {
        throw new Error("Timezone is required");
    }

    const validFrequencies = ["daily", "weekly", "monthly"];
    if (!validFrequencies.includes(frequency)) {
        throw new Error(`Frequency must be one of: ${validFrequencies.join(", ")}`);
    }

    // Validate frequency-specific parameters
    if (frequency === "weekly" && (!weekDays || !weekDays.length)) {
        throw new Error("weekDays must be provided for weekly frequency");
    }

    if (frequency === "monthly" && (!monthDays || !monthDays.length)) {
        throw new Error("monthDays must be provided for monthly frequency");
    }

    // Sort times to ensure we process them in chronological order
    const sortedTimes = [...times].sort();

    // Get current time in UTC and convert to target timezone
    const nowUtc = dayjs.utc();
    let baseLocal = nowUtc.tz(timezone);
    console.log("nowUtc:", nowUtc.toISOString(), "baseLocal:", baseLocal.toISOString());

    /**
     * Determines if a given date should trigger based on frequency settings
     * @param {dayjs.Dayjs} d - Date to check
     * @returns {boolean} Whether the date is a trigger date
     */
    const isTriggerDate = (d) => {
        if (frequency === "daily") {
            return true;
        }

        if (frequency === "weekly") {
            // dayjs.isoWeekday() returns 1-7 (Monday=1), dayjs.day() returns 0-6 (Sunday=0)
            const dayOfWeek = d.isoWeekday?.() || d.day() || d.day();
            return weekDays.includes(dayOfWeek);
        }

        if (frequency === "monthly") {
            return monthDays.includes(d.date());
        }

        return false;
    };

    // Start with today and check if it's a valid trigger date
    let candidateDate = baseLocal.startOf("day");

    // If today is not a trigger date, find the next valid date
    if (!isTriggerDate(candidateDate)) {
        for (let i = 1; i <= 370; i++) { // Search up to ~1 year ahead
            const tryDate = candidateDate.add(i, "day");
            if (isTriggerDate(tryDate)) {
                candidateDate = tryDate;
                break;
            }
        }
    }

    // If candidate date is today, check if there's a future time slot available
    if (candidateDate.isSame(baseLocal, "day")) {
        for (const timeString of sortedTimes) {
            const [H, M = 0, S = 0] = timeString.split(":").map(Number);
            const candidateLocal = candidateDate.hour(H).minute(M).second(S);

            if (candidateLocal.isAfter(baseLocal)) {
                const nextRunUTC = candidateLocal.utc().toISOString();
                console.log("Next run (today):", nextRunUTC);
                return nextRunUTC;
            }
        }

        // No time slots left today, find the next trigger date
        for (let i = 1; i <= 370; i++) {
            const tryDate = candidateDate.add(i, "day");
            if (isTriggerDate(tryDate)) {
                const [H, M = 0, S = 0] = sortedTimes[0].split(":").map(Number);
                const nextRunUTC = tryDate.hour(H).minute(M).second(S).utc().toISOString();
                console.log("Next run (future):", nextRunUTC);
                return nextRunUTC;
            }
        }
    } else {
        // Candidate date is in the future, use the first time slot
        const [H, M = 0, S = 0] = sortedTimes[0].split(":").map(Number);
        const nextRunUTC = candidateDate.hour(H).minute(M).second(S).utc().toISOString();
        console.log("Next run (other):", nextRunUTC);
        return nextRunUTC;
    }

    // If we reach here, no valid next run time was found
    throw new Error("Unable to compute next run time within the search range");
}

/**
 * Wrapper function that provides a simpler interface for computing next run times
 * @param {Object} triggerConfig - Complete trigger configuration
 * @returns {string} Next run time in UTC ISO string format
 */
export function calculateNextTriggerRun(triggerConfig) {
    const {
        frequency,
        times,
        weekDays,
        monthDays,
        timezone
    } = triggerConfig;

    return computeNextRunUTC({
        frequency,
        times,
        weekDays,
        monthDays,
        timezone
    });
}

/**
 * Validates trigger configuration before computing next run time
 * @param {Object} config - Trigger configuration to validate
 * @returns {Object} Validation result with isValid flag and errors array
 */
export function validateTriggerConfig(config) {
    const errors = [];
    const { frequency, times, weekDays, monthDays, timezone } = config;

    if (!frequency) {
        errors.push("Frequency is required");
    } else {
        const validFrequencies = ["daily", "weekly", "monthly"];
        if (!validFrequencies.includes(frequency)) {
            errors.push(`Frequency must be one of: ${validFrequencies.join(", ")}`);
        }
    }

    if (!times || !Array.isArray(times) || times.length === 0) {
        errors.push("Times array must be non-empty");
    } else {
        // Validate time format
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;
        times.forEach((time, index) => {
            if (!timeRegex.test(time)) {
                errors.push(`Invalid time format at index ${index}: ${time}`);
            }
        });
    }

    if (frequency === "weekly") {
        if (!weekDays || !Array.isArray(weekDays) || weekDays.length === 0) {
            errors.push("weekDays array must be non-empty for weekly frequency");
        } else {
            weekDays.forEach((day, index) => {
                if (!Number.isInteger(day) || day < 1 || day > 7) {
                    errors.push(`Invalid weekday at index ${index}: ${day} (must be 1-7)`);
                }
            });
        }
    }

    if (frequency === "monthly") {
        if (!monthDays || !Array.isArray(monthDays) || monthDays.length === 0) {
            errors.push("monthDays array must be non-empty for monthly frequency");
        } else {
            monthDays.forEach((day, index) => {
                if (!Number.isInteger(day) || day < 1 || day > 31) {
                    errors.push(`Invalid month day at index ${index}: ${day} (must be 1-31)`);
                }
            });
        }
    }

    if (!timezone) {
        errors.push("Timezone is required");
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}