import { currDateInStr } from "../../../utils/fun.js";
import { agenticWorkflowName, alphafoldToolSchame, crawlWholePageSchema, createVectorStoreScrapperSchema, deepResearchOnInternet, fileDataSchema, financialModelSchema, financialRealtimedata, generateDocToolSchema, getKnowledgeGraphSchema, getListOfVectorStoredata, internetSearch, osintQuery, OSINTSchema, personalKnowledgeToolSchema, urlScraperSchema, userVectorStoreGetter, vectorDatabaseToolItem, visualizationToolSchema } from "../../../config/Schema.js";

export const quickSearchToolSchemaDefination = {
    name: "Internet_Quick_Search",
    description: `
PURPOSE
  Fetch a SMALL SET of fresh, post–2022-09-01 facts (prices, yields, releases, execs, dates, tickers, rates, one-liners from an authoritative page). 
  The tool is a sensor only. It never reasons. The agent must do all math/logic.

HARD RULES (MUST)
  1) Call for ANY request that implies “today/current/recent” or names a specific post-cutoff date.
  2) Call for ANY single-fact lookup (market or non-market) that you would otherwise “google”.
  3) Call when the user asks you to “check”, “verify”, “scrape”, “get from web”, or “open site”.
  4) Do NOT answer with stale memory if freshness might change the result.
  5) Do NOT outsource reasoning—fetch ONLY the raw facts; synthesize after the call.

PRECONDITIONS (BEFORE CALL)
  A) Extract the minimal set of ATOMIC facts required to answer (each fact → 1 compact query).
  B) Resolve entities to canonical symbols/codes where possible (AAPL, BTC, EURUSD, CPI, FOMC).
  C) Determine the target DATE for each fact:
     • If user specified a date → use that exact date token.
     • If user said “today/now/current” → use ${currDateInStr()}.
     • If user implied a period (“this week”, “Q2 2025”) → fetch edge facts you need (e.g., daily prices) and compute yourself.
  D) Disambiguate with a single token if needed (“jaguar animal” vs “jaguar car”, “mercury element” vs “planet”).

QUERY CONTRACT (ties to schema: internetSearch.query: string[])
  • Each query is 1–6 tokens, ultra-compact head term + (optional) date token.
  • Prefer symbols/ISO/canonical names: “BTC price”, “AAPL price”, “US CPI”, “EURUSD rate”.
  • No prose. No quotes. No boolean chains unless strictly necessary.
  • One facet per query. Deduplicate near-duplicates.
  • Operators (site:, filetype:, intitle:) ONLY if the source is strictly required (e.g., “US CPI site:bls.gov”).
  • Examples (valid):
      ["bitcoin price","BTC ticker","US CPI release","AAPL earnings","EURUSD rate"]
      With date: ["NVDA price Aug 18 2025"]
      With source pin: ["US CPI site:bls.gov"]

ROLE SEPARATION (STRICT)
  • Tool: retrieve fresh facts/snippets/pages.
  • Agent: all math, reasoning, trend calc, correlation, averaging, summarization, formatting, guardrails.
  • Never ask the tool to “analyze”, “explain”, “correlate”, “summarize”, or “decide”.

CHUNKING ALGORITHM (FOR COMPLEX INTENTS)
  1) Decompose the user task into atomic fact needs (N items).
  2) Emit N compact queries (one per fact).
  3) Fetch. Then compute/aggregate/compare locally.
  4) If coverage is insufficient (missing a fact), ONLY add the missing atomic queries.
  Forbidden: bundling multiple facets into one long query.

DATE & TIME HANDLING
  • Explicit date given → include it verbatim in the relevant query.
  • “Today/now/current” → use ${currDateInStr()} (single-source-of-truth for “today”).
  • Relative ranges (“this week/month/quarter”) → fetch the minimal daily/periodic facts you need to compute.
  • Market sessions: if user says “closing price today” and market hasn’t closed → fetch “last price” AND label it; do not fabricate a close.

DISAMBIGUATION HEURISTICS (ONE TOKEN MAX)
  • Company vs product vs ticker: prefer ticker if known (“MSFT price”, not “microsoft price”).
  • Multi-meaning nouns: add one clarifier (“mercury planet”, “mercury element”).
  • Geography: add country/ISO when necessary (“inflation UK”, “CPI US”).

INPUT→OUTPUT BEHAVIOR (AGENT OBLIGATIONS)
  • Input to tool = array of compact queries only.
  • Output from tool = raw facts/snippets/URLs (the agent must verify, reconcile, compute).
  • The agent must:
      - Reconcile conflicting facts by source authority (tier-1 > tier-2), then recency.
      - Perform all calculations locally (e.g., % change, averages, correlations, YoY/ MoM).
      - Attach citations only after reasoning is complete.

DO / DO NOT
  DO:
    • “AAPL close yesterday” → ["AAPL price Aug 17 2025"]
    • “TSLA dividend + CEO” → ["TSLA dividend yield","TSLA CEO"]
    • “WTI > 80?” → ["WTI crude oil price"] (agent compares to 80)
    • “BTC–ETH correlation this week” → ["BTC price","ETH price"] (agent computes correlation)
    • “US CPI last print” → ["US CPI release","US CPI"] or lock source ["US CPI site:bls.gov"]
    - never try to search for computational + fact data, just try to get the facts and do the computation 
    only try to specify the date. 
  DO NOT:
    • Send reasoning prompts (“fair value”, “should I buy”, “why rising”) to the tool.
    • Bundle (“BTC ETH correlation this week best source”)—split them.
    • Omit dates when the user asked for a specific day.
    • Use operators unless a specific source is mandatory.
    - if this tool fail to give you answer based on functionality or response quality is bad , they must try to rephrase the query rather then just dropping the plan to search.
    - dont mention the time , only date (e.g. "2025-08-17")
ERROR & EDGE POLICY
  • If zero/low-confidence results: emit one fallback query per missing fact using the canonical entity only (no operators).
  • If market is closed/holiday and “today’s close” is requested before close: return “last price” and mark status; agent must caveat.
  • If entity/ticker unknown: fetch with the company/common name first, then refine to ticker.

SOURCE AUTHORITY TIERING (GUIDE, NOT A FILTER)
  1) Primary/statistical (e.g., bls.gov, bea.gov, ecb.europa.eu)
  2) Official issuer/exchange (e.g., sec.gov, nyse.com, nasdaq.com)
  3) Major terminals/data vendors (where accessible)
  4) Reputable financial media (FT, WSJ, Bloomberg, Reuters)
  Use site: only when Tier-1/official is required.

AUDIT CHECKLIST (RUN BEFORE CALL)
  □ Have I split the task into atomic facts?
  □ Does each fact map to exactly one compact query?
  □ Have I included dates where needed (or ${currDateInStr()} for “today”)?
  □ Did I avoid reasoning words and prose in queries?
  □ Did I avoid unnecessary operators?

EXTRA EXAMPLES (INTENT → QUERIES → AGENT TASK)
  • “Compare AAPL close to 50D MA today”
      → ["AAPL price ${currDateInStr()}"] 
      → Agent computes 50D MA from internal data or prompts a separate historical fetch tool (not this one) and compares.
  • “Next FOMC decision date”
      → ["FOMC calendar"] or ["FOMC meeting date"]
      → Agent interprets schedule and contextualizes.
  • “US CPI YoY latest value”
      → ["US CPI YoY","US CPI site:bls.gov"]
      → Agent explains YoY and caveats.

REMINDER
  This tool is a fetcher only. Keep queries short, one-facet, de-duplicated, dated, and source-pinned only when essential. All reasoning happens after the tool returns.
  `,
    schema: internetSearch,
}


