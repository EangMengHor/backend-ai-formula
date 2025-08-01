import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import advancedFormat from "dayjs/plugin/advancedFormat.js";
import { FinancialCacheModule } from "../cache/financialCache.js";
import { polygonIO } from "../../../../polygon/api.js";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);

/**
 * Standard market timezone utilities
 */
const MARKET_TIMEZONE = "America/New_York";

/**
 * Get proper Eastern Time (handles EDT/EST automatically)
 */
function getEasternTime(utcTimestamp) {
    return dayjs(utcTimestamp).tz(MARKET_TIMEZONE);
}

/**
 * Validate if a price value is valid
 */
function isValidPrice(price) {
    return price !== null &&
        price !== undefined &&
        !isNaN(price) &&
        isFinite(price) &&
        price > 0;
}

/**
 * Check if market is currently open (approximate)
 */
function isMarketHours() {
    const now = dayjs().tz(MARKET_TIMEZONE);
    const hour = now.hour();
    const dayOfWeek = now.day(); // 0 = Sunday, 6 = Saturday

    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) return false;

    // Market hours: 9:30 AM - 4:00 PM ET
    return hour >= 9 && hour < 16;
}

/**
 * Check if it's pre-market hours
 */
function isPreMarketHours() {
    const now = dayjs().tz(MARKET_TIMEZONE);
    const hour = now.hour();
    const dayOfWeek = now.day();

    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) return false;

    // Pre-market: 4:00 AM - 9:30 AM ET
    return hour >= 4 && hour < 9;
}

/**
 * Check if it's after-hours
 */
function isAfterHours() {
    const now = dayjs().tz(MARKET_TIMEZONE);
    const hour = now.hour();
    const dayOfWeek = now.day();

    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) return false;

    // After-hours: 4:00 PM - 8:00 PM ET
    return hour >= 16 && hour < 20;
}

