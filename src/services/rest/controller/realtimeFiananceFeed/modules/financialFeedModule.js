import { PriceDataModule } from "./data/priceDataModule.js";
import { SummaryMoverModule } from "./data/summaryMoverModule.js";
import { FreshMovementModule } from "./data/freshMovementModule.js";
import dayjs from "dayjs";

/**
 * Main Financial Feed Module - Orchestrates price data and summary/mover data
 * This is the main interface for getting financial data with optional graph and summary
 */
export class FinancialFeedModule {
    /**
     * Get comprehensive financial data for a ticker
     * @param {object} options - Configuration options
     * @param {string} options.ticker - Stock ticker symbol
     * @param {string} options.type - Asset type (stock, crypto)
     * @param {string} options.range - Time range (1D, 5D, 1M, etc.) - defaults to "1D"
     * @param {boolean} options.isGraph - Whether to include graph/price data - defaults to true
     * @param {boolean} options.isSummary - Whether to include summary and mover data - defaults to true
     * @param {string[]} options.additionalRanges - Additional ranges for multi-range price data
     * @returns {Promise<object>} Comprehensive financial data
     */
    static async getFinancialData({
        ticker,
        type,
        range = "1D",
        isGraph = true,
        isSummary = true,
        additionalRanges = []
    }) {
        if (!ticker || !type) {
            throw new Error("Ticker and type are required parameters");
        }

        console.log(`[financialFeed] Fetching data for ${ticker} (${type}) - Graph: ${isGraph}, Summary: ${isSummary}, Range: ${range}`);

        const result = {
            ticker: ticker.toUpperCase(),
            type,
            range,
            requestedData: {
                isGraph,
                isSummary,
                additionalRanges
            },
            timestamp: new Date().toISOString(),
            success: false,
            data: {}
        };

        try {
            // Prepare promises for parallel execution
            const promises = [];
            const promiseKeys = [];

            // Add price data promise if requested
            if (isGraph) {
                if (additionalRanges.length > 0) {
                    // Fetch multiple ranges including the main range
                    const allRanges = [range, ...additionalRanges].filter((v, i, a) => a.indexOf(v) === i); // Remove duplicates
                    promises.push(PriceDataModule.getMultiRangePriceData(ticker, type, allRanges));
                    promiseKeys.push('multiRangePriceData');
                } else {
                    // Fetch single range
                    promises.push(PriceDataModule.getPriceData(ticker, type, range));
                    promiseKeys.push('priceData');
                }
            }
            // Add summary/mover data promise if requested
            if (isSummary) {
                promises.push(SummaryMoverModule.getSummaryAndMoverData(ticker, type));
                promiseKeys.push('summaryMoverData');

                // Also fetch fresh dayMove for the requested range
                promises.push(FreshMovementModule.getFreshDayMove(ticker, type, range));
                promiseKeys.push('freshDayMove');
            }

            // Add image data promise
            promises.push(SummaryMoverModule.getImage(ticker, type));
            promiseKeys.push('image');

            // Execute all promises in parallel
            const results = await Promise.allSettled(promises);
            // Process results
            results.forEach((promiseResult, index) => {
                const key = promiseKeys[index];
                if (promiseResult.status === 'fulfilled') {
                    result.data[key] = promiseResult.value;
                } else {
                    console.error(`[financialFeed] Error fetching ${key} for ${ticker}:`, promiseResult.reason?.message);
                    result.data[key] = {
                        error: promiseResult.reason?.message || 'Unknown error',
                        success: false
                    };
                }
            });
            // Determine overall success
            result.success = results.some(r => r.status === 'fulfilled');
            // Add convenience properties for single range price data
            if (isGraph && !additionalRanges.length && result.data.priceData) {
                result.data.graphData = result.data.priceData.data;
                result.data.graphMetadata = {
                    count: result.data.priceData.count,
                    timespan: result.data.priceData.timespan,
                    from: result.data.priceData.from,
                    to: result.data.priceData.to
                };
            }
            // Add convenience properties for summary data
            if (isSummary && result.data.summaryMoverData) {
                // Calculate currentPrice using latest intraday data when available
                result.data.currentPrice = this._calculateCurrentPrice(
                    result.data.priceData?.data,
                    result.data.summaryMoverData.currentPrice
                );
                result.data.afterHours = result.data.summaryMoverData.movements?.afterHours;

                // Always recalculate dayMove with corrected currentPrice (bypass cache for accuracy)
                result.data.dayMove = await FreshMovementModule.getFreshDayMoveWithCurrentPrice(
                    ticker, type, range, result.data.currentPrice
                );
            }
            // Add image icon
            if (result.data.image) {
                result.data.imageIcon = result.data.image;
                console.log(`[financialFeed] Image data added to result for ${ticker}:`, result.data.image);
            } else {
                console.log(`[financialFeed] No image data found for ${ticker}`);
            }
            console.log(`[financialFeed] Successfully fetched data for ${ticker} - Success: ${result.success}`);
            return result;

        } catch (error) {
            console.error(`[financialFeed] Error in getFinancialData for ${ticker}:`, error.message);
            result.error = error.message;
            result.success = false;
            return result;
        }
    }

    /**
     * Get only price/graph data for a ticker
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @param {string} range - Time range
     * @returns {Promise<object>} Price data only
     */
    static async getGraphData(ticker, type, range = "1D") {
        return await this.getFinancialData({
            ticker,
            type,
            range,
            isGraph: true,
            isSummary: false
        });
    }

    /**
     * Get only summary and mover data for a ticker
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @returns {Promise<object>} Summary and mover data only
     */
    static async getSummaryData(ticker, type) {
        return await this.getFinancialData({
            ticker,
            type,
            isGraph: false,
            isSummary: true
        });
    }