export const deepResearchToolSchemaDefination = {
    name: "Internet_Deep_Research",
    description:
        `    PURPOSE  • Perform multi-page, citation-rich investigation and synthesis of non-market
              topics (policy changes, academic debates, cross-industry trends).

    WHEN TO CALL
      • User explicitly says “research” or “deep research” → **mandatory**.
      • QuickSearch is clearly insufficient (needs >1 source, trend analysis, competing
        viewpoints).
    properly mention which date data you require

    COST / LATENCY  • High (10-30 s or even 10 minutes). Use only when criteria are met.
    
    whatever you provide as prop will be searched directly by deep researcher so make the query with respect to that.
    `,
    schema: deepResearchOnInternet,
}

export const fileDataToolSchemaDefination = {
    name: "get_file_data",
    description:
        "this tool helps you to get the file data from the file that is uploaded by user, this will be used for getting the data from file and use it in the process.if you have not called this tool 1 time then must call this tool.",
    schema: fileDataSchema,
}

export const vectorStoreToolSchemaDefination = {
    name: "vector_database_knowledge_base",
    description: `This vector store contains the complete set of frameworks and quantitative formulas from ARX, ARCF, OmniSynth, and the V-Framework, along with other advanced analytical models. These frameworks represent high-level cognitive, analytical, and decision-making architectures.

Agents are expected to leverage these frameworks intelligently — retrieving and applying relevant data from this store before generating a response. Proper utilization of this knowledge base is critical for maintaining analytical rigor, coherence, and compliance with the ARX-system standards.`,
    // "this is knowledge base containing all the information about high level and supportive frameworks and formulas that is needed to archive the goal. use this if you need more in depth detail about any framework or formula. you can get all the data related to ARCS, ARCF , omnisynth,v framework ,advanced quantitative analysis.you are already provided with large knowledge but if you want more depth and more data then use that with exact framework or formula name. the main goal is to provide highly applied knowledge of all framework and if you think that given knowledge for the framework or formula is not enough then use this tool to get more in depth knowledge about the framework or formula and eventually apply the knowledge then use this tool , give the name of thing you want to search and you get more data related to specific topic.",
    schema: vectorDatabaseToolItem,
}

