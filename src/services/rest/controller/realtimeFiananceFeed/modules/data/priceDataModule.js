import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { FinancialCacheModule } from "../cache/financialCache.js";
import { polygonIO } from "../../../../polygon/api.js";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Utility functions for date handling
 */
function getLastNDays(n = 5, isCrypto = false) {
    const days = [];

    // Start from the most recent trading day, not just "yesterday"
    let current = dayjs();

    // If it's very early morning (before 4 AM), the market hasn't opened yet
    // So the "current trading day" is actually the previous weekday
    // For crypto: While crypto trades 24/7, API daily summaries typically reflect
    // the previous completed day at midnight, so use same logic as stocks
    const currentHour = current.hour();
    if (currentHour < 4) {
        current = current.subtract(1, "day");
    }

    // Now find the last N trading days starting from the adjusted current day
    let offset = 0; // Start from 0 since we want to include the current trading day
    while (days.length < n) {
        const date = current.subtract(offset, "day");
        const isWeekend = date.day() === 0 || date.day() === 6;
        if (isCrypto || !isWeekend) {
            days.unshift(date.format("YYYY-MM-DD"));
        }
        offset++;
    }
    return days;
}

function formatCandle(candle) {
    const timestamp = dayjs(candle.t).tz("America/New_York");
    return {
        timestamp: timestamp.format("YYYY-MM-DDTHH:mm:ss"),
        date: timestamp.format("YYYY-MM-DD"),
        time: timestamp.format("h:mm a"),
        price: candle.c // use closing price
    };
}

const getMostRecentTradingDay = (isCrypto) => {
    // For both stocks and crypto, use same early morning logic
    // For crypto: While crypto trades 24/7, API daily summaries typically reflect
    // the previous completed day at midnight
    let current = dayjs();

    // If it's very early morning (before 4 AM), the market hasn't opened yet
    // So the "current trading day" is actually the previous weekday/day
    const currentHour = current.hour();
    if (currentHour < 4) {
        current = current.subtract(1, "day");
    }

    if (isCrypto) {
        // Crypto trades every day, so return the adjusted day
        return current.format("YYYY-MM-DD");
    }

    // For stocks, skip weekends to get to the most recent weekday
    while (current.day() === 0 || current.day() === 6) { // Skip weekends
        current = current.subtract(1, "day");
    }

    return current.format("YYYY-MM-DD");
};

/**
 * Price Data Module - Handles fetching and caching of price data
 */
export class PriceDataModule {
    /**
     * Get price data for a ticker with caching
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type (stock, crypto)
     * @param {string} range - Time range (1D, 5D, 1M, etc.)
     * @returns {Promise<object>} Price data with metadata
     */
    static async getPriceData(ticker, type, range = "1D") {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "price", range);

        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                return await this._fetchPriceData(ticker, type, range);
            },
            range.toUpperCase() === "1D" ? 5 : 15 // 5 seconds for 1D real-time, 15 seconds for others
        );
    }

    /**
     * Internal method to fetch price data from Polygon API
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @param {string} range - Time range
     * @returns {Promise<object>} Raw price data
     * @private
     */
    static async _fetchPriceData(ticker, type, range) {
        const p = new polygonIO({ stockName: ticker, type });
        const isCrypto = type.toLowerCase() === "crypto";
        const mostRecentTradingDay = getMostRecentTradingDay(isCrypto);

        let from, to, timespan = "day";

        // Determine date range and timespan based on range parameter
        switch (range.toUpperCase()) {
            case "1D": {
                if (isCrypto) {
                    // For crypto, get current day for real-time data
                    from = mostRecentTradingDay; // Today (2025-07-30)
                    to = mostRecentTradingDay;   // Same day
                } else {
                    // For stocks, use most recent trading day logic
                    from = getLastNDays(1, isCrypto)[0];
                    to = mostRecentTradingDay;
                }
                timespan = "minute";
                console.log(`[priceData] Fetching 1D data for ${ticker} from ${from} to ${to}`);
                break;
            }
            case "5D": {
                const days = getLastNDays(5, isCrypto);
                from = days[0];
                to = mostRecentTradingDay;
                timespan = "hour";
                break;
            }
            case "1M": {
                if (isCrypto) {
                    from = dayjs().subtract(30, "day").format("YYYY-MM-DD");
                } else {
                    from = dayjs().subtract(1, "month").format("YYYY-MM-DD");
                }
                to = mostRecentTradingDay;
                timespan = "day";
                break;
            }
            case "6M":
                from = dayjs().subtract(6, "month").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "day";
                break;
            case "YTD":
                from = dayjs().startOf("year").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "day";
                break;
            case "1Y":
                from = dayjs().subtract(1, "year").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "week";
                break;
            case "5Y":
                from = dayjs().subtract(5, "year").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "month";
                break;
            default:
                throw new Error("Invalid range provided");
        }

        const priceData = await p.getPriceData({
            from,
            to,
            multiplier: 1,
            timespan
        });

        if (!priceData || priceData.length === 0) {
            console.warn(`[priceData] No data found for ${ticker} from ${from} to ${to} (range: ${range})`);
            return null;
        }

        const formattedData = priceData.map(formatCandle);

        // Validate data freshness
        const lastDataDate = dayjs(formattedData[formattedData.length - 1].date);
        const daysSinceLastData = dayjs(mostRecentTradingDay).diff(lastDataDate, 'day');
        const maxAllowedGap = isCrypto ? 5 : 7;

        if (daysSinceLastData > maxAllowedGap) {
            console.warn(`[priceData] Last data point is ${daysSinceLastData} days old for ${ticker}. Expected more recent data.`);
        }

        return {
            ticker,
            type,
            range,
            timespan,
            from,
            to,
            count: formattedData.length,
            data: formattedData,
            mostRecentTradingDay,
            metadata: {
                isCrypto,
                dataFreshness: {
                    lastDataDate: lastDataDate.format("YYYY-MM-DD"),
                    daysSinceLastData,
                    isStale: daysSinceLastData > maxAllowedGap
                }
            }
        };
    }

    /**
     * Get multiple ranges of price data at once
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @param {string[]} ranges - Array of time ranges
     * @returns {Promise<object>} Object with data for each range
     */
    static async getMultiRangePriceData(ticker, type, ranges) {
        const results = {};
        // Fetch all ranges in parallel
        const promises = ranges.map(async (range) => {
            try {
                const data = await this.getPriceData(ticker, type, range);
                return { range, data };
            } catch (error) {
                console.error(`[priceData] Error fetching ${range} data for ${ticker}:`, error.message);
                return { range, data: null, error: error.message };
            }
        });
        const resolvedPromises = await Promise.allSettled(promises);
        resolvedPromises.forEach((result, index) => {
            if (result.status === 'fulfilled') {
                results[result.value.range] = result.value.data;
            } else {
                results[ranges[index]] = { error: result.reason?.message || 'Unknown error' };
            }
        });
        return results;
    }
}
