import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { FinancialCacheModule } from "../cache/financialCache.js";
import { getCacheTTLSeconds } from "../cache/cacheTTL.js";
import { polygonIO } from "../../../../services/rest/polygon/api.js";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Utility functions for date handling (same as SummaryMoverModule)
 */
function getLastNDays(n = 5, isCrypto = false) {
    const days = [];

    // Start from the most recent trading day, not just "yesterday"
    let current = dayjs.utc();

    // If it's very early morning (before 4 AM UTC), the market hasn't opened yet
    // So the "current trading day" is actually the previous weekday
    // For crypto: While crypto trades 24/7, API daily summaries typically reflect
    // the previous completed day at midnight, so use same logic as stocks
    const currentHour = current.hour();
    if (currentHour < 4) {
        current = current.subtract(1, "day");
    }

    // Now find the last N trading days starting from the adjusted current day
    let offset = 0; // Start from 0 since we want to include the current trading day
    let maxIterations = n * 3; // Safety limit: allow up to 3x the requested days to account for weekends

    while (days.length < n && offset < maxIterations) {
        const date = current.subtract(offset, "day");
        const isWeekend = date.day() === 0 || date.day() === 6;
        if (isCrypto || !isWeekend) {
            days.unshift(date.format("YYYY-MM-DD"));
        }
        offset++;
    }

    if (offset >= maxIterations) {
        console.warn(`[getLastNDays] Hit maximum iterations (${maxIterations}) when finding ${n} trading days`);
    }

    return days;
}/**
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
            // Check if current price is actually from today (real-time) or just a fallback
            // We need to verify that we have real current day data, not just a fallback price
            let isCurrentPriceFromToday = false;
            let actualCurrentPrice = currentPrice;

            if (currentPrice !== null) {
                // The currentPrice is provided by the financial feed module after checking intraday data
                // If we have a currentPrice, it means we have real intraday or market data

                // Get yesterday's data for comparison - wrap in try-catch for API resilience
                let yesterdayData = null;
                try {
                    const yesterdayResult = await p.getDailyMarketSummary(this._getDateNDaysAgo(1, isCrypto));
                    yesterdayData = yesterdayResult;
                } catch (error) {
                    console.warn(`[freshMovement] Failed to fetch yesterday's data for ${ticker}: ${error.message}`);
                    // Continue without yesterday's data - we'll still use the currentPrice
                }

                if (yesterdayData && yesterdayData.close) {
                    // Check if currentPrice differs from yesterday's close (indicates we have newer data)
                    const priceDifference = Math.abs(currentPrice - yesterdayData.close);
                    const threshold = yesterdayData.close * 0.001; // 0.1% threshold

                    if (priceDifference > threshold) {
                        // CurrentPrice is different from yesterday's close - we have real market data
                        isCurrentPriceFromToday = true;
                        actualCurrentPrice = currentPrice;
                    } else {
                        // Price is similar to yesterday's close, but still use it as it's our best data
                        isCurrentPriceFromToday = true;
                        actualCurrentPrice = currentPrice;
                    }
                } else {
                    // No yesterday reference, but if we have a currentPrice, use it
                    isCurrentPriceFromToday = true;
                    actualCurrentPrice = currentPrice;
                }
            }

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

            if (actualCurrentPrice !== null && isCurrentPriceFromToday) {
                // Use the provided real-time current price
                effectiveCurrentPrice = actualCurrentPrice;
                console.log(`[freshMovement] Using provided current price: ${effectiveCurrentPrice}`);
            } else if (current?.close) {
                // Fallback to daily close if no current price provided or no today's data
                effectiveCurrentPrice = current.close;
                console.log(`[freshMovement] Using daily close as current price: ${effectiveCurrentPrice}`);
            } else if (isCrypto && current?.preMarket) {
                // For crypto, try using preMarket as current price (crypto trades 24/7)
                effectiveCurrentPrice = current.preMarket;
                console.log(`[freshMovement] Using crypto preMarket as current price: ${effectiveCurrentPrice}`);
            } else if (isCrypto && current?.open) {
                // For crypto, fallback to open price
                effectiveCurrentPrice = current.open;
                console.log(`[freshMovement] Using crypto open as current price: ${effectiveCurrentPrice}`);
            } else if (isCrypto && current?.high) {
                // For crypto, last fallback to high price
                effectiveCurrentPrice = current.high;
                console.log(`[freshMovement] Using crypto high as current price: ${effectiveCurrentPrice}`);
            } else {
                console.warn(`[freshMovement] No valid current price data for ${ticker} ${range} movement calculation`);
                return {
                    diff: null,
                    percent: null,
                    direction: null,
                    hasValidData: false
                };
            }

            // Validate data types and values
            if (typeof effectiveCurrentPrice !== 'number' ||
                typeof historical.close !== 'number' ||
                !isFinite(effectiveCurrentPrice) ||
                !isFinite(historical.close) ||
                effectiveCurrentPrice < 0 ||
                historical.close < 0) {

                console.warn(`[freshMovement] Invalid price data for ${ticker}: current=${effectiveCurrentPrice}, historical=${historical.close}`);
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

            // Protect against division by zero and invalid math operations
            let percentChange = 0;
            if (historical.close !== 0 && !isNaN(historical.close) && isFinite(historical.close)) {
                percentChange = (absoluteChange / historical.close) * 100;

                // Additional safety checks for the result
                if (!isFinite(percentChange) || isNaN(percentChange)) {
                    console.warn(`[freshMovement] Invalid percentage calculation for ${ticker}: ${absoluteChange} / ${historical.close}`);
                    percentChange = 0;
                }
            } else {
                console.warn(`[freshMovement] Invalid historical close price for ${ticker}: ${historical.close}`);
            }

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
                if (isCrypto) {
                    // For crypto, use current day for real-time data, previous day for historical comparison
                    currentDate = this._getMostRecentTradingDay(isCrypto); // Today 
                    pastDate = this._getDateNDaysAgo(1, isCrypto);    // Previous day (yesterday)
                } else {
                    // For stocks, use consistent early morning logic for both
                    currentDate = getLastNDays(1, isCrypto)[0]; // Most recent trading day
                    pastDate = getLastNDays(2, isCrypto)[0];    // Previous trading day
                }
                break;
            case "5D":
                if (isCrypto) {
                    currentDate = this._getMostRecentTradingDay(isCrypto);
                    pastDate = getLastNDays(5, isCrypto)[0]; // 5 days back
                } else {
                    currentDate = getLastNDays(1, isCrypto)[0];
                    pastDate = getLastNDays(6, isCrypto)[0]; // 6 to get 5 trading days back
                }
                break;
            case "1W":
                if (isCrypto) {
                    currentDate = this._getMostRecentTradingDay(isCrypto);
                    pastDate = getLastNDays(7, isCrypto)[0]; // 7 days back
                } else {
                    currentDate = getLastNDays(1, isCrypto)[0];
                    pastDate = getLastNDays(8, isCrypto)[0]; // 8 to get ~7 trading days back
                }
                break;
            case "1M":
                currentDate = isCrypto ? this._getMostRecentTradingDay(isCrypto) : getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNMonthsAgo(1, isCrypto);
                break;
            case "3M":
                currentDate = isCrypto ? this._getMostRecentTradingDay(isCrypto) : getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNMonthsAgo(3, isCrypto);
                break;
            case "6M":
                currentDate = isCrypto ? this._getMostRecentTradingDay(isCrypto) : getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNMonthsAgo(6, isCrypto);
                break;
            case "1Y":
                currentDate = isCrypto ? this._getMostRecentTradingDay(isCrypto) : getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNYearsAgo(1, isCrypto);
                break;
            case "5Y":
                currentDate = isCrypto ? this._getMostRecentTradingDay(isCrypto) : getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNYearsAgo(5, isCrypto);
                break;
            case "MAX":
                currentDate = isCrypto ? this._getMostRecentTradingDay(isCrypto) : getLastNDays(1, isCrypto)[0];
                pastDate = this._getDateNYearsAgo(10, isCrypto); // 10 years as max
                break;
            default:
                // For any other range, treat as 1D
                if (isCrypto) {
                    currentDate = this._getMostRecentTradingDay(isCrypto);
                    pastDate = getLastNDays(1, isCrypto)[0];
                } else {
                    currentDate = getLastNDays(1, isCrypto)[0];
                    pastDate = getLastNDays(2, isCrypto)[0];
                }
        }

        return { currentDate, pastDate };
    }


    /**
     * Get the most recent trading day for price data (different from summary data)
     * @param {boolean} isCrypto - Whether it's crypto
     * @returns {string} Date string in YYYY-MM-DD format
     * @private
     */
    static _getMostRecentTradingDay(isCrypto) {
        if (isCrypto) {
            // For crypto price data, we want the current day to get real-time data
            // Crypto trades 24/7, so current day should have intraday data
            return dayjs.utc().format("YYYY-MM-DD");
        }

        // For stocks, be smarter about "current trading day" vs "calendar day"
        let current = dayjs.utc();

        // If it's very early morning (before 4 AM UTC), the market hasn't opened yet
        // So the "current trading day" is actually the previous weekday
        const currentHour = current.hour();
        if (currentHour < 4) {
            current = current.subtract(1, "day");
        }

        // Skip weekends to get to the most recent weekday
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
            return dayjs.utc().subtract(days, "day").format("YYYY-MM-DD");
        }

        // For stocks, we need to account for weekends and early morning hours
        let current = dayjs.utc();

        // If it's very early morning (before 4 AM UTC), the market hasn't opened yet
        // So the "current trading day" is actually the previous weekday
        const currentHour = current.hour();
        if (currentHour < 4) {
            current = current.subtract(1, "day");
        }

        // First, find the most recent trading day
        let weekendIterations = 0;
        while (current.day() === 0 || current.day() === 6) { // Skip weekends
            current = current.subtract(1, "day");
            weekendIterations++;
            if (weekendIterations > 7) { // Safety limit: max 7 days to find a weekday
                console.warn(`[freshMovement] Unable to find recent trading day for ${days} days ago`);
                break;
            }
        }

        // If days is 0, return the most recent trading day
        if (days === 0) {
            return current.format("YYYY-MM-DD");
        }

        // Otherwise, go back the specified number of trading days
        let tradingDaysBack = 0;
        let totalIterations = 0;
        const maxIterations = days * 3; // Safety limit: allow up to 3x the requested days

        while (tradingDaysBack < days && totalIterations < maxIterations) {
            current = current.subtract(1, "day");
            totalIterations++;

            // Count only weekdays as trading days
            if (current.day() !== 0 && current.day() !== 6) {
                tradingDaysBack++;
            }
        }

        if (totalIterations >= maxIterations) {
            console.warn(`[freshMovement] Hit iteration limit finding ${days} trading days ago`);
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
        let pastDate = dayjs.utc().subtract(months, "month");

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
        let pastDate = dayjs.utc().subtract(years, "year");

        if (!isCrypto) {
            // Adjust to trading day if it's a weekend
            while (pastDate.day() === 0 || pastDate.day() === 6) {
                pastDate = pastDate.subtract(1, "day");
            }
        }

        return pastDate.format("YYYY-MM-DD");
    }
}
