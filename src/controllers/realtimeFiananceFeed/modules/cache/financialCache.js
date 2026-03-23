import { deleteRedisData, getRedisData, setRedisData } from "../../../../db/connections/redis.js";
import { getCacheTTLSeconds } from "./cacheTTL.js";

/**
 * Cache module for realtime financial feeds with dynamic TTL
 */
export class FinancialCacheModule {
    /**
     * Generate cache key for financial data
     * @param {string} ticker - Stock ticker symbol
     * @param {string} type - Data type (price, summary, etc.)
     * @param {string} range - Time range (1D, 5D, etc.)
     * @param {object} params - Additional parameters
     * @returns {string} Cache key
     */
    static generateCacheKey(ticker, type, range = "", params = {}) {
        const baseKey = `financial:${ticker.toUpperCase()}:${type}`;
        if (range) {
            return `${baseKey}:${range}`;
        }
        if (Object.keys(params).length > 0) {
            const paramString = Object.entries(params)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([k, v]) => `${k}=${v}`)
                .join("&");
            return `${baseKey}:${paramString}`;
        }
        return baseKey;
    }

    /**
     * Get cached financial data
     * @param {string} cacheKey - Cache key
     * @returns {Promise<any|null>} Cached data or null
     */
    static async getCachedData(cacheKey) {
        try {
            const cachedData = await getRedisData(cacheKey);
            if (cachedData) {
                console.log(`[cache] Cache hit for key: ${cacheKey}`);
                return cachedData;
            }
            console.log(`[cache] Cache miss for key: ${cacheKey}`);
            return null;
        } catch (error) {
            console.error(`[cache] Error getting cached data for ${cacheKey}:`, error.message);
            return null;
        }
    }

    /**
     * Set cached financial data with dynamic TTL
     * @param {string} cacheKey - Cache key
     * @param {any} data - Data to cache
     * @param {number|null} customTTL - Custom TTL in seconds, null for dynamic TTL
     * @returns {Promise<boolean>} Success status
     */
    static async setCachedData(cacheKey, data, customTTL = null) {
        try {
            const ttl = customTTL || getCacheTTLSeconds();
            await setRedisData({
                key: cacheKey,
                value: data,
                expiryInSeconds: ttl
            });
            console.log(`[cache] Data cached for key: ${cacheKey} with TTL: ${ttl}s`);
            return true;
        } catch (error) {
            console.error(`[cache] Error setting cached data for ${cacheKey}:`, error.message);
            return false;
        }
    }

    /**
     * Get or set cached data with callback
     * @param {string} cacheKey - Cache key
     * @param {Function} dataFetcher - Function to fetch data if not cached
     * @param {number|null} customTTL - Custom TTL in seconds
     * @returns {Promise<any>} Data from cache or fetcher
     */
    static async getOrSetCachedData(cacheKey, dataFetcher, customTTL = null) {
        // Try to get from cache first
        const cachedData = await this.getCachedData(cacheKey);
        if (cachedData !== null) {
            return cachedData;
        }

        // If not in cache, fetch the data
        try {
            console.log(`[cache] Fetching fresh data for key: ${cacheKey}`);
            const freshData = await dataFetcher();

            if (freshData !== null && freshData !== undefined) {
                // Cache the fresh data
                await this.setCachedData(cacheKey, freshData, customTTL);
            }

            return freshData;
        } catch (error) {
            console.error(`[cache] Error fetching fresh data for ${cacheKey}:`, error.message);
            throw error;
        }
    }

    /**
     * Clear cache for a specific ticker
     * @param {string} ticker - Stock ticker symbol
     * @returns {Promise<boolean>} Success status
     */
    static async clearTickerCache(ticker) {
        // Note: This is a simplified approach. In production, you might want
        // to use Redis SCAN to find and delete all keys matching a pattern
        const commonKeys = [
            `financial:${ticker.toUpperCase()}:price:1D`,
            `financial:${ticker.toUpperCase()}:price:5D`,
            `financial:${ticker.toUpperCase()}:price:1M`,
            `financial:${ticker.toUpperCase()}:summary`,
            `financial:${ticker.toUpperCase()}:mover`
        ];

        try {
            for (const key of commonKeys) {
                await deleteRedisData(key);
            }
            console.log(`[cache] Cleared cache for ticker: ${ticker}`);
            return true;
        } catch (error) {
            console.error(`[cache] Error clearing cache for ticker ${ticker}:`, error.message);
            return false;
        }
    }
}