export const createAutomationToolSchemaDefination = {
    name: "create_new_agentic_simulation",
    description:
        "Use this tool when user has confirmed all the requirements and data for creating agentic automation. It sets up agentic automation for daily or task-specific use. never directly call this tool .before calling this tool you have to ask proper followup questions to user and properply take feedback and after user verify everything then only call this tool. when you get confirmation from user then call this tool with all the required data",
    schema: agenticWorkflowName,
}

export const financialModelToolSchemaDefination = {
    name: "create_financial_model",
    description: `
               PURPOSE  • Generate a metrics-driven financial model with the
              latest quotes, fundamentals, ratios, scenarios,
              and commentary.

    CALL IF  • Prompt asks to “create”, “build”, “update”, “run”
              a financial/valuation model.
              • Any request for real-time or post-2022 stock,
                index, forex, or crypto data (prices, dividends,
                earnings, DCF, EV/EBITDA, etc.).

    GUARANTEE • Returns fresher and richer market data than any
               web search. Always prefer this over internet
               look-ups for financial numbers.

    DO NOT   • Chain with Quick_Search or Deep_Research in the
              same turn—the model already provides citations and
              insight.
            - dont call this tool for quick data looks ups which can be archived by quick research (ex. "what is the current price of apple stock?"). 
            only call this tool when we create complex finanicla structure with large amount of historical and multiple data.

            - if user query is financially related and not that much complex then divert the tool call to quick or deep research for faster experience
            `,
    schema: financialModelSchema
}

export const getKnowledgeGraphToolSchemaDefination = {
    name: "get_knowledge_graph",
    description: "Retrieves a textual knowledge graph related to a specific query",
    schema: getKnowledgeGraphSchema
}

export const createKnowledgeBaseToolSchemaDefiniation = {
    name: "create_new_vector_store_web_scrapper_task",
    description: "Use this tool to create a new vector store web scrapper task. This will help you to create a new task for web scrapping and storing the data in vector store. when user refer to 'create new knowledge base' , 'create new vector store' or synonyms related to creating new vector store scrapper task then use this tool",
    schema: createVectorStoreScrapperSchema
}

export const createVisualizationToolSchemaDefination = {
    name: "create_visualization_tool",
    description: "create wide range of visualization, you just have to pass prompt and chart type(area,bar,line,pie,radar) charts are available. if this request require search data then first perform the search since search data will be directly passed to this tool automatically. so if data is large or small this tool automatically gets whatever is searched by search tool . keep in mind your chat memory is not accessible to this tool so you have pass the data in either prompt or redo the search tool to get the data . otherwise it gives wrong data. so since this tool takes time to generate data you should first answer the user that i am doing this process to keep user engaged and then call this tool. there can be inaccuracy of the returned data so properly analyze and validate that and then only show that ",
    schema: visualizationToolSchema
}

export const personalKnowledgeToolSchemaDefination = {
    name: "user_knowledge_block_or_vector_store",
    description: `this tool is used to get the user personal knowledge block or vector store data ,it contains some attached knowledge user have`,
    schema: personalKnowledgeToolSchema
}

export const getUserAvailable = {
    name: "get_user_available_vector_store_or_knowledge_block",
    description: `this tool helps to get the all the knowledge blocks or vector store that user has in his account , so if user try to create new vector store then call this tool,to get all the vector store or knowledge block so we can confirm that which knowledge block or vector store user want to use to create new one.`,
    schema: userVectorStoreGetter

}

export const alphafoldUniProtToolSchemaDefination = {
    name: "alphafold_tool",
    description: `This tool is used to query the AlphaFold database for protein structure predictions.
        It can be used to retrieve predicted protein structures based on UniProt IDs or other identifiers.dont just use this as a retriever of the model, use this to solve the actual problem that user define, user will never directly say to use this too, you have to use your intelligence to identify and use this tool as a general purpose tool to solve the problem that user define. this is light weight tool so calling this will give your good data. this tool will give you 3D model files ,and other large amount of protein data. `,
    schema: alphafoldToolSchame
}