/**
 * Utility functions for date handling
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
    // Validate candle data
    if (!candle || !candle.t) {
        console.warn("[priceData] Invalid candle data received:", candle);
        return null;
    }

    // Use the actual timestamp from the candle data (polygon returns Unix timestamp in milliseconds)
    const timestamp = dayjs(candle.t);

    // Validate timestamp
    if (!timestamp.isValid()) {
        console.warn("[priceData] Invalid timestamp in candle:", candle.t);
        return null;
    }

    // For real-time accuracy, use the most current available price with validation
    let price = null;
    let priceSource = 'none';

    // Priority order with validation: close > high > open > low
    if (isValidPrice(candle.c)) {
        price = candle.c;
        priceSource = 'close';
    } else if (isValidPrice(candle.h)) {
        price = candle.h;
        priceSource = 'high';
    } else if (isValidPrice(candle.o)) {
        price = candle.o;
        priceSource = 'open';
    } else if (isValidPrice(candle.l)) {
        price = candle.l;
        priceSource = 'low';
    }

    // If no valid price found, return null
    if (!isValidPrice(price)) {
        console.warn("[priceData] No valid price found in candle:", candle);
        return null;
    }

    // Get proper Eastern Time using timezone-aware conversion
    const easternTime = getEasternTime(timestamp);

    // Return exact decimal precision from Polygon API - no rounding or modification
    return {
        timestamp: timestamp.utc().format("YYYY-MM-DDTHH:mm:ss[Z]"),
        date: timestamp.utc().format("YYYY-MM-DD"),
        time: timestamp.utc().format("HH:mm"),
        // Proper Eastern Time (handles EDT/EST automatically)
        easternTime: easternTime.format("HH:mm"),
        easternTimestamp: easternTime.format("YYYY-MM-DDTHH:mm:ss"),
        easternTimezone: easternTime.format("ZZZZZ"), // Timezone offset like "-04:00"
        price: price, // Use exact price from API
        // Include additional data for debugging/transparency
        rawPrice: price,
        priceSource: priceSource,
        open: isValidPrice(candle.o) ? candle.o : null,
        high: isValidPrice(candle.h) ? candle.h : null,
        low: isValidPrice(candle.l) ? candle.l : null,
        close: isValidPrice(candle.c) ? candle.c : null,
        volume: candle.v || 0,
        originalTimestamp: candle.t,
        dataSource: 'polygon.io',
        // Market session info
        marketSession: isMarketHours() ? 'regular' : isPreMarketHours() ? 'premarket' : isAfterHours() ? 'afterhours' : 'closed'
    };
}

const getMostRecentTradingDay = (isCrypto) => {
    if (isCrypto) {
        // For crypto, always return current UTC day since crypto trades 24/7
        return dayjs.utc().format("YYYY-MM-DD");
    }

    // For stocks, use proper market timezone logic
    let current = dayjs().tz(MARKET_TIMEZONE);

    // If it's before market hours (before 9:30 AM ET), use previous trading day
    if (current.hour() < 9 || (current.hour() === 9 && current.minute() < 30)) {
        current = current.subtract(1, "day");
    }

    // Skip weekends and find the most recent weekday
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
            // Ultra-aggressive caching for real-time data - shorter cache for better accuracy
            range.toUpperCase() === "1D" ? (type.toLowerCase() === "crypto" ? 1 : 1) : 5 // 1 second for both crypto and stock 1D, 5 seconds for others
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

        // For real-time data (crypto and stocks), use actual current price instead of minute candles
        if (range.toUpperCase() === "1D") {
            console.log(`[priceData] Fetching real-time price for ${type} ${ticker} using snapshot/lastTrade`);
            try {
                const realTimePrice = await p.getRealTimePrice();
                if (realTimePrice && isValidPrice(realTimePrice.price)) {
                    // Validate timestamp freshness (shouldn't be older than 15 minutes for real-time)
                    const priceAge = Date.now() - realTimePrice.timestamp;
                    const maxAge = 15 * 60 * 1000; // 15 minutes in milliseconds

                    if (priceAge > maxAge) {
                        console.warn(`[priceData] Real-time price is stale (${Math.floor(priceAge / 60000)} minutes old), falling back to minute data`);
                        // Don't return stale real-time data, fall through to minute data
                    } else {
                        console.log(`[priceData] Real-time ${type} data:`, {
                            price: realTimePrice.price,
                            type: realTimePrice.type,
                            timestamp: realTimePrice.timestamp,
                            ageMinutes: Math.floor(priceAge / 60000),
                            exchange: realTimePrice.exchange,
                            dayData: realTimePrice.dayData,
                            minData: realTimePrice.minData
                        });

                        // Get proper Eastern Time using timezone-aware conversion
                        const easternTime = getEasternTime(realTimePrice.timestamp);

                        // Format real-time price data to match expected structure
                        const formattedRealTime = {
                            timestamp: dayjs(realTimePrice.timestamp).utc().format("YYYY-MM-DDTHH:mm:ss[Z]"),
                            date: dayjs(realTimePrice.timestamp).utc().format("YYYY-MM-DD"),
                            time: dayjs(realTimePrice.timestamp).utc().format("HH:mm"),
                            // Proper Eastern Time (handles EDT/EST automatically)
                            easternTime: type.toLowerCase() === "stock" ? easternTime.format("HH:mm") : null,
                            easternTimestamp: type.toLowerCase() === "stock" ? easternTime.format("YYYY-MM-DDTHH:mm:ss") : null,
                            easternTimezone: type.toLowerCase() === "stock" ? easternTime.format("ZZZZZ") : null,
                            price: realTimePrice.price, // Exact price from API
                            rawPrice: realTimePrice.price,
                            priceSource: realTimePrice.type,
                            open: isValidPrice(realTimePrice.dayData?.o) ? realTimePrice.dayData.o : null,
                            high: isValidPrice(realTimePrice.dayData?.h) ? realTimePrice.dayData.h : null,
                            low: isValidPrice(realTimePrice.dayData?.l) ? realTimePrice.dayData.l : null,
                            close: isValidPrice(realTimePrice.dayData?.c) ? realTimePrice.dayData.c : null,
                            volume: realTimePrice.size || realTimePrice.volume || 0,
                            originalTimestamp: realTimePrice.timestamp,
                            dataSource: 'polygon.io',
                            realTime: true,
                            exchange: realTimePrice.exchange,
                            conditions: realTimePrice.conditions,
                            ageMinutes: Math.floor(priceAge / 60000),
                            marketSession: isMarketHours() ? 'regular' : isPreMarketHours() ? 'premarket' : isAfterHours() ? 'afterhours' : 'closed'
                        };

                        return {
                            ticker,
                            type,
                            range,
                            timespan: 'realtime',
                            from: dayjs().utc().format("YYYY-MM-DD"),
                            to: dayjs().utc().format("YYYY-MM-DD"),
                            count: 1,
                            data: [formattedRealTime],
                            mostRecentTradingDay: dayjs().utc().format("YYYY-MM-DD"),
                            metadata: {
                                isCrypto,
                                isRealTime: true,
                                priceAge: priceAge,
                                marketSession: formattedRealTime.marketSession,
                                dataFreshness: {
                                    lastDataDate: dayjs().utc().format("YYYY-MM-DD"),
                                    daysSinceLastData: 0,
                                    isStale: false
                                }
                            }
                        };
                    }
                } else {
                    console.warn(`[priceData] Real-time price not available or invalid for ${ticker}`);
                }
            } catch (error) {
                console.warn(`[priceData] Real-time ${type} fetch failed, falling back to minute data:`, error.message);
                // Fall back to minute data if real-time fails
            }
        }        // Original logic for stocks or fallback for crypto
        const mostRecentTradingDay = getMostRecentTradingDay(isCrypto);
        let from, to, timespan = "day";

        // Determine date range and timespan based on range parameter
        switch (range.toUpperCase()) {
            case "1D": {
                if (isCrypto) {
                    // For crypto, get current day for real-time data with minute precision
                    from = dayjs.utc().format("YYYY-MM-DD"); // Current UTC day
                    to = dayjs.utc().format("YYYY-MM-DD");   // Same day
                } else {
                    // For stocks, use most recent trading day logic
                    from = getLastNDays(1, isCrypto)[0];
                    to = mostRecentTradingDay;
                }
                timespan = "minute"; // Use minute-level data for real-time accuracy
                console.log(`[priceData] Fetching 1D data for ${ticker} from ${from} to ${to} with ${timespan} precision (crypto: ${isCrypto})`);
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
                    from = dayjs.utc().subtract(30, "day").format("YYYY-MM-DD");
                } else {
                    from = dayjs.utc().subtract(1, "month").format("YYYY-MM-DD");
                }
                to = mostRecentTradingDay;
                timespan = "day";
                break;
            }
            case "6M":
                from = dayjs.utc().subtract(6, "month").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "day";
                break;
            case "YTD":
                from = dayjs.utc().startOf("year").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "day";
                break;
            case "1Y":
                from = dayjs.utc().subtract(1, "year").format("YYYY-MM-DD");
                to = mostRecentTradingDay;
                timespan = "week";
                break;
            case "5Y":
                from = dayjs.utc().subtract(5, "year").format("YYYY-MM-DD");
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

        const formattedData = priceData.map(formatCandle).filter(candle => candle !== null);

        // Check if we have any valid data after filtering
        if (formattedData.length === 0) {
            console.warn(`[priceData] No valid candle data after formatting for ${ticker} from ${from} to ${to} (range: ${range})`);
            return null;
        }

        // Validate data freshness
        const lastDataDate = dayjs(formattedData[formattedData.length - 1].date);
        const daysSinceLastData = dayjs(mostRecentTradingDay).diff(lastDataDate, 'day');
        const maxAllowedGap = isCrypto ? 5 : 7;

        if (daysSinceLastData > maxAllowedGap) {
            console.warn(`[priceData] Last data point is ${daysSinceLastData} days old for ${ticker}. Expected more recent data.`);
        }

        // Additional validation: check for price anomalies
        const prices = formattedData.map(d => d.price);
        const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
        const anomalies = formattedData.filter(d =>
            Math.abs(d.price - avgPrice) > avgPrice * 0.5 // More than 50% deviation
        );

        if (anomalies.length > 0) {
            console.warn(`[priceData] Found ${anomalies.length} price anomalies for ${ticker}`);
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
                marketSession: isMarketHours() ? 'regular' : isPreMarketHours() ? 'premarket' : isAfterHours() ? 'afterhours' : 'closed',
                anomaliesDetected: anomalies.length,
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
