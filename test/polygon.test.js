/* ================== quick sanity-tests ================== */

import { polygonIO } from "../src/services/rest/polygon/api.js";

/* ================== quick sanity-tests ================== */

(async () => {
    /* ---------- STOCKS ---------- */

    // 3 · GameStop (chaotic scenario)
    async function runOmniResilienceTests() {
        const testCases = [
            /* ---------- ❶ EXTREME VOLATILITY / LOW FLOAT ---------- */
            {
                stockName: "HKD",                // AMTD Digital – 6 M float, ±200 % days
                type: "stock",
                userPrompt: "user is chasing ultra-low-float breakouts in AMTD Digital"
            },

            /* ---------- ❷ RECENT IPO WITH THIN DATA ---------- */
            {
                stockName: "ASTR",               // Astra Space (IPO mid-2021, aerospace SPAC)
                type: "stock",
                userPrompt: "user wonders if the post-IPO sell-off has found a bottom"
            },

            /* ---------- ❸ STABLE-VALUE ASSET FOR SANITY CHECK ---------- */
            {
                stockName: "X:USDTUSD",          // Tether stablecoin, should read as low risk
                type: "crypto",
                userPrompt: "user asks whether USDT shows any hidden stress"
            },

            /* ---------- ❹ COMMODITY ETP (HIGH INTRADAY GAPS) ---------- */
            {
                stockName: "GLD",                // SPDR Gold Trust
                type: "stock",
                userPrompt: "user wants defensive exposure to gold amid inflation fears"
            },

            /* ---------- ❺ ADR WITH GEOPOLITICAL RISK ---------- */
            {
                stockName: "BABA",               // Alibaba ADR
                type: "stock",
                userPrompt: "user is tracking regulatory headlines before buying BABA"
            },

            /* ---------- ❻ LEVERAGED ETF (3×) ---------- */
            {
                stockName: "TQQQ",               // 3× leveraged Nasdaq-100
                type: "stock",
                userPrompt: "user is day-trading TQQQ for amplified tech exposure"
            },

            /* ---------- ❼ INVERSE ETF ---------- */
            {
                stockName: "SQQQ",               // 3× inverse Nasdaq-100
                type: "stock",
                userPrompt: "user hedges tech portfolio with SQQQ"
            },

            /* ---------- ❽ LONG-DURATION BOND ETF (LOW VOL) ---------- */
            {
                stockName: "TLT",                // 20 + Year Treasury Bond ETF
                type: "stock",
                userPrompt: "user checks bond-market stress via TLT"
            },

            /* ---------- ❾ MEME-COIN WITH SOCIAL-MEDIA WHIPS ---------- */
            {
                stockName: "X:PEPEUSD",          // PEPE coin
                type: "crypto",
                userPrompt: "user is speculating on PEPE after viral tweets"
            },

            /* ---------- ❿ RECENT HARD-FORK / AIR-DROP ASSET ---------- */
            {
                stockName: "X:ETCUSD",           // Ethereum Classic – forked from ETH
                type: "crypto",
                userPrompt: "user wants to see if ETC shows resilience after fork hype"
            }
        ]


        for (const testCase of testCases) {
            const instance = new polygonIO({
                stockName: testCase.stockName,
                type: testCase.type,
                userPrompt: testCase.userPrompt
            });
            await instance.init({ minimal: true });
            const resilienceData = await instance.omniresilienceData();
            console.log(`OmniResilience – ${testCase.stockName}:`, resilienceData);
        }
    }

    // Run the tests
    runOmniResilienceTests().catch(console.error);
})();
