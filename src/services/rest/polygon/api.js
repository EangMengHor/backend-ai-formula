import { restClient } from "@polygon.io/client-js";
import envVariables from "../../../config/envConfig.js";
import { wrapWithRetry } from "../../../utils/utils.js";
import axios from "axios";
import { getRedisData, setRedisData } from "../../../db/connections/redis.js";
import { openaiLLm } from "../../lang/llms.js";
import { GPT4_1 } from "../../lang/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
/* ---------- NUMERIC SAFETY UTILITIES ---------- */
const safe = x => (Number.isFinite(x) ? x : 0);             // turn NaN/Inf → 0
const clamp = (v, cap) => Math.min(safe(v) / cap, 1);        // 0-1 normaliser

export class polygonIO {
    static OR_CFG = {
        lookbackDays: 365,      // OHLCV span
        entropyBucket: 0.0025,   // 0.25 % change buckets
        volRecentWindow: 3,
        volBaseWindow: 30,
        driftShort: 5,
        driftLong: 30,
        atrWindow: 14,
        bbWindow: 20,
        bbScale: 2,        // 2σ Bollinger
        hysteresis: 0.03,     // regime-flip buffer
        weights: {                   // must sum to 1
            entropy: 0.19,
            volatility: 0.18,
            drift: 0.10,
            sentiment: 0.12,
            divergence: 0.12,
            causalStability: 0.12,
            eventProximity: 0.04,
            atrRatio: 0.07,
            bbBandwidth: 0.06,
        }
    };
    constructor({ stockName = "", type = "stock", userPrompt = "" }) {
        this.stockName = stockName;
        this.type = type;
        this.intent = userPrompt;
        console.log(envVariables.POLYGON_API_KEY)
        this.polygonClient = restClient(envVariables.POLYGON_API_KEY, 'https://api.polygon.io');
    }

    async init({ minimal = false } = {}) {
        const overviewWithRetry = wrapWithRetry(() => this.getOverview(), 3, 1000);
        const ohlcvWithRetry = wrapWithRetry(() => this.getOHLCV(), 3, 1000);
        const newsWithRetry = wrapWithRetry(() => this.getNews(), 3, 1000);

        try {
            if (minimal) {
                const [overview, ohlcv, news] = await Promise.all([
                    overviewWithRetry(),
                    ohlcvWithRetry(),
                    newsWithRetry()
                ]);
                return { overview, ohlcv, news };
            }

            const [overview, sma, ema, macd, rsi, ohlcv, news] = await Promise.all([
                overviewWithRetry(),
                wrapWithRetry(() => this.SMA(), 3, 1000),
                wrapWithRetry(() => this.EMA(), 3, 1000),
                wrapWithRetry(() => this.MACD(), 3, 1000),
                wrapWithRetry(() => this.RSI(), 3, 1000),
                ohlcvWithRetry(),
                newsWithRetry()
            ]);

            const indicators = this.mergeIndicators(sma, ema, macd, rsi);
            return { overview, indicators, ohlcv, news };
        } catch (error) {
            console.error("[polygon] Error during init:", error);
            return {};
        }
    }

    async getIcon() {
        try {
            const iconPath = `financial:icon:${this.stockName}`
            const redisCache = await getRedisData(iconPath);
            if (redisCache) {
                console.log(`cache hit for icon`, redisCache);
                return iconPath;
            }
            const res = await this.polygonClient.reference.tickerDetails(this.stockName);
            console.log(`[polygon] getIcon response:`, res);
            if (res && res?.results?.branding?.icon_url) {
                await setRedisData({
                    key: iconPath,
                    value: res?.results?.branding?.icon_url || null,
                    expiryInSeconds: null // 1 day
                })
                console.log(`icon cached for ${this.stockName} : ${res?.results?.branding?.icon_url || null}`);
                return iconPath;
            }
            return null;
        } catch (error) {
            console.error("[polygon] Error in getIcon:", error.message);
            return null;
        }
    }

