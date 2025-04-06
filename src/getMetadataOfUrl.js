// metadata-fetcher.js
import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import pLimit from 'p-limit';

/**
 * Fetches metadata (title, description, favicon) for an array of URLs
 * @param {string[]} urls - Array of URLs to fetch metadata for
 * @param {Object} options - Optional configuration
 * @param {number} options.concurrency - Number of concurrent requests (default: 200)
 * @returns {Promise<Array>} - Array of metadata objects
 */
export async function fetchUrlsMetadata(urls, options = {}) {
    const { concurrency = 200 } = options;
    const uniqueUrls = [...new Set(urls)]; // Remove duplicates
    const limit = pLimit(concurrency);

    // Use p-limit to control concurrency
    const results = await Promise.all(
        uniqueUrls.map((url) => limit(() => fetchMetadataForUrl(url)))
    );

    return results;
}

/**
 * Fetches metadata for a single URL
 * @param {string} url - URL to fetch metadata for
 * @returns {Promise<Object>} - Metadata object
 */
async function fetchMetadataForUrl(url) {
    try {
        // Ensure URL has a protocol
        const fullUrl = url.startsWith('http') ? url : `https://${url}`;
        
        // Fetch the HTML content
        const response = await axios.get(fullUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; MetadataFetcher/1.0)',
            },
            timeout: 5000, // 5 second timeout
            maxRedirects: 3,
        });
        
        const html = response.data;
        const $ = cheerio.load(html);
        
        // Extract title
        const title = $('title').text() || 
                                 $('meta[property="og:title"]').attr('content') || 
                                 $('meta[name="twitter:title"]').attr('content') ||
                                 new URL(fullUrl).hostname;
        
        // Extract description
        const description = $('meta[name="description"]').attr('content') || 
                                                $('meta[property="og:description"]').attr('content') || 
                                                $('meta[name="twitter:description"]').attr('content') ||
                                                'No description available';
        
        // Find favicon
        let favicon = $('link[rel="icon"]').attr('href') || 
                                 $('link[rel="shortcut icon"]').attr('href') || 
                                 $('link[rel="apple-touch-icon"]').attr('href') ||
                                 '/favicon.ico';
        
        // Make favicon URL absolute if it's relative
        if (favicon && !favicon.startsWith('http')) {
            const baseUrl = new URL(fullUrl).origin;
            favicon = new URL(favicon, baseUrl).toString();
        }
        
        return {
            url: fullUrl,
            title: title.trim(),
            description: description.trim(),
            favicon
        };
    } catch (error) {
        
        // Return fallback data
        return {
            url,
            title: url.split('/')[0],
            description: 'No description available',
            favicon: `/favicon.ico`
        };
    }
}
