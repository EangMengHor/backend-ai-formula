/**
 * Main index file for the modular financial feed system
 * 
 * This file provides a convenient way to import all modules and utilities
 * from the financial feed system.
 */

// Main modules
export { FinancialFeedModule } from "./modules/financialFeedModule.js";
export { PriceDataModule } from "./modules/data/priceDataModule.js";
export { SummaryMoverModule } from "./modules/data/summaryMoverModule.js";

// Cache modules
export { FinancialCacheModule } from "./modules/cache/financialCache.js";
export { getCacheTTLSeconds } from "./modules/cache/cacheTTL.js";

// API endpoints
export { pollPriceData } from "./pollPriceDataModular.js";

// Test utilities
export { runAllTests } from "./test/moduleTests.js";

// Re-export commonly used functions for convenience
export const getFinancialData = FinancialFeedModule.getFinancialData;
export const getGraphData = FinancialFeedModule.getGraphData;
export const getSummaryData = FinancialFeedModule.getSummaryData;
export const getLightweightSummary = FinancialFeedModule.getLightweightSummary;
export const getMultiTickerData = FinancialFeedModule.getMultiTickerData;

/**
 * Quick start functions for common use cases
 */

/**
 * Get complete financial data (price + summary) for a ticker
 * @param {string} ticker - Stock ticker symbol
 * @param {string} type - Asset type (stock, crypto)
 * @param {string} range - Time range (default: "1D")
 * @returns {Promise<object>} Complete financial data
 */
export async function getCompleteFinancialData(ticker, type, range = "1D") {
    return await FinancialFeedModule.getFinancialData({
        ticker,
        type,
        range,
        isGraph: true,
        isSummary: true
    });
}

/**
 * Get dashboard summary for multiple tickers
 * @param {string[]} tickers - Array of ticker symbols
 * @param {string} type - Asset type (stock, crypto)
 * @returns {Promise<object>} Dashboard data for all tickers
 */
export async function getDashboardData(tickers, type = "stock") {
    const tickerConfigs = tickers.map(ticker => ({
        ticker,
        type,
        isGraph: false,
        isSummary: true
    }));

    return await FinancialFeedModule.getMultiTickerData(tickerConfigs);
}

/**
 * Get chart data for multiple time ranges
 * @param {string} ticker - Stock ticker symbol
 * @param {string} type - Asset type
 * @param {string[]} ranges - Array of time ranges
 * @returns {Promise<object>} Multi-range chart data
 */
export async function getMultiRangeChartData(ticker, type, ranges) {
    const [primaryRange, ...additionalRanges] = ranges;

    return await FinancialFeedModule.getFinancialData({
        ticker,
        type,
        range: primaryRange,
        isGraph: true,
        isSummary: false,
        additionalRanges
    });
}

/**
 * Utility to clear all cache for a ticker
 * @param {string} ticker - Stock ticker symbol
 * @returns {Promise<boolean>} Success status
 */
export async function clearTickerCache(ticker) {
    return await FinancialCacheModule.clearTickerCache(ticker);
}

/**
 * Get current cache TTL based on market hours
 * @returns {number} TTL in seconds
 */
export function getCurrentCacheTTL() {
    return getCacheTTLSeconds();
}

// Default export with all main functions
export default {
    // Modules
    FinancialFeedModule,
    PriceDataModule,
    SummaryMoverModule,
    FinancialCacheModule,

    // Quick functions
    getCompleteFinancialData,
    getDashboardData,
    getMultiRangeChartData,
    clearTickerCache,
    getCurrentCacheTTL,

    // API
    pollPriceData
};