    async getPreviousClose(adjusted = true) {
        try {
            const r = await this.polygonClient.stocks.previousClose(
                this.stockName, { adjusted: String(adjusted) }
            );
            return r?.results?.[0]?.c ?? null;
        } catch (e) {
            console.error("[polygon] prevClose error:", e.message);
            return null;
        }
    }


    async getPriceData({
        from = "2024-01-01",
        to = "2025-01-01",
        multiplier = 1,
        timespan = "month"
    }) {
        try {
            const polyObj = this.type == "stock" ? this.polygonClient.stocks : this.polygonClient.crypto
            const response = await polyObj.aggregates(this.stockName, multiplier, timespan, from, to, {
                adjusted: "true",
                sort: "asc",
                limit: 10000
            });
            if (!response || !response.results || response.results.length === 0) {
                console.error("[polygon] No price data found for", this.stockName);
                return null;
            }
            return response.results;
        } catch (error) {
            console.error("[polygon] Error in getPriceData:", error.message);
            return null;
        }
    }

    /**
     * Get real-time current price for crypto (last trade) or stocks (snapshot)
     * This provides the most accurate real-time price available
     */
    async getRealTimePrice() {
        try {
            if (this.type === "crypto") {
                // Try snapshot first for most current price across all exchanges
                try {
                    const snapshotResponse = await this.polygonClient.crypto.snapshotTicker(this.stockName);
                    if (snapshotResponse?.results) {
                        const result = snapshotResponse.results;
                        // Use the most recent price available from snapshot
                        const currentPrice = result.day?.c || result.min?.c || result.prevDay?.c;
                        if (currentPrice) {
                            return {
                                price: currentPrice,
                                timestamp: result.updated || Date.now(),
                                volume: result.day?.v || result.min?.v,
                                dataSource: 'polygon.io',
                                type: 'cryptoSnapshot',
                                dayData: result.day,
                                minData: result.min,
                                prevDayData: result.prevDay
                            };
                        }
                    }
                } catch (snapError) {
                    console.warn("[polygon] Crypto snapshot failed, trying lastTrade:", snapError.message);
                }

                // Fallback to lastTrade if snapshot fails
                const response = await this.polygonClient.crypto.lastTrade(this.stockName);
                if (response?.results?.length > 0) {
                    const trade = response.results[0];
                    return {
                        price: trade.price,
                        timestamp: trade.participant_timestamp || trade.sip_timestamp,
                        size: trade.size,
                        exchange: trade.exchange,
                        conditions: trade.conditions,
                        dataSource: 'polygon.io',
                        type: 'lastTrade'
                    };
                }
            } else {
                // For stocks, use snapshot for current price
                const response = await this.polygonClient.stocks.snapshotTicker(this.stockName);
                if (response?.results) {
                    const result = response.results;
                    return {
                        price: result.day?.c || result.min?.c || result.prevDay?.c,
                        timestamp: result.updated,
                        volume: result.day?.v,
                        dataSource: 'polygon.io',
                        type: 'snapshot',
                        dayData: result.day,
                        minData: result.min
                    };
                }
            }
            return null;
        } catch (error) {
            console.error("[polygon] Error in getRealTimePrice:", error.message);
            return null;
        }
    }

    /**
     * Get the daily open / close summary for the given date.
     *
     * @param {String} date ISO‑8601 ‑ e.g. "2025‑07‑28"
     * @param {Boolean} adjusted true → splits/dividends adjusted
     * @returns {Object|null} polygon payload or null on error / 404
     */
    async getDailyMarketSummary(date, adjusted = true) {
        try {
            // polygon‑js SDK call:
            //    stocks.openClose(ticker, date, { adjusted: 'true' })
            const res = await this.polygonClient.stocks.dailyOpenClose(
                this.stockName,
                date,
                { adjusted: String(adjusted) }   // accepts "true" / "false"
            );

            // the REST endpoint returns the summary object directly
            // but polygon‑js wraps it as { status, symbol, from, open, close, ... }
            return res ?? null;                // return full payload or null
        } catch (err) {
            console.error(
                `[polygon] Error in getDailyMarketSummary (${this.stockName} ${date}):`,
                err.message
            );
            return null;
        }
    }

