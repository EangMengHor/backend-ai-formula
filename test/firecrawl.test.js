// Install with npm install @mendable/firecrawl-js
import FireCrawlApp from '@mendable/firecrawl-js';
import envVariables from '../src/envConfig.js';

const app = new FireCrawlApp({ apiKey: envVariables.FIRECRAWL_API_KEY });

const searchResult = await app.search(
    'IRS feeds very latest only',
    {
        limit: 100,

    }
);
if (!searchResult.success) {
    console.error('Search failed:', searchResult.error);
    throw new Error(`Search failed: ${searchResult.error}`);
}
console.log(searchResult.data);