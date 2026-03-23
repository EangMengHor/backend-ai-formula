import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { assetClassSymbolFinder } from "../../../config/Schema.js";
import { FinancialFeedModule } from "../../../controllers/realtimeFiananceFeed/modules/financialFeedModule.js";
import { sonar, sonarPro } from "../llmModels.js";
import { perplexityLLm } from "../llms.js";
import { tool } from "@langchain/core/tools";
import { financialRealtimeToolSchemaDefination } from "./toolSchemaDefination.js";
import { currDateInStr } from "../prompts/arx_system_config.js";

export default function financialRealtimedata(userContextObject) {
    if (userContextObject === undefined || userContextObject === null) {
        throw new Error("User context object is required for quick search tool.");
    }
    const financialRealtimeDataFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            try {
                const { assetClassName, assetClassCategory } = props;
                ctx.socket.emitLoadingStatus(`Finding Realtime Chart for ${assetClassName}`)
                if (!assetClassName || !assetClassCategory) {
                    return { error: "Asset class name and category are required. call tool with correct arguments" };
                }
                var foundTicker = ""
                const llm = perplexityLLm(sonar);
                const llmWithStructuredResponse = llm.withStructuredOutput(assetClassSymbolFinder)
                const ticker = await llmWithStructuredResponse.invoke([
                    new SystemMessage(
                        `You are a trading pair and ticker symbol finder.
                    Your job is to take the given asset name and category, then return the exact live market trading pair or ticker symbol used on major financial data platforms.
                    For cryptocurrencies, always provide the most common trading pair symbol against the US Dollar (e.g., X:BTCUSD for bitcoin), as per Yahoo Finance, TradingView, or Bloomberg. 
                    For stocks, provide the standard exchange ticker (e.g., MSFT for Microsoft).
                    Do not return the general asset symbol (like BTC); always specify the trading pair (like X:BTCUSD) for crypto, as used on major financial market data providers.
                    today's date: ${currDateInStr()}

                    so only look for most recent data for that date, dont look for indexed ,cached and old data , use financial apis that you have to get the most reliable and accurate data. just look for ${currDateInStr()} and give the most accurate and correct data.
                    Make sure to cross-verify the symbol with an internet search for accuracy before returning your answer.
                    `),
                    new HumanMessage(
                        `asset name is : ${assetClassName} : category : ${assetClassCategory}
                        -get me symbol and realtime data for date : ${currDateInStr()} 
                        `
                    )
                ]);
                console.log(`date 1235354  : ${currDateInStr()}`)
                console.log(`[financialRealtimeDataSearch] : ${ticker}`)
                if (ticker && ticker?.symbol && ticker.symbol !== "") {
                    console.log(`[financialRealtimeData] Found ticker symbol: ${ticker.symbol} for asset class: ${assetClassName}`);
                    foundTicker = ticker.symbol;
                    ctx.socket.emitLoadingStatus(`Fetching For ${foundTicker} Real Time Feed`);
                }
                else {
                    console.warn(`[financialRealtimeData] No valid ticker found for asset class: ${assetClassName}`);
                    return { error: "No valid ticker found for the given asset class. call tool again !" };
                }
                const financialData = await FinancialFeedModule.getFinancialData({
                    ticker: foundTicker,
                    type: assetClassCategory,
                    range: "1D", // Default to 1D for real-time data
                    isGraph: false,
                    isSummary: true,
                    additionalRanges: []
                });
                const toolString = JSON.stringify(financialData)
                console.log(`[financialRealtimeData] Financial data fetched for ${foundTicker}:`, toolString);
                ctx.socket.emitLoadingStatus(`Found ${assetClassName} Realtime Data.`)
                return {
                    block: `
                        <realtime>
                        <ticker>${foundTicker}</ticker>
                        <type>${assetClassCategory}</type>
                        <generalName>${assetClassName}</generalName>
                        </realtime>
                        `,
                    realtimeData: toolString + `this is realtime data and analysis for ${foundTicker}(${assetClassName})`,
                    presentation: `you must show this <realtime> block in response , this helps user to see the realtime data in a structured way
                    if you dont show <realtime> then user will not see interative graph , so must show that whole block.
                    output :
                    <realtime>
                    <ticker>${foundTicker}</ticker>
                    <type>${assetClassCategory}</type>
                    <generalName>${assetClassName}</generalName>
                    </realtime>
                    ${assetClassName} insights ... type here based on user's prompt.
                    `,
                }
            } catch (error) {
                console.error("Error occurred while fetching financial real-time data:", error);
                return {
                    error: "error occured " + error.messsage
                }
            }
        }
    )

    return tool(
        financialRealtimeDataFn,
        financialRealtimeToolSchemaDefination
    )
}