    async getOverview() {
        try {
            const res = await this.polygonClient.reference.tickerDetails(this.stockName);
            const r = res?.results || {};
            const isCrypto = r.market === "crypto";
            if (isCrypto) {
                return `name: ${r.name} (${r.ticker}), market: ${r.market}, base: ${r.base_currency_name} (${r.base_currency_symbol}), quote: ${r.currency_name} (${r.currency_symbol}), locale: ${r.locale}`;
            } else {
                return `name: ${r.name} (${r.ticker}), type: ${r.type}, exchange: ${r.primary_exchange}, locale: ${r.locale}, market cap: ${r.market_cap}, industry: ${r.sic_description}, listed on: ${r.list_date}, employees: ${r.total_employees}, description: ${r.description}`;
            }
        } catch (error) {
            console.error("[polygon] Error in getOverview:", error.message);
            return "Overview fetch failed";
        }
    }

    async SMA() {
        try {
            const fn = this.type === "stock" ? this.polygonClient.stocks.sma : this.polygonClient.crypto.sma;
            const res = await fn(this.stockName, {
                timespan: "quarter",
                adjusted: true,
                window: 10,
                series_type: "close",
                order: "desc",
                limit: 50,
                expand_underlying: true
            });

            const output = {};
            const data = res?.results?.underlying?.aggregates;
            data?.forEach(a => {
                output[a.t] = parseFloat(a.vw.toFixed(2));
            });
            return output;
        } catch (error) {
            console.error("[polygon] Error in SMA():", error.message);
            return {};
        }
    }

    async EMA() {
        try {
            const fn = this.type === "stock" ? this.polygonClient.stocks.ema : this.polygonClient.crypto.ema;
            const res = await fn(this.stockName, {
                timespan: "quarter",
                adjusted: true,
                window: 10,
                series_type: "close",
                order: "desc",
                limit: 50
            });

            const output = {};
            res?.results?.values?.forEach(v => {
                output[v.timestamp] = parseFloat(v.value.toFixed(2));
            });
            return output;
        } catch (error) {
            console.error("[polygon] Error in EMA():", error.message);
            return {};
        }
    }

    async MACD() {
        try {
            const fn = this.type === "stock" ? this.polygonClient.stocks.macd : this.polygonClient.crypto.macd;
            const res = await fn(this.stockName, {
                timespan: "day",
                adjusted: true,
                short_window: 12,
                long_window: 26,
                signal_window: 9,
                series_type: "close",
                order: "desc",
                limit: 50
            });

            const output = {};
            res?.results?.values?.forEach(v => {
                output[v.timestamp] = {
                    macd: parseFloat(v.value.toFixed(2)),
                    signal: parseFloat(v.signal.toFixed(2)),
                    histogram: parseFloat(v.histogram.toFixed(2))
                };
            });
            return output;
        } catch (error) {
            console.error("[polygon] Error in MACD():", error.message);
            return {};
        }
    }

    async RSI() {
        try {
            const fn = this.type === "stock" ? this.polygonClient.stocks.rsi : this.polygonClient.crypto.rsi;
            const res = await fn(this.stockName, {
                timespan: "day",
                adjusted: true,
                window: 14,
                series_type: "close",
                order: "desc",
                limit: 50
            });

            const output = {};
            res?.results?.values?.forEach(v => {
                output[v.timestamp] = parseFloat(v.value.toFixed(2));
            });
            return output;
        } catch (error) {
            console.error("[polygon] Error in RSI():", error.message);
            return {};
        }
    }

