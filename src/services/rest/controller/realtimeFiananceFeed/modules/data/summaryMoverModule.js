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

const getMostRecentTradingDay = (isCrypto) => {
    if (isCrypto) {
        return dayjs().format("YYYY-MM-DD"); // Crypto trades 24/7
    }

    // For stocks, be smarter about "current trading day" vs "calendar day"
    let current = dayjs();

    // If it's very early morning (before 4 AM), the market hasn't opened yet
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
};

/**
 * Summary and Mover Module - Handles market summary and day/after-hours movement data
 */
export class SummaryMoverModule {
    /**
     * Get comprehensive market summary and movement data for a ticker
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type (stock, crypto)
     * @returns {Promise<object>} Summary and mover data
     */
    static async getSummaryAndMoverData(ticker, type) {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "summary-mover");

        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                return await this._fetchSummaryAndMoverData(ticker, type);
            }
        );
    }

    /**
     * Get only daily summary data
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @returns {Promise<object>} Daily summary data
     */
    static async getDailySummary(ticker, type) {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "daily-summary");

        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                const isCrypto = type.toLowerCase() === "crypto";
                const p = new polygonIO({ stockName: ticker, type });
                const mostRecentTradingDay = getMostRecentTradingDay(isCrypto);

                const dailySummary = await p.getDailyMarketSummary(mostRecentTradingDay);
                return {
                    ticker,
                    type,
                    date: mostRecentTradingDay,
                    summary: dailySummary,
                    icon: imageIcon,
                    timestamp: dayjs().tz("America/New_York").format("YYYY-MM-DDTHH:mm:ssZ")
                };
            }
        );
    }
    static async getImage(ticker, type) {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "image");

        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                console.log(`[financialFeed] Fetching image for ${ticker}`);
                const p = new polygonIO({ stockName: ticker, type });
                console.log(`[financialFeed] Fetching icon for ${ticker}`);
                const icon = await p.getIcon();
                if (!icon) {
                    console.warn(`[financialFeed] No icon found for ${ticker}`);
                    return null;
                }
                console.log(`[financialFeed] Icon fetched for ${ticker}:`, icon);
                return icon;
            },
            86400 // 24 hour cache for images
        );
    }
    /**
     * Get movement data (day change, after-hours change)
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @returns {Promise<object>} Movement data
     */
    static async getMoverData(ticker, type) {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "mover");
        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                return await this._fetchMoverData(ticker, type);
            }
        );
    }

    /**
     * Internal method to fetch comprehensive summary and mover data
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @returns {Promise<object>} Complete summary and mover data (WITHOUT dayMove)
     * @private
     */
    static async _fetchSummaryAndMoverData(ticker, type) {
        const isCrypto = type.toLowerCase() === "crypto";
        const p = new polygonIO({ stockName: ticker, type });
        const mostRecentTradingDay = getMostRecentTradingDay(isCrypto);

        try {
            // Fetch all required data in parallel
            const [dailySummary, prevSummary, currDate] = await Promise.allSettled([
                p.getDailyMarketSummary(getLastNDays(1, isCrypto)[0]),
                p.getDailyMarketSummary(getLastNDays(2, isCrypto)[0]),
                p.getDailyMarketSummary(mostRecentTradingDay)
            ]);

            // Extract values from settled promises
            const daily = dailySummary.status === 'fulfilled' ? dailySummary.value : null;
            const previous = prevSummary.status === 'fulfilled' ? prevSummary.value : null;
            const current = currDate.status === 'fulfilled' ? currDate.value : null;

            // Calculate only after-hours movements (not dayMove - that's now separate)
            const movements = this._calculateAfterHoursMovement(daily);

            return {
                ticker,
                type,
                isCrypto,
                mostRecentTradingDay,
                currentPrice: daily?.close ?? null,
                dailySummary: daily ?? null,
                previousSummary: previous ?? null,
                currData: current ?? null,
                movements,
                timestamp: dayjs().tz("America/New_York").format("YYYY-MM-DDTHH:mm:ssZ"),
                success: true
            };

        } catch (error) {
            console.error(`[summaryMover] Error fetching data for ${ticker}:`, error.message);
            throw error;
        }
    }

    /**
     * Internal method to fetch only mover data
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @returns {Promise<object>} Mover data
     * @private
     */
    static async _fetchMoverData(ticker, type) {
        const isCrypto = type.toLowerCase() === "crypto";
        const p = new polygonIO({ stockName: ticker, type });

        try {
            // Fetch current and previous day data
            const [dailySummary, prevSummary] = await Promise.allSettled([
                p.getDailyMarketSummary(getLastNDays(1, isCrypto)[0]),
                p.getDailyMarketSummary(getLastNDays(2, isCrypto)[0])
            ]);

            const daily = dailySummary.status === 'fulfilled' ? dailySummary.value : null;
            const previous = prevSummary.status === 'fulfilled' ? prevSummary.value : null;

            const movements = this._calculateMovements(daily, previous);

            return {
                ticker,
                type,
                isCrypto,
                movements,
                currentPrice: daily?.close ?? null,
                timestamp: dayjs().tz("America/New_York").format("YYYY-MM-DDTHH:mm:ssZ"),
                success: true
            };

        } catch (error) {
            console.error(`[summaryMover] Error fetching mover data for ${ticker}:`, error.message);
            throw error;
        }
    }

    /**
     * Calculate only after-hours movements (dayMove is now separate)
     * @param {object} dailySummary - Current day summary
     * @returns {object} Calculated after-hours movements only
     * @private
     */
    static _calculateAfterHoursMovement(dailySummary) {
        // Guard against missing data
        const hasAHPrice = !!dailySummary?.afterHours && !!dailySummary?.close;

        const ahDiff = hasAHPrice ? dailySummary.afterHours - dailySummary.close : null;
        const ahPct = hasAHPrice ? (ahDiff / dailySummary.close) * 100 : null;

        // Direction helpers
        const ahDirection = ahDiff == null ? null
            : ahDiff > 0 ? "up"
                : ahDiff < 0 ? "down"
                    : "flat";

        return {
            afterHours: hasAHPrice
                ? {
                    price: dailySummary.afterHours,
                    diff: ahDiff != null ? parseFloat(ahDiff.toFixed(2)) : null,
                    percent: ahPct != null ? parseFloat(ahPct.toFixed(2)) : null,
                    direction: ahDirection,
                    hasValidData: true
                }
                : {
                    price: null,
                    diff: null,
                    percent: null,
                    direction: null,
                    hasValidData: false
                }
        };
    }

    /**
     * Get historical movements for multiple days
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @param {number} days - Number of days to fetch (default: 5)
     * @returns {Promise<object>} Historical movement data
     */
    static async getHistoricalMovements(ticker, type, days = 5) {
        const cacheKey = FinancialCacheModule.generateCacheKey(ticker, "historical-movements", `${days}d`);

        return await FinancialCacheModule.getOrSetCachedData(
            cacheKey,
            async () => {
                const isCrypto = type.toLowerCase() === "crypto";
                const p = new polygonIO({ stockName: ticker, type });
                const targetDays = getLastNDays(days + 1, isCrypto); // +1 to get previous day for comparison

                const summaryPromises = targetDays.map(date =>
                    p.getDailyMarketSummary(date).catch(err => {
                        console.warn(`Failed to fetch summary for ${date}:`, err.message);
                        return null;
                    })
                );

                const summaries = await Promise.all(summaryPromises);
                const movements = [];

                for (let i = 1; i < summaries.length; i++) {
                    const current = summaries[i];
                    const previous = summaries[i - 1];

                    if (current && previous) {
                        const dayMovement = this._calculateMovements(current, previous);
                        movements.push({
                            date: targetDays[i],
                            ...dayMovement,
                            close: current.close,
                            volume: current.volume
                        });
                    }
                }

                return {
                    ticker,
                    type,
                    days,
                    movements,
                    timestamp: dayjs().tz("America/New_York").format("YYYY-MM-DDTHH:mm:ssZ")
                };
            },
            300 // 5 minute cache for historical data
        );
    }
}
