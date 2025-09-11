import dayjs from "dayjs";
import tz from "dayjs/plugin/timezone.js";

dayjs.extend(tz);

/**
 * Return an appropriate Cache‑Control max‑age (in **seconds**) for US‑equity
 * quotes.  No holiday logic, just pure time‑of‑day.
 *
 * Rule of thumb
 * ─────────────
 * 04:00‑09:30 ET   →  max 120 s
 * 09:30‑16:00 ET   →  max  30 s
 * 16:00‑20:00 ET   →  max 300 s
 * 20:00‑04:00 ET   →  max   1 h
 */
export function getCacheTTLSeconds(now = new Date()) {
    //---------------------------------------------------------------------------
    // 1) Convert UTC time to New‑York time (handles DST automatically)
    //---------------------------------------------------------------------------
    const utcNow = new Date(now.getTime()); // Ensure we have a proper UTC time
    const nyString = utcNow.toLocaleString('en-US', { timeZone: 'America/New_York' });
    const nyDate = new Date(nyString);     // native Date in NY wall‑clock
    const h = nyDate.getHours();
    const m = nyDate.getMinutes();

    //---------------------------------------------------------------------------
    // 2) Find the next session boundary
    //---------------------------------------------------------------------------
    const boundary = new Date(nyDate);

    if (h < 4 || h >= 20) {
        // overnight 20:00‑04:00
        boundary.setDate(boundary.getDate() + (h < 4 ? 0 : 1));
        boundary.setHours(4, 0, 0, 0);               // 04:00
    } else if (h < 9 || (h === 9 && m < 30)) {
        // pre‑market 04:00‑09:30
        boundary.setHours(9, 30, 0, 0);              // 09:30
    } else if (h < 16) {
        // regular 09:30‑16:00
        boundary.setHours(16, 0, 0, 0);              // 16:00
    } else {
        // after‑hours 16:00‑20:00
        boundary.setHours(20, 0, 0, 0);              // 20:00
    }

    const rawTTL = Math.floor((boundary - nyDate) / 1000); // seconds → boundary

    //---------------------------------------------------------------------------
    // 3) Apply hard caps by segment
    //---------------------------------------------------------------------------
    const cap =
        h >= 9 && (h < 16 || (h === 9 && m >= 30)) ? 30  // regular
            : h >= 4 && (h < 9 || (h === 9 && m < 30)) ? 120  // pre‑market
                : h >= 16 && h < 20 ? 300  // after‑hours
                    : 3600; // overnight

    //---------------------------------------------------------------------------
    // 4) Return a safe positive TTL
    //---------------------------------------------------------------------------
    return Math.max(1, Math.min(rawTTL, cap));
}