    async getOHLCV() {
        try {
            const fn = this.type === "stock"
                ? this.polygonClient.stocks.aggregates
                : this.polygonClient.crypto.aggregates;

            const res = await fn(this.stockName, 1, "day", "2024-01-01", "2025-01-01", {
                adjusted: true,
                sort: "desc",
                limit: 50
            });

            const output = {};
            res?.results?.forEach(a => {
                output[a.t] = {
                    open: a.o,
                    high: a.h,
                    low: a.l,
                    close: a.c,
                    volume: a.v
                };
            });
            return output;
        } catch (e) {
            console.error("[polygon] Error in getOHLCV():", e.message);
            return {};
        }
    }

    mergeIndicators(sma = {}, ema = {}, macd = {}, rsi = {}) {
        const timestamps = Array.from(new Set([
            ...Object.keys(sma),
            ...Object.keys(ema),
            ...Object.keys(macd),
            ...Object.keys(rsi)
        ])).sort((a, b) => b - a);

        return timestamps.map(ts => {
            const parts = [];
            if (sma[ts]) parts.push(`SMA=${sma[ts]}`);
            if (ema[ts]) parts.push(`EMA=${ema[ts]}`);
            if (macd[ts]) {
                const m = macd[ts];
                parts.push(`MACD=${m.macd}`, `Signal=${m.signal}`, `Hist=${m.histogram}`);
            }
            if (rsi[ts]) parts.push(`RSI=${rsi[ts]}`);
            return `${ts}: ${parts.join(", ")}`;
        }).join(" | ");
    }

    async asStructuredJSON() {
        const [overview, sma, ema, macd, rsi, ohlcv, news] = await Promise.all([
            this.getOverview(),
            this.SMA(),
            this.EMA(),
            this.MACD(),
            this.RSI(),
            this.getOHLCV(),
            this.getNews()
        ]);

        return {
            ticker: this.stockName,
            type: this.type,
            overview,
            indicators: this.mergeIndicators(sma, ema, macd, rsi),
            ohlcv,
            news
        };
    }

    async asFormattedString() {

        const redisCache = await getRedisData(`QASF:${this.stockName}`)
        if (redisCache) {
            console.log(`cache hit for QASF`, redisCache)
            return redisCache;
        }

        const [overview, indicators, news] = await Promise.all([
            this.getOverview(),
            this.mergeIndicators(await this.SMA(), await this.EMA(), await this.MACD(), await this.RSI()),
            this.getNews()
        ]);

        // Create a string with all the data formatted for AI consumption
        let result = `FINANCIAL ANALYSIS FOR: ${this.stockName} (${this.type.toUpperCase()})\n\n`;

        // Add overview
        result += `OVERVIEW:\n${overview}\n\n`;

        // Add technical indicators
        result += `TECHNICAL INDICATORS:\n${indicators}\n\n`;

        // Add news
        result += `RECENT NEWS:\n${news}`;
        await setRedisData({
            key: `QASF:${this.stockName}`,
            value: result,
            expiryInSeconds: 60 * 60
        })
        return result;
    }

    async getNews(limit = 10, order = "desc") {
        try {
            const res = await this.polygonClient.reference.tickerNews(this.stockName, {
                order,
                limit,
                sort: "published_utc"
            });

            const articles = res?.results || [];

            if (articles.length === 0) {
                return "No recent news available for this ticker.";
            }

            const formattedArticles = articles.map(article => {
                const date = article.published_utc?.split("T")[0] || "Unknown Date";
                const title = article.title || "Untitled";
                const summary = article.description || article.summary || "No summary available.";
                const author = article.author || "Unknown Author";
                const publisher = article.publisher?.name || "Unknown Publisher";
                const sentiment = article.insights?.[0]?.sentiment || "neutral";
                const reasoning = article.insights?.[0]?.sentiment_reasoning || "No reasoning provided.";
                const tickers = article.tickers?.join(", ") || "None";

                return `📰 [${date}] ${publisher} — "${title}"\nAuthor: ${author}\n\n${summary}\n\n📊 Sentiment: ${sentiment.toUpperCase()} | Reason: ${reasoning}\n📈 Tickers: ${tickers}`;
            });

            return formattedArticles.join("\n\n---\n\n");
        } catch (error) {
            console.error("[polygon] Error in getNews():", error.message);
            return "Failed to fetch news data.";
        }
    }