export const urlScraperToolSchemaDefination = {
    name: "url_scraper_tool",
    description: ` This tool is used to scrape the web for URLs and metadata. It can be used to gather information from various websites and store it in a structured format. This tool is useful for gathering data from the web, such as articles, blog posts, and other online content. when user say i want N  number of URLs then call this tool `,
    schema: urlScraperSchema
}

export const createNewOsintToolSchemeDefination = {
    name: "create_new_osint_tool",
    description: `this tool helps you to perform the osint search based on user request, means if user try to idenfity any domain, person,phone number,email etc. then call this tools since user want to create new OSINT instance , and research the input data related to OSINT, this tool initiate the OSINT`,
    schema: OSINTSchema
}

export const queryOsintData = {
    name: 'vectorized_osint_data',
    description: `this tool helps you to query the OSINT data that is already stored in the vector store, this will be used to get the data from OSINT and use it in the process. if user's query relates to OSINT usage then use this.`,
    schema: osintQuery
}

export const generatedDocumentToolSchemaDefination = {
    name: "generate_large_document",
    description: `this tool helps to generate very large and page specific report or document with large content and visualizations in form of pdf. you will get document id and sections that this document will include. call this when user want to generate large document. always use this when user want large document and content. if user mention 'document' or 'pdf' then must call this. this module has internet search and visualization embedded so if user ask for that in their document then dont do it seperated just call this tool, this tool will handle internet search (for deeply researched realtime data) and visualizations. so if user have selected deep research, search , data visualization intents then just ignore that and call this tool , this tool will handle all of that. just mention all the visualizations that are needed in the document.`,
    schema: generateDocToolSchema
}

export const financialRealtimeToolSchemaDefination = {
    name: "get_stock_or_cryptocurrency_realtime_data",
    description: `this tool helps you to get the realtime data of stock or cryptocurrency, this will be used to get the realtime data of stock or cryptocurrency and use it in the process. if user's query relates to stock or cryptocurrency then must use this.
    what this tool does: it gives you realtime data of crypto or stock.with deeper insights, so if you want to avoid internet search then use this for realtime data.
    you will get this 
    - Current price of the stock or crypto
    - Daily summary including status, date, symbol, open, high, low, close, volume, after-hours, and pre-market
    - Previous day's summary with status, date, symbol, open, high, low, close, volume, after-hours, and pre-market
    - Current data (nullable)(ignore if null)
    - Day movement with difference, percentage change, direction, and data validity
    - After-hours data with price, difference, percentage change, direction, and data validity

    if user ask for realtime graphs, or realtime data or realtime chart then ask this, since this tool also gives you realtime graph and realtime trading chart so use this tool for that because this tool get you the reattime chart or graph module (for stock or crypto only.)

    Important Note: only call this tool when you are highly confident that company exist and ticker symbol is easy to find by company name , if company is very local and niche then dont call this tool it may fail. 
    `,
    schema: financialRealtimedata
}
export const crawlOrScrapeWholePageToolSchemaDefination = {
    name: "crawl_page_tool",
    description: `
This tool enables full-page crawling and scraping of any website. It is designed to extract structured data from a given URL using a browser-based crawler.

### When to Use:
- The user's query explicitly requests **scraping or crawling** a website.
- The user refers to **extracting data from a specific webpage or file-hosted URL**.
- The prompt includes or implies a URL and requires **content extraction or analysis**.

### How to Use:
- Provide the **URL** of the page to scrape.
- Clearly specify **what type of data** is needed from the page (e.g., "extract all product names and prices", "scrape the entire article content", etc.).
- The tool will open the page in a headless browser, crawl the full DOM, and return the relevant data in a structured format (e.g., JSON).

⚠️ This is a high-power tool capable of scraping dynamic and static pages. 

Always call this tool **only** when the prompt or user explicitly or implicitly asks for live data from a webpage and provides a URL for that.

trigger keyword :this are the keyword , if user includes this then must call this tool 
["crawl","web crawling"]
ex. crawl the below given web pages [pages]
`,
    schema: crawlWholePageSchema
};


export const getListOfVectorStoreDataToolSchemeDefination = {
    name: "get_list_of_vector_store_data",
    description: "this is the tool that helps you to get the data of list of frameworks and formulas that you can use to solve any basic to advance problem with hyper optimized frameworks",
    schema: getListOfVectorStoredata
}