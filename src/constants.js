// embedding models

export const textAda002 = 'text-embedding-ada-002'
export const textLarge3 = 'text-embedding-3-large'

// vector dbs
export const oldVector = "ai-formulas-001"
export const newVector = "newvector1"
export const fileDataVector = "ai-formula-session-001"

// redis database folder
export const REDIS_FOLDER = 'backend'

// family office workflows

export const familyOfficeWorkflows = [
    {
        id: 1,
        workflow: `Entity Transaction Reconciliation Workflow 
● Job Description: Precisely reconcile transactions across LLCs, trusts, and foundations. 
● Workflow: 
1. Pull real-time transactions from accounting APIs [example Plaid, Yodlee, 
QuickBooks, Xero]. 
2. Match transactions against entity-specific general ledger (GL) entries. 
3. Flag discrepancies and generate reconciliation reports. 
4. Suggest corrective actions for mismatches. 
● Standard: Deloitte, PwC 
● APIs: Plaid, Yodlee, QuickBooks, Xero 
● Inputs: Bank transactions, GL data, entity records 
● Granular Outputs: Transaction matching details (CSV), discrepancy resolution reports 
(PDF), audit-ready reconciliation logs `
    },
    {
        id: 2,
        workflow: `GL Journal Entry Generator Workflow 
● Job Description: Automate the creation and posting of accurate journal entries. 
● Workflow: 
1. Receive reconciled transaction details. 
2. Format transactions into standardized journal entries. 
3. Submit entries via accounting software APIs. 
4. Confirm postings and archive documentation. 
● Standard: KPMG, Ernst & Young 
● APIs: QuickBooks, Xero, Oracle NetSuite 
● Inputs: Detailed transaction metadata, account classifications 
● Granular Outputs: Automated journal entries (JSON/XLSX), confirmation receipts, 
archived entry logs `
    },
    {
        id:3,
        workflow:` Real-Time Cash Flow Monitoring Workflow 
● Job Description: Provide continuous tracking and analysis of liquidity. 
● Workflow: 
1. Extract daily balances from multiple banks. 
2. Monitor inflows and outflows against projected cash positions. 
3. Generate real-time liquidity visualizations and alerts. 
● Standard: JPMorgan Chase, Wells Fargo Treasury 
● APIs: Plaid, MX, Wells Fargo Treasury, Bill.com 
● Inputs: Daily banking transactions, real-time balances 
● Granular Outputs: Live liquidity dashboards (HTML/PNG), detailed daily cash 
summaries (CSV), liquidity alerts and notifications`
    },
    {
        id: 4,
        workflow:`Multi-Entity Cash Flow Forecaster Workflow 
● Job Description: Project detailed cash flows under diverse scenarios. 
● Workflow: 
1. Compile historical cash flow data. 
2. Incorporate scheduled obligations and expected receivables. 
3. Simulate multiple financial scenarios. 
4. Recommend financial strategies based on forecasts. 
● Standard: SAP Treasury, Oracle Financials 
● APIs: QuickBooks, Excel, SAP Treasury 
● Inputs: Historical cash flow, scheduled financial obligations 
● Granular Outputs: Interactive cash flow forecasting models (HTML), scenario-specific 
risk assessments (XLSX/PDF)`
    },
    {
        id: 5,
        workflow:`Budget vs Actual Variance Workflow 
● Job Description: Identify, analyze, and manage deviations from budgets. 
● Workflow: 
1. Import budget and actual spending data. 
2. Perform detailed variance analysis. 
3. Flag significant anomalies. 
4. Suggest actionable corrective measures. 
● Standard: Oracle, SAP 
● APIs: Oracle NetSuite, QuickBooks, Excel 
● Inputs: Budget data, actual expenditures 
● Granular Outputs: Comprehensive variance analysis reports (PDF), budget anomaly 
logs with corrective actions (CSV) `
    },
    {
        id: 6,
        workflow:`Asset Allocation Snapshot Workflow 
● Job Description: Real-time portfolio asset allocation analysis. 
● Workflow: 
1. Retrieve investment holdings. 
2. Classify assets by type, geography, and risk. 
3. Generate real-time allocation visuals. 
● Standard: Addepar, Morningstar 
● APIs: Addepar, Morningstar, Black Diamond 
● Inputs: Investment portfolios, asset classification guidelines 
● Granular Outputs: Detailed asset allocation charts, comprehensive allocation 
breakdown reports (HTML/PDF)`
    },
    {
        id: 7,
        workflow:` IPS Compliance Checker Workflow 
● Job Description: Continuously validate portfolio compliance with Investment Policy 
Statements. 
● Workflow: 
1. Load current investment positions and IPS rules. 
2. Conduct real-time compliance checks. 
3. Generate drift alerts and compliance status reports. 
● Standard: Vanguard, BlackRock 
● APIs: Google Drive, Notion, Addepar 
● Inputs: Portfolio holdings, IPS documents 
● Granular Outputs: Compliance analysis reports (PDF), real-time drift notifications 
(CSV)`
    },
    {
        id: 8,
        workflow:` Rebalancing Trade Generator Workflow 
● Job Description: Generate optimal trades to maintain portfolio targets. 
● Workflow: 
1. Analyze current allocations vs. IPS targets. 
2. Calculate necessary trade adjustments. 
3. Submit recommended trades for approval. 
● Standard: Goldman Sachs, Interactive Brokers 
● APIs: Schwab, Interactive Brokers, Morningstar 
● Inputs: Current portfolio allocations, rebalancing criteria 
● Granular Outputs: Recommended trade instructions, comprehensive rebalancing 
summary reports (PDF/CSV) `
    },
    {
        id: 9,
        workflow:`Public Equity Performance Tracker Workflow 
● Job Description: Monitor and report equity performance against market benchmarks. 
● Workflow: 
1. Extract historical market and portfolio data. 
2. Perform alpha, beta, and benchmark comparisons. 
3. Generate detailed performance visualizations and reports. 
● Standard: Bloomberg, FactSet 
● APIs: Bloomberg, Morningstar, Yahoo Finance 
● Inputs: Equity historical data, benchmark indices 
● Granular Outputs: Performance tracking dashboards (HTML), monthly alpha/beta 
analytical summaries (PDF)`
    },
    {
        id:10,
        workflow:`Alternative Investment Timeline Tracker 
● Job Description: Track and manage liquidity and timelines for alternative investments. 
● Workflow: 
1. Aggregate investment documents and timelines. 
2. Monitor upcoming capital calls and liquidity events. 
3. Alert stakeholders to key investment milestones. 
● Standard: iCapital Network, Carta 
● APIs: iCapital, Carta, Dropbox 
● Inputs: Investment documentation, capital call and distribution schedules 
● Granular Outputs: Investment liquidity timeline reports (PDF), detailed capital call 
calendars and alerts (ICS/CSV)`
    },
    {
        id: 11,
        workflow:` Investment Memo Generator Workflow 
● Job Description: Automatically draft comprehensive investment memos for new 
opportunities. 
● Workflow: 
1. Collect and structure deal information from provided sources. 
2. Conduct automated market and competitor analysis. 
3. Generate structured narrative with financial projections and risk analysis. 
4. Provide links for internal review and collaborative editing. 
● Standard: PitchBook, CB Insights 
● APIs: Google Docs, OpenAI GPT, Crunchbase 
● Inputs: Detailed opportunity data, market and competitor intelligence, financial forecasts 
● Granular Outputs: Detailed investment memo documents (DOCX/PDF), internal review 
collaboration links`
    },
    {
        id:12,
        workflow:`ESG Score Aggregator Workflow 
● Job Description: Compile and track ESG metrics across the investment portfolio. 
● Workflow: 
1. Retrieve ESG scores from multiple providers. 
2. Normalize and aggregate scores into unified benchmarks. 
3. Provide actionable ESG investment alignment insights. 
● Standard: MSCI ESG, Sustainalytics 
● APIs: MSCI ESG, Sustainalytics, Arabesque S-Ray 
● Inputs: ESG data per asset, investment portfolio details 
● Granular Outputs: Unified ESG dashboards, ESG alignment and performance reports 
(PDF/HTML) `
    },
    {
        id:13,
        workflow:`Deal Terms Extractor Workflow 
● Job Description: Extract critical terms from investment documents for easy analysis. 
● Workflow: 
1. Automatically scan and parse investment documents. 
2. Identify key terms and clauses. 
3. Organize extracted data for quick review. 
● Standard: Carta, DocuSign 
● APIs: Dropbox, DocuSign, NLP processing APIs 
● Inputs: Investment documents, term sheets, agreements 
● Granular Outputs: Structured term extraction sheets (CSV/PDF), comprehensive risk 
summaries`
    },
    {
        id:14,
        workflow:`Historical Deal Comparator Workflow 
● Job Description: Compare new investment opportunities with historical benchmarks. 
● Workflow: 
1. Input structured data of new investment opportunities. 
2. Retrieve historical investment performance records. 
3. Conduct comparative analysis against past deals. 
● Standard: PitchBook, CB Insights 
● APIs: Internal deal databases, Google Sheets, PitchBook 
● Inputs: Current and historical deal data 
● Granular Outputs: Deal comparison analysis, historical benchmarking tables 
(PDF/XLSX)`
    },
    {
        id: 15,
        workflow:` Liquidity Stress Test Workflow 
● Job Description: Analyze liquidity positions under hypothetical market stress scenarios. 
● Workflow: 
1. Simulate predefined market stress scenarios. 
2. Assess potential impacts on liquidity by asset class. 
3. Recommend strategies to mitigate identified liquidity risks. 
● Standard: Bloomberg, MSCI 
● APIs: Bloomberg Terminal, Morningstar Risk, iCapital 
● Inputs: Portfolio composition data, predefined market scenarios 
● Granular Outputs: Scenario-based liquidity stress reports, detailed risk analysis tables 
(PDF/CSV)`
    },
    {
        id:16,
        workflow:`Business Entity Registry Workflow 
● Job Description: Manage comprehensive records of all business entities ensuring 
compliance. 
● Workflow: 
1. Collect entity data from registration and compliance sources. 
2. Monitor compliance status continuously. 
3. Generate alerts for upcoming compliance deadlines. 
● Standard: LegalZoom, State Registries 
● APIs: State business registries, IRS EIN verification 
● Inputs: Entity formation and compliance documents 
● Granular Outputs: Detailed entity compliance registries, proactive compliance alerts 
(CSV/PDF)`
    },
    {
        id:17,
        workflow:`Board Meeting Pack Generator Workflow 
● Job Description: Automate creation of detailed board meeting materials. 
● Workflow: 
1. Aggregate operational and financial KPIs. 
2. Format data into standardized presentation templates. 
3. Provide ready-to-present packs for executive review. 
● Standard: QuickBooks, Salesforce 
● APIs: QuickBooks, Gusto, Salesforce, Google Slides 
● Inputs: Current financials, operational metrics, executive summaries 
● Granular Outputs: Complete board meeting presentations, KPI digests (PDF/PPTX) `
    },
    {
        id:18,
        workflow:`Cap Table Monitor Workflow 
● Job Description: Maintain updated capitalization tables and track equity dilution. 
● Workflow: 
1. Integrate equity transaction data. 
2. Automatically calculate dilution scenarios. 
3. Provide real-time updates and scenario planning capabilities. 
● Standard: Carta, Pulley 
● APIs: Carta, Pulley, Shareworks 
● Inputs: Equity issuance data, conversion events, option exercises 
● Granular Outputs: Real-time cap table views, dilution analysis models (XLSX/HTML) `
    },
    {
        id:19,
        workflow:` Intercompany Agreement Tracker Workflow 
● Job Description: Ensure accuracy and compliance of intercompany agreements. 
● Workflow: 
1. Digitize and analyze intercompany contracts. 
2. Monitor performance against contractual obligations. 
3. Issue timely notifications for contract renewals or issues. 
● Standard: Ironclad, DocuSign 
● APIs: Ironclad, Dropbox, DocuSign 
● Inputs: Contractual agreements, terms and conditions 
● Granular Outputs: Contract performance tracking, renewal alerts, compliance 
summaries (CSV/PDF) `
    },
    {
        id:20,
        workflow:`Business Continuity Planner Workflow 
● Job Description: Develop and maintain thorough business continuity strategies. 
● Workflow: 
1. Analyze critical business operations and dependencies. 
2. Simulate potential crisis scenarios. 
3. Recommend actionable continuity plans and response protocols. 
● Standard: ISO 22301, FEMA guidelines 
● APIs: Gusto, Microsoft 365, Box 
● Inputs: Operational risk assessments, critical function data 
● Granular Outputs: Detailed business continuity strategies, crisis management 
checklists (PDF/CSV)`
    },
    {
        id:21,
        workflow:`Executive KPI Dashboard Workflow 
● Job Description: Aggregate and visualize critical executive KPIs. 
● Workflow: 
1. Collect real-time operational and financial KPIs. 
2. Integrate data into interactive dashboards. 
3. Distribute customized KPI summaries to executives. 
● Standard: Tableau, Salesforce 
● APIs: Salesforce, NetSuite, Tableau, Excel 
● Inputs: Real-time KPI metrics, executive performance targets 
● Granular Outputs: Executive dashboards (HTML), periodic KPI summary reports (PDF) `
    },
    {
        id:22,
        workflow:`Payroll & HR Audit Workflow 
● Job Description: Audit payroll accuracy, compensation compliance, and benefits. 
● Workflow: 
1. Collect payroll and benefits data. 
2. Analyze data for accuracy and compliance. 
3. Generate discrepancy reports and resolution suggestions. 
● Standard: ADP, Gusto 
● APIs: ADP, Gusto, Rippling 
● Inputs: Payroll details, compensation policies, employee records 
● Granular Outputs: Payroll audit findings, discrepancy logs, compliance suggestions 
(CSV/PDF) `
    },
    {
        id:23,
        workflow:`Staff Directory & Roles Workflow 
● Job Description: Maintain accurate employee records and organizational structure. 
● Workflow: 
1. Synchronize employee data from HR systems. 
2. Continuously update organizational charts and directories. 
3. Highlight staffing and role gaps. 
● Standard: BambooHR, Microsoft Active Directory 
● APIs: Gusto, BambooHR, Microsoft Active Directory 
● Inputs: Employee databases, role definitions 
● Granular Outputs: Interactive organizational charts, detailed staff directories 
(HTML/CSV)`
    },
    {
        id:24,
        workflow:` Vendor Management & Onboarding Workflow 
● Job Description: Automate and track vendor onboarding and compliance. 
● Workflow: 
1. Collect and validate vendor documentation. 
2. Automate onboarding approval workflows. 
3. Continuously monitor vendor compliance and performance. 
● Standard: SAP Ariba, Coupa 
● APIs: DocuSign, Ironclad, Bill.com 
● Inputs: Vendor contracts, compliance documents, approval workflows 
● Granular Outputs: Vendor onboarding reports, compliance status dashboards 
(PDF/HTML)`
    },
    {
        id:25,
        workflow:`Strategic Goal Alignment Workflow 
● Job Description: Ensure daily activities align with strategic business objectives. 
● Workflow: 
1. Track departmental progress towards strategic goals. 
2. Highlight deviations from strategic plans. 
3. Generate periodic alignment and performance reports. 
● Standard: Asana, Monday.com 
● APIs: Asana, Monday.com, Lattice 
● Inputs: Defined strategic goals, progress tracking data 
● Granular Outputs: Strategic alignment dashboards, goal tracking reports (PDF/HTML)`
    },
    {
        id:26,
        workflow:` Intercompany Loan Tracker Workflow 
● Job Description: Manage and monitor intercompany loans and repayments. 
● Workflow: 
1. Capture intercompany loan transactions. 
2. Track repayment schedules and compliance. 
3. Generate alerts and reports for overdue payments. 
● Standard: QuickBooks, Oracle 
● APIs: QuickBooks, Oracle, Banking APIs 
● Inputs: Loan agreements, repayment schedules 
● Granular Outputs: Detailed loan ledgers, payment compliance reports, alerts 
(XLSX/PDF) `
    },
    {
        id:27,
        workflow:`Regulatory Change Monitor Workflow 
● Job Description: Identify and report regulatory changes affecting the family office. 
● Workflow: 
1. Monitor regulatory updates. 
2. Analyze and report impacts. 
3. Generate actionable compliance recommendations. 
● Standard: Thomson Reuters, LexisNexis 
● APIs: Thomson Reuters, LexisNexis 
● Inputs: Regulatory updates, legal analyses 
● Granular Outputs: Regulatory impact assessments, compliance alerts (PDF/HTML)`
    },
    {
        id:28,
        workflow:` Filing Deadline Tracker Workflow 
● Job Description: Track and manage compliance filing deadlines. 
● Workflow: 
1. Aggregate filing schedules. 
2. Issue timely reminders and alerts. 
3. Monitor submission statuses and confirmations. 
● Standard: IRS, FinCEN 
● APIs: IRS e-Services, FinCEN, state portals 
● Inputs: Regulatory filing requirements, compliance calendar 
● Granular Outputs: Deadline reminders, filing compliance status reports (iCal/PDF)`
    },
    {
        id:29,
        workflow:`KYC/AML Verification Workflow 
● Job Description: Perform comprehensive identity verification and AML compliance 
checks. 
● Workflow: 
1. Conduct identity verification processes. 
2. Check individuals against AML watchlists. 
3. Generate detailed compliance reports. 
● Standard: ComplyAdvantage, Trulioo 
● APIs: LexisNexis, ComplyAdvantage, Trulioo, OFAC 
● Inputs: Identification documents, AML watchlists 
● Granular Outputs: Verification reports, watchlist hits and risk summaries (PDF/CSV) `
    },
    {
        id:30,
        workflow:`AML Transaction Monitor Workflow 
● Job Description: Monitor transactions for suspicious AML-related activities. 
● Workflow: 
1. Continuously monitor financial transactions. 
2. Apply AML compliance rules and detection algorithms. 
3. Alert compliance teams to suspicious transactions. 
● Standard: Chainalysis, Thomson Reuters 
● APIs: Chainalysis, Banking APIs, Addepar 
● Inputs: Transaction data, AML guidelines 
● Granular Outputs: AML alerts, suspicious activity reports (CSV/email notifications)`
    },
    {
        id:31,
        workflow:` UBO Disclosure Manager Workflow 
● Job Description: Track and report beneficial ownership information for regulatory 
compliance. 
● Workflow: 
1. Collect ownership details from relevant legal structures. 
2. Verify against regulatory thresholds. 
3. Prepare and submit required disclosures. 
● Standard: FinCEN, LegalZoom 
● APIs: FinCEN, Legal Entity Management APIs 
● Inputs: Ownership records, regulatory thresholds 
● Granular Outputs: Beneficial ownership registries, submission confirmations 
(PDF/CSV) `
    },
    {
        id:32,
        workflow:` Whistleblower Listener Workflow 
● Job Description: Identify internal misconduct through anonymous communications 
monitoring. 
● Workflow: 
1. Analyze internal communications for concerning language patterns. 
2. Flag potential misconduct or policy breaches. 
3. Escalate critical issues to compliance officers. 
● Standard: NAVEX Global, EthicsPoint 
● APIs: Slack, Gmail, Microsoft Teams 
● Inputs: Communication logs, anonymous reporting tools 
● Granular Outputs: Risk detection reports, compliance alerts (PDF/HTML) `
    },
    {
        id:33,
        workflow:`Compliance Policy Tracker Workflow 
● Job Description: Monitor adherence to internal compliance policies. 
● Workflow: 
1. Regularly review employee activities against compliance policies. 
2. Detect and report breaches or deviations. 
3. Recommend corrective measures. 
● Standard: NAVEX Global, MetricStream 
● APIs: Gusto, Microsoft 365, BambooHR 
● Inputs: Policy documents, employee activity logs 
● Granular Outputs: Compliance violation logs, detailed policy adherence reports 
(CSV/PDF) `
    },
    {
        id:34,
        workflow:`Cyber Risk & Security Audit Workflow 
● Job Description: Conduct continuous cybersecurity risk assessments. 
● Workflow: 
1. Monitor IT systems for vulnerabilities. 
2. Conduct periodic security audits. 
3. Report vulnerabilities and provide remediation steps. 
● Standard: CrowdStrike, Okta 
● APIs: CrowdStrike Falcon, Okta, Microsoft Defender 
● Inputs: Security configurations, vulnerability data 
● Granular Outputs: Security risk assessment reports, remediation checklists (PDF/CSV)`
    },
    {
        id:35,
        workflow:` Regulatory Form Preparer Workflow 
● Job Description: Automate preparation and filing of routine regulatory forms. 
● Workflow: 
1. Populate regulatory forms using structured data. 
2. Ensure accuracy and completeness of filings. 
3. Submit forms and document confirmations. 
● Standard: IRS, FinCEN 
● APIs: IRS e-Services, FinCEN e-Filing, DocuSign 
● Inputs: Regulatory filing data, submission guidelines 
● Granular Outputs: Filled regulatory forms, submission confirmations (PDF/CSV)`
    },
    {
        id:36,
        workflow:`Cross-Border Compliance Workflow 
● Job Description: Ensure compliance with international tax reporting and disclosure 
obligations. 
● Workflow: 
1. Identify cross-border assets and accounts. 
2. Monitor compliance obligations by jurisdiction. 
3. Prepare necessary international disclosures. 
● Standard: FATCA, CRS 
● APIs: CRS reporting, FATCA compliance 
● Inputs: International banking records, asset details 
● Granular Outputs: International compliance reports, disclosure summaries (Excel/PDF)`
    },
    {
        id:37,
        workflow:`Will Registry & Estate Document Centralization Workflow 
● Job Description: Centralize and manage critical estate documents. 
● Workflow: 
1. Collect and index wills and estate documents. 
2. Monitor document validity and compliance. 
3. Provide document accessibility and retrieval. 
● Standard: DocuSign, LegalZoom 
● APIs: Dropbox, DocuSign, iManage 
● Inputs: Estate documentation, legal compliance criteria 
● Granular Outputs: Centralized estate document registries, compliance status reports 
(CSV/PDF)`
    },
    {
        id:38,
        workflow:` Trust Structure & Fiduciary Oversight Mapper Workflow 
● Job Description: Map fiduciary duties and trust structures clearly and comprehensively. 
● Workflow: 
1. Visualize trust hierarchies and fiduciary roles. 
2. Track fiduciary compliance and actions. 
3. Generate fiduciary compliance insights. 
● Standard: WealthCounsel, TrustDocs 
● APIs: TrustDocs, LegalZoom, Visio 
● Inputs: Trust documentation, fiduciary activity records 
● Granular Outputs: Fiduciary responsibility charts, compliance summaries (HTML/PNG) `
    },
    {
        id:39,
        workflow:` POA and Health Directive Tracker Workflow 
● Job Description: Manage validity and updates of health directives and powers of 
attorney. 
● Workflow: 
1. Verify existing documentation validity. 
2. Track expiration and jurisdictional compliance. 
3. Issue alerts for necessary document updates. 
● Standard: LegalZoom, HelloSign 
● APIs: Dropbox, HelloSign, state registries 
● Inputs: Directive and POA documents, jurisdictional rules 
● Granular Outputs: Directive validity reports, update alerts (PDF/CSV)`
    },
    {
        id:40,
        workflow:`. Estate Tax Forecasting & Simulator Workflow 
● Job Description: Forecast and simulate estate tax scenarios. 
● Workflow: 
1. Model estate tax exposure under various scenarios. 
2. Incorporate asset valuations and tax regulations. 
3. Recommend planning strategies to optimize tax efficiency. 
● Standard: WealthPlan, IRS 
● APIs: IRS, state revenue departments 
● Inputs: Asset valuations, estate structures 
● Granular Outputs: Estate tax forecasts, detailed scenario analyses (PDF/XLSX)`
    },
    {
        id:41,
        workflow:`Digital Asset Inventory & Planning Workflow 
● Job Description: Inventory and manage digital assets, including cryptocurrencies and 
online accounts. 
● Workflow: 
1. Catalog digital assets and credentials. 
2. Recommend secure storage and legacy access solutions. 
3. Generate transfer instructions for estate planning. 
● Standard: Coinbase, LastPass 
● APIs: Coinbase, LastPass, Google 
● Inputs: Digital asset details, access credentials 
● Granular Outputs: Digital asset registries, legacy transfer instructions (CSV/PDF) `
    },
    {
        id:42,
        workflow:`. Lifetime Gifting & GST Planning Workflow 
● Job Description: Strategize lifetime gifting and manage generation-skipping transfer 
(GST) tax planning. 
● Workflow: 
1. Track annual and lifetime gift amounts. 
2. Analyze gifting impact on GST and estate tax. 
3. Recommend optimized gifting strategies. 
● Standard: WealthPlan, IRS 
● APIs: IRS guidelines, family financial systems 
● Inputs: Gifting records, tax regulations 
● Granular Outputs: Lifetime gifting analysis, GST optimization plans (PDF/XLSX)`
    },
    {
        id:43,
        workflow:`Insurance Trust Workflow 
● Job Description: Monitor and manage Irrevocable Life Insurance Trusts (ILIT). 
● Workflow: 
1. Track insurance policy statuses and premium schedules. 
2. Ensure compliance with trust and tax regulations. 
3. Issue alerts for payment and compliance actions. 
● Standard: WealthCounsel, TrustDocs 
● APIs: Insurance provider APIs, TrustDocs 
● Inputs: Insurance policies, ILIT documentation 
● Granular Outputs: Insurance trust management dashboards, compliance alerts 
(PDF/CSV) `
    },
    {
        id:44,
        workflow:` Charitable Planning Workflow 
● Job Description: Develop tax-efficient charitable giving plans. 
● Workflow: 
1. Analyze charitable goals and tax implications. 
2. Model and compare charitable vehicles (DAFs, foundations). 
3. Generate charitable giving strategies and impact projections. 
● Standard: Fidelity Charitable, Schwab Charitable 
● APIs: Fidelity Charitable, IRS 
● Inputs: Charitable giving objectives, financial data 
● Granular Outputs: Charitable planning reports, impact and tax benefit analyses 
(PDF/HTML)`
    },
    {
        id:45,
        workflow:`Inheritance Scenario & Succession Planning Workflow 
● Job Description: Model inheritance scenarios and succession planning. 
● Workflow: 
1. Simulate multiple inheritance scenarios. 
2. Analyze financial and operational impact. 
3. Provide actionable succession planning recommendations. 
● Standard: WealthPlan, Gusto 
● APIs: Estate planning software, HR management 
● Inputs: Asset distributions, succession targets 
● Granular Outputs: Succession scenario analyses, detailed transition plans (PDF/XLSX)`
    },
    {
        id:46,
        workflow:` Asset Titling Workflow 
● Job Description: Ensure proper titling of assets for optimal estate management. 
● Workflow: 
1. Audit current asset titles against trust documents. 
2. Recommend retitling for optimal legal and tax structures. 
3. Facilitate retitling actions and track completion. 
● Standard: LegalZoom, WealthCounsel 
● APIs: Real estate registries, brokerage APIs 
● Inputs: Asset ownership documentation 
● Granular Outputs: Asset titling audit reports, retitling action trackers (PDF/CSV)`
    },
    {
        id:47,
        workflow:`Spousal Protection Planner Workflow 
● Job Description: Develop financial protection strategies for surviving spouses. 
● Workflow: 
1. Assess current financial protections. 
2. Simulate various survivorship scenarios. 
3. Recommend adjustments for financial continuity. 
● Standard: WealthPlan, TrustDocs 
● APIs: Trust documentation, insurance APIs 
● Inputs: Financial statements, survivor benefit policies 
● Granular Outputs: Spousal protection plans, survivorship scenario reports (PDF)`
    },
    {
        id:48,
        workflow:`Heir Communication Workflow 
● Job Description: Prepare and distribute clear estate planning communications to heirs. 
● Workflow: 
1. Compile personalized estate details. 
2. Distribute securely to heirs. 
3. Monitor heir acknowledgment and understanding. 
● Standard: DocSend, Notion 
● APIs: Gmail, Notion, DocSend 
● Inputs: Estate planning documents, heir profiles 
● Granular Outputs: Personalized heir briefing packets, engagement tracking reports 
(PDF/CSV)`
    },
    {
        id:49,
        workflow:`Fiduciary Oversight Workflow 
● Job Description: Monitor trustee activities for compliance and fiduciary responsibilities. 
● Workflow: 
1. Track trustee actions and compliance. 
2. Identify breaches or risk activities. 
3. Provide fiduciary oversight reports and recommendations. 
● Standard: TrustDocs, WealthCounsel 
● APIs: Trust accounting, compliance tracking 
● Inputs: Trustee activity logs 
● Granular Outputs: Fiduciary compliance reports, oversight dashboards (PDF/CSV)`
    },
    {
        id:50,
        workflow:` Estate Document Centralization & Indexing Workflow 
● Job Description: Efficiently centralize and index critical estate planning documents. 
● Workflow: 
1. Aggregate and index all estate documents. 
2. Verify completeness and compliance of documentation. 
3. Provide secure and accessible storage. 
● Standard: Dropbox, Box 
● APIs: Dropbox, Box, OneDrive 
● Inputs: Estate documents, compliance criteria 
● Granular Outputs: Estate document indexes, completeness and compliance 
dashboards (HTML/CSV) `
    },
    {
        id:51,
        workflow:`Business Plan Analysis Workflow 
Job Description: 
Conduct comprehensive evaluations of startup business plans with a focus on financial 
integrity, market credibility, and investor-readiness clarity. 
Workflow: 
● Extract structured metadata, financial projections, and market analysis from plan 
documents using OCR and NLP tools. 
● Assess clarity and coherence of business logic, including narrative structure and visual 
presentation. 
● Perform sensitivity and forecast quality analysis by evaluating key model assumptions 
and scenario logic. 
● Generate a multi-format output suite for stakeholder review. 
Standards: 
CFA Institute Guidelines, Bain Strategic Frameworks 
APIs: 
Dropbox API, AWS Textract, OpenAI GPT API, Google Sheets API 
Inputs: 
Business plan document (PDF/DOC), historical financials, market data sources 
Granular Outputs: 
● Indexed Document Map (HTML): Interactive navigation across key plan sections (e.g., 
team, product, TAM, financials) 
● Clarity Scorecard (PDF): Color-coded evaluation of investor-readiness by section 
(green/yellow/red) 
● Sensitivity Analysis Sheet (Excel): Base, downside, and upside forecast models with 
toggleable revenue/expense assumptions 
Tags: 
Investment, Planning, Forecast, Clarity, Market, Financials 
Top Advisors Referenced: 
McKinsey & Company, Bain & Company, EY-Parthenon`
    },
    {
        id:52,
        workflow:`Business Plan Analysis Workflow 
Job Description: 
Conduct comprehensive evaluations of startup business plans focusing on clarity, financial 
soundness, and investor relevance. 
Workflow: 
● Extract metadata, financial projections, and market insights from business documents. 
● Assess storytelling clarity and visual communication. 
● Analyze forecast logic and evaluate model assumptions. 
Standards: 
CFA Institute Guidelines, Bain Strategic Frameworks 
APIs: 
Dropbox API, AWS Textract, OpenAI GPT API, Google Sheets API 
Inputs: 
Business plan, financial statements, market research 
Granular Outputs: 
● Indexed Document Map (HTML) 
● Clarity Scorecard (PDF) 
● Sensitivity Analysis Sheet (Excel)`
    },
    {
        id:53,
        workflow:`Pitch Deck Review Workflow 
Job Description: 
Assess the investor-readiness and storytelling effectiveness of startup pitch decks. 
Workflow: 
● Extract content, sequence, and visual structure of slides. 
● Validate narrative cohesion and relevance to investor needs. 
Standards: 
NVCA Pitch Standards, Y Combinator Deck Guidelines 
APIs: 
OpenAI GPT API, Crunchbase API, Google Vision API 
Inputs: 
Pitch deck (PDF/PPT), startup sector tags 
Granular Outputs: 
● Clarity Scorecard (PDF) 
● Opportunity Gap Analysis (HTML)`
    },
    {
        id:54,
        workflow:`Financial Model Validation Workflow 
Job Description: 
Review and test the robustness of startup financial models against assumptions and market 
norms. 
Workflow: 
● Parse and validate key model drivers and forecast scenarios. 
● Benchmark forecasts and evaluate valuation consistency. 
Standards: 
CFA Financial Modeling Standards, PwC Templates 
APIs: 
Excel API, Capshare API 
Inputs: 
Financial model spreadsheet, cap table data 
Granular Outputs: 
● Sensitivity Analysis Sheet (Excel) 
● Valuation Consistency Score (PDF)`
    },
    {
        id:55,
        workflow:`Private Placement Memorandum (PPM) Review Workflow 
Job Description: 
Verify legal completeness and risk transparency of PPM documents. 
Workflow: 
● Extract governance and risk disclosures. 
● Compare structure against regulatory templates. 
Standards: 
SEC Reg D, FINRA, CFA Offering Disclosure Guidelines 
APIs: 
AWS Textract API, OpenAI GPT API, LegalZoom API 
Inputs: 
PPM document, investor disclosure framework 
Granular Outputs: 
● Disclosure Checklist (CSV) 
● Risk Flag Tracker (PDF) `
    },
    {
        id:56,
        workflow:` Subscription Agreement Compliance Workflow 
Job Description: 
Ensure completeness and regulatory compliance of investor subscription agreements. 
Workflow: 
● Extract obligations and signatures. 
● Perform KYC and AML verification. 
Standards: 
ABA Subscription Models, NVCA Templates 
APIs: 
DocuSign API, Trulioo API, OpenAI NLP API 
Inputs: 
Subscription agreement, investor ID data 
Granular Outputs: 
● Clause Matrix (Excel) 
● Compliance Record (PDF) `
    },
    {
        id:57,
        workflow:`Form S-1 SEC Filing Workflow 
Job Description: 
Validate IPO disclosures against SEC public offering requirements. 
Workflow: 
● Parse Form S-1 structure and disclosures. 
● Flag missing or weak areas per SEC guidelines. 
Standards: 
SEC Securities Act of 1933, PCAOB Guidelines 
APIs: 
EDGAR SEC API, OpenAI NLP API 
Inputs: 
Form S-1, company offering narrative 
Granular Outputs: 
● Filing Summary Report (HTML) 
● Disclosure Gaps Table (CSV)`
    },
    {
        id:58,
        workflow:`10-K Annual Report Review Workflow 
Job Description: 
Analyze annual filings and benchmark financial performance. 
Workflow: 
● Extract full-year financials and segment data. 
● Compare KPIs to industry standards. 
Standards: 
GAAP, PCAOB Auditing Standards, SEC 10-K 
APIs: 
SEC EDGAR API, Yahoo Finance API 
Inputs: 
10-K filing, industry comparison data 
Granular Outputs: 
● Annual Tracker (PDF) 
● Benchmark Report (CSV)`
    },
    {
        id:59,
        workflow:`10-Q Quarterly Report Workflow 
Job Description: 
Compare quarterly actuals to forecast and flag variances. 
Workflow: 
● Extract current quarter metrics. 
● Highlight deviations from budget or projections. 
Standards: 
SEC 10-Q Guidelines, IFRS/GAAP 
APIs: 
SEC EDGAR API, Bloomberg Terminal API 
Inputs: 
10-Q filing, quarterly forecast sheet 
Granular Outputs: 
● Quarterly Delta Report (PDF) 
● Variance Dashboard (XLSX)`
    },
    {
        id:60,
        workflow:`8-K Event Filing Workflow 
Job Description: 
Track and interpret material events reported via Form 8-K. 
Workflow: 
● Identify disclosures by event type. 
● Assess impact on financial performance. 
Standards: 
SEC 8-K Filing Rules 
APIs: 
EDGAR API, Morningstar API 
Inputs: 
8-K filings, financial model data 
Granular Outputs: 
● Material Event Tracker (PDF) 
● Impact Map (CSV)`
    },
    {
        id:61,
        workflow:`SEC Comment Letter Response Workflow 
Job Description: 
Analyze and assess responses to SEC comment letters. 
Workflow: 
● Parse SEC letters and company replies. 
● Identify vague or risky language. 
Standards: 
SEC Guidance Letters, PCAOB 
APIs: 
EDGAR API, AlphaSense API 
Inputs: 
SEC letters and response documents 
Granular Outputs: 
● Comment Summary Log (PDF) 
● Language Risk Report (CSV)`
    },
    {
        id:62,
        workflow:`Form D Compliance Workflow 
Job Description: 
Validate Reg D filings for eligibility and disclosure alignment. 
Workflow: 
● Check issuer status and investor accreditation. 
● Reconcile disclosures with filed data. 
Standards: 
SEC Regulation D, FINRA Rules 
APIs: 
FinCEN API, SEC API, IRS API 
Inputs: 
Form D, investor qualification data 
Granular Outputs: 
● Filing Status Tracker (PDF) 
● Compliance Summary Table (CSV)`
    },
    {
        id:63,
        workflow:`Confidential Information Memorandum (CIM) Workflow 
Job Description: 
Extract and organize detailed business insights for investor diligence. 
Workflow: 
● Pull key financial, team, and strategy content. 
● Format materials for investor data rooms and memos. 
Standards: 
CFA DDQ Guidelines, Bain CIM Structuring 
APIs: 
Dropbox API, Google Drive API, AWS Textract, Notion API 
Inputs: 
CIM document, financial history, team bios 
Granular Outputs: 
● Indexed Document Map (HTML) 
● Memo Draft (DOCX) 
● DD Folder Summary (PDF)`
    },
    {
        id:64,
        workflow:`Due Diligence Questionnaire (DDQ) Compliance Workflow 
Job Description: 
Streamline verification and compliance of DDQ responses. 
Workflow: 
● Tag and score DDQ fields. 
● Run AML/KYC and check against compliance policy. 
Standards: 
ILPA DDQ, FATF, CFA Due Diligence Protocols 
APIs: 
KYC Portal API, Trulioo API, DocSend API 
Inputs: 
DDQ, compliance checklist, KYC inputs 
Granular Outputs: 
● KYC Compliance Record (PDF) 
● DDQ Risk Summary (CSV)`
    },
    {
        id:65,
        workflow:`Data Room Integrity Workflow 
Job Description: 
Validate and structure deal documents for virtual data rooms (VDR). 
Workflow: 
● Identify and tag documents (contracts, licenses, etc.). 
● Assess completeness and prep folders for VDR export. 
Standards: 
ISO 27001, SOC 2, GDPR 
APIs: 
Box API, Dropbox API, Google Drive API 
Inputs: 
Deal documents, folder structure 
Granular Outputs: 
● Data Room Index (HTML) 
● Missing Items Report (CSV)`
    },
    {
        id:66,
        workflow:`Limited Partnership Agreement (LPA) Analysis Workflow 
Job Description: 
Deconstruct fund agreements to map rights and economic structures. 
Workflow: 
● Parse waterfall terms, voting rights, GP/LP obligations. 
● Extract UBO and related party data. 
Standards: 
ILPA LPA Principles, ABA Guidelines 
APIs: 
LegalZoom API, OpenAI NLP API, TrustDocs API 
Inputs: 
LPA document, entity ownership data 
Granular Outputs: 
● Clause Matrix (Excel) 
● UBO Disclosure (CSV)`
    },
    {
        id:67,
        workflow:`Operating Agreement Review Workflow 
Job Description: 
Analyze LLC governance structures and CTA compliance. 
Workflow: 
● Parse member rights, transfer clauses, and voting structure. 
● Prep filings for FinCEN compliance. 
Standards: 
ABA LLC Agreements, CTA Rulebook 
APIs: 
DocuSign API, FinCEN BOI Registry API 
Inputs: 
LLC operating agreement, ownership ledger 
Granular Outputs: 
● Entity Governance Matrix (PDF) 
● Ownership Ledger (CSV)`
    },
    {
        id:68,
        workflow:`Shareholders' Agreement Evaluation Workflow 
Job Description: 
Assess alignment of equity agreements with compliance and investor rights. 
Workflow: 
● Parse transfer restrictions, ROFRs, voting rights. 
● Map terms to internal policies. 
Standards: 
NVCA Shareholder Templates, ABA Equity Standards 
APIs: 
Ironclad API, LawGeex API 
Inputs: 
Shareholders’ agreement, internal compliance playbook 
Granular Outputs: 
● Voting Rights Report (PDF) 
● Clause Summary Table (CSV)`
    },
    {
        id:69,
        workflow:` Investment Management Agreement (IMA) Workflow 
Job Description: 
Review IMAs for benchmark fit, performance terms, and IPS alignment. 
Workflow: 
● Parse fee schedules, fiduciary responsibilities, IPS structure. 
● Assess compliance with advisor policies. 
Standards: 
CFA IMA Framework, SEC RIA Compliance 
APIs: 
Google Docs API, Notion API 
Inputs: 
IMA document, IPS policy 
Granular Outputs: 
● Fee Structure Summary (PDF) 
● Compliance Risk Log (CSV) `
    },
    {
        id:70,
        workflow:`Term Sheet / LOI Deal Workflow 
Job Description: 
Extract and benchmark term sheet details for early-stage deals. 
Workflow: 
● Pull deal terms: valuation, ownership, liquidation, etc. 
● Benchmark terms and legal risk vs market norms. 
Standards: 
NVCA Term Sheets, ABA M&A Terms 
APIs: 
OpenAI NLP API, Dropbox API, Pitchbook API 
Inputs: 
Term sheet / LOI, historical benchmark database 
Granular Outputs: 
● Term Sheet Extract (CSV) 
● Benchmark Table (XLSX) 
● Legal Risk Summary (PDF)`
    },
    {
        id:71,
        workflow:` Purchase Agreement Risk Workflow (SPA/APA) 
Job Description: 
Review representations and warranties in M&A contracts. 
Workflow: 
● Extract indemnity, earn-out, and escrow clauses. 
● Score legal risk severity. 
Standards: 
ABA M&A Purchase Agreement Guidelines 
APIs: 
DocuSign API, AWS Textract, LegalZoom API 
Inputs: 
SPA/APA documents 
Granular Outputs: 
● Contract Clause Matrix (Excel) 
● Risk Clause Tracker (PDF) `
    },
    {
        id:72,
        workflow:`Debt Financing Analysis Workflow 
Job Description: 
Model debt terms and simulate stress scenarios for financing deals. 
Workflow: 
● Extract covenants, interest rates, security provisions. 
● Run liquidity and debt coverage simulations. 
Standards: 
LSTA Guidelines, ABA Debt Terms 
APIs: 
Bloomberg API, OpenAI API, Microsoft Excel API 
Inputs: 
Debt agreements, financial projections 
Granular Outputs: 
● Debt Term Summary (PDF) 
● Stress Test Matrix (CSV)`
    },
    {
        id:73,
        workflow:`K-1 Tax Workflow 
Job Description: 
Automate extraction and tax prep for partnership Schedule K-1s. 
Workflow: 
● Extract income/loss allocations. 
● Prepare audit-ready partner summaries. 
Standards: 
IRS Schedule K-1, AICPA Tax Standards 
APIs: 
IRS e-Services API, Dropbox API 
Inputs: 
K-1 forms, partnership agreements 
Granular Outputs: 
● Partner Allocation Ledger (CSV) 
● Filing Summary Packet (PDF)`
    },
    {
        id:74,
        workflow:`Form ADV Filing Workflow 
Job Description: 
Ensure consistency and completeness of RIA registration documents. 
Workflow: 
● Cross-reference advisory services and fees. 
● Match disclosures to SEC Form ADV structure. 
Standards: 
SEC RIA Regulations 
APIs: 
SEC IARD API, Microsoft 365 API 
Inputs: 
ADV Part I and II, advisory agreements 
Granular Outputs: 
● ADV Filing Compliance Log (PDF) 
● Advisory Service Matrix (CSV)`
    },
    {
        id:75,
        workflow:`AML / KYC Compliance Workflow 
Job Description: 
Run identity and financial crime checks on investor data. 
Workflow: 
● Verify identity and source-of-funds. 
● Flag risky patterns or sanctions matches. 
Standards: 
FATF, FinCEN AML Rules, SEC KYC 
APIs: 
Trulioo API, LexisNexis Bridger, Chainalysis API 
Inputs: 
Investor ID and financial source documentation 
Granular Outputs: 
● KYC Record (PDF) 
● AML Flag Log (CSV)`
    },
    {
        id:76,
        workflow:`FATCA/CRS Cross-Border Workflow 
Job Description: 
Verify global tax compliance for international investors. 
Workflow: 
● Check FATCA and CRS registration fields. 
● Identify cross-border holdings and risk exposure. 
Standards: 
IRS FATCA, OECD CRS, FinCEN Guidance 
APIs: 
FATCA Registry API, CRS API, Addepar API 
Inputs: 
FATCA/CRS forms, investor asset data 
Granular Outputs: 
● FATCA/CRS Disclosure Packet (PDF) 
● Cross-Border Risk Assessment (XLSX)`
    },
    {
        id:77,
        workflow:` Real Estate Agreement Workflow 
Job Description: 
Validate property purchase/sale documents and forecast tax impacts. 
Workflow: 
● Extract zoning, ownership, legal terms. 
● Analyze for estate planning and tax modeling. 
Standards: 
ABA Real Estate Standards, RICS Guidelines 
APIs: 
Zillow API, CoStar API, LegalZoom API 
Inputs: 
Real estate agreements, deed records 
Granular Outputs: 
● Real Estate Compliance Report (PDF) 
● Term Sheet Summary (CSV)`
    },
    {
        id:78,
        workflow:`Lease Agreement Risk Workflow 
Job Description: 
Track financial exposure and risk across lease contracts. 
Workflow: 
● Extract rent obligations, termination clauses, and breach flags. 
● Monitor renewal timelines. 
Standards: 
ABA Lease Templates, ISO Property Standards 
APIs: 
Box API, Dropbox API 
Inputs: 
Lease agreements, portfolio schedule 
Granular Outputs: 
● Lease Risk Summary (PDF) 
● Obligation Tracker (CSV)`
    },
    {
        id:79,
        workflow:` Insurance Policy Risk Workflow 
Job Description: 
Analyze risk coverage, policy lapses, and premium gaps. 
Workflow: 
● Extract terms, exclusions, expiration windows. 
● Detect coverage risks across asset classes. 
Standards: 
NAIC, ISO Risk Coverage Guidelines 
APIs: 
Insurance Carrier API, Microsoft Defender API 
Inputs: 
Insurance contracts, asset inventory 
Granular Outputs: 
● Coverage Summary Report (PDF) 
● Renewal Checklist (CSV)`
    },
    {
        id:80,
        workflow:`Patent Analysis Workflow 
Job Description: 
Validate patent coverage and assess commercialization strength. 
Workflow: 
● Check filing status and expiration. 
● Score IP defensibility and market value. 
Standards: 
USPTO Filing Rules, WIPO Patent Validation 
APIs: 
USPTO API, WIPO API, Clarivate API 
Inputs: 
Patent certificates, filing documents 
Granular Outputs: 
● Patent Ledger (CSV) 
● IP Strength Summary (PDF)`
    },
    {
        id:81,
        workflow:`Trademark Validation Workflow 
Job Description: 
Assess legal validity and brand protection status of trademarks. 
Workflow: 
● Confirm active registration and category scope. 
● Check for conflicts and renewal dates. 
Standards: 
WIPO, USPTO, ABA Trademark Standards 
APIs: 
USPTO API, Clarivate API 
Inputs: 
Trademark registration docs 
Granular Outputs: 
● Trademark Ownership Log (CSV) 
● Conflict Check Report (PDF)`
    },
    {
        id:82,
        workflow:`Licensing Agreement Review Workflow 
Job Description: 
Evaluate revenue share terms and enforcement clauses in IP licensing deals. 
Workflow: 
● Parse usage terms, termination, renewal. 
● Identify risk due to missing protection mechanisms. 
Standards: 
ABA IP Licensing, WIPO Contract Templates 
APIs: 
LawGeex API, Dropbox API, OpenAI NLP API 
Inputs: 
Licensing agreements, royalty models 
Granular Outputs: 
● Licensing Matrix (Excel) 
● Risk Clause Report (PDF)`
    }
]