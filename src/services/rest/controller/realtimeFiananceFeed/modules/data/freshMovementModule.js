import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { FinancialCacheModule } from "../cache/financialCache.js";
import { getCacheTTLSeconds } from "../cache/cacheTTL.js";
import { polygonIO } from "../../../../polygon/api.js";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Utility functions for date handling (same as SummaryMoverModule)
 */
function getLastNDays(n = 5, isCrypto = false) {
    const days = [];
    let offset = 1;
    while (days.length < n) {
        const date = dayjs().subtract(offset, "day");
        const isWeekend = date.day() === 0 || date.day() === 6;
        if (isCrypto || !isWeekend) {
            days.unshift(date.format("YYYY-MM-DD"));
        }
        offset++;
    }
    return days;
}

/**
 * Fresh Movement Module - Calculates dayMove for any range with short caching
 * This replaces the long-cached dayMove calculation in SummaryMoverModule
 */
export class FreshMovementModule {

    /**
     * Get fresh dayMove calculation for any range
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type (stock, crypto)
     * @param {string} range - Time range (1D, 5D, 1M, etc.)
     * @param {number} currentPrice - Real-time current price (optional)
     * @returns {Promise<object>} Fresh dayMove data
     */
    static async getFreshDayMove(ticker, type, range = "1D", currentPrice = null) {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "move", range);

        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                return await this._calculateFreshDayMove(ticker, type, range, currentPrice);
            },
            60 // 1 minute cache for fresh movement data
        );
    }

    /**
     * Get fresh dayMove calculation with corrected current price (bypasses cache)
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type (stock, crypto)
     * @param {string} range - Time range (1D, 5D, 1M, etc.)
     * @param {number} currentPrice - Real-time current price
     * @returns {Promise<object>} Fresh dayMove data
     */
    static async getFreshDayMoveWithCurrentPrice(ticker, type, range = "1D", currentPrice) {
        return await this._calculateFreshDayMove(ticker, type, range, currentPrice);
    }

    /**
     * Calculate fresh dayMove for a specific range
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @param {string} range - Time range
     * @param {number} currentPrice - Real-time current price (optional)
     * @returns {Promise<object>} Calculated dayMove
     * @private
     */
    static async _calculateFreshDayMove(ticker, type, range, currentPrice = null) {
        const isCrypto = type.toLowerCase() === "crypto";
        const p = new polygonIO({ stockName: ticker, type });

        try {
            // Check if current price is from today (real-time)
            const isCurrentPriceFromToday = currentPrice !== null;
            const { currentDate, pastDate } = this._getDateRangeForRange(range, isCrypto, isCurrentPriceFromToday);

            console.log(`[freshMovement] Calculating ${range} movement for ${ticker}:`);
            console.log(`[freshMovement] Current date: ${currentDate}, Past date: ${pastDate}`);
            console.log(`[freshMovement] Using real-time current price: ${isCurrentPriceFromToday}`);

            // Get current and historical data
            const [currentData, historicalData] = await Promise.allSettled([
                p.getDailyMarketSummary(currentDate),
                p.getDailyMarketSummary(pastDate)
            ]);

            const current = currentData.status === 'fulfilled' ? currentData.value : null;
            const historical = historicalData.status === 'fulfilled' ? historicalData.value : null;

            console.log(`[freshMovement] Current data:`, current ? `close: ${current.close}` : 'null');
            console.log(`[freshMovement] Historical data:`, historical ? `close: ${historical.close}` : 'null');

            // Calculate movement
            let effectiveCurrentPrice;

            if (currentPrice !== null) {
                // Use the provided real-time current price
                effectiveCurrentPrice = currentPrice;
                console.log(`[freshMovement] Using provided current price: ${effectiveCurrentPrice}`);
            } else if (current?.close) {
                // Fallback to daily close if no current price provided
                effectiveCurrentPrice = current.close;
                console.log(`[freshMovement] Using daily close as current price: ${effectiveCurrentPrice}`);
            } else {
                console.warn(`[freshMovement] No valid current price data for ${ticker} ${range} movement calculation`);
                return {
                    diff: null,
                    percent: null,
                    direction: null,
                    hasValidData: false
                };
            }

            const hasValidData = !!(effectiveCurrentPrice && historical?.close);

            if (!hasValidData) {
                console.warn(`[freshMovement] No valid data for ${ticker} ${range} movement calculation`);
                return {
                    diff: null,
                    percent: null,
                    direction: null,
                    hasValidData: false
                };
            }

            const absoluteChange = effectiveCurrentPrice - historical.close;
            const percentChange = (absoluteChange / historical.close) * 100;
            const direction = absoluteChange > 0 ? "up"
                : absoluteChange < 0 ? "down"
                    : "flat";

            console.log(`[freshMovement] Calculated movement for ${ticker} ${range}: ${absoluteChange.toFixed(2)} (${percentChange.toFixed(2)}%) using price ${effectiveCurrentPrice} vs ${historical.close}`);

            return {
                diff: parseFloat(absoluteChange.toFixed(2)),
                percent: parseFloat(percentChange.toFixed(2)),
                direction,
                hasValidData: true
            };

        } catch (error) {
            console.error(`[freshMovement] Error calculating dayMove for ${ticker} ${range}:`, error.message);
            return {
                diff: null,
                percent: null,
                direction: null,
                hasValidData: false
            };
        }
    }    /**
     * Get date range for calculation based on range parameter
     * @param {string} range - Time range (1D, 5D, 1M, etc.)
     * @param {boolean} isCrypto - Whether it's crypto
     * @param {boolean} isCurrentPriceFromToday - Whether current price is real-time from today
     * @returns {object} Current and past dates
     * @private
     */
    static _getDateRangeForRange(range, isCrypto, isCurrentPriceFromToday = false) {
        let currentDate, pastDate;

        switch (range) {
            case "1D":
                if (isCurrentPriceFromToday) {
                    // When we have real-time current price from today, compare against the most recent trading day
                    currentDate = dayjs().format('YYYY-MM-DD'); // Today
                    pastDate = getLastNDays(1, isCrypto)[0];   // Most recent trading day (yesterday)
                } else {
                    // Use same logic as SummaryMoverModule for historical data
                    currentDate = getLastNDays(1, isCrypto)[0]; // Most recent trading day
                    pastDate = getLastNDays(2, isCrypto)[0];    // Previous trading day
                }
                break;
            case "5D":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = getLastNDays(6, isCrypto)[0]; // 6 to get 5 trading days back
                break;
            case "1W":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = getLastNDays(8, isCrypto)[0]; // 8 to get ~7 trading days back
                break;
            case "1M":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNMonthsAgo(1, isCrypto);
                break;
            case "3M":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNMonthsAgo(3, isCrypto);
                break;
            case "6M":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNMonthsAgo(6, isCrypto);
                break;
            case "1Y":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNYearsAgo(1, isCrypto);
                break;
            case "5Y":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNYearsAgo(5, isCrypto);
                break;
            case "MAX":
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNYearsAgo(10, isCrypto); // 10 years as max
                break;
            default:
                // For any other range, treat as 1D
                currentDate = getLastNDays(1, isCrypto)[0];
                pastDate = getLastNDays(2, isCrypto)[0];
        }

        return { currentDate, pastDate };
    }


    /**
     * Get the most recent trading day
     * @param {boolean} isCrypto - Whether it's crypto
     * @returns {string} Date string in YYYY-MM-DD format
     * @private
     */
    static _getMostRecentTradingDay(isCrypto) {
        if (isCrypto) {
            return dayjs().format("YYYY-MM-DD"); // Crypto trades 24/7
        }

        // For stocks, get the most recent weekday
        let current = dayjs();
        while (current.day() === 0 || current.day() === 6) { // Skip weekends
            current = current.subtract(1, "day");
        }
        return current.format("YYYY-MM-DD");
    }

    /**
     * Get date N days ago, accounting for trading days for stocks
     * @param {number} days - Number of days to go back (0 = most recent trading day)
     * @param {boolean} isCrypto - Whether it's crypto
     * @returns {string} Date string in YYYY-MM-DD format
     * @private
     */
    static _getDateNDaysAgo(days, isCrypto) {
        if (isCrypto) {
            return dayjs().subtract(days, "day").format("YYYY-MM-DD");
        }

        // For stocks, we need to account for weekends
        let current = dayjs();

        // First, find the most recent trading day
        while (current.day() === 0 || current.day() === 6) { // Skip weekends
            current = current.subtract(1, "day");
        }

        // If days is 0, return the most recent trading day
        if (days === 0) {
            return current.format("YYYY-MM-DD");
        }

        // Otherwise, go back the specified number of trading days
        let tradingDaysBack = 0;
        while (tradingDaysBack < days) {
            current = current.subtract(1, "day");

            // Count only weekdays as trading days
            if (current.day() !== 0 && current.day() !== 6) {
                tradingDaysBack++;
            }
        }

        return current.format("YYYY-MM-DD");
    }

    /**
     * Get date N months ago
     * @param {number} months - Number of months to go back
     * @param {boolean} isCrypto - Whether it's crypto
     * @returns {string} Date string in YYYY-MM-DD format
     * @private
     */
    static _getDateNMonthsAgo(months, isCrypto) {
        let pastDate = dayjs().subtract(months, "month");

        if (!isCrypto) {
            // Adjust to trading day if it's a weekend
            while (pastDate.day() === 0 || pastDate.day() === 6) {
                pastDate = pastDate.subtract(1, "day");
            }
        }

        return pastDate.format("YYYY-MM-DD");
    }

    /**
     * Get date N years ago
     * @param {number} years - Number of years to go back
     * @param {boolean} isCrypto - Whether it's crypto
     * @returns {string} Date string in YYYY-MM-DD format
     * @private
     */
    static _getDateNYearsAgo(years, isCrypto) {
        let pastDate = dayjs().subtract(years, "year");

        if (!isCrypto) {
            // Adjust to trading day if it's a weekend
            while (pastDate.day() === 0 || pastDate.day() === 6) {
                pastDate = pastDate.subtract(1, "day");
            }
        }

        return pastDate.format("YYYY-MM-DD");
    }
}