    async omniresilienceData({
        shortDays = 30,
        longDays = 365,
        cfgOverrides = {}
    } = {}) {

        try {
            /* ---------- CONFIG ---------- */
            const C = {
                ...this.constructor.OR_CFG,
                hysteresis: 0.03,
                normalisers: {
                    entropy: 4,          // was 3  → makes high entropy stand out less in 0-1 clamp
                    volSpike: 3,
                    drift: 0.30,
                    sent: 1,
                    realVol: 0.10,       // 10 % daily σ maps to 1.0
                    parkinson: 0.10,
                    atr: 2,              // 2 × daily σ
                    bb: 1.5
                },
                weights: {
                    entropy: 0.15, volSpike: 0.14, realVol: 0.13, parkinson: 0.10,
                    drift: 0.08, sent: 0.07, div: 0.08, stab: 0.08,
                    event: 0.03, atr: 0.07, bb: 0.07
                },
                ...cfgOverrides
            };

            /* ---------- 1 · FETCH PRICE BARS ---------- */
            const now = new Date();
            const iso = d => d.toISOString().slice(0, 10);
            const to = iso(now);
            const fromS = iso(new Date(now - shortDays * 864e5));
            const fromL = iso(new Date(now - longDays * 864e5));

            const [barsS, barsL, macd, rsi, sentScore] = await Promise.all([
                this.getCustomBars(fromS, to, 1, "day"),
                this.getCustomBars(fromL, to, 1, "day"),
                this.MACD(),
                this.RSI(),
                this.aggregateSentimentFromNews()
            ]);

            /* ---------- 2 · CORE METRIC CALCULATOR ---------- */
            const calc = async (bars, label) => {
                const c = bars.map(b => b.close).reverse();
                const h = bars.map(b => b.high).reverse();
                const l = bars.map(b => b.low).reverse();
                const ret = c.slice(1).map((p, i) => (p - c[i]) / c[i]);

                /* ---------- RAW METRICS ---------- */
                const m = {
                    entropy: this.computeEntropy(ret),
                    volSpike: this.computeVolatilitySpike(ret),
                    realVol: this.computeRealizedVol(ret),
                    parkinson: this.computeParkinsonVol(h, l),
                    drift: this.computeDrift(c),
                    sent: this.computeSentimentDeviation(sentScore),
                    div: this.computeMacdRsiDivergence(macd, rsi),
                    stab: this.computeCausalStabilityScore(macd, rsi),
                    event: label === "long" ? 0 : await this.computeEventProximity(),
                    atr: this.computeATR(h, l, c, C.atrWindow) /
                        (this.stddev(c, C.atrWindow) + 1e-9),
                    bb: this.computeBollingerBandwidth(c, C.bbWindow, C.bbScale)
                };

                /* ---------- NORMALISED MAP (0-1) ---------- */
                const N = {
                    entropy: clamp(m.entropy, C.normalisers.entropy),
                    volSpike: clamp(m.volSpike, C.normalisers.volSpike),
                    realVol: clamp(safe(m.realVol), C.normalisers.realVol),
                    parkinson: clamp(safe(m.parkinson), C.normalisers.parkinson),
                    drift: clamp(m.drift, C.normalisers.drift),
                    sent: clamp(m.sent, C.normalisers.sent),
                    div: safe(m.div),
                    stab: safe(m.stab),
                    event: safe(m.event),
                    atr: clamp(m.atr, C.normalisers.atr),
                    bb: clamp(m.bb, C.normalisers.bb)
                };

                /* ---------- WEIGHTED RISK SCORE ---------- */
                const risk = Object.entries(C.weights)
                    .reduce((s, [k, w]) => s + safe(N[k]) * w, 0);

                /* ---------- REGIME LOGIC ---------- */
                let mode = "normal";

                /* absolute danger triggers */
                if (m.entropy > 5.5 ||          // disorder
                    m.atr > 1.5 ||          // wide ranges
                    safe(m.realVol) > 0.06) {    // ≥ 6 % daily σ
                    mode = "unstable";
                }
                if (m.entropy > 6.5 ||
                    m.atr > 2.5 ||
                    safe(m.realVol) > 0.12) {    // ≥ 12 % daily σ
                    mode = "chaotic";
                }

                /* otherwise use hysteretic thresholds */
                const upper = 0.70 + C.hysteresis,
                    mid = 0.35 + C.hysteresis;
                if (mode === "normal") {
                    if (risk >= upper) mode = "chaotic";
                    else if (risk >= mid) mode = "unstable";
                }

                /* round risk AFTER mode selection */
                return { mode, risk: +risk.toFixed(4), metrics: m };
            };

            const short = await calc(barsS, "short");
            const long = await calc(barsL, "long");

            /* ---------- 3 · OPTIONAL LLM SUMMARY ---------- */
            let summary = "";
            try {
                // Initialize the GPT-4 LLM instance
                const llm = openaiLLm(GPT4_1);

                // Define a detailed system prompt with threshold guidance and reasoning instructions
                const systemPrompt = `
You are a financial risk analyst specializing in resilience and volatility assessment.
You will receive JSON data about an asset's short-term and long-term resilience metrics.
Your task is to provide a concise summary (3 sentences or less) that includes:
- The dominant risk factors affecting short and long term, considering these thresholds:
  * Entropy: low < 2, moderate 2-4, high > 4
  * Volatility Spike: >1.2 indicates recent volatility surge
  * Realized Volatility: >0.05 is elevated daily volatility
  * ATR Ratio: >1.5 indicates wide trading ranges
  * Drift: >0.05 suggests significant trend movement
  * Causal Stability: >0.8 indicates strong trend cohesion; <0.5 indicates instability
- A comparison of short-term vs long-term resilience and risk.
- Identification of any stabilizing or calming indicators.
- Practical insights or cautions for investors or risk managers.

Do not just recite the values; analyze and reason over them to provide meaningful insights.
Use clear, precise, and professional language.

Example summary:
"Short-term resilience is moderate, driven by elevated volatility spikes and entropy, while long-term shows increased drift and risk, indicating potential instability ahead. Causal stability remains moderate, suggesting some trend cohesion. Investors should monitor volatility closely and consider hedging strategies."
`.trim();

                // Prepare the JSON data message with context and intent
                const dataMessage = JSON.stringify({
                    ticker: this.stockName,
                    shortTerm: short,
                    longTerm: long,
                    intent: this.intent || "Provide actionable insights for risk management."
                }, null, 2);

                // Invoke the LLM with system and human messages
                const res = await llm.invoke([
                    new SystemMessage(systemPrompt),
                    new HumanMessage(dataMessage),
                    new HumanMessage("Please provide a concise, insightful summary based on the data.")
                ]);

                // Extract and trim the summary content
                summary = res.content.trim();

            } catch (e) {
                console.error("LLM summary failed:", e.message);
            }



            /* ---------- 4 · XML OUTPUT ---------- */
            const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            const tag = m => `
    <entropy>${m.entropy.toFixed(4)}</entropy>
    <volSpike>${m.volSpike.toFixed(4)}</volSpike>
    <realVol>${m.realVol.toFixed(4)}</realVol>
    <parkinsonVol>${m.parkinson.toFixed(4)}</parkinsonVol>
    <drift>${m.drift.toFixed(4)}</drift>
    <sentDev>${m.sent.toFixed(4)}</sentDev>
    <macdRsiDiv>${m.div.toFixed(4)}</macdRsiDiv>
    <causalStability>${m.stab.toFixed(4)}</causalStability>
    <eventProximity>${m.event.toFixed(4)}</eventProximity>
    <atrRatio>${m.atr.toFixed(4)}</atrRatio>
    <bbBandwidth>${m.bb.toFixed(4)}</bbBandwidth>`.replace(/^    /gm, "");

            return `
<Omni>
  <ticker>${esc(this.stockName)}</ticker>
  <type>${esc(this.type)}</type>

  <shortTerm>
    <mode>${short.mode}</mode>
    <riskScore>${short.risk.toFixed(4)}</riskScore>${tag(short.metrics)}
  </shortTerm>

  <longTerm>
    <mode>${long.mode}</mode>
    <riskScore>${long.risk.toFixed(4)}</riskScore>${tag(long.metrics)}
  </longTerm>${summary ? `\n  <summary>${esc(summary)}</summary>` : ""}
</Omni>`.trim();
        } catch (error) {
            console.error(`error:`, error.message)
            return null;
        }
    }

