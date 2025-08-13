import { compareWithPrevious } from "../../src/services/rest/controller/triggers/modules/compareWithPrevious.js";

console.log(await compareWithPrevious(33, {
    title: 'Bitcoin (BTC-USD) Price and 24h Change Summary',
    content: '- **Latest Bitcoin Price:** $119,389 (as of August 13, 2025)\n' +
        '- **24h Percent Change:** -0.50%\n' +
        '\n' +
        'The 24-hour percent change is within ±1%, indicating relatively stable price movement over the past day.',
    citations: [
        'https://tradingeconomics.com/btcusd:cur',
        'https://www.coinbase.com/price/bitcoin',
        'https://charts.bitbo.io/price/',
        'https://markets.businessinsider.com/currencies/btc-usd',
        'https://www.coingecko.com/en/coins/bitcoin/usd',
        'https://changelly.com/blog/bitcoin-price-prediction/'
    ],
    isTriggered: true,
    executedNodeData: [
        {
            stepId: 1,
            internetSearchData: '**Bitcoin (BTC-USD) latest live price:** $119,389 as of August 13, 2025 (Trading Economics live feed)[1].  \n' +
                'Other recent sources show: $119,324 (CoinGecko, August 13, 2025)[5], $118,838.03 (Bitbo, live chart)[3].  \n' +
                '**Official live value:** $119,389[1].',
            booleanStepAnswer: false,
            isTriggered: false,
            content: '',
            stepType: 'SEARCH',
            stepGoal: 'Fetch the latest live Bitcoin (BTC-USD) price with exact current value.'
        },
        {
            stepId: 2,
            internetSearchData: '**Latest 24h percent change for Bitcoin (BTC-USD): -0.50%**[3].',
            booleanStepAnswer: false,
            isTriggered: false,
            content: '',
            stepType: 'SEARCH',
            stepGoal: 'Fetch the latest 24h percent change for Bitcoin (BTC-USD) as a signed numeric value (e.g., +1.23%).'
        },
        {
            stepId: 3,
            internetSearchData: '',
            booleanStepAnswer: false,
            isTriggered: false,
            content: '{"BTC_price_usd":119389, "BTC_24h_change_percent":-0.50}',
            stepType: 'NORMAL',
            stepGoal: 'Summarize the exact BTC price from step 1 and exact 24h change from step 2 in a single JSON line for the decision step.'
        },
        {
            stepId: 4,
            internetSearchData: '',
            booleanStepAnswer: true,
            isTriggered: true,
            content: 'The 24h percent change for Bitcoin (BTC-USD) is -0.50% as provided in step 2. The condition requires the change to be within plus or minus 1% (i.e., between -1% and +1%). Since -0.50% falls within this range (-1% <= -0.50% <= +1%), the condition is satisfied. Therefore, the answer is TRUE.',
            stepType: 'BOOLEAN',
            stepGoal: 'Return TRUE if 24h change from step 2 is around plus or minute 1 %(ex -0.1,0, +0.1%) otherwise return FALSE.'
        }
    ]
}))