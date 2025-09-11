import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezonePlugin from "dayjs/plugin/timezone.js";
import relativeTime from "dayjs/plugin/relativeTime.js";

dayjs.extend(utc);
dayjs.extend(timezonePlugin);
dayjs.extend(relativeTime);

/**
 * Map Day.js .day() (0=Sun..6=Sat) -> (1=Mon..7=Sun)
 */
function dayToMon1Sun7(djs) {
    const dow0Sun = djs.day();
    return dow0Sun === 0 ? 7 : dow0Sun;
}

/**
 * Decide if a local date matches the frequency constraints.
 * - daily: every day
 * - weekly: only when weekday in weekDays (1..7, Mon=1)
 * - monthly: only when date in monthDays (1..31)
 */
function isValidDateForFrequency(localDate, frequency, weekDays, monthDays) {
    if (frequency === "daily") return true;
    if (frequency === "weekly") {
        if (!Array.isArray(weekDays) || weekDays.length === 0) return false;
        return weekDays.includes(dayToMon1Sun7(localDate));
    }
    if (frequency === "monthly") {
        if (!Array.isArray(monthDays) || monthDays.length === 0) return false;
        return monthDays.includes(localDate.date());
    }
    return false;
}

/**
 * Simple, single entry-point:
 * Pass { frequency, times, weekDays, monthDays, timezone }.
 * Returns nextRunUTC (ISO) and a human-friendly relative string.
 *
 * @param {Object} p
 * @param {"daily"|"weekly"|"monthly"} p.frequency
 * @param {string[]} p.times - "HH:MM" or "HH:MM:SS"
 * @param {number[]} [p.weekDays] - 1..7 (Mon=1) for weekly
 * @param {number[]} [p.monthDays] - 1..31 for monthly
 * @param {string} p.timezone - IANA tz, e.g. "Asia/Kolkata"
 * @param {dayjs.Dayjs} [p.nowUtc] - (optional) override current UTC (for tests)
 * @returns {{ nextRunUTC: string, relative: string, picked: { local: string, time: string, weekdayMon1Sun7: number|null } }}
 */
export function computeNextRunUTC({
    frequency,
    times,
    weekDays,
    monthDays,
    timezone,
    nowUtc = dayjs.utc(),
}) {
    // basic validation
    if (!frequency) throw new Error("frequency is required (daily|weekly|monthly)");
    if (!timezone) throw new Error("timezone is required");
    if (!Array.isArray(times) || times.length === 0)
        throw new Error("times must be a non-empty array like ['09:00:00', '15:00:00']");

    // normalize & sort times as HH:MM:SS
    const normTimes = [...times]
        .map((t) => {
            const [H = 0, M = 0, S = 0] = t.split(":").map(Number);
            const pad = (n) => String(n).padStart(2, "0");
            return `${pad(H)}:${pad(M)}:${pad(S)}`;
        })
        .sort();

    const startLocal = nowUtc.tz(timezone);

    // Scan forward (date by date, time by time) and return the first slot > now
    const MAX_DAYS = 400; // safety bound
    for (let dayOffset = 0; dayOffset <= MAX_DAYS; dayOffset++) {
        const dateLocal = startLocal.add(dayOffset, "day").startOf("day");

        if (!isValidDateForFrequency(dateLocal, frequency, weekDays, monthDays)) continue;

        for (const t of normTimes) {
            const [H, M, S] = t.split(":").map(Number);
            const candidateLocal = dateLocal.hour(H).minute(M).second(S);
            if (candidateLocal.isAfter(startLocal)) {
                const nextRunUTC = candidateLocal.utc().toISOString();
                const relative = candidateLocal.from(startLocal, true); // e.g., "2 hours 10 minutes"
                return {
                    nextRunUTC,
                    relative: `in ${relative}`,
                    picked: {
                        local: candidateLocal.toISOString(), // local time ISO with offset
                        time: t,
                        weekdayMon1Sun7:
                            frequency === "weekly" ? dayToMon1Sun7(candidateLocal) : null,
                    },
                };
            }
        }
    }

    throw new Error("Unable to compute next run within the search range");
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