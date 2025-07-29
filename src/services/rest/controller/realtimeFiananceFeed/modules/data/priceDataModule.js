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
    if (isCrypto) {
        return dayjs().format("YYYY-MM-DD"); // Crypto trades 24/7
    }
    // For stocks, get the most recent weekday
    let current = dayjs();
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
            }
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
                from = getLastNDays(1, isCrypto)[0];
                to = mostRecentTradingDay;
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
            case "MAX":
                from = "2010-01-01"; // BTC started ~2009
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