    /* ==================  Custom-bar OHLCV fetcher ================== */
    async getCustomBars(from, to, multiplier = 1, timespan = "day") {
        const fn = this.type === "stock"
            ? this.polygonClient.stocks.aggregates
            : this.polygonClient.crypto.aggregates;
        const res = await fn(this.stockName, multiplier, timespan, from, to, {
            adjusted: true, sort: "desc", limit: 5000
        });
        return (res?.results || []).map(r => ({
            open: r.o, high: r.h, low: r.l, close: r.c, volume: r.v
        }));
    }

    /* ==================  NEW VOLATILITY HELPERS  ================== */
    computeRealizedVol(ret, w = 10) {               // shorter window ⇒ non-zero
        const vals = ret.filter(Number.isFinite);
        if (vals.length < w) return null;             // return null, not 0
        const slice = vals.slice(-w);
        const μ = slice.reduce((a, b) => a + b, 0) / w;
        const σ2 = slice.reduce((s, v) => s + (v - μ) ** 2, 0) / w;
        return Math.sqrt(σ2);
    }

    computeParkinsonVol(h, l, w = 10) {
        const rows = [];
        for (let i = h.length - w; i < h.length; i++) {
            if (h[i] > 0 && l[i] > 0 && h[i] !== l[i])
                rows.push(Math.log(h[i] / l[i]) ** 2);
        }
        if (rows.length < 5) return null;             // not enough valid bars
        const k = 4 * rows.length * Math.log(2);
        return Math.sqrt(rows.reduce((a, b) => a + b, 0) / k);
    }
    /* ===================  HELPERS (REPLACE OLD ONES) =================== */

