// // import axios from 'axios';
// // import fs from 'fs';

import { FinancialFeedModule } from "../src/services/rest/controller/realtimeFiananceFeed/modules/financialFeedModule.js";

// import { polygonIO } from "../src/services/rest/polygon/api.js";

// // const url = 'http://localhost:8080/finance/poll';

// // const testCases = [
// //     { ticker: 'TSLA', type: 'stock' },
// //     { ticker: 'AAPL', type: 'stock' },
// //     { ticker: 'X:BTCUSD', type: 'crypto' },
// //     { ticker: 'X:ETHUSD', type: 'crypto' }
// // ];

// // const ranges = ['1D', '5D', '1M', '6M', 'YTD', '1Y', '5Y', 'MAX'];

// // const results = {};

// // async function runTests() {
// //     for (const test of testCases) {
// //         for (const range of ranges) {
// //             const id = `${test.type}-${test.ticker}-${range}`;
// //             try {
// //                 const res = await axios.post(url, {
// //                     ticker: test.ticker,
// //                     type: test.type,
// //                     range
// //                 });
// //                 results[id] = {
// //                     status: res.status,
// //                     count: res.data?.count || 0,
// //                     latest: res.data?.data?.[res.data.data.length - 1] || null,
// //                     success: res.data?.success || false
// //                 };
// //                 console.log(`✅ Passed: ${id} (${res.data?.count} records)`);
// //             } catch (err) {
// //                 results[id] = {
// //                     status: err.response?.status || 500,
// //                     error: err.response?.data || err.message,
// //                     success: false
// //                 };
// //                 console.warn(`❌ Failed: ${id}`);
// //             }
// //         }
// //     }

// //     fs.writeFileSync('./results.json', JSON.stringify(results, null, 2));
// //     console.log('✅ All results written to results.json');
// // }

// // runTests();

// const p = new polygonIO({
//     stockName: "TSLA",
//     type: "stock",
// })

// // const data = await p.getPriceData({
// //     from: "2025-07-25",
// //     to: "2025-07-28",
// //     timespan: "minute"
// // }).then(data => {
// //     console.log("Price Data:", data);
// // }
// // ).catch(err => {
// //     console.error("Error fetching price data:", err);
// // }
// // ).finally(() => {
// //     console.log("Test completed.");
// // }
// // );
// // Uncomment the above code to run the tests
// const data = await p.getDailyMarketSummary("2025-07-28");


// console.log("Polygon IO instance created:", data);
const ticker = "TSLA";
const type = "stock";
const range = "1D";
const isGraph = false;
const isSummary = true;
const additionalRanges = []
const financialData = await FinancialFeedModule.getFinancialData({
    ticker,
    type,
    range,
    isGraph,
    isSummary,
    additionalRanges: Array.isArray(additionalRanges) ? additionalRanges : []
});



console.log(financialData, "Financial Data Result");