    /**
     * Get data for multiple tickers
     * @param {Array<object>} tickers - Array of ticker objects with {ticker, type, range?, isGraph?, isSummary?}
     * @returns {Promise<object>} Data for multiple tickers
     */
    static async getMultiTickerData(tickers) {
        if (!Array.isArray(tickers) || tickers.length === 0) {
            throw new Error("Tickers must be a non-empty array");
        }

        console.log(`[financialFeed] Fetching data for ${tickers.length} tickers`);

        const promises = tickers.map(async (tickerConfig) => {
            try {
                const data = await this.getFinancialData(tickerConfig);
                return { ticker: tickerConfig.ticker, data, success: true };
            } catch (error) {
                console.error(`[financialFeed] Error fetching data for ${tickerConfig.ticker}:`, error.message);
                return {
                    ticker: tickerConfig.ticker,
                    data: null,
                    error: error.message,
                    success: false
                };
            }
        });

        const results = await Promise.allSettled(promises);
        const response = {
            totalTickers: tickers.length,
            successful: 0,
            failed: 0,
            results: {},
            timestamp: new Date().toISOString()
        };

        results.forEach((result, index) => {
            const tickerSymbol = tickers[index].ticker;

            if (result.status === 'fulfilled') {
                response.results[tickerSymbol] = result.value.data;
                if (result.value.success) {
                    response.successful++;
                } else {
                    response.failed++;
                }
            } else {
                response.results[tickerSymbol] = {
                    error: result.reason?.message || 'Unknown error',
                    success: false
                };
                response.failed++;
            }
        });

        console.log(`[financialFeed] Multi-ticker fetch completed - Successful: ${response.successful}, Failed: ${response.failed}`);
        return response;
    }

    /**
     * Get lightweight summary for dashboard/overview purposes
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Asset type
     * @returns {Promise<object>} Lightweight summary data
     */
    static async getLightweightSummary(ticker, type) {
        try {
            const summaryData = await SummaryMoverModule.getDailySummary(ticker, type);
            const moverData = await SummaryMoverModule.getMoverData(ticker, type);
            return {
                ticker: ticker.toUpperCase(),
                type,
                currentPrice: summaryData.summary?.close ?? null,
                dayChange: moverData.movements?.dayMove,
                afterHours: moverData.movements?.afterHours,
                volume: summaryData.summary?.volume ?? null,
                timestamp: new Date().toISOString(),
                success: true
            };
        } catch (error) {
            console.error(`[financialFeed] Error in getLightweightSummary for ${ticker}:`, error.message);
            return {
                ticker: ticker.toUpperCase(),
                type,
                error: error.message,
                success: false
            };
        }
    }

    /**
     * Calculate current price using latest intraday data when available
     * @param {Array} intradayData - Array of intraday price data
     * @param {number} fallbackPrice - Fallback price (daily close)
     * @returns {number} Current price
     * @private
     */
    static _calculateCurrentPrice(intradayData, fallbackPrice) {
        try {
            // Check if we have intraday data with current trading day's prices
            if (intradayData && Array.isArray(intradayData) && intradayData.length > 0) {
                // Don't sort the original array - find the latest datapoint by timestamp
                let latestDataPoint = intradayData[0];
                let latestTimestamp = new Date(latestDataPoint.timestamp || latestDataPoint.originalTimestamp || 0);

                // Find the actual latest data point without modifying the original array
                for (let i = 1; i < intradayData.length; i++) {
                    const currentTimestamp = new Date(intradayData[i].timestamp || intradayData[i].originalTimestamp || 0);
                    if (currentTimestamp > latestTimestamp) {
                        latestDataPoint = intradayData[i];
                        latestTimestamp = currentTimestamp;
                    }
                }

                // Use the latest data point if it has a valid price
                if (latestDataPoint && latestDataPoint.price) {
                    // Use same precision logic as formatCandle
                    const isCrypto = latestDataPoint.price > 1000;
                    const precision = isCrypto ? 0 : 2;
                    const currentPrice = Math.round(latestDataPoint.price * Math.pow(10, precision)) / Math.pow(10, precision);
                    console.log(`[financialFeed] Using latest intraday price: $${currentPrice} at ${latestDataPoint.time} (${latestDataPoint.date}) from ${latestDataPoint.dataSource || 'unknown'} [precision: ${precision}] [source: ${latestDataPoint.priceSource || 'unknown'}]`);
                    console.log(`[financialFeed] Price details - Open: $${latestDataPoint.open}, High: $${latestDataPoint.high}, Low: $${latestDataPoint.low}, Close: $${latestDataPoint.close}, Volume: ${latestDataPoint.volume}`);
                    return currentPrice;
                }
            }

            // Fallback to provided price (previous day's close)
            if (fallbackPrice) {
                const isCrypto = fallbackPrice > 1000;
                const precision = isCrypto ? 0 : 2;
                const finalPrice = Math.round(fallbackPrice * Math.pow(10, precision)) / Math.pow(10, precision);
                console.log(`[financialFeed] Using fallback daily close price: $${finalPrice} [precision: ${precision}]`);
                return finalPrice;
            }
            console.log(`[financialFeed] No valid price data available`);
            return fallbackPrice;
        } catch (error) {
            console.error(`[financialFeed] Error calculating current price:`, error.message);
            return fallbackPrice;
        }
    }

    /**
     * Get centralized current price calculation (shared utility)
     * @param {Array} intradayData - Array of intraday price data  
     * @param {number} fallbackPrice - Fallback price (daily close)
     * @returns {number} Current price
     * @static
     */
    static getCentralizedCurrentPrice(intradayData, fallbackPrice) {
        return this._calculateCurrentPrice(intradayData, fallbackPrice);
    }
}