    /* Shannon entropy of percentage returns with fixed bucket width */
    computeEntropy(pctChanges, bucket = 0.0025) {
        const buckets = {};
        pctChanges.forEach(v => {
            const key = (Math.round(v / bucket) * bucket).toFixed(4);
            buckets[key] = (buckets[key] || 0) + 1;
        });
        const total = pctChanges.length;
        return -Object.values(buckets)
            .map(f => f / total)
            .reduce((s, p) => s + p * Math.log2(p), 0);
    }

    computeVolatilitySpike(pctChanges, recent = 3, base = 30) {
        const vol = arr => Math.sqrt(arr.reduce((a, b) => a + b * b, 0) / arr.length);
        const r = pctChanges.slice(-recent);
        const b = pctChanges.slice(-base - recent, -recent);
        if (!b.length) return 0;
        return vol(r) / (vol(b) + 1e-9);
    }

    computeDrift(closes, short = 5, long = 30) {
        const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
        const s = avg(closes.slice(-short));
        const l = avg(closes.slice(-long));
        return Math.abs(s - l) / (l + 1e-9);
    }

    computeATR(highs, lows, closes, window = 14) {
        const len = Math.min(highs.length, lows.length, closes.length);
        if (len < window + 1) return 0;

        let sumTR = 0;
        for (let i = 1; i <= window; i++) {
            const hi = highs[len - i];
            const lo = lows[len - i];
            const pc = closes[len - i - 1];         // prev close always exists
            const tr = Math.max(
                hi - lo,
                Math.abs(hi - pc),
                Math.abs(lo - pc)
            );
            sumTR += tr;
        }
        return sumTR / window;
    }
    computeBollingerBandwidth(closes, window = 20, scale = 2) {
        if (closes.length < window) return 0;
        const slice = closes.slice(-window);
        const mean = slice.reduce((a, b) => a + b, 0) / window;
        const sd = Math.sqrt(
            slice.reduce((s, v) => s + (v - mean) ** 2, 0) / window
        );
        if (!Number.isFinite(sd) || mean === 0) return 0;
        return (2 * scale * sd) / mean;           // (upper-lower)/mean
    }

    computeMacdRsiDivergence(macd = {}, rsi = {}) {
        const ts = Object.keys(macd).slice(0, 5);
        if (ts.length < 3) return 0;
        const macdHist = ts.map(t => macd[t]?.histogram || 0);
        const rsiVals = ts.map(t => rsi[t] || 0);
        const corr = this.corr(macdHist, rsiVals);       // -1…+1
        return (1 - corr) / 2;                             // convert to 0…1 risk (divergence ↑)
    }

    computeCausalStabilityScore(macd = {}, rsi = {}) {
        const ts = Object.keys(macd).slice(0, 10);
        if (ts.length < 4) return 0;
        const macdHist = ts.map(t => macd[t]?.histogram || 0);
        const rsiVals = ts.map(t => rsi[t] || 0);
        const corr = this.corr(macdHist, rsiVals);       // cohesion ↑
        return (1 + corr) / 2;                             // 0…1 calming factor
    }

    async computeEventProximity() {
        try {
            const res = await this.polygonClient.reference.tickerDetails(this.stockName);
            const next = res?.results?.earnings_reports?.next_report?.date; // ISO string
            if (!next) return 0;
            const diff = Math.abs((new Date(next) - new Date()) / 8.64e7);   // days
            return diff <= 3 ? 1 : diff <= 14 ? 0.5 : 0;
        } catch { return 0; }
    }

    aggregateSentimentFromNews = async function () {
        const raw = await this.getNews(20, "desc");
        const matches = raw.match(/Sentiment:\s*([A-Za-z]+)/g) || [];
        const map = { positive: 1, neutral: 0, negative: -1 };
        const vals = matches.map(m => map[m.split(":")[1].trim().toLowerCase()] ?? 0);
        return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    };

    /* ---------- small math utils ---------- */
    corr(a, b) {
        const n = a.length;
        const avg = (arr) => arr.reduce((s, v) => s + v, 0) / n;
        const ma = avg(a), mb = avg(b);
        const num = a.reduce((s, v, i) => s + (v - ma) * (b[i] - mb), 0);
        const den = Math.sqrt(
            a.reduce((s, v) => s + (v - ma) ** 2, 0) *
            b.reduce((s, v) => s + (v - mb) ** 2, 0)
        );
        return den ? num / den : 0;
    }

    stddev(arr, w) {                    // rolling σ for ATR ratio
        const slice = arr.slice(-w);
        const m = slice.reduce((a, b) => a + b, 0) / w;
        return Math.sqrt(slice.reduce((s, v) => s + (v - m) ** 2, 0) / w);
    }

    computeSentimentDeviation(score, baseline = 0) {
        return Math.abs(score - baseline);
    }
}
