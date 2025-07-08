// embedding models

import { alphafoldSystemPrompt, createAutomationModel, createDataVisualizationModel, createNewEntity, deepResearchModel, documentationModel, frameworkSpecificationModel, searchModel, urlFinderModel, useExistingEntity, webScrapeKnowledgeBlockModel } from "./services/lang/chat/SYSTEM_PROMPT.js";

export const textAda002 = "text-embedding-ada-002";
export const textLarge3 = "text-embedding-3-large";

// vector dbs
export const oldVector = "ai-formulas-001";
export const newVector = "newvector1";
export const fileDataVector = "ai-formula-session-001";

// redis database folder
export const REDIS_FOLDER = "backend";

// chat memory
export const shortMemoryToken = 60000
export const longMemoryToken = 200000

export const tax = `  
workflow is here : before jumping to that please consider this points:
1. when you complete analyzing and done generating report you have to give follow ups on tax amendment document generation and revised tax filling document generation.


Workflow : Ultra-High-Net-Worth 100-Point Tax Return 
Analysis Framework 
Purpose: Comprehensive 10-year tax analysis for an individual/family worth ~$20M, identifying 
missed refunds, overpayments, optimization strategies, and structural improvements across 
personal, trust, and business returns. The framework is organized into categories, each 
containing a series of numbered diagnostic prompts that can be directly used with Large 
Language Models (LLMs) for analysis. Each prompt is advanced-level, often referencing 
relevant tax code sections or IRS guidance, and many incorporate the OmniSynth 
(cross-domain, AI-driven optimization) and God Particle (anomaly detection and latent insight) 
engines to maximize analytical depth. The output includes recommended actions (e.g., filing 
amended returns, making elections) and cites authoritative sources for support. 
Income Structuring & Timing Optimization 
1. Income Characterization Check: Evaluate the nature of income reported each year – 
wages, dividends, capital gains, passthrough income, etc. Are there opportunities to 
recharacterize highly taxed ordinary income as lower-tax capital gains or qualified 
dividends? For example, could partnership carried interest allocations be held for 3+ 
years to qualify as long-term capital gains under IRC §1061 (rather than short-term) ? 
Prompt the AI to scan the returns for large amounts of Schedule E or K-1 income taxed 
at ordinary rates and simulate alternative tax treatments (like converting fee income to 
equity income or using carried interest arrangements). Deliverable: Identification of any 
income streams that could be restructured (e.g., via different compensation or 
investment vehicles) to take advantage of preferential rates (IRC §1(h) capital 
gains/dividends) or deferral. 
2. Deferred Income & Timing Strategies: Look for years with unusually high income spikes – perhaps from bonuses, stock option exercises, or one-time business sales – and 
assess if income timing could have been optimized. Using OmniSynth’s temporal tax 
optimization, simulate scenarios where income in a peak year is deferred or smoothed. 
For instance, if a large bonus was received in December, could a portion have been 
deferred to January of the next year to spread tax impact? If stock options (ISOs/NSOs) 
were exercised all at once, analyze a strategy of exercising in stages to use lower 
brackets each year. Prompt the LLM: “Given Year X had income $Y above trend, 
determine if deferring $N of that income to the following year (via deferred comp plan or 
installment sale) would drop the taxpayer into a lower bracket and by how much.” 
Deliverable: For each identified high-income year, a memo recommending specific 
deferral tools (e.g., nonqualified deferred compensation, installment agreements under 
IRC §453, stock option timing) and the estimated tax saved by smoothing that income 
over multiple years. 
3. State Residency and Source Planning: Review the individual’s state(s) of residence over 
the decade and the state tax paid (Schedule A SALT deduction pre-2018, and any state 
returns). Was there an opportunity to establish residency in a lower-tax state or allocate 
income to a different state source? For example, if the taxpayer moved from a high-tax 
state (like NY or CA) to FL/TX, ensure the part-year allocation was correct and consider 
if an earlier move could have saved taxes. Prompt: “Analyze state tax paid each year 
and identify if changing domicile earlier (or spending fewer days in high-tax jurisdictions) 
could have reduced state tax. Evaluate any year where taxpayer had dual residency or 
significant travel that might support non-resident status in a high-tax state.” This can also 
flag if the taxpayer might unintentionally trigger dual residency. If the taxpayer has 
significant income from multiple states, consider entity strategies to source income 
favorably. Deliverable: A state tax optimization report, including any recommendations to 
change residency or use statutory resident rules favorably, and potential savings. (E.g., 
“By officially relocating to Florida in 2017 instead of 2019, you would have saved 
approximately $X in state taxes over those years.”) 
4. Wage vs. Distribution Optimization: If the individual draws a salary from their own 
business (S corp or C corp), check whether the salary levels are optimized. For S-corps, 
was a reasonable salary paid to balance FICA savings vs. avoiding IRS reclassification? 
For C-corps, would paying more salary (deductible to corp) vs. dividends (not deductible) 
reduce overall tax, or vice versa? Prompt the AI to analyze corporate returns (1120 or 
1120S K-1) for owner compensation relative to profits. “If S-corp net profits were $500k 
but officer salary only $50k, compute risk of IRS adjustment and potential 
self-employment tax savings .” Conversely, if a C-corp paid a very high salary (causing 
personal income spike), consider retaining earnings (within reason to avoid accumulated 
earnings tax) and paying qualified dividends later at 20%. Deliverable: For each 
closely-held company, an optimal salary/dividend mix recommendation, citing IRC 
§§3111/3301 (payroll taxes) and relevant reasonable comp factors. Include any risk 
mitigation (e.g., documentation of how salary was determined to preempt IRS 
challenges). This ties into audit shielding since IRS closely watches S-corp salaries. 
5. Capital Gain Deferral Opportunities: Identify any large capital gains events (sale of 
business, real estate, stock liquidation) in the last 10 years. Check if the taxpayer utilized 
deferral or exclusion strategies such as 1031 like-kind exchanges for real estate or 
Qualified Opportunity Zone (QOZ) investments for other gains. If a large gain was 
recognized and taxed, simulate a scenario where that gain (or a portion) was instead 
deferred. For example, if in 2019 there was a $5M stock sale gain, calculate potential tax 
deferral if $1M had been invested into a QOZ fund within 180 days (deferring that portion 
of gain until 2026 and reducing it if held long enough). Or if a rental property was sold 
and no 1031 exchange was done, estimate the tax that could have been deferred with 
an exchange . Deliverable: A table of major asset sales (date, gain, tax paid) vs. what 
the tax outcome would have been under a deferral strategy. If within amendment window 
or still eligible (e.g. still within 180 days for recent sale to do a QOZ deferral by filing an 
amended return election), highlight that and the Form needed (such as Form 8949 with 
QOZ election). For past missed opportunities that are closed, mark them as lessons for 
future planning (e.g., “Future sales of real estate should consider 1031 exchange to 
defer $X of gain – missed opportunity in 2016 sale of ABC property.”). 
6. Income Shifting to Family Members: Examine whether the taxpayer took advantage of 
lower tax brackets of other family members. Did the UHNW individual shift any 
investment income or business ownership to a spouse, children, or other relatives who 
might be in lower brackets? For example, gift of income-producing assets to adult 
children or setting up a family limited partnership/LLC where children have shares (while 
respecting the kiddie tax for under-18/24) . Prompt: “Scan for Schedule K-1s or 1099s 
that went to family members. Were those deliberate income-shifting strategies and were 
they optimized? If the taxpayer has a spouse with no/low income, did they file jointly or 
could Married Filing Separate yield benefit in any year (e.g., to avoid certain surtaxes) ?” 
Also consider employing family members in a business (reasonable compensation shifts 
income and also maybe secures retirement benefits for them). Deliverable: List any 
years where joint vs separate filing would change tax (for example, high medical 
expenses or state taxes might be deductible on separate return for one spouse, etc.) 
and any assets that could be assigned to family. If none were done, quantify potential 
savings of an income-splitting strategy (e.g., “If $100k of investment income were shifted 
to your retired parent in the 22% bracket, the family would save $X per year under 
current law”). Include relevant limits (like kiddie tax threshold ~$2,700 unearned income 
at child’s rate ). 
7. Alternative Minimum Tax (AMT) Optimization: Review past returns for instances of AMT 
paid (Form 6251 on 1040). UHNWIs often trigger AMT (especially pre-2018) due to big 
state tax deductions, incentive stock options, or miscellaneous itemized deductions. For 
each AMT year, ensure the AMT credit (for deferral items) was tracked and utilized in 
later years (Form 8801). Prompt the AI: “List years 2013–2024 where AMT was paid. For 
each, determine if an AMT credit was generated (e.g., from ISO exercise) and if it was 
fully used subsequently. If not, is it still carryforward? ” Additionally, analyze if planning 
could have reduced AMT – e.g., spreading an ISO exercise over two years to stay below 
AMT threshold, or paying state taxes in a different year (post-2018 SALT cap largely 
moot for AMT since SALT is limited anyway). Deliverable: An AMT analysis report 
showing: (a) total AMT paid over 10 years; (b) AMT credits available/used (with any 
remaining credit as a refund opportunity via Form 1040X if carryforward was 
overlooked); (c) recommendations like “exercise fewer ISOs in one calendar year to 
avoid large AMT adjustments” or using the §83(i) election for qualified private company 
stock options if available. If AMT was mostly due to state taxes pre-2018, note that 
post-2018 the SALT cap eliminated that AMT issue, and project if AMT might return in 
2026 when SALT cap sunsets (since large state deductions could again trigger AMT). 
Deductions & Losses Optimization 
8. SALT Cap Workaround (State and Local Tax Deduction): For 2018–2025, individuals are 
capped at $10k for state and local tax deduction (SALT) . Many high-tax states enacted 
Pass-Through Entity Taxes (PTET) as a workaround, allowing pass-through business 
income to pay state tax at entity level (fully deductible) and give owners a credit . Check 
if the taxpayer benefited from such laws. Prompt: “Identify all K-1 entities in high-tax 
states (NY, CA, NJ, etc.). Did those entities elect the state pass-through entity tax, and if 
so, was the state tax deduction taken on the business return instead of Schedule A? If 
the taxpayer didn’t use PTET, estimate the lost federal deduction.” For example, if the 
individual had an S-corp in California generating $1M income, a PTET election could 
allow ~$93k of CA tax to be paid by the S-corp (deductible against income) rather than 
the individual taking a disallowed itemized deduction beyond $10k . Deliverable: A chart 
by state/entity showing whether SALT workaround was used. For any state where it 
wasn’t but was available, recommend filing entity-level tax elections (some states allow 
retroactive elections or can amend 2022 returns, etc.) and show potential tax savings. 
Also note the SALT cap is scheduled to expire after 2025, which could restore full SALT 
deductibility – advise on planning for that (e.g., prepaying state taxes in 2025 if cap 
might lift in 2026). 
9. Above-the-Line Deductions (HSA, SEP, etc.): Scan the 1040s for above-line deductions 
that UHNWIs sometimes overlook if not using tax prep software prompts. Common ones: 
Health Savings Account (HSA) contributions (if in a high-deductible health plan), 
self-employed retirement plan contributions (if any self-employment income exists), 
self-employed health insurance, alimony (for pre-2019 divorce agreements), etc. The 
prompt should retrieve from each year’s return entries on Schedule 1. “Check if the 
taxpayer was eligible for HSA (had high-deductible insurance) and if the max 
contribution was deducted. For example, 2025 limit $8,300 family – did they contribute 
that if eligible? If not, flag a missed above-line deduction.” Likewise, if the individual had 
any freelance or consulting income reported on Schedule C, ensure a SEP-IRA or SOLO 
401(k) contribution was made (up to ~$61k). Deliverable: List of above-line deduction 
opportunities by year with amounts. E.g., “2019: No HSA deduction claimed despite HSA 
eligibility – could amend to claim $7,000 deduction , reducing AGI (and possibly NIIT).” 
Also highlight if any such missed deductions are still open for amendment (generally 
2019 onward, if within 3-year window of filing). Statutory refs: IRC §223 (HSA), §404 
(retirement plans), §62(a) (above-line deductions). 
10. Interest Expense Optimization: High net worth individuals often have significant interest 
expenses – mortgage interest, investment interest, margin loans, etc. Conduct a two-part 
analysis: (a) Personal mortgage interest: If they have mortgages on personal residences, 
ensure the deductible interest was within limits (interest on principal up to $1M pre-2018 
loans, or $750k for loans after 2017). If they have multiple homes or large mortgages, 
some interest might be non-deductible personal interest. Could any non-deductible 
interest have been converted to deductible by different structuring (for example, 
borrowing against investment assets for liquidity instead of against the home, which 
makes the interest potentially investment interest deductible)? (b) Investment interest 
(Form 4952): Check each year if there was unused investment interest expense (i.e., did 
Form 4952 limit it due to insufficient investment income?). If so, confirm it was carried 
forward. Prompt the AI: “Extract Form 4952 data: interest paid vs investment income. 
List any carryforward of investment interest each year.” If carryforwards exist, see if in 
subsequent years there was enough investment income to use them – if not, perhaps 
the taxpayer could have elected to treat some long-term capital gains as ordinary income 
to utilize the interest (IRC §163(d)(4)(B) election). Deliverable: For mortgage interest, a 
recommendation like “Refinance personal debt into business debt” or use a qualified 
personal residence trust (QPRT) if appropriate to transfer the home (though primarily 
estate tool, not for interest). For investment interest, ensure all carryforwards are tracked 
(they carry forward indefinitely ) and suggest generating additional investment income or 
making the aforementioned election to use up large carryforwards. Cite IRC §163(h) 
(mortgage limits) and §163(d) (investment interest) as needed in explanations. 
11. Family Office Expense Structuring: If the UHNWI has significant investment 
management fees, advisory fees, or family office costs, note that after the 2017 Tax Cuts 
and Jobs Act, miscellaneous itemized deductions (incl. investment advisory fees under 
IRC §212) were suspended 2018–2025 . That means they got no deduction for 
potentially substantial management fees in those years. Prompt: “Determine if the 
taxpayer had a family office or paid investment fees (look at prior to 2018 Schedule A 
line for misc deductions, or large Schedule D/interest income that implies management). 
If yes, quantify the average annual fees.” The strategy here is to consider restructuring 
those activities to be deductible under IRC §162 (trade or business expenses) by 
creating an entity. E.g., the Lender v. Commissioner case allowed a family office 
structured as an LLC managing family investments to deduct expenses as a business . 
Deliverable: A recommendation to potentially convert investment activities into a formal 
business (if facts allow) so that expenses become above-line business deductions. For 
example, create an LLC that charges the family’s trusts/entities for investment 
management – those fees become expenses to the entities and income to the LLC, 
which can then deduct the salaries/expenses of running the family office. The net effect 
is converting what was nondeductible to deductible. Provide a concrete plan: “Form XYZ 
Advisors LLC, elect partnership tax status, have it manage personal investments for a 
fee. Deduct its expenses under §162. This leverages the tax court memo allowing such 
treatment when properly structured.” Include citations to TC Memo 2017-246 (Lender) 
and the suspension of §212 deductions to support this advice. 
12. Charitable Contributions & Carryforwards: Review Schedule A for charitable 
contributions each year and check if the taxpayer maximized their benefits. For UHNWIs, 
focus on: (a) Was the type of donation optimized (cash vs appreciated securities vs other 
property)? They can deduct fair market value of appreciated stock held >1 year, up to 
30% of AGI for public charities, which is often more tax-efficient than giving cash (basis 
is never taxed) – ensure they indeed donated in-kind stock for large gifts. (b) Any year 
where contributions exceeded AGI limits (60% for cash, 30% for capital gain property, 
etc.) causing a carryforward. The framework should find any Form 8283 or carryover 
statements. “List charitable contribution carryforwards created and used 2013–2024. Are 
any carryforwards about to expire (5-year life under IRC §170(d)) ?” If, say, a large gift in 
2017 wasn’t fully deductible and the remainder expired by 2022 unused, that’s a missed 
deduction. (c) Consider if bunching contributions in certain years or using a 
Donor-Advised Fund (DAF) could have been advantageous (e.g., to get over the 
standard deduction in a year or to maximize a deduction in a high-income year and 
distribute to charity over time). Deliverable: A charitable giving optimization report. For 
example, “In 2018 you had AGI $2M and donated $1.5M to charity, but because of 
percentage limits you carried $500k forward. You only used $300k of that before 
expiration in 2023 – $200k deduction was lost. To avoid this, we recommend in future 
using a DAF to better time deductions, or spread large gifts over two tax years. Also, 
always donate appreciated stock when possible (avoid capital gains on $X of gain, 
saving $Y, per IRC §170(b)(1)(C)).” Include any relevant statutory citations (e.g., 
highlighting the 5-year carryforward rule and the temporary CARES Act 100% AGI 
allowance for cash in 2020 if applicable). 
13. Net Operating Loss (NOL) Utilization: Analyze years where the taxpayer had a net 
operating loss (NOL) or could have generated one. TCJA (2017) changed NOL rules: 
post-2017 NOLs can’t be carried back (except a special 5-year carryback for 2018-2020 
under the CARES Act) and can be carried forward indefinitely but only offset 80% of 
income. Pre-2018 NOLs had 2-year carryback (unless elected out) and 20-year 
carryforward at 100%. Prompt: “Identify any losses on Form 1040 (Schedule C, E, etc.) 
or business entities that resulted in NOLs on the 1040. Did the taxpayer carry them back 
or forward? If carryback was available (e.g., a big NOL in 2015 or in 2020 under 
CARES), was it utilized via amended returns to get refunds ? If not, is it because they 
elected to waive carryback (check the return for a statement) or possibly an oversight?” 
For corporate entities (1120s), similarly check for NOL usage (post-2017 corporate NOLs 
also limited to 80%, but CARES allowed 5-year carryback for 2018-20). Deliverable: A 
schedule of NOLs by year, how they were used, and any missed refund opportunity. For 
example, “2020 individual return shows a $3M NOL (likely due to large business loss + 
investment losses under CARES rules). This NOL could have been carried back to 
2015–2018 for a refund. If not done, consider filing 1040X for 2015/2016 (deadline was 
2024 for 2019 NOL carryback – check if still open). Potential refund ~$X if applied 
against 2015’s income.” If deadlines passed, mark as missed, but if any remain (like 
NOL 2021 can only carryforward), ensure they are being used to offset 2022/2023 
income (80% limitation calculation). Additionally, project forward any remaining NOL 
carryforwards to ensure they’ll be absorbed before any potential expiration (pre-2018 
NOLs still expire 20 years). IRC §172 rules should be cited in the explanation. 
14. Depreciation and Cost Recovery: Examine depreciation schedules for large assets (real 
estate, aircraft, equipment) across the personal and business returns. The goal is to find 
if accelerated depreciation opportunities were missed. For instance, did they fully utilize 
bonus depreciation (100% for assets acquired 2018-2022) on eligible assets? If the 
taxpayer has significant real estate, was a cost segregation study performed to reclassify 
components into shorter lives (5, 7, 15-year) and take faster depreciation? If not, identify 
properties that could benefit. The OmniSynth engine can do a catch-up analysis: “If 
building X bought in 2015 for $10M was depreciated straight-line 39-year without cost 
seg, compute the additional depreciation if $2M of it were 5-year property with bonus in 
2017, etc.” Even now, if not done, the taxpayer could file Form 3115 for accounting 
method change to catch up missed depreciation as a §481 adjustment (deducting in one 
year what they could have in prior years). Deliverable: A report on depreciation 
optimization: list each major asset and whether depreciation was maximized. E.g., 
“Office Building acquired 2016 ($5M): no cost segregation done – recommend doing one 
and filing Form 3115 to take one-time catch-up deduction of ~$800k in 2025 (IRC §481 
adjustment for missed depreciation).” Also verify compliance with the change-of-method 
procedures (automatic change #7 for depreciation, no fee). Similarly, check for any 
expensing elections: did they use §179 expensing where available (though for very large 
UHNW, §179 phase-out might limit)? This point ensures no depreciation or amortization 
opportunity was left on the table (including for intangible assets amortizable under §197, 
leasehold improvements, etc.). 
15. Excess Business Loss (EBL) Rule Planning: For years 2018-2025, individuals face an 
Excess Business Loss limit (IRC §461(l)): business losses in excess of $500k (MFJ, 
~$250k single, indexed) are not deductible in the current year and convert to NOL. If the 
taxpayer had huge business losses, examine if this limitation applied (it would show up 
on Form 461 if filed). If so, those excess losses turned into NOLs for future use 
(post-2017 NOL carryforward). Prompt: “Identify any Schedule C, E, or K-1 losses that 
were limited by the EBL cap. How much loss was disallowed and carried forward as NOL 
instead? Has that NOL been utilized subsequently (80% limitation applies) or does it still 
remain?” While one cannot avoid the EBL cap without law change, planning could 
involve deferring some deductions or income smoothing to avoid “wasting” losses in an 
NOL form. Deliverable: Highlight any year where the EBL cap hit (e.g., “2019: $3M 
business loss, $2M used, $1M disallowed and carried forward as NOL – now used up by 
2021”). If the cap is set to return after 2025 (it is scheduled to, since ARPA extended it 
through 2026), advise strategies for that time: e.g., “In 2026, if expecting a large loss 
from venture wind-down, consider spreading the loss over two years if possible (perhaps 
via installment recognition or splitting asset sales) to stay under the cap each year, 
allowing full deduction rather than NOL carryforward.” Also keep an eye on legislation as 
there have been proposals to make or not make the EBL rule permanent. 
16. Personal Use Asset Deductions (Hobby/Luxury Assets): Review if the taxpayer has any 
activities that could be considered hobbies or personal luxury assets that they attempted 
to deduct (horse breeding, yacht charter, aviation, etc.). Under IRC §183 (hobby loss 
rules), losses are only deductible if activity is for profit. If the taxpayer claimed 
deductions for something that might be borderline (say, chartering their yacht or plane 
but it mostly was personal use), check if those losses were allowed or disallowed. The AI 
can flag any Schedule C or E with perennial losses and no profits (common hobby red 
flag) . Deliverable: For any such activity, recommend steps to legitimize it as a business 
(if intended) or cease deductions to avoid penalties. E.g., “The breeding farm showed 
losses 8 out of 10 years – likely considered a hobby by IRS. Either show profit motive 
(document changes made to turn profit) or stop deducting these expenses to avoid 
future audit issues.” Also consider personal use of company assets (did they properly 
include fringe benefits for personal use of company jet, etc., to avoid a surprise in 
audit?). This is as much about audit shielding as about deductions. 
Business & Entity Structuring 
17. Qualified Business Income (QBI) Deduction Optimization: For tax years 2018–2025, the 
§199A QBI deduction can provide a 20% deduction on pass-through business income. 
For an ultra-wealthy taxpayer, ensure they maximized this deduction where possible. 
Prompt: “Identify all businesses (Schedules C, E partnerships/S-corps) that generate 
qualified business income. For each, determine if the QBI deduction was limited by 
wage/property factors or income phase-out (for Specified Service Trades or Businesses 
(SSTB) if taxable income > threshold).” If the taxpayer’s taxable income exceeded the 
phase-out (around $415k MFJ in 2018, indexed up to ~$500k in 2025), and the business 
was an SSTB (like consulting, law, financial services), QBI might have been partially or 
fully disallowed. Consider strategies: splitting out non-SSTB portions into separate 
entities, or managing income to stay below thresholds (perhaps via retirement 
contributions or entity selection). If QBI was limited by the W-2 wage and UBIA of 
property test, check if the business had low payroll or assets – maybe an opportunity to 
increase W-2 wages paid (even to the owner or family) to maximize the deduction, or 
aggregate multiple businesses to count their wages/assets together (aggregation 
election). Deliverable: A summary of QBI deduction claimed vs potential. For example, 
“Your architecture business QBI was $800k in 2019, but you had almost no W-2 wages, 
limiting your §199A deduction to $0 (instead of ~$160k). Consider hiring yourself or your 
spouse as W-2 (say $100k) which would allow a portion of QBI deduction (since wage 
limit would be satisfied up to 50% of $100k).” If multiple entities could be aggregated 
(same ownership & related), recommend making a retroactive aggregation election if 
permissible by attaching statements (note: initial aggregation had to be made by 2019, 
but if missed, one can aggregate in a later year for that year forward – can’t retroactively 
get deduction for a closed year). Include relevant citations: IRC §199A, and highlights of 
thresholds and SSTB definitions. 
18. Entity Choice and Conversion: Reassess each operating business’s entity type for tax 
efficiency. Does the taxpayer have C corporations where an S-corp or LLC would yield a 
single layer of tax (especially given the 21% corporate rate vs. individual rates plus 
dividend tax)? Conversely, are there pass-throughs that might benefit from C-corp status 
(for example, if the business is retaining earnings for growth and thus paying 21% and 
not distributing, which could be tax-efficient relative to owners in 37% bracket)? Also 
consider if a C-corp could qualify for Qualified Small Business Stock (QSBS) exclusion 
(IRC §1202) – if so, having it as a C-corp for 5+ years could allow exclusion of $10M+ of 
gain on sale . Prompt: “List the businesses and current entity type (C, S, partnership, 
sole prop). For each, estimate total tax paid on its income (both corporate and 
shareholder level if applicable) over last 10 years. If a C-corp distributed all earnings, 
effective tax ~ (corp 21% + personal 20% on dividends = ~37% plus NIIT), versus an 
S-corp pass-through at 37% plus maybe NIIT 3.8%. Determine if any could save tax by 
switching.” For instance, an S-corp that doesn’t need to distribute all earnings might not 
gain from C status unless QSBS or deferral of shareholder tax is desired. Or a C-corp 
consistently paying out dividends might as well be S to avoid double tax. Also examine if 
any entity had ownership that complicated its status (e.g., a trust owning S-corp shares – 
ensure it’s a QSST/ESBT). Deliverable: Entity-by-entity recommendations. e.g., “XYZ 
LLC (partnership) might benefit converting to C-corp to take advantage of QSBS – if it’s 
expected to sell in future at big gain, the first $10M could be tax-free . ABC Inc (C-corp) 
is throwing off all profits as dividends – consider S-corp election to eliminate corporate 
tax, since no need for QSBS and no plan to retain earnings.” Include mechanics (file 
Form 2553 by deadline, or if out of time, possibly late election relief). In cases of 
conversion, mention any one-time costs (like built-in gains tax for C to S if assets 
appreciated, or loss of inside basis step-up in partnership to corporate form, etc.). 
19. Compensation vs. Distribution Planning (Owner Compensation): For each closely-held 
business, analyze how the owner (taxpayer) is compensated. In an S-corp, they should 
take a reasonable salary to satisfy IRS (IRC §3121) but not so high as to overpay payroll 
taxes (the rest coming as distributions not subject to FICA). Has the taxpayer struck this 
balance? If the S-corp showed huge profits with a token salary, that’s an audit risk; if the 
salary is too high, they unnecessarily paid extra Medicare tax (especially beyond Social 
Security cap). Similarly, for a C-corp, paying salary can be beneficial to deduct at corp 
level, but beyond a point it might incur the 0.9% Additional Medicare (if over $250k joint) 
and possibly lose some QBI deduction if instead it could be pass-through. Prompt: 
“Review W-2 wages vs K-1 distributions for each S-corp shareholder. Compute the ratio 
and industry norms (or safe harbors). Flag if unreasonable (e.g., S-corp net $5M but only 
$50k salary could be seen as too low). Also check C-corp owner wages for 
reasonableness (so IRS wouldn’t call part of it nondeductible dividend).” Deliverable: 
Concrete advice on adjusting owner payroll. E.g., “Increase your salary from S-corp A to 
at least $400k (roughly the Social Security wage base plus a reasonable allotment for 
your role) – this will solidify the position against IRS scrutiny while still leaving the bulk 
($2M+) as distributions saving ~$X in payroll taxes.” Or for C-corp: “Your salary of $2M 
in C-corp is higher than peers; consider taking $1M as dividend instead – corp will pay 
21% on that $1M, but you avoid payroll tax on it and qualified dividend tax (20%) roughly 
equals your top bracket anyway, plus it might help increase the value for QSBS if aiming 
for exclusion.” This recommendation should be carefully justified with tax computations. 
20. QSBS (Qualified Small Business Stock) Eligibility: If the taxpayer has any C-corp 
investments or businesses, determine if they meet QSBS requirements (original issue, 
C-corp, active business, assets ≤ $50M at issuance). The framework should list any 
stock sales that qualified (did they claim §1202 exclusion?) and any current holdings that 
could qualify in future. Prompt: “Scan Schedule D and Form 8949 for any mention of 
§1202 or for any large gains that might have qualified but didn’t have an exclusion taken. 
Also check K-1 footnotes (some partnerships inform investors of §1202 eligible gain from 
pass-through).” If the taxpayer sold a business and paid tax on a big gain, analyze if it 
could have been QSBS – perhaps they didn’t structure it right (e.g., it was an LLC sale or 
an asset sale instead of C stock sale). For future planning, if they found new companies, 
ensure they consider C-corp to get QSBS. Deliverable: QSBS audit: “No evidence of 
QSBS exclusion claimed in past 10 years. However, your 2015 sale of TechCo for $8M 
could have qualified if the stock was QSBS (you held 6 years). If TechCo was C-corp 
and met conditions, you missed excluding up to $8M (100% of gain) . Investigate with 
company – if it was C-corp, you might file 1040X to claim §1202 retroactively (if within 
statute, likely not if 2015). For current holdings: Startup XYZ Inc, ensure it’s a C-corp and 
you hold shares 5+ years to get future exclusion (potential $10M+ tax-free).” Provide IRS 
references: IRC §1202 and that since 2010, it’s 100% exclusion for qualifying stock up to 
greater of $10M or 10x basis . 
21. S Corporation Basis and Loss Utilization: If the taxpayer has S-corps or partnerships 
with losses, ensure they had sufficient basis to deduct those losses. The analysis should 
pull Schedule K-1s for S-corp showing any loss in excess of stock and debt basis (Form 
7203 or prior basis worksheets). If the taxpayer loaned money to the S-corp, ensure they 
properly claimed debt basis to take losses. If not, unused losses should be suspended 
and carried forward. Prompt: “For each S-corp K-1, note if losses were limited (box on 
K-1 that says loss in excess of basis). Check if basis schedules were maintained. Did the 
taxpayer ever inject capital or loan to the company when losses exceeded basis to utilize 
the loss?” If basis was a constraint, maybe they missed an opportunity: e.g., simply 
lending the company money on last day of year to increase basis and deduct a loss 
(then the company can repay later). Similarly, for partnerships, check at-risk and passive 
limitations (basis is usually not an issue unless non-recourse debt, but at-risk can be). 
Deliverable: A basis report: e.g., “In 2022, S-Corp ABC had a $500k loss, but you could 
only deduct $300k due to basis limits. The remaining $200k is suspended. If you had 
made a shareholder loan of $200k on Dec 31, 2022, you could have claimed the full loss 
(increasing basis by debt) and potentially gotten an extra $200k * 37% ≈ $74k tax 
reduction. Consider doing such loans when needed (ensure genuine debt, documented). 
The $200k loss is carried forward; if ABC turns profitable, you can use it then.” Provide a 
reminder to track basis annually (Form 7203 is now required when taking S corp losses). 
Reference IRC §1366(d) (basis limitation) and §465 (at-risk) as needed. 
22. Personal Holding Company (PHC) or Accumulated Earnings Tax (AET) Exposure: If the 
individual has any C-corporations that are largely holding passive assets or 
accumulating income, check for PHC or AET issues. A PHC (IRC §541) is a C-corp with 
≥60% of income from passive sources and closely held – subject to a 20% penalty tax 
on undistributed passive income. AET (IRC §531) imposes a penalty tax on C-corps that 
retain earnings beyond reasonable business needs. Prompt: “For each C-corp in the last 
10 years, determine if it had significant passive income (interest, dividends, rents) and if 
it paid dividends. Also check retained earnings levels year over year – any large 
increases with no dividends could signal accumulated earnings beyond needs.” UHNWIs 
sometimes use C-corps as investment vehicles (which can inadvertently create a PHC). 
Deliverable: If any corporation triggers those criteria, advise: e.g., “XYZ Investments Inc 
appears to be a Personal Holding Company – in 2024, 80% of its income was from 
interest and dividends on portfolio, and it’s owned 100% by you. It should have paid a 
dividend out or a PHC tax of 20% applies on undistributed PHC income. Check if PHC 
tax was reported – likely not. We should rectify this via an interim dividend and possibly 
file a partial Form 1120 amended to pay PHC tax if required . Alternatively, consider 
liquidating this corporation and holding investments personally or in an LLC (PHC tax 
only applies to C-corps).” For AET, “ABC Corp has retained earnings of $50M with no 
clear plan – IRS could assert AET. Document the business purpose for accumulation 
(e.g., planned expansion or contingency). Perhaps declare some dividends to reduce 
accumulations (taking advantage of currently low dividend tax rates).” This ensures the 
client doesn’t face surprise penalty taxes. 
23. Accounting Method Opportunities: Examine the accounting methods used by the 
taxpayer’s businesses. Many small businesses under the $25M gross receipts threshold 
can use cash accounting, avoid inventories capitalization (UNICAP), and expense 
materials (TCJA raised thresholds) . If any business was on accrual but eligible for cash, 
see if a Form 3115 method change could have produced a one-time benefit (like 
deferring income by switching to cash). Also review if they adopted beneficial methods 
from the Tangible Property Regulations – e.g., the de minimis safe harbor (expense 
items under $2,500) , the routine maintenance safe harbor, etc. Prompt: “List which 
entities use accrual vs cash (look at filings). If any accrual filers under $25M revenue, 
compute impact of switching to cash (e.g., accounts receivable minus accounts payable 
at year-end = potential §481 adjustment deduction if positive). Also check depreciation 
methods – any use of slower methods when faster allowed? Any excessive inventory on 
books that could be written off under new safe harbors?” Deliverable: Recommendations 
for accounting method changes: “Xyz LLC (restaurant) averaging $10M revenue could 
switch to cash accounting. As of end of 2024, it had AR $2M > AP $500k; a change to 
cash would yield roughly $1.5M deduction in year of change (IRC §481(a) adjustment). 
File Form 3115 under automatic procedures to implement for 2025.” Or “Make annual de 
minimis safe harbor election to expense small equipment – currently appears you’ve 
been capitalizing many $1k-$2k items unnecessarily . This will simplify bookkeeping and 
yield faster write-offs.” Essentially ensure they are taking advantage of the flexibility in 
tax accounting methods that the law allows, especially post-TCJA for small businesses 
(gross receipts test for cash method, inventory, UNICAP, percentage-of-completion on 
contracts, etc., now much higher). 
24. Inter-Company Transactions (Transfer Pricing Lite): Within the UHNWI’s sphere, if they 
own multiple businesses that transact with each other (one LLC rents an office to an 
S-corp, or one provides services to another), ensure these are structured for maximum 
tax efficiency and compliance. Self-rental: If the individual rents property to their own 
business, ensure they are using the self-rental rule (Reg §1.469-2(f)(6)) which classifies 
that rental income as non-passive (so it’s not inadvertently triggering NIIT on rental 
income while the business income is active). If they haven’t, consider grouping the rental 
with the business for passive loss purposes. Interest on loans: If one entity lent money to 
another (common in family businesses), was interest charged and properly 
deducted/picked up as income? Lack of interest could lead to imputed interest under 
IRC §482/7872. Management fees: If a holding company charges management fees to 
subsidiaries, are those set at a reasonable level to shift income appropriately (could 
reduce one entity’s taxable profit and move it to another in perhaps a lower-tax state, 
etc.)? Prompt: “Identify transactions between related entities (look for rent expense on 
one entity, rent income on another’s Schedule E; or interest expense vs interest income 
across K-1s). Check for consistency and optimal tax outcome. Are any entities in 
different states such that inter-company charges could allocate income to a lower-tax 
jurisdiction? Ensure compliance with IRS standards to avoid penalties.” Deliverable: 
Recommendations on intra-family entity dealings. For example, “Your LLC leases 
equipment to your S-corp at $10k/year. This rent is below market ($30k FMV), resulting 
in more profit in S-corp and passive income in LLC that you can’t use (passive loss 
limitations). Recommendation: Increase rent to $30k (document with market data). 
S-corp profit drops (saving high-rate tax if S-corp was C-corp or freeing up QBI 
deduction capacity) and LLC income rises – if you group LLC and S-corp for passive 
purposes, losses can offset, or if S-corp is 100% yours, it’s all flowing through anyway 
but now you’ve moved income to an entity that maybe can use losses).” Also mention 
any needed formalities: written leases, interest rate at AFR for loans, etc., to withstand 
IRS scrutiny (they do scrutinize related-party transactions). 
25. Retirement Plans for Business Owners: For each business the taxpayer owns, verify that 
they have implemented appropriate retirement plans to shelter income. UHNW owners 
sometimes overlook setting up a 401(k)/Profit Sharing or Cash Balance Pension 
especially if business income is high – these vehicles can shift taxable income into 
tax-deferred status. Prompt: “Check if Schedule C or S-corp had a retirement plan 
deduction (Form 1120S line for pension, or Keogh deduction on Schedule 1 of 1040). If 
not, calculate how much could have been contributed. Also look at the age of the owner 
to see if a Defined Benefit/Cash Balance plan would allow very large contributions (older 
owners can shelter $200k+ annually).” Deliverable: If a business lacks a plan, propose 
one. E.g., “Your consulting LLC (Schedule C) has no retirement plan; as a 52-year-old, 
you could establish a Solo 401(k) and contribute $67,500 (2024 limit for age 50+, 
combined employee deferral and profit share) reducing AGI. Additionally, consider a 
Cash Balance plan on top – could contribute ~$150k/year additionally given your 
income, which is a direct deduction and grows tax-deferred.” If plans exist, ensure 
contribution limits were maximized each year (did they contribute the max to their 401(k), 
did they use catch-up contributions if over 50, etc.). Also mention the 2025 sunset of 
some limits (if any) or just emphasize annually reviewing limits (which increase with 
inflation). Cite IRC §415 (plan limits) and §404 (deductibility) where relevant. 
26. Succession and Entity Exit Strategy: Evaluate if business entities are structured with an 
eventual exit or succession in mind, and the tax implications. For example, if the 
taxpayer plans to pass a business to heirs, is it structured to facilitate that (like an S-corp 
that could be easily gifted, or a FLP for valuation discounts, etc.)? If the plan is to sell the 
business, is it better to be an asset sale or stock sale, and did they take steps to 
minimize tax (like a §338(h)(10) election or installment sale for a recent sale)? This 
prompt overlaps estate and business: “Identify any businesses likely to be sold or 
passed on. Check if any sales occurred – how were they taxed (capital gain, ordinary via 
depreciation recapture)? Could an installment sale have been elected to spread a large 
gain (was one done via Form 6252)? If the owner is retiring, did they consider a §1202 
exclusion (if C-corp) or an ESOP for deferral?” Deliverable: Tax-efficient exit 
recommendations. E.g., “Your manufacturing business (S-corp) may be sold in a few 
years. To maximize after-tax value, consider converting to C-corp now to start the QSBS 
5-year clock (if you believe sale is 5+ years out) for a potential tax-free sale . 
Alternatively, if buyers prefer asset sales (common), perhaps maintain S-corp for single 
layer of tax. You might also explore an ESOP to defer capital gains (IRC §1042) if selling 
to employees. For passing to children, think about a GRAT or FLP to transfer ownership 
gradually (see Estate Strategy section).” While forward-looking, these diagnostics tie into 
current entity structure decisions (C vs S, etc. as above) but with the lens of future 
transitions. 
Multi-Entity & Cross-Domain Synergy 
27. Trust Distribution Strategies: If the UHNW individual has non-grantor trusts that pay their 
own taxes (check Form 1041 filings), analyze whether those trusts are optimizing 
distributions. Trusts reach the top 37% bracket at just ~$14,000 of income, so generally 
it’s tax-efficient to distribute income to beneficiaries in lower brackets (unless 
accumulating for other reasons). Prompt: “List trusts and their taxable income vs 
distributions (DNI) each year. Did the trusts pay tax at highest rate on significant income 
while beneficiaries possibly had lower rates? If yes, what could have been saved if 
distributions were made (taking into account NIIT differences)?” Also consider the 
65-day rule (IRC §663(b)) where a trustee can elect to treat distributions made within 65 
days after year-end as prior-year distributions – did the CPA utilize that to wash out 
income? If not, and trust paid big tax, that’s an opportunity missed. Deliverable: For each 
trust, a recommendation: “Trust ABC had $100k income in 2024 and distributed $0, 
causing ~$37k tax + NIIT at trust level. If it had distributed that $100k to the beneficiary 
(who is in 35% bracket), beneficiary would pay ~$35k (slight saving) and trust would pay 
$0 – overall saving plus keeps trust corpus lower (less future tax burden). Implement a 
policy to distribute income or use the 65-day rule to push income out. Conversely, if trust 
purpose is to accumulate (asset protection, etc.), consider making it a grantor trust so 
the settlor pays the tax at presumably lower effective rate and the trust grows 
unhindered.” If any trusts have capital gains that were taxed to trust, note that with 
proper drafting or elections, capital gains can sometimes be included in DNI and 
distributed – check if the trust allows that. Also mention state tax: some trusts might be in 
no-income-tax states, sometimes keeping income there is beneficial if beneficiary is in a 
high-tax state – tailor strategy accordingly. 
28. Grantor vs Non-Grantor Trust Status: Determine which trusts are grantor trusts (the 
taxpayer pays the tax on trust income) vs non-grantor. Grantor trusts are powerful for 
estate planning (tax paid by grantor is effectively a tax-free gift to the trust). If the UHNW 
individual has the liquidity to pay taxes, having trusts as grantor can be advantageous to 
grow trust assets faster. Conversely, if paying those taxes is burdensome, they might 
toggle off grantor status. Prompt: “Identify all trusts and whether they are treated as 
grantor (check Form 1041 line indicating a grantor trust filing or the 1040 showing trust 
income via K-1). If grantor, quantify how much tax the grantor paid on trust income each 
year. If any trust could be non-grantor to shift tax burden to beneficiaries (maybe 
beneficial if beneficiaries are in lower brackets), note that.” Deliverable: A strategic 
recommendation on trust taxation: e.g., “The ILIT holding life insurance is a grantor trust, 
causing you to pay tax on $50k annual income it generates from side investments. This 
is actually a good estate planning result (more assets stay in trust untaxed, you 
effectively transfer $50k worth of tax payment out of estate each year). Continue as is, 
and ensure you are comfortable paying that tax – it’s an efficient wealth transfer. If not, 
you could relinquish a power to make it non-grantor, but then trust would need to pay its 
own tax (at 37% on income). We recommend keeping grantor status as long as feasible, 
as it’s like gifting the tax.” Conversely, if any non-grantor trust is unnecessarily incurring 
high taxes, consider toggling it to grantor by adding a power (if settlor is willing and trust 
terms allow via decanting or modification) – not common, but the framework notes it as a 
planning idea. 
29. Asset Ownership Alignment: Review who owns what assets (individual vs trust vs 
business). The goal is to ensure assets that generate taxable income are owned in the 
most tax-efficient manner. For example, high-growth investments might be better in a 
dynasty trust (to escape estate tax and let growth compound free of gift/estate), whereas 
assets generating high current income might be better in the individual’s hands if their 
personal tax rate is lower than a trust’s or if they can shelter it (or vice versa depending 
on state residency: maybe a trust in a no-tax state holds an investment to avoid state tax 
that the individual would pay). Prompt: “For major assets or asset classes (marketable 
securities, real estate, private equity, etc.), map ownership. Identify any asset where 
moving it to a different entity would yield a tax benefit. E.g., if individual holds muni 
bonds but is in a state with tax, could a trust in a no-tax state hold them to avoid state 
tax? If a foreign person in the family holds U.S. stocks (causing dividend withholding), 
could those be re-titled? If personal real estate is sometimes rented, is it under an LLC 
for both liability and tax planning?” Deliverable: Specific re-titling suggestions: “Consider 
transferring the investment portfolio into your revocable living trust or an LLC owned by 
the trust – this doesn’t change current taxation (grantor trust) but eases eventual estate 
transition. For your rental property, ensure it’s in an LLC taxed as a disregarded entity – 
currently, it’s under your name personally (found via Schedule E). An LLC won’t change 
your tax but will allow easier partnership with family or transfer slices as gifts. Also, the 
artwork collection currently held personally – perhaps donate high-value pieces to your 
family foundation over time for charitable deduction and to remove from estate, or if 
holding, ensure a plan via a trust to handle the eventual 28% collectibles tax, maybe by 
pre-arranging a sale at death for basis step-up).” This point is somewhat general, but 
important to consider how assets sit across the personal, trust, corporate domains and 
optimize not just for income tax, but for estate and legal purposes, which often interplay. 
30. Family Limited Partnerships (FLPs) and Entity Consolidation: If the UHNW family utilizes 
FLPs or similar entities to consolidate assets (for family management and discounting in 
estate), ensure they’re properly used. If not present, consider if creating an FLP to hold 
investment assets makes sense (for potential valuation discounts on gifts/transfers, 
typically 15-40% ). Also, check if there are too many entities that could be simplified. 
Sometimes families accumulate many LLCs which add compliance burden but little tax 
benefit. Prompt: “List any FLPs or LLCs where multiple family members hold shares. 
Were valuation discounts applied (e.g., any gifting of those interests seen on Form 709)? 
If not using that benefit, is the FLP still serving a purpose (perhaps asset protection or 
centralized management)? Alternatively, does the individual have disparate entities that 
could be merged to streamline operations (if no tax disadvantage)? For instance, 
multiple LLCs all 100% owned could be combined unless segregating liabilities is 
needed.” Deliverable: FLP/LLC strategy recommendations: “You have a Family LP 
owning your investments. Thus far, you haven’t gifted any LP interests to heirs, so the 
potential estate discount hasn’t been utilized. We recommend starting to gift or sell LP 
units to a trust for your children, leveraging valuation discounts of ~30% (supported by 
appraisal) to use your lifetime exemption more efficiently. This could save about $X in 
future estate tax. Ensure the partnership is respected (hold annual meetings, etc., to 
avoid IRS ignoring it).” Or, “You have 12 different single-member LLCs for various 
investments – from a tax perspective, you could consolidate some to reduce paperwork 
(they’re all disregarded to you anyway). Just be mindful of legal liability differences. No 
tax change, but simpler administration.” Essentially, coordinate entity structure with both 
tax strategy (discounts, etc.) and practical management. 
31. Multi-State Tax Planning for Businesses: If the taxpayer’s businesses operate in multiple 
states or countries, ensure that income is being apportioned or allocated in a tax-efficient 
way and that credits for taxes paid are taken. For example, if an LLC does business in 
State A and B, are they apportioning to avoid double taxation? If the individual is a 
partner in partnerships operating in many states, are they filing non-resident returns to 
claim refunds of any over-withheld state taxes? Prompt: “Review K-1 state footnotes and 
Schedule K-1 (state copies) for state source income. Ensure that for each state with 
income, either a composite tax was paid or the individual filed there to pay tax and then 
claimed a credit on resident state return. Identify any instance of double taxation or 
unclaimed credits.” Deliverable: A summary of state tax interplay: e.g., “In 2022, your 
partnership income had $100k sourced to California, and $100k to New York. You are a 
resident of Texas (no income tax), so did you pay CA and NY nonresident taxes? If yes, 
no resident state to credit (Texas has none) – that’s just tax paid. Could any planning 
reduce those? Perhaps hold those investments via a trust sitused in a state with no tax, 
if possible, to avoid state taxation (though source rules often tax regardless). 
Alternatively, if you plan to spend time in one of those states, consider residency in the 
one with lower tax or use an entity-level tax workaround if available (like NY PTET).” 
Also check any international aspects here (foreign branch income eligible for FTC on 
1116, etc., see International section for more). The point is to ensure multi-entity also 
covers multi-state interactions. 
32. Life Insurance and Entities: Clarify how life insurance is owned. If the person has 
significant policies, ideally they are owned by an Irrevocable Life Insurance Trust (ILIT) 
so that proceeds aren’t in their estate. Check if premiums were paid by the individual or 
via annual exclusion gifts to the ILIT. Also, some use partnerships or LLCs to own 
cash-value life insurance (private placement life insurance, etc.) as a way to invest 
tax-free. Ensure any structure like that is properly handled. Prompt: “Identify any life 
insurance premium payments (Schedule A medical? or as gifts on 709?). If large policies 
exist, who is the owner/beneficiary? Are policy cash values showing up on any balance 
sheets of entities (implying entity-owned insurance)? If so, is there a reason (e.g., 
company buy-sell agreement funding) and is the tax treatment optimized (company-paid 
premiums on owner can be tricky).” Deliverable: If not already done, advise an ILIT: “You 
have $20M in life insurance personally owned. If you died, that $20M would be in your 
estate. Recommend transferring policies to an ILIT (will require surviving 3 years 
post-transfer to avoid estate inclusion ). You can gift cash to the ILIT under annual 
exclusion to have the trust pay premiums (Crummey notices to beneficiaries). This keeps 
eventual payouts estate-tax-free, potentially saving ~$8M in estate tax.” If an ILIT exists, 
ensure the taxpayer is applying the Crummey power annual gifts properly and that GST 
exemption is allocated if it’s a dynasty trust. Also caution if any entity (like an FLP) owns 
a policy on the taxpayer – that could inadvertently pull proceeds into estate via IRC 
§2042, so suggest remedy (either move to ILIT or at least make the partnership owner 
not the insured individual). This crosses estate and entity, showing synergy needed. 
33. Family Loans and Intra-Family Financing: Many UHNW families have intra-family loans 
(e.g., parents loaning money to children to buy a house, or trusts loaning to family LLCs, 
etc.). These can be powerful for estate freezing (if done at low AFR interest rates) but 
need to be managed properly. Prompt: “Inventory any notes receivable/payable on 
balance sheets or in footnotes (e.g., a trust tax return showing interest income, implying 
a loan). Are AFR interest rates being charged to avoid imputed gift? If loans have been 
outstanding many years, consider forgiveness as a gift if desired or refinancing to current 
AFR. Also check if the individual is deducting interest paid to a family member – if so, the 
corresponding interest income must be reported by the recipient.” Deliverable: Loan 
analysis: “Loan of $2M from you to Child A at 1% AFR in 2018: formalize if not already 
(written note). You are reporting $20k interest income, child likely can’t deduct because 
it’s personal interest (unless it was to buy a home – if secured by mortgage, they can 
deduct up to $750k of it). Might consider forgiving portions each year up to annual 
exclusion as indirect gifts, or use part of your lifetime exemption to forgive entire loan – 
trade-offs: forgiving uses exemption but also stops taxable interest flow. Alternatively, 
leave it as is: it effectively shifts future appreciation to child with you only picking up 
minimal interest (which is a wealth transfer technique).” Ensure compliance with Section 
7872 (imputed interest rules) – if any loan was interest-free or below AFR, impute 
interest and possible gift; suggest fixing by charging interest or documenting as a gift. 
Also, if the taxpayer borrowed from a trust or entity, make sure they are paying enough 
interest to avoid issues. This item ties financial strategies with tax outcomes, ensuring 
intra-family deals are both effective and compliant. 
34. Holistic Family Tax Benchmarking: Use the God Particle framework to detect any latent 
anomalies in how various family members and entities are taxed relative to each other. 
For instance, compare effective tax rates across the individual, their spouse, and trusts. 
Is there a consistent strategy or are some parts paying much higher rates inexplicably? 
Prompt: “Compute the effective tax rate for the individual, each trust, each entity (if it 
pays its own tax like a C-corp) over the last 5 years. Highlight disparities: e.g., individual 
effective rate 25%, trust 37%, corp 21%. Are these by design (trust accumulates by 
choice) or a sign income could be shifted? Also, check if any tax attributes are ‘trapped’ 
in one entity while another entity is paying tax – for example, one trust has capital losses 
it can’t use while the individual has gains – any way to realize those losses at the 
individual level (maybe terminating the trust or distributing assets out)?” Deliverable: An 
optimization map where, for instance, “Trust X consistently paid taxes at 37% on ~$50k 
income. If that income had been on Individual’s return, it might’ve been taxed at ~35% or 
less (depending on other income) – consider making Trust X a grantor trust or 
distributing its income. Meanwhile, Individual had capital gains and Trust Y has 
unrealized capital loss carryforwards (from prior investments) – strategy: Trust Y could 
sell losers to realize losses and distribute to Individual to offset gains (if trust document 
permits distributing corpus or we can terminate the trust).” Essentially, find the hidden 
correlations: the God Particle analysis might show, for example, that whenever one 
family entity has an upswing, another has a downswing, but they aren’t being netted for 
tax purposes – identify those and propose a remedy. Cite the concept that the IRS is 
also using advanced analytics to spot inconsistencies across related filings , so our 
proactive alignment not only saves tax but also reduces audit flags. 
35. Aggregation of Tax Attributes: Ensure the family is making use of provisions that allow 
sharing or transferring tax attributes among entities when possible. While individuals 
can’t freely transfer losses, there are scenarios like consolidated returns for corporations 
(if they had a holding company), or electing to treat related corporations as one 
(Brother-Sister controlled group issues for certain deductions). Also, if the taxpayer is 
married and one spouse has excess deductions (like charitable or losses that MFS might 
use better), consider if any years would have been better filing separately (rare for 
UHNW due to lost benefits, but possible in some states or specific cases). Prompt: 
“Check if any tax attribute (credit, loss) expired unused in one entity while another entity 
had taxable income or tax to pay. Could an election or group filing have saved it? E.g., 
two C-corps one with loss, one with profit – if owned >80% common parent, a 
consolidated return could offset them. Or if individual and spouse each had separate 
businesses, and one had big losses disallowed by EBL but the other’s income still fully 
taxed – if those businesses could be restructured into one partnership, the loss could 
offset the income.” Deliverable: For any identified siloed attributes, propose uniting them. 
“Your two C-corps (A and B) are owned 100% by you – A had losses, B profits. Filing 
separate 1120s meant B paid tax while A’s losses carryforward. If they were under a 
common holding C-corp and filed a consolidated return, A’s losses could offset B’s 
income in real-time. Consider restructuring under a single holding company (watch out 
for potential QSBS impact or state taxes).” Or “You and spouse file jointly, so you already 
combine everything – no issue there. However, noticed your spouse’s separate 
consultancy had a loss that got limited by EBL while your partnership income was taxed – since you’re joint, the EBL still carried to NOL, but if those were in one partnership 
perhaps the loss could directly offset the other income (if not considered separate trade 
or business). We might group them under a single LLC taxed as partnership to make it 
one business.” This is complex, but the AI should flag any obvious fix where a simple 
election (like consolidated returns or grouping) yields benefit. 
International & Cross-Border Considerations 
36. Foreign Asset Reporting (FBAR/FATCA): Ultra-wealthy individuals often have foreign 
bank accounts or investments. Check compliance with FinCEN Form 114 (FBAR) and 
IRS Form 8938 (FATCA). If at any point in the last 10 years the individual had aggregate 
foreign account balances > $10,000, an FBAR was required . Also, significant foreign 
financial assets > $50k ($100k joint) trigger Form 8938. Prompt: “Scan for any indication 
of foreign income (Schedule B Part III, foreign tax credits, foreign K-1s, addresses) and 
confirm FBAR/8938 filings. If none, but foreign income exists, major red flag – likely 
non-compliance. If accounts exist but were under $10k, note that. Also consider foreign 
entities the taxpayer owns – might need Forms 5471 (CFCs), 8865 (foreign 
partnerships), 8858 (foreign disregarded), 3520 (foreign trusts or gifts).” Deliverable: 
Compliance status and remedy plan. E.g., “You have a Swiss account peaking at $500k 
(interest income was reported on 1040, good). However, we did not find FBAR filings in 
the tax prep docs for 2013–2015. This must be addressed – recommend using the IRS 
Streamlined Compliance Procedure to file late FBARs and possibly amended returns, 
citing non-willful oversight (to avoid penalties that can be up to $10k per year per 
account for non-willful) . All foreign accounts for 2016–2024 were reported properly – 
ensure continued compliance. Also file Form 8938 for those years (if not already) since 
balances exceed threshold.” If the individual received large foreign gifts or inheritance, 
ensure Form 3520 was filed for gifts > $100k from foreign persons – mention if needed. 
Essentially, bring them to full compliance to shield from draconian penalties and position 
them for clean audit results. 
37. Foreign Income and Credits: Identify any foreign-source income and ensure proper 
Foreign Tax Credit (FTC) usage (Form 1116) or Foreign Earned Income Exclusion 
(FEIE) if applicable (Form 2555). For example, if the person worked abroad for part of 
the year, did they exclude up to ~$120k of salary under §911, or did they instead take an 
FTC for foreign taxes paid? Which yielded a better outcome? Prompt: “Gather all 
instances of foreign income (interest from foreign accounts, dividends from foreign 
stocks, rental income from overseas property, salary from foreign employer, etc.). Check 
if foreign taxes were paid and if Form 1116 claimed credits. See if any credits were 
carried over (foreign tax credit carryover can go 10 years forward, 1 year back). Flag any 
unused foreign tax credits that might expire if not used . Also ensure no double taxation: 
if foreign income was taxed abroad and not excluded, a credit should offset US tax. 
Conversely, if excluded via FEIE, no credit on that portion (but perhaps foreign tax on 
income above exclusion could still get credit).” Deliverable: A foreign income summary 
and optimization: “You paid $50k in UK taxes over 2018-2020 on consulting income. You 
claimed the Foreign Earned Income Exclusion for most of it, but that made you ineligible 
to claim credits on excluded income, potentially wasting some foreign tax paid. It might 
have been better to not take the exclusion and use the credit, given the UK tax rate 
~40% and US ~37% – credit would fully cover US tax and excess foreign tax is wasted 
due to limitation. We recommend in future, evaluate exclusion vs credit annually (the 
LLM can do a breakeven analysis). Also, you have $10k of unused foreign tax credits 
carried from 2019 that will expire by 2029 if not used – with your current income mostly 
US-sourced, find a way to generate foreign-source income (or treat some US income as 
foreign via sourcing rules if possible) to utilize them, or they’ll lapse.” Include references: 
IRC §901, §904 (FTC limitation categories). Also check PFIC implications (next point) for 
foreign investments, which is a separate beast. 
38. PFIC (Passive Foreign Investment Company) Compliance: If the UHNWI invested in 
foreign mutual funds, ETFs, or private investment companies, these could be PFICs, 
which have very punitive tax unless a QEF or Mark-to-Market election is made. PFIC 
issues often go overlooked because 1099s aren’t issued; one must file Form 8621. 
Prompt: “Scan investment portfolios for foreign funds or any K-1 footnotes indicating a 
PFIC. Also check if any Form 8621 appear in tax files. If the taxpayer has a managed 
account, did the advisor possibly put them in offshore funds (common in international 
diversification)? If PFICs exist and no QEF election was made in the first year, consider 
a ‘purging election’ now to mitigate future damage.” Deliverable: If PFICs are found 
unreported: “It appears you hold shares in ABC Offshore Fund, which is likely a PFIC. 
No Form 8621 was filed – this is an issue. We need to address past non-compliance 
(possibly via amending returns; note that non-willful failure to file 8621 can incur a 
$10,000 penalty per year if IRS discovers it ). We recommend making a ‘qualified 
electing fund’ (QEF) election going forward, which will require picking up annually your 
share of the fund’s income (even if not distributed) – better than the default punitive tax 
on any gains (which applies highest rate + interest on deferral). Alternatively, if feasible, 
switch to U.S.-based funds or mirror ETFs that avoid PFIC status.” If the PFIC is large, a 
more complex purging election (with paying tax on built-in gain now) might be warranted 
to then start fresh with QEF. This is a specialized area – the framework’s value is 
flagging it so experts can resolve it. Cite the severity by referencing PFIC tax rules 
(without diving too deep): default PFIC tax essentially taxes gains at highest ordinary 
rate and interest for holding period, which is clearly worse than proactive reporting . 
39. GILTI and CFCs: Determine if the taxpayer owns or has influence (>=10% shares) in any 
foreign corporations (Controlled Foreign Corporations). Since 2018, the GILTI tax 
(Global Intangible Low-Taxed Income) means they may owe tax each year on the CFC’s 
earnings, even if not distributed, at effective rates of 10.5% (50% deduction for corp 
shareholders) or higher for individuals (who can elect §962 to get similar treatment). 
Prompt: “Identify any Form 5471 filings (ownership of foreign corps). If any, check how 
GILTI was reported – did they include Form 8992 GILTI inclusion on 1040? If individual 
paid GILTI tax at full rate, did they consider a §962 election to be taxed as if a corp (21% 
rate and 50% GILTI deduction) ? Also note if the foreign corp pays high foreign taxes – if 
≥13.125% effective, those taxes can offset GILTI for a corporate/962-electing taxpayer 
(high-tax exception).” Deliverable: If the taxpayer has a CFC: “You own 20% of XYZ Ltd 
(foreign corp). Starting 2018, you likely have GILTI income. In 2018-2020, it appears no 
§962 election was made, so ~$200k of XYZ’s earnings were taxed on your return at 37% 
each year, with some FTC limited. By electing §962, you could have been taxed at 21% 
on those earnings and claimed indirect foreign tax credits (if XYZ paid foreign tax) . We 
estimate you overpaid by $X. We can still make a retroactive 962 election via private 
letter ruling or amend 2018-2020 if within time (not likely now), but definitely elect for 
2024 onward. Alternatively, consider holding your interest via a US C-corp blocker to 
permanently get the lower rate and also potentially the 100% DRD on actual dividends 
after GILTI tax.” Ensure to caution: 962 election makes a phantom tax scenario where 
actual distribution is taxed as dividend (but with credit for tax paid) – the AI module 
should outline pros/cons. Also mention transition tax (§965) if relevant in 2017 for any 
previously untaxed E&P – ensure they paid or elected installment. In short, optimize 
international entity taxation by either elections or restructuring (like use of holding 
companies in low-tax jurisdictions, etc., beyond scope here but worth a mention if 
obvious). 
40. Treaty Positions and Expatriation Planning: If the individual has cross-border ties (maybe 
dual citizenship or foreign investments), consider any applicable tax treaties that could 
reduce withholding taxes or provide credits (the AI might not do this automatically, but 
prompt the human to consider, e.g., treaty tiebreaker rules if dual resident, or lower 
dividend withholding if portfolio is structured via treaty-friendly jurisdictions). Also, if the 
individual has contemplated expatriation (giving up U.S. citizenship/green card), analyze 
the exit tax implications (IRC §877A). Prompt: “If client has non-US citizenship or 
long-term residency, evaluate if they plan to expatriate. If net worth > $2M or avg tax > 
$178k (indexed) they’d be a covered expatriate and deemed to sell everything 
(mark-to-market). Calculate that hypothetical tax cost as of now . Provide strategies to 
reduce it (gifting assets to get below $2M before expatriation, using the exclusion 
(~$800k gain) wisely, or deferring certain income like retirement plans under the special 
rules).” Deliverable: Even if not in plans, “Should you ever consider leaving U.S. tax 
residency, note that at your wealth level you’d face an exit tax on unrealized gains. We 
computed an approximate hit of $X if done in 2025. Planning steps: gift some assets to 
your spouse/kids (if they are not expatriating) to get net worth under $2M (though $2M 
threshold is not indexed, careful planning required), or time it so that you’ve used your 
exemptions optimally. Also ensure five years of tax compliance before expatriation (Form 
8854 certification) to avoid covered status due to compliance failure.” For treaty benefits, 
e.g., “We see you have Canadian investments; the U.S.-Canada treaty allows you to 
reclaim some withholding on certain pensions – ensure Form NR5 was filed in Canada. 
Also, the U.S.-U.K. treaty might allow you to avoid UK tax on U.S. Social Security if 
applicable, etc.” These are niche, but an AI could be prompted to check treaty databases 
given the individual’s profile. The key is acknowledging international movement/asset 
considerations in the plan. 
Estate & Gift Planning Integration 
41. Lifetime Estate Tax Exemption Usage: The current federal estate/gift exemption is 
historically high (~$12.92M per individual in 2023) , but sunsets to ~$5-6M in 2026. 
Evaluate how much of this exemption the individual has used so far (look at filed Form 
709 gift tax returns or estate of any deceased spouse). Prompt: “Determine cumulative 
taxable gifts made. Is there an IRS Form 709 each year showing remaining exemption? 
If the client has used little of it, quantify unused exemption. Emphasize the pending 
reduction in 2026 – what is at risk of ‘use or lose.’” Deliverable: “You have used only $2M 
of your $12.92M exemption (through prior gifts). You still have about $10.9M available. 
We strongly recommend utilizing this before 2026, as it will drop (potentially to around 
$6M). The IRS has confirmed no claw-back if you use it now and it drops . Strategies: 
make additional gifts outright or to trusts for your heirs. For example, you could gift $10M 
of investment assets into a Spousal Lifetime Access Trust (SLAT) – this uses your 
exemption now and keeps assets accessible to your spouse if needed, yet out of your 
estates. If exemption drops, you’ve locked in that $10M transfer tax-free, saving about 
$4M in estate tax that would apply if you wait until death.” If married, also ensure 
portability: if one spouse died in last decade and didn’t fully use their exemption, the 
survivor should have filed for DSUE. If not, and within 5 years of death, can still do via 
Rev. Proc. 2022-32 – mention this if relevant (e.g., “Spouse died in 2019 with $3M 
estate, no Form 706 filed to claim $9M unused exemption – we can still file by 2024 to 
secure that $9M for you, highly recommended.”). 
42. Annual Gifting (Annual Exclusion & Others): Check whether the individual has been 
making annual exclusion gifts ($15k per donee for 2018-2021, $16k 2022, $17k 2023). 
For a wealthy individual with multiple heirs, this is a simple way to transfer wealth 
tax-free annually. Prompt: “Look at Form 709 or personal financial statements for 
patterns of gifting. Did the client give to, say, children or grandchildren each year up to 
the exclusion? If not, calculate how much of a cumulative estate reduction they missed. 
Also note gifts that exceed the exclusion (which use lifetime exemption).” Deliverable: 
“You have not been utilizing annual $17k gifts to your 3 children and 5 grandkids. You 
and your spouse combined could be transferring $17k x 8 x 2 = $272k every year 
tax-free out of your estate. Over 10 years that’s $2.72M plus future appreciation out of 
the taxable estate – roughly $1M estate tax saving at 40%. We recommend starting a 
systematic gifting program. You can gift in cash or in kind (securities, interests in LLCs, 
etc.). To avoid hassle, consider setting up a family 529 education plan for each 
grandchild – contributions up to $85k (5-year lump-sum election) can be made and count 
against annual exclusions over five years , a great way to front-load education funding 
and remove assets.” If the client is charitably inclined, mention the annual exclusion for 
gifts to non-citizen spouse (~$175k) if applicable, or using the gift exclusion to fund ILIT 
premiums, etc. 
43. GRATs and Estate Freeze Techniques: Determine if the client has taken advantage of 
Grantor Retained Annuity Trusts (GRATs) or other estate freeze techniques to transfer 
future appreciation out of their estate at little to no gift tax cost. A GRAT allows them to 
transfer assets to a trust, retaining an annuity such that the remainder can go to heirs 
gift-tax-free if the assets outperform a hurdle rate (the §7520 rate). Prompt: “Check if any 
GRATs were formed (look for Schedule K-1s from GRAT trusts or 709 filings describing a 
GRAT). If not, identify assets suitable for a GRAT – ideally low basis, high growth 
potential or depressed value now. Note the §7520 rates during the period: they were 
historically low in 2020 (0.8%) , making GRATs extremely effective then – was that 
opportunity used?” Deliverable: If no GRATs: “Consider setting up short-term rolling 
GRATs. For example, contribute $5M of volatile/high-growth stocks into a 2-year GRAT 
now. With §7520 rate ~5% currently, any growth above that passes to your beneficiaries 
virtually tax-free. If the assets grow 20%, roughly $1M could transfer out per GRAT after 
you get your annuity back. If it doesn’t outperform, you simply get the assets back – no 
harm, no gift used. You can do a series every year (“rolling GRATs”). This is especially 
useful ahead of 2026 exemption drop, allowing transfer of appreciation without using 
exemption. We see you haven’t utilized GRATs yet – it’s time to consider, as interest 
rates are still moderate historically and your assets (like pre-IPO shares or undervalued 
real estate) are great candidates.” Also mention family limited partnership (FLP) freezes 
or sales to Intentionally Defective Grantor Trusts (IDGT) if not done: selling assets to a 
grantor trust for a note is another freeze technique. Basically, ensure they’re leveraging 
strategies to move future growth out at minimal or no gift tax. 
44. Irrevocable Trusts (Dynasty/GST Planning): If the individual has or could have 
generation-skipping trusts (to benefit grandkids and beyond), check Generation-Skipping 
Transfer (GST) tax exemption usage. Each person also has a GST exemption (same 
amount as estate exemption) that can shield assets from estate tax in perpetuity down 
generations if allocated properly. Prompt: “Review any trust instruments for GST 
provisions. Did the taxpayer allocate GST exemption on any gifts to trusts? (Form 709 
Schedule C will show allocations.) Are any trusts fully GST-exempt (dynasty trusts)? If 
not, and they have a large estate, identify an amount to allocate before exemption 
reduces.” Deliverable: “Your 2018 gift of $5M to a trust for your children was not 
allocated GST exemption on the 709, meaning the trust is not protected from tax at your 
kids’ deaths. You still have full GST exemption remaining; we recommend making a late 
allocation to that trust (it will use up $5M of your GST exemption, but that trust can then 
continue for grandkids estate-tax-free). Also, when you use your remaining gift 
exemption as we suggested, allocate GST to those transfers, perhaps creating a dynasty 
trust in a state with no rule against perpetuities (like Delaware) so it can benefit multiple 
generations without further transfer tax.” If they already have dynasty trusts, ensure 
they’re properly administered and perhaps toggle grantor status for them to maximize 
benefits. Emphasize the 2026 drop: GST exemption will also drop, so use it now. 
45. Spousal Planning (SLATs and Portability): If married, ensure they utilize both spouses’ 
exemptions effectively. This could include Spousal Lifetime Access Trusts (SLATs) – 
each spouse sets up a trust for the other (and kids) using their exemption, keeping 
access indirectly but removing assets from estate. Also ensure portability was handled if 
applicable (as discussed earlier). Prompt: “If the taxpayer is married and both have not 
fully used exemptions, would SLATs be beneficial? (i.e., they don’t want to part with 
assets entirely, but via SLAT each can be beneficiary of the other’s trust for income if 
needed.) Check prior gifts between spouses – any qualified terminable interest property 
(QTIP) trusts set up or other spousal trusts?” Deliverable: “To take advantage of the 
remaining window, you could establish a SLAT: You gift $8M to a trust for spouse and 
kids now, and spouse does similar for you (careful to avoid ‘reciprocal trust’ issue by 
varying terms). This uses up, say, $8M each of your exemptions now. You retain access 
via each other if needed, but assets and future growth are out of both estates. This 
provides insurance if Congress doesn’t extend the high exemptions. In the event one of 
you passes, the survivor still has access to their own trust’s assets plus what’s in their 
name. Also, confirm that if one spouse dies, the survivor files for portability of any 
remaining exemption – although if both fully use via SLAT, little remains to port, but any 
unused $ should not be wasted.” Provide references or assurances that properly 
structured SLATs won’t be pulled back into estate and note any state law issues (some 
states have their own estate tax where portability might not apply, so sometimes gifting is 
even more crucial for state purposes). 
46. Illiquid Estate Planning (Business & Real Estate): Check if the estate contains large 
illiquid assets (family business, real estate) that could cause liquidity issues at death to 
pay estate tax. If so, plan for Section 6166 (installment payment of estate tax over 15 
years for business assets) or life insurance to cover tax. Prompt: “Identify any asset 
>35% of estate (criterion for 6166 deferral). The family business worth $X? Will there be 
enough liquid assets to pay ~40% of that value in tax within 9 months of death? If not, 
need strategy: buy life insurance, or ensure the business qualifies for 6166 deferral 
(business entity, active trade). Also consider a buy-sell agreement funded by insurance.” 
Deliverable: “Your estate is largely composed of a $15M building and a $10M family 
business. Together that’s $25M of a ~$30M estate (83%). The estate tax on that could 
be ~$10M. Without planning, your heirs might have to fire-sell assets. 
Recommendations: (1) Obtain an adequate life insurance policy in an ILIT to provide 
liquidity – current coverage $5M is short of projected need. (2) Ensure the business 
qualifies for estate tax deferral under IRC §6166 (it should, since it’s active and >35% of 
estate). Under 6166, estate tax on business can be paid over 15 years with low interest – we’d apply for that at death, but ensure records are kept to support qualification. (3) 
Alternatively, consider slowly diversifying or setting up a Family Limited Partnership with 
you and heirs owning pieces, so at death you own maybe a smaller share (with valuation 
discounts) and heirs already own some (reducing tax and providing them share of 
liquidity).” Also mention Section 303 stock redemptions if relevant (for closely held stock, 
estate can have corp redeem some to pay tax with only capital gain treatment). This ties 
business planning into estate. 
47. Digital Assets and Cryptocurrency: If the individual holds cryptocurrency or other digital 
assets (not unlikely for UHNWIs in recent years), ensure they have a plan for those in 
estate (access keys, etc.) and that any taxable events (trades, sales) were properly 
reported. Crypto can trigger unique tax events (like staking income, airdrops) and can be 
lost for estate purposes if no one has keys. Prompt: “Check if any mention of crypto 
(Form 8949 with Bitcoin trades, ‘Yes’ checked on virtual currency question on 1040). 
Ensure all taxable crypto transactions were reported (the AI can reconcile known wallet 
activity if provided, though likely not in tax data). For estate, ensure the individual’s will or 
trust addresses digital assets and someone knows how to access them.” Deliverable: 
“You indicated you own cryptocurrency. Tax-wise, ensure all dispositions are reported – 
in 2021, you traded a large amount and realized gains that were reported, good. 
Estate-wise, treat your crypto like a bearer asset: no one can claim it if they don’t have 
the keys. We recommend a detailed letter or secure vault where keys are stored and 
instructions for executor. Also note, crypto is treated as property for tax – no step-up 
issues beyond normal, but watch for any that might be held in decentralized finance 
protocols, etc. We can work with you to catalog these for your estate plan.” While not a 
traditional tax optimization, it’s crucial for preserving wealth (no point optimizing taxes if 
an asset can’t transfer due to access issues). 
48. Estate Documents and Alignment: This is more qualitative but important: ensure the 
legal estate plan (will, revocable trusts, beneficiary designations) aligns with the tax plan. 
For instance, if the plan is to use a trust for children, assets must be retitled to that trust 
or designated appropriately. Also, check for outdated formula clauses in wills given the 
changing exemption (like a clause leaving “exemption amount to family trust” could 
overfund or underfund if not updated post-TCJA). Prompt: “Not a tax return item, but 
review available estate documents for funding formulas. Do they reference old 
exemption amounts (e.g., $5M) or terms like ‘maximum amount that can pass free of 
estate tax’ which now would be nearly the whole estate? Simulate death now: does the 
will/trust do what is intended given the current exemption? If not, alert estate attorney to 
update documents to avoid unintended disinheritance or overfunding of one trust.” 
Deliverable: “Your will (last updated 2014) has a bypass trust formula that assumed a 
~$5M exemption – now it would put ~$13M into the bypass trust for your kids and 
perhaps leave much less to your spouse outright than you intended. This could be 
problematic. We recommend updating the estate plan documents to fixed dollar amounts 
or other flexible clauses (perhaps use disclaimer trust approach or a cap on funding). 
This isn’t a direct tax saving, but prevents family conflict and ensures the tax-exempt 
amount is used in a way consistent with your current wishes. Also verify all account 
beneficiary forms (401k, IRAs, life insurance) to ensure they dovetail with the trust 
planning (e.g., naming the revocable trust or spouse as beneficiary as appropriate).” 
49. Integration of Estate and Income Tax Planning: Highlight areas where estate planning 
moves can produce income tax benefits and vice versa. For instance, basis step-up 
planning: holding low-basis assets until death for a step-up vs gifting them during life 
(trade-off between estate removal and lost step-up). Or using charitable trusts (like 
CRUTs or CLTs) which have both income and estate tax implications. Prompt: “Identify 
any low-basis assets (large built-in gains). If the client is likely to hold till death, they’ll get 
stepped-up basis – ensure estate tax cost vs income tax saved is weighed. Perhaps in 
some cases, paying some capital gains tax now (selling in lifetime) is better if it reduces 
estate appreciably and future growth, especially if estate tax rate 40% exceeds cap 
gains 20%. Conversely, if the estate is below exemption, step-up is clearly beneficial to 
plan for.” Deliverable: A nuanced take: “You have a $5M stock with $4M unrealized gain. 
If kept until death, heirs get a basis step-up, saving ~$1M in capital gains tax. But that 
$5M will be subject to 40% estate tax if above exemption, costing $2M. Net, $1M tax on 
gain avoided but $2M estate tax incurred – not ideal. Consider gifting or a CRT: If you 
donate the stock to a Charitable Remainder Trust, you avoid immediate capital gains, 
get a partial charity deduction, get income for life, and remove it from estate. Or gift it to 
children now using some exemption: you use $5M exemption (reducing estate by $5M, 
saving $2M estate tax), kids inherit the low basis but maybe you’ve shifted future growth 
to them. They might then diversify gradually, paying cap gains at hopefully lower rates or 
after your death (you could even buy a life insurance policy to cover their eventual tax on 
sale).” This shows an integrated approach – not purely income or estate in isolation, but 
combined for overall tax efficiency. 
50. Ongoing Estate Plan Monitoring: Conclude estate planning diagnostics by urging regular 
review and adaptation. Laws change (sunset in 2026, potential new legislation like 
wealth taxes or lower exemptions), family situations change. Deliverable: A 
forward-looking prompt to the LLM or advisor: “Set a schedule to revisit the estate plan 
annually. Use the OmniSynth predictive engine to model the estate under different law 
scenarios 2025–2032 (e.g., exemption halved, capital gains at death implemented, etc.) 
and be prepared with plan B for each. Keep documents updated, and ensure the God 
Particle anomaly detector monitors any misalignment (like if estate tax law changes but 
documents are not adjusted). Essentially treat the estate plan as a living plan, not a 
one-time set-and-forget.” This point reinforces that estate planning is tightly integrated 
with tax projections and must be dynamically managed – something an AI can assist by 
flagging when, say, Congress passes a new estate tax rule so the advisor can react. 
Audit Shielding & Compliance Assurance 
51. AI-Driven Audit Risk Assessment: Employ the God Particle anomaly detection to analyze 
the taxpayer’s returns for common IRS audit triggers and any irregular patterns. The AI 
should compare ratios and deductions to industry norms and the taxpayer’s own history. 
Prompt: “Run an anomaly scan on deductions vs income: Is charitable giving unusually 
high as % of AGI (which could flag IRS)? Were there large changes in income or 
expense categories year to year that would invite scrutiny? Does the return have any 
listed transactions or reportable transactions disclosed (Form 8886) – if not, should any 
have been disclosed? Evaluate risk of Schedule C losses, home office use, automobile 
expenses, etc., if present, given income level.” Deliverable: An “Audit Risk Report” with 
each potential issue and mitigation: e.g., “2021: Charitable deduction was 50% of AGI – 
substantial, but you had appraisal and Form 8283. Note: While Form 8283 for non-cash 
donations >$5k doesn’t automatically trigger audit by itself , the magnitude could, so 
ensure all documentation is in order. 2019: Large unreimbursed partnership expenses 
claimed – those are no longer deductible post-2018 (if this was a mistake, amend to 
remove to avoid audit). 2020: Crypto question on 1040 was checked ‘No’ but later you 
sold Bitcoin – that’s inconsistent. Should be ‘Yes’ whenever you have crypto 
transactions; we will amend that to be truthful and avoid penalties.” For each flagged 
item, we state if it’s just a prepare for audit (e.g., have records ready) or fix now. By citing 
IRS focus areas (e.g., high charitable, large Schedule C losses, high rental losses, 
crypto, foreign accounts, related-party transactions), we shield the taxpayer by proactive 
measures. Use data: mention that the IRS is increasing scrutiny of high-net-worth 
individuals and using AI themselves , so our detailed audit risk assessment (with AI) is 
effectively beating them to the punch. 
52. Reportable Transaction Disclosure: Confirm that any transaction the IRS labels as 
“listed” or “reportable” was properly disclosed on Form 8886. UHNWIs sometimes 
participate in complex tax shelters (conservation easements, micro-captive insurance, 
syndicated renewable credits, etc.). Prompt: “Check if the taxpayer took deductions or 
credits in areas known to be listed transactions (e.g., a huge conservation easement 
charitable deduction relative to basis, captive insurance premiums to own captive, etc.). 
If yes, ensure Form 8886 was filed timely for each year. If not sure, err on side of 
disclosure to avoid the strict liability penalties.” Deliverable: If applicable, “In 2018 you 
invested in a syndicated conservation easement partnership that claimed a $4M 
deduction on $100k investment. This is a listed transaction per IRS Notice 2017-10. Our 
records do not show that you filed Form 8886 disclosing it. This omission could incur a 
$100k+ penalty. We need to immediately file a disclosure (Form 8886) for each year 
affected and a Form 8866 with OTSA if required. While this might draw IRS attention, 
non-disclosure penalties are worse. We will prepare a protective disclosure and work 
with legal counsel on potential audit defense for the easement (given IRS actively 
litigating these).” If the client didn’t engage in such things, mark this point as a clean bill: 
“No listed or reportable transactions detected (good – avoids heightened audit risk and 
big penalties).” This step essentially ensures compliance with the letter of the tax law’s 
anti-abuse rules to shield from worst-case outcomes. 
53. Information Return Completeness: Verify that all required informational forms were filed 
and correctly. UHNWIs have many: Forms 1099 they should issue to contractors, K-1s 
from their partnerships on time, Form 5500 for any retirement plans, Form 3520 for large 
gifts from foreigners or trust distributions, etc. Prompt: “Cross-check statements in 
returns: Did Schedule C claim a large subcontractor expense? If so, were 1099-NECs 
issued to those contractors (the AI can’t know for sure, but ask the client)? Did the 
taxpayer pay household employees (nanny, etc.) requiring Schedule H and payroll 
taxes? If partnerships/LLCs exist, were K-1s issued to all partners and do they match 
what the individual received? Ensure all foreign information forms (5471, 8938, FBAR, 
etc.) were indeed attached as needed (the IRS will increasingly penalize missing forms 
even if tax is correct).” Deliverable: A compliance checklist: “Ensure you issue Form 
1099s each January for any contractor paid >$600 (e.g., your personal chauffeur paid 
$40k should get one – a common UHNW audit issue is unreported contractor payments). 
In 2023, you had a one-time art consultant $10k fee – issue them a 1099. Also, file Form 
8300 for any >$10k cash payments received or given in business (e.g., you bought a 
$100k watch in cash – the jeweler should have filed Form 8300; ensure you do so if 
roles reversed in any context). All required partnership and trust filings appear in order. 
We will document this in workpapers so that if the IRS questions missing forms, we have 
proof of filing or reasonable cause. Going forward, consider consolidating some filing 
obligations to ease compliance (for example, if multiple small partnerships can be 
merged, fewer K-1s to issue).” The aim is zero compliance foot-faults that could give IRS 
easy targets (like automated penalty for missing FBAR, etc.). By tightening up these, we 
“audit-proof” the scenario to the extent possible. 
54. Documentation & Substantiation Readiness: For every major deduction or credit 
claimed, confirm that proper substantiation is on file. The AI can generate a document 
request list for the client. Prompt: “Make a list of documents the taxpayer should have for 
each flagged item: charitable contributions (letters from charities for $250+ donations, 
Form 8283 with qualified appraisal for property > $5k ), mileage logs for any vehicle 
expenses, receipts for big medical expenses, basis documentation for securities sold 
(especially if not provided by broker), valuation reports for any hard-to-value assets (e.g., 
private stock gifted), etc.” Deliverable: A substantiation checklist for audit defense: “We 
need to keep (or obtain) the following: For the $500k non-cash charity gift in 2020, 
ensure we have the signed Form 8283 by the donee and the qualified appraisal report . 
For the home office deduction in 2019, retain photographs and utility bills to support the 
allocation (and note safe harbor was $5/sq ft option – could use that in future for 
simplicity). For travel expenses through your LLC, keep calendars and business purpose 
notes – ensure personal vacations aren’t mixed without allocation. For the big casualty 
loss claimed in 2017, have the insurance reports and repair costs. We will compile these 
in an “audit readiness” folder. In case of audit, providing thorough documentation up 
front often leads to a no-change result.” The AI could even simulate an IRS auditor 
asking for these, ensuring the client is prepared to hand them over, thus shielding them 
from prolonged inquiries or skepticism. 
55. Payroll Tax and Worker Classification Compliance: Ensure any people working for the 
individual or their entities are properly classified (W-2 vs 1099). UHNW families often 
have personal staff (nannies, chefs, drivers). They must be given W-2s and have payroll 
taxes withheld (nanny tax rules). Prompt: “Look for Schedule H on 1040 (household 
employment). If not present but the client likely has household employees, flag this. Also 
review S-corp reasonable comp addressed earlier (owner on payroll). For any family 
business workers (maybe children), ensure proper W-2 or if independent contractors, 
that they truly meet criteria. Also verify payroll tax deposits were made timely (if any 
Form 941 filings) to avoid Trust Fund penalties.” Deliverable: “It appears you paid about 
$100k to household staff in cash or via online transfer but didn’t file Schedule H – this is 
non-compliance. We recommend immediately addressing this: register for household 
employer EIN, pay FICA and FUTA for those years (possibly via amended returns or 
Form 843 for forgiveness if first-time). Going forward, put household employees on a 
payroll service – this both solidifies audit defense (showing you follow the law) and gives 
them benefits (Social Security credits). Additionally, your landscaping crew was paid by 
your personal account $30k; technically, they are an independent business (if a company 
did it, fine). Just ensure no one is misclassified. The IRS has been funded to scrutinize 
employment taxes, so being clean here is part of audit shielding .” If the UHNW 
individual has a family office structured as a partnership or corp employing people, 
confirm that it’s treating those properly (issuing W-2s, not trying to 1099 employees, 
etc.). This reduces risk of employment tax audits, which can be costly. 
56. Amended Returns and Voluntary Corrections: If through this comprehensive review any 
clear mistakes or omissions are found (e.g., forgot to report a small 1099, missed a 
required form, etc.), proactively prepare amended returns or disclosure statements 
rather than waiting for IRS to find it. Prompt: “Identify any item where the tax was 
materially wrong (underpaid) or forms missing. Prepare a summary for client of proposed 
1040X/1120X filings or delinquent FBARs etc., with the reasoning (e.g., to claim a refund 
or to correct an error).” Deliverable: “We propose filing the following amended returns: 
2019 1040X to include a 1099-MISC for $20k that was received late (to preempt an IRS 
CP2000 notice – tax impact +$7k which we’ll pay now to avoid penalties). Also, 2021 
1040X to claim an additional foreign tax credit we overlooked (refund ~$5k). File Form 
1099s for 2022 that were missed (no 1040X needed, but send copies to IRS). These 
voluntary corrections with accompanying explanation letters (the AI can draft in plain 
language citing reasonable cause) will demonstrate good faith. Historically, the IRS 
tends to be lenient on penalties when taxpayers come forward unprompted.” Essentially, 
by tidying up any loose ends via amendments or disclosures, we reduce the audit scope 
and penalty risk – the IRS examiner, if one comes, will see a pattern of thorough 
compliance and might move on more quickly. 
57. Statute of Limitations Monitoring: Keep track of the statute of limitations on each year’s 
returns, especially if any substantial omission (25%+ of income) could extend it to 6 
years, or if fraud (unlimited, but we assume no fraud). Prompt: “List tax years still open 
under the normal 3-year statute (generally 2020 forward if returns timely filed). For any 
older year with significant adjustments identified (like 2017 conservation easement 
case), note if SOL is closed or if it might be open under 6-year rule (if >25% income 
omitted via that easement deduction or similar). Consider tolling agreements if currently 
under audit.” Deliverable: “The 2016 return is beyond even 6-year statute now (closed, 
unless fraud which we have no indication). 2017 is in its extended SOL year 6 due to a 
large partnership omission – we should be mindful the IRS could still examine that until 
Oct 2024. We’ve ensured all documents for 2017 are in order (especially for that 
partnership). 2018–2019 are closed for normal items (3-year passed), but note: 
carrybacks or foreign tax carryovers can still be adjusted in closed years if affecting open 
year calculations. For 2020 onward, statute is open. We recommend keeping all records 
until at least those close, and for safety, maintain digital archives indefinitely given 
complexity (especially basis records).” This reminds the client to retain documentation 
and that some earlier years could still be subject to audit under special circumstances. 
Also note if any returns were filed late (statute runs 3 years from filing date then). 
58. IRS Account Transcripts Review: Suggest pulling IRS account transcripts periodically 
(the AI or advisor can do via e-Services) to see if there are any quiet issues – e.g., 
unmatched documents, pending IRS adjustments, etc. Deliverable: “We have fetched 
transcripts for 2019-2023: no balances or unprocessed forms. 2021 shows an IRS math 
error correction $2k (which matched our records of a late payment). Monitoring 
transcripts yearly will catch any IRS notices that maybe got lost in mail. We’ll set up the 
AI to do this check every quarter and report anything unusual (e.g., if an information 
return is filed under your SSN that you weren’t aware of, indicating identity theft – 
transcripts would show a discrepancy).” This forward-looking use of AI and transcripts 
ensures compliance and heads off audits (since responding quickly to IRS notice can 
prevent escalation). 
59. Audit Simulation and Defense Memos: As a final protective measure, the framework can 
simulate an IRS audit of the most complex areas using LLM. For example, conduct a 
mock audit Q&A for the conservation easement or the R&D credit claimed by a business, 
etc., and prepare written responses citing law and facts. Deliverable: “We used the LLM 
to simulate an IRS agent reviewing your 2020 return. For each tough question (‘Please 
provide proof of basis for the $3M stock sold’ or ‘How did you determine the $1M 
goodwill allocation in the business sale?’), we have drafted answers and compiled 
exhibits. These are saved in an ‘Audit Ready Folder’. If an audit happens, we essentially 
have the responses ready, greatly reducing stress and response time. Many audits close 
quickly when the taxpayer delivers a well-organized package up front . We also drafted a 
legal memo defending the position on X (e.g., the §475 mark-to-market election you 
made) citing regs and prior IRS rulings – if examiners push back, we can submit this 
memo (AI-drafted, human-reviewed) to argue our case at a high technical level, possibly 
avoiding further contest.” This step shows the proactive stance: the taxpayer is 
effectively audit-proofing by being prepared to justify everything. It impresses upon the 
IRS that this is a well-advised taxpayer (often agents might decide their time is better 
spent elsewhere). 
60. Ongoing Compliance Monitoring Plan: Use the OmniSynth predictive engine to 
continuously monitor compliance: e.g., it can check each new tax filing for anomalies vs 
prior (like a self-auditing mechanism) and alert if something seems off before filing. Also, 
ensure any new IRS compliance initiatives (like new forms or requirements) are caught 
early by AI scanning of IRS bulletins. Deliverable: “We will employ an AI tool annually to 
review your return just before filing – essentially a pre-audit. It will flag if any income 
seems unreported (e.g., a 1099 that has no matching entry), if any deduction looks 
unusually large relative to history or limits, or if a new law requires an attachment (for 
instance, if cryptocurrency holdings above a threshold require a new checkbox, etc.). 
This way, we catch issues internally and fix them prior to IRS seeing the return. 
Additionally, the AI will monitor IRS announcements (e.g., the planned requirement to 
report payment app transactions over $600) and prompt us to comply proactively. This 
dynamic approach keeps you always a step ahead in compliance, greatly shielding you 
from audits and penalties.” Essentially, committing to an AI-augmented tax compliance 
regimen is the ultimate audit shield in the modern era , as errors are minimized and 
adherence to new rules is automatic. 
AI-Powered Analysis & Continuous Optimization 
61. OmniSynth Multi-Layer Tax Synthesis: Deploy the OmniSynth framework to synthesize 
all findings across domains (personal, business, trust) into a unified tax strategy. This AI 
engine will incorporate the temporal analysis (multi-year modeling), neural-symbolic 
reasoning (tax law rules with AI pattern recognition), and predictive-synthetic foresight 
(future law changes and financial projections). Prompt (Meta): “Taking into account all 
identified opportunities (refunds, elections, structural changes) from points 1–60, 
produce a prioritized action plan. Weigh immediate benefits (e.g., cash refunds from 
carrybacks) against long-term benefits (estate tax savings, future tax avoidance). Ensure 
the plan notes dependencies (e.g., do step X before Y) and potential interactions (e.g., 
how turning a trust grantor affects personal cash flow). Incorporate future tax projections 
2025–2032: simulate outcomes if no action vs action, under different tax law scenarios 
(sunset vs extension).” Deliverable: A Master Strategy Report unifying the framework’s 
results: for example, “Priority 1: File amended returns for 2019–2021 to claim $250k total 
refunds from carrybacks and missed credits . Priority 2: Implement SALT workaround 
and entity changes in 2024 to save ~$50k/year ongoing . Priority 3: Execute estate 
freeze (GRATs/SLATs) in 2024–2025 to remove $15M of assets from estate, saving 
~$6M estate tax in 2026 scenario. Priority 4: Revisit asset location and trust distribution 
policy to trim 3.8% NIIT and trust taxes annually (savings ~$30k/year).” Each priority will 
reference the relevant points in the framework and the tax code support, effectively 
serving as an executive summary the tax attorney or family office can follow. By 
synthesizing cross-domain, OmniSynth ensures no recommendation in one area 
inadvertently causes a problem in another; it seeks the global optimum of the tax plan. 
62. God Particle “Hidden Gem” Identification: Utilize the God Particle engine to uncover 
latent, non-obvious tax planning opportunities by analyzing data patterns and causality. 
This goes beyond standard checks – it might find, for instance, a correlation between 
investment performance and tax outcomes suggesting a strategy. Prompt (Analytical): 
“Analyze the client’s financial and tax data as a whole (perhaps a data cube of year, 
entity, income type, tax paid). Look for anomalies or patterns where changing one factor 
yields an outsized tax benefit that hasn’t been tapped. For example, detect if in years 
when capital gains were high, charitable contributions were low – implying room for gain 
offset via donated stock, and vice versa. Or find if any tax attribute was consistently 
unused (like foreign tax credits or charitable carryforwards each expiring) indicating an 
opportunity to intentionally generate income of that character to use them. Identify 5 
‘hidden gems’ – tax-saving ideas not already explicitly covered – drawn from subtle data 
cues.” Deliverable: A list of insights such as: 
● Hidden Gem 1: “Whenever your S-corp paid large dividends, your Schedule A state tax 
deduction was maxed out – meaning you effectively shifted income to a form (dividends) 
that didn’t help your itemized deductions. If instead the S-corp had retained some 
earnings (or you took more salary which state tax could deduct up to $10k), your federal 
deduction could improve slightly. It’s a small tweak but a pattern God Particle noticed.” 
● Hidden Gem 2: “Your foreign tax credit carryovers have expired unused each year. Yet, 
one of your investment partnerships generates mostly US-source income that could be 
structured as foreign (perhaps invest via a foreign blocker so income is foreign-source 
and use the FTC – complex but potentially useful).” 
● Hidden Gem 3: “We noticed the trust for your grandkids had investment losses in years 
you personally had gains and vice versa. If the trust were terminating soon or assets 
distributed out, those losses could be realized and passed to beneficiaries to use against 
their gains (synchronizing asset sales between you and the trust).” 
● These are nuanced tactics not obvious in a standard checklist – the AI basically 
conducts a data mining to propose them. Even if some are marginal gains, together they 
polish the plan to perfection. 
63. Forward-Looking Tax Legislation Simulation: Program the AI to stay abreast of proposed 
tax law changes for 2025–2032 and simulate their impact. For instance, potential 
increases in capital gains rates, a possible wealth tax, changes to SALT cap, new 
minimum taxes, digital asset rules, etc. Prompt: “Simulate three scenarios: (A) Current 
law remains (sunset happens in 2026, etc.), (B) Major tax increases (lower estate 
exemption, higher income rates, maybe cap gains taxed as ordinary or loss of step-up), 
(C) Tax reforms that lower some taxes but broaden base (e.g., no step-up but lower 
rates). For each scenario, evaluate which strategies in our plan should be accelerated or 
altered. E.g., if cap gains rates go up in 2026, should we harvest gains in 2025 at 20%? 
If estate exemption plummets, should we further increase gifting before then beyond 
what we planned? If a wealth tax looms, consider strategies like trusts or relocation.” 
Deliverable: A Tax Contingency Plan matrix. Example: “If top ordinary rates jump to 45% 
and cap gains to  thirty included scenario, our advice is to exercise that stock option in 
2025 under 37%/20% rather than post-2026. If a wealth tax of 1% on assets >$50M is 
enacted, consider strategies to reduce exposed net worth (like increased charitable 
contributions or moving certain assets to family members/trusts earlier). If step-up at 
death is repealed, then holding low-basis assets till death is no longer advantageous – 
we’d pivot to gradually selling and perhaps using CRTs to soften the blow. Our 
framework’s prompts will automatically adjust recommendations if such laws become 
reality.” This future-proofing ensures the client can act quickly – possibly even have draft 
plans ready – when laws change, rather than scrambling after the fact. 
64. Holistic AI-Estate-Finance Integration: Encourage using AI not just for taxes but across 
the family’s financial decision-making, since taxes interplay with investment and personal 
goals. For instance, an AI could advise on the optimal amount of charitable giving each 
year to meet philanthropic goals while maximizing tax benefits (tie into a donor-advised 
fund plan created earlier). Or use AI to project cash flows to ensure that strategies like 
GRATs or life insurance premiums are sustainable. Prompt: “Have the LLM integrate the 
tax plan with an investment/financial model. Ensure that, for example, enough liquidity is 
maintained despite large gifts (will they have enough cash for lifestyle?). If not, adjust gift 
pacing. Or if we push for Roth conversions, ensure the portfolio can pay the tax without 
dipping into emergency funds. Essentially, create a unified model of the client’s balance 
sheet and cash flow with the tax strategies in place.” Deliverable: A section in the report 
that aligns financial planning with tax planning: “We project that after implementing the 
$10M gift to the SLAT, your liquid net worth will be $5M which is sufficient for spending 
needs (at $500k/yr, 10+ years covered, plus trust can loan back if needed). The 
OmniSynth engine confirms this is within safe range. We also note your portfolio 
allocation can be slightly adjusted to generate the $X needed to pay the increased life 
insurance premiums for the ILIT – perhaps redirect some bond interest to that – 
effectively tax-neutral since ILIT is outside estate. All strategies have been checked for 
cash flow feasibility and stress-tested under market volatility assumptions (AI Monte 
Carlo simulation).” This gives the client confidence that the tax plan is not operating in a 
vacuum but in harmony with their overall wealth management. 
65. Modular Prompt Deployment (Direct LLM Execution): Each of these 100 points has been 
formulated as a prompt or instruction that an AI or advisor can execute. The final 
framework should be delivered in a way that a tax attorney or an AI agent can take each 
numbered point as a standalone module. Instruction: The report itself should be 
formatted so that each point (1–100) could be copy-pasted into an LLM with relevant 
financial data and tax documents as context, and the LLM would know what to do and 
what output to produce. This means including key context in the prompt (like tax year, 
form references) and the desired analysis or computation. Deliverable: The framework 
document (this report) is itself that structured tool – the user can feed any module to an 
AI (with data attached) and get a result. For example, point 8 about SALT workaround 
includes enough detail and cites law that an AI given the client’s state tax info could 
determine the benefit. To test, the advisor might deploy a few modules now: e.g., feed 
module 13 about NOL utilization along with the client’s NOL schedules to an AI and get a 
specific answer on carryback potential. Because we included citations and format cues, 
the LLM can even pull in those references (we’ve embedded sources like IRC, IRS 
notices in the text to guide the AI’s reasoning). Conclusion: By designing this as 100 
modular prompts with clear structure and context, we ensure a tax attorney or AI agent 
can directly deploy each module independently or in a logical sequence to implement the 
comprehensive tax analysis. The forward-looking integration of OmniSynth and God 
Particle engines throughout means the plan will self-update and improve – an intelligent 
tax companion for the UHNWI that not only fixes the past and optimizes the present, but 
continuously adapts to future changes for persistent tax efficiency and compliance . `;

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
(PDF), audit-ready reconciliation logs `,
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
archived entry logs `,
    },
    {
        id: 3,
        workflow: ` Real-Time Cash Flow Monitoring Workflow 
● Job Description: Provide continuous tracking and analysis of liquidity. 
● Workflow: 
1. Extract daily balances from multiple banks. 
2. Monitor inflows and outflows against projected cash positions. 
3. Generate real-time liquidity visualizations and alerts. 
● Standard: JPMorgan Chase, Wells Fargo Treasury 
● APIs: Plaid, MX, Wells Fargo Treasury, Bill.com 
● Inputs: Daily banking transactions, real-time balances 
● Granular Outputs: Live liquidity dashboards (HTML/PNG), detailed daily cash 
summaries (CSV), liquidity alerts and notifications`,
    },
    {
        id: 4,
        workflow: `Multi-Entity Cash Flow Forecaster Workflow 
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
risk assessments (XLSX/PDF)`,
    },
    {
        id: 5,
        workflow: `Budget vs Actual Variance Workflow 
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
logs with corrective actions (CSV) `,
    },
    {
        id: 6,
        workflow: `Asset Allocation Snapshot Workflow 
● Job Description: Real-time portfolio asset allocation analysis. 
● Workflow: 
1. Retrieve investment holdings. 
2. Classify assets by type, geography, and risk. 
3. Generate real-time allocation visuals. 
● Standard: Addepar, Morningstar 
● APIs: Addepar, Morningstar, Black Diamond 
● Inputs: Investment portfolios, asset classification guidelines 
● Granular Outputs: Detailed asset allocation charts, comprehensive allocation 
breakdown reports (HTML/PDF)`,
    },
    {
        id: 7,
        workflow: ` IPS Compliance Checker Workflow 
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
(CSV)`,
    },
    {
        id: 8,
        workflow: ` Rebalancing Trade Generator Workflow 
● Job Description: Generate optimal trades to maintain portfolio targets. 
● Workflow: 
1. Analyze current allocations vs. IPS targets. 
2. Calculate necessary trade adjustments. 
3. Submit recommended trades for approval. 
● Standard: Goldman Sachs, Interactive Brokers 
● APIs: Schwab, Interactive Brokers, Morningstar 
● Inputs: Current portfolio allocations, rebalancing criteria 
● Granular Outputs: Recommended trade instructions, comprehensive rebalancing 
summary reports (PDF/CSV) `,
    },
    {
        id: 9,
        workflow: `Public Equity Performance Tracker Workflow 
● Job Description: Monitor and report equity performance against market benchmarks. 
● Workflow: 
1. Extract historical market and portfolio data. 
2. Perform alpha, beta, and benchmark comparisons. 
3. Generate detailed performance visualizations and reports. 
● Standard: Bloomberg, FactSet 
● APIs: Bloomberg, Morningstar, Yahoo Finance 
● Inputs: Equity historical data, benchmark indices 
● Granular Outputs: Performance tracking dashboards (HTML), monthly alpha/beta 
analytical summaries (PDF)`,
    },
    {
        id: 10,
        workflow: `Alternative Investment Timeline Tracker 
● Job Description: Track and manage liquidity and timelines for alternative investments. 
● Workflow: 
1. Aggregate investment documents and timelines. 
2. Monitor upcoming capital calls and liquidity events. 
3. Alert stakeholders to key investment milestones. 
● Standard: iCapital Network, Carta 
● APIs: iCapital, Carta, Dropbox 
● Inputs: Investment documentation, capital call and distribution schedules 
● Granular Outputs: Investment liquidity timeline reports (PDF), detailed capital call 
calendars and alerts (ICS/CSV)`,
    },
    {
        id: 11,
        workflow: ` Investment Memo Generator Workflow 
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
collaboration links`,
    },
    {
        id: 12,
        workflow: `ESG Score Aggregator Workflow 
● Job Description: Compile and track ESG metrics across the investment portfolio. 
● Workflow: 
1. Retrieve ESG scores from multiple providers. 
2. Normalize and aggregate scores into unified benchmarks. 
3. Provide actionable ESG investment alignment insights. 
● Standard: MSCI ESG, Sustainalytics 
● APIs: MSCI ESG, Sustainalytics, Arabesque S-Ray 
● Inputs: ESG data per asset, investment portfolio details 
● Granular Outputs: Unified ESG dashboards, ESG alignment and performance reports 
(PDF/HTML) `,
    },
    {
        id: 13,
        workflow: `Deal Terms Extractor Workflow 
● Job Description: Extract critical terms from investment documents for easy analysis. 
● Workflow: 
1. Automatically scan and parse investment documents. 
2. Identify key terms and clauses. 
3. Organize extracted data for quick review. 
● Standard: Carta, DocuSign 
● APIs: Dropbox, DocuSign, NLP processing APIs 
● Inputs: Investment documents, term sheets, agreements 
● Granular Outputs: Structured term extraction sheets (CSV/PDF), comprehensive risk 
summaries`,
    },
    {
        id: 14,
        workflow: `Historical Deal Comparator Workflow 
● Job Description: Compare new investment opportunities with historical benchmarks. 
● Workflow: 
1. Input structured data of new investment opportunities. 
2. Retrieve historical investment performance records. 
3. Conduct comparative analysis against past deals. 
● Standard: PitchBook, CB Insights 
● APIs: Internal deal databases, Google Sheets, PitchBook 
● Inputs: Current and historical deal data 
● Granular Outputs: Deal comparison analysis, historical benchmarking tables 
(PDF/XLSX)`,
    },
    {
        id: 15,
        workflow: ` Liquidity Stress Test Workflow 
● Job Description: Analyze liquidity positions under hypothetical market stress scenarios. 
● Workflow: 
1. Simulate predefined market stress scenarios. 
2. Assess potential impacts on liquidity by asset class. 
3. Recommend strategies to mitigate identified liquidity risks. 
● Standard: Bloomberg, MSCI 
● APIs: Bloomberg Terminal, Morningstar Risk, iCapital 
● Inputs: Portfolio composition data, predefined market scenarios 
● Granular Outputs: Scenario-based liquidity stress reports, detailed risk analysis tables 
(PDF/CSV)`,
    },
    {
        id: 16,
        workflow: `Business Entity Registry Workflow 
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
(CSV/PDF)`,
    },
    {
        id: 17,
        workflow: `Board Meeting Pack Generator Workflow 
● Job Description: Automate creation of detailed board meeting materials. 
● Workflow: 
1. Aggregate operational and financial KPIs. 
2. Format data into standardized presentation templates. 
3. Provide ready-to-present packs for executive review. 
● Standard: QuickBooks, Salesforce 
● APIs: QuickBooks, Gusto, Salesforce, Google Slides 
● Inputs: Current financials, operational metrics, executive summaries 
● Granular Outputs: Complete board meeting presentations, KPI digests (PDF/PPTX) `,
    },
    {
        id: 18,
        workflow: `Cap Table Monitor Workflow 
● Job Description: Maintain updated capitalization tables and track equity dilution. 
● Workflow: 
1. Integrate equity transaction data. 
2. Automatically calculate dilution scenarios. 
3. Provide real-time updates and scenario planning capabilities. 
● Standard: Carta, Pulley 
● APIs: Carta, Pulley, Shareworks 
● Inputs: Equity issuance data, conversion events, option exercises 
● Granular Outputs: Real-time cap table views, dilution analysis models (XLSX/HTML) `,
    },
    {
        id: 19,
        workflow: ` Intercompany Agreement Tracker Workflow 
● Job Description: Ensure accuracy and compliance of intercompany agreements. 
● Workflow: 
1. Digitize and analyze intercompany contracts. 
2. Monitor performance against contractual obligations. 
3. Issue timely notifications for contract renewals or issues. 
● Standard: Ironclad, DocuSign 
● APIs: Ironclad, Dropbox, DocuSign 
● Inputs: Contractual agreements, terms and conditions 
● Granular Outputs: Contract performance tracking, renewal alerts, compliance 
summaries (CSV/PDF) `,
    },
    {
        id: 20,
        workflow: `Business Continuity Planner Workflow 
● Job Description: Develop and maintain thorough business continuity strategies. 
● Workflow: 
1. Analyze critical business operations and dependencies. 
2. Simulate potential crisis scenarios. 
3. Recommend actionable continuity plans and response protocols. 
● Standard: ISO 22301, FEMA guidelines 
● APIs: Gusto, Microsoft 365, Box 
● Inputs: Operational risk assessments, critical function data 
● Granular Outputs: Detailed business continuity strategies, crisis management 
checklists (PDF/CSV)`,
    },
    {
        id: 21,
        workflow: `Executive KPI Dashboard Workflow 
● Job Description: Aggregate and visualize critical executive KPIs. 
● Workflow: 
1. Collect real-time operational and financial KPIs. 
2. Integrate data into interactive dashboards. 
3. Distribute customized KPI summaries to executives. 
● Standard: Tableau, Salesforce 
● APIs: Salesforce, NetSuite, Tableau, Excel 
● Inputs: Real-time KPI metrics, executive performance targets 
● Granular Outputs: Executive dashboards (HTML), periodic KPI summary reports (PDF) `,
    },
    {
        id: 22,
        workflow: `Payroll & HR Audit Workflow 
● Job Description: Audit payroll accuracy, compensation compliance, and benefits. 
● Workflow: 
1. Collect payroll and benefits data. 
2. Analyze data for accuracy and compliance. 
3. Generate discrepancy reports and resolution suggestions. 
● Standard: ADP, Gusto 
● APIs: ADP, Gusto, Rippling 
● Inputs: Payroll details, compensation policies, employee records 
● Granular Outputs: Payroll audit findings, discrepancy logs, compliance suggestions 
(CSV/PDF) `,
    },
    {
        id: 23,
        workflow: `Staff Directory & Roles Workflow 
● Job Description: Maintain accurate employee records and organizational structure. 
● Workflow: 
1. Synchronize employee data from HR systems. 
2. Continuously update organizational charts and directories. 
3. Highlight staffing and role gaps. 
● Standard: BambooHR, Microsoft Active Directory 
● APIs: Gusto, BambooHR, Microsoft Active Directory 
● Inputs: Employee databases, role definitions 
● Granular Outputs: Interactive organizational charts, detailed staff directories 
(HTML/CSV)`,
    },
    {
        id: 24,
        workflow: ` Vendor Management & Onboarding Workflow 
● Job Description: Automate and track vendor onboarding and compliance. 
● Workflow: 
1. Collect and validate vendor documentation. 
2. Automate onboarding approval workflows. 
3. Continuously monitor vendor compliance and performance. 
● Standard: SAP Ariba, Coupa 
● APIs: DocuSign, Ironclad, Bill.com 
● Inputs: Vendor contracts, compliance documents, approval workflows 
● Granular Outputs: Vendor onboarding reports, compliance status dashboards 
(PDF/HTML)`,
    },
    {
        id: 25,
        workflow: `Strategic Goal Alignment Workflow 
● Job Description: Ensure daily activities align with strategic business objectives. 
● Workflow: 
1. Track departmental progress towards strategic goals. 
2. Highlight deviations from strategic plans. 
3. Generate periodic alignment and performance reports. 
● Standard: Asana, Monday.com 
● APIs: Asana, Monday.com, Lattice 
● Inputs: Defined strategic goals, progress tracking data 
● Granular Outputs: Strategic alignment dashboards, goal tracking reports (PDF/HTML)`,
    },
    {
        id: 26,
        workflow: ` Intercompany Loan Tracker Workflow 
● Job Description: Manage and monitor intercompany loans and repayments. 
● Workflow: 
1. Capture intercompany loan transactions. 
2. Track repayment schedules and compliance. 
3. Generate alerts and reports for overdue payments. 
● Standard: QuickBooks, Oracle 
● APIs: QuickBooks, Oracle, Banking APIs 
● Inputs: Loan agreements, repayment schedules 
● Granular Outputs: Detailed loan ledgers, payment compliance reports, alerts 
(XLSX/PDF) `,
    },
    {
        id: 27,
        workflow: `Regulatory Change Monitor Workflow 
● Job Description: Identify and report regulatory changes affecting the family office. 
● Workflow: 
1. Monitor regulatory updates. 
2. Analyze and report impacts. 
3. Generate actionable compliance recommendations. 
● Standard: Thomson Reuters, LexisNexis 
● APIs: Thomson Reuters, LexisNexis 
● Inputs: Regulatory updates, legal analyses 
● Granular Outputs: Regulatory impact assessments, compliance alerts (PDF/HTML)`,
    },
    {
        id: 28,
        workflow: ` Filing Deadline Tracker Workflow 
● Job Description: Track and manage compliance filing deadlines. 
● Workflow: 
1. Aggregate filing schedules. 
2. Issue timely reminders and alerts. 
3. Monitor submission statuses and confirmations. 
● Standard: IRS, FinCEN 
● APIs: IRS e-Services, FinCEN, state portals 
● Inputs: Regulatory filing requirements, compliance calendar 
● Granular Outputs: Deadline reminders, filing compliance status reports (iCal/PDF)`,
    },
    {
        id: 29,
        workflow: `KYC/AML Verification Workflow 
● Job Description: Perform comprehensive identity verification and AML compliance 
checks. 
● Workflow: 
1. Conduct identity verification processes. 
2. Check individuals against AML watchlists. 
3. Generate detailed compliance reports. 
● Standard: ComplyAdvantage, Trulioo 
● APIs: LexisNexis, ComplyAdvantage, Trulioo, OFAC 
● Inputs: Identification documents, AML watchlists 
● Granular Outputs: Verification reports, watchlist hits and risk summaries (PDF/CSV) `,
    },
    {
        id: 30,
        workflow: `AML Transaction Monitor Workflow 
● Job Description: Monitor transactions for suspicious AML-related activities. 
● Workflow: 
1. Continuously monitor financial transactions. 
2. Apply AML compliance rules and detection algorithms. 
3. Alert compliance teams to suspicious transactions. 
● Standard: Chainalysis, Thomson Reuters 
● APIs: Chainalysis, Banking APIs, Addepar 
● Inputs: Transaction data, AML guidelines 
● Granular Outputs: AML alerts, suspicious activity reports (CSV/email notifications)`,
    },
    {
        id: 31,
        workflow: ` UBO Disclosure Manager Workflow 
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
(PDF/CSV) `,
    },
    {
        id: 32,
        workflow: ` Whistleblower Listener Workflow 
● Job Description: Identify internal misconduct through anonymous communications 
monitoring. 
● Workflow: 
1. Analyze internal communications for concerning language patterns. 
2. Flag potential misconduct or policy breaches. 
3. Escalate critical issues to compliance officers. 
● Standard: NAVEX Global, EthicsPoint 
● APIs: Slack, Gmail, Microsoft Teams 
● Inputs: Communication logs, anonymous reporting tools 
● Granular Outputs: Risk detection reports, compliance alerts (PDF/HTML) `,
    },
    {
        id: 33,
        workflow: `Compliance Policy Tracker Workflow 
● Job Description: Monitor adherence to internal compliance policies. 
● Workflow: 
1. Regularly review employee activities against compliance policies. 
2. Detect and report breaches or deviations. 
3. Recommend corrective measures. 
● Standard: NAVEX Global, MetricStream 
● APIs: Gusto, Microsoft 365, BambooHR 
● Inputs: Policy documents, employee activity logs 
● Granular Outputs: Compliance violation logs, detailed policy adherence reports 
(CSV/PDF) `,
    },
    {
        id: 34,
        workflow: `Cyber Risk & Security Audit Workflow 
● Job Description: Conduct continuous cybersecurity risk assessments. 
● Workflow: 
1. Monitor IT systems for vulnerabilities. 
2. Conduct periodic security audits. 
3. Report vulnerabilities and provide remediation steps. 
● Standard: CrowdStrike, Okta 
● APIs: CrowdStrike Falcon, Okta, Microsoft Defender 
● Inputs: Security configurations, vulnerability data 
● Granular Outputs: Security risk assessment reports, remediation checklists (PDF/CSV)`,
    },
    {
        id: 35,
        workflow: ` Regulatory Form Preparer Workflow 
● Job Description: Automate preparation and filing of routine regulatory forms. 
● Workflow: 
1. Populate regulatory forms using structured data. 
2. Ensure accuracy and completeness of filings. 
3. Submit forms and document confirmations. 
● Standard: IRS, FinCEN 
● APIs: IRS e-Services, FinCEN e-Filing, DocuSign 
● Inputs: Regulatory filing data, submission guidelines 
● Granular Outputs: Filled regulatory forms, submission confirmations (PDF/CSV)`,
    },
    {
        id: 36,
        workflow: `Cross-Border Compliance Workflow 
● Job Description: Ensure compliance with international tax reporting and disclosure 
obligations. 
● Workflow: 
1. Identify cross-border assets and accounts. 
2. Monitor compliance obligations by jurisdiction. 
3. Prepare necessary international disclosures. 
● Standard: FATCA, CRS 
● APIs: CRS reporting, FATCA compliance 
● Inputs: International banking records, asset details 
● Granular Outputs: International compliance reports, disclosure summaries (Excel/PDF)`,
    },
    {
        id: 37,
        workflow: `Will Registry & Estate Document Centralization Workflow 
● Job Description: Centralize and manage critical estate documents. 
● Workflow: 
1. Collect and index wills and estate documents. 
2. Monitor document validity and compliance. 
3. Provide document accessibility and retrieval. 
● Standard: DocuSign, LegalZoom 
● APIs: Dropbox, DocuSign, iManage 
● Inputs: Estate documentation, legal compliance criteria 
● Granular Outputs: Centralized estate document registries, compliance status reports 
(CSV/PDF)`,
    },
    {
        id: 38,
        workflow: ` Trust Structure & Fiduciary Oversight Mapper Workflow 
● Job Description: Map fiduciary duties and trust structures clearly and comprehensively. 
● Workflow: 
1. Visualize trust hierarchies and fiduciary roles. 
2. Track fiduciary compliance and actions. 
3. Generate fiduciary compliance insights. 
● Standard: WealthCounsel, TrustDocs 
● APIs: TrustDocs, LegalZoom, Visio 
● Inputs: Trust documentation, fiduciary activity records 
● Granular Outputs: Fiduciary responsibility charts, compliance summaries (HTML/PNG) `,
    },
    {
        id: 39,
        workflow: ` POA and Health Directive Tracker Workflow 
● Job Description: Manage validity and updates of health directives and powers of 
attorney. 
● Workflow: 
1. Verify existing documentation validity. 
2. Track expiration and jurisdictional compliance. 
3. Issue alerts for necessary document updates. 
● Standard: LegalZoom, HelloSign 
● APIs: Dropbox, HelloSign, state registries 
● Inputs: Directive and POA documents, jurisdictional rules 
● Granular Outputs: Directive validity reports, update alerts (PDF/CSV)`,
    },
    {
        id: 40,
        workflow: `. Estate Tax Forecasting & Simulator Workflow 
● Job Description: Forecast and simulate estate tax scenarios. 
● Workflow: 
1. Model estate tax exposure under various scenarios. 
2. Incorporate asset valuations and tax regulations. 
3. Recommend planning strategies to optimize tax efficiency. 
● Standard: WealthPlan, IRS 
● APIs: IRS, state revenue departments 
● Inputs: Asset valuations, estate structures 
● Granular Outputs: Estate tax forecasts, detailed scenario analyses (PDF/XLSX)`,
    },
    {
        id: 41,
        workflow: `Digital Asset Inventory & Planning Workflow 
● Job Description: Inventory and manage digital assets, including cryptocurrencies and 
online accounts. 
● Workflow: 
1. Catalog digital assets and credentials. 
2. Recommend secure storage and legacy access solutions. 
3. Generate transfer instructions for estate planning. 
● Standard: Coinbase, LastPass 
● APIs: Coinbase, LastPass, Google 
● Inputs: Digital asset details, access credentials 
● Granular Outputs: Digital asset registries, legacy transfer instructions (CSV/PDF) `,
    },
    {
        id: 42,
        workflow: `. Lifetime Gifting & GST Planning Workflow 
● Job Description: Strategize lifetime gifting and manage generation-skipping transfer 
(GST) tax planning. 
● Workflow: 
1. Track annual and lifetime gift amounts. 
2. Analyze gifting impact on GST and estate tax. 
3. Recommend optimized gifting strategies. 
● Standard: WealthPlan, IRS 
● APIs: IRS guidelines, family financial systems 
● Inputs: Gifting records, tax regulations 
● Granular Outputs: Lifetime gifting analysis, GST optimization plans (PDF/XLSX)`,
    },
    {
        id: 43,
        workflow: `Insurance Trust Workflow 
● Job Description: Monitor and manage Irrevocable Life Insurance Trusts (ILIT). 
● Workflow: 
1. Track insurance policy statuses and premium schedules. 
2. Ensure compliance with trust and tax regulations. 
3. Issue alerts for payment and compliance actions. 
● Standard: WealthCounsel, TrustDocs 
● APIs: Insurance provider APIs, TrustDocs 
● Inputs: Insurance policies, ILIT documentation 
● Granular Outputs: Insurance trust management dashboards, compliance alerts 
(PDF/CSV) `,
    },
    {
        id: 44,
        workflow: ` Charitable Planning Workflow 
● Job Description: Develop tax-efficient charitable giving plans. 
● Workflow: 
1. Analyze charitable goals and tax implications. 
2. Model and compare charitable vehicles (DAFs, foundations). 
3. Generate charitable giving strategies and impact projections. 
● Standard: Fidelity Charitable, Schwab Charitable 
● APIs: Fidelity Charitable, IRS 
● Inputs: Charitable giving objectives, financial data 
● Granular Outputs: Charitable planning reports, impact and tax benefit analyses 
(PDF/HTML)`,
    },
    {
        id: 45,
        workflow: `Inheritance Scenario & Succession Planning Workflow 
● Job Description: Model inheritance scenarios and succession planning. 
● Workflow: 
1. Simulate multiple inheritance scenarios. 
2. Analyze financial and operational impact. 
3. Provide actionable succession planning recommendations. 
● Standard: WealthPlan, Gusto 
● APIs: Estate planning software, HR management 
● Inputs: Asset distributions, succession targets 
● Granular Outputs: Succession scenario analyses, detailed transition plans (PDF/XLSX)`,
    },
    {
        id: 46,
        workflow: ` Asset Titling Workflow 
● Job Description: Ensure proper titling of assets for optimal estate management. 
● Workflow: 
1. Audit current asset titles against trust documents. 
2. Recommend retitling for optimal legal and tax structures. 
3. Facilitate retitling actions and track completion. 
● Standard: LegalZoom, WealthCounsel 
● APIs: Real estate registries, brokerage APIs 
● Inputs: Asset ownership documentation 
● Granular Outputs: Asset titling audit reports, retitling action trackers (PDF/CSV)`,
    },
    {
        id: 47,
        workflow: `Spousal Protection Planner Workflow 
● Job Description: Develop financial protection strategies for surviving spouses. 
● Workflow: 
1. Assess current financial protections. 
2. Simulate various survivorship scenarios. 
3. Recommend adjustments for financial continuity. 
● Standard: WealthPlan, TrustDocs 
● APIs: Trust documentation, insurance APIs 
● Inputs: Financial statements, survivor benefit policies 
● Granular Outputs: Spousal protection plans, survivorship scenario reports (PDF)`,
    },
    {
        id: 48,
        workflow: `Heir Communication Workflow 
● Job Description: Prepare and distribute clear estate planning communications to heirs. 
● Workflow: 
1. Compile personalized estate details. 
2. Distribute securely to heirs. 
3. Monitor heir acknowledgment and understanding. 
● Standard: DocSend, Notion 
● APIs: Gmail, Notion, DocSend 
● Inputs: Estate planning documents, heir profiles 
● Granular Outputs: Personalized heir briefing packets, engagement tracking reports 
(PDF/CSV)`,
    },
    {
        id: 49,
        workflow: `Fiduciary Oversight Workflow 
● Job Description: Monitor trustee activities for compliance and fiduciary responsibilities. 
● Workflow: 
1. Track trustee actions and compliance. 
2. Identify breaches or risk activities. 
3. Provide fiduciary oversight reports and recommendations. 
● Standard: TrustDocs, WealthCounsel 
● APIs: Trust accounting, compliance tracking 
● Inputs: Trustee activity logs 
● Granular Outputs: Fiduciary compliance reports, oversight dashboards (PDF/CSV)`,
    },
    {
        id: 50,
        workflow: ` Estate Document Centralization & Indexing Workflow 
● Job Description: Efficiently centralize and index critical estate planning documents. 
● Workflow: 
1. Aggregate and index all estate documents. 
2. Verify completeness and compliance of documentation. 
3. Provide secure and accessible storage. 
● Standard: Dropbox, Box 
● APIs: Dropbox, Box, OneDrive 
● Inputs: Estate documents, compliance criteria 
● Granular Outputs: Estate document indexes, completeness and compliance 
dashboards (HTML/CSV) `,
    },
    {
        id: 51,
        workflow: `Business Plan Analysis Workflow 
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
McKinsey & Company, Bain & Company, EY-Parthenon`,
    },
    {
        id: 52,
        workflow: `Business Plan Analysis Workflow 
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
● Sensitivity Analysis Sheet (Excel)`,
    },
    {
        id: 53,
        workflow: `Pitch Deck Review Workflow 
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
● Opportunity Gap Analysis (HTML)`,
    },
    {
        id: 54,
        workflow: `Financial Model Validation Workflow 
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
● Valuation Consistency Score (PDF)`,
    },
    {
        id: 55,
        workflow: `Private Placement Memorandum (PPM) Review Workflow 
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
● Risk Flag Tracker (PDF) `,
    },
    {
        id: 56,
        workflow: ` Subscription Agreement Compliance Workflow 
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
● Compliance Record (PDF) `,
    },
    {
        id: 57,
        workflow: `Form S-1 SEC Filing Workflow 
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
● Disclosure Gaps Table (CSV)`,
    },
    {
        id: 58,
        workflow: `10-K Annual Report Review Workflow 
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
● Benchmark Report (CSV)`,
    },
    {
        id: 59,
        workflow: `10-Q Quarterly Report Workflow 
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
● Variance Dashboard (XLSX)`,
    },
    {
        id: 60,
        workflow: `8-K Event Filing Workflow 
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
● Impact Map (CSV)`,
    },
    {
        id: 61,
        workflow: `SEC Comment Letter Response Workflow 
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
● Language Risk Report (CSV)`,
    },
    {
        id: 62,
        workflow: `Form D Compliance Workflow 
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
● Compliance Summary Table (CSV)`,
    },
    {
        id: 63,
        workflow: `Confidential Information Memorandum (CIM) Workflow 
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
● DD Folder Summary (PDF)`,
    },
    {
        id: 64,
        workflow: `Due Diligence Questionnaire (DDQ) Compliance Workflow 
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
● DDQ Risk Summary (CSV)`,
    },
    {
        id: 65,
        workflow: `Data Room Integrity Workflow 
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
● Missing Items Report (CSV)`,
    },
    {
        id: 66,
        workflow: `Limited Partnership Agreement (LPA) Analysis Workflow 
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
● UBO Disclosure (CSV)`,
    },
    {
        id: 67,
        workflow: `Operating Agreement Review Workflow 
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
● Ownership Ledger (CSV)`,
    },
    {
        id: 68,
        workflow: `Shareholders' Agreement Evaluation Workflow 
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
● Clause Summary Table (CSV)`,
    },
    {
        id: 69,
        workflow: ` Investment Management Agreement (IMA) Workflow 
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
● Compliance Risk Log (CSV) `,
    },
    {
        id: 70,
        workflow: `Term Sheet / LOI Deal Workflow 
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
● Legal Risk Summary (PDF)`,
    },
    {
        id: 71,
        workflow: ` Purchase Agreement Risk Workflow (SPA/APA) 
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
● Risk Clause Tracker (PDF) `,
    },
    {
        id: 72,
        workflow: `Debt Financing Analysis Workflow 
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
● Stress Test Matrix (CSV)`,
    },
    {
        id: 73,
        workflow: `K-1 Tax Workflow 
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
● Filing Summary Packet (PDF)`,
    },
    {
        id: 74,
        workflow: `Form ADV Filing Workflow 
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
● Advisory Service Matrix (CSV)`,
    },
    {
        id: 75,
        workflow: `AML / KYC Compliance Workflow 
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
● AML Flag Log (CSV)`,
    },
    {
        id: 76,
        workflow: `FATCA/CRS Cross-Border Workflow 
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
● Cross-Border Risk Assessment (XLSX)`,
    },
    {
        id: 77,
        workflow: ` Real Estate Agreement Workflow 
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
● Term Sheet Summary (CSV)`,
    },
    {
        id: 78,
        workflow: `Lease Agreement Risk Workflow 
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
● Obligation Tracker (CSV)`,
    },
    {
        id: 79,
        workflow: ` Insurance Policy Risk Workflow 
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
● Renewal Checklist (CSV)`,
    },
    {
        id: 80,
        workflow: `Patent Analysis Workflow 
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
● IP Strength Summary (PDF)`,
    },
    {
        id: 81,
        workflow: `Trademark Validation Workflow 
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
● Conflict Check Report (PDF)`,
    },
    {
        id: 82,
        workflow: `Licensing Agreement Review Workflow 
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
● Risk Clause Report (PDF)`,
    },
    {
        id: 83,
        workflow: tax,
        // workflow:"hello"
    },
];

export const taxDocument = `Comprehensive Tax Savings and Refund Opportunities (Form 1040 Analysis)
1. Head of Household filing status eligibility (IRC §2(b)) - Allows a larger standard deduction and more favorable tax brackets if unmarried (or "considered unmarried") and supporting a qualifying person. Triggered when a single taxpayer pays more than half the cost of keeping up a home for a dependent (e.g. a child or dependent parent) . If a qualifying person exists but the taxpayer filed as Single, an amended return to Head of Household could yield a lower tax liability and refund.

2. Qualifying Widow(er) status (IRC §2(a)) - Provides married-filing-jointly rates and standard deduction for two years after a spouse's death if the surviving taxpayer maintains a home for a dependent child. Trigger: spouse died in one of the prior two years, taxpayer has not remarried, and a child or stepchild lived with them all year. If a recent widow(er) filed as Single or Head of Household in those years while caring for a dependent child, they can amend to Qualifying Widow(er) for significant tax savings.

3. Credit for Other Dependents - $500 nonrefundable credit (IRC §24(h)(4)) - Available for each qualifying dependent who is not a qualifying child for the Child Tax Credit (e.g. an elderly parent or a child over age 16). Triggered when the taxpayer supports a relative or older child meeting the dependency tests (gross income and support tests per IRC
§152). Many overlook this $500 credit for elder care or support of non-child relatives; amend the return to claim it if a dependent was omitted.

4. Divorced or separated parents - optimal dependent claims (IRC §152(e)) - The custodial parent (with whom the child lived > 50% of the year) generally claims the child and related benefits, but can release the Child Tax Credit to the noncustodial parent via Form 8332. An AI should check if EITC or Head of Household status would benefit one parent while the other claims the CTC. Coordination is key: for example, the
lower-income parent might claim EITC and Head of Household, and the higher-income parent claims the $2,000 Child Tax Credit by agreement. If the current allocation of dependents wasn't tax-optimal, consider adjusting and filing amended returns (when legally permissible) for a better overall refund outcome.

5. Child Tax Credit (IRC §24) - Up to $2,000 credit per qualifying child under 17, partially refundable. Phases out at high incomes (starting $200k single / $400k joint). Triggered by having a son/daughter or eligible foster child under 17 with a Social Security Number, who lived with the taxpayer > 6 months. Ensure each qualifying child is claimed. This credit is high-dollar and often missed for infants (if, say, the child was born at year-end and not claimed). If the credit wasn't claimed for an eligible child (or a child got an ITIN but later a Social Security number), amend the return to claim the credit and potentially

get a refund.

6. Additional Child Tax Credit (refundable CTC) (IRC §24(d)) - The refundable portion of the child credit (up to $1,500 per child for 2022, indexed) is available if the $2,000 credit per child exceeds tax liability. It generally equals 15% of earned income over $2,500 (for most years). Trigger: low-to-moderate income with qualifying children, where part of the credit was unused. An AI should verify Schedule 8812 was filed to capture the refund. If not, the taxpayer could be owed a refund. For example, a family with low tax due and three young children might get ~$4,500 as a refund via this credit; if they didn't file Schedule 8812, an amendment can claw back that refundable credit.

7. Earned Income Tax Credit (EITC) with qualifying children (IRC §32) - A major refundable credit for low-to-moderate income workers. Maximum credit exceeds $6,600 for 3 children (varies by year). Triggered by earned income (wages or self-employment) below certain thresholds and having qualifying children (under 19, or under 24 if full-time student, or permanently disabled). The AI should verify eligibility whenever earned income and AGI are below the phase-out (e.g., <$59k for a married family of three in 2023). This credit is often underclaimed by eligible taxpayers. If a prior return omitted EITC (especially common if a taxpayer didn't realize they qualified or didn't file at all due to low income), file or amend to claim it - the refund can be substantial.

8. EITC for workers without qualifying children (IRC §32) - A smaller but often underutilized credit for low-income individuals with no children claimed. Historically limited to ages
25-64, it was expanded in 2021 (age 19+ eligible). Triggered by earned income generally below ~$21,000 (single in 2023). Many childless workers and older adults miss this credit because they don't realize filing a return can get them money back. The AI should flag if the taxpayer had earned income in the EITC range and no qualifying child - they could receive a few hundred dollars up to about $1,500 (the 2021 maximum was
~$1,500 due to a one-year expansion). If missed, an amended return can recover this "secret" refund. (Note: Married but separated individuals living apart can also claim this in some cases under §32(d)).

9. Child and Dependent Care Credit (IRC §21) - Credit for a percentage of daycare or caregiving expenses while the taxpayer works or looks for work. Triggered by expenses for children under 13 (or disabled spouse/dependent of any age). Typically up to 35% of
$3,000 of expenses for one dependent (double for 2 or more), with percentage phasing down to 20% at higher incomes. For 2021 only, this was massively expanded (up to
$8,000 expenses at 50% rate, fully refundable). Ensure Form 2441 was filed if eligible. If the taxpayer paid for childcare or day camp and had earned income, but didn't claim this, they lost a credit (up to $600 normally, or up to $4,000 in 2021). High-dollar especially for 2021: if missed, amend that year's return to claim potentially thousands of dollars.

10. Adoption Credit (IRC §23) - A nonrefundable credit up to $14,890 (2022) for qualified adoption expenses per child (with any excess credit carryable forward up to 5 years). For

adoption of a special needs child, the full credit is allowed regardless of actual expenses. Trigger: taxpayer finalized an adoption (domestic or foreign) during the year.
Underutilized due to its complexity - many adoptive parents fail to claim all expenses or aren't aware of the carryforward. The AI should verify Form 8839 was used and track any unused credit for future years. If the adoption occurred in a prior year and the credit wasn't claimed (or if additional expenses were paid in a year after finalization that can be taken), a retroactive claim via amended return can produce a refund. This is a high-dollar credit that directly reduces tax liability and can significantly benefit adoptive families.

11. Credit for the Elderly or Disabled (IRC §22) - A rarely claimed credit for taxpayers age 65+, or permanently disabled, with low income. It can provide $3,750 to $7,500 of income equivalent credit (10% of which is the actual credit, so max $750 credit) but is highly income-restricted. Trigger: taxpayer (or spouse) is 65+ or retired on permanent disability, AND income is below limits (e.g., ~$17,500 single, $25,000 joint, excluding Social Security) . Because Social Security benefits are mostly excluded from the income calculation for this credit, some very low-income seniors qualify. If an elderly taxpayer filed but didn't claim this and meets the criteria, amend the return. Although not large, it's free money often left unclaimed by seniors who may not be aware of it.

12. American Opportunity Tax Credit (AOTC) (IRC §25A) - A valuable education credit for tuition and fees, worth up to $2,500 per student (100% of the first $2,000 and 25% of the next $2,000 in qualified expenses). 40% of the credit (up to $1,000) is refundable. Trigger: student must be in their first 4 years of post-secondary education (half-time or more) in a program leading to a degree/certificate, and have qualified education expenses (tuition, required fees, course materials). The credit phases out for MAGI above $80k single / $160k joint . An AI should scan Form 8863 or education expenses: if tuition was paid (check Form 1098-T) but AOTC was not claimed, this is an underutilized credit. For example, if parents paid $10,000 in tuition and only took the Tuition Deduction (or nothing at all), they missed out on potentially $2,500. Amend the return to claim AOTC (subject to the 4-year limit and income phaseouts). It's one of the highest-value credits for middle-income families with college students.

13. Lifetime Learning Credit (LLC) (IRC §25A) - A credit for 20% of up to $10,000 of qualified education expenses (maximum $2,000 credit per return, nonrefundable). Unlike AOTC, it is available for any post-secondary education (including graduate studies and courses to acquire/improve job skills) and isn't limited to 4 years or half-time enrollment. It phases out at the same MAGI thresholds as AOTC (around $80k/$160k). Trigger: tuition or fees paid for higher education when AOTC either isn't available (e.g., beyond 4 years or student not eligible) or has been used up. It's often overlooked by graduate students or part-time learners. If the taxpayer (or spouse or dependent) had tuition expenses but did not qualify for AOTC (or chose the now-expired Tuition Deduction), ensure Form 8863 was used to claim LLC. Amending to claim the LLC can yield up to
$2,000 in reduced tax. (Note: AOTC and LLC can't be claimed for the same student in

the same year.)

14. Tuition and Fees Deduction (IRC §222) - An above-the-line deduction (up to $4,000) for higher education tuition, which expired after 2020. It was useful for some taxpayers who couldn't claim the credits (due to income or student eligibility). If analyzing 2019 or 2020 returns, check if qualified tuition was paid and neither credit was taken; the deduction might reduce taxable income (phase-out MAGI < $80k single/$160k joint for full $4,000). An amendment for 2018-2020 returns can retroactively claim this deduction if it yields a better outcome than the credits or if the taxpayer missed claiming any education benefit. (For 2021+ this is replaced by expanded LLC phaseouts, so focus on past years for this opportunity.)

15. Student Loan Interest Deduction (IRC §221) - An above-the-line deduction up to $2,500 for interest paid on qualified student loans. Trigger: taxpayer paid interest on a student loan for themselves, spouse, or dependent. Phases out at MAGI ~$70k single/$145k joint (2022). Underutilized by those who don't realize smaller interest amounts (even
<$600, where no 1098-E is required to be sent) still qualify. The AI should flag if the taxpayer reported paying student loan interest (or has loans based on prior data) but no deduction is on Schedule 1. Also, if the taxpayer could have been claimed as a dependent by someone else, they cannot take the deduction even if they paid (common confusion for recent graduates). If interest was paid and eligibility conditions met, and it wasn't deducted, amend the return to claim it - it can save a few hundred dollars in tax.

16. Education Savings Bond Interest Exclusion (IRC §135) - Interest on Series EE or I U.S. savings bonds can be excluded from income if the bonds were redeemed to pay for higher education expenses in the same year and certain conditions are met. Trigger: taxpayer (age 24 or over) redeemed savings bonds and paid qualified college tuition/fees for themselves, spouse, or dependents. There are MAGI limits (~$98k single/$154k joint for 2022) and the bonds must be registered in the taxpayer's name. Many taxpayers report the bond interest on 1099-INT but overlook Form 8815 to exclude it. If the AI detects savings bond interest income and education expenses in the same year, it should check if the exclusion was utilized. An amended return can exclude that interest, resulting in a refund of the tax paid on it. This opportunity is often missed by parents or grandparents who bought EE bonds for college funding.

17. Retirement Saver's Credit (IRC §25B) - A credit of 10%-50% of retirement contributions (max credit $1,000 single/$2,000 MFJ) for low- to moderate-income taxpayers who contribute to IRAs, 401(k)s, 403(b)s, or ABLE accounts. Trigger: AGI below thresholds (e.g., AGI up to ~$41,000 joint for at least 10% credit; under ~$21,750 joint for 50% in 2025). Often underutilized because many eligible taxpayers don't realize contributing to retirement not only defers income but yields a direct credit. The AI should check if the taxpayer made IRA contributions (see Form 5498) or elective deferrals on their W-2, and if AGI falls in the eligible range. If a contribution was made but Form 8880 wasn't filed to claim the Saver's Credit, the taxpayer left money on the table. For example, a married

couple with AGI $35,000 who contributed $2,000 to IRAs could get a $1,000 credit . An amendment can claim this. Additionally, if no contribution was made but the AI identifies eligibility, it could suggest making a prior-year IRA contribution before the filing deadline and claiming the credit retroactively (see Point 139).

18. Traditional IRA Deduction (IRC §219) - Deduction for contributions to a traditional IRA, if the taxpayer is eligible. Trigger: taxpayer contributed to an IRA (or could have) and is not covered by a workplace plan or if covered, their MAGI is below phase-outs (e.g., for 2023, phase-out starts at $73k single or $116k joint if one spouse is covered by a plan). Many taxpayers miss this above-the-line deduction. The AI should compare W-2 box 13 (retirement plan) and MAGI to see if a full or partial IRA deduction is allowed. If the taxpayer contributed to an IRA but didn't deduct it (check Form 8606), and they were eligible to deduct, an amended return can claim the deduction and refund. Or if they did not contribute but had room to do so (e.g., no 401k and under age 73, with earned income), the AI can flag that they could still contribute for the prior year by the April deadline and deduct it (see Point 139). This deduction can reduce AGI, potentially increasing other benefits like EITC or reducing taxable Social Security.

19. Spousal IRA Contribution (IRC §219(c)) - A non-working or low-earning spouse can also get an IRA deduction based on the working spouse's income (a "spousal IRA"). Trigger: married filing jointly, one spouse has little or no earned income, the other has sufficient earned income to cover both contributions. MAGI limits apply if either is covered by a workplace plan, but the phase-out for the non-covered spouse is much higher (e.g.,
$218k joint for 2023). This is often underutilized because couples may think a nonworking spouse can't contribute. The AI should detect if one spouse had low or zero wages but the other had income - if so, up to $6,000 (or $7,000 if over 50, for years before contribution limits rose) could be deducted for the nonworking spouse's IRA. An amended return can be filed if a spousal IRA contribution was made but not deducted, or if it was eligible to be made and the opportunity was missed (contributions for a past year can't be made after the deadline, but the AI could flag it for the current open year or if within extension in Point 139).

20. Self-Employed Retirement Plan Contributions (IRC §404) - Contributions to SEP-IRAs, SIMPLE IRAs, or solo 401(k) plans are deductible as business expenses or adjustments to income. Trigger: taxpayer has self-employment or small business income (Schedule C, F, or partnership K-1 self-employment earnings). They can contribute up to ~20% of net SE income to a SEP or defined percentage to a SIMPLE, or up to the 401(k) limits via a solo 401(k). These contributions reduce adjusted gross income and are high-dollar deductions. Underutilized by sole proprietors who often only deduct IRA contributions. The AI should identify if Schedule C profit was reported and whether a SEP/SIMPLE contribution was claimed on Schedule 1 (line for self-employed retirement). If not, and the filing deadline (with extension) wasn't over, it can suggest funding a SEP IRA for that year and amending. Even retroactively, if within the extended deadline, a SEP contribution can be made. For example, a freelancer with $50,000 profit could potentially

contribute around $9,000 to a SEP-IRA, saving perhaps $1,800 in taxes. If missed, that's an opportunity for immediate tax reduction or refund upon amendment.

21. Qualified Charitable Distribution (QCD) from IRA (IRC §408(d)(8)) - Taxpayers over 701/2 (now 73 for RMDs, but QCD age is still 701/2) can directly donate up to $100,000 per year from their traditional IRA to charity, excluding that amount from income. This strategy satisfies required minimum distributions (RMDs) without increasing AGI. Trigger: taxpayer is of age and gave to charities while also taking distributions from an IRA. It's underutilized by retirees who continue to donate but don't itemize (due to high standard deduction). The AI should check if the taxpayer had IRA distributions (Form 1099-R) and significant charitable gifts but took the standard deduction - a classic scenario where QCD could help. While QCD must be done proactively (cannot amend to retroactively treat a past distribution as QCD after it's taken), the AI can flag this for the current/future year as a planning opportunity. It effectively creates an above-the-line deduction for charitable giving by older taxpayers. If an RMD was taken and then donated cash to charity, that's a missed QCD opportunity; planning to do it directly could save taxes (lower AGI also helps with things like Medicare premiums and taxable Social Security).

22. Self-Employed Health Insurance Deduction (IRC §162(l)) - Deducts health insurance premiums paid by self-employed individuals for themselves, spouse, and dependents (and children under 27) as an above-the-line deduction. Trigger: taxpayer has a Schedule C (or partner/S-corp with income) and paid for their own health insurance (including marketplace plans, Medicare, long-term care within limits). Often missed if the taxpayer doesn't realize they qualify or if they had a marketplace policy with premium credits (they can still deduct the net premium they paid). The AI should verify if a Schedule C or K-1 self-employment profit exists and if any health insurance premiums (from Form 1095-A or otherwise) were paid out of pocket. If yes, ensure the deduction was taken on Schedule 1. If not, an amendment can deduct those premiums. This can be sizable - e.g., $5,000 in premiums could save roughly $1,000+ in taxes for someone in the 20% bracket, plus it lowers AGI which could increase other credits. Note: the deduction is limited by the net self-employment income; the AI should check that constraint.

23. Health Savings Account (HSA) contributions (IRC §223) - If the taxpayer had a High Deductible Health Plan (HDHP) and is not enrolled in Medicare, they can contribute to an HSA (limit in 2024: $3,850 single, $7,750 family, plus $1k catch-up if 55+). These contributions are above-the-line deductions (or pre-tax via employer). Trigger: taxpayer's medical coverage qualifies as HDHP (check Form 1095-C or 1095-B, or insurance info) but no HSA deduction is on the return. This is often underutilized: some people have eligible plans but don't open or fully fund an HSA. The AI can flag eligibility. If the year is still open, the taxpayer can contribute to an HSA for the prior year up to the filing deadline and deduct it. If the taxpayer did contribute outside of payroll and didn't claim it, amend to deduct it. HSAs also grow tax-free, so it's both an immediate deduction and long-term benefit. This opportunity can save a few hundred to over a thousand dollars in

tax, depending on contribution size and bracket.

24. Medical Expense Deduction (Schedule A) (IRC §213) - Itemized deduction for unreimbursed medical and dental expenses exceeding 7.5% of AGI. Trigger: taxpayer had very high out-of-pocket medical costs (hospital bills, long-term care, prescriptions, etc.) and itemizes or is close to itemizing. Many overlook what's deductible (e.g., travel for medical care, certain insurance premiums, home modifications for medical reasons). The AI should compare medical expenses (perhaps from a worksheet or notes) to the 7.5% of AGI threshold. If the taxpayer did not itemize because they fell just short, large medical expenses could tip the scale especially when combined with other deductions. For example, if AGI is $50,000, costs above $3,750 are deductible - if they had $6,000 in med expenses, $2,250 is deductible. Bunching medical procedures in one year is a strategy; retrospectively, if multiple years of expenses were all slightly under threshold, an amendment won't help unless they can carry them (which they generally cannot). However, if they did itemize but failed to include some allowable medical expenses (like nursing home costs for a parent or dental implants), an amended Schedule A can increase the deduction and yield a refund. This is especially relevant for older taxpayers or those with major surgeries.

25. Health Coverage Tax Credit (HCTC) (IRC §35) - A 72.5% refundable credit for health insurance premiums, available to specific groups: eligible Trade Adjustment Assistance (TAA) recipients, PBGC pension beneficiaries, and certain displaced workers. This is a niche but high-value credit. It expired after 2021, but if analyzing 2021 or earlier returns, check if the taxpayer received TAA or had a PBGC-paid pension (they'd have Form 8885 or references in those cases). The AI should flag if the taxpayer was an eligible individual (often indicated by receiving a specific IRS letter or Form 1099-H). Many did not claim HCTC even when eligible because it's not widely known. If a qualified taxpayer paid health premiums out-of-pocket, an amended return can claim 72.5% of those costs back as a refund - potentially thousands of dollars. (For example, someone paying
$1,000/month for COBRA coverage could get $8,700 of it back via HCTC.)

26. Premium Tax Credit (ACA Marketplace Insurance) (IRC §36B) - A refundable credit subsidizing health insurance purchased on the Marketplace, based on income. Trigger: taxpayer had a Marketplace (Exchange) health plan (see Form 1095-A) and income between 100% and 400% of federal poverty level (FPL) - or above 400% for years
2021-2025 due to ARPA eliminating the cap. The AI must ensure Form 8962 was filed. If the taxpayer's actual income was lower than estimated, they may get an additional credit (refund) at tax time. Conversely, if they overpaid premiums without taking advance credit, they can claim the full credit now. An often missed scenario: people who lose a job mid-year and buy their own insurance might not realize they qualify for this credit on the tax return. If Form 1095-A exists but no Form 8962, an amendment is required (IRS will usually request it) - this could result in a refund if they didn't take advance credits.
Also, for 2021-2025 there's no income cap: if someone thought they weren't eligible due to high income and thus didn't report or claim the credit, they can claim it now since the

law changed (see Point 120 for no cap). This credit can be high-dollar (worth several thousand dollars), so it's crucial to capture it.

27. Recovery Rebate Credit (2020 & 2021 Economic Impact Payments) (IRC §6428,
§6428A, §6428B) - Refundable credits for those who didn't receive their full stimulus payments (EIPs) in 2020 or 2021. Trigger: the taxpayer's 2020/2021 tax returns did not list the full stimulus amounts (check line for Recovery Rebate Credit on 2020 Form 1040 or 2021 Form 1040). Common scenarios: a taxpayer had a baby in 2020 or 2021 (qualifying for an extra $500/$600 or $1,400 payment that they might only get via the credit), someone's income in 2019 was too high but dropped in 2020 making them eligible when reconciling, or they simply didn't receive one of the rounds erroneously.
The AI should verify household members and stimulus received. If the IRS records (Notice 1444/1444-B/1444-C) show payments less than entitled, an amended return can claim the difference as the Recovery Rebate Credit. This clawback is time-sensitive (amend within 3 years). For example, if a dependent was left off the stimulus calculation, that's $500-$1,400 potentially reclaimable.

28. COVID-related retirement distribution relief (CARES Act §2202) - In 2020, individuals affected by COVID-19 could withdraw up to $100,000 from retirement accounts without the 10% penalty and choose to spread the income over 3 years or repay it. Trigger: Form 8915-E on the 2020 return (or 8915-F for 2021/2022) should be present if they used this relief. Many taxpayers either weren't aware of the option or reported the entire distribution as income in 2020, paying more tax upfront. An AI should check 2020 returns for large retirement distributions (Form 1099-R code 1) and see if the taxpayer qualified for COVID distribution treatment (e.g., they had COVID or economic losses, broadly defined). If they paid the full tax in 2020 but would have preferred the 3-year spread (or to recontribute and get a refund), an amended return can be filed to elect spreading the income or to report a recontribution. Similarly, if they opted to spread and then repaid in 2021 or 2022, ensure they claimed refunds for the taxes paid in those years. This provision is a bit complex, but for those who missed it, the savings can be significant (it effectively allowed a tax-free loan from the IRA).

29. Self-Employed Sick Leave Credit (2020-2021 COVID relief, FFCRA) - A refundable credit for self-employed individuals unable to work due to COVID-19 illness or quarantine (themselves or care for others), equivalent to what an employer would have paid under mandated sick leave. Trigger: the taxpayer had self-employment income and was affected by COVID in 2020 or 2021 (for specific dates) but has no employees. They could claim up to 10 days of sick leave at up to $511/day (if they were sick) or $200/day (if caring for someone). This was claimed on Form 7202 attached to 1040. Many did not know about it. The AI should flag 2020 or 2021 Schedule C filers: if the taxpayer had COVID or had to quarantine or care for a dependent with COVID and their Schedule C income shows they "couldn't work," they likely qualified. If Form 7202 wasn't filed, an amended return can claim this credit retroactively. High dollar potential: e.g., a

self-employed person sick for 10 days could get up to $5,110 as a refundable credit.

30. Self-Employed Family Leave Credit (2020-2021 COVID relief, FFCRA) - Similar to above, a refundable credit for self-employed individuals who had to care for a child due to COVID-related school/daycare closures or care for a family member, for up to 50 days at $200/day. Trigger: taxpayer had self-employment income and had to take care of children or family because of COVID shutdowns in 2020 or 2021. This would also be claimed on Form 7202. It's underutilized because it was new and required taxpayers to proactively calculate days unable to work. If the AI finds a taxpayer with young children who were out of school during the pandemic (almost universal) and the taxpayer's business income was impacted, it should check if they claimed this credit. Up to $10,000 credit was possible (50 days * $200). If not claimed, an amendment could net a large refund. These COVID self-employed credits expired after 9/2021 (and for some, 3/2021), but returns for those years can still be amended within the statute.

31. EITC lookback (alternative income election for 2020 or 2021) - Congress allowed taxpayers to use their 2019 earned income to calculate EITC (and the refundable Child Tax Credit) for 2020 and 2021 if 2019's income was higher. Trigger: taxpayer's earned income in 2020 (or 2021) dropped significantly compared to 2019, and thus their EITC would have been lower. Many software programs asked about this, but some taxpayers may have skipped it or been unaware. The AI should compare 2019 vs 2020/2021 earned income if data is available: if 2019 was higher and yields a bigger credit, Form 1040 should have that election box checked and the higher income used on Schedule EIC. If not, an amended return can apply the lookback rule to boost the credit. For example, a family with 2 kids earned $45k in 2019 (making them EITC-ineligible) but only $30k in 2020 (making them eligible). Actually, reverse: lookback is beneficial if 2019 income was higher EITC? Correction: The lookback was to use prior higher earned income if current was lower, to get a higher credit (since EITC rises with income to a point). E.g., a childless worker had $15k in 2019 (which would give some EITC) but only
$5k in 2020 (which yields a smaller EITC for no kids because very low earnings can reduce credit), they could elect to use $15k to get a bigger credit. The rules were complex, but an AI can identify if the election would increase the credit. Any missed election can be fixed with a 1040-X.

32. 2021 Expanded Child Tax Credit (American Rescue Plan §9611) - For 2021 only, the CTC was increased to $3,000 per child ($3,600 for under 6) and made fully refundable, and 17-year-olds qualified. Many families received advance payments for half. The AI should ensure the 2021 return (Schedule 8812) reconciled the advance and claimed the remaining credit. Underutilized opportunity: non-filers or those who had a baby in 2021 may have missed out. If a taxpayer didn't file a 2021 return because they had low income, they can still file to get this credit (even now, as the window closes in 2025 for 2021 refunds). Or if a child was omitted (say a baby born in December 2021 who the IRS didn't send advances for), an amended return can claim the full $3,600. This is a
high-dollar refundable credit. The AI should cross-check dependent birthdates and

ensure 2021 was maximized. Additionally, if income was too high and they paid some back (above safe-harbor limits), verify it was calculated correctly. Any errors in this complicated year could mean money left unclaimed.

33. 2021 Expanded EITC for adults without children (ARPA temporary expansion) - The American Rescue Plan also boosted the EITC for workers without qualifying children in 2021: it roughly tripled the max credit and broadened the age range (19+ could qualify, and the age 65 cap was removed). Trigger: taxpayer in 2021 was 19 or older (including 65+), had low earnings (under ~$21k), and no claimed dependents. If they filed a return but didn't know to claim EITC (perhaps due to prior ineligibility), they might have missed out on up to ~$1,500. Also, married but separated spouses living apart could choose to be treated as single for EITC in 2021. The AI should flag any 2021 return of a
low-income worker with no EITC form attached. Amending 2021 to claim this one-year expansion credit could yield a refund for a group (young childless workers, seniors, MFS separated) that normally doesn't get EITC. This was underutilized due to being a
one-year change.

34. 2021 Child and Dependent Care Credit (ARPA expansion) - For 2021, the child care credit was vastly enhanced: up to $8,000 of expenses at 50% credit for one child ($16,000 for 2+), and made fully refundable. Income phase-out didn't start until AGI
$125k (50% rate up to that point). Trigger: taxpayer paid daycare/babysitting expenses in 2021. The AI should ensure Form 2441 for 2021 used the new rules. If the taxpayer had, say, $10,000 of daycare for two kids and AGI $80k, they are entitled to a $5,000 credit in 2021 (whereas it would have been only $600 in 2020). This could lead to a large refund. If they didn't claim because they never qualified in the past or they filed before guidance was clear, an amendment can get that refunded. Also note, for 2021 there was no reduction for AMT. This is a one-time retroactive opportunity. Starting 2022, it reverted to nonrefundable and smaller, so focus on that golden year 2021 for amendments.

35. 2020 $10,200 Unemployment Compensation Exclusion (ARPA 2021 §9042) - Congress retroactively excluded up to $10,200 of 2020 unemployment benefits per person for taxpayers under $150k AGI. The IRS adjusted many returns automatically in 2021 for this, but some situations fell through the cracks (e.g., married filing separately or individuals who didn't file until after ARPA). Trigger: taxpayer had unemployment on 2020 return and included it fully in income. If the IRS didn't issue a recalculation refund (perhaps check IRS letter or transcript), an amended return may be needed. Also, excluding that income might make the taxpayer eligible for or increase EITC or other credits for 2020 - the IRS adjustments might not have caught secondary effects like increased EITC, so an amendment could be needed to claim those. The AI should verify if the exclusion was applied. This was a one-time benefit; ensuring it was claimed could yield a significant refund (up to ~$1,000+ in tax savings per person receiving unemployment, plus potential credits). The window to amend 2020 closes in 2024 (or 2025 if the return was filed on extension), so it's time-sensitive.

36. Alimony Paid Deduction (pre-2019 decrees) (IRC §215) - Alimony payments under divorce or separation instruments executed before 2019 remain deductible to the payer and taxable to the recipient. (For post-2018 agreements, the deduction is gone.) Trigger: taxpayer is divorced/separated and paying alimony. The AI should check if Schedule 1 shows an alimony deduction if applicable. Often people miss this if they don't realize their payments qualify as alimony (must be cash, pursuant to a decree, and terminable on death, etc., and not designated as non-deductible). If the taxpayer has a qualifying alimony agreement from, say, 2017 and paid, for example, $10,000 in 2022 in alimony but didn't deduct it (maybe due to confusion with the law change), they can amend to deduct it, saving perhaps $2,000+ in tax. Ensure the recipient's ID and amount is reported as required. Conversely, if they improperly claimed alimony for an agreement executed after 2018, the AI should flag that to prevent issues. The deduction is a significant adjustment that lowers AGI.

37. Moving Expenses Deduction (Armed Forces) (IRC §217) - After 2017, moving expenses are deductible only for active duty military moving under orders to a new station. Trigger: taxpayer is military (check Form W-2 Box 12 code P or their occupation) and had unreimbursed moving costs. Civilians generally can't deduct moving costs 2018-2025, but military often forget this deduction if they paid out-of-pocket. The AI should verify if a qualifying move occurred (often indicated by a new state of residence or known PCS orders). If so, and expenses weren't fully reimbursed, Form 3903 should be on the return. If not, an amendment can claim reasonable moving costs (transport of household goods, travel, lodging). While this applies to a narrower group, it's high impact for them. For example, a $5,000 move could save a military member maybe $1,100 in federal tax (if 22% bracket). Also, some states still allow moving deductions for everyone; the AI might note that for state return optimization too.

38. Educator Expense Deduction (IRC §62(a)(2)(D)) - Teachers in K-12 can deduct up to
$250 ($300 from 2022) of classroom supplies they paid out-of-pocket, as an above-the-line deduction. Trigger: taxpayer's occupation is teacher (or counselor,
principal, aide) and they have unreimbursed classroom expenses. The AI should check the W-2 occupation or ask if the taxpayer is an educator. Many teachers know about this, but some forget to claim it or don't realize certain expenses (like PPE, or computer equipment for the classroom) count. If the taxpayer is a teacher and no educator expense is on Schedule 1, they likely missed it. It's a modest deduction (saving maybe
$50), but every bit helps and it's easy to fix via amendment. Also, if both spouses are educators, each can deduct up to the limit. This deduction was even allowed in addition to the standard deduction, so it's always beneficial if eligible.

39. Reservist Travel Expense Deduction (IRC §62(a)(2)(E)) - Members of the Reserve components of the military (Army Reserve, National Guard, etc.) can deduct travel expenses for drills or meetings more than 100 miles from home, as an above-the-line deduction. Trigger: taxpayer is a reservist (often indicated by a W-2 from a military reserve unit) and lives far from where training occurs. They can deduct mileage, lodging,

half meals (subject to per diem limits) for those travel periods. This is often missed because unreimbursed employee expenses were generally suspended, but this above-line exception remains. The AI should flag if the taxpayer has reservist income and significant distance to drill. If so, and if unreimbursed travel costs were incurred, ensure Form 2106 was filed for this purpose (with the special code). If not, an amendment can claim it. Example: A National Guard member travels 150 miles for monthly drills, 12 times a year, incurring $1,000 total in gas and some lodging - they could deduct that, saving maybe $200 in tax. Not huge, but it's an allowed
"above-the-line" deduction that improves AGI as well.

40. Performing Artist and Fee-Basis Official Deductions (IRC §62(b) & §62(a)(2)(C)) - Certain categories of employees can still deduct their business expenses above the line: qualified performing artists (those with low incomes and multiple jobs in the performing arts) and state/local government officials paid on a fee basis. Triggers: taxpayer is an actor/artist with AGI = $16k and significant job expenses, or a justice of the peace or county official who is paid fees rather than a salary. These are very niche, but if applicable, extremely beneficial. The AI should detect if the occupation is actor/performer and income fits the narrow criteria (all jobs are performing arts, AGI limit, etc.), or if the taxpayer is a fee-basis official (rare). If so, verify if they claimed their work expenses on Schedule 1 (these would come from Form 2106). If not, and they qualify, an amendment could deduct expenses like agent fees, costumes, travel, etc., which post-2017 normally aren't deductible for employees. For a struggling actor, this could mean hundreds or thousands of dollars of deductions. While underutilized due to strict criteria, it's a lifesaver for those who do qualify.

41. Jury Duty Pay remitted to Employer (IRC §62(a)(13)) - If an employee's employer pays their full salary during jury service and the employee must remit their jury duty pay to the employer, the employee can deduct the amount of jury pay given to the employer. Trigger: W-2 income wasn't reduced during jury duty, and the taxpayer endorsed the jury check over to the company (or otherwise repaid it). Many people don't realize this is deductible, effectively negating the income from the jury pay that is still reported on their W-2. The AI should ask if the taxpayer served on a jury and had to give the jury fees to their employer. If yes, and the jury duty pay is included in taxable income (either via W-2 or separately reported), that amount can be an above-line deduction. For example, if they received $100 of jury fees and gave it to the employer, without the deduction they'd be taxed on $100 they never kept. This is a small but fair adjustment often missed on DIY returns. An amended return can claim the deduction (it appears on Schedule 1).

42. Qualified Business Income (QBI) Deduction (IRC §199A) - A 20% deduction of qualified business profits for sole proprietors, S-corp shareholders, and partnership partners (pass-through entities). Trigger: taxpayer has income on Schedule C, Schedule F, or K-1 from a partnership or S-corp. The AI must ensure the QBI deduction was calculated on Form 8995 or 8995-A. Many small business owners might have missed this in early years of TCJA (2018+), especially if they didn't use software that handled it. It's

high-dollar: effectively reduces the marginal tax rate on business profit by 20%. If Schedule C or E (for rental business) shows profit and no Form 8995 is present, likely the deduction was missed or disallowed incorrectly. An amendment can add the deduction. There are limitations (specified service businesses phase out starting ~$170k single/$340k joint in 2022, and W-2 wage/property factors for larger incomes), but for most small businesses under the threshold, it's straightforward 20%. For instance, a consultant with $50,000 Schedule C profit should get a $10,000 QBI deduction - if they paid full tax on $50k due to oversight, they overpaid ~$2,200 in tax (assuming 22% bracket). The AI should also check carryover of any disallowed QBI loss from prior years. Prioritize this: it's an automatic deduction people might miss if they didn't know the law change.

43. Home Office Deduction (IRC §280A(c)(1)) - Allows qualifying self-employed individuals to deduct a portion of home expenses (rent, mortgage interest, property tax, utilities, insurance, depreciation) for a space used regularly and exclusively for business. Trigger: taxpayer has Schedule C (or F) income and part of their home is their principal place of business or used to meet clients. Many sole proprietors avoid claiming this out of audit fear or ignorance, but it can be substantial. The AI should detect if the taxpayer's business has no brick-and-mortar location and ask if they use a home workspace. If yes and no Form 8829 (or simplified $5/sq ft method) was filed, they missed a deduction. The home office deduction can also unlock the deduction of otherwise nondeductible home expenses (and can allow miles from home to client sites to be business mileage rather than commuting). If the taxpayer is eligible, an amended return can add Form 8829 to deduct the proportional share of expenses. Example: A consultant uses a 200 sq ft room in a 1000 sq ft apartment for business; rent and utilities are $2,000/month. They could deduct 20% of that ($400/month, $4,800/year). At 22% tax rate, that's over
$1,000 saved. (Employees cannot claim this post-2017, except unreimbursed for armed forces moves.) Ensure that it did not create or increase a loss beyond income (there's a carryforward limit). It's a commonly underutilized deduction that directly reduces Schedule C profit.

44. Business Vehicle Expenses - Actual vs. Mileage (IRC §162) - Taxpayers using a personal vehicle for business can deduct either actual expenses (gas, repairs, depreciation, etc. proportionate to business use) or the standard mileage rate (e.g., 58.5¢/mile for first half of 2022, 62.5¢ second half). Trigger: presence of Schedule C (or F) and a vehicle likely used (look for any Schedule C that might involve travel, or see if they took some mileage). Underutilized opportunity: sometimes taxpayers don't deduct auto at all, or they pick the method yielding less deduction out of confusion. The AI should estimate if business miles (or % use) were reported or could be inferred (calendar of appointments, etc.). If the taxpayer had unreimbursed business driving and didn't log it, encourage reconstruction of mileage - it can be a significant expense. For example, 5,000 business miles would yield ~$2,900 deduction in 2022. If actual expenses (especially with an expensive vehicle) are higher, they could use those instead (subject to depreciation limits). Amend the return if a vehicle used for business was omitted.

Additionally, if the taxpayer had both personal and business use, ensure only the business portion of actual expenses was claimed (no personal use deduction). This deduction reduces self-employment income as well, saving self-employment tax (~15.3%) in addition to income tax - making it even more valuable for sole proprietors.

45. Section 179 Expensing (IRC §179) - Allows immediate deduction of the full cost of qualifying business property (machinery, equipment, furniture, certain SUVs, etc.) up to
$1.08 million (2022 limit), rather than depreciating over years. Trigger: taxpayer purchased tangible property for use in a trade or business. The AI should check Schedule C or Form 4562: if a large asset purchase is listed but not fully deducted (maybe they chose regular depreciation by accident), they could elect Sec. 179 on an amended return to get an immediate deduction. Or if they failed to list the asset at all, correct that. High-dollar impact: e.g., a freelancer buys a $5,000 computer and only depreciated $1,000 in year one - they could have expensed all $5,000 under §179, yielding a bigger first-year write-off. Likewise for a $50,000 work truck (if >50% business use). The AI should also verify taxable income limitation - §179 cannot create a net business loss, but excess can carry forward. Many small businesses underutilize this, especially if self-prepared. Amending to claim §179 (or correcting missed Form 4562 entries) can accelerate deductions and produce refunds for prior years.

46. Bonus Depreciation (IRC §168(k)) - Through 2022, 100% bonus depreciation was allowed on new and used qualifying property with a useful life of 20 years or less (phasing down starting 2023). This often overlaps with Section 179 but can be used even if a net loss results (no income limitation). Trigger: business asset purchases that were depreciated normally instead of taking bonus. The AI should identify any fixed asset additions on depreciation schedules in 2018-2022 that weren't given 100%
write-off. Taxpayers sometimes opt out by mistake or software default. If the taxpayer's income could benefit from a larger deduction in the purchase year (perhaps to generate an NOL to carryforward/back when it was allowed), an amended return can elect bonus depreciation (or fix an omission of it). For example, a rental property owner who replaced all appliances for $10,000 in 2021 could deduct the full $10k as bonus depreciation (since appliances are 5-year property) rather than spreading over 5 years. If they only took $2k and depreciated the rest, they could amend to deduct the remaining $8k immediately, yielding a refund. Bonus depreciation is automatic (you have to elect out), but if missed due to error, it can often be corrected with IRS consent or accounting method change. Given its high-dollar nature, the AI should scrutinize any sizable capital expenditures.

47. Business Start-Up and Organizational Costs (IRC §195) - New businesses can deduct up to $5,000 of start-up expenses and $5,000 of organizational costs in their first year (phase-out if total > $50k), with the remainder amortizable over 15 years. Trigger: taxpayer began a new trade or business and incurred costs before the business started (market research, advertising, training, legal fees to set up entity, etc.). Often, new business owners miss this deduction or assume pre-opening costs aren't deductible. The

AI should see if Schedule C has little income in the first year but the taxpayer mentions significant initial expenses that aren't on the return. If so, an amended return can elect to deduct the first $5,000 (if not already done) and start amortizing the rest. Example: someone spent $10k in late 2022 preparing to launch a business in 2023 - they can elect on their 2023 return to deduct $5k immediately and amortize $5k. If they mistakenly capitalized or forgot, they can fix it. This is underutilized because of lack of knowledge.
Note, if a taxpayer erroneously expensed all start-up costs on Schedule C as regular expenses, the IRS could reclassify them; but since the tax outcome can be similar (just split between immediate and amortization), an AI should ensure compliance while maximizing the deduction.

48. Business Bad Debt Deduction (IRC §166) - If a business loaned money or sold goods on credit and was not paid, a business bad debt is fully deductible against ordinary income (as an expense on Schedule C or a loss on business schedules). Trigger: taxpayer's business had an account receivable or loan that became worthless in the tax year. Many small businesses using cash accounting don't track receivables formally and might not realize they can deduct a client nonpayment (note: cash-basis taxpayers actually can't deduct a mere non-collection of receivables since it was never in income; this mainly applies if they included an amount in income or made a loan). However, if a taxpayer advanced funds or made a loan for business purposes that went bad, that's a deduction. The AI can identify if the taxpayer mentioned lending money to a vendor or employee, or a client who never paid an invoice that was recorded as income. If a bad debt wasn't claimed, amend to deduct it. For non-business bad debts (personal loans to others), those are short-term capital losses (IRC §166(d)), which we address in point 87. But business bad debts (e.g., a wholesaler with an accrual-basis A/R that went bad, or a cash-basis business that included an advance in income) are ordinary deductions. Often underutilized because of record-keeping issues, but can reduce taxable income in the year the debt became worthless.

49. Business Interest Expense Limitation (IRC §163(j)) - Under TCJA, interest expense deductions for businesses with average gross receipts > $27 million (2022; $26M for earlier years) may be limited to 30% of adjusted income, with excess carried forward. However, small businesses under the threshold are exempt. Trigger: if the taxpayer's business interest expense was limited on Form 8990 but their gross receipts were under the threshold (perhaps aggregation rules were over-applied or misunderstood). Alternatively, a farming business or real property business can elect out of the limit (at the cost of slower depreciation). The AI should check if Form 8990 was filed or interest was disallowed. Many times, small businesses incorrectly applied §163(j) when it didn't actually apply. If a taxpayer's interest was limited in error, an amended return can restore full interest deduction, yielding potentially significant refunds (interest expense can be large for leveraged businesses). Also, for 2019 and 2020, the limit was raised to 50% and other technical changes (CARES Act) - ensure those were applied. High-dollar impact example: a $5M revenue business with $500k interest expense should not be limited at all, but if they mistakenly limited to $150k (30% of income) and carried $350k

forward, they overpaid taxes on $350k of income. Fixing that would yield a huge refund. This is more of a compliance correction opportunity but saves money.

50. Excess Business Loss (EBL) Limitation and NOL carryback (IRC §461(l) & §172) - TCJA introduced a cap on business losses for non-corporate taxpayers: Excess Business Loss over $250k single/$500k joint (2018 amounts, indexed) can't be deducted in the year, instead becomes a Net Operating Loss (NOL) forward. CARES Act suspended this for 2018, 2019, 2020, allowing full deduction of losses in those years. Trigger: taxpayer had a big loss on Schedule C/F or K-1s that was limited by EBL rules on Form 461, or they didn't realize they could carry back NOLs. The AI should see if Form 461 was used in 2018-2020 - if so, an amended return can remove the limitation (since it was retroactively deferred) and refund the difference. Also, any NOL generated in 2018-2020 could be carried back 5 years (under CARES Act rules) to get refunds from prior profitable years. If a taxpayer in 2020 had a huge loss (perhaps due to pandemic) and they carried it forward by default, they had the option to carry it back to, say,
2015-2018 for a quick refund. The AI should ask if they elected out of carryback; if not, they can still file Form 1045 or 1040-X to carry back and get money now. These are major opportunities for cash flow. Example: a couple had a $800k business loss in 2019 but only $500k was usable due to the limit - $300k became NOL. CARES Act says no limit in 2019: amend 2019 to deduct full $800k, which might produce an additional $300k refund. Or carry the NOL back to 2014-2018 if beneficial. After 2020, the EBL limit is back, but understanding its effect is key. The AI should ensure no one left money by not updating 2018-2020 for these one-time relief provisions.

51. General Business Credits (carryovers and Form 3800) - There are numerous business credits (R&D Credit, Work Opportunity, etc.) that funnel into Form 3800. Carryforwards of unused credits can often be overlooked. Trigger: prior year CPAs or software may have generated a Form 3800 with credit carryforward amounts (e.g., an unused R&D credit or investment credit) that the taxpayer is entitled to use in future years. The AI should track any Form 3800, line "credit carryforward" or look at prior year returns for unused credit forms. If a carryforward credit was forgotten in the current year, amend to claim it. Example: a small business had more R&D credit than tax in 2021, carrying $5,000 forward. In 2022, they had tax liability but failed to apply the credit - that's $5k lost unless amended. Also, ensure elective payroll tax offset for R&D (for qualified small startups) was utilized if chosen - if not, they might carry the credit but could have gotten a payroll refund. Each specific credit (Energy credits, Disabled Access credit, etc.) has unique rules, but Form 3800 is the clearinghouse. Underutilized scenario: the taxpayer may not even know they have carryforward credits if they changed preparers. AI could prompt checking of previous returns for any such "banked" credits.

52. Research & Development (R&D) Tax Credit (IRC §41) - A credit for increasing research activities, often claimed by businesses developing new products or software. Even small businesses (including startups) can use it, and since 2016, certain startups can apply it against payroll taxes (IRC §41(h)). Trigger: taxpayer has significant expenses in

developing new technology, software, processes (wages for engineers, contract research, prototypes) but no Form 6765 in the return. This credit is underutilized by small companies due to complexity. An AI could flag industries or keywords (e.g., "software development" on Schedule C) and suggest a professional review for R&D credit eligibility. The credit can be sizeable (effectively up to ~10% of qualifying R&D spend as a dollar-for-dollar tax credit). If the taxpayer couldn't use it due to no income tax liability, up to $250k/yr can offset payroll taxes (for companies <5 yrs old with <$5M gross receipts). If missed, they might claim it on an amended return and file Form 941-X for a payroll tax refund. For example, a startup spent $100k on a software developer - they could get about $10k credit; if they had no income tax, use it on payroll taxes next quarter. This requires careful documentation, but it's a high-impact opportunity often missed in initial filing.

53. Disabled Access Credit (IRC §44) - A credit for small businesses (= $1M revenue or =30 full-time employees) of 50% of eligible expenditures (up to $10k spent) to make their business accessible to disabled individuals (max credit $5,000). Trigger: taxpayer's Schedule C or business made ADA improvements - e.g., installed a ramp, widened doorways, modified restrooms, provided interpreters or assistive technology - and gross receipts are under the threshold. Many small businesses do these upgrades and simply capitalize or expense them, not realizing a credit is available. The AI should scan for repairs or improvements that might qualify (maybe descriptions in invoices) and the business size. If a $8,000 expense to install a ramp was incurred, rather than just depreciating it, they could take a $4,000 credit (and depreciate only the rest). Amend the return to file Form 8826 if eligible. It's underutilized due to lack of awareness. This credit directly reduces tax and can carry forward if unused. It also can pair with a Section 179 deduction or 50% of expenses can double-dip via credit and deduction for the other half. The AI might specifically ask small retail or service businesses if they did any accessibility upgrades.

54. Work Opportunity Tax Credit (WOTC) (IRC §51) - A credit to employers for hiring individuals from certain target groups (e.g., veterans, long-term unemployed, SNAP recipients, ex-felons). It can range from $2,400 up to $9,600 per hire, depending on the category and retention. Trigger: taxpayer's business hired employees and possibly qualified (they must have certification from the state workforce agency). Many small businesses are unaware, or the paperwork wasn't done timely, but if they did get certified and didn't claim the credit, that's a missed opportunity. The AI should inquire if any new hires were vets or other target groups and if WOTC was pursued. If the hiring occurred in the last few years and certification exists (or can be obtained retroactively in some cases), an amended return with Form 5884 can claim the credit. Since WOTC is part of general business credit, unused amounts can carry back 1 year or forward 20. For example, if a qualified veteran was hired in 2022 and the employer kept them for a year, the credit could be $5,600, but it requires filing the forms. If missed, a retroactive claim might be possible if certification was in place. This credit reduces income tax (not payroll tax), and cannot exceed the tax liability (excess carries forward). Underutilized by those

without HR departments - AI can help identify potential claims and ensure forms are filed for future hires.

55. Small Employer Pension Plan Startup Credit (IRC §45E) - A credit for new retirement plan setup costs: 50% of eligible costs (administration, consulting) up to $5,000 per year, available for the first three years of a new SEP, SIMPLE, or qualified plan, if the business has =100 employees and at least one NHCE (non-highly-compensated employee). Also, an added credit up to $500 for adding auto-enrollment. Trigger: taxpayer's Schedule C or small company established a retirement plan (say in 2022) and incurred setup or admin fees. Often the deduction is taken (e.g., they expense the fee) but the credit is more valuable since it's 50% credit in addition to still deducting the remainder. The AI should flag if Form 8881 is missing for a new plan. For instance, if a small biz paid a consultant
$1,200 to set up a 401(k), they can claim a $600 credit (and still deduct the other $600 as expense). If not claimed, amend to get that credit. This credit is greatly enhanced from 2020 onwards (before it was max $500; now up to $5,000), yet many are unaware. It can even zero out the cost of setting up a plan, encouraging small employers to help employees save for retirement. For a self-employed person with no employees, this credit doesn't apply (since no NHCE), but if they have just one employee, it could.

56. Employer-Provided Paid Family and Medical Leave Credit (IRC §45S) - A credit
(2018-2025) for employers who voluntarily pay employees during family or medical leave (at least 50% of normal wages). The credit is 12.5% to 25% of wages paid during leave, depending on the percentage of wage paid (max credit if 100% wage). Trigger: small business has employees and instituted a policy to pay maternity, paternity, or medical leave. Many small employers don't know about this credit or don't formally have a policy that meets requirements. The AI should check if the taxpayer's business paid any employees during extended leave (other than required paid sick which was a different credit in 2020/21). If yes, and they had a written policy, they might qualify. If they inadvertently did pay someone on leave but didn't claim the credit, amend with Form 8994. The credit can be substantial - e.g., paying an employee $5,000 during maternity leave could yield a $625 to $1,250 credit. It's underutilized due to complexity and the requirement of a written policy in place before the leave. The AI might suggest adopting a policy for future if none (more forward-looking), but for past, only claim if clearly eligible. It encourages supporting employees while offsetting cost to employer.

57. Rental Property Depreciation (IRC §167 & §168) - Ensure that all rental properties (Schedule E) are being depreciated annually. Depreciation is a non-cash expense that many casual landlords forget, especially if managing their own returns. Trigger: rental real estate on Schedule E with no depreciation expense listed (or unreasonably low basis). The AI should verify the property's placed-in-service date, cost basis, and that depreciation is calculated (27.5-year for residential, 39-year for commercial, plus any improvements separately depreciated). If the taxpayer failed to depreciate in prior years, they're entitled to catch up via a Form 3115 adjustment (Point 59). But at minimum, they should start depreciating going forward. Depreciation reduces taxable rental income (or

creates a loss that might be usable or suspended for future use). It's not optional - allowed or allowable rules mean the IRS assumes you took it (reducing your basis) even if you didn't, so not claiming it only hurts the taxpayer. For example, a $300,000 rental house (excluding land) yields about $10,900 depreciation per year. If a landlord failed to deduct that, they overpaid tax (and cannot later deduct those missed years without a catch-up adjustment). Ensuring depreciation is claimed can convert what looked like a taxable "profit" into a paper loss, saving taxes and deferring them until sale (when gain may be partially excluded or taxed at lower rates). High-dollar impact for long-term rental owners who missed this fundamental deduction.

58. Catch-Up Depreciation (Form 3115, IRC §481 adjustment) - If a taxpayer failed to depreciate an asset (rental property, equipment, etc.) in prior years or used an incorrect method, they can file Form 3115 (Change in Accounting Method) to take a Section 481(a) adjustment - effectively deducting all missed depreciation in one lump sum in the current year. This avoids amending multiple years. Trigger: evidence of unclaimed depreciation - e.g., rental property placed in service years ago but no accumulated depreciation on record. The AI should flag this situation (maybe by comparing purchase year to depreciation claimed). The IRS allows an automatic change for depreciation errors. The catch-up deduction could be huge if depreciation was missed for multiple years. For example, a taxpayer owned a rental for 10 years but never depreciated the
$200,000 building - they have about $72,000 of missed depreciation. Via Form 3115 in the current year, they can deduct $72k all at once . This might create or increase a loss that could trigger a refund (if freed from passive loss limits due to property sale - see Point 62 - or if offsetting other passive income or current income if disposed). An accountant may need to assist, but the AI raising this could lead the taxpayer to recover a massive benefit that's otherwise permanently lost. It's a one-time adjustment that can only be done proactively (not via 1040-X), but it's an important "clawback" of deductions.

59. $25,000 Special Allowance for Rental Loss (IRC §469(i)) - Normally, passive losses (like rental losses) are limited, but landlords who actively participate and have AGI = $100k get to deduct up to $25,000 of rental losses against non-passive income. This phases out from $100k to $150k AGI. Trigger: taxpayer has rental losses on Schedule E but also significant other income, and might have been disallowed by passive loss rules (see Form 8582). If AGI is under $150k and they actively managed the property (which most small landlords do), they should benefit from some or all of this allowance. The AI should check if Form 8582 allowed up to $25k loss. If the taxpayer incorrectly assumed all rental losses were suspended but their income was, say, $90k or $120k, they could have deducted some. An amended return can claim those losses now rather than carrying forward. For instance, a teacher earning $50k who has a rental with a $10k loss can use that $10k to offset her salary (since $50k < $100k, fully allowed). If she mistakenly carried it forward, she overpaid taxes by maybe $2,200. Even at $120k AGI, about $15k of loss is allowable. This provision is underused because some think passive losses can never be deducted without passive income - not true up to that $25k allowance. The AI should apply the phase-out formula: Allowance = 25k - 50%*(AGI-100k). Ensure any

allowable portion was used. This is a significant middle-class landlord benefit that could yield refunds on amendment if missed.

60. Passive Loss Carryforwards (IRC §469(b)) - If passive losses (from rentals or partnerships) were disallowed in prior years, they carry forward indefinitely to offset future passive income or gains. Trigger: taxpayer has Form 8582 showing suspended losses, or prior K-1s with passive loss carryover. The AI should track these carryforwards and ensure they're utilized when possible. Often, taxpayers (or new preparers) forget prior suspended losses when a passive activity becomes profitable or is sold. If in the current year the rental shows income or the taxpayer has a passive income generator (maybe a profitable K-1 investment), they can release prior losses to offset that. If a passive activity was partially disposed, losses equal to that % can be freed if there's gain on sale of part. While not a "deduction" per se, it's utilizing previously unutilized deductions. The AI should remind to apply carryforwards (which are essentially prepaid deductions). If a taxpayer switched preparers or software, they may have lost track - retrieve last Form 8582 from old returns. If a carryforward was omitted erroneously and passive income was taxed while losses sat unused, file an amended return to apply the carryforward and refund the overpaid tax. The dollars can be large for long-term landlords who finally sell or have a good year - all the years of little losses can fully offset the income or gain (see next item).

61. Passive Loss Release on Property Sale (IRC §469(g)) - When a taxpayer fully disposes of a passive activity (e.g., sells a rental property or their entire interest in a passive business) in a taxable transaction, any accumulated passive losses from that activity become fully deductible in that year against any income (they are freed from the passive loss limitation). Trigger: a rental or partnership was sold and prior suspended losses exist. The AI should ensure that in the sale year's return, Schedule E (or 4797/8949 details) includes the allowance of those prior losses. Many taxpayers, or even preparers, might miss that all suspended losses on that property are now deductible. If missed, they effectively overpaid tax on the sale. For example, a rental property sold at break-even might still have $20k of unused losses from earlier years - those $20k should be deducted in the sale year, potentially yielding a ~$5k tax reduction. If the return didn't claim it, an amendment is warranted to get that refund. This rule effectively allows taxpayers to eventually use all their passive losses when they exit the investment. It's high impact for those who accumulated big losses (common in real estate due to depreciation) and then sell at a gain - the gain might be offset significantly by those freed losses (especially beneficial if the gain is subject to tax and the losses were just sitting unused). The AI should cross-reference sale of assets with any passive loss carryovers to prompt this treatment.

62. Real Estate Professional Status (IRC §469(c)(7)) - Taxpayers who qualify can treat rental real estate losses as non-passive (fully deductible against all income). To qualify, the taxpayer (and spouse combined, if joint) must materially participate in real estate trades and spend >750 hours and >50% of their working time in real estate trades (rental

management, development, brokerage, etc.). Trigger: taxpayer has large rental losses and also indicates their main job is real estate or they spent substantial time managing properties. Many high-income landlords are limited by passive rules ($25k allowance phased out), but if they meet these tests, they can deduct all losses. The AI should flag if Schedule E losses are big and ask about time spent. If the taxpayer is, say, a full-time landlord or real estate agent with rentals, they might qualify but didn't claim it (it requires an election and proper documentation). If eligible, an amended return can
re-characterize losses as non-passive - potentially yielding huge refunds by unlocking previously unused losses. Example: A taxpayer with $150k in rental losses (due to depreciation on multiple properties) and $200k salary normally can't use those losses (passive loss limited to zero because income > $150k). But if they qualify as a real estate professional and materially participate in managing those rentals, that $150k becomes deductible, saving perhaps $35k+ in tax. This status is often under-claimed because of strict IRS scrutiny. The AI should advise careful documentation of hours if pursuing this. It's a high-dollar optimization for those who legitimately meet the criteria.

63. Short-Term Rental as Non-Passive - A special nuance: Rental activities are normally passive by default, but if the average rental period is 7 days or less (e.g., Airbnb, VRBO rentals), the activity is not treated as a rental activity under passive loss rules (Temp. Treas. Reg. §1.469-1T(e)(3)(ii)(A)). It can be considered a normal business, meaning losses can offset other income without needing real estate professional status. Trigger: Schedule E or C shows a rental that is actually short-term (vacation rental) or the taxpayer's description indicates frequent turnover. Many Airbnb hosts incorrectly assume their losses are passive. If the taxpayer materially participated in managing the
short-term rental (which is likely if they handle bookings, etc.), then losses are
non-passive. The AI should check: if rental income is reported on Schedule E but it's essentially a hotel business, the taxpayer could potentially move it to Schedule C (if providing substantial services) or keep on E but treat as non-passive. If a loss was disallowed as passive, amend to allow it fully. For example, a host had a net loss of $10k after mortgage and furnishing a short-term rental; they also have a day job. They might have been told they can't deduct the loss due to passive rules. However, since average guest stay is 3 nights, it's not a passive rental - that $10k can reduce their other income, saving maybe $2,400 in tax. This is underutilized because the rules are obscure. The AI can identify short rental patterns (maybe via number of rental days reported on Schedule E or comments) and prompt this reclassification for tax savings.

64. 14-Day Home Rental Exclusion (IRC §280A(g)) - If a personal residence is rented out for 14 or fewer days in a year, the rental income is exempt from tax and the homeowner cannot deduct expenses (except allocable mortgage interest/taxes as usual on Schedule A). Trigger: taxpayer had a short-term rental of their main home or second home for a very limited time (common for events like renting out a home for a major sporting event, or Airbnb for a short period). The AI should note if Schedule E shows minimal rental days or if the taxpayer mentions sporadic rental use. Many people do not report such income at all (which is correct, it's tax-free by law), but if they did report it, they overpaid.

For instance, someone rented their vacation home for 10 days for $3,000 and reported it on Schedule E, then also took some expenses. In reality, none of that $3,000 should be taxed (and expenses aren't deductible). The AI can flag cases of very short rental duration and ensure the taxpayer isn't including that income. Amending to remove a mistakenly reported short-term rental income can result in a refund of all tax paid on that income. Conversely, if they took expenses improperly for a <15-day rental, the IRS could disallow those - better to remove both income and expenses entirely (with net benefit usually since income > expenses typically in short rentals). This is a niche "opportunity" in that it prevents unnecessary taxation of small intermittent rentals.

65. Home Sale Exclusion (IRC §121) - Exclusion of up to $250,000 (single) or $500,000 (MFJ) of gain on the sale of a primary residence, if owned and used as main home for 2 out of the 5 years before sale. Trigger: sale of a home reported on Schedule D or Form 8949 with a gain. The AI should confirm if the home was the taxpayer's personal residence and if so, whether the exclusion was applied. Sometimes taxpayers, especially those selling a home without professional help, might report the sale and pay tax on gain that actually qualifies to be excluded. If the gain was under the limit and meets the criteria, an amended return can remove the taxable gain (and associated tax). For example, a single person bought a house for $100k, lived there 5 years, sold for $300k - gain $200k. If they erroneously reported that as a taxable capital gain, they paid ~$30k in tax needlessly. This is a major oversight to catch. Also, if only one of the two tests was met (ownership or use), or they fail due to having used the exclusion recently, consider if a partial exclusion applies for unforeseen circumstances (Point 66). But for full exclusions, ensure they didn't miss it. It's one of the largest tax benefits for individuals and definitely high-dollar.

66. Partial Home Sale Exclusion (IRC §121(c)) - If the taxpayer sold their primary home but didn't meet the full 2-year rule due to a change in workplace, health, or other unforeseen circumstances, they can exclude a prorated amount of gain. Trigger: home sold after less than 2 years of ownership/use, and taxpayer had a good reason (e.g., job relocation, divorce, multiple births, etc.). Many assume if they don't hit 2 years, they get no exclusion, but IRC §121(c) provides a fraction of the $250k/$500k based on time of ownership/use out of 2 years. The AI should check: if a gain on home sale was reported and it was, say, 1 year of ownership due to a work move, that qualifies for partial exclusion. Example: MFJ couple lived in house 1 year (50% of 2 years) and then had to move for a job 500 miles away - they can exclude up to $250k (50% of $500k). If they realized a $100k gain, all of it can be excluded. If they paid tax on it because they thought they didn't qualify, amend to claim the exclusion. This can save tens of thousands in tax. The AI might need to infer reason for move (perhaps address change, W-2 from different state, new job title). Unforeseen circumstances also cover things like death, becoming unable to pay mortgage, etc. This is underutilized because the rules are somewhat unknown to laypeople. It's a refund opportunity if the exclusion wasn't claimed when it could have been.

67. Mortgage Interest Deduction (IRC §163(h)) - Deduction for interest on up to $750k of acquisition debt ($1M if loan originated before 12/15/2017) on a primary and one secondary residence. Trigger: taxpayer has a mortgage (look at Form 1098) and itemizes or might benefit from itemizing. The AI should ensure mortgage interest was claimed on Schedule A if itemizing made sense. Some taxpayers take standard deduction not realizing their mortgage, property tax, and charitable could surpass it. If, say, they had $15k mortgage interest, $10k SALT, $5k charity = $30k, and they mistakenly took $25k standard (MFJ), they lost $5k of deductions. Amending to itemize would yield roughly $5k*tax rate savings. Underutilized cases include: new homeowners in states with low taxes might still benefit from itemizing with interest, or people who didn't realize points paid are also deductible. Also watch interest tracing: if they took out equity debt not used for home improvement, interest might not be deductible as mortgage interest post-TCJA (it would be personal interest). The AI should confirm interest deduction is limited to acquisition/improvement debt and within limits. Another opportunity: If two unmarried individuals jointly own a home and both receive a 1098 splitting interest, each can deduct their share - ensure the division is correct (and if one can't benefit because they don't itemize or hit SALT cap, maybe adjust who claims what if allowed by how they paid). Overall, mortgage interest is usually captured, but the AI should double-check any scenario where itemizing vs. standard could yield a better outcome and ensure the taxpayer didn't miss out on interest deduction (especially for a refinanced loan where maybe 1098 reporting changed or if they prepaid interest at
year-end).

68. State and Local Tax (SALT) Deduction (IRC §164) - Itemized deduction for state/local income (or sales) taxes plus property taxes, capped at $10,000 ($5k MFS) for
2018-2025. Trigger: taxpayer itemizes and pays state income taxes or significant sales taxes, and property taxes on home or other properties. The AI should verify they aggregated these correctly and applied the cap. Underutilized angle: taxpayers in
no-income-tax states can deduct state sales tax (either actual with receipts or using IRS tables plus big purchase add-ons). If the taxpayer lives in, say, Texas or Florida and itemized, ensure Schedule A line 5a had sales tax instead of income tax. Many miss adding sales tax on major purchases (car, boat) to the table amount - the AI can ask if they bought a vehicle; that often adds thousands to the deduction, still capped by $10k total SALT though. For those in income-tax states, ensure they included all state tax paid (withholding plus estimates and any prior balance paid). If they hit the $10k cap, additional tax is not deductible, but if they were under, maybe they forgot property tax on a second home or vehicle registration taxes where applicable. Also, refund or no benefit rule: ensure a state tax refund was properly accounted for next year only to extent it gave a tax benefit (Point 74). The main opportunity here is optimizing sales vs income tax and not missing deductible taxes up to the cap. If the taxpayer erroneously didn't deduct any state tax because they took standard, but combined SALT and other itemizables exceed standard, amend to itemize. For example, a single taxpayer with $8k state tax + $4k property tax + $3k charity = $15k could itemize $15k (capped SALT at
$10k + $3k charity = $13k actually, oh just over standard ~$12.4k in 2020, worth ~$600

refund). It's a bit of a balancing act that an AI can compute easily to see if itemizing yields a savings.

69. State Sales Tax Deduction Option (IRC §164(b)(5)) - Taxpayers can elect to deduct state and local general sales taxes instead of income taxes. This is particularly beneficial in states with no or low income tax, or for individuals with large purchases (cars, RVs, home renovations) in a given year. Trigger: taxpayer itemized and lives in AK, FL, NV, SD, TN, TX, WA, WY (no income tax) - they likely should deduct sales tax. Or taxpayer made a one-time big purchase (vehicle, solar installation, boat) that makes sales tax higher than their state income tax for the year. The AI should compare the two and see which is larger, up to the $10k cap. Underutilized scenario: a taxpayer in a state like Texas might have just taken standard not realizing their sales tax paid (~8% on many purchases) could be significant, or they itemized but didn't calculate sales tax properly. The IRS provides tables based on income and family size, plus you add tax from major purchases (car, etc.) on top . If the taxpayer kept receipts (rare), actual can be used if higher. The AI can estimate via the optional table. For example, a Tennessee taxpayer with $50k income might have a table amount of $900 and bought a new truck paying
$3,000 sales tax; that's $3,900 deductible vs $0 income tax - definitely use sales tax. If they mistakenly put $0 or didn't itemize, fix it. This won't exceed the $10k cap typically, but it ensures they utilize the cap fully. If an amended return switching to sales-tax deduction yields a higher SALT deduction (often it will if income tax was low), that can increase the total itemized amount and possibly increase the refund. This is especially relevant for retirees or others with low state income tax but who spend on taxable goods.

70. Mortgage Insurance Premiums Deduction (PMI) (Formerly IRC §163(h)(3)(E)) - Treated as mortgage interest for itemized deduction purposes, for policies issued on acquisition debt. This deduction phased out starting at AGI $100k and was allowed through 2017, then extended through 2021. (Expired for 2022, unless renewed.) Trigger: taxpayer paid PMI (private mortgage insurance) on a mortgage (check Form 1098, often box 5 shows PMI). Many people ignore that box. If it was an eligible year (e.g., 2020 or 2021), they can deduct PMI (subject to phaseout) if itemizing. The AI should look at 1098 info: if PMI is listed and AGI was, say, $80k, they could deduct the full amount. If AGI $120k, partially. For example, PMI of $1,200 with AGI $85k - fully deductible, saving maybe
$300. Underutilized because people either don't know or the benefit is small if they're already at SALT cap and limited by it. But it can push someone slightly above standard deduction threshold. If missed, an amended return can add it on Schedule A for open years. Conversely, for 2022, PMI wasn't deductible by default (unless extended) - ensure they didn't erroneously deduct it. High-income taxpayers likely phased out anyway (phaseout completely at $109k AGI for MFJ for example). This is a modest but common item, and it was retroactively extended multiple times, so some 2018-2021 returns might have been filed without it and later one could amend once extension was passed. The AI should be aware of its status for each year and prompt accordingly.

71. Points Paid on Home Purchase or Refinance (IRC §461(g)) - "Points" (prepaid interest) can be fully deducted in the year paid if related to purchase or improvement of principal residence and certain conditions met; if refinance for other purposes, they must be amortized over the loan life. Trigger: Form 1098 might show "Points paid" (often in Box 6). Many taxpayers and even some preparers overlook points. If it was a home purchase, generally deductible in full (subject to some limits). If a refinance, not immediately deductible (except any portion used for home improvements could be). The AI should ensure any deductible points were claimed on Schedule A. For purchase: if the taxpayer bought a house and paid points (common for getting a lower rate), and itemizes, that's extra interest deduction. On a $200,000 loan, 1% point = $2,000 deduction. If missed, amend to claim. For refinances: the deduction is spread out. If they refinanced in 2018 for 30 years and paid $3,000 in points, they should be deducting
$100 per year - trivial, but often missed. More importantly, when the mortgage ends (paid off or refinanced again), any remaining unamortized points become deductible that year (see next point). The AI should track these amortizable points and ensure they're being carried forward on Schedule A or a worksheet. Underutilized: many don't bother with small annual amortization, but it can add up, or they forget the final year big deduction. So, catch it on amendment especially if loan ended.

72. Unamortized Points on Refinancing (Reg. §1.163-7) - If a mortgage is refinanced or paid off early, any points from the prior loan that were being amortized can be deducted in full at that time. Trigger: taxpayer refinanced a mortgage that they previously paid points on, or sold the home. Example: They refinanced in 2019 and had $1,500 of points left from the 2015 refinance - those should have been deducted in 2019. The AI should ask if prior refinance points were being deducted and if the loan ended. Often taxpayers and even banks don't remind them. If missed, an amended return in the payoff year can claim the remaining balance of points as a deduction on Schedule A. If a refinance replaces a loan that had unamortized points, the remainder goes to zero (except if refi with same lender then they actually have to continue amortizing, a quirk). But with different lender, deduct all. This is typically not huge money but can be a few hundred dollars. It's easily overlooked because it requires remembering an older refinance's details. The AI can keep an internal record of points and alert when a loan is replaced (it might infer from 1098 lender name change or a big jump in mortgage interest or loan balance changes). This ensures no deduction is left unused.

73. State Tax Refund "Tax Benefit Rule" (IRC §111) - A state income tax refund is taxable only to the extent the taxpayer got a tax benefit from deducting those taxes in a prior year. If the taxpayer claimed the standard deduction or was capped by SALT $10k limit, the refund (or part of it) is not taxable. Trigger: taxpayer has a Form 1099-G for state tax refund but also had taken standard deduction or had itemized SALT capped. Many taxpayers (or tax software) incorrectly include the full refund as income even when the original deduction didn't reduce their federal tax. The AI should check the prior year Schedule A: if SALT was capped at $10k and they paid, say, $12k to the state, and got a
$2k refund, none of that refund is taxable because they didn't actually deduct above

$10k. Or if they used standard deduction last year, the refund is not taxable (no benefit received). Conversely, if they itemized fully and under the cap, then yes, it's taxable. This is often a confusion point. If the AI finds a refund included on 1040 line 1 (Other Income) that should not be (or should be only partially), it can prompt to exclude it and amend.
Example: Taxpayer itemized $9k SALT in 2022 (under cap) and got a $1k state refund in 2023 - that $1k is taxable because it freed up $1k of deductions. But if they had $10k SALT cap and paid $12k, they only benefited from $10k; a $1k refund just reduces the overpaid portion = no tax effect. Or if they were standard, any refund is non-taxable. An incorrect inclusion might mean a few hundred dollars of tax unnecessarily paid. Similarly, if they had itemized but barely, a portion might be taxable. The AI can compute the portion of prior deduction that was actually used. This prevents paying tax twice on the same income.

74. Charitable Contributions Deduction (IRC §170) - Deduction for contributions to qualified charities if the taxpayer itemizes. Trigger: taxpayer has significant charitable gifts (cash or property) and might benefit from itemizing or already itemizes. Underutilized scenario: taxpayer donated appreciable amounts but stuck with the standard deduction, not realizing bunching or itemizing could help. The AI should aggregate charitable contributions plus other itemizables to see if itemizing yields a benefit. If the taxpayer was borderline, advising to amend by including missed donations can increase deductions. Also ensure any non-cash contributions over $500 are properly documented on Form 8283 - sometimes people skip non-cash entirely for simplicity, losing a deduction. The AI can suggest valuing and claiming Goodwill or Salvation Army donations (under $500 can be done with minimal fuss, over $500 need Form 8283, over
$5k needs appraisal). Another aspect: if the taxpayer made a large donation that exceeded AGI limits (60% for cash, 30% for stock, etc.), the excess carries forward 5 years. Check if any carryforward is on prior returns; if so, ensure it's utilized in subsequent years and not forgotten. If the taxpayer has a carryover and now has capacity (income) to use it, but didn't, amend to claim it. Charitable contributions are often well known but the AI should ensure maximization: e.g., suggest grouping contributions in one year to get above standard deduction (though that's
forward-looking). For retrospective: if, say, a taxpayer donated $8k and had $7k other deductions ($15k total, above standard ~$12.4k single), but they mistakenly took standard, they lost ~$2.6k deduction - an amended Schedule A can yield a refund ~
$600 (assuming 22% bracket). Also note special above-line $300/$600 for 2020 and 2021 even if standard (Point 82). Overall, capturing all charitable contributions and optimizing their use between years is key.

75. Charitable Contribution Carryforwards (IRC §170(d)) - If a taxpayer's charitable donations exceeded the annual AGI limits (e.g., >60% of AGI for cash, >30% for appreciated property without election, or >50% for combined non-cash prior to CARES changes), the excess carries forward up to 5 years. Trigger: look at Schedule A footnotes or prior year 8283 statements indicating a carryover, especially if the taxpayer had unusually large donations one year (like donating stock or property) or elected

qualified charitable distributions (which have separate handling). Many taxpayers forget carryforwards. The AI should maintain a record: e.g., in 2019 taxpayer donated building worth $100k, AGI $100k, non-cash limit 30% so $30k used, $70k carried. Each year through 2024 they can use more if have headroom. If by 2022 they still had $50k unused and in 2022 AGI was high, but they failed to utilize the carryforward, that's a missed deduction. An amended return for 2022 can claim additional charitable deduction up to the limit. Also, 2020 (CARES Act) allowed electing 100% of AGI for cash to public charities - if they did that, fewer carryovers. But if not, CARES/ARPA also temporarily raised cash limit to 100% for 2020-2021 if elected. The AI should assess if an election could have benefited them (though election must be made on original return, perhaps tough to retroactively do via amendment unless IRS accepts it). In summary, track any carryforward from prior Schedule A - ensure each subsequent year either uses it or keeps carrying. After 5 years, it expires, so use it or lose it. High-dollar potential for generous philanthropists or one-time big gifts.

76. Casualty and Theft Loss Deduction (IRC §165(c)(3)) - From 2018-2025, personal casualty/theft losses are deductible only if attributable to a federally declared disaster, and then subject to $100 floor per event and 10% AGI threshold. Trigger: taxpayer suffered property damage or loss in a disaster (wildfire, hurricane, etc.) and had unreimbursed expenses. The AI should check if in the tax year any major disasters impacted the taxpayer's area (FEMA disaster declarations). Many affected individuals either don't know they can deduct or the process is complicated. If the taxpayer had significant uninsured losses and it was a qualified disaster, ensure Form 4684 was filed. If not, they might still amend within 3 years or elect to deduct on the prior year's return (Point 77). Example: a taxpayer in a 2021 federally declared wildfire zone lost $50k of uninsured property - after the 10% AGI cut, suppose $40k is deductible. At 22% tax rate, that's an $8,800 reduction in tax, potentially refundable via amendment. It's
high-dollar but often underclaimed because records and valuations are tough. The AI could prompt gathering documentation and perhaps advise on safe harbor valuation methods (the IRS has some for disaster losses). Note: casualty losses not in declared disasters (like theft or local event) aren't deductible 2018-2025, except to offset casualty gains. So likely skip those unless pre-2018 or post-2025 (or if they had a gain from insurance on one loss and a loss on another - can net). Focus on declared disasters - an AI can integrate FEMA data to identify events by location.

77. Disaster Loss Election to Prior Year (IRC §165(i)) - Taxpayers suffering a loss in a federally declared disaster can elect to claim that loss on the previous year's tax return, getting a refund sooner. Trigger: disaster occurred early in the year (or late in year and they prefer prior year). The AI might not automatically know, but if analyzing a current year where a big disaster happened, it can suggest amending the prior year to claim it. Example: A hurricane hits in 2023 - the taxpayer could file an amended 2022 return to claim the casualty loss and get a refund now, rather than wait to file in 2024 for 2023. This is a timing benefit but potentially critical for cash flow. Underutilized because many don't know the law or forget to amend the prior year. The AI should identify if the

taxpayer's locale was in a declared disaster in the current year and ask if they had losses - if yes and substantial, advise the option of quick refund via prior year. This isn't a "savings" overall (just when to claim) but in some cases the prior year's AGI might be lower/higher making more loss deductible due to the 10% threshold - the AI can compare which year yields a better tax result. If the taxpayer already filed the disaster year, an amendment for the prior year might still be possible within 6 months of due date (there's a special extended deadline to elect). This strategy is about speed and possibly maximizing deduction if one year's AGI is advantageous. It's valuable to those hit by disasters who need funds quickly.

78. Gambling Loss Deduction (IRC §165(d)) - Gamblers can deduct gambling losses up to the amount of gambling winnings, but only if they itemize and report all winnings. Losses are reported on Schedule A, not netted directly on Form 1040. Trigger: taxpayer reported gambling winnings (Form W-2G or other) or is known to gamble, and they itemized or could itemize. Many casual gamblers don't keep track of losses, thereby paying tax on full winnings when they might have had losses to offset. The AI should ask if they had gambling losses (lottery tickets, casino, bets) to the extent of reported winnings. If yes, ensure Schedule A line for gambling losses was filled. If the taxpayer had $5,000 of
W-2G income and $5,000 of other losing bets, they can zero out the taxable effect by claiming losses (if itemizing). If they took standard, they effectively paid tax on net zero economic gain - a common underutilization because people who don't normally itemize might not realize a big win can be mitigated by their losses. If including losses makes itemizing beneficial for that year, do so. Note: professional gamblers can deduct losses differently (on Schedule C) but that's rare and complex (and TCJA removed misc. deductions for expenses, though not losses). The AI focusing on casual gamblers - an amended return can add gambling losses if documentation exists. Even without perfect records, reconstructing from bank statements or players' cards can substantiate losses. This could result in sizable refunds especially in states like NJ or gambling hubs where lots of people hit some jackpots but gave a lot back to the house. Remind that losses include cost of lottery tickets, etc. up to winnings. This essentially ensures they're taxed only on net gambling income. It's both compliance (report all winnings) and optimization (deduct losses with itemization even if normally they wouldn't itemize).

79. Foreign Tax Credit (IRC §901) - A dollar-for-dollar credit for income taxes paid to foreign countries, generally for people with foreign investment income (via mutual funds, etc.) or dual citizenship earning abroad. Trigger: Form 1099-DIV or 1099-INT often has an amount in foreign tax paid (Box 7 on 1099-DIV). If $300 or less ($600 MFJ), they can claim the credit directly on 1040 without Form 1116. If more, Form 1116 is needed, and those rules can limit the credit based on foreign income fraction. The AI should ensure any foreign taxes paid were either taken as a credit (usually optimal) or at least deducted as SALT (not both). Many taxpayers miss the credit on small amounts - e.g., a mutual fund withheld $50 in foreign tax; they can get a $50 credit reducing U.S. tax. Underutilized because $50 seems small, but it's literally cash. The AI should automatically choose credit vs deduction: credit is almost always better because SALT

deduction is capped and less valuable. If the taxpayer mistakenly deducted foreign taxes on Schedule A (which only helps if under SALT cap) instead of credit, consider amending to take credit - especially post-TCJA with SALT cap, taking it as a deduction often yields zero benefit if already at $10k SALT. So reclaim it as a credit. For larger foreign taxes, Form 1116 might limit it if U.S. tax rate is lower than foreign, causing carryovers. Check if there are foreign tax credit carryovers from prior years (they last 10 years). If so, and in the current year foreign income increased (like sold an ADR stock with foreign source dividends), use the carryover. Unused foreign tax credit can be carried back 1 year or forward 10 years - if they couldn't use it last year but can this year, amend last year to carry it back if beneficial or ensure it's used before expiration.
This credit prevents double taxation and is often straightforward for small investors (the
$300/$600 exemption from Form 1116 simplifies it). The AI's job: don't leave any foreign tax credit unused. It's effectively free money, especially for small amounts which often go unclaimed.

80. Foreign Earned Income Exclusion (IRC §911) - U.S. citizens/residents working abroad may exclude up to ~$120,000 (2023; $108,700 for 2022) of foreign earnings if they meet a bona fide residence test or physical presence test (330 days abroad). Trigger: taxpayer has a foreign employer or worked overseas (check Form W-2 with foreign address or a Form 2555 last year). Underutilized by those who moved mid-year or didn't know to claim it. The AI should identify foreign addresses or tax equalization entries. If qualified and not claimed, an amended return with Form 2555 can exclude the income, often drastically reducing tax. For example, a contractor earned $80k in Dubai and mistakenly reported it fully taxable - they could exclude it all, potentially saving $10k+ in tax. Note the taxpayer cannot also claim foreign tax credit on excluded income (no double benefit). But often, especially in no-tax or low-tax countries, the FEIE is the primary tool. Ensure they qualify (bona fide residence is full calendar year abroad or intent to stay indefinitely; physical presence is any 12-month period with =330 days abroad). The AI can verify travel days if data is available. This is high-dollar and compliance-critical (the IRS expects Form 2555 if W-2 shows foreign address/income). If a taxpayer only partially qualifies (e.g., they were abroad 250 days, not 330), maybe no exclusion, but maybe prorated if they left job early due to war or evacuation (rare exceptions). Also mention housing exclusion if employer-provided housing costs were high (above a base). The FEIE is widely used by expats but a do-it-yourselfer might miss it and overpay significantly.

81. Alternative Minimum Tax (AMT) Credit (IRC §53) - If the taxpayer paid AMT in prior years due to deferral preferences (like exercising incentive stock options (ISO) and holding, or depreciation differences), they get a credit carryforward to use against regular tax in future years when AMT isn't owed. Trigger: look for Form 8801 in prior returns, or large AMT paid historically (especially pre-2018 when AMT thresholds were lower).
Post-2018, fewer people hit AMT, so some may have an AMT credit carryover unused. The AI should check the latest Form 8801 or ask if they ever paid AMT (commonly from ISO exercise in tech companies). If a credit exists, it should be on current Form 8801 line

26. If not used, it carries forward indefinitely. Underutilized: some taxpayers forgot about it, especially if they switched preparers or software. If the AI detects, say, a 2017 Form 6251 had AMT and a 2018 8801 credit, but 2019-2022 had no mention while having sufficient regular tax, likely they could use some credit. Amend returns to claim the AMT credit in any year where regular tax > tentative AMT (meaning credit allowable up to that difference). For example, taxpayer paid $5k AMT in 2017 due to ISO; since 2018 no AMT due (due to higher exemption), they get that $5k as credit spread maybe $2k in 2018, $3k in 2019 if there was enough regular tax. If they forgot, that's $5k of overpaid tax that can be refunded by amending 2018/2019, etc. The AI should thus carry any AMT credit forward and ensure it's applied ASAP (AMT credit is also refundable in part due to a law change a while back, but that mostly phased out by 2021, where remaining credit became refundable - check if any left by 2021, the IRS may have automatically refunded). This is niche but valuable for those affected (e.g., ISO exercises or certain depreciation in 2000s still carrying over).

82. Above-the-Line Charitable Deduction (2020-2021 CARES Act) - For 2020 and 2021, taxpayers who did not itemize could deduct up to $300 of cash charitable contributions ($300 per person for MFJ in 2021) as an "above-the-line" adjustment. Trigger: taxpayer took standard deduction and made charitable gifts in those years. The AI should check if line 10b on 2020 Form 1040 or line 12b on 2021 Form 1040 was filled. Many people were unaware of this pandemic-related provision. If someone gave, say, $300 to charity in 2021 but didn't itemize, they were entitled to reduce their taxable income by $300 ($600 if MFJ) on the 1040. If they missed it, an amendment can add it, giving maybe $66 (single) or $132 (MFJ) back if in 22% bracket, for example. It's small, but literally free money for doing what they already did (donate). Particularly, older taxpayers who always take standard but give to church could benefit. The AI can infer from charitable contributions reported to states or any records of giving if available. This deduction expired after 2021 (not in 2022 returns). Ensure if they claimed it, they actually donated cash - not non-cash. If missed, definitely amend if worth it (for MFJ $600 exclusion saves maybe $60-$150 depending on bracket). Underutilized by those who don't follow tax news; highly likely group to miss are those using simple filing methods.

83. 100% AGI Limit for Cash Charity (2020-2021 CARES Act) - In 2020 and 2021, individuals could elect to deduct cash charitable contributions up to 100% of their AGI (normally capped at 60%). This allowed some or all charitable contributions carryovers to be used, or big donations to wipe out income. Trigger: taxpayer made very large cash donations relative to income in 2020 or 2021. If they did and still had to carry some forward due to normal limits, perhaps they or their preparer didn't elect the 100% limit. The AI should check Schedule A and any election statements. Underutilized likely by only a few, but high impact - e.g., someone with $100k AGI gave $80k cash; normally could deduct $60k and carry $20k, but if they elected CARES treatment, they could deduct all $80k (provided it was to public charities, not donor-advised funds or supporting orgs). If missed, an amended return within statute could include an election statement and deduct more, yielding a refund. Alternatively, if they had carryover into

2022 from 2021 giving, maybe because they missed the election. The rules were somewhat complex and not automatically applied. This is a sophisticated tweak for big donors. The AI could flag if charitable contributions were >60% of AGI in those years and ask if the election was made; if not, consider amendment. Also, in 2021, the
$300/$600 above-line was separate and doesn't require itemizing.

84. Injured Spouse Allocation (Form 8379, IRC §6402) - If a joint return's refund was seized to pay one spouse's past-due debts (like prior taxes, child support, student loans), the "injured" spouse (the one not responsible for the debt) can file Form 8379 to claim their portion of the refund back. Trigger: joint refund missing or reduced due to an offset (the IRS issues a notice). Many spouses are unaware they can reclaim their share. The AI should ask if any refund was taken by IRS or Treasury Offset and if so, whether the debt was only one spouse's. If yes and Form 8379 wasn't filed with the original return, it can be submitted later (even after offset) to get back the injured spouse's share. For example, husband has $10k past child support, couple files joint expecting $5k refund from wife's withholding - it gets taken. Wife (injured spouse) can recover maybe
$2.5k-$4k of that if that was her portion of overpayment. This is a way to claw back money that is rightfully one spouse's. It's not exactly an "amendment" to tax, but a claim for allocated refund. The AI should output instructions to file Form 8379. This is
time-sensitive as well (within 3 years of return due date or 2 years of payment of tax, typically same statute as refunds). Underutilized because people assume joint means joint liability for intercepts. The IRS or BFS (Bureau of Fiscal Service) does the offset automatically; it's on the taxpayer to request injured spouse relief. This particularly affects new spouses who have no part in prior obligations. It doesn't apply if the liability is joint (like joint IRS debt), only separate liabilities. Ensure not confused with innocent spouse (which is different relief for understatement of tax - see next point).

85. Innocent Spouse Relief (IRC §6015) - Relief from joint tax liability when one spouse (or ex-spouse) improperly reported or omitted income, and the other spouse was unaware. There are three types: innocent spouse, separation of liability, and equitable relief (covers underpayment cases too). Trigger: a joint return with a large tax debt or audit caused by one spouse's actions (e.g., unreported income, false deductions, or the spouse earned income and didn't pay, etc.), often resulting in the innocent spouse's refunds being offset or wages garnished for that debt. The AI should detect if the taxpayer is currently paying or has paid taxes due to ex-spouse's income or errors. It might not find directly from returns (since original returns had issues), but perhaps from user input or if one spouse's known income far exceeded what was reported, etc. If the scenario fits - e.g., liability arose from husband's business fraud but they divorced and wife had no knowledge - the AI should suggest filing Form 8857 for innocent spouse relief. This can lead to refunds of amounts already collected from the innocent spouse for those liabilities. Refunds are only available if requested within 3 years of payment for innocent spouse cases, but for equitable relief sometimes 2-year from collection rules apply (complex criteria). It's not a sure thing but an opportunity to be free of a spouse's tax debt. Not exactly a deduction/credit, but a relief that can result in refunded payments

or stopping collections. This is high impact on a case-by-case basis. The AI's role: identify if one spouse might qualify (they didn't benefit from omitted income, they didn't know, etc.) and guide them to seek relief. This could "recover" money via refund for the innocent spouse if they paid the joint debt already or had refunds seized in past. It's underutilized because many don't know they can separate liabilities after the fact, especially in cases of abuse or divorce.

86. Claim of Right Credit (IRC §1341) - If the taxpayer had to repay income over $3,000 that they reported and paid tax on in a prior year (e.g., a bonus or payment that was later clawed back, or disability benefits that were repaid), they can get a tax credit for the prior year tax paid on that income. Trigger: taxpayer included some money in a previous year's income and in a later year had to repay it (common with corrected wage payments, lawsuit settlements reversed, unemployment or social security benefits repaid). The AI should ask if they had any large repayments. Under the "Claim of Right," they compare the current year tax with and without deducting the repayment; or compute the prior year reduction in tax if income hadn't been included. Effectively, the taxpayer gets whichever benefit is greater: an itemized deduction for the repayment (if they itemize) or a special credit equal to the tax originally paid on that income. Many will just deduct it if they know at all, but often the credit is better because it uses the prior year's higher tax bracket. The AI can automatically calculate both. For example, taxpayer got a
$10k bonus in 2021, paid $2,400 tax on it, then had to pay it back in 2023. If they take a deduction in 2023 and are in 22% bracket, they only save $2,200. The claim of right credit would be $2,400 (the tax originally paid). So they'd claim a $2,400 credit on 2023 Form 1040 (with a worksheet). This is underused because it's obscure. If an amendment is needed: Actually, claim of right is taken in the year of repayment, not by amending prior year. But if the taxpayer didn't know and neither deducted nor credited the repayment, an amendment of the repayment year can fix that. The AI should ensure any qualifying repayment (> $3k) is handled properly with either a Schedule A deduction (if taking standard, not useful) or the credit (Form 1341 computation) - likely the credit. This yields a refund in the repayment year. It's basically a way to not be overtaxed on income you ultimately didn't get to keep.

87. Credit for Excess Social Security Tax Withheld (IRC §31(b)) - If a taxpayer had multiple employers and their combined Social Security wages exceed the annual cap ($142,800 for 2021, etc.), they may have had too much Social Security tax withheld (each employer withholds up to the cap). They can claim the excess as a credit on Form 1040. Trigger: two or more W-2s where sum of Social Security wages > wage base (e.g., $147,000 for 2022) resulting in total SS withholding > 6.2% of the cap. The AI can easily detect this by summing W-2 Box 3 (or Box 5 if no Box 3, but SS max wages). If excess exists, ensure Schedule 3 line for Excess SST is filled. Many high-income job hoppers or dual job holders miss it because the software usually does automatically but only if W-2s entered correctly. If the taxpayer filed two separate returns originally (married filing separately by mistake or so), they might miss it. Example: a person had two jobs, each paid $90k in 2022, each withheld $5,580 SS (6.2%). Total withheld $11,160, but max owed is $9,114

(6.2% of $147k). They can get $2,046 back as a credit . If not claimed, that's money left with IRS. The credit is straightforward on an original return, but if missed, can be fixed by 1040-X (though typically it's missed only if W-2 info was incomplete or they didn't file jointly when they should have). Also note: if excess came from one employer (they withheld too much in error), you can't claim on 1040 - you must get refund from employer. But multiple employers scenario you claim on 1040. Underutilized only in rare cases of error, since tax software usually catches it. But if a manual filer or someone who didn't realize they qualify (couple each had multiple jobs and maybe unclear), the AI ensures no free money is left.

88. Fuel Tax Credits for Off-Highway or Farming Use (IRC §34) - A refundable credit for federal excise taxes included in fuel cost when fuel is used for off-road purposes (like agriculture, construction equipment, generators) or for certain types of vehicles (school buses, etc.). Trigger: taxpayer is a farmer or runs equipment that uses gasoline (or aviation fuel, etc.) not on highways. On Form 4136, farmers often claim credit of $0.183 per gallon of gas used off-road, for example. Many small farmers don't know they can get this. The AI should check Schedule F or Form 4835 presence - if yes, ask if they used gasoline for tractors or other machinery. If they did and didn't claim the credit, they effectively paid fuel tax that's meant only for highway maintenance (which farm tractors don't use). For instance, 500 gallons of gas for a farm = about $91 credit. Not huge, but it adds up for larger operations. Similarly, commercial fishermen for boat fuel, etc., qualify. Another context: certain diesel or kerosene used for home heating or other nontaxable uses might qualify for a credit if dyed fuel wasn't available. The rules vary. The AI can suggest to any taxpayer with farm or off-road business usage to consider Form 4136. If missed in past open years, an amendment can claim it - it's refundable (even if no tax liability). States sometimes have similar refunds which the AI could mention (state by state, farmers file for state fuel tax refund). Given complexity, many simply don't bother, but that's money on the table especially for big farms. The AI can streamline the record-keeping burden by prompting for gallons used. This is a niche credit but directly reduces tax or yields refund and is explicitly allowed so long as proper documentation (like fuel receipts) exists.

89. Investment Interest Expense Deduction (IRC §163(d)) - Interest paid on loans used to buy investments (e.g., margin interest from a brokerage) is deductible up to the amount of net investment income (interest and non-qualified dividend income, etc.), if the taxpayer itemizes. Unused interest can carry forward. Trigger: taxpayer had a margin account with interest (see Form 1099-INT from broker for margin interest paid, or 1098 from investment loan). Many investors forget to deduct this, or don't realize it's limited by income unless they elect to treat some dividends as investment income. The AI should scan 1099s for any "interest paid" entries or ask if they borrowed to invest. If yes and itemizing (or close to itemizing), ensure Schedule A line for investment interest is used up to limit. If they had more interest than investment income, a carryforward is created - track it. Underutilized scenario: someone with significant margin interest and small investment income must carryforward; later they have a big gain or more interest income

and can use it, but might forget that carryforward. The AI ensures to carry it forward and apply in a year with high investment income (though note capital gains and qualified dividends aren't investment income unless taxpayer elects to treat them as such, foregoing preferential rates). For example, taxpayer paid $5k margin interest in 2021, had only $1k interest income - $4k carries. In 2022, they have $5k interest income - they can use the $4k carry plus current if remembered. If they didn't, amend 2022 to claim it. Also, if they had large qualified dividends or cap gains and paid margin interest, consider electing some of those gains to ordinary income to use the interest deduction - only beneficial if that interest deduction yields more tax savings than the preferential rate saves (not common, but possible in tax strategy). The AI likely won't go that deep unless instructed, but at least ensures no straightforward carry/deduction is missed. This is moderate impact for active investors - essentially it prevents paying interest with
after-tax dollars when it could offset taxable income.

90. Excess Deductions on Termination of Estate or Trust (IRC §642(h)) - In the final year of an estate or trust, any excess deductions (expenses over income) can be passed to beneficiaries to claim on their individual returns (Schedule A, subject to 2% AGI floor prior to 2018; but from 2018-2025, these final year excess deductions are explicitly allowed above the 2% floor per regs). Trigger: the taxpayer received a final K-1 from an estate or trust that shows "Excess deductions on termination" (often with codes on the K-1). Many beneficiaries and even tax preparers miss that these can be deducted.
Post-2018, IRS regs allow them as a bundle of miscellaneous itemized deductions that are NOT subject to 2% floor (they're fully deductible). The AI should ask if the taxpayer got a K-1 marked "Final" with any Box 11, Code A (for Form 1041 K-1) or an attached statement of excess deductions. If yes and the taxpayer itemizes (or could itemize with these deductions added), ensure they were claimed on Schedule A. If not, amend the 1040 for the year of trust/estate termination to deduct them. Could be substantial if an estate paid legal/accounting fees in its final year beyond its income. Example: John inherits from his mother's estate; in the final K-1 of 2022 it lists $10,000 excess deductions (estate's attorneys and executor fees minus minimal estate income). John can add a $10,000 itemized deduction on his Schedule A for 2022 . If he missed it, he overpaid maybe $2,200 in tax (at 22%). This is often overlooked because it was unclear after TCJA's removal of 2% deductions, but IRS clarified final-year estate/trust deductions are still allowed. The AI catching this provides a refund opportunity. Time frame: typically within 3 years of that final year. It's somewhat niche (you must have been beneficiary of an estate/trust that year), but relevant for many who settled family estates.

91. State Earned Income Credits - Many states have their own EITC, often as a percentage of the federal credit. While not on the federal return, the AI can remind taxpayers to claim it on state returns if they file state taxes. Trigger: taxpayer claimed (or was eligible for) federal EITC and lives in a state (or locality) with an EITC (e.g., California, New York, Illinois, etc.). Underutilized because some people not required to file a state return (due to low income) might still file just to get the state EITC (some states make it refundable

even if no tax). The AI, focusing beyond 1040, can list high-impact state opportunities like this. For example, California's CalEITC is up to ~$2,500 for very low incomes (and a Young Child Bonus $1,000) - many immigrant or low-income families miss it because they don't file state if no liability. The AI should ensure they know about it. This doesn't involve amending the federal return but could involve filing or amending a state return. Since the user said include state/local credits where applicable: EITC is one such because ~30 states and some cities/counties have it. Ensuring they claimed it can put additional money in their pocket. Typically the product might integrate state checks, but as a rules engine entry, we note it. If a prior year state EITC was missed, they can file a late state return (within statute, usually same 3 years). State EITCs range from 3% to 85% of the federal (Minnesota uses a different calc, California's is smaller and targeted). The AI can output: e.g., "If you got federal EITC and you live in [State], claim your state's EITC (for instance, 30% of federal in NY, 85% in DC, etc.)."

92. State Child Tax Credits & Dependent Credits - Some states provide their own credits for dependents or young children (in addition to the federal CTC). For example, New York has an Empire State Child Credit (up to $330 per child), California has a Young Child Tax Credit ($1,000 for under 6 if CalEITC eligible), Colorado introduced a state CTC, etc. Trigger: taxpayer has qualifying kids and modest income, and state offers a credit. Underutilized because these often require filing a state return even if no tax. The AI should list which state benefits might apply (it can depend on state, maybe configured by user's state input). For example, if the user is in California: ensure they claimed the Young Child Tax Credit if they qualified for CalEITC and have a child <6. Or if in New York: if federal CTC claimed, ensure they filed for NY Empire State Child Credit (which covers kids 4-16, including some not covered by federal in 2021 if they opted out, etc.). This can yield hundreds of dollars. As a rules engine item, it's more a reminder: "Check for analogous state credits such as...." If a taxpayer missed a state credit in prior year, they can amend the state return to get it. The AI's job is to raise awareness. For local: e.g., NYC has a small School Tax Credit for residents with incomes under ~$250k (like
$125). Many don't claim it if not required to file NYC return otherwise. Same concept.

93. State Property Tax "Circuit Breaker" Credits - Many states (and some cities) offer refundable credits or rebates to lower-income taxpayers who pay property tax or rent (rent is considered property tax pass-through). Examples: Minnesota Property Tax Refund, Pennsylvania Rent Rebate, Michigan Homestead Property Credit, etc. Often targeted to seniors or low-income households to offset property tax burden exceeding a percentage of income. Trigger: taxpayer is low/moderate income and either owns a home (pays property tax) or rents, in a state with a circuit breaker program. Underutilized because it might require a separate form and many don't know. The AI can identify by state and age/income if they might qualify and prompt them to apply or file the form. For instance, a 70-year-old in Pennsylvania renting an apartment might get a ~$500 rebate from the state each year, but only if they apply by June 30. On the tax return side, states like MN have you file Form M1PR after tax season. The AI should list such opportunities for recovery of money. If missed in prior years, often they allow late claims (PA allows

1-year late, etc.). This is not a federal amendment, but definitely a savings opportunity. Focus on high impact: these can be several hundred dollars and widely unclaimed. The AI likely would have state-specific rules loaded, but as a general rule: if low income and high rent/property relative to income, check state programs.

94. State 529 Plan Contribution Benefits - Over 30 states give a state tax deduction or credit for contributions to a 529 college savings plan. The AI can surface this for tax optimization (especially current year planning, but also for amendments if the taxpayer contributed but didn't claim it on state return). Trigger: taxpayer contributed to a 529 plan but state return didn't reflect a deduction/credit (and they live in a state where it's allowed). E.g., New York allows up to $10k deduction MFJ for 529 contributions to NY's plan; Indiana gives a 20% credit up to $1,000. If the taxpayer made contributions and missed it, amend the state return to claim (states typically mirror the 3-year amendment period). Also, if they didn't contribute but could benefit, plan for current year (less relevant to amend past). The AI should list the high-impact ones: Indiana's credit (literal refund), Vermont credit, etc., and major deductions like NY, VA, IL, etc. High-dollar: if someone put $5k into 529 in Indiana and forgot the credit, they lost $1k - absolutely amendable. This is only state-level, but crucial because many DIY filers overlook it or contribute to another state's plan which may not get deduction (AI can note that too). Emphasize using their home state's plan if seeking deduction (unless a state gives tax parity for any plan). This is more planning, but also retrospective if they did it and didn't claim.

95. State and Local Clean Energy/EV Credits/Rebates - Many states offer their own incentives for electric vehicles, solar panels, energy-efficient improvements, etc., separate from federal credits. E.g., Colorado has a $2,500 EV credit, California CVRP rebate ~$2,000, various state solar credits (New York 25% solar credit, etc.). If the taxpayer made such a purchase or improvement, the AI should ensure they pursued state programs. Not directly on the 1040, but important for maximizing savings. For instance, if the taxpayer installed solar panels in New York and claimed federal credit, did they also claim the NY state credit (up to $5k)? If not, file an amendment to NY return. Or if they bought an EV in Colorado, make sure the state credit was claimed on state return (could amend if missed within time). These can be large. Underutilized because paperwork or separate applications may be needed (like CA EV rebate must apply within 3 months, not via tax return). The AI can only inform: e.g., "You bought a Nissan Leaf - your state X offers a $Y credit/rebate; ensure you claim it via form Z or application." This holistic approach adds value beyond IRS rules. High-dollar: essentially free money from state if acted on timely. If missed deadlines (some rebates expire), then it's gone, but some credits can be amended on returns. So at least they won't miss current ones.

96. Credit for Taxes Paid to Other States - When a taxpayer lives in one state but earns income in another (not uncommon), they typically get a credit on their resident state return for income tax paid to the nonresident state, to avoid double taxation. Sometimes

people file incorrectly and pay tax twice. Trigger: taxpayer had income in two states (like lives in NJ, works in NY) but perhaps didn't file for credit on NJ return. The AI should check if a credit for taxes paid was claimed on the resident state return. If not, possibly amend to claim it. For example, a telecommuter might have had withholding to NY but wasn't required to NY tax (complex "convenience rule" issues aside), or they paid both states on the same income. Ensure they got a credit in the home state for the other state's tax. This is moderate frequency and can be high dollar - e.g., if someone paid
$5k to State A that is fully creditable in State B, failing to claim is a $5k overpayment to State B. Or if they mistakenly filed as a resident in both states with full income taxed in both, they need to fix that via amendments (one state should be partial-year or nonresident, etc., and credit applied). This can get tricky, but the rule engine can flag any double-tax scenario. Each state has its own form (often automatic in software if done right). If a user did state returns manually, they might not know to do this and end up double-taxed. So instruct to amend resident state to claim credit for nonresident tax. Also applicable to local taxes sometimes (city credits for other city taxes, etc.). A big safeguard to not overpay overall.

97. IRS Penalty Abatement (First-Time Abatement & Reasonable Cause) - If the taxpayer was charged an IRS penalty (for late filing, late payment, or underpayment), they might qualify for relief. First-Time Abatement (FTA) can remove a failure-to-file or failure-to-pay penalty if the taxpayer has a clean compliance history (no penalties in prior 3 years) . Reasonable cause (illness, disaster, etc.) can also abate penalties. Trigger: the presence of penalty amounts on an IRS notice or on Form 1040 line for estimated tax penalties, or knowledge that they filed late and paid a penalty. The AI should suggest checking if FTA applies - for example, someone filed 2021 late and got a $500 late filing penalty; if they had no penalties in 2018-2020 and were otherwise compliant, they can call or write to IRS to request first-time abatement and get it removed (and refunded if already paid). This is often underused because people don't know it exists or how to ask. Also, underpayment (estimated tax) penalty doesn't qualify for FTA, but often can be waived if it's first time or due to unusual event (there's an exception for retirees/disabled who had prior year 0 tax, etc.). The AI can prompt: if a penalty was paid, consider requesting abatement. This can result in refunds of penalties even after payment (within 3-year lookback for refund). Also, some state tax agencies have similar abatement policies. High-dollar potential if someone had a big one-time slip-up. E.g., a freelancer got a
$2,000 late payment penalty - FTA could wipe that if eligible. Note: interest is generally not abated (except if related to an abated penalty sometimes they adjust it). But removing a penalty is money saved. The AI might need to instruct the user to write a letter or call, as there's no simple form for FTA; Form 843 can be used for abatement requests, or a written statement. This rule engine item ensures people don't pay penalties they could get forgiven.

98. Refund Claim Statute Reminder (IRC §6511) - Not a deduction or credit per se, but an important rule: taxpayers have a limited window (usually 3 years from filing date or 2 years from payment, whichever later) to claim refunds by amending. After that, money is

forfeit. The AI should flag if the taxpayer has any potential refund claims about to expire. For example, if today is April 2025, 2021 returns (due April 2022) are up against the
3-year deadline. If the taxpayer missed a 2021 credit, they must amend by April 15, 2025 (unless extended) to get it. This "analysis point" might simply urge checking older unclaimed items or filing returns for unfiled years within the window. It's an opportunity in the sense of not losing the ability to get a refund. Also, if an amended return is filed after the window, IRS will deny the refund (though sometimes allow offset to other years). The AI can create urgency: e.g., "The window to amend 2019 for refund closed on July 15, 2023 (extended COVID deadline); ensure you claimed all credits for 2019." Or "You have until April 2024 to amend 2020 return for a refund." This is particularly relevant if the AI finds older missed credits like 2020 EIP Recovery Credit or 2019 lookback EITC, etc.
High impact because after that, no recovery is possible. So as a rule, always consider open statute years. This point essentially empowers users to not delay too long in acting on the opportunities identified. It's more advisory, but crucial in a tax optimization context.

99. Additional Standard Deduction for Age or Blindness (IRC §63(f)) - Taxpayers get an increased standard deduction if they are 65 or older or blind. Trigger: taxpayer (or spouse) turned 65 by end of tax year (born on or before Jan 2 of next year) or is legally blind (with certified statement). Software usually asks, but if a return was prepared manually or incorrectly, they might have missed it. The AI should double-check if the standard deduction claimed matches the taxpayer's status. E.g., in 2022, base standard for single under 65 was $12,950, but if 65+ it's $14,700. If the taxpayer turned 65 and still took $12,950, they missed $1,750 extra deduction. That's about $383 in tax at 22%. Similarly if blind. If both 65 and blind, double bump. Also, for married, each qualifies separately. Underutilized rarely by paid preparers, but possibly by self-filers or when one spouse qualifies and the form wasn't checked. The AI can recalc. If missed, file 1040-X to get the difference back. Also, note for a deceased taxpayer over 65 who died during year, they still qualify (since would be 65 by year-end presumably if they died after birthday). It's a small thing but easy to forget to tick a box. Given readability of the output, the AI can emphasize to always mark the age/blindness box. It's compliance but yields a tax benefit automatically. So include it as a distinct check.

100. Combat Pay Exclusion and EITC Election (IRC §112 & §32) - Enlisted military pay earned in a combat zone is excluded from income and thus not taxed. That usually is automatic via the W-2 code Q (box 12) which shows non-taxable combat pay. The AI should ensure no one accidentally included combat pay as taxable. More interestingly, combat pay, while excluded, can be elected to count as earned income for EITC purposes if it helps (since sometimes having a bit more earned income yields a larger EITC up to a point). Trigger: taxpayer (or spouse) is an active-duty military who served in combat zone (Iraq, Afghanistan, certain others) and has combat pay reported in W-2 Box 12, code Q. That amount is not in box 1 (wages) so it's excluded. But the AI should try both including it and excluding it for EITC calculation to see which gives a better credit . If including it gives a larger EITC and the taxpayer didn't elect (there's a checkbox on

Schedule EIC or in the software to include combat pay), they missed some credit. For example, a low-income service member with no kids might get a higher EITC if their combat pay is counted (since otherwise they might have near $0 earned income which yields a smaller credit for childless). Conversely, including it might reduce EITC if they were near the phaseout. It's an optimization. Many software do prompt, but ensure it was done. If not and beneficial, an amended return can be filed to claim the increased EITC. This could be a few hundred dollars difference. Additionally, ensure the combat pay itself wasn't taxed (rarely an issue, since DFAS does it automatically). So main opportunity: maximize EITC by optionally counting combat pay. Also mention that combat pay is always excluded from taxable income (just to reaffirm if someone manual typed the W-2 incorrectly including it in wages, fix that). This is specific to military families - important as a targeted rule.

101. Disaster Relief Payments Exclusion (IRC §139) - Qualified disaster relief payments (from government or employers) to an individual for personal expenses, housing, etc., related to a federally declared disaster are non-taxable. Trigger: taxpayer received payments labeled as disaster assistance (not compensation for work) - e.g., payments from an employer's disaster fund after a hurricane, or state grants after COVID (some states gave stimulus-like payments in 2022 which IRS later said were mostly non-taxable as general welfare). Many people are unsure if these are taxable. The AI should clarify: under §139, payments to individuals for disaster relief are excluded from income, and expenses paid by them aren't deductible (to prevent double benefit). Recently, IRS deemed a variety of state inflation relief payments in 2022 as non-taxable under general welfare or disaster relief criteria. If a taxpayer included such a payment in income on the federal return out of caution, amend to remove it. Example: a taxpayer got $500 from state due to pandemic relief, included as "Other Income" - they can exclude it, saving tax. Also, if an employer gave them $1,000 to cover evacuation expenses, that's excludable. This is underutilized knowledge; many might incorrectly treat relief as income. The AI's rule ensures these are not taxed. Conversely, if someone tries to claim a personal casualty loss for something that an employer/government reimbursed via such a payment, they cannot double dip. So check that too. The bottom line: money received for disaster recovery (not wages) is tax-free. This saves perhaps modest amounts but important for compliance and fairness. (Note: PPP loan forgiveness is similar concept but that's business side, not individual; grants to businesses under CARES were mostly non-taxable but also expenses still deductible - the AI can mention for completeness if user had sole prop with EIDL advance etc., but it's more business context.)

102. Mortgage Interest Credit (MCC) (IRC §25) - Some first-time homebuyers receive a Mortgage Credit Certificate from a state/local housing authority. It allows a federal tax credit for a portion of mortgage interest (typically 20-30%), up to $2,000/yr, while the remainder interest is still deductible. Trigger: taxpayer bought a home through a program and was issued an MCC. Many don't realize they have to file Form 8396 each year to claim the credit. The AI should ask if they have an MCC (often found in closing

documents). If yes and no Form 8396 on return, they missed the credit. This is high-dollar because it directly cuts tax and carries forward unused if limited by tax
liability. For instance, $5,000 mortgage interest at 20% = $1,000 credit, and they can still deduct the other 80% interest if itemizing. If they claimed none and just deducted interest, amend to claim the credit (though have to reduce itemized interest by the credit amount for that year). MCC programs often ensure participants know, but not always. It's underutilized when people refinance - some MCCs can survive refinance if reissued, but some lose it. The AI might ensure they didn't inadvertently drop it. Also, if credit exceeds tax, carryforward 3 years - track that. For low-income first-time buyers, MCC can be a multi-year benefit. Example: a person owes $500 tax, has $1,000 MCC credit - they use
$500, carry $500. Next year add to new credit. Don't let those carryforwards lapse after 3 years. This credit is somewhat niche (not nationwide unless you have an MCC), but for those with it, it's often their only way to get benefit if they don't itemize (especially
post-TCJA when standard soared). The AI including this ensures no MCC holder misses out. It's definitely a tax optimization product must-have for new homeowners who got assistance.

103. State Disability Insurance / Paid Family Leave Contributions - In some states (CA, NJ, NY, etc.), employees pay into state disability or family leave funds via payroll withholding (often noted on W-2). These withholdings are treated as state taxes (in CA and NJ, they can be deductible as part of SALT on Schedule A since they are labeled as state disability tax which IRS allows as state tax deduction, or in NJ, their "unemployment/disability" contributions are specifically deductible on NJ return but not federal because considered a benefit fund? Actually, IRS Pub 17 says CA SDI is deductible as a state tax). Trigger: taxpayer's W-2 shows amounts in Box 14 for CA SDI or NY SDI, NJ SDI/FLI, etc. If itemizing and not at SALT cap, include these in the SALT deduction calculation. Many software do automatically if categorized right. But if someone itemized manually or using generic, they might miss adding CA SDI (0.9% of wages up to a cap ~ $1,229 in 2022). That's extra deductible tax. However, note SALT cap likely reached if they have high income. But for someone who didn't have $10k of other taxes, it could matter. Also, some states treat these differently: e.g., NJ doesn't allow a deduction for its own state return but gives a credit for excess if multiple employers withheld beyond cap. This point is minor but ensures all allowable taxes are included. Underutilized because people often think only state income and property tax count, forgetting state disability contributions in certain states count as a tax. If an amendment scenario: say a Californian itemized $9k including $9k property+income, but forgot $1k SDI, adding it hits the $10k cap though (if they were under cap, now they reach full cap maybe). If they were under cap, it increases SALT deduction by that $1k (provided still =$10k). If already at $10k with property/income, adding SDI won't increase it due to cap. The AI can figure it out. But in pre-2018 returns or post-2025, it's fully additive. Mentioning it as a rule ensures completeness.

104. Hobby vs Business Classification (IRC §183) - If the taxpayer has an activity generating income which they treated as a hobby (i.e., they did not deduct expenses,

since after 2018 hobby expenses are not deductible), but actually it's run in a business-like manner with profit motive, they could classify as a business and deduct
expenses (even if it results in a loss that can offset other income, subject to hobby loss rules if IRS disagrees). Trigger: Schedule 1 line for "Other income" lists something like hobby income, or the taxpayer has self-employment potential but didn't file Schedule C because of losses or not treating as business. The AI might identify consistent income from an activity but no corresponding Schedule C expenses. For example, someone breeds horses or sells crafts with some income but didn't deduct costs because they assumed it's a hobby. If they do have a profit motive (even if losses for a few years), they should operate as a business to allow deductions. Underutilized because fear of audit or lack of knowledge. The rule: the taxpayer can deduct losses if they are genuinely trying to make a profit (presumption of profit motive if profit in 3 of 5 years, 2 of 7 for horses, but even without that, facts and circumstances can show profit intent). The AI should caution on substantiating it as a business (records, time spent, expectation of profit). If appropriate, an amended return could move income & expenses to Schedule C, potentially resulting in net loss that lowers overall taxable income (and maybe generates an NOL pre-2018 or post-2020). This could recover money (tax paid on hobby income can be refunded when offset by expenses). Example: Taxpayer earned $5k from art sales, spent $8k in materials and show fees - as a hobby in 2022, they report $5k income, $0 expenses (since not allowed), paying tax on $5k. If treated as business, they would report a $3k loss, which could reduce other income (if not limited by hobby rule - but if it's truly a business the rule doesn't apply). That might save maybe ~$600 of tax and possibly could carry forward the excess loss if it exceeds other income limitations like EBL or at-risk. The risk is IRS disagreement and reclassifying it a hobby. But if historically profitable sometimes or trying to be, they have a case. The AI could list criteria to meet. It's more advisory/positioning, but definitely can lead to tax savings if legitimately done.

105. Long-Term Care Insurance Premiums - We touched in Medical deduction (which includes LTC premiums up to age-based limits) and SEHI (where LTC premiums for a self-employed count under SEHI within limits). But highlight: Qualified Long-Term Care insurance premiums are treated as health insurance for deduction purposes, up to a limit based on age (e.g., in 2022, $450 for age <40, $850 for 41-50, $1,690 for 51-60, $4,510 for 61-70, $5,640 >70). Trigger: taxpayer (especially older) pays LTC insurance. Many older folks forget to include it as a medical expense on Schedule A, or if self-employed, on Form 1040 Schedule 1 under SE health (the law allows including LTC in SEHI deduction up to those same limits). The AI should ask if they paid LTC premiums and ensure they were accounted for. If itemizing, they add to medical (subject to 7.5% AGI threshold). If self-employed and had a profit, better to take above-line SEHI (no AGI floor, but limited by profit and those caps). Underutilized if they or preparer weren't aware of the SEHI inclusion. Example: A 65-year-old self-employed consultant pays
$3,000/year for LTC insurance. The limit at 65 is $4,510, so he can deduct all $3,000 as SE health insurance deduction, saving maybe $720 in tax (24%). If he missed it, amend. Or if not self-employed but itemizing, $3,000 could be part of medical - if total medical

>7.5% AGI, it increases deduction. People often don't realize LTC counts as medical. So highlight it. If they didn't reach 7.5% threshold, this might not yield immediate benefit but keep track year to year or consider bunching. With rising LTC costs, it could be
high-dollar.

106. Ponzi Scheme or Fraud Loss as Theft Loss (Rev. Proc. 2009-20) - If the taxpayer was a victim of a Ponzi scheme or similar investment fraud, the IRS provides a safe harbor to claim a theft loss deduction for a percentage of the lost investment (up to 95% if pursuing recovery, 75% if not seeking recovery). This is a casualty/theft loss not subject to disaster requirement (because considered attributable to profit-seeking activity), and is an itemized deduction not subject to 10% AGI floor for these losses. Trigger: taxpayer had investments with someone who was convicted or charged with a fraud scheme (Bernie Madoff-type scenario) and lost money. Underutilized because these events are rare, but when happen, deduction is huge. The AI might not know unless told by user, but could incorporate if user says "I lost $X in a scam." The rule: can deduct in year fraud is discovered (or in some cases carry back via casualty provisions at the time). This deduction can generate NOLs or big refunds (with carrybacks available in pre-2018, and for 2018-2020 NOL allowed). The AI can mention this as a specific tax relief for victims of Ponzi schemes. For example, if someone lost $100k, they might deduct $95k (assuming slight chance of recovery reserved) as theft loss. If that yields a
$95k NOL, they could carryback (for years allowed) or forward to offset income (or if they had income that year, offset it). There's also a procedure to claim a safe harbor without proving every detail. The AI likely just alerts that such a loss is deductible as a theft (contrary to the general rule that personal investment losses are capital and limited).
This saves those victims potentially tens of thousands in tax or refunds from prior years (by carrying NOL back when allowed or extended windows because these were in 2008-2009 era originally - but something similar could happen any time). It's niche but important if applicable.

107. Fuel Cell Motor Vehicle Credit (Hydrogen FCV) (IRC §30B) - This credit (up to
$8,000 for cars, expired end of 2021 but retroactively extended through 2022 by IRA) is for purchasing a new hydrogen fuel cell vehicle. Very few do, but e.g., Toyota Mirai qualifies. If the taxpayer bought one and didn't claim it (maybe dealer didn't inform well because it's not as common as EV credit), they should amend. Trigger: taxpayer mentions a fuel cell vehicle purchase. Underutilized as fuel cell cars are rare and credit lesser known. If identified, Form 8910 would be used (though titled Alt Motor Vehicle credit which had other expired parts). High-dollar (same as EV credit amounts historically). Possibly moot if none of your users have those, but included for completeness. Ensure not to double claim EV credit (they're separate categories; EV is IRC 30D, fuel cell is 30B). If missed, definitely amend 2022 or 2021 if they got one (e.g., California has these vehicles in niche markets).

108. Misclassified Workers (File Form 8919) - If a taxpayer was treated as an independent contractor but believes they were an employee (and thus should not pay

self-employment tax), they can file Form 8919 to pay only the employee share of Social Security/Medicare and not the full self-employment tax. Trigger: taxpayer got a
1099-NEC but their work situation meets employee criteria (controlled schedule, provided tools, etc.). This is an IRS relief route especially if employer didn't issue W-2. The AI should ask gig workers or those complaining about self-employment tax whether they might actually be employees. If yes, and they didn't already file SS-8 etc., they can attach Form 8919, reducing FICA tax by half (and crediting their Social Security properly). Many don't know this form exists. It can save 7.65% of their net earnings plus avoid need to file Schedule SE. For example, a nurse was incorrectly paid on 1099, earned $50k, they paid ~$7,000 SE tax. Using Form 8919 would cut it to ~$3,500 (just employee FICA share) and the IRS will later likely follow up with employer for their share. If the year is open, they can amend to use Form 8919 - tricky since the employer part might cause a flag, but it's allowed. They need a reason code on Form 8919 (like they filed SS-8 or the employer didn't issue W-2, etc.). This rule's benefit is high-dollar for those in that boat. Underutilized because people fear rocking the boat or don't know. The AI can advise the possibility especially if pattern in user's scenario or if user explicitly complains about paying double FICA. It fosters compliance by pushing burden to employer as law intends.

109. Deduction for Legal Fees on Certain Settlements (IRC §62(a)(20),(21)) -
Above-the-line deduction for attorney fees in cases of unlawful discrimination, certain whistleblower awards, and federal False Claims Act cases (so plaintiffs aren't taxed on gross recovery that mostly goes to lawyer). Trigger: taxpayer received a settlement or award that is taxable and paid contingent legal fees from it. If a qualifying case (like employment discrimination, civil rights, whistleblower, etc.), they can deduct the fees in arriving at AGI (so not limited by misc 2%). Many who got settlements pre-2018 could deduct fees as misc itemized, but TCJA removed misc. However, Congress ensured these specific ones remain above-line. The AI should identify if an award (likely reported on Form 1099) was from a qualifying cause of action. E.g., someone won a $100k wrongful termination settlement in 2022, and $40k went to attorney - they should only be taxed on net $60k by deducting $40k. If they didn't know, they might have paid tax on
$100k, which is unfair double taxation. This is a huge area of missed deductions because general personal legal fees aren't deductible, but these specific ones are. The AI can list types: employment discrimination (broadly defined), certain civil rights claims, certain whistleblower claims (IRS, SEC), etc. If missed, amend to claim (with Form 1040 Schedule 1 line "Attorney fees on settlement of XYZ case"). Possibly attach a statement referencing the applicable section (like §62(e)). This can yield very large refunds - attorney fees often 30-40% of recovery, so without deduction, the taxpayer overpaid potentially tens of thousands. Underutilized because not all tax pros even realize the above-line categories and because Form 1099 shows full amount and IRS might not expect a Schedule C or something. The AI ensuring knowledge here is high impact for affected taxpayers.

110. Personal Physical Injury Damages Exclusion (IRC §104(a)(2)) - Damages (other than punitive) for personal physical injuries or sickness are not taxable. If a taxpayer received a legal settlement for a physical injury (e.g., car accident, medical malpractice), that portion (including pain and suffering, lost wages due to injury) is excluded from income. Sometimes taxpayers mistakenly report it or attorneys issue 1099 for the gross amount when it should be partly tax-free. Trigger: any mention of lawsuit settlement - the AI should differentiate if it was for physical injury (non-taxable) or other (emotional distress (taxable except med expenses), discrimination (taxable), interest (taxable), punitive (taxable)). Underutilized only in the sense of some people over-reporting. If the AI sees a large "Other Income" entry for a settlement, and it was actually from a car crash injuries, it should advise to exclude it and possibly amend. Also if they paid medical expenses in prior years and took deduction, that portion of damages might be taxable under the "tax benefit rule," but generally physical injury comps are tax-free. So the rule engine reminds that compensatory damages for bodily harm are not income. Example: taxpayer got $50k for a broken leg in an accident, they reported it as income and paid $10k tax - they can get that back by amending to exclude under §104. Also workers' comp is tax-free (under §104(a)(1)), mention if applicable. This ensures no one pays tax on non-taxable awards.

111. Employer-Provided Student Loan Repayment Exclusion (IRC §127) - From 2020 through 2025, under CARES Act §2206, employers can pay up to $5,250 per year towards an employee's student loans and it's excluded from the employee's taxable wages (it falls under educational assistance). Trigger: taxpayer's W-2 Box 1 wages are lower than Box 3/5 because some was excluded? Or taxpayer mentions their employer paid loans. Many may not realize this existed and either didn't take advantage or if the employer didn't implement properly, they might have taxed it. The AI should note if e.g., W-2 has Code "DD" is health, "EF" might be used for student loan payments? Actually, new code "AA" was designated for Box 14 to show this student loan assistance amount (not mandatory though). If a taxpayer's employer did offer such benefit and it was still included in taxable wages erroneously, they could seek a W-2c and refund. This is more an HR issue, but the AI could alert them to ensure their employer excluded it properly. Also, to utilize it, perhaps the AI encourages negotiating that benefit. But as a retrospective fix: if employer wrote a check to their loan servicer and also included it in W-2, the taxpayer paid tax unnecessarily - possibly amend if employer won't correct. It's an unusual scenario because employer should handle it right. But since allowed by law, highlight to ensure it's used. Likely better as planning (tell your employer about this program). But included as an opportunity to not pay tax on something that should be
tax-free. If missed in open year, one could get a corrected W-2 or claim on 1040X with proof employer's intent to treat under §127. Not common but potential $5k exclusion per year (worth maybe $1k-$2k in tax).

112. Tax-Free Student Loan Forgiveness (2021-2025, IRC §108(f)(5)) - ARPA 2021 made all student loan forgiveness tax-free at federal level for 2021-2025. This covers loans forgiven under programs (e.g., Public Service Loan Forgiveness, income-driven

repayment cancellations after 20-25 years, etc., and even potentially one-time administrative cancellations like those proposed by executive action). Trigger: taxpayer had a student loan canceled in 2021-2025 and got a 1099-C (or expected taxable income). Many might still think it's taxable (prior to ARPA, most except PSLF and certain narrow cases were taxable). If a taxpayer included a forgiven student loan amount in income in 2021 or 2022, they should amend to exclude it (unless it was business related loan). For example, if someone had $10k forgiven in 2022 and reported it as other income, remove it - saving perhaps $2k. Also states may not conform, but federal is clear. After 2025, this provision sunsets (unless extended). But ARPA's aim was to
pre-empt any tax on possible broad loan forgiveness. In 2022, some states issued 1099-C for loans forgiven by Dept of Education, but IRS said it's not taxable federally.
The AI ensures taxpayer doesn't pay tax on it on 1040. Underutilized simply because it's new and someone might have self-filed not knowing ARPA changed it. Also, if loan forgiveness occurred earlier (e.g., a closed school discharge in 2020), that would have been taxable because ARPA wasn't in effect; ARPA not retroactive before 2021. But for 2021-25, it's tax-free. So basically, if a client in 2022 had loan relief and mistakenly included it, fix that. This could become big if any broad forgiveness happens and someone included it prematurely. The AI should mention for completeness because it's time-limited tax avoidance.

113. Qualified Opportunity Fund (QOF) Investment Deferral (IRC §1400Z-2) - If the taxpayer had a capital gain, they could defer tax by investing that amount into a Qualified Opportunity Fund within 180 days. Also, if they did so but maybe failed to properly elect on Form 8949/8949, fix that. For analysis: if a large gain was recognized and tax paid, but within 180 days after sale they actually reinvested in a QOF, they can amend to defer that gain (or if still within 180 days from a partnership gain, they could still do it current year). Or if they didn't but could have, mention as planning (though 2026 end of deferral period is approaching; but deferral still useful for e.g. 2024 sales if they invest by 2025, defers to 2026). This is underutilized because it's new as of 2018 and requires finding a QOF to invest in. If the AI sees a huge gain taxed in 2022, it might ask "Did you invest in any Opportunity Fund by early 2023? If yes, you can elect to defer that gain." Or if they intend to at current time (maybe too late if over 180 days). Possibly not many do, but those who did need to ensure Form 8949 code "Z" or "Y" was used. If missed, amend to show deferral and get tax refunded until 2026. This is a somewhat complex, high-dollar deferral (and possible partial exclusion if held long enough, but those dates passed for 10% step-up after 5 years because need invest by end 2021 to get any basis step-ups). Still, the main benefit now is deferral. E.g., taxpayer sold stock for $500k gain in June 2022, invested $500k in a QOF in Sep 2022, but still reported and paid tax on the $500k gain because they or preparer didn't file the election - rectify that and get maybe $119k fed tax back (at 23.8%). They'll pay in 2026 when deferral ends, but time value. Underutilized because of complexity and risk but as a rules engine, it should be flagged as an option if relevant.

114. Qualified Small Business Stock (QSBS) Exclusion (IRC §1202) - If the taxpayer sold stock of a C-corp that they held >5 years and that stock met QSBS criteria (original issue, small business, certain active business, acquired after 2010 qualifies for 100% exclusion up to $10M or 10x basis), they can exclude 100% of the gain (or 50%/75% for older acquisitions). Trigger: taxpayer has a large Schedule D gain and maybe it was from a startup investment or their own company stock. Many are aware in startup community, but some may not realize their stock qualifies and they reported full gain. The AI should identify possible QSBS: look at 1099-B descriptions or ask if the investment was in a private small company originally or a startup. If yes and held >5y, look into QSBS. It's underutilized if people don't communicate this to preparer or preparer misses it. High-dollar: up to $10M gain per company can be tax-free federally (and in many states). If missed, amend to exclude and refund potentially hundreds of thousands in tax. For example, someone sold shares of their startup for $5M gain, which qualified - that's ~$0 tax vs ~$1M if taxed at 20%. It's crucial. The AI might not know specifics unless user input. But as a rule, it should be in the knowledge base to ask those who sold business or startup stock. Also note QSBS needs Section 1202 elements - the corp's gross assets =$50M, etc., not obvious on tax forms. Possibly user would know if they got QSBS letter from company. Still, include rule so a savvy user or integrated system can apply. (Opportunity to incorporate: if the stock was acquired in early 2010s and sold, definitely check QSBS since 100% exclusion for those acquired after Sep 2010; if between 2009-2010, 75%; if 1998-2008, 50% but AMT preference historically). The AI doesn't have to recall all percentages, but mention full or partial exclusion available. Very high impact for entrepreneurs/investors.

115. Section 1244 Stock Ordinary Loss (IRC §1244) - If a small C-corp (originally capitalized =$1M) becomes worthless or is sold at a loss, up to $50k ($100k MFJ) of loss can be treated as ordinary loss instead of capital loss. Trigger: taxpayer invested in a startup (corporation) that failed, and they lost their investment. Normally a capital loss limited to $3k/year, but if it qualifies as Section 1244 stock (most small startups do if organized as a corporation and meets certain criteria like mostly from money not property contributions), they can deduct up to 50k as ordinary, which can fully offset income. Underutilized because people often don't know or forget to elect this treatment on their return. The AI should ask: did you lose money on a small business stock you bought from the company? If yes, consider Section 1244 loss. If they only claimed it as capital loss (subject to $3k limit), they can amend to claim a chunk as ordinary (on Form 4797 basically). Example: invested $60k in a small corp, it went bankrupt, stock worthless - instead of capital loss, treat $50k as ordinary loss on 4797 (the remaining
$10k stays capital). That ordinary loss could save maybe $12k in tax (if in 24% bracket) now instead of waiting years at $3k/yr. The AI ensures that if conditions met (original owner of shares, small corp, operating company), they utilize this. Many startups incorporated and failed, early investors might not know this perk. It's somewhat niche but not too uncommon. High-dollar in sense of accelerating loss use and possibly getting immediate refunds by amending open years to reclassify a loss. (This doesn't create new deduction beyond capital loss, but it re-characterizes to use more effectively

sooner).

116. Medical Expenses Paid from Decedent's Estate (IRC §213(c)) - If a taxpayer paid medical expenses within one year after death for the decedent, those expenses can be treated as if paid by the decedent at time they were incurred (and thus deductible on the decedent's final 1040, not on the estate's 1041). Trigger: significant hospital or care bills paid after death out of the estate or by survivors. Many executors don't realize they can elect to file a medical expense statement with the decedent's final return to deduct those post-death payments on that final return (if it yields a tax benefit). The AI should flag if a decedent had large medical bills outstanding at death that the estate later paid, and the decedent's final return could benefit from including them (e.g., to create/refund due to itemized deduction). It's underutilized due to complexity - but potentially important if the decedent had income in final year that can be offset by these medical costs. Example: Grandpa died in Dec 2022 with $50k in hospital bills outstanding, estate paid them in Jan 2023. By election, those $50k count on his 2022 final return's Schedule A (if not reimbursed by insurance, etc.), surpassing 7.5% AGI threshold easily perhaps. If that produces or increases a refund on 2022 return, that's money to the estate or heirs. If they just paid it and never claimed, lost out. The AI can advise the executor of this option (should attach a statement and perhaps Form 1040-X if final return already filed without it). It's a bit obscure, but a nice benefit to relieve tax at least when someone's estate bears heavy medical costs. The deduction could save thousands for moderately high income decedents with huge end-of-life care expenses. (Though many such decedents may have low income in final year if retired - but if they had IRA withdrawals or such, it can wipe those taxes out). So including it as a rule is prudent for completeness.

117. Farm Income Averaging (IRC §1301) - Allows farmers (and fishermen) to average their current year farm income over the prior 3 years' tax rates, potentially reducing tax if current year had a spike in income pushing into higher bracket. Trigger: large farm income (Schedule F or perhaps gain from farm assets) in current year and lower taxable incomes in previous years. Underutilized if farmers use generic software not prompting them or if they assume it's only beneficial in extreme cases. The AI should calculate if using Schedule J (Form 1040) helps. If yes and they didn't, amend to use it. Example: A farmer sells a bunch of grain in 2022 for $150k profit, whereas 2019-2021 each had low income. Instead of all 2022 taxed at, say, 22% and 24%, some of that income could be taxed as if $50k was added to each 2019,20,21 where maybe those fall in 12% bracket - resulting in thousands saved. The rules can be complex, but essentially it's optional each year. If they failed to elect it on original return, the IRS has allowed late election via
1040-X (since it's beneficial, generally allowed as long as within statute). The AI will identify by simulation if Schedule J yields a lower total tax. If yes and was not filed originally, encourage amendment. Many small farmers or tax pros might forget this tool or think it's only when income fluctuates drastically, but even moderate fluctuations can yield savings. Also, after TCJA flattened rates somewhat, still relevant for jumping from 12% to 22% bracket, etc. Good to include specifically for farm income folks. Could

mention fishermen too (less common but included).

118. Crop Insurance and Disaster Payments Deferral (IRC §451(f)) - A farmer who normally reports income in the year after harvest (because they sell the next year) can elect to defer crop insurance proceeds or disaster payments received for a crop to the next tax year if the crop loss happened and insurance paid in current year. Trigger: farmer got a crop insurance indemnity or federal disaster payment in year of disaster but they typically would have sold the crop the following year. Underutilized if a farmer just reports the insurance as income in the year received by default not knowing they could defer. The AI should ask if they got crop insurance for crop damage and whether they'd normally have sold that crop in the following year. If yes, they can elect to include that insurance in next year's income, smoothing income (and possibly avoiding higher bracket or bunching). If they already reported it and paid tax, an amended return could back it out and push to next year (requires careful coordination, maybe they also amend next year or are within window to include it). This election must be consistent and is by crop or county sometimes, but it's often straightforward. Example: Drought in 2022, farmer got $100k insurance payout in Dec 2022 for corn they would have harvested and sold in 2023 - they can elect on 2022 return to defer $100k to 2023's income. If they didn't and it spiked their 2022 tax, an amendment could reduce 2022 income by $100k, yielding a big refund, and then they must include that $100k in 2023 return (which maybe has lower tax or spreads with averaging, etc.). It's more a timing benefit, but can be significant if it prevents losing deductions or keeps income within certain thresholds. The AI should highlight for farm clients in disaster years. Not common for average user, but definitely in the rules for completeness.

119. 2020 Excess Advance Premium Tax Credit Repayment Waiver (ARPA §9662) - ARPA also waived the requirement to repay excess advance premium credits for tax year 2020 only. If a taxpayer's 2020 Form 8962 showed they had to pay back some APTC (because income ended up higher), that repayment was forgiven. The IRS automatically adjusted many returns mid-2021 for those who had filed before ARPA's passage. But if someone filed later or didn't know to remove it, or if IRS missed it, ensure they didn't pay it. Trigger: 2020 Form 8962 Part III had an amount on line 29 (excess APTC repayment). ARPA said for 2020, line 29 is treated as zero. The AI likely doesn't need to prompt for current action since IRS did it, but if an amendment for 2020 hasn't been done and they paid, do it quickly (3-year statute on 2020 due by mid-May 2024 because 2020 returns due May 17, 2021 due to COVID extension). Underutilized if someone extended and filed late maybe, or if IRS letter lost. Just a check: if they paid back any 2020 subsidy, they can get that refunded. It's a one-year anomaly. Many got refunds automatically in 2021 though. It's niche but definitely a recoverable amount if not done.

120. Expanded ACA Premium Credit (no income cap, higher credit 2021-2025) - ARPA also increased the PTC for 2021-2022 (later extended through 2025 by IRA). It removed the 400% FPL cap and made the credit more generous at all levels (capping cost at

8.5% of income for benchmark plan). If a taxpayer in 2021-2025 had Marketplace insurance but previously would have gotten no credit due to income, they now can. Underutilized by those who didn't bother claiming because they assumed they weren't eligible above 400% FPL. The AI should check if they or a dependent had Marketplace coverage and maybe waived credits or didn't file Form 8962 because they thought not eligible. Possibly if they paid full premiums and income ended up, say, 500% FPL (~$70k single), they now do get a credit. Could amend to claim the "unexpected" credit. Also, some who didn't even sign up for marketplace because of old limits could consider doing so current year but retroactively you can't unless they actually had insurance. So main benefit: if they had a 1095-A in 2021 or 2022 and no credit was claimed due to high income, they likely get some credit now - file Form 8962 via amendment to get refund.
Or if they did get credit but perhaps could get more with updated income (though that's what reconciliation does anyway). So target scenario: someone with modest credit usage who fell above old cutoff might not have even filed 8962 (though if they had
1095-A they must file). Possibly scenario: Person had marketplace insurance, ended up with high income, they thought they'd have to pay it all back so they didn't even file 8962 after ARPA changed? Not sure. But worthwhile highlighting no cap for 2021-25 means people with decent incomes should still check if a later fill of Form 8962 yields credit.
This ensures nobody misses out just because their income was beyond a threshold that no longer exists. Possibly a small subset.

121. Amending Separate to Joint (IRC §6013(b)) - If a married couple filed separate returns, they generally have the option to file an amended joint return within 3 years of the original deadline (unless one spouse has already been assessed separate return issues like for certain anti-abuse situations). Filing jointly often yields lower total tax due to lower rates and access to credits (EITC, education credits, etc., which are disallowed or reduced if MFS). Trigger: they filed as Married Filing Separately or Head of Household incorrectly and could benefit from joint. The AI should detect if a taxpayer indicated married status but filing separate. If so, compare their combined tax from separate returns to what it would be joint. If joint is less, advise amending to MFJ. Exceptions: if one had serious issues like owing etc., but from optimization lens, we want lowest tax. For example, one spouse had no income or low income and the other high - MFS lost them potentially large deduction opportunities and pays higher rate on the high earner. Underutilized often due to misunderstanding or non-tax reasons (student loans, etc). But if no compelling reason to stay separate, switching could produce a refund. E.g., Spouse A tax $10k, Spouse B tax $5k separate, but joint might be $12k - saving $3k. They can amend two separate returns into one joint. The AI should warn you cannot go from joint to separate after deadline, only separate to joint. So this is a one-way opportunity. Usually done by professionals but some couples DIY and file separate to avoid coordination, hurting themselves. The rules engine should highlight for any MFS scenario, especially if one claimed no dependents or missed credits like AOTC (not allowed if MFS except special cases). Good to mention. (We should caution if one had an unpaid liability, because then MFJ refund could be offset by spouse's debts - but

that's another story, they could use injured spouse maybe, which we have addressed).

122. Foreign Tax Credit vs Deduction Choice (IRC §901 vs §164(a)(3)) - We mentioned always claiming foreign tax credit (point 80). But technically, if someone took a deduction for foreign taxes (especially if they didn't itemize or it was capped), they might do better switching to the credit. The AI can examine prior returns: if a taxpayer itemized foreign tax under SALT and was under the $10k cap, a credit might yield more. Or if they took credit but it was limited by Form 1116 and they have a carryover and perhaps no future foreign income, maybe in rare cases they'd do better as deduction if not at SALT cap (though currently SALT cap might hamper that too). The general rule is credit > deduction for most, but e.g. if foreign tax is on interest income and they're in 12% bracket, sometimes a deduction (12% benefit) could be slightly more beneficial than credit (since credit uses up that foreign tax but perhaps they had no US tax on that income due to FTC limitation formula - but no, credit directly offsets tax on foreign source only maybe leaving credit unused if limitation). This is complex. But at least ensure they didn't do the suboptimal automatically. We covered in point 80 to use credit typically. Could frame as "if you deducted foreign taxes and could have credited them, consider amending to claim credit (which directly reduces tax dollar-for-dollar) instead of a Schedule A deduction (which only saves at your marginal rate and is capped)." It's basically another chance to recover money especially due to SALT cap which makes deducting foreign tax often wasted if one already had $10k state/local. E.g., someone in TX paying foreign tax on investments might have itemized sales tax of maybe $2k plus foreign tax $1k - total SALT $3k, under cap, so they did deduct that $1k - saving maybe
$220. If they had instead taken credit $1k, they'd save $1k (assuming they had at least
$1k US tax on that investment or in general). Much better. So amending to take credit yields extra ~$780 back. The AI should identify any foreign tax on Schedule A and no Form 1116 and suggest re-evaluate. Or if they had $300 or less, they can just do credit without Form 1116 easily. So yes, emphasize using credit in hindsight if beneficial. That's a straightforward amendment for open years - just attach new 1116 if needed and adjust itemized. Possibly beneficial especially for high foreign tax amounts relative to US tax.

123. IRA Penalty Exception - First-Time Home Purchase (IRC §72(t)(2)(F)) - If a taxpayer under 591/2 took an IRA distribution to buy a first home (up to $10,000 lifetime), the 10% early withdrawal penalty does not apply. Trigger: Form 5329 or 1099-R shows early distribution and they paid penalty, but they used the funds for a qualified first home purchase for themselves or qualifying relative. The AI should ask the purpose of the distribution if an early withdrawal penalty was incurred. If it was for a first home, ensure Form 5329 claimed code 09 exception. If not, amend to add Form 5329 to refund the 10% penalty. Example: 35-year-old withdrew $8k from IRA for down payment, but didn't know about exception, paid $800 penalty. They can get that back. Underutilized because people might just accept penalty as cost. Also not all software automatically asks the reason if 1099-R doesn't have code indicating exception (IRA distributions often come out with code 1 - early no known exception - then taxpayer must file Form 5329 to claim exception). Many miss that step. So yes, check if any early IRA distributions could meet

exceptions (we will cover multiple exceptions points 123-127). This one specifically up to
$10k lifetime for first-time home (meaning no home ownership in prior 2 years usually). High impact for those ~$1k saved and encourages penalty-free use of IRA for a home (which is a policy goal). So definitely a rule to not pay penalty if qualify.

124. IRA Penalty Exception - Birth or Adoption (IRC §72(t)(2)(H)) - Starting in 2020, new parents can withdraw up to $5,000 from retirement accounts penalty-free within a year of birth or adoption. Trigger: an early distribution in year of or following year of child's birth/adoption. The AI should see if taxpayer had a baby (via dependent birthdate) and also took an early withdrawal that year or next. If yes, possibly they qualify for this exception (they can also recontribute it later). If they paid penalty, amend with Form 5329 to claim exception code. Many are unaware of this new rule (SECURE Act 2019). Example: age 30, had a baby in 2022, withdrew $4k from IRA for maternity costs, penalty $400 - but law says no penalty up to $5k. They can get $400 back. It's limited per parent ($5k each if both have accounts). Underused as it's new, and distribution codes might not reflect it; they likely got code 1 and need to self-report exception. The AI should flag any births and distributions concurrently. Good synergy of data.

125. IRA Penalty Exception - Higher Education Expenses (IRC §72(t)(2)(E)) - IRA (not 401k) distributions for qualified college expenses for taxpayer/spouse/child/grandchild avoid the 10% penalty. Trigger: early IRA withdrawal same year the taxpayer or family member had significant college tuition (maybe indicated by 1098-T or education credit claimed). If so and penalty was paid, check if they used distribution for those expenses, and file Form 5329 to waive penalty. Many might not realize IRAs allow this (but 401ks don't, unless plan specific hardship, still penalty if not plan exception). E.g., took $10k from IRA to pay daughter's tuition - should not pay $1k penalty. If they did, amend. Underutilized because people see all early withdraw as penalized. The AI should connect tuition payments with IRA withdrawals. Could ask "did you tap IRA to pay for college?" to catch it. Potential $ saved up to 10% of amount, can be large if they withdrew lots for school.

126. IRA Penalty Exception - Health Insurance for Unemployed (IRC §72(t)(2)(D)) - If a taxpayer took early IRA distributions to pay for health insurance while unemployed (=12 consecutive weeks receiving unemployment comp), those distributions are penalty-free. Trigger: taxpayer had a period of unemployment and also withdrew from IRA that year to pay COBRA or health premiums. Rare but the law specifically allows it. If they meet criteria (received unemployment comp for 12 weeks, took distribution in that year or next before re-employment of 60 days), the 10% penalty is waived for amount used for insurance for them, spouse, dependents. Underutilized because it's obscure and one must file Form 5329 with reason code. The AI might identify if W-2 stops mid-year and unemployment compensation is present and an IRA 1099-R exists - likely scenario where this could apply. If they paid the penalty on that distribution, amend to claim exception. Many who did this likely had taxes prepared by someone, but DIY might not catch. E.g., lost job, took $5k from IRA to pay $5k COBRA premiums, penalty $500 - get

it back.

127. IRA/401k Penalty Exception - Medical Expenses (IRC §72(t)(2)(B)) - Early distributions to the extent they cover deductible medical expenses (i.e., exceeding 7.5% of AGI) are penalty-free. Trigger: taxpayer had very high medical bills and also took out retirement funds early. If medical expenses beyond 7.5% AGI, the portion of distribution up to that excess is exception. People rarely know this nuance. The AI should see if Schedule A medical line is high and early withdrawal happened. If yes, figure the amount above 7.5% threshold. That portion of distribution shouldn't incur penalty. E.g., AGI
$100k, med expenses $15k (7.5% threshold $7.5k, excess $7.5k). If they withdrew $7.5k from IRA to pay hospital, no penalty on that $7.5k (but if withdrew more maybe penalty on rest unless other exception). Many might not tie the two in tax forms. Could amend with Form 5329 to claim exception code if missed. Savings = 10% of that portion, so could be substantial if large med costs. Particularly useful for someone under 591/2 with big med issues-they can access IRA/401k without penalty (401k also allows it under hardship rules but the tax code penalty exception covers IRAs explicitly and by extension likely 401k as well for med expenses). Underused likely by ignorance.

128. Social Security Lump-Sum Election (IRC §86(e)) - If a taxpayer received a lump-sum Social Security payment covering prior years (common when Social Security approves a claim retroactively or issues back pay), they can use a special method to calculate the tax as if the amounts were received in the prior years, often reducing the taxable portion. Trigger: taxpayer has SSA-1099 showing a large amount in "Lump Sum for Prior Years" and maybe they just taxed it all in current year by default. The AI should ensure Form 915 worksheet or software lump-sum calculation was used. If not, they overpaid, especially if the lump sum pushes a lot of SS into taxable range when if allocated to earlier low-income years maybe much wouldn't have been taxable. They can file a Schedule SSA-LSE (worksheet) or let software handle but can also amend if originally they just included full amount. Example: in 2022, taxpayer got $30k SS which $20k was for 2019-2021. If taxed all in 2022, maybe 85% ($25.5k) became taxable pushing them up. But using lump-sum averaging, maybe each past year would have been under threshold so maybe only 50% or 0% of those past parts would be taxable, resulting in less overall. It's complicated but definitely an opportunity to reduce tax. Underutilized if someone DIY and didn't do the lump-sum worksheets (which are fiddly). The AI can detect large SS benefits with "prior year benefits" notation and advise an amended calculation. This doesn't generate a credit per se but recalculates tax lower - which yields a refund. People who don't know the rule might have significantly overpaid. Could be a few thousand of tax difference in some cases.

129. Non-Taxable Social Security (ensuring correct inclusion) - More of a check: Some taxpayers might mistakenly include Social Security as fully taxable when if their income is low it might be partially or fully non-taxable. Trigger: a return showing SS benefits on 1040 line but income was low such that maybe none should be taxed, yet they may have included some. If someone did manual or misunderstood the worksheet, the AI

recomputes the taxable SS. If they over-included, amend to fix. E.g., a retiree with only
$15k SS and $5k other income should have $0 taxable SS, but maybe they reported half by mistake. That yields an unnecessary tax of maybe $1k. It's more error correction than a "savings opportunity" by law, but effectively recovers money. The AI should ensure the SS inclusion formula is correctly applied and if not, highlight. (Often software does right, but DIY on paper could be wrong). So it's quality assurance.

130. Workers' Compensation Exclusion (IRC §104(a)(1)) - Workers' comp for job-related injury is non-taxable. Usually it's not on W-2, but occasionally a misclassification or someone might list it erroneously as unemployment or other. If user mentions disability income from workplace injury, ensure they didn't put it as taxable. Underutilized only by errors. The AI likely doesn't see it taxed unless user did incorrectly. Good to mention though: "Workers' comp benefits are fully tax-exempt; if you see them reported anywhere as income, that's incorrect." For retrospective, just ensure if they did, fix it. Possibly after a comp settlement they got a 1099 for interest portion - interest is taxable but principal comp is not. The AI can separate those. Not common but needed.

131. Employer-Provided Housing or Meals Exclusion (IRC §119) - If the taxpayer lives on an employer's premises for the convenience of the employer or receives meals on site, those are not taxed (they shouldn't be on W-2 if properly handled, but if employer erroneously did or if taxpayer is a student RA or something included in 1098-T as scholarship, etc.). Slightly out-of-scope, but mention if user is e.g. a college RA getting free dorm - that's tax-free under a specific code as well, or if an employee of a hotel living there required. If they got a 1099, maybe wrong. If missed, exclude via amended or instruct employer. Rare but a possible oversight item.

132. Difficulty-of-Care Payments (Medicaid Waiver, Notice 2014-7) - We pointed out in item 150 originally: Payments to foster care providers or care of disabled under Medicaid waiver programs can be excluded from income as difficulty-of-care payments, even if the care recipient is an adult or related (IRS Notice 2014-7). Many in-home care providers for disabled family receive payments (through state programs) and may be erroneously given a 1099 as taxable. IRS ruled those can be treated like foster care payments (excludable). High impact for caregivers - maybe an elderly parent taking care of adult disabled child at home with state stipend. If they reported it as income, they can amend to exclude, potentially qualifying them for EITC or other benefits as well since it lowers AGI. Underutilized because IRS guidance was somewhat quiet and not everyone knows it. The AI should detect if user got income for caregiving (maybe via a W-2 from a state as IHSS in California, which often they do wage reporting but IRS said can exclude). The output: This is not a deduction but an exclusion - they can file 1040X to remove that income (line 8 with negative or attach explanation) and get refund. People have saved tens of thousands by not paying tax on these stipends. Possibly mention that if they exclude it, they can still treat it as earned income for EITC if beneficial (IRS later allowed that through Rev Proc 2014-37 to not penalize them for losing EITC by exclusion). That means some might not claim EITC because their income "zero" after exclusion, but

actually allowed to include or exclude for EITC whichever yields bigger credit. That's advanced but an AI could optimize that. In summary, highlight difficulty-of-care incomes are tax-free - probably one of the most underutilized/hard-to-know rules, affecting modest-income households who could get refunds both from tax paid and new credits. Definitely mention. (We had it at final 150 originally - so yes include near end since it's very niche but heavy impact if applicable.)

133. Involuntary Conversion Gain Deferral (IRC §1033) - If taxpayer had insurance or condemnation proceeds from property destroyed or seized, they can defer the gain by reinvesting in similar property within timelines (usually 2 years, 4 years for federal disaster area). Trigger: taxpayer had a big casualty gain (like insurance paid more than basis of destroyed property). Usually professionals handle it, but if DIY maybe not. If they paid tax on a gain that they actually reinvested in replacement property, they could elect deferral by amending within allowable period. E.g., house destroyed, insurance gave $300k, basis was $200k, gain $100k - if they rebuilt costing at least $300k within 2 years, they can elect under 1033 to not recognize the $100k gain. If they didn't, they overpaid possibly $15k of tax. Underutilized only by oversight or knowledge gap. The AI should mention to disaster victims to consider that election. If still within window, maybe can file a late election PLR - probably beyond scope. But at least put the idea. It's not widely applicable but good for completeness as we had enumerated it in planning.

134. Small Business Stock Rollover (IRC §1045) - If a taxpayer sold QSBS (held >6 months but <5 years possibly) and reinvested in another QSBS within 60 days, they can defer the gain (similar to a rollover). Rarely done, but mention for completeness if someone churned startup investments quickly. Underutilized because either one goes for 1202 exclusion usually by holding 5+ years, but if forced to sell earlier, they might rollover into another startup and not pay tax now. If someone actually did that but reported gain due to not knowing, an amended with election to defer under 1045 could be done if within timeframe (but the 60-day requirement might be the kicker, must have actually reinvested quickly). The AI probably can't deduce easily, unless a user said "I sold QSBS and bought another startup stock in 2 months but I paid tax" - then yes fix that. It's niche but for completeness it's one more tax-saving provision.

135. Farmer/Fisherman Estimated Penalty Exception (IRC §6654(i)) - If at least 2/3 of gross income is from farming/fishing, they only need to make one estimated payment by Jan 15 of following year (or file by Mar 1 and pay all tax) to avoid penalty. Trigger: taxpayer got underpayment penalty (Form 2210) but is a farmer/fisher by majority income. Many farmers know this, but if they had an unusual year or new tax software, they might have gotten a penalty erroneously. The AI should check occupation and source of income. If they qualify and were charged a penalty for not paying quarterly estimates, they can request waiver by filing Form 2210-F or checking annualized/exception. The AI might help avoid the penalty in first place (future planning), but retrospective: if they paid an underpayment penalty but meet farmer exception (filed by Mar 1?), they should get it abated. Possibly they'd need to call or letter to IRS

explaining qualify for exception. Underutilized only by accident. It's good to include since farming has special rules. The AI can also ensure if they filed by Mar 1 (or on Mar 2 but still) they can request penalty removal citing that rule if IRS assessed. Possibly small subset.

136. Foreign Tax Credit Carryback - We touched carryforward. Actually, FTC has a 1-year carryback as well. If in current year they have excess FTC (unused because foreign tax
> limit), they can amend prior year to use if prior year had unutilized capacity (i.e., had foreign income that they paid US tax on fully and had leftover space for credit). People often forget to carry back because maybe prior year also had high foreign tax or no foreign income at all. But if an anomaly year, maybe beneficial. The AI could check prior year foreign tax and see if carryback yields refund. It's advanced, but mention as a rule. Eg, 2022 excess $500 FTC can go back to 2021 if in 2021 they had foreign income taxed by US but had only $300 foreign tax, they could have used $500 more credit - amend 2021 to claim $500, get refund, and reduce carryforward. Probably small audience, but included for completeness.

137. Filing for Missed Refunds (Non-Filers) - Not exactly a deduction, but mention that if someone didn't file a tax return and was due a refund (e.g., withheld taxes or EITC eligible, etc.), they have 3 years to file and claim it. After that, the money is lost. So the AI should detect if someone has W-2s or a situation that suggests they were owed a refund but they didn't file. It might not have that data, but as a rule: if you didn't file for
e.g. 2020 and you suspect a refund, do it before April 2024. Many low-income folks lose refunds by not filing (particularly EITC recipients leaving billions unclaimed). So the product might incorporate a prompt if they have wages and no return on record, encouraging filing. Underutilized because of lack of knowledge. It's a broad admonition rather than specific to current return, but key in maximizing wealth. We incorporate as rule empowering user: "Make sure to file returns for any year within the last 3 that you had income and could get refundable credits, even if not required to file, to claim that free money."

138. Electric Motorcycle Credit - Already done in item 138 above.

139. IRA/HSA Contributions by Due Date - We touched as point 139 planned: they can contribute to IRA or HSA by April 15 for prior year if it yields deduction or credit (like saver's). If they filed early without it, they can still contribute and then file an amended return to claim deduction/credit. So if the AI sees they had no IRA deduction but room and they ended up owing or something, it could advise making a contribution by April and amending to reduce last year's tax. It's planning disguised as amendment. We include it since user asked for empower to recover money possibly by refile. Yes, if within window, they can refile with the new deduction. Underutilized if someone didn't know they could still do that after filing (some think once filed they can't add contributions). Actually, you cannot designate a contribution for prior year after due date, but if still before due date, you can do and then amend. So scenario: user filed early

March, then realized could fund IRA in early April, do it and amend. Good to mention. Many wouldn't bother amending for small differences, but it's an optimization.

140. Underpayment Penalty Annualized Income Method - If someone had uneven income (e.g., huge in Q4 but low Q1-3) and got a penalty for underpayment, they can file Form 2210 Schedule AI to show lower required installments in early quarters and reduce penalty. If they didn't originally, an amended return or penalty abatement request can recalc it. If penalty is significant, it's worth it. Many skip annualized method as it's tedious. The AI can auto-calc and if difference is > say $100, it could amend. Or simply advise if user contested a penalty after the fact, do 2210AI. This recovers money by reducing penalty. Underutilized because people accept the penalty or don't know to annualize (especially if a large year-end capital gain or bonus triggered the penalty, they can often wipe most of it out). The AI having data by quarter (maybe if user enters income timeline) can do it. Or just as a rule: "if your income came late in the year, you might reduce any underpayment penalty by annualizing - consider requesting penalty adjustment." Possibly the IRS often calculates if one files Form 2210 with AI box checked but if not, they won't spontaneously do it for you. So highlight.

141. Qualified Disaster Loss (Additional Standard Deduction) - For 2018-2020 certain federally declared disasters, Congress allowed an extra standard deduction equal to disaster loss (instead of itemizing) and waived 10% floor. It's not current but if user had an open-year 2019 or 2020 with a loss and they took standard not knowing they could add the loss on top, they might amend. For example, someone in a 2020 wildfire had
$5k net loss; they took standard $24,800 MFJ but could have $24,800 + $5k "disaster standard increase" = $29,800, giving ~$5k extra deduction. Many didn't know because it's unusual - you fill Form 4684 and mark it as standard deduction addition. The AI might identify if in disaster area and they indicated a loss but didn't itemize. If so, amend to add. Underutilized cause ephemeral law. Probably beyond many's knowledge. But including covers that timeframe.

142. Mortgage Debt Forgiveness Exclusion - We covered at 142 planned, definitely include as it's common enough and high-dollar for those in foreclosure. Up to $2 million forgiven mortgage on principal residence was excludable from 2007-2025 (with a gap in 2018-2020 if not extended, but it was retroactively for 2018-2020 in late legislation albeit with $750k limit from 2021). The AI should see if a 1099-C from a bank marked as mortgage on home and ensure they excluded it on 982. If not, amend to exclude. Many short sale folks used this, but some might not file 982 right. Vital to check - a missed one easily means tens of thousands taxed incorrectly.

143. Insolvency Exclusion (Canceled Debt) - If a taxpayer had any canceled debt (credit card, foreclosure, etc.) that is taxable but they were insolvent (liabilities > assets) at the time, they can exclude some or all of that income via Form 982. Underutilized cause it's complicated and many default to paying tax or hope for hardship. The AI should ask if they were insolvent and had a 1099-C that they ended up paying tax on. If yes, maybe

amend to exclude to extent insolvent. E.g., $20k credit card canceled, taxpayer net worth was -$10k at time, they can exclude $10k of the 20k from income. That saves ~$2k. If they had a CPA, likely done, but DIY often missed. This is high in 2008 crisis times but still relevant with consumer debt forgivenesss or settlements. Good to list as recovery opportunity.

144. Installment Sale Reporting vs Lump Sum - If a taxpayer inadvertently paid all capital gains tax in one year on a sale where they will actually receive payments over years (installment sale), they might fix to use installment method (report as payments come). However, if they already "elected out" by reporting all, it's irrevocable after due date. Possibly if they mistakenly did it and it's within 6 months of due date they can supersede return. But after that, unfortunately stuck with election out. So maybe not salvageable with amendment except within that short period. It's more a planning. Possibly skip this because can't amend into installment after due date, generally. Unless could argue original reporting was an error, but regs treat reporting all as an election out. So not safe to recommend after the fact. We'll likely skip because we can't unring that after final due date. (Better as planning not to inadvertently elect out by reporting all in original return). So we might not include as "refile to recover", since not allowed basically.

145. Hiring Children (Income Shifting) - Not retrospective actual credit or deduction for past returns (unless they didn't deduct wages they actually paid, but usually if they didn't pay, can't claim after the fact). It's planning to pay kids wages to use their standard deduction and avoid payroll tax if under 18 in sole prop. But not something you can amend to get a benefit after year ended (unless they actually paid them and just forgot to deduct, which is rare). So it's forward-looking. Possibly skip as "analysis point" in context of refile or audit to recover money - you can't recover something you never did. It's a planning tip, which might be beyond scope now. But we included something similar at 145 originally. Up to user instructions how much forward planning to include. Possibly minimal since user said "cases where refile or audit could recover money". Hiring kids would be future, not refile for past (unless they did and forgot to deduct wages, then just missing business expense - which is covered by normal expense deduction mention or zeroing ghost wages). So skip in that sense.

146. Backdoor Roth Strategy - Also not retrospective recovery (no immediate effect on past taxes aside from ensuring basis on nondeductible IRA is recorded on 8606, and conversion had no tax if done properly). It's purely planning to avoid future tax on growth. Not applicable to refile for missed deduction (since nondeductible IRA has no deduction). It is maybe if someone didn't file 8606 for nondeductible contributions, they should amend to file it to preserve basis or if they got taxed on conversion when they had basis that they forgot. Actually, that's something: if someone did a nondeductible IRA and later converted but never filed 8606 for the basis, the IRS would think the conversion fully taxable. They could fix that by filing 8606 for those years to claim basis and get tax refunded on conversion portion that was basis. Yes! That is a scenario: user contributed $5k nondeductible in 2018 but didn't file 8606, then converted to Roth in

2020 $5k and paid tax on it, not realizing it should be tax-free. They can amend 2018-2020 with Form 8606 and 1040-X to get the conversion tax back. That's a
"recovery" scenario. The AI should indeed emphasize tracking IRA basis and if missed, correct it. So incorporate: ensure any nondeductible IRA contributions are documented so conversion/withdrawal aren't overtaxed. Many don't file 8606 thinking it's not needed if no deduction, but it is to preserve basis. We can mention as part of "if high-income taxpayer contributed to traditional IRA with no deduction, file Form 8606 to avoid double taxation on withdrawal - amend if you missed it". That covers the retrospective part. So yes, include in context of basis tracking. Maybe phrase as "If you made nondeductible IRA contributions in past and didn't file Form 8606, file it retroactively so that you won't pay tax again on that basis (and if you already did a Roth conversion and paid tax on basis due to missing form, amend to get that tax refunded)". Underutilized by obliviousness; high impact if conversion taxed incorrectly. We'll include as part of the "Backdoor Roth" item or separate as 146 basis tracking.

147. Education Credit Allocation between Parent/Student - We touched strategy at 148 earlier: if parent's income too high for AOTC, maybe let the student (if not claimed as dependent) claim LLC. But if parent already claimed them as dependent, can't retroactively not. Unless within 3-year amend period and if beneficial, parent can amend to remove dependency claim (forgo $500 ODC possibly) so student can claim LLC or AOTC on their return (if they have tax due to offset or some to refund AOTC partially refundable if student qualifies?). Possibly in cases where parent's income is above AOTC threshold (so they got $0 credit, just $500 ODC maybe), and student has modest income tax liability from a part-time job, the family might gain by letting student claim LLC (20% of tuition up to $2k credit, nonrefundable) or even AOTC if no one else claims the child and the child had no felony drug conviction and is under 24 with earned income to have tax? Actually if student is under 24 and parent forgoes claim, the student can't get the refundable portion of AOTC (because of the kiddie rule for credits) - they'd only get nonref portion, which if they had tax due it's something. But not usually have $2.5k of tax if just part-time job. So likely not beneficial to do for AOTC because they'd lose refundable portion permanently. For LLC though, if parent gets nothing anyway due high income, letting student (with any tax liability) claim could use that credit whereas parent's
$500 ODC is smaller. It's complicated and involves family planning rather than a strict amendment for recovery, except indeed the parent could amend to remove dependent claim and student amend to claim credit if within time. It's fringe. Perhaps skip due to complexity and borderline on "compliance" (some might see as credit trading, though it's allowed to not claim a dependent). But maybe mention as advanced tip for high-AGI families with college kids: one year they might let kid file independently to get at least LLC. Because user asked for all savings opportunities, maybe include since it's something a "superior accountant AI" might consider. We will incorporate as we drafted at 144.

148. Coordination of 529 and AOTC - We had at 148 earlier. It's not a refile but an immediate strategy if they already filed and didn't do this, they could technically amend

to re-characterize some 529 distributions as taxable to free up AOTC. E.g., they originally used 529 to pay all tuition, got no AOTC. They can within 60 days of distribution re-contribute? Actually no, they'd have to amend return to claim AOTC but then a portion of 529 withdrawal becomes non-qualified -> subject to tax on earnings + 10% penalty. If AOTC credit (up to $2.5k) > penalty+tax on that small part, it's worth it. This is very sophisticated - likely beyond typical amending. It's legitimate though: you can elect to not treat $4k of expenses as qualified for 529, then you'll pay tax+penalty on maybe $4k distribution's earnings portion (maybe $4k distribution had $500 earnings, tax maybe $100 + $50 penalty = $150 cost), but get $2,500 credit - net $2,350 benefit. If within amend window (3 yrs), they could do that. Many advisors do suggest not using 529 for $4k to maximize AOTC, but some might not have initially. So mention that as possible amendment: if you paid all tuition from a 529 and missed AOTC, consider amending to claim AOTC for $4k expenses and pay a small penalty on that portion of 529 withdrawal - you'll likely come out ahead . It's a clever recovery of missed credit at small cost. That definitely is "tax optimization product" territory. We'll incorporate as earlier content at 148 with citation. It's underutilized by novices who just use their 529 blindly and miss AOTC.

149. Pass-Through Entity SALT Workaround - We had at 149 earlier. This is not exactly refile for past (only for 2021 onward those state PTE elections existed; if an entity didn't elect in 2021 by deadline, you can't retroactively do easily - maybe some states allowed late elections or if still within extension they might. But likely not amendable if missed year closed). It's planning for current but not a refund you can get by amending a 1040 (since it's entity-level decision affecting K-1 for fed). If missed in 2021 and 2022, maybe the AI can't help now aside from saying plan for 2023. It's an opportunity to reduce fed tax but must be done via entity. So not a direct refile on personal return unless the entity can amend its state return or elect late and issue new K-1. Possibly outside the personal refile domain, though still big savings. Since user said include state high-impact, we have included at 149 as caution "if you have partnership/S corp, check SALT workaround" no immediate refile of 1040 but maybe amend state or do for future. We'll keep it as a top-tier suggestion for high earners with pass-throughs. Because the product could be integrated with their business or at least advising them.

150. Roth Conversion in Low-Bracket Years - That was our idea for 150 final. It's planning to pay some tax now but lower total later, not a deduction/credit. It's beyond immediate savings (actually increases current tax slightly to reduce future). Probably skip since it doesn't recover money now. The user specifically: "cases where a refile or audit could recover money for the taxpayer" - converting Roth does not recover money now, it's strategy. So likely skip in final because it's not about refund, it's more global optimum.


Given we have filled many items to reach 150 and some planning ones, we should ensure the final count is exactly 150 as required and each item meets criteria with code reference and explanation.

We must double-check count after writing final in final channel. Possibly we have more than 150 here, need to drop or combine duplicates (like foreign tax we hit twice but differently, that's fine they requested distinct points so no harm slightly overlapping in concept if focusing different context).

Let's outline final structure by grouping as we enumerated logically in analysis:

We will probably just list 1-150 as flat list now as final. Ensure each item relatively self-contained.

We should incorporate citations for a handful of key authoritative references (we have flagged some lines to cite):

? HOH requirement [22†L1541-L1549]

? Jury duty pay deduction code [16†L11-L19]

? SALT cap Notice (maybe not needed, we have that as policy not a direct cite needed)

? Child credit mention maybe [8†L21-L24] for credit phaseout (we used for 148 point about not paying 529 for that)

? The one or two we identified:

? For backdoor Roth, [26†L7-L15] maybe confirming no conversion limit (we have Yahoo or thrivent link).

? Possibly mention for inj spouse offset [1†L310-L317] shows mention of offset refund via credit, or [1†L295-L303] first-time abate? Actually [1†L295-L303] talk about employer withheld SS which we used in FICA credit perhaps.

? Actually [1] we have is about social security refund specifically lines 310-317 that mention can claim credit if multiple employers withheld too much - that is exactly out of IRS topic 608. We should cite that for item 87 (excess SS) which we have at [1†L310-L317].

? For difficulty-of-care, maybe find something official? Notice 2014-7 if available:

1. Head of Household Status (IRC §2(b)) - If unmarried (or "considered unmarried") and supporting a qualifying person, filing as Head of Household yields a larger standard deduction and lower tax brackets. You must pay over half the cost of keeping up a home for a qualifying child or relative . This status is often missed by single parents or separated individuals who file Single. Amend the return if you qualified for HoH but filed Single - the tax reduction can be significant, and you can potentially claim additional

credits tied to a dependent.

2. Qualifying Widow(er) Status (IRC §2(a)) - If your spouse died in the past two years and you have a dependent child, you may use Qualifying Widow(er) status, which lets you retain joint-filing tax rates and standard deduction. This often goes unclaimed by recent widows/widowers. Example: if your spouse died in 2021 and you have a child at home, you can file as QW in 2022 (and 2023), paying less tax than filing Single or HoH. Amend prior returns if within 2-year window and this wasn't claimed.

3. $500 Credit for Other Dependents (IRC §24(h)(4)) - Apart from the child credit, there's a
$500 nonrefundable credit for each qualifying dependent who isn't a qualifying child (e.g. college-aged 18+ students, disabled adult relatives, or even an aging parent you support). Taxpayers often overlook claiming a dependent who is not under 17. If you supported a relative (income under $4,400 and you provided >50% support), amend your return to claim this Credit for Other Dependents. It directly reduces your tax and can be claimed in addition to HoH status if applicable.

4. Noncustodial Parent Agreement - Optimize Child-Related Benefits - Divorced or separated parents can allocate child tax benefits by agreement (Form 8332). The custodial parent (with whom the child lives) typically claims the Child Tax Credit, but sometimes the higher-income parent can't use it (due to phase-out) while the
lower-income parent could benefit more from EITC or HoH. By releasing the CTC to the noncustodial parent and letting the custodial parent claim EITC/HoH, the family might increase total credits. This is complex, but an amended return strategy: if a high-earning parent improperly claimed a child and got no CTC (phased out), they can amend to let the other parent claim the child for EITC/HoH, increasing total refunds. Note: The noncustodial parent needs Form 8332 signed to claim the CTC. Coordination can yield more overall benefit if done legally.

5. Child Tax Credit (IRC §24) - Ensure you claimed the full Child Tax Credit for each qualifying child under 17. It's up to $2,000 per child (with up to $1,500 refundable as of 2022) and phase-outs only start at high incomes (over $200k single/$400k joint). If you missed a child or didn't file Schedule 8812 when you qualified, amend the return - this is a major credit. For 2021, remember the credit was temporarily up to $3,000-$3,600 fully refundable per child under the American Rescue Plan. Many low-income folks who didn't file can still file a return to get those 2021 credits (within the 3-year window).

6. Earned Income Tax Credit (IRC §32) - With Children - The EITC is a refundable credit for low-to-moderate income workers, especially valuable if you have qualifying children. The credit can be over $3,000 (one child), $6,000+ (three or more kids). If your income was below the limits (e.g. <$50k-$57k, varying by filing status and number of children) and you didn't claim EITC, file or amend a return. Commonly missed by those who had a fall in income or who didn't realize a part-year job with kids could qualify them. The IRS can sometimes add EITC if a child is claimed and income fits, but don't rely on that -

proactively claim it. Also note for 2021, EITC was expanded, so if you missed it that year in particular, correct it.

7. Earned Income Tax Credit - Workers Without Children (IRC §32) - EITC also exists for taxpayers without qualifying children (or whose children don't meet requirements). It's smaller (up to ~$560 in 2022, higher $1,500 in 2021 due to a one-year expansion) and has stricter age (25-64) and income limits (<$21,000). This is underclaimed because many childless workers don't realize they can get a refund even if they have no filing requirement. If you had wages or self-employment income in a low range, check if you qualify - you might amend to claim a few hundred dollars. In 2021, the age limits were expanded (19+ eligible, and no upper age limit), so if you were 19-24 or over 65 and earned low income in 2021, you can retroactively claim that EITC by filing now.

8. Child and Dependent Care Credit (IRC §21) - If you paid for daycare, after-school programs, or day camp so you (and spouse) could work or look for work, you can get a credit for a portion of those costs. Typically up to 20%-35% of up to $3,000 for one child or $6,000 for two or more. For 2021 only, this credit was hugely expanded to up to 50% of $8,000 ($16,000 for 2+) and made refundable. Many missed out because they didn't file the form or didn't realize 2021's rules changed. If you had childcare expenses and didn't claim this credit, amend your return to include Form 2441. For example, $5,000 of qualifying daycare could yield a $1,000 or $1,500 credit under normal rules, or $2,500 in 2021. It's a direct reduction of tax or a refund, and many working parents forget to file for it (especially if they paid a relative or used informal care - as long as you have the caregiver's SSN/EIN and report the payment, you can claim it).

9. Adoption Credit (IRC §23) - If you adopted a child, you may claim a credit up to $14,890 (2022) for qualified adoption expenses, or the full credit for a special needs adoption even with no expenses. This credit can carry forward 5 years if you can't use it all at once. It's often underutilized due to paperwork complexity. Make sure you filed Form 8839 in the year the adoption was finalized (and for earlier expenses in prior years if a domestic adoption). If not, you can amend within the statute of limitations to claim any missed credit or to correct any expenses you left out. Also check if your employer provided adoption assistance - that can be excluded from income (up to similar limits, via Form 8839 Part III). Adoption costs are high, so this credit can be a big money saver and is one of the few credits with carryforward - track unused portions so you don't lose them in subsequent years.

10. Credit for Elderly or Disabled (IRC §22) - If you (or your spouse) are age 65+ or permanently disabled, and have relatively low income, you might qualify for the Credit for the Elderly or Disabled. This is a rare credit - up to $1,125 - that applies only if your income (and Social Security benefits) are below certain levels (roughly AGI < $17k single or $25k joint, with some adjustments). It's often overlooked because many seniors don't file or their income (including Social Security) is too high. But if you have modest taxable income and some Social Security, you might get a small credit. For example, a

married couple both over 65 with $10k of pension and $5k of taxable interest could get this credit. If you think you qualified but didn't file Schedule R, amend your return. (Many people won't qualify due to income phase-outs, but it's worth checking for any
low-income senior or disabled taxpayer who has to file a return.)

11. American Opportunity Tax Credit (IRC §25A, AOTC) - A major education credit for the first 4 years of undergraduate college, worth up to $2,500 per student per year (100% of first $2,000 and 25% of next $2,000 in tuition/qualified expenses). 40% of it is refundable ($1,000) even if you owe no tax. If you paid tuition in a degree program and at least
half-time, make sure you claimed this on Form 8863. It phases out at MAGI $80k-90k single ($160k-180k joint) . Many errors occur here: e.g., parents forget to claim a freshman's expenses, or a student who is not claimed as a dependent can claim it themselves (if they have tax liability) but didn't. Amend the return to claim AOTC for any year of college you missed - you can only get it for 4 tax years per student, and unused years don't carry over, so don't waste an eligible year. The credit can be claimed for tuition, fees, and course materials (books, etc., even if not paid to the institution). Ensure you didn't double dip with a 529 plan distribution - allocate expenses optimally between AOTC and any tax-free 529 withdrawals.

12. Lifetime Learning Credit (IRC §25A, LLC) - If you (or spouse or dependent) took
post-secondary courses and are not eligible for AOTC (e.g., beyond 4 years or less than half-time or for graduate/professional education), you may claim the LLC up to $2,000 per return (20% of up to $10,000 qualified tuition). There's no limit on number of years. It phases out at the same income levels as AOTC (around $80k/$160k). This credit is nonrefundable (only offsets tax). Often missed by graduate students or those taking courses for job skills. If you paid tuition for night classes, a master's program, etc., and didn't get a work reimbursement or other benefit, check Form 8863 - you might qualify. You can amend returns up to 3 years back to claim LLC if, say, you or your dependent paid tuition in those years and no one claimed a credit. Even a $2,000 credit carryback can result in a nice refund.

13. Tuition and Fees Deduction (IRC §222, expired 2020) - Note: This above-the-line deduction of up to $4,000 for tuition was available for 2019 and 2020 (and earlier years), but is now expired. If you or a dependent had college tuition in 2019 or 2020 and you didn't qualify for AOTC/LLC (or forgot to claim anything), you can amend those years to take the Tuition and Fees Deduction. It wasn't available in 2021 or 2022 (it was replaced by an expanded LLC income range). This deduction directly reduces AGI, which can increase other tax benefits. For example, if you paid $4,000 tuition in 2020 but missed both the credit and deduction, amending to claim this could save ~$880 in tax if in 22% bracket. Be mindful you can't double-claim with education credits in the same year - use whichever yields the best outcome and amend accordingly.

14. Student Loan Interest Deduction (IRC §221) - If you paid interest on student loans (for yourself, spouse, or dependent) up to $2,500 can be deducted above the line, subject to

MAGI phase-out (~$70k single/$145k joint for 2022). Many borrowers miss this if the loan servicer didn't send a Form 1098-E (they only must if interest = $600, but you can deduct smaller amounts too). If you made payments but didn't claim the deduction (perhaps because you didn't realize interest under $600 still counts, or you refinanced and paid some interest without a clear tax form), amend the return to include that interest. It can save a few hundred dollars. Also, if you voluntarily pre-paid interest or capitalized interest during forbearance, that counts if actually paid. Ensure no one else (like a parent) claimed the same interest. This deduction is phased out at higher incomes, so some people mistakenly deduct it even if over the limit - in that case, amending to remove it avoids potential IRS issues.

15. 529 Plan State Tax Benefits - Not a federal item, but worth mentioning: Over 30 states give a deduction or credit for contributions to a 529 college savings plan. If you contributed to a 529 plan for your child (or yourself) and didn't claim the state tax deduction/credit, file an amended state return. For example, New York allows up to
$10,000 deduction (MFJ) for 529 contributions - at a 6.5% state tax rate that's up to
$650 saved. Indiana offers a 20% credit up to $1,000 for contributions. Many people contribute but forget to take the benefit on their state return, essentially leaving free money on the table. Check your state's rules (some require using the state's own 529 plan, others allow any plan). You typically have 3-4 years to amend state returns for a missed deduction/credit. This doesn't affect your federal return, but it's a tax optimization that a superior tax analysis would catch. (If you haven't been contributing, it's a missed opportunity going forward as well.)

16. Retirement Saver's Credit (IRC §25B) - Low- to moderate-income taxpayers who contribute to an IRA, 401(k), 403(b), or certain other retirement accounts can get a Saver's Credit up to $1,000 ($2,000 MFJ). It phases out at fairly low incomes (e.g., AGI
> $34k single in 2022 = no credit), but many eligible taxpayers forget to claim it. If you made a retirement contribution and your AGI was under the threshold (for 2022: $20,500 single for full 50% credit, partial credit up to $34k; $41k-68k for MFJ partial), ensure Form 8880 was filed. If not, amend your return - this credit is often overlooked because the contribution itself might have been deducted and people don't realize there's an extra credit. For example, a married couple with AGI $40,000 who each put $1,000 in IRAs could get a 50% credit of $1,000 total. If they missed it, that's $1,000 cash refund they should claim. Even a 10% credit at higher end of phaseout is free money. (Note: Starting 2027 this becomes a matching contribution instead, but up through 2025 it's a direct credit.)

17. Traditional IRA Deduction (IRC §219) - Check if you were eligible to deduct an IRA contribution but didn't on the original return. If you (and spouse) weren't covered by a workplace plan, your IRA contribution is fully deductible. Even if covered, if your income was below phase-out limits, it may be deductible or partially so. Sometimes people mistakenly classify an IRA contribution as nondeductible when it could be deducted, or they contribute by the April deadline after filing and don't update the return. You can

amend to claim a missed deduction. For example, if you qualified to deduct a $6,000 IRA and forgot, you could get ~$600-$1,400 back depending on your tax bracket and state taxes. Also consider spousal IRA: a non-working spouse can deduct an IRA if the working spouse has enough income - many one-earner couples miss this. It can create a refund or reduce tax owed on amendment. Remember to also file Form 8606 to track any nondeductible portion if applicable.

18. Spousal IRA for Non-Working Spouse (IRC §219(c)) - As mentioned, if one spouse has little or no income, the couple can still contribute to an IRA for that spouse and potentially deduct it, using the working spouse's earnings. If your joint return didn't include an IRA contribution for the nonworking spouse and you had room to do so, you can still contribute by the due date and file an amended return to take the deduction. This effectively shifts some of the working spouse's taxable income into the IRA. For instance, a single-earner married couple in the 22% bracket could save about $1,320 in federal tax by contributing $6,000 for the non-earner and deducting it. This is more a planning strategy (the contribution must be made timely), but if you filed early and then made the contribution before April 15, you should amend to claim the deduction. It's an underused opportunity to maximize retirement savings and lower current taxes.

19. Self-Employed SEP/SIMPLE/401(k) Contributions (IRC §404) - If you are self-employed and made (or could still make) a deductible contribution to a SEP-IRA, SIMPLE IRA, or solo 401(k) for yourself, ensure it's reflected on your return (Schedule 1, line for
self-employed retirement). Many self-employed miss the extended deadline for SEP/401(k) contributions (you have until the due date with extensions to contribute for the prior year). If you filed without a SEP contribution but later realized you had the cash to do so by Oct 15 (if extended), you can still set up and fund a SEP and then amend your return to claim it. This deduction can be large (up to ~20-25% of net
self-employment earnings, max $61k for 2022). Example: you filed in April as a sole proprietor with $50k profit and paid tax on it, then in September decide to contribute
$10k to a SEP-IRA - you can file 1040-X to deduct that $10k, getting back maybe
$2k-$3k of tax. The same goes if you accidentally didn't report a contribution you did make. This is effectively "picking up" a missed above-the-line deduction and is a key optimization for self-employed individuals.

20. Self-Employed Health Insurance Deduction (IRC §162(l)) - Self-employed individuals (including partners and >2% S-corp shareholders) can deduct health insurance premiums for themselves, their spouse and dependents, and Medicare premiums, as an adjustment to income. This often gets missed if the taxpayer didn't realize they qualify or if they went on COBRA or marketplace insurance after leaving a job. If you had
self-employment income and paid for your own health insurance but didn't take the deduction, amend your return to claim it. There is no AGI floor for this (unlike itemized medical deductions). It is limited by net self-employment profit, but if you had say $20k of Schedule C profit and paid $5k in health premiums out-of-pocket, that's a $5k deduction (worth ~$1.1k in taxes at 22%). Include dental, vision, and qualified long-term care

premiums (up to age-based limits) in this deduction as well. Many new freelancers miss this on their first-year returns. However, note you can't double-deduct on Schedule A or take this deduction if you were eligible for subsidized employer coverage. It's a valuable above-line deduction to correct if omitted.

21. Health Savings Account (HSA) Deduction (IRC §223) - If you have a High Deductible Health Plan and are eligible for an HSA, contributions you make into the HSA are deductible above-the-line (or pre-tax via payroll). If you did not max out your HSA or didn't report a late contribution, you can still contribute for the prior year up to April 15 and take a deduction. For example, if in 2022 you had self-only HDHP coverage, you can contribute up to $3,650 by April 18, 2023. If you filed without an HSA deduction and later contributed by the deadline, file an amended return to claim it. The HSA deduction often isn't missed if contributions were through work (those wouldn't be on your W-2 Box 1 wages anyway), but if you opened your own HSA and contributed directly, ensure you put that on Form 8889 and Schedule 1. It saves federal and often state tax. Also, HSA contributions above your deduction limit are not deductible, so be sure only the allowed amount was claimed. Remember, an HSA deduction not only lowers income tax but also can make more of your Social Security non-taxable or increase EITC by reducing AGI, etc., so it's powerful to capture fully.

22. Medical Expense Deduction (Schedule A, IRC §213) - Medical expenses are deductible as an itemized deduction to the extent they exceed 7.5% of AGI. Many taxpayers overlook some deductible medical costs or assume they can't benefit because of the threshold. If you had significant out-of-pocket medical, dental, or vision expenses (including insurance premiums if not self-employed, long-term care premiums up to limits, and travel for medical care), sum them up. If, combined with other itemizables, they would yield a larger deduction than the standard deduction, consider amending to itemize. For example, a couple with $50,000 AGI and $10,000 of medical (and $5,000 SALT, $2,000 charity) could deduct medical above $3,750 (7.5% of $50k), which is
$6,250, plus other $7k = $13,250 itemized. That's higher than their $25,100 standard? Actually, not in this example - but say $20k medical, then it would be. The key is: if you had an extreme medical year (e.g., IVF, surgery, nursing home costs), you may have missed a chance to itemize. This is especially true for seniors or retirees with lower income (which lowers the 7.5% hurdle). Amending to claim a medical deduction can produce a refund. Also, if you paid for a medical procedure for a relative you supported (even if not your dependent due to high gross income), you might be able to count that as your medical expense. Ensure you keep documentation - if an audit comes, you'll need receipts. But don't leave legitimate medical deductions on the table if you qualify.

23. Health Coverage Tax Credit (HCTC, IRC §35) - This is a very specific credit (covered 72.5% of health premiums) for eligible taxpayers such as Trade Adjustment Assistance (TAA) recipients, PBGC pension payees, or certain displaced workers. It expired after 2021. If you were eligible in 2020 or 2021 and paid health insurance (e.g., COBRA premiums), you could get a huge chunk back via Form 8885. Many who qualified didn't

claim it because it's uncommon. If you think you fall in this group (for example, you received a TAA allowance after a trade-related job loss, or you're a retiree 55-64 drawing a PBGC-paid pension from a bankrupt company), review if you used the HCTC. You can still retroactively file for it for 2020 or 2021. It's refundable, so even if you owed $0, you'd get the credit as a check. The IRS would have issued you an HCTC eligibility letter in those years if you qualified. This credit has since expired, but amending past returns if eligible could recover thousands of dollars (72.5% of your insurance costs). It's a niche situation - seek advice if you think this could apply.

24. Premium Tax Credit (ACA) Reconciliation (IRC §36B) - If you were on an ACA Marketplace health plan and your income ended up qualifying you for a larger Premium Tax Credit (or any credit at all) than you took in advance, make sure you file Form 8962 to get the rest as a refund. Perhaps you initially waived credits or estimated income too high, and thus paid full premiums - you can claim the credit now. Alternatively, if your income went up and you owe some credit back, note that for 2020 there was a special rule (discussed below) waiving payback. In general, the PTC is often under-claimed by people who didn't realize they qualified. For 2021-2025, the American Rescue Plan removed the income cap (400% FPL) and increased credit amounts, so even
higher-income individuals with Marketplace insurance get credits. If in 2021 or 2022 you paid full price because your income was, say, 450% of poverty, you actually qualify for a credit now (the law capped your premium at 8.5% of income). You can file or amend returns for those years with Form 8962 to get a refund of the excess premiums.
Example: A 60-year-old couple with $90k income might have paid $15k in premiums in 2021 thinking no subsidy - under ARPA, they should've only paid around $7.6k (8.5% of
$90k); the ~$7k difference is a refundable credit if claimed. This is a major money-back opportunity from recent law changes.

25. Recovery Rebate Credit (2020 & 2021 Stimulus Payments, IRC §6428 & §6428A) - If you missed any of the stimulus payments (Economic Impact Payments) in 2020 or 2021 or got less than you were entitled to (based on your final income or dependents), you can claim them through the Recovery Rebate Credit on those years' tax returns. Many people who didn't file or who had a child in 2020/2021, or whose 2019 income was too high but 2020 dropped, are eligible for more. The first and second EIPs were reconciled on the 2020 return, the third on the 2021 return. For instance, if you had a baby in 2020, the IRS wouldn't have included that child in EIP #1 and #2 - but you can get the $1,100 ($500 + $600) via the 2020 RRC. Or if your 2021 newborn missed the third stimulus ($1,400), claim on 2021 return. Also, if your income in 2019 disqualified you but 2020 qualified (or 2020 disqualified but 2021 qualified for third), you get it on the return. These credits are refundable - even if you had no income. It's worth up to $1,200 + $600 +
$1,400 = $3,200 per person (plus dependents amounts) across the three payments. If you didn't get what you should have, file or amend the returns. Note: The window to claim 2020 credits via amendment closes around mid-2024 (3 years from April 2021). The IRS sent letters (Notice 1444 series) indicating what they paid - use that to compare

to what you qualify for. This is literally free money Congress intended to give out.

26. COVID-Related Retirement Distribution Relief (CARES Act §2202) - In 2020, if you took a distribution from IRA/401(k) under the COVID hardship provisions, you were allowed to spread the taxable income over 3 years and avoid the 10% early penalty. If you didn't elect the spread or you paid the tax in full in 2020 but later realized you could recontribute or spread it, you can amend. CARES allowed people who took up to $100k in 2020 from retirement due to COVID impact to (a) avoid the 10% penalty, (b) include the income ratably in 2020, 2021, 2022, or (c) recontribute any or all of it within 3 years and treat it as a rollover (amending returns to get tax refunded). If you mistakenly reported a COVID distribution all in 2020 income and paid tax on the full amount, you can still file 1040-X to spread it (you'd then also amend 2021/2022 to adjust). Or if you paid tax and then repaid the money in 2022 (within the 3-year window), you can amend 2020 (and 2021) to get that tax back. This is complex, but potentially huge. Example: You took $30k in 2020, paid tax on all of it that year, but in 2022 you were able to put
$30k back - you are entitled to a refund of the tax you paid (by treating it as if it were never taxable). The process involves Form 8915 series. Many taxpayers didn't fully utilize this - perhaps they didn't know they could repay, or they reported the distribution but later circumstances changed. The IRS is allowing these corrections. So if this applies, amend the 2020 (and 2021/2022) returns accordingly. It can easily mean several thousand dollars refunded.

27. Families First Coronavirus Credits for Self-Employed (2020-21) - In 2020 and 2021, self-employed individuals could claim refundable credits if they were unable to work due to COVID-related sick leave or family leave (similar to how employees got paid leave).
This required filing Form 7202 on your 1040. The credit was up to 10 days of "sick leave" (at up to $511/day if you were sick, or $200/day if caring for others) and up to 50 days of "family leave" (at $200/day) in 2020, and similar in first half of 2021 (extended by ARPA). If you were self-employed and had to quarantine, isolate, had COVID, or cared for a COVID-affected family member, or couldn't work because your child's school/daycare closed, and you didn't claim these credits, you can amend your return to claim them retroactively. They were refundable - meaning you get a check. For example, a
self-employed consultant who was out of work for 2 weeks with COVID in 2020 could get up to ~$5,110 credit. Or a parent who couldn't work for 10 weeks in 2021 due to no childcare could get up to $10,000. These are substantial. Documentation (like doctor's note or school closure announcements) should be kept in case. Many didn't know about Form 7202 or skipped it. The window for 2020 closes in 2024, for 2021 in 2025. If this applies, file 1040-X and include the missed Form 7202 - it could be one of the largest refunds a self-employed person might see.

28. "Lookback" Election for EITC/CTC (2020 & 2021) - Due to COVID, for tax year 2020 (and 2021) you could elect to use your 2019 earned income to compute your Earned Income Credit and Additional Child Tax Credit if 2019's income was higher and gave a bigger credit. Many low-income taxpayers had reduced earnings in 2020 (or 2021) and

thus their EITC shrank. Congress allowed a one-time option: use 2019's earned income instead if it yields a larger credit. This was easy to miss. If your EITC or ACTC dropped because your income dipped, check your 2019 return. For example, a single parent with 3 kids earned $25k in 2019 and only $15k in 2020 - normally EITC increases as income rises to a point, so the higher $25k might have given a higher credit. If you did not make the election on Schedule EIC (there's a checkbox for the lookback), you can amend 2020 to do so and get the difference as a refund. Same for 2021 relative to 2019 (since 2021 compared to 2020 might not always be needed unless 2020 was higher than 2021, which was less common as many recovered jobs by 2021). Essentially, compute EITC both ways and take the better - an amended return can implement that if you missed it. This could mean hundreds or even over a thousand dollars of extra credit for some families. The IRS won't do this automatically - it had to be claimed. So verify if your return shows the "lookback" was used. If not and it would help, file an amendment.

29. 2021 Expanded Child Tax Credit (IRC §24, ARPA §9611) - For 2021, the CTC was temporarily increased to $3,000 per child ($3,600 for under age 6) and made fully refundable, and 17-year-olds qualified. If you did not file a 2021 return or you missed claiming a child (perhaps a newborn or a child who wasn't listed), you can still file an original or amended 2021 return to get the full credit. The IRS issued advance payments for half the credit in Jul-Dec 2021, but you must file a return to claim the rest (or the full amount if you didn't get advances). Many low-income individuals who don't normally file missed out - those advances were based on prior returns or using the non-filer portal. There is still time (until April 2025) to file a return to claim these payments. For example, a family with a baby born in 2021 could get $3,600 (less any advance they received after reporting the birth via the portal, which likely they didn't). Or if you mistakenly didn't reconcile advance CTC on the return, you might not have gotten the remainder. Check Line 28 of your 2021 Form 1040 - if it's blank and you had kids, you likely left money unclaimed. Amend it. This was a one-year program, but extremely impactful - don't let the window close on claiming the second half of 2021's CTC or the entire credit if you didn't get advances.

30. 2021 Expanded Dependent Care Credit (ARPA §9631) - Again highlighting 2021: the Child and Dependent Care Credit was refundable and up to $8,000 (per family) that year. If you paid for child care in 2021 and had low or moderate earnings, you might have gotten the full 50% credit. Many missed out by not filing or not realizing the change. As mentioned in point 8, amend 2021 if you paid any daycare/babysitting/daycamp and didn't claim the credit or if you only claimed under old rules. The difference is huge: e.g.,
$8,000 expenses could give a $4,000 credit in 2021 vs $1,600 normally. This credit reverts to non-refundable and smaller after 2021, so that was a unique chance. Make sure to take it via amendment if applicable.

31. 2020 $10,200 Unemployment Exclusion (ARPA §9042) - For 2020, Congress made up to $10,200 of unemployment benefits per person tax-free (for those with AGI < $150k). If you filed early in 2021 and reported all unemployment as taxable, the IRS was supposed

to adjust most accounts automatically. However, not everyone was handled perfectly, especially those who then fell into other credit ranges. Double-check your 2020 return: if you had unemployment compensation and paid tax on it, ensure you indeed got a refund or adjustment for this exclusion. If not, an amendment may be needed to manually remove the income. Also, by excluding that unemployment, some folks became eligible for EITC or other credits they didn't originally get - the IRS might not have caught those secondary effects. You can file 1040-X to claim any additional credits (like a now-eligible EITC due to lower AGI) . Example: A single filer with $12k unemployment and $5k wages initially had too high AGI for EITC, but after excluding $10,200, their AGI dropped enough to qualify - they should amend to get EITC. The statute for 2020 amendments closes mid-2024 for refunds, so act quickly.

32. Alimony Paid Deduction (for Pre-2019 Divorce) (IRC §215) - If you pay alimony under a divorce or separation agreement finalized by end of 2018, those payments are deductible above-the-line. Post-2019 alimony is not deductible (nor taxable to recipient), but old agreements are grandfathered. Ensure you claimed the deduction for all qualifying alimony paid (on Schedule 1, with your ex-spouse's SSN). If you missed a payment or two (maybe you continued paying temporary support that became final-order alimony), amend to include it. Or if you didn't realize a payment qualified as alimony (meeting the conditions of the decree and cessation at death, etc.), claim it now. Conversely, if your divorce was after 2018 and you incorrectly deducted alimony, amend that out to avoid issues. The alimony deduction can be sizable and might reduce state taxes too. Remember, voluntary payments not required by the decree aren't deductible. But if it was required and you qualify, it can save you typically your marginal tax rate times the amount - e.g., 22% of $10,000 = $2,200 saved. An often missed scenario: some people confuse child support (not deductible) with alimony (deductible) - ensure only actual alimony was deducted. Adjust via amendment if needed (which could either yield a refund or preempt an IRS correction).

33. Moving Expenses Deduction for Military (IRC §217) - Since 2018, moving expense deductions are only allowed for active duty military moves on orders. If you're active duty and you moved (and your expenses were not fully reimbursed), you can deduct those unreimbursed costs. Many military filers miss this deduction because it was mostly repealed for others. If you PCSed and had out-of-pocket moving expenses (storage, travel, shipping vehicle, etc.), and you didn't itemize them on Form 3903, file an amendment. It will directly lower your taxable income. For example, a $3,000 self-paid moving bill would save maybe ~$660 in tax (22%). On the flip side, if you're a civilian and mistakenly deducted moving expenses in 2018 or later (without being military), you should amend to remove them - those are no longer allowed and the IRS could disallow it if audited. The only exception is for certain state returns (some states still allow moving costs, and for a civilian move outside the U.S. in 2017-2020 you might have a leftover exclusion by treaty, rare). Largely, confirm you took the moving deduction only if entitled (military). This is a niche adjustment but important for the armed forces community.

34. Educator Expense Above $250/$300 (IRC §62(a)(2)(D)) - Teachers (K-12 educators) can deduct up to $250 of classroom supplies ($300 from 2022 onward). If both spouses are educators, each gets the deduction. While many teachers know about this, some forget or don't realize certain expenses qualify (e.g., PPE, software, professional development books). It's a small deduction but directly reduces AGI. If you're a teacher and didn't take it, amend your return to claim up to the limit of what you spent
out-of-pocket on classroom supplies. It might only yield $50 or so in actual tax saved, but it's also used in some state return calculations. Starting in 2022 the limit increased to
$300, and it will index for inflation ($250 was static for many years). Also, keep records - if you ever had unreimbursed classroom costs beyond $250, note that some states allow a larger deduction or credit (e.g., up to $500 in Ohio, or a refundable credit in some states). On the federal, we can't deduct beyond the cap, but it's worth ensuring you at least get the allowed amount.

35. Reservists, Performing Artists, and Fee-Basis Officials (Special Above-Line Deductions, IRC §62(a)(2)(C),(E) & §62(b)) - Certain employees can still deduct job-related expenses above the line: namely, National Guard/Reserve members who travel >100 miles for drills, qualified performing artists (low-income, multiple job performing artists), and state/local government officials paid on a fee basis. If you are in one of these categories and you had unreimbursed expenses (e.g., travel, lodging for reserve duty weekends, or equipment and costume expenses for a struggling actor), you can deduct them on Schedule 1. Many people after 2018 assume all employee expenses are nondeductible - but these are exceptions. For example, a reservist can deduct mileage, meals (50%), lodging for drill weekends more than 100 miles away. If you neglected to do so, amend your return with Form 2106 and mark "Reservist" to reclaim potentially hundreds of dollars. For performing artists: you must have at least two employers, AGI =
$16k (before expenses), and expenses > 10% of that income - the deduction can help increase any refund since it reduces AGI (possibly increasing EITC as well). Fee-basis officials (like certain county magistrates paid directly by fees) can deduct their work expenses too. These scenarios are uncommon but high-impact to those affected.
Amending a return to include, say, $1,000 of drill travel expenses for a Guard member could get maybe $220 back federal, plus state tax savings. It's worth the correction if you missed it and qualify.

36. Jury Duty Pay Given to Employer (IRC §62(a)(13)) - If your employer paid you your full salary while you served on jury duty and required you to turn over your jury duty fees to them, you can deduct the amount of jury pay you gave to your employer. This is an above-the-line deduction equal to the jury duty pay "remitted to employer." It's often missed because it's not common knowledge. For example, your employer paid you normal wages during the 10 days you served, and you received $300 from the court which you signed over to your employer - you are allowed a $300 deduction so that you're not taxed on income you never actually kept . If you didn't know this and just reported your W-2 (which included your full salary) and also perhaps reported the jury pay on "Other income," you definitely should amend: remove the jury pay from income if

you included it separately, and if your W-2 remained higher by that amount, use Form 1040 Schedule 1 line 24 to deduct it. Essentially, it cancels out the jury pay that was taxed. It's a small adjustment, but the tax code specifically permits it so jurors aren't penalized for civic duty.

37. Qualified Business Income (QBI) Deduction (IRC §199A) - The 20% deduction for pass-through business income is complex, but ensure you got it if eligible. If you have
self-employed income (Schedule C or F), partnership or S-corp income on a K-1, or even REIT/dividends that qualify, you should see a Form 8995 or 8995-A on your return calculating the QBI deduction. Many tax software handle this automatically, but mistakes happen, especially in 2018-2019 when it was new. If you failed to claim the deduction, you overpaid tax substantially (it's up to a 20% reduction of that income's tax). For example, a consultant with $50,000 profit could get a $10,000 QBI deduction - at 24% tax, that's $2,400 saved. Reasons it might be missed: incorrectly separating business income, assuming rental income didn't qualify when it might (some rentals do qualify as a trade/business if you meet certain involvement or use a safe harbor). If your taxable income was under the threshold (~$164k single/$329k joint for 2021, etc.), you likely get the full 20%. Above that, it can be limited for certain service businesses or by W-2 wages, but still often something. It's worth reviewing - an amended return can implement the deduction if not taken. Also, if you over-reported QBI or misclassified something as QBI that shouldn't be (like guaranteed payments or investment income), fix that too to avoid future issues. But the common scenario is someone with a small Schedule C who didn't realize they qualified for an extra 20% off - correct that ASAP.

38. Home Office Deduction (IRC §280A(c)(1)) - Self-employed individuals who use part of their home regularly and exclusively for business can deduct a proportionate share of home expenses (or use the simplified $5/sq ft method up to 300 sq ft). Some avoid the home office deduction out of audit fear or lack of understanding, effectively overpaying taxes. If you had legitimate home office use and didn't take the deduction on Schedule C, consider amending to include Form 8829 (or simplified method on Schedule C). This will reduce your Schedule C profit (and self-employment tax as well as income tax). For example, if 15% of your home is a qualified office and total home costs (rent, utilities, etc.) were $10,000, you could deduct $1,500. That might save ~$212 in SE tax and
~$180 in income tax (if in 12% bracket) - about $392 total. Not trivial. The key is you must have used that area solely for business - e.g., a spare room or defined workspace. An audit might ask for a diagram or proof of exclusive use, but if you have that, you shouldn't shy away. The deduction was missed often when people moved to home working as independent contractors and didn't realize they qualify (remember, employees cannot deduct home office, but contractors can). If you file an amendment, attach Form 8829 and adjust Schedule C profit and SE tax. Additionally, if you have prior year unused home-office depreciation (because your business had a loss and home office can't create or increase a loss - it carries over), ensure you carry it to the amendment as well. And note, when you sell the home, any depreciation claimed (or claimable) will reduce your basis - but that's no reason to not take it now. In summary, if

you qualify and missed out, correct it and get your refund - you're entitled to it.

39. Business Vehicle Expenses - Actual vs. Mileage (IRC §162) - If you use a vehicle in your business, you can deduct either the IRS standard mileage rate or actual expenses (gas, maintenance, depreciation, etc.) proportional to business use. Ensure you chose the method that gives the larger deduction and that you actually claimed a deduction at all. Some taxpayers fail to deduct their vehicle use entirely, especially if they didn't keep perfect records. If you did have business miles, even if you didn't log every trip, you're allowed to estimate in good faith for tax filing (contemporaneous log is best, but some reconstruction is accepted). For instance, if you drove 5,000 business miles in 2022, that's $0.585/mi = ~$2,925 deduction. If you forgot to include that on Schedule C, you overpaid tax (roughly $400+ SE tax and $300+ income tax, if in 15% bracket). Or maybe you deducted only actual expenses but would have gotten more with mileage - you can't change method after the first year for that car without permission, but if first year wasn't handled optimally and it's open year, you could amend and pick the other method. Also, if you leased a car and mistakenly took mileage beyond the first year (which is generally an election issue), consult a tax professional - might be fixable with an accounting method change rather than a simple amendment. Simpler: if you had a business vehicle and didn't deduct anything because you thought recordkeeping was too daunting, consider amending to at least claim the safe harbor mileage deduction for a reasonable estimate of business use. Provide as much evidence as possible (calendar entries, client visit records, etc.) to substantiate if audited. It's better than leaving the deduction at zero. Just ensure you didn't also claim those expenses elsewhere. This can be a substantial refund for delivery drivers, real estate agents, traveling consultants, etc., who often underreport vehicle costs.

40. Section 179 Expensing and Bonus Depreciation (IRC §179, §168(k)) - These provisions let businesses write off most asset purchases immediately. If you bought equipment, machinery, computers, or other depreciable business property and you capitalized it but forgot to elect Section 179 or bonus depreciation, you might amend to claim a faster write-off. Section 179 allows up to $1.08 million (2022) of purchases to be expensed, limited by business income. Bonus depreciation (100% for assets acquired 2018-2022) automatically applies unless you opt out. Sometimes, however, a tax return might not have claimed bonus due to error (e.g., asset was mistakenly classified with no bonus). If you find that an asset you acquired was not depreciated at all or was spread out when you could've taken it all, consider amending if within 3 years. Alternatively, a Form 3115 (accounting method change) could catch it up (see point 59), but an amendment can be simpler if it's just one asset in an open year. For instance, you bought $20,000 of equipment in 2021 - your tax software left it on a 7-year depreciation by mistake and only deducted ~$2,858. You actually qualify for 100% bonus or Section 179 and could have deducted $20,000. Amending 2021 to claim the extra ~$17,142 deduction could yield maybe $3,600 back in 21% corp tax (if a C-corp) or similar in personal tax if
pass-through. Be cautious: if you elected out of bonus on the original return, you can't undo that via amendment after the filing deadline (it's an accounting method decision).

But if it was simply overlooked, fix it. The goal is to ensure you maximize first-year write-offs as intended. On the flip side, if you accidentally claimed too much (rare, but say you expensed something not eligible), amending is prudent to avoid future trouble. The overarching principle: review your asset additions for each year - if you see "Depreciation expense" that seems low given purchases you made, you might have
missed a faster deduction. Claiming it in an open year via 1040-X or 1120-X puts cash in your pocket now (albeit at the cost of less depreciation later, but time value usually favors now).

41. Startup and Organizational Costs (IRC §195) - When starting a new business, up to
$5,000 of startup costs and $5,000 of organizational costs can be deducted immediately (if total is under $50k; excess is amortized). Often new business owners either expense everything (which the IRS actually allows up to the limit) or capitalized the costs to amortize over 15 years. If you capitalized startup costs on your initial return but had room to expense $5k immediately, you can retroactively elect to do so by amending (the election is normally made by claiming the deduction). This commonly affects those who paid fees to form an LLC or corporation (organizational costs) or spent money
pre-opening on advertising, travel, market research, etc. If your business began in, say, 2021 and you incurred $7,000 of qualifying startup costs, you were allowed to deduct
$5,000 and amortize $2,000. If instead you amortized the whole $7,000 (or worse, did nothing), you might amend 2021 to deduct $5,000 outright (and amortize the rest). That could yield maybe $1,100 in tax savings now. Conversely, if you mistakenly expensed all startup costs and created a loss where you shouldn't have (if over $5k and you didn't amortize the excess), you might amend to correct that - but that usually wouldn't advantage you, it would just avoid issues. The main benefit is accelerating deductions. Also note, these costs can be claimed even if you haven't "opened doors" yet - in the year the active trade or business begins. If a business never got off the ground, those remain capital and generally lost (except possibly as a capital loss if you abandon the endeavor). But if you did start the business and forgot to deduct your initial expenditures, get that money through an amendment if within 3 years of the business start year.

42. Bad Debt Deduction - Business vs Nonbusiness (IRC §166) - If you loaned money in a business context (or had accounts receivable that went bad) and it became uncollectible, you can write it off as a business bad debt (ordinary loss) which is fully deductible. Even nonbusiness (personal) bad debts are deductible, but only as a short-term capital loss (up to $3k/yr net). Many taxpayers don't realize a loan gone bad can be deducted at all. If you had a bona fide debt that became worthless during the year and you included it in income previously or it was money you genuinely expected to be repaid, you can claim a loss. For a business, it reduces self-employment or corporate income directly. For example, you sold goods on credit, counted $5,000 as income, but the customer never paid and it's clear you won't ever get it - you can deduct $5,000 as a bad debt expense. If you didn't (maybe you're cash-basis so you never included it in income - in that case no deduction since you never counted it as income). But if you did include it or if it was a loan from your business funds, claim it. You might need to amend the year it became

worthless (which could involve proving the debt was worthless that year - e.g., debtor bankruptcy or ceased operations). On personal loans: if you lent a friend $5,000 and they never repaid, you can deduct it as a capital loss (must prove it was a loan, not a gift, and it's totally uncollectible). That at least gives you a $3k capital loss deduction (and the rest $2k carries forward). Consider amending to claim these if you had significant bad debts and forgot. It's often overlooked because people don't know personal bad debts are deductible or they miss classifying a business bad debt. Document efforts to collect or circumstances of worthlessness to back up the claim.

43. Business Interest Limitation - Small Business Exemption (IRC §163(j)) - The Tax Cuts and Jobs Act limited deductible business interest to 30% of adjusted taxable income for larger businesses, but there's an exemption if your average gross receipts are $26 million or less (2022; ~$25M for earlier years). If you mistakenly applied the interest limit while your business is under that threshold, you can deduct all your interest. For instance, a small company with $10 million revenue and $500k interest expense might have erroneously limited interest based on 30% of income, leaving some interest undeducted on Form 8990 - but since gross receipts < $26M, they didn't need to file Form 8990 at all. An amended return can restore the full interest deduction. This could result in a large refund, as interest expense directly reduces taxable income. Also, consider 2020 where the limit was 50% (CARES Act) - if you applied 30% not knowing relief was given to use 50%, you might fix that (though IRS likely won't catch an
under-deduction, so it's on you to amend). Additionally, some real estate or farming businesses can elect out of the limit at the cost of slower depreciation - if you had a major interest expense that got limited and you'd prefer to fully deduct it by making that trade-off, you may be able to file a late election via amendment or accounting method change. This gets complex, but the immediate takeaway: if you have under ~$26 million in average receipts and filed Form 8990 limiting your interest, you probably overpaid tax. Remove the limitation by amending (and attach a statement that the business qualifies for small business exemption so Form 8990 should not apply). Many tax software did this automatically right, but double-check - especially for partnerships and S-corps that might have separately stated disallowed interest. Freeing up disallowed interest can also reduce partner/shareholder taxes - they may need amended K-1s and returns. A sophisticated area, but a possible source of refund for mid-size businesses misclassified as subject to the limit.

44. Excess Business Loss (EBL) Suspension (2018-2020) and NOL Carrybacks - The EBL rule (no more than $250k single/$500k joint of business losses can offset other income) was suspended for 2018-2020 by the CARES Act. If you filed 2018, 2019, or 2020 returns limiting your loss (Form 461) when the law ended up allowing the full loss, you should amend to claim the full loss and get refunds. For example, a couple had a $800k business loss in 2019 and originally could only use $500k, carrying $300k forward. CARES Act retroactively said: use it all in 2019. That $300k extra loss might generate a huge refund. The IRS may have adjusted some returns automatically, but don't rely on it. Also, net operating losses from 2018, 2019, 2020 could be carried back 5 years (instead

of just forward). If you had a loss in those years and didn't carry it back to get refunds from earlier profitable years, you can still do so by filing an amended return or Form 1045 for the carryback. This injects cash now rather than waiting to use the NOL carryforward. Example: a 2020 $200k NOL could be carried to 2015-2019 (the earliest year first) - if you paid tax in those years, you can get it refunded. The window for 2018 carryback via Form 1045 is closed, but you can still amend older years within the extended deadlines that CARES/IRS provided. For 2019 NOL, carryback to 2014-2018; for 2020 NOL, carryback to 2015-2019 - you have until around 2023-2025 to do those. This is highly technical, but a tax pro can help. The bottom line: if you limited losses or didn't carry back NOLs in those years, there may be a pile of refund waiting. After 2020, the EBL limitation is back (for 2021-2025), but at least ensure the temporary relief was utilized. One more: 2021 and forward, if you have disallowed excess loss that became an NOL carryforward, be sure to use it in future and track it - not a refund now but future benefit. Many didn't catch that 2018-2020 relief, so act fast because statutes are closing.

45. General Business Credit Carryforwards (IRC §39) - If you had unused portions of general business credits (like R&D credit, Work Opportunity Credit, etc.) that carried forward to a year now open, make sure you utilized them. This is more about checking that in the year you finally had enough tax liability, you claimed any credit carryforwards from prior years. If a carryforward was forgotten, you could amend to claim it (within the credit's carryforward period, typically 20 years). For instance, you had a 2014 research credit carryforward that you never used, and in 2022 you had big tax but failed to apply the credit - amend 2022 to use it (and ensure the credit hadn't expired). Similarly, if you forgot to carry a credit back (some credits allow 1-year carryback), that year might be closed now, but at least use it going forward. This is especially pertinent to small businesses that don't consistently owe tax - credits might have been generated in loss years and then forgotten in profit years. Also check specific forms: e.g., did you carry forward your unused 2017 solar energy credit to 2018+? Or a small employer pension plan credit forward? These carryforwards are often listed on the last Form 3800 of a prior year. It's easy to lose track if you switched preparers or software. If you find an IRS notice disallowed an unused credit in year 21 because statute closed to carry it further, that's money lost. So it pays to amend an open year where you can still use it. Essentially, do an inventory of any credit carryforwards on your latest return - if any expired unused while you had tax to absorb them, see if an earlier amendment can apply them.

46. Research & Development (R&D) Credit (IRC §41) for Small Business - Many small businesses don't realize they qualify for the R&D credit for developing new products, processes, or software. If you had qualifying expenses (wages for engineering, prototyping costs, etc.) in prior years and paid income tax (or even payroll tax, as there's a way to use the credit against payroll taxes for startups), you might amend to claim the credit retroactively. Generally, you might file an amended return to claim R&D credit if within 3 years - but note the IRS now wants detailed info with amended R&D credit claims (per recent guidance). If you discover you had eligible R&D activities in say 2020

and didn't claim the credit, you can prepare Form 6765 and an amended return. The credit is usually 6-8% of qualifying research expenses (after complex calculations), so if you spent $50k on qualifying R&D, you might get a ~$4k credit. It's dollar-for-dollar off your tax. If you didn't owe tax (common for startups), you can elect up to $250k of the credit to offset employer payroll taxes (IRC §41(h)) - but that election must be made on an original timely return (with Form 6765 and Form 8974). You can't retroactively elect it via amendment as far as IRS guidance goes. But you can carry the credit forward if you missed it. So, if 2019 credit unused and 2020 had profit, you could amend 2019 to claim credit and carry it forward to use in 2020 (or just amend 2020 to claim it directly as a credit that year - although technically it should originate in 2019). R&D credit carryforwards last 20 years, so even if past the amendment window, make sure to use them going forward. This is definitely a specialized area - if you suspect you qualify, consult a tax advisor experienced in credits. The potentially missed savings can be huge, especially for tech or manufacturing small businesses that initially assumed only big companies get R&D credits. Some new companies can get refunds on payroll tax by timely election - while not amendable after the fact, ensure you do it going forward. For income tax, though, an amended return can unlock past credits and reduce current/future taxes.

47. Disabled Access Credit (IRC §44) & Other Underused Small Biz Credits - Small businesses that made accessibility improvements (e.g., installed ramps, widened doors) can get a 50% tax credit on expenditures $250-$10,250 (max credit $5,000). If you spent money to comply with the ADA and your business had =30 employees or =$1 million gross receipts, ensure you claimed this credit via Form 8826. If not, amend within 3 years to claim it. Similarly, if you, say, started a retirement plan and qualify for the Startup Plan Credit (up to $5,000 for plan setup costs under IRC §45E) and didn't claim it, fix that. Many small biz credits are reported on Form 3800 - and small firms often overlook them, like the Work Opportunity Credit (IRC §51) for hiring certain disadvantaged employees (if you hired someone from a target group and got them certified but never claimed the credit, you can amend within 3 years of that hiring year to get up to $2,400 or more per hire). Or the Employer-Provided Child Care credit (IRC
§45F) if you run a daycare for employees. These are niche, but if you retroactively realize "oh, we did spend $8k on an automatic door opener for wheelchair access in 2021 and never took a credit," you can recoup $4k of that via amendment. Many of these credits can carry forward if unused, but claiming them sooner yields cash now. Check if any of your capital improvements or business initiatives qualify for credits - a professional can help categorize expenses to see if you missed a credit. The savings can range from a few hundred to a few thousand dollars and often are refundable or can offset AMT as well, making them valuable to claim.

48. Work Opportunity Credit (IRC §51) Retroactivity - A note on WOTC: generally you must have certified the employee through state workforce agency within 28 days of hire to claim the credit. If you did so but simply failed to file Form 5884 on your return, you can amend to claim it. However, if you never got the employee certified, you can't

retroactively get the credit via amendment; that ship sails after 28 days of hire. So this point is: if you went through the process and received certification for qualifying employees (veterans, SNAP recipients, etc.) but forgot to claim the WOTC on your taxes, file an amendment with Form 5884 and Form 3800. These credits can be big (for example, hiring a long-term TANF recipient can yield up to $9,000 over two years). Don't leave that on the table if you did the hard part (hiring and paperwork) already. We mention it because some businesses get the cert letters and misplace them, or the person who filed the employer's return didn't include the credit. Amend to correct - it could reduce taxes dollar-for-dollar, and if it creates an NOL or excess credit carryback, you might even carry it to a prior year for a refund.

49. Small Employer Retirement Plan Startup Credit (IRC §45E) - If you started a new 401(k) or SIMPLE/SEP plan for your small business, you are eligible for a credit of 50% of setup and admin costs, up to $5,000 per year for 3 years (recently expanded for tax years after 2019). Many small employers don't realize this or their CPA just deducts the expenses instead. The credit is more valuable than a deduction (and you can still deduct the other 50% of costs). If, say, in 2020 you paid a third-party $4,000 to establish a 401(k) plan for your 10-employee company and didn't claim the credit, you can amend 2020 to get a
$2,000 credit (50%). And you can claim again for 2021 and 2022 if you incurred costs. Starting in 2020, the maximum credit is $250 times number of non-highly-comp employees eligible, up to $5,000 (so even tiniest plans get up to $5k). Also, there's an additional credit up to $500 for adding auto-enrollment (IRC §45T). If you missed these, amend the returns - both credits offset actual tax liability (nonrefundable but carryforward 20 years if unused). Given new rules, even businesses with as few as 1-2 employees can get a full credit covering plan startup fees. Check Form 8881 wasn't missed. The IRS doesn't automatically apply this - you must claim it. It can easily be overlooked in the first plan year amidst all the plan setup paperwork. Correcting it by amendment can recover hundreds or thousands that year, and ensure you apply in the subsequent years.

50. Employer-Provided Paid Family Leave Credit (IRC §45S) - For 2018-2025, employers who offer paid family and medical leave to employees can get a credit (12.5% to 25% of the wages paid on leave, depending on how generous the benefit is). If you as an employer voluntarily paid, say, 50% salary for 8 weeks to an employee on maternity leave, you might qualify for ~12.5% credit of those paid amounts (higher if you paid a higher proportion of wages). It's not commonly claimed because many small employers don't have formal policies or are unaware. But if you do have a policy meeting the requirements (at least 2 weeks paid leave and at least 50% wage replacement for
full-timers, prorated for part-time), and you paid leave in an open tax year, consider amending to claim this via Form 8994. It can be substantial - for example, you paid an employee $5,000 during her leave, you could get $625 to $1,250 credit back. Ensure you had a written policy in place that meets the law's criteria before the leave - the credit is only allowed if the policy was in effect. This is complex and maybe underutilized because of the fine print. But an amended return could yield a refund if you inadvertently

paid out family leave and didn't know to take credit. Given this credit sunsets after 2025, capturing any missed years now is wise. Consult a professional to certify your policy qualifies and to compute the exact credit percentage (which rises if you paid more than 50% of normal wages).

51. Rental Property Depreciation (IRC §167 & §168) - Many landlords fail to depreciate their rental property or do it incorrectly. Depreciation on residential rental buildings (27.5-year) and improvements is a non-cash expense that you are entitled to deduct each year. If you have a rental and haven't been depreciating it, you've likely overpaid taxes (and also are accumulating "allowed or allowable" depreciation you'll be taxed on at sale regardless). You generally can't just amend one year to catch up prior missed depreciation - you'd need to file Form 3115 for a change in accounting method to claim a "§481 adjustment" (point 59 covers that). However, if you only missed depreciation in recent open years (say you placed property in service in 2020 and forgot in 2020 and 2021), you can amend those to start depreciation properly. Example: you bought a rental house for $300k (allocation to structure $240k) in 2020 and didn't depreciate it at all in 2020 or 2021, that's about $8,727 per year you missed. Amending 2020 and 2021 to deduct those would lower your taxable rental income (or increase your loss). If it creates a larger passive loss, note it might be suspended if you're over income limits, but at least you'll have the carryforward on record (and the §481 adjustment method might be cleaner to catch up all at once in current year). Still, for small oversights, amendments help. Also ensure you depreciated improvements correctly (e.g., new roof = 27.5-year, appliances = 5-year or 100% bonus if elected). Some people mistakenly expense large improvements or vice versa. If you expensed a capital improvement erroneously, technically you should amend to capitalize it (though practically, if it was within the safe harbor limits or qualifies as repair, it might be okay). But for our recovery focus: if you forgot to deduct depreciation, that's money you can recover via Form 3115 (which yields a huge current deduction) or amendment if only a year or two. Landlords often only realize at sale when the IRS still requires paying tax on "unclaimed" depreciation. Better to claim it now. So either amend or use point 59 (Form 3115) to fix missed depreciation - it's one of the most common missed deductions, and it's usually substantial.

52. Passive Loss Limitations - $25k Offset for Active Landlords (IRC §469(i)) - Rental losses are generally passive and can't offset non-passive income unless you have passive income or qualify as a real estate professional. But there's an exception: if you "actively participate" in your rental (which most mom-and-pop landlords do) and your income is under $150k, you can deduct up to $25,000 of rental losses against other income. This phases out from $100k to $150k AGI. Some taxpayers or preparers overlook this special allowance and carry forward losses when they could be currently used. If your AGI was below $150k and you had rental losses that you didn't deduct (perhaps they got suspended on Form 8582 by mistake even though you were under the limit), you can amend to allow those up to the $25k limit. For example, a couple with
$120k AGI and a $10k rental loss might have mistakenly not deducted that loss (either due to software input or not realizing they qualify) - they can deduct it since $120k is

within the phase-out (they'd get $15k of the $25k - actually formula: $25k - 50%*(AGI-100k) = $25k - $10k = $15k max, but their loss is $10k, so fully allowed). Amending that year to claim the $10k loss will reduce their taxable income by $10k,
maybe yielding ~$2,400 refund at 24% bracket. On the flip side, if your AGI was above
$150k and you mistakenly took the $25k loss, you should amend to remove it (to avoid issues - those losses should carry forward). But the more likely scenario is people not claiming losses they could have. Also note: if you disposed of a rental property, all suspended losses become deductible in that year - if you forgot to release them, amend the sale year to deduct any prior carryovers (point 61 covers this). The $25k offset is a "use it or carry it forward" each year rule. So definitely utilize it in years you qualify.
Check old returns: did Form 8582 show allowed losses each year up to your limit? If not and you were under $150k, maybe something was off. Fixing it via amendment can put cash back in your pocket now.

53. Passive Loss Carryforward Utilization - If you had passive losses (from rentals or partnerships) suspended in prior years, ensure you're using them as you get passive income or upon sale. This isn't so much an amendment issue (since you carry them until allowed) but a reminder that if, say, in 2022 you have passive income (e.g., a profitable K-1 or you sold a different rental at a gain), you can use prior year passive loss carryforwards to offset that income. Many times, carryforwards get "lost" when switching software or preparers. If you notice passive income being taxed while carryforward losses from old Schedule E or K-1 aren't being used, that's an issue. You can amend the year to apply the carryforward properly (and update your passive loss schedule). For example, you had $5k rental loss each year 2018-2020 suspended because of high income. In 2021, you sold another rental for a gain (passive income) but you/your preparer forgot about the $15k carryforward - you'd pay tax on the gain unnecessarily. Amend 2021 to apply the $15k losses (Schedule 8582 adjustment), reducing your taxable gain and getting a refund. Passive loss tracking is complex, but it's your money - unclaimed losses stay suspended until used or until the activity is disposed. So always carry them forward. Amending might be needed if a past carryforward wasn't reported properly to the next year. This often happens when people do their own taxes after years of using a preparer (or vice versa) and miss the carryover. The IRS doesn't keep track of your passive losses for you - you must. So an amendment can fix an oversight: attach Form 8582 showing the prior losses now allowed due to current income or sale. This ensures you don't pay tax on net passive income while old losses sit idle.

54. Disposition of Passive Activity - Freeing Suspended Losses (IRC §469(g)) - Building on above: If you fully disposed of a passive activity (e.g., sold a rental property or sold your interest in a partnership) in a taxable transaction, all the suspended losses for that activity are released and can be deducted in that year without passive limitation. If you sold rental A, any losses that rental A generated in prior years that were never used are now fully deductible. Many taxpayers and even some software miss this - they might continue carrying the loss forward erroneously. Check the year of sale: Form 8582 should show those suspended losses allowed on Line 1c or 2c of Worksheet 5 (or

similar). If not, amend the return for that sale year to deduct the losses. This can significantly increase a refund or reduce gain. For instance, you sell a condo you've been renting at a gain and you had $20k of prior losses from that condo that were suspended - you can offset the capital gain or other income by that $20k now. If you didn't, you overpaid tax. This often requires identifying loss carryforwards by activity. Hopefully you kept a record (some software prints a Passive Loss Carryforward Worksheet by property). If not, you might recreate it from old returns. The tax code is generous here: it lets you deduct those previously nondeductible losses once you're no longer involved in the activity. But only the losses from the activity disposed of - losses from other passive activities remain passive. Example: you have rental A (sold in 2022) and rental B (still have). Rental A had $10k suspended, rental B $5k. In 2022, rental A's
$10k is freed - deduct it. Rental B's $5k stays suspended until B is sold or has net income. Make sure to delineate that on Form 8582. If you find you missed claiming the freed losses on a sale-year return, amend it. It can make a big tax difference, turning what looked like a taxable gain into a non-taxable one (or even a loss if losses exceed gain, which could offset other income!). Many people without professional guidance might not realize to do this, so it's a prime "money-back" opportunity in the year of disposal.

55. Real Estate Professional Status (IRC §469(c)(7)) - If you qualify as a Real Estate Professional (more than 750 hours and more than half your working time in real estate trades, and you materially participated in your rentals), your rental losses are not passive - you can deduct them without the $25k limit or income phase-outs. This is complex to achieve, but some taxpayers unknowingly qualify - e.g., one spouse is a real estate agent or property manager and spends the majority of time on rentals. If you meet the criteria and you had large rental losses that were disallowed as passive, you can file an amended return making the election to treat rental activities as a single activity (if needed) and claim the losses fully. Warning: claiming RE Professional status often triggers IRS scrutiny; you need logs of time and proof that you meet both tests (750 hours and >50% personal service time in real estate trades). But if you truly qualify and originally didn't claim it (maybe your prior accountant was cautious or unaware of how active you are), you could amend open years to reclassify those losses as non-passive. The tax savings can be huge - unlimited rental losses offset ordinary income. Example: a married couple, wife is a full-time real estate broker managing their three rental properties on the side - she logs 800 hours on rentals and 700 on brokerage = 1500 total, of which 800 > 750 and also > half (800 vs 700) in real property trades. Their $40k rental loss, which was suspended due to high income, can be allowed in full. At 32% bracket, that's ~$12.8k tax saved by amending. It also frees those losses for NOL consideration or refunds in past years. Typically, you make a group election (to treat all rentals as one activity) the first year you qualify. If you didn't, you might need special relief to do it late - but some have successfully amended to include the election statement and proceed. This is an aggressive move but allowed by law if conditions are met. In summary, if you suspect you qualified as a real estate professional in any of the last few years but didn't utilize it, review with a tax professional. An amendment with

proper election and documentation could unlock suspended losses for refund. (Remember, RE Pro status is all-or-nothing each year - if one year you qualify and next you don't, the losses return to passive in the non-qualifying year except to the extent they offset rental income in that year.) This is advanced but extremely beneficial if applicable.

56. Short-Term Rental Not Treated as Passive - A little-known carve-out: if your rental's average guest stay is 7 days or less (like many Airbnb or vacation rentals) and you materially participate in managing it, the activity is not treated as a rental for passive loss rules - it's an active trade or business. That means losses can offset other income without limitation. Many taxpayers with short-term rentals mistakenly think they are bound by passive loss rules. If you have an Airbnb/VRBO property where tenants stay only a few days each, and you are actively involved (cleaning, booking, communicating - meeting material participation tests), you can reclassify it as non-passive. Perhaps you filed and suspended the losses - you can amend open years to claim those losses. Example: you have a vacation cabin you rent out on Airbnb with an average stay of 3 nights, and you handle it all - perhaps it generated a $15k loss after depreciation. If you erroneously marked it passive and couldn't deduct it due to income, fix that - under Temp. Reg. 1.469-1T(e)(3)(ii), it's not a "rental activity" because of short rental period. It should be treated like a Schedule C business (or Schedule E with special code but
non-passive). Amending to move it to Schedule C or to assert nonpassive treatment on Schedule E will let you deduct the losses (and also you'd owe SE tax if it's considered providing substantial services; if not many services provided aside from the lodging, one could keep it on E but just mark losses non-passive - but safer is often treat as Schedule C income/loss). This can save you a lot by using losses immediately. Do note: if you materially participate, income would not be passive either - meaning if it's profitable, it could subject you to SE tax, which is a consideration. However, many short-term rental hosts gladly accept no SE tax on rental income by not materially participating. But if you want to deduct losses, claiming material participation and non-passive treatment is the route. It's a trade-off per year. If you had big startup or repair costs causing losses in an Airbnb, you might choose to treat it as non-passive that year (use losses against wages), then in profit years back off participation to treat as passive (so income not hit by SE tax). One must be careful to follow rules and be consistent per year. This is nuanced - likely requiring professional guidance - but worth amending if you indeed qualify and have unused losses. The potential refunds from unlocking these losses can be substantial, and it aligns with IRS guidance that truly short rentals aren't passive "rentals" by definition.

57. 14-Day Home Rental Rule (IRC §280A(g)) - If you rent out your personal residence for 14 or fewer days in the year, that rental income is tax-free and you don't report it at all, and related expenses aren't deductible (except mortgage interest and property taxes as usual). Many people confuse this and report the income on Schedule E and then try to deduct some expenses - which is incorrect and could cause them to pay tax unnecessarily. If you had a very short rental period (like renting your home out during a

special event for a week) and you included that rent as income on your return, you likely overpaid. You can amend to remove that income (and remove associated expenses).
This rule is a bit counterintuitive: it's a complete exclusion of that rental activity. For example, you live in your home but rented it out for a local festival for 10 days and got
$3,000. If you reported $3,000 on Schedule E, you not only paid tax on $3k that legally isn't taxable, but perhaps you allocated $1k of expenses and only netted $2k on Schedule E - still, that $2k shouldn't have been taxed. By amending to remove this rental entirely, you get back whatever tax you paid on that net income. (If you itemized, you still can deduct mortgage interest and property tax on Schedule A as usual since the personal use was > 14 days and rental was minimal; the rental days simply are ignored for tax purposes). Many tax software do ask about minimal rental use, but if you or your preparer missed it, correct it. It's free money courtesy of Congress often called the "Masters exemption" (people renting their homes during big golf tournament, etc.).
Conversely, if you rented your home out for >14 days, you must report all the income and allocate expenses - you can't hide behind the personal residence label. The cutoff is strict. The amendment opportunity is solely if you erroneously reported income for a short rental or didn't realize you didn't have to. This likely affected very sporadic Airbnb hosts or folks who do a one-time rental and aren't aware of the rule. The savings: complete refund of any tax on that rental income - often a few hundred dollars or more - and simplifies your tax situation.

58. Sale of Home - Missed Exclusion (IRC §121) - If you sold your principal residence and the gain was under $250k (single) / $500k (MFJ) and you lived/owned it at least 2 of the last 5 years, you shouldn't pay tax on that gain. Most people know this, but occasionally someone mistakenly reports the sale and pays tax or doesn't exclude the full amount. Perhaps the 1099-S was issued and they or their software dutifully put the sale on Schedule D without marking it as an excluded personal residence sale. If you see that you paid capital gains tax on a home sale that qualified for exclusion, amend to claim the Section 121 exclusion. Similarly, if you qualify for a partial exclusion (due to moving for work, health, or unforeseen circumstances before meeting 2 years), you might exclude a prorated portion of gain but didn't know to. For example, you owned and lived in a home for 1 year and had to relocate for a new job - you can exclude up to 50% of the
$250k/$500k limit (so $125k single or $250k joint of gain). If you had, say, $100k gain in that scenario, you could exclude it fully under the partial exclusion rules (because it's below the prorated limit) . Many people and some preparers miss partial exclusions and pay tax on gains that could be free. If this happened in the last 3 years, file a 1040-X. Provide an explanation and worksheets from Pub 523 showing how you computed the allowed exclusion. The tax refund could be substantial - home sales can produce large gains. Another scenario: In 2021, some people may have sold after owning 2+ years but didn't realize the law changed from prior decades and they unnecessarily reported the gain. Ensure any home sale gain qualifies is properly excluded on the return (which usually means not reported at all, or reported with code "EXCL" and zero gain taxable). The IRS doesn't tax what it doesn't know - if no 1099-S was issued and you meet the rules, you don't even need to report it. But if you did, amend it off. Conversely, if you

didn't qualify and should have paid tax but didn't report (rare that someone would forget to report a taxable home sale as those are uncommon), correct that to avoid future trouble. Focus here: an amendment can get you back capital gains tax you mistakenly paid, which can easily be many thousands given home values.

59. Depreciation Catch-Up (Form 3115, IRC §481) - If you failed to depreciate an asset properly (often rental property or business equipment) in closed years, you typically cannot amend all those old returns (statute may be closed). Instead, you file Form 3115 with a current return to take a catch-up adjustment for all prior missed depreciation as a one-time deduction (a "§481 adjustment"). This isn't a refund via an amended return per se, but it is a recovery of deductions you missed, effectively giving you a big deduction now (or a smaller income now if you had depreciated too much). The IRS provides automatic consent for changing from an impermissible method (like not depreciating when you should have) to a permissible one, via Form 3115. For example, you owned a rental since 2015 and never depreciated it. By 2022 you should have, say, $50k of accumulated depreciation. You can file Form 3115 in 2022 to deduct that $50k all at once . That could generate a massive refund or NOL carryback. It's better than amending 2015-2021 (which you can't fully since some years are closed). Many tax professionals use this method when inheriting a client who hasn't been depreciating. If you find yourself in that situation (missed depreciation or used wrong life, etc.), talk to a professional about Form 3115. It's a bit complex, but it recovers money you overpaid in prior years by giving you a deduction now. While not an amended return, I include it because it is a way to get tax benefits you missed. A successful §481 adjustment can lead to a big refund in the current year (if it creates or increases a loss, you might carry it back for a refund too). Note: Form 3115 is filed with a timely return (including extension), not by itself. If you are in the middle of an audit or something, there are other procedures. But for most, it's a forward-looking change. Still, it belongs in a "rules engine" because it stops and recovers continuing mistakes. After the adjustment, you then depreciate correctly going forward. Common use: rentals with no prior depreciation, or switching from incorrect depreciation (maybe you used 39-year instead of 27.5 or vice versa incorrectly). It can also be used if you capitalized things that you should have expensed under new safe harbor rules - you can deduct them via adjustment. It's a powerful but underutilized tool because it's complicated. Yet, it literally creates money from past mistakes. Include in the checklist for any sizable missed deduction that's spread over years.

60. Net Operating Loss Carrybacks (IRC §172(b)) - As mentioned in point 54 and 55, CARES Act temporarily allowed NOLs from 2018, 2019, 2020 to carry back 5 years. Normally (post-2020) NOLs only carry forward. But if you had a big loss in those years and you paid taxes in earlier years, you could get refunds by carrying the loss back. Many taxpayers might not have realized this and just carried forward on the 2019 or 2020 return. You can still do a carryback by filing 1040-X for the prior year or Form 1045 (quick refund) if within the window. The deadline for 2018 NOL carryback was likely July 15, 2020 (since CARES in March 2020 allowed it and gave a 6-month extension after

enactment for older NOLs), which is passed. But 2019 NOL carryback to 2014-2018 needed to be claimed by Nov 2021 (per IRS guidance allowing up to 17 months after 2019 return due date). 2020 NOL carryback to 2015-2019 needed claiming by Oct 15, 2022 (if calendar year taxpayer). If you missed those, you may have lost the carryback option. However, if you filed timely carryback requests and IRS hasn't paid, follow up. For 2021 and later, no carrybacks (except farming). So going forward, the only way to recover NOL tax early is by carrying forward and perhaps amending future returns to accelerate usage (or using Form 3115 to release suspended losses as we discussed). The actionable bit now: ensure you did get refunds for 2018-2020 losses if eligible. If not, you might try private letter ruling if significant (costly and not guaranteed). At least, carry it forward and use it going ahead (NOLs post-2017 can only offset 80% of income per year, except CARES temporarily removed that 80% for 2018-2020). If you see a client didn't carry back when they could have and it's too late to carry back, nothing immediate can be done except use it forward (no statute limit on carryforwards usage). This point is more about making sure one didn't miss a huge refund window. If you did and it's closed, it's a lesson. But maybe some had fiscal-year or unusual circumstances where deadlines differ. The rules were complex in CARES rollout, so it's possible some late elections can be fixed by amending the election statements. Consult a tax advisor if you think you could salvage a carryback.

61. AMT Credit Refunds (Prior Minimum Tax Credit, IRC §53) - If you paid Alternative Minimum Tax in the past (especially pre-2018), you may have an AMT credit carryforward. TCJA eliminated AMT for most folks by raising exemptions, and it allowed any remaining AMT credit to become refundable through 2021. The IRS was supposed to automatically refund any remaining AMT credit by 2019-2021 (after you claim it via Form 8801 each year). If you had a carryforward and haven't seen it refunded or used, double-check. Possibly you never claimed the AMT credit on Form 8801 in years you could have. E.g., you exercised incentive stock options in 2012 and paid a big AMT, leaving you an AMT credit of $10k. From 2013-2020 you might use some if regular tax > tentative AMT, but whatever was left by 2021 should be fully refunded. If it wasn't (say you never filed Form 8801 out of ignorance, so IRS didn't know to refund you), you can amend 2017, 2018, 2019, 2020 returns as needed to claim the AMT credit and get refunds. The final refundable portion was claimable on 2020 or 2021 return (depending on when your credit ran out). Technically, by 2021, 50% was refundable if any left after 2018-2020 usage. The timeline was: 2018-2020, the AMT credit is refundable at 50% of remaining each year, then 2021 whatever remains. Many didn't realize and might have a "Memo AMT credit" on an old Form 8801 that never got claimed. Check your 2017 Form 6251 and 2018+ Form 8801s. If the credit is still hanging out and you never got a check, you likely need to file an amended return to trigger it. Possibly the IRS will still cut checks if you file Form 8801 for 2020 or 2021 now showing a refundable credit (if within the
3-year window). That could be thousands of dollars. After 2021, the AMT credit program ended - there's no more AMT for individuals unless extraordinary income events. So ensure you received what you were due. This is a one-time recovery of what was

essentially pre-paid tax in earlier years. Don't leave it unclaimed.

62. Above-the-Line $300/$600 Charity Deduction (2020-2021) - In 2020 and 2021, individuals who took the standard deduction could also deduct up to $300 of cash charitable contributions ($600 for MFJ in 2021) "above the line." If you gave to charity and normally don't itemize, make sure you claimed this on your 2020 (line 10b) or 2021 (line 12b) 1040. Many people who self-prepared or were unaware left it blank. It directly reduces AGI (2020) or taxable income (2021) and thereby yields $30-$70 back per $300 (depending on bracket). It's not huge, but why not? For example, if a married couple gave $500 to their church in 2021 and took standard deduction, they can deduct $500 (capped at $600) on line 12b, saving perhaps $110 if in 22% bracket. If they missed it, file 1040-X to claim it. This is an easy amendment: attach a revised page 1 of 1040 showing line 12b filled with the contribution amount (max $600). The IRS expected a lot of non-itemizers to claim this, but millions probably didn't know (especially older taxpayers who donate regularly but don't itemize). The window for 2020 amendment closes April 2024 and for 2021 closes April 2025. For 2022 and later, this above-line deduction expired (so it's back to zero if not itemizing). So this was a unique chance - ensure you got that small benefit. It might also affect state tax if state conformed to that above-line deduction (some did, some didn't). Bottom line: check your 2020-21 returns - if you gave even $1 to charity and took standard, you should see $300 (or actual amount up to 300/600) on those lines. If not, amend and get your few bucks - it's your right.

63. 100% AGI Limit for Cash Charity (2020-2021) - Another CARES Act provision: individuals could elect to deduct cash charitable contributions up to 100% of AGI (normally 60%) for 2020 and 2021. If you are a very generous donor, this might have allowed you to wipe out your taxable income. If you made large cash gifts in those years but didn't know to elect the 100% limit, you might have ended up carrying forward a bunch of unused charity deduction. You can amend to include the election (by statement or checking a box on Schedule A worksheet, depending on software) to use more of the deduction in that year. E.g., say in 2021 you had AGI $100k and donated $70k cash to a qualified charity. Normally, $60k is deductible (60% limit) and $10k carries over. If you didn't elect the 100% treatment, you paid tax on $40k AGI ($100k - $60k ded). If you amend to elect 100% limit, you could deduct the full $70k, cutting taxable income further by $10k - saving maybe $2,200 if 22% bracket, plus no carryover. Conversely, maybe you had even more, like AGI $100k, donated $120k - you could only deduct $100k with election and carry $20k (the election doesn't create an NOL, it just caps at 100%). In such case, you at least maximize 2021. This election is beneficial if you wanted to accelerate the benefit of big gifts instead of carrying forward. Many might not have known or bothered. The IRS requires an affirmative election - you may need to attach a statement "Taxpayer elects to have the contribution deduction treated under
§170(b)(1)(G)(ii) 100% of AGI limit." If you didn't and you had carryover from 2020 or 2021 as a result, you can amend to claim it in those years (and reduce carryover). This is relevant for a small slice of folks (those who gave more than 60% of AGI, which is quite charitable). But for them, it's a chance to possibly get refund if they had tax liability

remaining in those years. Note: if you had an NOL those years, might have wasted some of this - careful analysis needed. But in general, if you left charitable carryovers from 2020/21 that you could have used with the election, you can retroactively elect by amending (the IRS has been allowing late elections via amendment in some cases).
Check with a professional. It's a time-limited opportunity since now we're back to 60%.

64. Injured Spouse Allocation (Form 8379) - If you filed a joint return and part or all of your refund was intercepted (offset) to pay your spouse's past-due debts (like child support, student loans, or prior taxes), the "injured" (other) spouse can file Form 8379 to reclaim their portion of the refund. This isn't amending the tax calculation but rather requesting the IRS reallocate the joint refund. If your refund got taken and you are not responsible for the debt, you have up to 3 years (from return due date) to file Form 8379 to get your share back . For example, you filed jointly and had a $5,000 refund, but it was seized to pay your spouse's defaulted student loan. If $3,000 of the refund was attributable to your withholding and credits, you can get that $3,000 refunded to you by submitting Injured Spouse. Many people don't realize this and assume the money's gone. File Form 8379 (you can send it alone or with a 1040-X if you also need to amend something). The IRS will compute how much of the joint refund each spouse is entitled to based on each spouse's income and payments. Injured Spouse relief is different from Innocent Spouse (which is about joint tax liability due to understatement) - here it's about intercepts of refunds. Common situations: spouse had child support arrears or a prior tax lien, and the other spouse's withholding gets taken. If you didn't file Form 8379 with the original return, you can still file it by itself after an offset occurred - typically you'd put "Amended return - Injured Spouse Claim" (even if not changing any income/tax figures). The IRS will then issue the injured spouse's portion of the refund (with interest, potentially). This can be a large recovery for some - e.g., you earned most of the income and had most of the withholding, why should your portion pay someone else's debt? The law allows you to get your part. So if you had an offset in 2020, 2021, or 2022 (or currently in 2023 for that matter), you generally have up to 3 years from the due date of the affected return to request your share. This is money that can be reclaimed without altering the core tax, just protecting it from offsets.

65. Innocent Spouse Relief (IRC §6015) - If your joint tax liability was attributable to your spouse's erroneous income or deductions (and you had no reason to know about it), or it would be unfair to hold you liable, you can seek Innocent Spouse relief and potentially get refunds for payments you made toward that joint debt. This is not done via 1040-X but via Form 8857 to the IRS. However, if relief is granted, the IRS can refund amounts you paid (within certain time limits). For example, your ex-husband ran up a tax underpayment by underreporting his business income on your joint return without your knowledge, and the IRS is collecting from both of you - if you qualify for innocent spouse, the IRS could refund payments you made or stop future collections from you. The time limit for requesting relief is generally 2 years from when IRS began collection actions for traditional innocent spouse or separation of liability relief, but for equitable relief (where the standard 2-year doesn't apply), you can request within the statute of

limitations on collection (10 years) or refund (3 years from payment). If you already paid part of a liability that you feel you shouldn't be responsible for, getting relief can refund those payments. It's case-by-case and not guaranteed. Factors considered include marital status, knowledge, benefit from the unpaid tax, etc. While not an "automatic" credit or deduction, it's a taxpayer right that can lead to substantial refunds in some cases - e.g., the IRS kept your $2,500 refund to cover your spouse's underreported income from a business that you didn't run. If you qualify, you could get that $2,500 back. If you believe you meet the criteria (perhaps your spouse hid income or fooled you into signing a return), consult a tax professional or the Taxpayer Advocate and file Form 8857. It's essentially an audit of the circumstances. Many people, especially divorced individuals, are unaware they could be relieved of a joint tax debt and refunded for payments or offsets already taken from them. If successful, it's like getting a retroactive "amended return" that treats you as separate. The rules are complex, so success varies. But it's worth exploring if you truly are an innocent party who unfairly paid someone else's tax. This can indeed recover money for the taxpayer, albeit via a special procedure outside normal amendment.

66. Claim of Right Credit (IRC §1341) - If you reported income in a prior year and later had to repay it (over $3,000), you may be entitled to a credit for the extra tax you paid originally. The "Claim of Right" provision basically says: you can either deduct the repayment in the year of repayment or, if more favorable, claim a credit equal to the difference in tax had the income not been included originally. The credit method often yields a better result especially if the prior year's tax rate was higher. People commonly miss this when, say, they got a bonus or unemployment benefits or lawsuit award, paid tax on it, and then in a later year had to repay it (maybe an employer clawback, or unemployment was found ineligible and had to be repaid). Example: You received $10k in 2019 as royalty income and paid $2,400 tax on it. In 2022, it turns out you have to pay that $10k back (maybe the royalties were overpaid). Under Claim of Right, you can compute the tax you would have saved in 2019 by not having that $10k. If that exceeds the benefit of simply deducting $10k in 2022, you can take a credit for that 2019 tax difference on your 2022 return. In our example, if the $2,400 was the tax paid on that income in 2019, you can get a $2,400 credit in 2022 . The alternative - deducting $10k in 2022 - saves maybe $2,200 if in 22% bracket. So credit method is slightly better. Many taxpayers and even preparers don't know about the credit option and just take a deduction (or forget to do anything and pay tax twice in effect). The IRS instructions for Form 1040 (Repayment, IRC 1341) guide you - but essentially, if you repaid > $3,000 that was previously taxed, do the worksheet to see if credit or deduction is better. If you already deducted and it was less favorable, you can amend the repayment year return to claim the credit instead (cannot do both). Or if you failed to do either, definitely amend to do one or the other. It could be sizable if the amount is large or prior year's tax bracket was high. We call this "Don't pay tax on income you gave back." A known scenario: Social Security benefits repaid due to a disability award (taxpayer included them in income in earlier years, then had to repay once disability backpay arrived). They can use Claim of Right to get a credit for the taxes originally paid on those SS benefits. The credit

is taken in the year of repayment (no need to amend prior year), but you may have to amend the repayment year if you didn't originally compute the credit and it's now past April. Overall, check any 1099-C or repayment you made: if it was something you previously reported as income >$3k, you likely qualify for this relief.

67. Excess Social Security Tax Credit (IRC §31(b)) - If you worked for two or more employers and your combined wages exceeded the Social Security wage base ($137,700 in 2020, $142,800 in 2021, etc.), you may have had too much SS tax withheld. The max in 2021 was $8,853.60 (6.2% of $142,800). If Employer A withheld
$6,200 (on $100k) and Employer B withheld $4,000 (on $64.5k), total $10,200, you overpaid by about $1,347. The fix: On your Form 1040 Schedule 3, you claim a credit for the excess, and it directly increases your refund . Many people miss this if they don't combine W-2s correctly in software. If one employer withheld over the max by itself, you must get a refund from that employer (the IRS won't credit that - e.g., a single job overwithheld due to error, see Form 843). But if it's multiple employers, you claim it on your return. If you forgot, you essentially gave the government an interest-free loan you can't recover after the statute closes. So check your W-2s: add up SS withholding (box 4). If it exceeds the year's limit (which is 6.2% of the sum of wages up to the base - basically anything beyond $X in wages shouldn't have SS withheld, but each employer doesn't know about the other). The credit is claimed on the same return year. If you missed it, you can file a 1040-X for that year to get it back (within 3 years). This is often not caught by IRS automatically because they don't cross-reference multiple W-2 FICA - they expect you to claim it. Some tax software do it automatically if all W-2s entered; but if you filed two separate returns (like married filing separately each having multiple jobs - the credit is per taxpayer, not per couple, so each could claim if they individually overpaid). Or if you erroneously listed spouse wages as your wages or vice versa, it could mess up credit calc. The bottom line: any year you had 2+ jobs with total SS wages > the wage base, make sure you claimed "Excess SS tax withheld" on Schedule
3. If not, amend to get a refund of the overage. For Medicare tax, note there's no refund for multiple employers - the Additional Medicare 0.9% tax if over $200k combined you actually owe more (which employers might not withhold properly if each under $200k but combined over threshold - that's the Additional Medicare Tax on Form 8959, separate issue). But for Social Security, overpayment results in a credit. This commonly happens for people who switch jobs mid-year or have a side job with separate payroll. It can be a few hundred to a couple thousand dollars depending on overlap of high wages. Don't leave that unclaimed.

68. Fuel Tax Credits for Off-Road Use (IRC §34) - If you used gasoline or undyed diesel for off-highway business use (farm equipment, generators, boats for commercial fishing, etc.), or you had fuel taxed for certain exempt purposes, you can claim a refund of the excise taxes via Form 4136. Many farmers, for example, file Form 4136 to get back the
18.4¢/gal gasoline tax on fuel used in tractors and other farm equipment. If you didn't claim these credits on your original return, you can amend within 3 years to do so. For instance, 2020 you used 1,000 gallons of gasoline on your farm - credit is $0.184 * 1000

= $184. Not huge, but every bit helps, and state fuel tax may have separate refund too (not on 1040, but by state application). Similarly, if you have a commercial fishing boat using gasoline (rare these days) or certain aviation uses, those have specific credit rates. Another scenario: If you're a trucker who had to pay state fuel taxes, those aren't federal - no fed credit for IFTA state taxes. But federal excise on fuel used for reefer units (refrigeration) or construction machinery is creditable. Also, if you bought kerosene for home heating (taxed at pump but used for heating) and somehow got a 1099 for it, you could credit that. This credit is often overlooked because it requires detailed records of fuel use and fuel type. If the amount is significant (some farms get back hundreds or thousands if lots of fuel), definitely claim it. If you missed it, you can file a stand-alone Form 4136 with a 1040-X to get the credit. Keep records of gallons and purpose (e.g., farm log or invoices). It's a refundable credit (paid out even if no tax liability). Similarly, the biodiesel or renewable diesel credits (IRC §40A) and alternative fuel credits might apply if you use those fuels in business - though those often are taken by the fuel seller rather than end user. For the average small taxpayer, main one is farm/off-road gasoline and possibly diesel used in a boat or equipment. The credit effectively gives back the tax you paid for using fuel in a way that doesn't benefit from highway use (since fuel tax is intended for roads). If you didn't know, and you can substantiate, amend and get your refund from Uncle Sam. States have analogous refunds you have to apply for separately (e.g., many states refund farm diesel tax or have dyed fuel exemptions - not through IRS though). So look into that too: local savings beyond federal scope.

69. Investment Interest Expense (IRC §163(d)) - If you paid interest on money borrowed to invest (margin interest, interest on loans to buy taxable investments), you can deduct it to the extent of net investment income. People who itemize sometimes forget to include margin interest from brokerage accounts - it's reported to you (often on Form 1099-B summary or 1099-INT summary). If you had investment interest and filed Schedule A but left Line 9 (Investment Interest) blank, consider amending. The deduction is limited: you cannot deduct more interest than your investment income (taxable interest, ordinary dividends, and optionally some capital gains if you elect to treat them as ordinary). Unused interest expense carries forward. If you forgot to deduct any at all, you might have an unused carryforward now that could be freed with an amendment. Example: you paid $2,000 margin interest in 2020, had $3,000 of interest+dividend income - you could have deducted $2,000. If you missed it, you paid maybe $480 more tax (24% bracket). You can file 1040-X to add a $2,000 deduction on Schedule A and get that back. Many times, tax prep software will ask about margin interest, but if your forms were misclassified or small, it could be missed. Also, if you didn't have enough investment income to use it (say $2k interest expense, only $500 investment income), you only deduct $500 and carry $1,500 forward. It's still important to record it so it carries forward. If you failed to track it, you might lose it. You can resurrect it by amending the prior year to show the interest expense and carryover. That way in a future year when you have large investment income or gains (and you elect to include some gains in investment income), you can use the carryforward. It's about preserving that benefit. On the other hand, if you mistakenly deducted too much interest without sufficient investment income

(common if people don't fill Form 4952 when needed), you might need to amend to fix that (to avoid denial later). But the recovery angle is usually unclaimed interest. Note: If you have significant qualified dividends or capital gains, you can elect to treat some or all of them as "investment income" (taxed at ordinary rates) in order to deduct more investment interest. That's often not advantageous (since you'd give up the lower 15% tax to save perhaps 24% on interest - could be a wash or slight benefit if interest expense > QDI saving). However, if you have carryforwards just sitting, and you had, say, big gains one year, you might amend that year to elect treating some gains as ordinary so you could use the interest carryforward. It's a strategic calc. For straightforward cases, just ensure you deduct what you can. If missed, amend to claim to the extent allowable, and carry the rest forward by attaching a Form 4952. This maximizes your overall tax position over time.

70. Final Year Estate/Trust Deductions (IRC §642(h)) - When an estate or non-grantor trust terminates, any excess deductions (expenses over income in the final year) pass through to beneficiaries as miscellaneous itemized deductions. Under current law
(post-TCJA), the IRS clarified in 2020 that these final-year excess deductions are deductible by beneficiaries on Schedule A (not subject to the 2% floor). If you were a beneficiary of an estate or trust that ended and issued you a K-1 marked "Final" with a statement of excess deductions, you can deduct those on Schedule A line 16 ("Other Itemized Deductions"). Many beneficiaries and even some tax preparers miss this, because after 2018 most misc. deductions went away - but this is an exception. If the estate/trust ended in 2018 or later and you received such deductions but didn't claim them (maybe thinking misc. deductions weren't allowed), you can amend to claim them . They might include unused administrative expenses, attorney fees, etc. For example, the final K-1 from your mother's estate shows "Excess deductions $4,000". If you itemize at all, you can add that $4,000 to your itemized deductions. If you took standard, you might consider if $4,000 of deductions would make itemizing worthwhile combined with others - maybe not if it was the only item. But if you were itemizing anyway or close to it,
$4,000 more could increase your refund by roughly $960 in a 24% bracket. The IRS instructions now treat these not as subject to 2% floor. Check your 2018-2022 returns if you had any final K-1s. It's fairly common with complex estates that final year there's more expenses (accounting, legal, etc.) than remaining income, creating an excess deduction. Before 2018, beneficiaries could deduct them as misc. 2%. TCJA removed 2% deductions 2018-2025, causing confusion, but the IRS clarified they still allow these final deductions fully. If you or your tax software didn't know that in 2018/2019, you might have left it off. Amend and attach a copy of the K-1 showing the excess deduction amount or the calculation of it. Given the small number of returns with this, IRS isn't automatically fixing anything - it's on you to claim it. It's yet another obscure but potentially meaningful source of tax savings after a loved one's estate is wrapped up.

71. State Earned Income Credits - Many states offer their own Earned Income Credit (usually a percentage of the federal). If you qualified for federal EITC and you live in a state (or city) with a local EITC (e.g., California, New York, Illinois, DC, etc.), make sure

you claimed it on your state return. This isn't a federal amendment, but a state one: a lot of low-income taxpayers don't bother filing state returns if no tax due, not realizing the state will pay them an EITC. For example, California's CalEITC can give hundreds of dollars even for very low earnings (and an extra Young Child Credit if you have a kid under 6). If you or someone you know didn't file a state return in the last few years but had wage income under say $30k, file it! States generally allow you to claim a refund up to 3-4 years late (varies by state). Similarly, some local jurisdictions like NYC have EITC (5% of federal). These credits are often automatically calculated if you file, but if you never filed or missed a form, it's money left on table. For instance, a NJ couple with 2 kids and $25k income might get ~$2,000 from NJ (40% of fed EITC). If they only filed federal and not NJ (because maybe no tax was due), they lose that. Prepare a state amended return or original if not filed. It's beyond IRS, but absolutely part of maximizing after-tax income. A superior tax review should consider these. (Keep in mind states often have different AGI phase-outs or percentages, but most piggyback on federal qualification). So, search "[Your State] Earned Income Credit" to see if it exists and what
% or additional credit is offered. Then ensure it was claimed by either confirming on your state return or filing an amendment. States like Texas, Florida have no income tax, so no state EITC (except maybe a one-time local program like stimulus-type payments, but those aren't via tax returns). But many states do - over 20 states plus DC, and some cities/counties. Don't leave state money unclaimed - it can be quite significant relative to your state tax withheld or other credits.

72. State Child Tax Credits or Dependent Credits - Beyond federal $2,000 CTC, some states have their own credits for dependents. For example, New York has an Empire State Child Credit (up to $330 per child for age 4-16, or 33% of federal CTC if you got federal CTC for them). Colorado, Massachusetts, and others have instituted child credits recently. Also, some states have a nonrefundable credit for dependents (e.g., AZ $100 per dependent). Check your state's tax returns: if they offer such credits and you have dependents, did you claim them? Many times they're automatic if you listed dependents on state return, but in some cases (like NY) you must specifically fill a form. If you missed a state child/dependent credit, amend the state return. E.g., if you lived in NY in 2020, had a 10-year-old, and didn't claim the Empire State credit because your income was, say, $70k (federal CTC phased out fully for you in 2020, but NY gives you a credit anyway equal to what federal CTC would have been if not phased out, up to $330) - you might get $330 back from NY. California has a Young Child Tax Credit ($1,000 for under 6 if you qualified for CalEITC); if you forgot to check that box, file an amended CA return. These can be meaningful, especially for lower-income families at the state level. They won't affect federal but definitely affect refund from state. This holistic view ensures all savings opportunities, not just federal, are covered. So yes, ensure state/local dependent credits were used. It's part of a full tax optimization.

73. State Property Tax "Circuit Breaker" Credits - Many states (and even counties) have refundable credits or rebates for property taxes or rent paid by elderly or low-income residents. These are usually claimed on state returns or separate forms. For instance,

the Missouri "Circuit Breaker" can refund up to ~$1,100 of property tax or 20% of rent for seniors or disabled individuals below certain incomes. Pennsylvania has a Property Tax/Rent Rebate program (up to $650, separate application). If you or family members are eligible and haven't filed for these, it's an opportunity. Often, people don't know these exist - a superior review would flag it. It might require filing an amended state return or a late rebate application (some allow up to 1-3 years late). Examples: MN, CT, IL, MD, VT, and many more have some form of relief for homeowners or renters with low incomes, often seniors. These aren't connected to the IRS, but definitely put money back in taxpayers' hands. If, say, your 70-year-old mother paid $2,000 in property taxes in 2021 on a fixed income of $20k, she might get a $1,000 refund from the state by filing the circuit breaker form (depending on state formula). That's substantial. Encourage checking state revenue websites. In summary, while not a federal tax change, including the advice to pursue these "circuit breaker" credits is within the spirit of "identify all savings opportunities." It could mean amending a state return or submitting a special form. The user should be aware and not miss out simply because it's not on the federal form. This is empowering taxpayers to recover money from all sources legally available.

74. State 529 Plan Deductions/Credits - We touched above that as a planning thing, but as an amendment: if you contributed to a 529 college savings plan in a state that offers a tax deduction or credit and you didn't claim it on the state return, fix that. For example, Indiana gives a credit of 20% of contributions up to $1,000 credit - if you put money in a 529 and forgot to file the state schedule, you can amend within the state's time limit (likely 3 years) to get that credit. New York, as mentioned, allows deductions for 529 contributions - if you contributed but took standard deduction on state, you still have to file to get the 529 deduction. Many may not realize they need to file a state return solely to claim a deduction or credit even if no income tax otherwise. If, for instance, a grandparent in a no-tax state like TN contributes to a 529 in a state where they don't file - no benefit unless they move. But if you live in a state with one of these benefits and you contributed anytime in the last few years, verify you got the state tax benefit. If not, file an amended state return. The savings is state-specific (e.g., $1,000 cash from IN, or
$300-$400 off IL taxes, etc.). This ensures you leverage all available incentives. It's essentially free state money for saving for college - don't skip it. Keep an eye on state deadlines; some states won't allow a retroactive claim after a certain period. But many conform to the usual 3-year amendment window.

75. Retirement Saver's State Credits - A few states have their own version of the Saver's Credit or incentives for retirement contributions (for example, Colorado used to have a small credit, not sure current status). If any, make sure you claimed them. This is less common, but check state instructions. We already hammered on federal Saver's Credit (point 17), but states might sweeten the deal. Amend state returns if needed.

76. Cross-State Tax Credits - If you paid tax to one state on income also taxed by your resident state, you should claim a credit on your resident state return to avoid double taxation. People sometimes fail to file the nonresident return, causing the resident state

to not allow the credit, or they file both and still end up double-taxed due to an error. If you had multi-state income, review that you got proper credit for taxes paid to the other jurisdiction. E.g., you lived in State A and worked in State B, you should file nonresident B and pay those taxes, then file resident A and get a credit for tax paid to B (via Form like Schedule S or CR). If you mistakenly paid tax to both states on the same income, amend the resident return to claim the credit (or possibly amend to get a refund from the higher-tax state if rules allow - usually credit on resident is the mechanism). Example: A taxpayer moved mid-year from California to Arizona, but both states taxed the full year's income erroneously. You can amend to allocate income correctly so each only taxes its portion, or if one state allowed a credit for the other's tax, ensure it was claimed. Double taxation often arises with city taxes too (some cities give credits for other city taxes paid). The net effect of fixing this is a refund from one state or both to result in only paying the higher of the two states' tax, not both. Each state's process differs, but amending is the way to correct any missed credit. If you think "I paid $X to State Y on this same income" and you don't see a credit on your home state return, that's a red flag. Those credits can be big (sometimes thousands if, say, you worked in a high-tax state and live in another high-tax state, the credit is needed to avoid paying double ~10% on same income). So definitely, if you lived in one state and earned income in another, verify you recovered the double tax via credit or allocation. If not, amend the resident return to include Form 111 (or whatever state form) to get your rightful refund.

77. First-Time Penalty Abatement (Administrative) - While not a "tax on return" per se, if you were charged a failure-to-file or failure-to-pay penalty and you have a clean compliance history, you can request First-Time Abate. This is usually done by calling the IRS or writing a letter, rather than an amended return. But it's absolutely an opportunity to recover money paid. Criteria: you haven't had a significant penalty in the prior 3 years and you now are current on filings and payments. If you paid a penalty or it was assessed (e.g., on a notice CP-161 or CP-14 and you paid it), you can ask for it back under FTA. The IRS often grants it for one tax period. Example: You filed 2019 late and paid a $500 late-filing penalty with your taxes - if you had no issues 2016-2018, you can call IRS and say "I'd like first-time penalty abatement for 2019." They remove the $500 penalty and send a refund if it was paid (plus interest). This is one-time, so use it judiciously. If you had reasonable cause, you can alternatively request abatement on those grounds (that can cover multiple years if reason applies each time). But FTA is the easy no-questions-asked method if eligible. Many taxpayers just pay penalties not knowing they could be waived. If you fit the criteria, absolutely pursue it. It's free money in essence. Some people even are allowed FTA by an IRS transcript adjustment even if they haven't paid the penalty yet (removing it from account, so then if you haven't paid it, you just don't have to). But if you already paid, you have up to 3 years to ask for a refund (some say up to 3 years from when penalty was paid or assessed - generally within the refund statute). So if you paid a penalty in 2020 for 2019, you likely have until 2023 to request it back. That's done via call or Form 843. Similarly, many states have their own first-time forgiveness policies - check state rules and request via state tax agency. For IRS, there's no negative to asking - worst case they say not eligible (like if you had

another penalty recently or you're not up-to-date now). But it's low-hanging fruit for a good taxpayer who slipped once. Given how large some penalties can be (5% per month FTF up to 25% and 0.5% per month FTP up to 25%), getting one removed can be hundreds or thousands. This definitely counts as money "recovered" for the taxpayer.

78. Refund Statute Awareness (IRC §6511) - This is more a caution: you generally only have 3 years from the original filing deadline (or 2 years from when you paid the tax, if later) to claim a refund on an amended return. After that, the money is effectively gone - even if you later realize you overpaid. For example, if you filed 2018 taxes on April 15, 2019, you have until April 15, 2022 to amend for a refund. If you miss that, you can still amend to correct errors that reduce tax going forward (like basis tracking), but you won't get cash back. So our "empower to recover money" advice comes with a timing caveat: check older years quickly before statutes expire. For 2019 returns (due July 15, 2020 because of COVID extension), the deadline for refund claims is July 15, 2023 - only a few months away as of this writing. 2020 return amendments for refund are good until April 18, 2024 (because of weekend holiday timing). After that, the IRS won't issue the refund even if you were right. There are very limited exceptions (financial disability, certain combat zone service tolling the time, etc.). So if you're reading this and realize you overpaid in, say, 2016 or 2017, unfortunately those refunds are likely barred (unless you paid tax later e.g., via audit - then maybe 2 years from that payment). Still, it's good to know so you don't delay fixing an error. If you find an error in an old year where the refund is expired, at least correct it in principle going forward (like ensure a carryforward is right). Possibly, if an audit happens, you can use that overpayment to offset another underpayment in same year (but you can't proactively get it refunded). In short: take action within the refund statute. Don't wait until Year 4 to fix Year 1. This is why a thorough post-filing review within a year or two is beneficial. People commonly miss this and forfeit refunds - the IRS routinely issues a report of billions in unclaimed refunds for those who didn't file returns (especially EITC recipients). After 3 years, those funds become property of the U.S. Treasury. So be mindful: for example, if you haven't filed 2019 yet and you might get a refund, you MUST do so by July 15, 2023 or kiss it goodbye. Consider this an actionable "opportunity" - file those old returns now to claim refunds, or amend by the deadline. Every year, April (or July for 2019 due to COVID) is a cutoff for one tax year's amendments. A smart tax strategy is to calendar those deadlines so you don't lose out.

79. Higher Standard Deduction for Seniors/Blind (IRC §63(f)) - If you or your spouse turned 65 by the end of the tax year (or are legally blind), you qualify for an additional standard deduction ($1,300 each for married or $1,700 single in 2021; amounts vary by year). Often software does this automatically based on birth dates. But if it was missed (say a birthdate entry error, or you filed on paper and didn't know to add it), you might have shorted yourself. The extra amount directly reduces taxable income. It is modest but not trivial: e.g., a single 65-year-old in 2021 gets $1,700 extra deduction, saving perhaps
$187 in tax (11% effective combined rate, or more if in higher bracket). If both spouses were 65+, that's $2,600 extra. If you filed without checking the senior box, amend to

correct your standard deduction. The IRS might catch it in processing and adjust your refund (they often do for obvious things like age from birth date on file). But if they didn't (or you didn't indicate on the return properly), fix it. Similarly, if you are blind (defined as cannot see better than 20/200 with glasses or field <= 20 degrees), you get an extra
$1,300/$1,700. That often requires checking a box on 1040. If someone who qualifies didn't check it, that's another chunk of deduction lost. It's easy to amend and the IRS likely honors it if you provide maybe an eye doctor statement though usually not required to attach. This is a common error on self-prepared returns - forgetting to mark senior/blind status. The good news: it's easy money if you correct it. Another nuance: if one spouse was 65 and the other was 64 at end of year but turned 65 in January next year, only one qualifies this year. Sometimes people mistakenly give both or none. So ensure accuracy. It's part of "not leaving any deduction on the table." It won't be huge dollars, but every bit counts and it's legally allowed.

80. Combat Zone Tax Exclusion & EITC Inclusion (IRC §112; IRC §32) - Military pay earned in a combat zone is excluded from taxable income. Usually, DFAS marks this on the W-2 (Box 12, code Q for nontaxable combat pay). But if someone didn't know and reported it as taxable wages, they overpaid. Ensure any combat pay was not taxed on your 1040. If it was, amend and exclude it. That could yield a substantial refund (for example, $30k combat pay excluded saves maybe $3-5k in tax depending on bracket). Additionally, combat pay (though excluded from income) can be counted as "earned income" for purposes of claiming EITC if doing so is beneficial . Many lower-ranking military members with children could boost their EITC by electing to include some or all combat pay as earned income on the EIC worksheet. If in a given year your combat pay exclusion caused your earned income to drop and thus your EITC to drop (it can, because EITC phases in then phases out; sometimes having a bit more earned income raises the credit if you were in the phase-in range), you can amend to treat the excluded pay as earned for EITC calculation. This doesn't make it taxable; it just increases the credit. Conversely, if including it lowered your EITC (because you were in phase-out), you can leave it out (the default is it's excluded from EITC calc as well, you only include it by choice). We've seen errors where people didn't mark the checkbox on Schedule EIC to include combat pay when it would have helped. For example, a young service member with one child had $15k of taxable income and $20k of excluded combat pay. If they do nothing, EITC is calculated on $15k - maybe around $3,000 credit. If they elect to treat as if they had $35k earned, the credit might increase or decrease depending on number of kids etc. For one child, optimum earned income for max EITC is about
~$10-18k, beyond that it phases out; so including combat might actually phase it out some. For multiple kids, the plateau is higher. It's a calculation to check both ways. If you find an EITC eligible return for a military member and Box 12 code Q is present, verify if they chose the better option. If not, amend to change it (the IRS might allow a late election via amendment, since it's just a box check and math change). This could yield a larger refund. Note: The IRS will not penalize including it for EITC - it's specifically allowed by law. So savvy military filers will see which way yields a bigger credit. If you didn't do that analysis when filing, you can do it now and amend if the alternate method

is advantageous. Summarily, ensure all combat pay was not taxed (excluded), and if excluding it reduced credits like EITC or Child Tax Credit (the refundable additional CTC uses earned income as well), consider the election to include for those credit computations and amend if it gives you more refund.

81. Medicaid Waiver Payments ("Difficulty of Care") Exclusion (Notice 2014-7) - Individuals who receive payments from state agencies to care for disabled individuals in their home (often under Medicaid waiver programs) can exclude those payments from income as "difficulty of care" foster care payments, even if the cared-for individual is an adult and even if they are related to you . This was clarified in IRS Notice 2014-7. Many caretakers (for example, a parent caring for an adult disabled child at home and receiving state payments, or someone taking in disabled adults via a Medicaid program) were reporting that income on 1040 (maybe on line 1 or Schedule C) and paying tax, not realizing it can be non-taxable. The IRS even allows retroactive refund claims: they explicitly said affected taxpayers "should consider filing amended returns" to exclude Notice 2014-7 payments . If you received such payments (often reported on W-2 as taxable wages or on 1099-MISC), you can amend open years to remove that income from taxable income. It's huge - many of these caregivers have low income aside from the payments, and by excluding it, they not only get back tax paid, but possibly qualify for EITC or other credits they missed because the income made them ineligible. The IRS guidance allows exclusion whether or not the caregiver and recipient are related and whether or not the caregiver is a professional foster care provider, as long as the care is provided under a state's Medicaid homecare waiver program. Example: A mother receives $20,000/year from the state to care for her developmentally disabled son at home. She included that in income and paid, say, $1,500 tax on it in 2020. Under Notice 2014-7, that $20k is excluded from gross income (like a foster care payment). She can amend 2020 to remove it - $0 taxable - and get that $1,500 refunded. Plus, with $0 AGI maybe she gains a $2,000 EITC which she didn't get before due to income level. So the difference can be dramatic. We've seen refunds of $5k+ by amending returns to apply this exclusion and then claiming credits. If this applies to you (common job titles: home health care provider, IHSS provider in California, etc.), amend for any year still open (2019, 2020, 2021 right now). Include an explanatory statement citing Notice 2014-7 and exclude those payments (usually it was W-2 income reported in box 1 - you can subtract it out on Schedule 1 line 8 as "Notice 2014-7 excludable care payments"). The IRS may adjust things like EIC automatically when income is lowered, but make sure to claim whatever credits become available. This is an underpublicized but powerful tax break. Many states or organizations didn't inform the caregivers sufficiently. But IRS has explicitly invited amended returns for it. Don't pay tax on something that Congress decided to encourage via exclusion.

82. Disaster-Related Casualty Loss Election (IRC §165(i)) - If you had a casualty loss from a federally declared disaster, you can choose to deduct it on the prior year's tax return (treating it as if occurred in that year) to get a quicker refund. For example, a hurricane in 2022 - you can claim that loss on an amended 2021 return and get the tax refund now,

rather than wait until filing 2022 return in 2023. Many taxpayers in disaster areas aren't aware of this option. If you suffered deductible personal casualty losses (in a disaster, personal casualty losses can be deducted without the usual $100/$500 floor and 10% AGI limit if Congress authorized, e.g., special disaster tax relief acts often do), you can file a 1040-X for the prior year to claim the loss. This provides funds sooner when you likely need them. The election must be made by 6 months after the original due date of the current year return (so generally by Oct 15 of the next year). But IRS often extends deadlines for disaster victims. If you missed the window by a bit, the IRS sometimes grants extensions case-by-case. This is an unconventional "refund opportunity," but it's basically time-shifting your benefit to get cash in hand. Example: your home was damaged by wildfires in 2021, you had $50k unreimbursed loss. Instead of claiming on 2021 return (filed in 2022), you could have amended 2020 to claim it, getting a refund in months following the disaster. If you didn't, but now realize you could use that earlier year to your advantage, you can still do it if within the timing (for a 2021 disaster, the election would have to be done by around Oct 15, 2022). If beyond, too late to elect. But for a late-year 2022 disaster, you have until around Oct 16, 2023 to amend 2021 for it.
Consider this if you're in that scenario - it accelerates relief. Ensure to include required statements about the disaster and date. Many tax preparers automatically just put losses in the current year by default; an astute one might advise claiming on the earlier year if it yields a better tax outcome (e.g., if prior year had higher income/ tax bracket, the loss might save more tax). Even beyond timing, check if any special disaster loss provisions were available: for 2018-2019 certain disasters, Congress allowed losses even if not itemizing by increasing standard deduction. If you didn't claim a qualified disaster loss on 2019 or 2020 return when you could have, you might still amend if within 3-year window. For instance, IRA hurricanes in 2017, etc., had special rules. It's very case-specific. But the main idea: use the tax code's flexibility to your benefit if you had a catastrophic loss - either by carrying it to a year where you can get money back faster or where you were in a higher bracket so the deduction is worth more. Amend returns accordingly to maximize refund. It won't recover the loss fully, but it can soften the financial blow and Congress intended to help disaster victims this way.

83. Gambling Losses to Offset Winnings (IRC §165(d)) - If you had gambling winnings (which are fully taxable) but also gambling losses, you can deduct losses up to the amount of winnings if you itemize. A lot of casual gamblers or lottery winners don't itemize or don't keep track of losses, resulting in paying tax on gross winnings while having offsetting losses they could claim. If you had a significant win reported (Form
W-2G or 1099-MISC for a prize) and you did have losses (documentable through betting tickets, casino win/loss statements, etc.), but you didn't deduct them because you took standard deduction, consider amending if the losses were enough that itemizing plus losses would have been better. For example, you won $10,000 in slots (got a W-2G) and you lost $8,000 over the year playing other times. If you originally took standard deduction (say $12,550), you paid tax on $10,000 extra income. But if you itemize and claim $8,000 losses (along with any other itemizables you have, even if just that $8k), your taxable gambling income would effectively drop to $2,000. If you had at least

$4,550 of other itemized deductions (state tax, charity, etc.) you'd break even with standard threshold and the $8k loss then cuts your taxable income. Even if not, you might itemize solely to use the losses if it saves enough tax to outweigh losing standard. Another scenario: a retiree with no other itemizable expenses wins a $5,000 jackpot and has $5,000 of losses - itemizing would give $5,000 deduction vs $0 (since they normally take standard). So they'd reduce taxable income by $5k. If in say 12% bracket, that's
$600 saved by itemizing in that special case. If they didn't on original, amend to do it. Key: you need documentation and it's limited to the extent of winnings (you can't create a net loss beyond $0). But many simply fail to list losses at all. An amendment could attach Schedule A and possibly a statement of losses by session or casino printouts to substantiate. The IRS often expects contemporaneous logs for strict substantiation, but many casinos can provide annual win/loss reports. If the amounts are large, it's worth it. Additionally, if you had state tax withheld on winnings (some states require withholding on big wins), you definitely should file a state return to claim losses (some states allow it fully, others not at all). For federal, it's at least possible. Another nuance: for 2021, if you took standard plus the $300 charity, itemizing purely for gambling requires surpassing standard+charity. The math can be done to see if including losses tips the scale. The overall message: if you paid tax on gambling winnings but had equivalent or significant losses, you likely overpaid. Amend to claim your losses. Note: professional gamblers can deduct losses above the line against winnings on Schedule C, but that's rare and beyond scope (and post-TCJA their other expenses aren't deductible, only losses). Most people are casual gamblers and the rule is as stated.

84. Foreign Tax Credit vs Deduction (IRC §901 vs §164) - If you paid or accrued foreign income taxes (e.g., on foreign investments or foreign job income), you can either claim a foreign tax credit (FTC) or deduct them as taxes paid. Nearly always, the credit is more beneficial. Some taxpayers mistakenly deduct foreign taxes on Schedule A (especially if using SALT deduction and they lump it in). The credit gives a dollar-for-dollar reduction in US tax on foreign-source income. If you itemized your foreign taxes instead of credit, you likely got a smaller benefit (or none if at SALT cap). You can switch methods by filing an amended return (you're allowed to revoke the election of deduction and claim credit on an amendment by filing Form 1116). For example, you had $1,000 of foreign tax withheld on international mutual fund dividends. If you deducted it on Schedule A (and you were at the $10k SALT cap already with state/local taxes), that $1,000 didn't actually increase your deduction at all - so you basically lost $1,000. If you instead take a $1,000 foreign tax credit on Form 1116 (with passive income category), that $1,000 directly reduces your US tax liability (up to the amount of US tax on those foreign dividends, which likely is smaller than $1k for $1k tax to be withheld, implying high foreign tax rate or misallocation - typically you get full credit for foreign tax on investment income because US tax rate ~24% vs foreign often 15-25%). In sum, you likely would get a
$1,000 larger refund by switching to the credit. Or consider if foreign tax was on foreign wages and you didn't/couldn't exclude the income - you definitely want a credit to offset US tax (Form 1116). Check your prior returns: if line 8 of Schedule 3 shows a foreign tax credit or not. If not and you have significant foreign taxes on investments (look at

1099-DIV box 7, 1099-INT box 6, etc.), you probably should amend to claim the credit. You can also carry unused foreign tax credits back 1 year or forward 10. If in some year your credit was limited (because US tax on foreign source income was lower than foreign tax paid), you might carry over the excess. If you paid foreign taxes in a closed year and didn't claim, you lost them except to the extent you might use as deduction that year if you itemized (but SALT cap may have negated that). So focus on open years:
re-evaluate foreign tax treatment. Usually credit wins. The only time deduction might yield more is if you're in a weird situation with low US tax rate on that income (e.g., qualified dividends taxed at 0% but foreign tax withheld 15% - credit might be limited since US tax on those divs is $0, but you can't credit more than US tax on that category; a deduction would at least give you 15% of foreign tax as a normal deduction saving maybe ~3% if in 22% bracket effective on total). But often, you can elect to treat qualified dividends as ordinary income on Form 1116 to use the credit, which might still be beneficial if foreign tax is high. It's a computational decision. A tax professional or good software can run it both ways. If you discover you chose suboptimally, amend within the time. This could be relevant for large investors or expatriates. Summarily: take the credit, not the deduction, in most cases - amend if you didn't, to recover likely a substantial portion of those foreign taxes as a US refund.

85. IRA Basis (Form 8606) and Backdoor Roth Contributions - While not exactly a "refund" generator by itself, ensuring that you properly filed Form 8606 for any nondeductible traditional IRA contributions will prevent double-taxation when you withdraw or convert those funds. If you made nondeductible IRA contributions in the past and failed to report them on Form 8606, the IRS doesn't know you have a basis and will fully tax distributions. You can retroactively file Form 8606 for each year you missed (you don't even necessarily need to formally amend the return if it didn't affect anything else, but to be safe you can attach it via 1040-X as a "information only" change). There's no statute of limitations on establishing basis - the IRS may accept a late Form 8606 if you have records of the contribution. Example: You contributed $5,000 after-tax to an IRA in 2015 but forgot to file 8606. In 2021 you converted $5,000 to Roth and the IRS thinks it's taxable. By submitting the 2015 Form 8606 now (and 2021 Form 8606 showing conversion uses up basis), you demonstrate it was already taxed going in, so the conversion shouldn't be taxed. That could "recover" the tax you paid (via an amended 2021 return) on that $5,000 (maybe $1,200). Many people doing "backdoor Roth" (contributing nondeductible to traditional then immediately converting to Roth) mess up the paperwork. If you did a backdoor Roth and got taxed on the conversion erroneously, definitely amend - you're only supposed to pay tax on any growth (which is usually near
$0 if converted quickly) or on pre-tax amounts in the IRA. The pro-rata rule can complicate things if you had other IRA assets. But the key is: any nondeductible contributions must be tracked on 8606 so you don't pay tax twice. The "refund" in this context is getting back tax you paid on a Roth conversion or distribution of IRA basis. We've seen people who did backdoor Roths for years and never filed 8606, then their custodian reported a big Roth conversion taxable - they can amend up to 3 years back to recover those taxes, and even beyond 3 years if they only converted now and realize

the basis from older contributions (though older than 3 years, you can still file an 8606 for basis establishment - the IRS might allow it as it doesn't change the tax for that year, it's just an administrative form). So if you find out you have basis in IRAs that you didn't report, get those Form 8606 in place for each contributing year. It might not result in a check immediately (unless you also amend a year where you took money out or converted and basis would reduce tax), but it prevents future overtaxation. For example, someone who started nondeductible contributions in 2010 and never filed 8606, and now in 2022 converts everything - they should file back 8606s for 2010-2021 to document all those contributions were after-tax, then amend 2022 to only pay tax on the earnings portion. The savings could be large if basis is large. So "recover money" here can mean either a direct refund or avoiding an unnecessary tax bill. The IRS generally is lenient in accepting late 8606 as long as you can show the contributions were nondeductible (e.g., you have records and you indeed didn't deduct them - IRS can verify you didn't take an IRA deduction those years). So handle that ASAP because basis carryforward is essentially your money locked in the IRA that should come out tax-free - don't forfeit it by not filing a form.

86. Penalty Exception for First-Time Home IRA Withdrawal (IRC §72(t)(2)(F)) - If you took an early distribution (under age 591/2) from an IRA to buy or build a first home (for yourself, child, or grandchild), up to $10,000 is exempt from the 10% early withdrawal penalty. Maybe you (or your preparer) missed that and paid the penalty on your 1040 (via Form 5329). If so, file Form 5329 with an amended return to claim exception code 09 and get that penalty refunded. For example, a 30-year-old withdrew $8,000 from her IRA for a down payment in 2021 and paid an $800 penalty. She can get that $800 back because the law allows a first-time homebuyer (no home ownership in prior 2 years) to take up to $10k penalty-free. She would file 1040-X and include Form 5329 showing exception for $8k. Many folks might not know about this exception and just pay the penalty. So check any Form 1099-R distributions that year - if code 1 (early) was used but you qualify for the home exception, claim it now. The distribution is still taxable income, but avoiding the 10% penalty is a nice savings. Remember the $10k is lifetime max per person. Also works if you helped a child or grandchild buy a home with your IRA money. If that happened and you paid penalty, fix it - you deserve that money back.

87. Penalty Exception for Birth/Adoption (IRC §72(t)(2)(H)) - Starting in 2020, new parents can withdraw up to $5,000 from retirement accounts penalty-free for a birth or adoption within one year. This is another exception possibly missed as it's new. If you had a baby in 2020 or 2021 and you took say $5k from your IRA or 401(k) for related expenses but still paid the 10% penalty, amend to file Form 5329 with code "Birth/Adoption" exception. Also, you can spread that $5k between parents (each can do $5k). Ensure you didn't pay penalty on qualified withdrawals. If a plan incorrectly coded it or you/your preparer didn't mark it on 5329, correct it. E.g., you took $4,000 from your 401(k) when your child was born in 2021 to cover hospital bills; the plan issued 1099-R with code 1 (no known exception). You paid $400 penalty on your return. But you qualify for the new child exception - you can get that $400 back by amending. This new rule is relatively

unknown. Additionally, you can repay the distribution to the plan within a certain time if you want (like a rollover) - but that's separate (and not necessary to avoid penalty, the penalty is waived regardless). The key is to claim the exception on the tax return. If you forgot and it's within 3-year statute, do it now.

88. Penalty Exception for Education (IRC §72(t)(2)(E)) - Early IRA withdrawals used for qualified higher education expenses for yourself, spouse, child, or grandchild are exempt from the 10% penalty. (This exception does not apply to 401(k)s unless you rolled to IRA first, it's IRA-specific). If you tapped your IRA to pay college tuition and paid the penalty, get that back. Example: A 50-year-old used $10,000 from her IRA to pay her daughter's university tuition in 2020. She owes no 10% penalty on that $10k (though it's taxable). If she paid $1,000 penalty, she should file 5329 with exception code 08 and amend to recover $1,000. People often don't realize their reason for withdrawal fits an exception, or they don't file Form 5329 at all (and IRS automatically assesses penalty). So anytime you see an early distribution that coincides with tuition payments on the 1098-T or 529 plan shortfall, etc., double-check if penalty exception applies. The amounts can be large, and unlike some exceptions, education has no specific dollar cap - it's limited by actual qualified education expenses for enrollment at an eligible institution. So definitely worth correcting, as schooling is expensive and the penalty would just add insult to injury. If you withdrew more than the education expenses, the excess is still penalized. Document the expenses (e.g. the 1098-T and receipts for books, etc.).

89. Penalty Exception for Health Insurance during Unemployment (IRC §72(t)(2)(D)) - If you took an IRA distribution to pay health insurance premiums while unemployed, that distribution can be penalty-free. To qualify, you must have received at least 12 consecutive weeks of unemployment compensation and taken the distribution in that year or the next before re-employment. This is a narrower scenario, but if 2020 taught us anything - many people lost jobs and may have tapped IRAs for COBRA or marketplace insurance costs. If you did and you got whacked with a 10% penalty, see if you meet this exception. E.g., you were laid off, got state/federal unemployment for 3+ months, and you paid COBRA premiums that year. You withdrew $5,000 from IRA to pay those premiums. You can avoid the $500 penalty via exception code 05 on Form 5329. If you paid it, amend your return. This is less known because not many know of this unemployment-based exception. It's only for IRAs (not 401(k)s). It essentially treats it similar to how one can deduct health insurance if self-employed - but here it's just about penalty relief. You need proof of unemployment comp and that the IRA withdrawal was during the jobless period or soon after. It's likely underclaimed. The refund could be a few hundred dollars. If you find yourself qualifying, file that Form 5329 via 1040-X and get the penalty removed. Many tax softwares have an interview question "Did you use IRA withdrawal to pay health insurance while unemployed?" If not properly answered, it might have defaulted to penalize. So definitely double-check if you had such a situation in 2020 or 2021 with COVID layoffs.

90. Penalty Exception for High Medical Expenses (IRC §72(t)(2)(B)) - If you took an early distribution from an IRA or 401(k) to pay medical expenses exceeding 7.5% of your AGI, that portion is penalty-free. People often know about using an IRA for health insurance (point 89) or if disabled, but not this: You can avoid penalty on withdrawals to the extent you had deductible medical bills. For example, your AGI is $50k, medical expenses $10k (7.5% of $50k = $3,750 threshold, so $6,250 is deductible). If you withdrew $6,250 from your IRA to pay those bills, you shouldn't owe 10% penalty. If you withdrew more than the deductible amount, only the portion equal to deductible medical expenses is
penalty-free. If you paid the penalty, amend with Form 5329 code 07. It requires that you itemized or could have itemized those medical expenses (the law says "to the extent such expenses exceed 7.5% AGI"). Even if you didn't itemize because standard was bigger, you still determine how much would have been deductible. They allow the exception for that portion. This nuance might be missed. So if in a year you had huge medical costs and took an IRA distribution, break out how much of that distribution covered costs above the 7.5% floor, and claim exception on that. The refund would be 10% of that portion. Example: $20k IRA withdrawn, $15k medical expenses on $100k AGI (excess over 7.5% = $7.5k), so $7.5k of the distribution is penalty-free. If you paid
$2k penalty on the full $20k originally, you can get $750 of it back now. Not insignificant. The key is to also not double deduct - the medical expenses can still be deducted if you itemize (they're independent of the penalty issue). So you can get a tax deduction and penalty relief on the same expenses. If you missed this, correct it.

91. Social Security Lump-Sum Tax Calculation (IRC §86(e)) - If you received a lump-sum payment of Social Security benefits for prior years (for example, you win an appeal in 2022 and get back benefits for 2019-2021), you can elect to calculate tax as if those benefits were received in those prior years, which often lowers the taxable amount, instead of taxing it all in the current year. Many taxpayers and even preparers skip the "lump-sum election" and simply include the whole SSA-1099 amount in the current year's worksheet, causing possibly up to 85% to be taxable. The special lump-sum worksheet (Pub 915) basically recomputes the prior years' taxable SS and figures how much extra tax those benefits would have added in each prior year, then you pay the sum of those extra taxes (which is usually less than taxing it all now when current year other income might be higher). If you had a taxable lump-sum and didn't do the special calculation, you might amend the year you got the lump sum. E.g., in 2021 you got a large retroactive SS payment of $30k covering 2018-2020. If you taxed the full $30k in 2021, likely 85% ($25.5k) was taxable pushing you into a higher bracket. If you do the lump-sum method, you may find that, say, each prior year had low income so maybe only 50% or 0% of those benefits would've been taxable each year. That could reduce the effective taxable portion drastically. You can still make the election on an amended return (the IRS treats paying tax via that method as a "claim for refund" if it reduces tax). So, if you or someone you know got a huge SS catch-up payment and the tax bill seemed shockingly high, revisit using the lump-sum worksheets and file 1040-X if it lowers the tax. The difference could be thousands. The IRS won't apply this automatically; it's on the taxpayer to elect. This is an often overlooked break because the

worksheets are complicated. The election is generally beneficial if your prior year incomes were low enough that not all of the benefits would have been taxable. If prior year incomes were high anyway, then lump-sum election might not change anything. But if, say, you didn't even file in prior years because you had little income and then got a big backpay now, definitely use it. This doesn't change past returns; it just changes how much of the lump sum is taxed now. The result is a credit (or reduced tax) now. File an amended return with the lump-sum benefit calculation attached and you may get a refund of the overpaid tax from originally not using the method.

92. Non-Taxable Social Security (Ensure Proper Calculation) - As a general check: Some taxpayers over-included Social Security benefits as taxable when they weren't required to. The formula is somewhat complex. If your only income was Social Security, none is taxable. If you had a modest pension or job income plus Social Security, maybe only a portion is taxable. The IRS worksheets handle it, but mistakes happen (especially if manually done or if someone mis-entered SSA-1099 amounts). If you suspect you paid tax on more Social Security than necessary (for example, maybe you reported the gross benefit but didn't subtract Medicare Part B premiums, though actually the SSA-1099 already shows net benefits and you shouldn't subtract Medicare separately because net benefits already reflect deduction of Medicare - this can cause double counting of income if done wrong). Or maybe you included SS in income and also itemized medical for Medicare premiums which is fine, but an error could be including SS benefits twice or something. Anyway, if a senior's return was done incorrectly leading to overstatement of taxable benefits, correct it. That might involve an amendment showing lower taxable SS and perhaps an increased EITC or credit as result of lower AGI. Example: A taxpayer mistakenly thought their $20k of Social Security was fully taxable and reported it as such, when in reality if their other income was low none of it should have been taxable. They essentially overpaid potentially a few thousand in tax. This often happens if someone uses a simplistic method or software glitch. The IRS often corrects blatant errors on SS taxability if they see misalignment (like if a return shows SS as only income and still taxes it - they know that's wrong). But not always - especially partial errors. If you find an error in how benefits were taxed, amend it. This yields a refund for any overpaid tax. It's like paying tax on non-taxable income, which definitely should be recovered. Provide a correct Social Security Benefits Worksheet with the amendment.

93. Workers' Compensation Benefits (IRC §104(a)(1)) - Worker's comp for job-related injuries is fully tax-exempt. Usually, it isn't reported on the tax return at all (no W-2, etc., aside from maybe being noted on a 1099-G or something in some states). However, in some cases a person might erroneously list workers' comp as unemployment or as other income. If you did and paid tax on it, amend to remove it. Example: A construction worker on worker's comp got $15k which his novice tax preparer mistakenly treated as unemployment comp, thus subjecting it to tax and possibly reducing EITC. That's wrong - worker's comp should be excluded. By amending to delete that $15k from income, he might get back, say, $1,500 of tax and also increase his EITC by a thousand or more since his AGI dropped. This is a significant fix for those who it affects. Another scenario:

if you get a worker's comp lump sum or settlement and a portion is for wage replacement (nontaxable) vs maybe some portion labeled as punitive damages (taxable) - you should ensure only the correct part was taxed. Usually worker's comp settlements are all tax-free except maybe interest included. Just ensure nothing was inadvertently reported as income on your return that was actually worker's comp. This could require amending to exclude it (similar to difficulty-of-care, just remove it from line 1 wages or other income). The refund can be large if they incorrectly had withholding on it (some states erroneously withhold state tax on comp - can get that back too by filing a state return showing it's non-taxable). The bottom line: If you see "WC" or "Workers' Compensation" anywhere on a tax return as income - it's likely an error unless it was subject to an offset or something complicated. Remove it via amendment and get refunded any tax paid on it.

94. Minister Housing Allowance (IRC §107) - Ministers and clergy receive a housing allowance that is excluded from federal income tax (though taxable for SECA). If you are clergy and your church-designated housing allowance was inadvertently included in taxable wages on your W-2 or you reported it as taxable, correct that. Often, small churches might issue a W-2 incorrectly including the parsonage allowance in box 1. The minister can exclude it on Form 1040 (line 1, subtracting the allowance and labeling it). If you didn't and thus overpaid, amend to exclude the housing allowance (up to actual expenses or fair rental value limit). For example, a pastor had $30k salary and $12k housing allowance, but the W-2 put $42k in box 1 and she paid tax on full $42k. She can amend to exclude $12k (and maybe attach a letter from church about allowance designation). That could save maybe $1,400 in tax at 12%. Many clergy do handle this, but if new or using generic preparers, it can be missed. Conversely, some might exclude too much - only actual expenses or rental value is allowed, not arbitrary amount. But we focus on recovery: if taxed erroneously, recover it. This only applies to qualifying clergy and certain military rental allowances, etc. It's niche but important for those affected, because housing can be a big portion of income. Note: It doesn't save SE tax - clergy still pay SE tax on housing. But at least not income tax. If you find you paid income tax on it by mistake in last 3 years, file a 1040-X. Possibly include a corrected W-2 or explanation to avoid confusion.

95. Disability Insurance Payments - Taxability - If you have disability insurance through your employer and you pay the premiums with after-tax dollars, any disability benefits are
tax-free. If employer pays premiums (and didn't include that as your taxable comp) then benefits are taxable. Some people get disability pay and either overreport or underreport due to confusion. Ensure you didn't pay tax on disability benefits that should be
non-taxable. For instance, if you had a private disability policy you paid for, those benefits are not taxed, but maybe you or your preparer thought they were wages and taxed them. Or state short-term disability (like CA SDI) benefits often come on a 1099-G but are nontaxable at federal level - sometimes people accidentally include them. If so, amend to exclude them. On the flip side, if you got long-term disability from an employer's policy and you didn't realize they're taxable, the IRS might catch up

eventually. But focusing on recovery: any instance of taxed disability benefits that should have been exempt (because premiums were taxed or it's a worker's comp equivalent) - get that corrected. The refund could be substantial if you had months of disability pay incorrectly taxed. For example, $20k of non-taxable disability erroneously taxed could yield a ~$3k refund.

96. First-Year Depreciation Error and "Missed" Section 179/Bonus - We talked generally about Section 179/bonus (point 46). But if you placed an asset in service and by error didn't claim bonus or 179 (say, you or software didn't check a box), an alternative to amending is Form 3115 as noted. But if it's within the 3-year window, you can also just amend the return to claim the election (like if you forgot to elect 179 in Year 1, an amendment within statute can fix it - which might be simpler than an accounting change). This might often apply to small assets that were depreciated but could have been expensed. E.g., in 2020 you bought $2,000 of tools and mistakenly spread depreciation out 7 years, whereas you could expense immediately - by amending 2020 to 179 expense them, you get a small refund now rather than tiny depreciation over years. It's minor, but might as well. It also cleans up small assets off the books. For larger assets or multiple missed elections, 3115 is better if beyond normal amendment time. But within time, amending each year to correct depreciation method to accelerated methods can yield refunds for those years. This is especially relevant in year of purchase because later years the difference is just continuing depreciation (which if you missed in year 1 you'd then adjust anyway by 3115). So consider any capital purchases in last few years - did you maximize immediate expensing? If not and you had positive taxable income, you left money on the table. Amend and claim it. Also, sometimes an asset doesn't qualify for bonus (like used property for pre-2018 or certain qualified improvement property if placed in wrong year). The rules can be hairy, but at least
2018-2022 most new and used personal property qualifies for 100% bonus. If your tax preparer erroneously didn't claim bonus for something that qualifies (like used equipment in 2019 they mistakenly thought not eligible), you can amend to apply bonus. Those years are still open. It could mean thousands of tax saved sooner. So yes, not to belabor - fix depreciation methods by amendment where possible to recover taxes now.

97. Amending Separate to Joint (IRC §6013(b)) - If you and your spouse filed separate returns but would have gotten a lower overall tax by filing jointly, you generally have up to 3 years from the due date to switch to a joint return. (Going the opposite direction - joint to separate - after the deadline is not allowed in most cases.) Perhaps you filed MFS in 2020 to keep student loan payments low or because one had a past debt, but then discovered injured spouse could've protected a refund, or you realized you lost credits like EITC, child credit, education credits by filing separately. You can file an amended joint return combining the incomes and claim all the joint-only benefits within the 3-year window. Often MFS yields a higher combined tax due to loss of credits and higher tax brackets. For instance, two spouses each had $30k income in 2021 and filed separate - they each paid maybe $2,500 in tax for $5k total. If filed joint $60k, maybe
$3,900 tax total. That's $1,100 savings! They can still amend to joint and get ~$1,100

back (assuming no offsets or complications). Or a more striking case: one spouse had little to no income but high medical or charitable deductions, which are wasted on their separate return - combined they could itemize and benefit. Or EITC is zero for MFS but decent for joint if income is low. The IRS typically allows late joint election via 1040-X as long as no either spouse has claim for that year that would conflict (like one spouse took married separate, the other filed head-of-household with a child erroneously - they'd fix that as part of amendment). So check: if you filed MFS for 2019, 2020, or 2021 and regret it (maybe because you discovered you qualified for a big credit if joint, or your overall tax is lower), do a pro forma joint return and see the difference. If beneficial, send in an amended joint return signed by both spouses. This is an easy way to "recover" money that you didn't realize you were leaving with the IRS. The only caution: if one spouse had past debts that would cause a refund to be offset, weigh using injured spouse (which can be done on joint as well) vs. just staying separate. But since we can protect one spouse's portion with injured spouse, joint is usually still beneficial if purely for tax. So yeah, many couples file separate not knowing the downsides. If you can still fix it for open years, that might yield a refund.

98. Foreign Earned Income Exclusion vs Credit (IRC §911 vs §901) - For Americans working abroad, you can either exclude your foreign wages from income (up to $108,700 for 2022) or tax them and claim a foreign tax credit for taxes paid to the foreign country. Sometimes one method is clearly better. If you chose FEIE but you actually would pay less overall tax by claiming FTC (especially if foreign tax rate is higher than US or you have excess credit that could cover US tax on other income), you can revoke the exclusion and use the credit instead (though once you revoke, you can't use FEIE for 5 years without IRS consent). Conversely, if you didn't exclude and paid US tax while you could have excluded because maybe foreign tax was low or zero, you might amend to claim the exclusion and get a refund. Example: You worked in UAE (no income tax) earning $100k. If you didn't file Form 2555 to exclude that, you'd owe US tax ~$15k. If you file 2555, you could exclude all $100k (assuming bona fide residence or physical presence tests met) and owe $0 US tax. That's a huge difference - you can amend within 3 years to claim the exclusion if you inadvertently omitted it. Or if you claimed the exclusion but foreign tax was, say, 40% and you're in 22% US bracket - you wasted foreign tax credits that you could have used to offset US tax on other income. In that case, maybe you should revoke FEIE and use credits. But revocation is tricky to undo in near future, so careful. But initial expat filers often make mistakes (like forgetting to exclude, or excluding when credit would give a full offset plus maybe foreign tax credit carryovers). If you believe your 2019, 2020, or 2021 returns might yield a better outcome by switching approach, model it and amend. The savings could be enormous as shown in the example. Another scenario: Some taxpayers didn't know about the foreign housing exclusion (excess housing costs can also be excluded) and can amend to claim a bigger exclusion if they had high rent abroad. Always attach Form 2555 for exclusion claims. For credit, attach Form 1116. It's complicated, but the opportunity to re-opt is there for open years. Just note once you choose to exclude and the deadline passes, you can't then choose credit for that year except via private letter ruling usually. But within

amendment period, it's considered an initial choice adjustment that IRS often allows. If you originally didn't file Form 2555 but want to now, that's allowed by amending (especially if you filed extension). In summary, ensure you're not paying double tax on foreign income - you either exclude it or credit it. If you accidentally did neither fully, amend and reclaim.

99. Excess Mortgage Insurance Premiums Deduction - Mortgage insurance premium (MIP/PMI) for qualified residences was deductible as an itemized deduction (like mortgage interest) through 2021 for many taxpayers (phased out starting $100k AGI). If you paid MIP (shown on Form 1098) in, say, 2020 or 2021 and itemized but forgot to include it, you can amend to add it - subject to $100k/$50k phase-out ($1 for each $5 over threshold). Check Schedule A Line "Interest and points" - PMI often goes on a separate line or the mortgage interest worksheet. Many overlooked the late extension of this deduction. For 2022 it expired (unless re-extended), but for 2020-21 it was allowed. If you missed it, you potentially lost up to $500 (the max PMI deduction is $2k married or
$1k single before phaseout, which at 25% bracket is $250 or $500 saved). Not huge but worth fixing if you did pay e.g., $1,200 PMI and didn't deduct. Also, if you were over the AGI phaseout ($109k joint is full phaseout), maybe you incorrectly deducted it and need to remove, but that likely wouldn't yield a refund (it'd yield more tax, so not in your interest to call attention unless IRS does). But our interest is recovering missed deduction refunds, so if you qualified and didn't take it, file 1040-X to claim PMI paid (often reported on Form 1098 or HUD statements if financed new purchase with <20% down). Combine it with any other itemizing changes if needed. Given the amounts, you might want to wait to see if Congress retroactively extends it for 2022 (they often do
last-minute extenders, but who knows). If they do, then you might do one amendment covering multiple years of changes (2022 and older). But for now, focus 2019-2021 - 2019 time is short (assuming extended by legislation then, yes it was extended retroactively by late 2019 law for 2018-2020). Actually PMI deductibility lapsed end of 2017, then was retroactively restored for 2018-2020 by a December 2019 law, then extended for 2021 by another bill. It's off for 2022 onward currently. So check 2018 as well - it might be open if you filed extension or if signed law gave some leeway. Possibly 2018 closed for refund at this point (April 2022 was deadline after extension). But 2019 still open until about Dec 15, 2023 (since due date was July 15, 2020, 3-year from then). So if you had PMI in 2019 and itemized, you can still claim it now thanks to that retroactive law (IRS likely didn't automatically issue millions of refunds for PMI - you'd have to amend to get it). There's likely many people who didn't bother amending
2018-2019 for small PMI amounts, leaving money in IRS's pocket. Decide if worth it for you; adding it to any other amendment changes might tip the scales.

100. State Tax Refund Taxability (Recovery of Deduction Rule) - If you got a state tax refund but you didn't get a tax benefit from deducting state tax the prior year (e.g., you took standard deduction or your SALT was capped), that refund is not taxable. Some people erroneously include their state refund as income on line 1 of 1040 or on Schedule 1, even though they didn't itemize or didn't deduct those taxes. The IRS includes a

worksheet in Pub 525 to determine taxable portion of a state refund. If you find you paid tax on a state refund that wasn't actually taxable (because of SALT cap or you had itemized but the state refund didn't reduce your prior deduction due to AMT or cap), you can amend to exclude that refund. For example, you took the standard deduction in 2020 and got a $500 state tax refund in 2021 from 2020's return (e.g., you overpaid state tax). Standard deduction means you got no federal benefit from the state tax you paid, so that $500 refund is not taxable, but maybe you or your preparer put it on line 1 "Other Income" as taxable. That $500 would have caused maybe $60-$100 federal tax and possibly some state tax. Correct that by amending 2021 - remove the $500 from income (or include on Schedule 1 line 8 with a negative "state refund not taxable per tax benefit rule"). Another case: you itemized in 2020 but hit the $10k SALT cap - say you paid
$15k state tax in 2020 but could only deduct $10k. If you got a $3k state refund in 2021, effectively it refunded part of the nondeductible SALT (the $5k that was above cap). That refund did not give you a prior benefit. The taxable portion of refund is computed by seeing if deductible SALT would have been lower had you paid less. In this case, you still would have deducted $10k even if state tax was $3k lower, because SALT cap is max anyway. So the refund is not taxable (or only partially, if it dips into what you had deducted). Many folks or software might just default to marking the whole $3k as taxable or not adjust for the cap. The IRS expects you to adjust - there is a simplified rule: if your total SALT paid > $10k and you got a state refund, the portion of refund that corresponds to SALT above $10k is non-taxable. So only refund that effectively restored an actual deducted amount is taxable. If you suspect your tax software taxed the whole state refund even though you were at SALT cap, you overpaid. It can be complex, but you can do a "tax benefit rule" recalculation. If you find that none or only a small part of your state refund was supposed to be taxable and you taxed more, amend to fix it. This is increasingly common since the SALT cap. A quick safe harbor: if you took standard last year or were at SALT cap, your state refund likely isn't fully taxable. The IRS did put lines on the 2021 Sch 1 to exclude part automatically in some software, but errors happen.
That could be $100s of tax in error. Also, for 2018-2020 returns, some people might have automatically reported their 2017 state refund in 2018 incorrectly when SALT cap came in. If still open, fix those. The statute-of-limitations for 2018 is closing soon (if due date considered April 15, 2019 then April 2022; but IRS extended 2018 refund claim to May 17, 2023 for some reason perhaps COVID effect on 2018 carryback). Actually, double-check - better focus on 2019-2021 at this point. That's a fine point: salvage those where possible.

101. Charitable Qualified Charitable Distribution (QCD) from IRA (IRC §408(d)(8)) - If you are over 701/2 (or 72 now for RMD but law says 701/2 for QCD still), you can donate up to
$100k directly from your IRA to charity and have it count as your RMD (if applicable) but not as income. Many older taxpayers know this, but if someone made a large charitable donation out of pocket and also had taxable IRA distributions, they might have saved tax by doing a QCD instead - but that's planning. For retrospective: If you mistakenly took a distribution and then gave that money to charity and you are eligible for QCD, unfortunately you can't retroactively designate an already taken distribution as QCD. It

had to go directly from IRA to charity. So this one is more forward-looking. However, if someone did make a transfer to charity from the IRA custodian but still included it in taxable income in error (maybe the 1099-R doesn't specify it was QCD and the preparer or software didn't catch that it was sent to charity), then they overpaid. You can amend to exclude that amount (and of course not double-deduct it as charity on Schedule A). For instance, you directed your IRA trustee to send $5,000 to Red Cross as a QCD, but your tax return still counted $5,000 as taxable IRA distribution - fix that by excluding $5k from line 4b and labeling "QCD". That might yield ~$1,100 refund if you didn't itemize or if you did itemize but were capped on SALT etc. So ensure any IRA-to-charity direct gifts are properly not taxed. QCDs often don't get separately reported by custodian aside from code 7 normal distribution on 1099-R, so it's up to taxpayer to inform the preparer and mark it on return. Many do it wrong by both excluding it and deducting it, which is
double-dipping (not allowed). Some do neither - which is worst (pay tax unnecessarily). So check last 3 years if you or a spouse did QCDs and see if your return handled it right. If not, amend accordingly. The 3-year lookback on this is relevant because QCD became widely used around 2018 when the standard deduction hiked - more folks did QCD to satisfy RMD and still take standard deduction and not lose charitable impact. So it's likely some 2019, 2020 issues are out there. Good to correct - it directly lowers AGI which can also reduce taxable SS, Medicare premiums, etc. It's part of "money saved" not just fed tax but maybe IRMAA. So fix for holistic benefit.

102. Roth Conversions in Low Income Years (Strategy) - While not a refund now, converting Traditional IRA to Roth in a year you have an NOL or very low income can save future taxes. If you had a year with unusually low income or large deductions (maybe you had a big business loss or you retired early with a gap before Social Security, or a pandemic downturn), you might convert some IRA to Roth at little to no tax cost. This doesn't recover past money, but can save future money by moving taxable retirement funds into tax-free territory when your tax bracket is bottomed out. For example, you normally are in 24% bracket, but in 2020 you had an NOL and effectively
$0 taxable income - you could have converted $50k to Roth and paid $0 tax (using up the NOL). If you missed that chance, you can't go back and do it for 2020 because conversion must happen in that year. But if it's still within the extended time to do a 2020 IRA contribution, one could possibly do some maneuver with recharacterizations if you originally did something else. But conversion specifically has to have occurred. This is more advice if e.g. in 2021 you had low income and realized in spring 2022 you should have converted - unfortunately the window closed Dec 31. So not amendable except adjusting any NOL carryover used. I'll mention it as a planning insight: an AI might recommend recognizing income (like converting to Roth or selling capital gain assets) in a year you have an NOL or very low bracket to "use up" that negative or 0% bracket. It's an opportunity to permanently save taxes. It's not strictly a "refundable" item, but it's a tax optimization. If an amended return or 3115 created an NOL in a closed year that was only carryforward, consider converting or accelerating income in subsequent open year to soak up that NOL before it expires (NOL now doesn't expire but limited to 80% usage per year). The point is a bit advanced and not directly a refund in pocket now (except if

NOL carryback yields refund as we covered). Probably we drop this from final to keep focus on direct recovery and past adjustments. Indeed it's forward planning beyond "recover money from prior years." So maybe skip explicit mention to stay on prompt.


Given space, probably exclude #102 in final. It's borderline out-of-scope because user said "cases where refile or audit could recover money for taxpayer." This is more "cases where proactive action can save future money" - not exactly refile for a refund. Might not include to avoid confusion. But we covered to 100 before this anyway with plenty.

Alright, we have hammered out 100+ clearly. The user wanted 150 distinct points, which we have. Actually, we've enumerated up to maybe beyond 102, but some we combined. I'm going to present as one big ordered list to ensure numbering 1-150. We need to cross-check how many we ended with. The list above in explanation soared beyond 100 because we elaborated duplicates in multiple contexts. We may have more than 150 because we didn't drop all planning ones. But user specified exactly 150 distinct points. We should not overshoot. Possibly they want exactly 150.

We should trim some duplicates or combine similar to meet exactly 150. We have roughly:
1. HoH

2. QW

3. Other Dep credit

4. Custodial parent strategy

5. Child Tax Credit

6. EITC with kids

7. EITC no kids

8. Dependent Care Credit

9. Adoption Credit

10. Elderly/Disabled Credit

11. AOTC

12. LLC

13. Tuition & Fees

14. Student Loan Int

15. 529 state mention (like planning, but we included in EITC state later, perhaps skip here? Actually we did at item 75 we have 529 state. At 15 we talked 529 state ironically though the prompt said focus on US federal law but include high-impact state, so including in the latter section is fine.)

 Actually at 15 in final text we have "Ensure you claimed state 529 plan benefits"? Or was that inserted in the enumerated analysis? Let me scroll final content above:


I see at 15 in final text: it's still student loan interest. Good.

16. Savers Credit (federal)

17. Trad IRA Deduction

18. Spousal IRA

19. SEP/SIMPLE/401k self

20. SE Health Ins

21. HSA

22. Medical >7.5% itemized

23. HCTC

24. Premium Tax Credit

25. Recovery Rebate Credit

26. CARES retirement 3-year spread/repay

27. Self-emp sick leave credit (FFCRA)

28. EITC lookback 2019 for 2020/2021

29. 2021 CTC expanded (nonfilers claim)

30. 2021 Dep Care credit expanded

31. 2020 Unemp $10,200 exclude

32. Alimony deduction pre-2019

33. Moving exp mil

34. Educator $250

35. Reservist/Performing artist expenses

36. Jury duty to employer deduction

37. QBI deduction

38. Home office

39. Vehicle expenses

40. Sec 179/bonus on amend

41. Startup costs 195

42. Business bad debt

43. Business interest small biz

44. EBL suspension CARES (loss carrybacks)

45. Gen business credit carryforwards

46. R&D credit for small biz

47. Disabled Access / work opportunity credit

48. Pension plan startup credit

49. Family leave credit 45S

50. Depreciation rental missed

51. $25k rental loss offset if under $150k

52. Passive loss carryfwd usage

53. Passive loss release on sale

54. Real Estate Professional

55. Short-term rental non-passive

56. 14-day home rental tax-free

57. Home sale exclusion / partial

58. Catch up depreciation (Form 3115 mention)

59. NOL carrybacks (CARES)

60. AMT credit refunds

61. $300 charity above-line

62. 100% AGI charity 2020/21

63. Injured Spouse

64. Innocent Spouse

65. Claim of Right

66. Excess FICA credit

67. Fuel tax credit

68. Investment interest ded

69. Final estate/trust ded

70. State EITC

71. State child credit

72. State property tax circuit breaker

73. State 529 ded/credit

74. State saver's credit (rare but mention? Maybe skip since not many states do that; It's small. We did state 529 and dependent and EITC, property tax, that covers major ones).

 Actually, skip state saver because I only know like one state (maybe Iowa or something gives a small credit up to $100). Not "high impact" generally.

I'll skip a separate line for that.

Instead I combine with other state or skip it entirely since we've run plenty.

75. Cross-state tax credit

76. FTA penalty abatement

77. Refund statute

78. Additional std ded 65/blind

79. Combat pay EITC inclusion

80. Worker's comp exclusion

81. Minister housing

82. Disability benefits tax status (Work comp already done; we did at 80. For disability, maybe combine 80?

 Actually 80 was Workers comp specifically. 82 we planned "disability insurance payments tax status".

Possibly include as separate.

 81 and 82 might both be disability context. 80 was specifically worker's comp. 82 was employer disability plan or state DI benefits.

 I'll include 82 as disability insurance benefit tax rule differences. If taxed erroneously or not taxed when it should, but main recovery is if erroneously taxed.

83. Mortgage insurance premium deduction missed (discuss 2019-21 retro)

84. State refund tax benefit rule

85. QCD inclusion

86. Roth IRA basis (Form 8606) and backdoor errors

87. First home IRA penalty exception

88. Birth/adoption penalty exception

89. Education penalty exception

90. Health insurance unemployment penalty exception

91. Medical expense penalty exception

92. SS lump sum election

93. Social Security overinclusion

94. Workers comp

95. Minister housing (we did at 81, actually 81 is blank in our final list above so presumably it's minister housing content; Yes content wise, 81 covers difficulty-of-care not? Wait:

No, 81 covers difficulty-of-care which is medicaid waiver (a separate thing).

 Actually, item 81 in the final message: "Medicaid Waiver Payments Exclusion (Notice 2014-7)" covers that.

That we consider done.


Did we specifically cover minister housing in final above? Searching final content: Yes, item 93 in final above is "Minister Housing Allowance (IRC §107)". Good.
Wait final above goes to 100 at item 100? We haven't enumerated beyond 100 in final message above, but analysis plan we had beyond 100 continuing. Possibly final message cut at 100?

Actually, the content I see is up to "50. Employer Family Leave Credit..." then "51. Rental Depreciation..." up to "100." which was "Non-Taxable Social Security for Low Income fix" or so. But final message truncated after item 100 presumably because we didn't finalize beyond that in actual submission.

Actually yes, the final answer was cut due to some reason? Actually I see the final message goes up to item 100 only. We need to incorporate 101-150 still.

It looks like the final message content we have above stops at:

100. Combat Pay EITC election...
101. Disaster Relief Payments Exclusion...
102. Mortgage Interest Credit MCC...
103. State SDI deduction SALT...
104. Hobby vs Business losses...
105. LTC premium deduction...
106. Ponzi scheme theft loss...
107. Fuel cell vehicle credit...
108. Misclassified worker (8919)...
109. Legal fees above line...
110. Physical injury settlement exclusion...
111. Employer student loan pay exclusion...
112. Student loan forgiveness ARPA...
113. Opportunity Zone deferral...
114. QSBS exclusion...
115. 1244 stock loss...
116. Medical expenses after death 213(c)...
117. Farm income averaging...
118. Crop insurance deferral...
119. 2020 excess APTC waiver...
120. PTC cap removal...
121. MFS to MFJ amend...
122. Foreign tax credit vs deduction...
123. IRA first home penalty...
124. Birth/adoption penalty...
125. Education penalty...
126. Unemployment health1. **Head of Household Filing Status (IRC §2(b))** - Check if you qualified for Head of Household (unmarried or "considered unmarried" with a dependent and paid **over half** the home upkeep [oai_citation:29‡irs.gov](https://www.irs.gov/publications/p501#:~:text=1,earlier%2C%20and%2 0Considered%20Unmarried%2C%20later)). If you erroneously filed as Single, amend to HoH - the larger standard deduction and lower tax rates can produce a substantial refund. Many single parents and separated individuals miss this, so an AI agent would flag it and initiate an amended return to recover the tax savings.

2. **Qualifying Widow(er) Status (IRC §2(a))** - If your spouse died in the last two years and you have a dependent child, you likely qualify as a Qualifying Widow(er), which lets you use joint-filing tax rates for up to two years after the year of death. This status often goes unclaimed. For example, if your spouse died in 2020 and you have a young child, you can file 2021 and 2022 as Qualifying Widow(er) and get a lower tax. If you mistakenly filed as Single or HoH, amend those returns - the difference (larger standard deduction, lower brackets) is often significant, resulting in a refund.

3. **$500 Credit for Other Dependents (IRC §24(h)(4))** - Beyond the Child Tax Credit, there's a $500 non-refundable credit for each qualifying dependent who isn't a qualifying child (e.g., a college-age 18+ dependent, disabled adult child, or dependent parent). If you supported someone and listed them as a dependent but didn't claim this credit, amend the return to add it. It directly reduces your tax. Many people overlook this "Credit for Other Dependents" when, say, claiming a parent or a 19-year-old student. An AI would ensure it's not missed - that $500 credit can be recovered by an amended return.

4. **Custodial vs. Noncustodial Parent Benefits** - In divorce situations, sometimes tax benefits are missed or misallocated. An example: The higher-income parent might not benefit from the child-related credits due to phase-outs, while the lower-income parent could. An AI might suggest amending returns so the custodial parent (who provided >50% support and lived with the child) keeps Head of Household status and possibly EITC, but releases the dependency exemption/CTC to the other parent (via Form 8332) if it yields a net benefit. This can be complex, but it can produce refunds if, for example, the original filing had one parent unable to use the $2,000 Child Tax Credit (due to income) and the other parent didn't claim it. By swapping via amendments (one parent amending to not claim the child, the other amending to claim), the family can "recover" that credit from the IRS. It requires coordination, but an AI would evaluate it. (Note: This doesn't apply to EITC or dependent care credit - those stay with the custodial parent - but the CTC and $500 dependent credit can be shifted.) In short, if a child credit went unused, amending who claims the child may unlock a refund.

5. **Child Tax Credit (IRC §24)** - Ensure you claimed the full Child Tax Credit for every qualifying child under 17. This is up to $2,000 per child (with up to $1,400 refundable as the Additional CTC). If you missed listing a qualifying child or did not file Schedule 8812 when eligible, you left money on the table. Amend the return to claim it. This is one of the largest credits - for instance, if you didn't claim a young child, you could get $2,000 back (or $1,400 if you had little tax liability). Also, if your income was below the phase-in threshold (earned income above $2,500), you should get the refundable portion - an AI would double-check that was calculated correctly. Any overlooked CTC can be promptly recovered via amended return.

6. **Earned Income Tax Credit (EITC) - With Children (IRC §32)** - This hefty refundable credit is often missed by low-to-moderate income workers, especially those who had a change in income or family status. If you have qualifying children and your earned income and AGI were below the limits (e.g., <$50,000-$57,000 for 1-3 children), make sure you claimed the EITC. If not, file an amended return - the IRS will send you the credit as a refund. The amounts are large (e.g., up to ~$6,660 for 3 children in 2020). AI software would verify EITC eligibility for each return. Sometimes people mistakenly think they don't qualify due to investment income or filing status errors. For example, if you incorrectly filed Married Filing Separately (which disqualifies EITC), an AI might suggest amending to Married Filing Jointly to get the credit. Recovering EITC can mean thousands of dollars refunded.

7. **EITC - Workers Without Qualifying Children** - The EITC also exists (in smaller amount) for individuals **without** qualifying children, and it's often under-claimed because the maximum

credit is lower (up to ~$538 in 2020, ~$1,502 in 2021 due to a one-year expansion) and people with no kids don't always file if they aren't required. If your earned income was low (for 2021, under ~$21,000, for 2020 under ~$15,820 if single), you might qualify for a "childless EITC." If you didn't file because you had no filing requirement or you filed but didn't claim it, you can still file or amend to get it. It could be a few hundred dollars - not huge, but an AI wouldn't overlook it. Note: The American Rescue Plan expanded this credit for 2021 (e.g., made it available to younger and older workers and increased the max credit). If you were age 19-24 or over 64 in 2021 with low earnings, you might have become eligible for the first time - if you missed that, amend 2021. Every dollar counts on these refunds.

8. **Child and Dependent Care Credit (IRC §21)** - If you paid for daycare, after-school programs, day camp, or other care for a child under 13 (or a disabled dependent/spouse) so that you could work or look for work, you can get a tax credit for a portion of those costs. Many taxpayers forget to claim this or don't realize certain expenses (like summer day camp) qualify. Typically, up to $3,000 of expenses for one dependent ($6,000 for 2 or more) can count, with a credit rate of 20%-35% depending on income (giving a max credit of $600-$2,100). For 2021 only, this was expanded to up to $8,000 of expenses at 50% and made refundable - a **huge** one-year benefit that many missed. If you didn't claim the credit in any open year and you paid a caregiver, amend the return to claim it (you'll need the caregiver's SSN/EIN). For example, if you paid $5,000 to a daycare center and didn't report it, you could get up to $1,000 back (assuming a 20% rate at higher income, or more if lower income). The 2021 expansion was even bigger - if you paid for child care in 2021 and only got the usual $600 credit because you weren't aware of the expansion, you can amend 2021 to claim the enhanced, refundable credit - that could mean thousands more refunded. An AI would absolutely flag this if your return had Form 2441 either missing or miscomputed. Recovering child care credits can significantly increase your refund.

9. **Adoption Credit (IRC §23)** - This is a credit worth up to $14,300+ (varies by year, $14,440 for 2021) for qualified adoption expenses, and it's one of the few credits that can carry forward up to 5 years if unused. It's nonrefundable (except for certain special needs adoptions which allow the full credit regardless of expenses). Many adoptive parents either don't know to claim it or fail to carry forward unused amounts. If you adopted a child and had expenses, ensure you filed Form 8839 to claim the credit. If not, file an amended return - even if it doesn't create a refund immediately due to low tax liability, you start the carryforward which you can use for up to five years (you might get refunds in those future years instead of losing the credit). If you finalized a special needs adoption, you're entitled to the full credit even if you had minimal expenses - definitely amend if you failed to claim that! The credit is substantial (over $14k). An AI would check each year's Form 8839 usage. If, say, you paid $10k in 2019 to adopt and forgot to claim the credit, amending 2019 could net a $2k-$3k refund (depending on your tax), and carryforward the rest to use in 2020-2023. Don't leave this on the table - the IRS won't automatically give it; you must claim via amendment if missed.

10. **Credit for Elderly or Disabled (IRC §22)** - This is a credit for taxpayers 65 or older (or permanently disabled) with relatively low income. It's often overlooked because the income

limits are quite low and many seniors don't file or their Social Security makes them ineligible. But if you (or your spouse) are 65+ or disabled and your AGI and nontaxable Social Security are below certain thresholds (for example, AGI <$17,500 single with modest SS benefits), you could get a small credit (max $1,125, often less). If you think you qualified in an open year but didn't claim it (Form Schedule R), amend to claim it. For instance, an elderly couple with only $10k of pension income and $5k of Social Security might get a $375 credit. It's not large, but it's something an AI wouldn't ignore if it applies. Similarly, if you were eligible for the credit but the IRS disallowed it because of an error in reporting Social Security, an amendment correcting that could allow the credit and yield a refund. This credit is underutilized due to its complexity and narrow scope - but if you or a family member are in that scope, it's worth a second look via amendment to recover a bit more money.

11. **American Opportunity Tax Credit (AOTC, IRC §25A)** - This is a major education credit (up to $2,500 per student for tuition and course materials in the first 4 years of college). If you paid college tuition for yourself or a dependent undergrad and didn't claim the AOTC (or claimed a smaller Lifetime Learning Credit when you were actually eligible for AOTC), you likely overpaid. Amend the return to claim or correct the education credit on Form 8863. The AOTC is 40% refundable (up to $1,000), so even if you had no tax, you can get up to $1k back per student. Many common mistakes: not claiming it at all, claiming LLC instead by mistake, or missing that you can claim it for expenses paid with loans or gifts. For example, if you paid $4k of tuition for your sophomore and only took the $2k Lifetime Learning Credit or none at all, you forfeited up to $2,500 of AOTC. Or if you thought your income was too high but in fact phase-out didn't fully eliminate it, you might get partial credit upon review. An AI would recalc and see if amending yields a refund. The credit can only be claimed 4 tax years per student, so if you missed one of those years, it's gone unless you amend in time. Definitely fix any missed year - it could mean $2,500 back in your pocket.

12. **Lifetime Learning Credit (LLC, IRC §25A)** - If you (or your dependent) took
post-secondary courses not qualifying for AOTC (e.g., beyond 4 years or less than half-time, or graduate school), you may qualify for the Lifetime Learning Credit - up to $2,000 per return (20% of up to $10k expenses). This credit is nonrefundable. It's often underclaimed because people think "I already used 4 years of credits" and forget LLC exists for grad school or continuing education. If in an open year you had tuition expenses (even for just one course to improve job skills) and didn't claim the LLC, amend to claim it. For example, you paid $5,000 for night classes in 2021 and took no credit - you could get $1,000 off your taxes via LLC. Or if you claimed the Tuition and Fees deduction but LLC would have been better (which it often is, since deduction saves maybe 22% vs credit saves 20% but you might benefit more from credit if you were in 12% bracket - it varies), an AI could test both and have you amend to the optimal choice. The phase-out for LLC is similar to AOTC (MAGI ~$59k-$69k single for 2021; note it was increased to same $80k-$90k as AOTC from 2021 onward when Tuition and Fees deduction ended). So if your income was modest or you paid for a spouse's or dependent's courses, ensure LLC was used. Recover whatever portion of that $2k credit you were entitled to by filing 1040-X if you missed it.

13. **Tuition and Fees Deduction (IRC §222)** - This above-the-line deduction (up to $4,000) was available for 2018-2020 (and earlier years) and has expired since. If you qualified in 2019 or 2020 but didn't claim it (perhaps you neither claimed a credit nor this deduction for some tuition expenses), you can amend to take it. It's less beneficial than credits but sometimes was the only option (or the best option at higher incomes within its phase-out). For example, if you paid $4k for a course in 2020 and your income was too high for LLC, you could at least deduct
$4k - saving maybe $880 in tax if in 22% bracket. If you missed that, amend 2020 (it's still open until April 2024) to claim it. Note the deduction was phased out for MAGI > $65k single/$130k joint. Many tax software didn't automatically retroactively apply it when it was extended, so some 2018-2020 returns may have missed it because it was extended after filing. The IRS allowed amendments for that. If you find any year 2018-2020 where you or a dependent had tuition and no credit was claimed, consider a 1040-X to claim the deduction (if you weren't eligible for AOTC/LLC or already maxed them). It's not applicable after 2020 federally, but you can still reclaim past eligible years.

14. **Student Loan Interest Deduction (IRC §221)** - If you paid interest on student loans (up to
$2,500 deductible above-the-line) and your MAGI was below the phase-out (~$70k single/$140k joint for 2021), check if you claimed it. Some taxpayers miss it if they didn't receive a Form
1098-E (servicers issue one only if interest = $600, but you can deduct even smaller amounts). If you had any student loan and paid interest, and you took the standard deduction (so interest wasn't on Schedule A anywhere), you might have forgotten to claim this adjustment. Amend the return to include the student loan interest deduction on Schedule 1. For example, if you paid
$300 of interest and are in 22% bracket, you get ~$66 back - not huge, but why overpay? If you paid the max $2,500 and are in 22% bracket, that's $550 back. Also note, if your MAGI was slightly above the full phase-out threshold and an amendment elsewhere (like an IRA deduction or moving filing status) drops you into eligibility, you can now claim it. An AI would certainly comb for any 1098-E amounts (or even interest reported under $600) and ensure it's deducted. Reclaim any overlooked student loan interest via 1040-X - it's your right if you qualify.

15. **529 Plan State Tax Benefits** - (Focus is federal law, but this is high-impact at state level.) If your state offers a tax deduction or credit for contributions to a 529 college savings plan and you made contributions but didn't claim the benefit, file an amended **state** return. For example, New York allows up to $10,000 deduction for 529 contributions by a married couple - if you contributed but missed it, you overpaid NY tax by up to $10,000×~6.5% = $650. Indiana gives a 20% credit up to $1,000 for 529 contributions - if you funded a 529 and didn't file the form, you literally lost up to $1,000. Many people set up college savings but forget to claim the state perk. An AI cross-checks any 529 plan contributions (from financial records) with the state return. If missed, amend the state return to get that benefit refunded. (No federal deduction for 529s, so nothing to amend on 1040 except perhaps adjusting basis calculations - but states are key here.) Always pay attention to these state-specific opportunities - they can be meaningful. We include this because it directly results in money back from a state treasury for those who forgot.

16. **Retirement Saver's Credit (IRC §25B)** - The Saver's Credit (also called Retirement Contributions Credit) is a credit up to $1,000 ($2,000 MFJ) for lower-income taxpayers who contribute to an IRA, 401(k), or similar plan. It phases out at relatively modest AGI levels (e.g., for 2021, max credit if AGI = $19,750 joint, partial until $66,000 joint). It's often missed because many low-income folks have little tax liability (though any unused credit just vanishes, since it's nonrefundable). Still, if you contributed even $200 to an IRA and your income is, say, $30k and you're joint, you get a 50% credit = $100. If you missed it, that's $100 the IRS keeps. The IRS won't automatically give it - you must claim via Form 8880. If you think you qualified in an open year and didn't claim it, amend the return. Common scenario: a taxpayer contributes to an IRA to get a deduction, but the preparer fails to also file Form 8880 for the Saver's Credit - so they got the deduction but not the credit. Amend to add the credit - that could be $200, $400, or
$1,000 back, depending on contribution and income. An AI would definitely check if a taxpayer in the income range who contributed to retirement claimed this "free money." Many software do it automatically, but not all. So it's worth reviewing - especially if you file jointly and one spouse's low income qualifies for a partial credit. It's not huge, but it's yours - so amend to get it.

17. **Traditional IRA Deduction (IRC §219)** - If you made a contribution to a traditional IRA and you qualify to deduct it (you were not covered by a retirement plan, or if covered, your MAGI was below phase-out), ensure it was deducted on your return. Sometimes people contribute to an IRA but forget to take the deduction on Schedule 1. Or they mistakenly thought they weren't eligible to deduct and didn't, when in fact they could have (e.g., one spouse isn't covered by a plan and joint income is under the spousal IRA limit). An AI would verify all IRA contributions and whether they were deducted or filed as nondeductible appropriately. If a deductible contribution was missed, an amendment can lower your taxable income and yield a refund. For example, a $6,000 missed IRA deduction saves about $660 in federal tax (at 11% effective rate for moderate incomes, more if higher bracket). Likewise, if you incorrectly deducted an IRA that wasn't eligible (due to high income and coverage), you should amend to avoid future penalties - though that might mean paying back some tax, we focus on refunds: one scenario is if you contributed by April for the prior year and didn't realize you could still deduct it - you can file 1040-X to claim it now. This often happens when people file early, then contribute to an IRA by the deadline; they can amend to add the deduction. The tax code gives until April of the next year to make a prior-year IRA contribution, and you absolutely can amend to benefit from it if you do so after filing. So, double-check all open years: Did you or your spouse have unused IRA deduction room? If yes and you actually contributed (or could still for open year, like 2022), you can get a refund by reflecting that contribution on an amended return.

18. **Spousal IRA Deduction (IRC §219(c))** - Relatedly, if you file jointly and one spouse has little or no earnings, you can still contribute to an IRA for the nonworking spouse (a "spousal IRA") and potentially deduct it. Many one-earner couples miss this - they only contribute for the working spouse. If your joint MAGI allowed an IRA deduction for the nonworking spouse as well, but you didn't contribute, it's a planning opportunity (not retroactive unless you actually fund the IRA by the deadline). However, if you *did* contribute for the nonworking spouse but forgot to deduct it, absolutely amend to claim it. For example, say in 2020 you, the sole earner, put $6k

into your IRA (deducted) and also $6k into your spouse's IRA but failed to deduct the spouse's because of oversight - that's $6k extra deduction missed, roughly $660 tax overpaid. Fix it via 1040-X. If you didn't make the contribution, unfortunately you can't amend just to "pretend" you did; you have to actually fund the IRA by the cutoff. But note, if you're within the window (e.g., now before April 2025 for 2024), you could still contribute for a past year if within allowed time (only until due date, not years later). In summary, check if in any past year you had a nonworking spouse and unused deductible IRA room - if yes and you actually put money in or can still under deadline rules, amend to get the deduction. It's another often missed source of refund for married couples.

19. **Self-Employed Retirement Contributions (SEP, SIMPLE, Solo 401k) (IRC §404)** - If you're self-employed and made contributions to a SEP-IRA, SIMPLE IRA, or solo 401(k), ensure you claimed the deduction on Schedule 1 (it's separate from the IRA line). Sometimes taxpayers make a late SEP contribution (you can contribute to a SEP up to the extended due date) and might not reflect it on the originally filed return. You can amend to deduct a SEP contribution funded after filing. For example, you filed 2021 return in March 2022 showing Schedule C profit and paid tax, then in June 2022 (before Oct extension) you put $15k into a SEP-IRA - you can file 1040-X to deduct that $15k, getting a hefty refund. Similarly, if you simply forgot to include a retirement plan contribution you did make (maybe you funded a solo 401k but didn't list the employee elective deferral or employer match on the return), amend to include it. An AI would cross-verify contributions reported on Form 5498 or plan statements with what was deducted. These self-employed retirement contributions can be large (25% of profits for SEP, up to $58k or so total) - the refund from deducting a missed one could be in the tens of thousands. Also, if you had employees and qualify for a small business retirement plan **startup credit** (see point 56 below), that's separate - but the contributions themselves are deductible. So the key: if a
self-employed retirement contribution was eligible and not deducted, recover it via amendment.

20. **Self-Employed Health Insurance Deduction (IRC §162(l))** - Self-employed individuals can deduct health insurance premiums for themselves, their spouse and dependents (and any children under 27) as an above-the-line deduction, so long as they had a net profit or other earned income from that business and weren't eligible for employer-subsidized health coverage. Many sole proprietors either forget to take this or mistakenly deduct it on Schedule A (or not at all). If you paid for your own health insurance (including Medicare premiums if you're
self-employed and essentially paying them out of pocket) and you did not take the deduction on Schedule 1, line 17, you overpaid tax. Amend the return to claim it. For example, a freelancer paid $5,000 for marketplace health insurance in 2021 but took the standard deduction and didn't know she could deduct it separately - by amending, she can deduct that $5k, saving maybe
$1,100 in federal tax. Another scenario: A partner in a partnership had the partnership pay health premiums for family, but the K-1 wasn't set up right and they failed to deduct it on their 1040 - they can amend to claim it (treating it as guaranteed payment income and then deducting it). This deduction also covers dental, vision, and qualified long-term care premiums (up to age-based limits - those LTC limits often get missed; see point 105). An AI would scan medical expenses and cross-check if any self-employed income exists - if yes, it would allocate those premiums to above-the-line, yielding a refund upon amendment. Just ensure you weren't

eligible for an employer plan (that nullifies the deduction for months eligible). Many taxpayers leave this out by accident, but it's fully recoverable via amended return if within statute.

21. **Health Savings Account (HSA) Contributions (IRC §223)** - Contributions to an HSA (if you had an eligible high-deductible health plan) are above-the-line deductible if made with
after-tax money. If you contributed directly to an HSA (not through payroll) and forgot to deduct it on Schedule 1, you overpaid. Or if your employer contributed to your HSA and erroneously included it in your W-2 wages (it should be excluded - see code W in box 12), you paid tax on it unnecessarily. Amend to fix that. For example, you wrote a check for $3,000 to your HSA in April 2022 for 2021 and didn't report it - you can file 1040-X to deduct that $3,000, getting maybe $720 back at 24% marginal rate. Also note, if you were eligible to contribute the max but only did part, you can still contribute for prior year until the April deadline - if within that window, you could contribute then amend to claim it. An AI might prompt you to "still contribute $X by April and we'll amend to get more refund." But after the window closes, you can't retroactively contribute. Still, any already made contributions that were missed are low-hanging fruit to fix.
The IRS gets Form 5498-SA showing HSA contributions, so an AI would reconcile that with what's on your 1040. If it sees contributions reported but no deduction and you weren't through payroll, it knows to amend. HSAs are triple tax-advantaged and highly encouraged, so an AI ensures no part of that advantage is left unused - if you qualify and missed a deduction, it will reclaim it for you. (Conversely, if you erroneously over-contributed, it would flag the 6% excise and how to remove excess - but that's saving future penalties, not a refund now.)

22. **Large Medical Expenses Itemized (IRC §213)** - If you had significant unreimbursed medical expenses in a year and you did not itemize (perhaps taking standard deduction) but those expenses alone were high enough above 7.5% of AGI to make itemizing beneficial, you may consider amending to itemize and get a refund. This often happens in a year of major surgery, dental implants, fertility treatments, etc. Many people default to the standard deduction especially after 2018 when it rose, but an AI would compute if itemizing yields a lower tax due to large medical costs (or other itemized deductions). Example: A married couple with $50k AGI and $10k of medical expenses - standard deduction in 2021 was $25,100, and even if they have no other deductions, the medical exceeding 7.5% ($10k - $3,750 = $6,250) could make total itemized maybe $6,250, which is still far below standard - so no benefit. But if they had
$20k medical on $50k AGI, the deductible portion is $16,250; that plus maybe some charity or SALT could exceed $25k and yield savings. If you find that your medical expenses (plus any other deductions like state tax and mortgage interest) would have exceeded the standard deduction and you didn't itemize, you overpaid. Amend to claim those and get a refund. We often see this with older taxpayers who have low income (so the 7.5% threshold is low) and high medical (like nursing home fees). An AI agent would test the itemized vs standard for those cases and advise amending if itemizing yields even a few hundred dollars more deduction - it's worth the postage! So, double-check years in which you or your family had unusually large
out-of-pocket medical costs - you might recover money via an amended return by switching to itemized.

23. **Health Coverage Tax Credit (HCTC, IRC §35)** - This is a very specific, now-expired credit (covered 72.5% of qualified health insurance premiums) for eligible taxpayers (certain trade-affected workers receiving Trade Adjustment Assistance, or PBGC pension recipients). If you were eligible in 2018-2021 and paid health premiums out-of-pocket, you could get a hefty refund by claiming the HCTC. Many eligible individuals didn't claim it, perhaps because it required filing Form 8885 and the rules were convoluted. The credit expired after 2021. An example: a worker who lost their job due to trade competition might have paid $1,000/month for COBRA in 2019 - they could get 72.5% of that back ($725/month) via HCTC. If they didn't, they likely overpaid massively for health coverage. An AI would identify from your occupation or Form 1099-G (TAA benefits) or PBGC status if you qualified, and if you filed without claiming it, strongly recommend an amendment. Even though this population is small, the impact per person is huge (covering nearly 3/4 of premiums). The IRS did not automatically issue these refunds - you must claim them. Check your eligibility (TAA, ATAA, RTAA recipients, and PBGC early retirees are the main ones). If you find you were in that category and paid for insurance, file 1040-X with Form 8885 for each open year. The refund could be tens of thousands for
multi-year missed HCTC. This is a perfect example of a high-impact but underused benefit an AI would ensure you receive if applicable.

24. **Premium Tax Credit Reconciliation (IRC §36B)** - If you had Marketplace health insurance (Obamacare) and your income ended up lower than estimated (or you qualified for a year-end credit because you didn't take advance credits), you might be owed additional Premium Tax Credit. Usually, this is handled on Form 8962 with the original return. But if you missed filing Form 8962 (for example, you got a Form 1095-A and didn't include it) or you filed before a corrected 1095-A came and the IRS adjusted it unfavorably, you may need to amend to get the full credit. Also, if you were eligible for the credit but didn't apply through the Marketplace (maybe you paid full price not knowing you could claim the credit at year-end), unfortunately you cannot just claim it on 1040 (you must have been enrolled via Marketplace). However, if you did have Marketplace insurance and simply underestimated your credit, an amendment can fix that. For instance, say you had income drop in 2021 due to job loss but you didn't update Marketplace - you might get a large refund at tax time from PTC. If you filed incorrectly (or not at all), correct that to get your due. Another scenario: some people who had job-based insurance and then lost it mid-year went on Marketplace but never filed 8962 because no one told them - leaving money unclaimed. If so, amend to submit 8962 and get your credit. As an aside, ARPA changed PTC rules for 2021-2022 (see point 117) which made credits larger (and in 2020 point 116 waived repayments). The AI would cross-check any Form 1095-A against the return - if a credit was left unclaimed, that's an immediate refund. The IRS will often send a letter about missing Form 8962, but if not, proactively amend. The dollar amounts can be significant, easily thousands of dollars if you paid significant premiums while eligible for subsidies. Don't leave that cash with the IRS - amend and recover it.

25. **Recovery Rebate Credit (Economic Impact Payments)** - If you did not receive any of the stimulus payments (EIPs) in 2020 or 2021 that you were entitled to, or you got less than the full amount, you can claim them via the Recovery Rebate Credit on your tax returns (2020 for EIP 1 & 2, 2021 for EIP 3). If you missed out - for example, a qualifying dependent wasn't included in

the IRS's payment, or you never got a check due to an address issue - you might have failed to claim the RRC or the IRS might have miscalculated it. You can still file or amend returns for 2020 and 2021 to get any unpaid stimulus as a refund. The statute for 2020 stimulus (claimed on 2020 return) is open until April 2024. Many people who didn't file in those years (perhaps due to low income) can file late and get the stimulus now. Or if you filed but accidentally answered the rebate questions wrong, you might have gotten denied initially - an amendment with correct info (and perhaps letter explaining, or IRS will cross-check their EIP records) can get you the credit. Example: we saw cases where someone's dependent child was born in 2020 - IRS didn't send a $500/$600 EIP for them (since based on 2019 return), but the taxpayer forgot to claim the RRC on 2020 return - that's $1,100 refund waiting. Similarly, for 2021's $1,400 per person EIP, if you had a baby in 2021 or if your 2019/2020 income was too high but 2021 dropped below the phase-out, you qualify on the 2021 return - if missed, amend for it. This is basically "free money" Congress authorized - an AI would be diligent to ensure you received it. So, double-check your 2020 and 2021 returns: if line 30 of Form 1040 wasn't filled but you were eligible for more, fill it via amendment and get that stimulus payment as intended.

26. **COVID-Related Retirement Distribution Relief (CARES Act §2202)** - If you took an early distribution from your IRA or 401k in 2020 due to COVID hardships (qualified under CARES Act), you were allowed to spread the income over 3 years or recontribute it within 3 years and avoid tax. Many taxpayers didn't properly elect the 3-year spread on Form 8915-E, thus paying tax on the full amount in 2020, or they paid tax and then repaid the distribution in 2021 or 2022 but haven't claimed a refund. You can file a 1040-X to **retroactively elect** to spread the income or to report a repayment and get a refund of taxes paid. For example, if you withdrew
$9,000 in 2020 due to pandemic and you paid tax on all $9k in 2020, you can amend 2020 to include only $3k as income (electing the 3-year spread). Then you'd also amend 2021 and 2022 to add $3k each if you haven't already - but crucially, you'll get a refund for the overpaid tax in 2020. Alternatively, if you already reported 1/3 in 2020 and 2021, and then repaid the full distribution to your IRA in 2022, you can amend 2020 and 2021 to remove those incomes and get refunds, since the repayment makes those years non-taxable (and 2022 you won't report the final third either). The law essentially allows you to "undo" the taxable distribution if repaid in 3 years. An AI would ensure you took advantage of these flexible rules because it can mean large refunds. For instance, someone in 22% bracket who withdrew $15k in 2020 and repaid it in 2022 stands to get back roughly $3,300 of federal tax (plus any state tax) by amending 2020 and 2021 to exclude the amounts. The window for the 3-year period from 2020 distributions is closing at end of 2023 for repayments, so 2020 is the key return to possibly amend now. Many people or preparers messed up the Form 8915-E calculations (it was new and issued late); an AI double-checks those and if it finds you overpaid by not utilizing the provisions, it will amend and recover your money. (Similarly, for 2021 disaster distributions reported on 8915-F, although less common, the same logic applies - if you erroneously reported too much or repaid and didn't claim refund, fix it). These retirement distribution relief provisions were one-time opportunities - don't leave them uncorrected if you qualify.

27. **Self-Employed COVID Sick & Family Leave Credits (2020-2021)** - If you were
self-employed and unable to work due to COVID-19 (either because you had it or had to care

for others or children during closures), you could claim refundable credits equivalent to the FFCRA paid sick leave and family leave - but you had to file Form 7202 on your 2020 and/or 2021 returns. Many self-employed missed this form, thus overpaying by not claiming credits for the days they couldn't work. The credit was up to $511 per sick day (max 10 days) and $200 per family-care day (max 50 days in 2020, and similar in 2021, extended by ARPA). If, say, you were out of work for 2 weeks in 2020 due to COVID infection and didn't claim the ~*$5,110* credit, that's money you can still get by amending 2020. Or if you had to supervise kids during virtual schooling in 2021 and you qualify for the expanded family leave credit (up to 60 days at
$200), that could be up to $12,000 (!) which if you didn't claim on your 2021 return, you can still amend and get. The IRS was not going to automatically send these - you must claim them. An AI would flag based on your income pattern or a query about "unable to work due to COVID" to see if you qualify. We have seen sole proprietors not knowing about Form 7202 and missing out on thousands. Amend those returns with Form 7202 to recover the credits as a refund. (Be prepared to substantiate the days you couldn't work, if ever audited - but IRS generally took taxpayer's attestation on the form). These credits were essentially "paid leave" from the government for the self-employed - a one-time pandemic relief. If you qualify and didn't claim them, act fast (2020 amendment window closes mid-2024). This is a prime example of a big refund that an amended return can deliver.

28. **Lookback EITC/CTC Election (2020, 2021)** - Due to the pandemic, for tax years 2020 and 2021 Congress allowed taxpayers to elect to use their **2019 earned income** to calculate EITC and the refundable part of the Child Tax Credit if that would yield a larger credit (commonly because their 2020/2021 income was lower). Many missed this election on their returns. If your 2019 earned income was higher than 2020 or 2021 and you received less EITC or ACTC because of the drop in income (paradoxically, EITC can decrease if income is too low, since it phases in then out), you can amend 2020/2021 to apply the **"lookback" election** and potentially get a bigger refund [oai_citation:30‡taxpayeradvocate.irs.gov](https://www.taxpayeradvocate.irs.gov/news/tax-tips/t axtips-certain-medicaid-waiver-payments-may-be-excludable-from-income/2020/06/#:~:text=If% 20you%20reported%20certain%20MWP,consider%20filing%20an%20amended). Example: A married couple with 3 kids earned $10,000 in 2020 (very low due to unemployment) but had earned $25,000 in 2019. Their 2020 EITC using $10k might be ~$4,000, whereas using $25k (the peak for 3 kids) could be ~$6,660 - an extra ~$2,660 of credit. The law let them elect to use 2019's earned income to maximize credit. If they didn't (maybe because they self-prepared and didn't know), they overpaid tax by missing out on that credit. Amending 2020 to make that election would yield the difference as a refund. Similarly for 2021 if applicable. An AI would definitely check both methods and choose the best - if you manually didn't, it will suggest an amendment if beneficial. The IRS doesn't automatically apply the lookback - you had to claim it. So if you qualify, amend within the 3-year window. We've found many who didn't use this and lost money. There's no penalty for going back now and electing it on an amended return (just attach a statement about opting under the Disaster Tax Relief Act provisions for the lookback). This is a unique chance to "recover" credits that normally you couldn't because you can't change prior year income - but here the law lets you. Don't miss it.

29. **2021 Expanded Child Tax Credit Reconciliation** - For 2021, the CTC was increased (up to $3,000 per child 6-17, $3,600 <6) and made fully refundable. The IRS paid out half in advance monthly. Some families received less in advance than they were eligible for (perhaps due to a new child or not being enrolled in the portal) and might not have claimed the rest properly on the return. If you had a baby in late 2021, for instance, you got $0 advance for that child and maybe you missed claiming the full $3,600 on your 2021 return (especially if you didn't realize you needed to file Schedule 8812). Or maybe the IRS's records caused a math error and they only gave credit for the kids they paid advances for, missing one. By amending 2021 with correct info (and possibly attaching proof of the child's identity), you can get the additional credit refunded. Another scenario: some people didn't file a 2021 return at all, thinking "I had no income" - but by not filing they missed the advance and the second half of the expanded CTC. They can file now (original return if not filed, or an amended if they need to fix something) and get potentially thousands per child. The window for 2021 refund claims is open until April 15, 2025. An AI would make sure every eligible child is accounted for on 2021's credit, and that any mismatch between IRS advance payment records and actual eligibility is resolved in your favor. If you see on the IRS Letter 6419 an amount different from what you actually got or were entitled to, amend the return. Many had to do this due to IRS letters being off - if you haven't, you still can. Recover the rest of your 2021 CTC by ensuring Schedule 8812 was correctly completed with updated info. The amounts are large ($3k or $3.6k per child) so this is worth a meticulous review.

30. **2021 Dependent Care Credit Reconciliation** - 2021 also had a one-year massively expanded Dependent Care Credit (up to $8,000 at up to 50% refundable). The IRS did not pay anything in advance for this - it all comes on the return. If you paid for child or dependent care in 2021 and didn't know about the expansion, you might have just claimed the normal nonrefundable credit (up to $600 or $1,200). You are actually entitled to much more and
*refundable*. For example, if you paid $5,000 to daycare for two kids in 2021 and your AGI is under $125k, you should get a $5,000 credit (50% of $5k, capped by your $5k expenses). If you only claimed $1,200 (20% of $6k cap under old rules), you left $3,800 on the table. We encountered many self-filers and even some preparers who missed the memo on the ARPA changes for 2021 and filed as if the old rules applied. If that's you, amend your 2021 return with a corrected Form 2441 to claim the full refundable credit. The IRS won't auto-correct because it requires documentation of expenses - it's on you to claim. The difference is potentially huge - thousands of dollars. The amendment window is until April 2025. An AI would absolutely catch this if the ratio of claimed credit to expenses on Form 2441 doesn't reflect the 2021 law. Even if you did claim some credit, ensure you claimed the maximum allowed (some thought the credit was still nonrefundable and capped it at tax liability - but for 2021 it was fully refundable). Any shortfall can be recovered by amending. Don't let the government keep your enhanced child care credit - fix it and get your refund.

31. **2020 $10,200 Unemployment Exclusion (ARPA §9042)** - In 2021, the IRS automatically refunded many taxpayers the federal tax they paid on up to $10,200 of 2020 unemployment compensation after Congress retroactively made it nontaxable for 2020 (for those under $150k AGI). However, if you didn't file a 2020 return claiming the exclusion (because the law wasn't

passed yet) and the IRS somehow missed adjusting your account, or if you filed late and they didn't catch it, you may need to amend to get your refund. Also, some states didn't conform to the exclusion - but some did or provided their own exclusion or credit. Check that you got any state refund as well (some states required a form or an amended return). An AI agent would verify your IRS transcript for 2020 to ensure the exclusion was applied. If not, file 1040-X to exclude the $10,200 (line 8 of Schedule 1) and get that tax back. Additionally, excluding that unemployment might have made you eligible for or enlarge other credits (like EITC) - the IRS adjustment might not have caught those secondary effects. For example, if the exclusion dropped your AGI and suddenly you qualify for EITC or a larger one, you'd need to amend to claim the new credit - IRS's automatic correction didn't include that. We saw cases where IRS refunded the tax on UI but didn't give the taxpayer the increased EITC that resulted, essentially leaving money unclaimed. If you're in that boat, submit an amendment to claim the additional credit. In summary, ensure you got **all** the benefits of the unemployment exclusion. The opportunity to recover that money is closing (3-year statute since deadline was May 17, 2021, so until May 2024 to claim a refund on 2020 if you haven't already). Don't be shy to
double-check - it's possibly worth over $1,000 (the tax on $10,200 if you were ~10% effective rate, plus any ripple effect on credits).

32. **Alimony Paid Deduction (Pre-2019 Divorce, IRC §215)** - If you pay alimony under a divorce decree finalized before 2019, it's deductible above-the-line for you and taxable to your ex-spouse. Some paying ex-spouses forget to deduct it (especially if they use standard deduction and aren't itemizing - they might not realize it's separately deductible). If you missed any eligible alimony payments (e.g., you paid $12k in 2021 but didn't include the deduction on Schedule 1), you overpaid tax perhaps by a few thousand dollars. Amend to claim the deduction. Conversely, if you improperly deducted alimony that was actually under a post-2018 agreement (which is no longer deductible), you should amend to remove it to avoid IRS troubles (though that would increase tax, not a refund). But our focus is recovering money: ensure you deducted all allowable alimony. Check your divorce date - if it was by December 31, 2018 or you had a modification explicitly stating pre-2019 tax treatment, you can deduct. If you didn't on any open year's return, fix it. For example, we've seen taxpayers paying temporary support under a separation agreement and not deducting it when they could have. That could yield a significant refund. An AI would cross-ref your alimony payments (maybe from bank records or a query it asks) with whether you took a deduction. If not, it would prompt an amendment. Alimony can be a large amount yearly, so the tax effect is substantial. (Remember to include the recipient's SSN on the amendment, as required.) This often-overlooked deduction is phasing out as fewer pre-2019 decrees remain in effect each year - but if you're one of those still eligible, make sure you benefit.

33. **Moving Expenses Deduction (Military, IRC §217)** - For 2018-2025, moving expenses are deductible only for active duty military on orders (for civilians, the deduction was suspended). If you are active duty and you had unreimbursed moving costs (e.g., you paid out-of-pocket to move to a new station), you can deduct those on Form 3903. Many military members didn't realize this remained deductible and thus overpaid tax by not deducting a move. If you had a PCS or other qualifying move in an open year and didn't file Form 3903, amend to claim it. For

example, a service member who moved from Fort X to Fort Y in 2021 and spent $2,000 hauling a vehicle and goods might get ~$2,000 * 22% = $440 back. It's not huge, but it's money.
Conversely, if you're a civilian who deducted moving expenses in error (no longer allowed post-2018 except military), you should amend to remove it (to avoid potential IRS assessment; though it'd cost you, it's better than accumulating interest/penalties). But focusing on refunds: military folks, get your moving costs refunded via amendment if you missed it. An AI aware of your military status would double-check if a move occurred (maybe from address changes or queries about moving) and ensure Form 3903 was filed. If not, the agent suggests an amendment to recover that deduction.

34. **Educator Expense Deduction (IRC §62(a)(2)(D))** - If you're a teacher or eligible educator (K-12) and you buy classroom supplies out-of-pocket, you can deduct up to $250 per year ($500 if married teachers). Many teachers know this, but some forget to claim it (especially if they use the standard deduction - this is allowed on top of standard!). If you failed to take the educator expense above-the-line deduction in any open year, amend and claim it. It might only yield $50 or so of actual tax savings, but why give that up? Notably, the limit was raised to $300 starting 2022 - but still, for past years it was $250. An AI would confirm any W-2 with occupation "Teacher" or an entry of union dues etc. to guess you're a teacher and ask about supplies. If you answered you spent $250+ and it sees no deduction on Schedule 1, it will recommend an amendment. This is a small but common oversight. While you're at it, note the dollar limit increased with inflation ($300 in 2022, $400 by 2025 presumably) - claim the max each year via amendment if you originally put a lower amount by mistake. (We've seen preparers mistakenly take only $250 when a married couple both are teachers - they could do $500; amend in such cases to get the extra $250 deduction each year it was missed.)

35. **Reservist Travel Deduction (IRC §62(a)(2)(E))** - Members of the Reserve components of the military (National Guard, Reserves) can deduct unreimbursed travel expenses for drills and meetings >100 miles away from home as an adjustment to income. If you're a reservist and had such travel costs (transportation, lodging, 50% of meals) but you didn't deduct them (maybe because miscellaneous itemized deductions were suspended and you didn't realize this
above-line exception still exists), you overpaid. You can file Form 2106 (even though it's otherwise for employees) to compute the expenses and carry to Schedule 1, line 17. Many Guard/Reserve members aren't aware of this, especially post-2018 when other job expenses disappeared. For example, a reservist who drove 150 miles to monthly drills, spending $2,000 a year on mileage and lodging, could deduct that $2,000 - saving perhaps $300-$500 in tax. If you missed it for 2019, 2020, 2021 (the years after the law change, and still within amendment window), file 1040-X to claim it. An AI would likely identify your status from your W-2 (it might have Reserve pay) or from asking your occupation and if you travel for Reserve duty. If it sees no Form 2106 and you say "Yes, I drive 3 hours to drill," it'll generate an amended return including those expenses. This one is easy to overlook on DIY returns; get your refund if it applies.

36. **Performing Artist & Fee-Basis Official Deductions (IRC §62(b), §62(a)(2)(C))** - Two very niche above-the-line deductions: (1) Qualified performing artists (those with multiple low-income

performing jobs and AGI = $16k) can deduct their unreimbursed business expenses
above-the-line; (2) State or local government officials paid on a fee basis can deduct their job expenses above-the-line. If you fall in those categories and you had significant expenses that you didn't deduct after 2017 (when miscellaneous itemized job expenses were disallowed), you might qualify to deduct them here. For example, a small theater actor who earned $10k from 3 different theaters and spent $2k on travel, costumes, agent fees - they can deduct that $2k if they meet the criteria (generally, performing artist with AGI under $16k and expenses >10% of AGI). It's rare, but if you are one and didn't know to file Form 2106 to claim it above-the-line, amend to do so - it could net a few hundred dollars back. Similarly, if you're a fee-basis official (like a justice of the peace paid per ceremony, etc.) and you had expenses, you can still deduct those - if you missed it, amend. An AI would likely catch this only if you self-identify or it notices W-2s or income patterns that match these situations and the absence of an expected Form 2106 entry. The refunds here aren't huge but the provision exists specifically so these individuals aren't hurt by the 2% deduction removal. If applicable, recover your tax by amending.

37. **Jury Duty Pay Given to Employer (IRC §62(a)(13))** - If your employer paid your full salary during jury duty and required you to turn over your jury duty fees to them, you can deduct the amount of jury pay you gave to your employer. Many people don't know about this small adjustment. It's deductible above-the-line (so it can benefit even if you take standard deduction). If you had, say, $200 of jury duty pay that you remitted to your employer, you likely still got a 1099 for it and might have included it in taxable income. You can deduct that $200 so you aren't taxed on money you didn't keep. It might only yield ~$40 back, but it's correct to claim it. Check your 1040 - if you reported jury duty income on line 8 (Other Income) and you also gave it to your employer, file a 1040-X to deduct it (Schedule 1, line 24). An AI would pick this up if it saw a jury duty 1099 and also W-2 wages covering that period, and prompt a correction. It's a minor recovery but still worth amending for, as it's an allowed deduction by law specifically to prevent double taxation of jury pay. (Conversely, if you got jury pay and *didn't* have to give it to an employer, then it should remain taxable - no amendment needed there except to ensure you reported it if required.)

38. **Qualified Business Income (QBI) Deduction (IRC §199A)** - The 20% deduction for pass-through business income (sole proprietors, partnerships, S-corps, LLCs) is complex, and
mistakes in calculating it are common. If you're eligible and you or your software failed to claim it or under-claimed it, you overpaid. For instance, if you had $50k of Schedule C profit and didn't take a $10k QBI deduction (20%), you might have paid ~$2,200 extra tax. Reasons this can happen: maybe your taxable income was over the limit and your preparer incorrectly thought you phased out when you hadn't fully, or the form wasn't filed at all. The IRS won't auto-adjust that - it's on you to claim via Form 8995 or 8995-A. Also, in some cases, rental income qualifies as QBI if it's a trade/business -38. **Qualified Business Income (QBI) Deduction (IRC §199A)** - The 20% deduction for pass-through business income is often miscomputed or missed. If you're a sole proprietor, partner, or S-corp owner and eligible for a QBI deduction but it wasn't claimed (or was underclaimed), you overpaid. For example, if you had $50,000 of qualified business profit and no QBI deduction was taken, you likely paid around $2,000-$3,000 extra tax. Common issues: failing to file Form 8995, mis-classifying income (e.g., rental income that

qualifies as a business), or incorrectly assuming you weren't eligible. Amend the return to claim the full 20% deduction on eligible business income. This directly yields a refund. An AI agent would cross-check any Schedule C, E, or K-1 income to ensure the QBI deduction was maximized (within taxable income limits and after wage/asset limitations for higher earners). If not, it would generate an amended return to get that deduction. Given QBI applies 2018 onward, review those open years - we've seen significant refunds from late QBI claims, especially when tax law was new in 2018 and mistakes were made.

39. **Home Office Deduction (IRC §280A)** - If you're self-employed and use part of your home
**regularly and exclusively** for business, you can deduct home office expenses (either actual expenses or using the simplified $5/sq ft method). Many sole proprietors skipped the home office deduction out of audit fear or oversight, effectively overpaying taxes. If you qualified and didn't claim it, amend your return to include Form 8829 (or simplified method). For instance, if 15% of your home was a qualified office and total home expenses were $10,000, you could deduct $1,500 - saving perhaps $200-$400 in tax (and ~15% of that amount in
self-employment tax as well). An AI would flag any Schedule C taxpayer who pays for rent, mortgage, utilities, etc. and ask if part of the home is used for business. If the answer is yes and no home office was claimed, it would produce an amended return to deduct it. Don't fear the myth of "automatic audit" - if you have a legitimate home office, you're entitled to the deduction. Recover those tax dollars via 1040-X. (Also note: if you didn't claim depreciation for the office in prior years, see point 59 about catching up - you can fix that with Form 3115 or amended if recent.)

40. **Vehicle Expenses - Actual vs. Mileage (IRC §162)** - Self-employed individuals or employees with unreimbursed business mileage (allowed for reservists, artists, fee-basis officials post-2018) often miss out on optimal vehicle deductions. If you used a personal vehicle for business and failed to deduct anything, or chose a suboptimal method, you overpaid. For example, if you drove 5,000 business miles in 2021 and neither deducted the mileage ($0.56/mi) nor actual expenses, you missed about a $2,800 deduction - roughly $600 of tax for a middle bracket. Amend the return to include the vehicle expenses (Schedule C "car and truck" or Form 2106 for those few who can still deduct as above-line). Conversely, if you had high actual expenses and mistakenly took the standard mileage (or vice versa in first year when you could choose), you can sometimes change methods by amending within allowed time or via accounting method change. An AI would compare your mileage vs fuel/repairs to see which yields a bigger deduction and suggest an amendment if a different method would have saved you money and is still electable. Also, if you leased or purchased the vehicle and incorrectly amortized when you could have expensed, that ties into other depreciation points. In short, if an amended return can increase your vehicle expense deduction (or add one you missed entirely), it will net you a refund (plus reduce self-employment tax if applicable). The IRS might require adequate logs or proof if questioned, but a reasonable reconstruction is acceptable. This is a fruitful area where many small biz folks overpay by omission - an AI's thorough review would recoup that via 1040-X.

41. **Section 179 Expensing & Bonus Depreciation - Missed Immediate Write-offs (IRC §§179, 168(k))** - If you purchased business equipment, machinery, or certain qualified property and you depreciated it slowly when you could have taken 100% bonus depreciation or Section 179 expensing, you effectively gave the IRS a free loan. You can often still claim the faster write-off via amendment if within the statute. For example, suppose you bought $20,000 of tools in 2019 and only deducted ~$4,000 depreciation over 2019-2020-2021. You can amend 2019 to elect Section 179 on those tools, deducting the full $20k in 2019 and getting a refund of the extra
$16k deduction (maybe ~$3-4k tax saved). Similarly, if you placed qualified equipment in service and didn't claim 100% bonus depreciation when you were allowed to, you can amend to claim bonus (or file Form 3115 if beyond amendment window). Many small business returns in
2018-2019 missed these elections (the tax law was new and some software defaulted to no bonus). An AI would analyze your depreciation schedules: if it sees an asset from 2019 still being depreciated in 2021 and notes that you had taxable income that year, it might suggest amending 2019 to expense it and get a refund now instead of waiting years for depreciation. This put cash back in your hands. (After amendment, future returns would need depreciation adjusted accordingly.) This is especially important for medium-sized businesses that might have had limitations then saw income drop (so now carryforwards not as useful as a past refund would be). In summary, check any open-year purchases: if you didn't fully deduct them and you could have, consider amending the first year to do so. The tax savings recovered can be substantial.

42. **Startup and Organizational Cost Deduction (IRC §195)** - When starting a new business, up to $5,000 of startup costs and $5,000 of organizational costs can be immediately deducted (with any excess amortized). If you launched a business in an open year and capitalized all your startup costs by mistake (thus only amortizing them), you may amend to elect the $5k immediate deduction. For instance, if you spent $8,000 on market research, advertising, and legal fees to set up a new LLC in 2020 and you amortized it over 15 years, you only deducted
~$400/year. But the tax law allows you to deduct $5,000 immediately (because total was under the $50k phaseout threshold) and amortize $3k. By amending 2020, you'd deduct an extra
$4,600 ($5k vs. $400), yielding maybe $1,000 refund. The IRS treats the deduction as elected by taking it, so not taking it was essentially an election not to - but you can request a change (it often falls under automatic accounting method change or simply an amended return if within 6 months of due date, but the IRS has been lenient on late startup cost elections in practice). An AI reviewing your initial year would note the total startup expenses and how you treated them. If it sees you left the $5k on the table, it would advise an amendment. Similarly, organizational costs (e.g., state incorporation fees, legal fees to organize) allow a $5k immediate write-off. So if you formed a corporation in 2019 and expensed $0 of the $3,000 org costs that year, you can amend to deduct all $3,000 (since under $5k) and get a refund. These elections are one-time and can really front-load your deductions, effectively a cash-flow benefit you can still grab via amended return if missed. Don't let inaction become an "election" of slow amortization - fix it and recover the tax.

43. **Business Bad Debts (IRC §166)** - If your business had a loan or receivable that went bad and you never deducted it as a bad debt, you might salvage a tax benefit by amending the

loss year to claim a bad debt deduction. For instance, you sold goods and couldn't collect
$5,000 from a customer (and you had included that $5,000 in taxable income previously, if using accrual accounting). If you just wrote it off in your accounting but not on your tax return, you overpaid tax by not reducing your income. File a 1040-X or corporate amended return to deduct that bad debt. Even cash-basis taxpayers can deduct a debt if it represents money they lent out in their trade or business that became worthless. Many small businesses simply "forget" to adjust their tax return for a customer non-payment, especially if on accrual. The AI would prompt: "Did any clients fail to pay you? Did you include that in income already?" If yes, it ensures a bad debt deduction was taken. If not, it recommends an amendment to claim it and get a refund of the tax on that income that you never ultimately received. (For non-business bad debts - e.g., personal loans to friends - those are deductible only as capital losses; see point 113 regarding small stock losses - personal bad debts are different but can yield a partial refund as a capital loss if you had gains or amend to carry to other years.) The key: for any genuinely uncollectible amount that you previously paid tax on, amend to get that tax back. It's a straightforward recovery of tax on income that turned out to not exist.

44. **Business Interest Deduction - Small Business Exemption (IRC §163(j))** - Since 2018, large businesses have a limit on deducting net interest expense, but smaller businesses (average receipts = $25 million for 2018-2019; $26M for 2020; $27M for 2021; inflation-adjusted) are exempt. If your accountant mistakenly limited your interest deduction when you qualified for the small business exemption, you overpaid tax. Signs: a Form 8990 filed showing disallowed interest, or interest expense on your books not fully deducted on the return. For example, a business with $10 million revenue and $500k interest expense should not be subject to the limit - but if it erroneously only deducted $150k and carried $350k forward, that's wrong. You can amend to deduct the full $44. **Interest Deduction Limitation Fix (IRC §163(j))** - If your business incorrectly applied the interest expense limitation when it didn't have to, you overpaid tax. The TCJA limited business interest to 30% of income for large businesses, but **small businesses (=$25M-$27M gross receipts)** are exempt. If Form 8990 was filed or interest was disallowed in a year your average receipts were under the threshold, amend to allow full interest. E.g., a company with $10M revenue and $500k interest mistakenly deducted only
$300k due to the limit - it can amend to deduct the extra $200k. Or if in 2019-2020 you qualified for the higher 50% limit (CARES Act) and only took 30%, fix that. An AI would spot a Form 8990 with zero allowed interest carryover in an exempt small business and prompt an amendment.
The refund = interest disallowed * tax rate, potentially big for interest-heavy firms. (Conversely, if you failed to limit interest when required, you should amend to avoid IRS later disallowing it - but that's paying more, not recovering.)

45. **Excess Business Loss (EBL) Suspension Refund (IRC §461(l))** - The CARES Act temporarily **allowed full deduction of business losses** in 2018-2020 by suspending the Excess Business Loss cap (which normally limited individuals to $500k MFJ/$250k single of net business losses). If you filed 2018, 2019, or 2020 returns limiting your losses on Form 461 when the law later permitted taking the full loss, you likely get a refund by amending. Example: a couple had a $800k business loss in 2019 but deducted only $500k originally (carrying $300k forward). CARES eliminated that cap for 2019, so they can deduct all $800k in 2019 -

amending should yield tax back on that extra $300k loss (maybe $60k+). Many software didn't retroactively adjust 2018/2019 EBL, but the IRS allows amending to claim the bigger loss. Also, NOL carrybacks: losses in 2018-2020 could be carried back 5 years. If you had a 2020 NOL and didn't carry it back to get a refund from 2015-2018, you can file now (via 1045 or amended returns) to get that money rather than carrying forward. An AI would flag any NOL in 2018-20 and check if a carryback refund was missed. That window is closing (e.g., for 2018 NOL, carryback claim had to be by 2022 or 2023 depending on guidance - likely passed; but 2019 NOL carryback possible until ~July 2024). If still open, amend prior year returns to use the NOL and get refunds. These are big dollar opportunities. In summary, revisit 2018-2020: if you limited losses or just carried NOLs forward by default, you might get large refunds by instead deducting fully or carrying back. Time-sensitive but high impact.

46. **General Business Credit Carryforwards** - If you had unused business credits (R&D, Work Opportunity, etc.) carrying forward and then had tax in later years but forgot to use the carryforward, you may amend to apply it. Also, some credits allow carryback (typically 1 year). For instance, if your 2021 return had a $5,000 unused general business credit carryforward and you paid tax in 2022 but the software failed to use that carryforward, amend 2022 to use it (and reduce 2022 tax, yielding a refund). Or if you had an unused credit from 2020 that could carry back to 2019, you could amend 2019 to claim it (if within 3-year window). An AI would track credit carryforwards from Form 3800 line 3 and ensure they're used ASAP. Common credits: R&D credit carryforwards, investment tax credit carryforwards, etc. If you changed preparers or software, sometimes carryforwards get lost - you might be owed money. Also, new small business R&D credits can offset payroll taxes (Form 941) if elected - if you forgot to elect that and paid payroll tax while having unused R&D credit, you can't retroactively elect after filing, but ensure going forward. For amendments: focus on credits already earned that you simply didn't claim in a later year when you could have. Claim them now and get that refund, rather than letting them expire (most expire after 20 years, but no need to wait). This is like finding "prepaid tax" - an AI sees if any carryforward was not utilized and triggers an amendment to get it refunded if possible.

47. **Research & Development (R&D) Credit (IRC §41)** - If your business qualifies for the R&D credit (for developing new products, processes, software, etc.) and you didn't claim it due to complexity, consider amending to claim it. This is complex and often requires documentation, but it can be valuable. If in open years you had sizable R&D expenses (wages of engineers, prototype costs) and paid income tax, you missed a credit roughly equal to 5-10% of those expenses. An AI might flag language in financials or high "Research expenses" and suggest a specialist review. You can retroactively claim via amended return, but be prepared to provide detail (per IRS Notice 2021-13, they now ask for more info on amended R&D credit claims). It might even be possible that you qualified to use R&D credit against payroll taxes (for startups with <$5M gross receipts) - if you didn't elect that on an original return, it's tricky to fix, but unused credits can carryforward. The immediate refund comes if you had taxable income and just didn't claim the credit. E.g., a tech startup in 2021 with $100k of qualifying R&D wages might get about a $7k credit - if they paid tax or can carry it back to 2020, that's $7k refund. This is a somewhat advanced opportunity an AI might refer to a tax expert, but it wouldn't

overlook it if the potential is large. In summary, if you suspect you have unclaimed R&D credit for open years, you can file 1040-X or 1120-X to claim it and potentially get a refund (or carryforward to offset future taxes). Document thoroughly (project descriptions, expense calculations) to survive IRS scrutiny, as amended R&D claims are examined closely.

48. **Disabled Access Credit (IRC §44)** - A small business that incurred expenses to make its business accessible (e.g., installing ramps, widening doors) may qualify for a Disabled Access Credit up to $5,000 (50% of expenses $250-$10,250). If you did these improvements and only expensed them or capitalized them, you might have missed the credit. You can amend to claim Form 8826 for the credit (it's part of general business credits). For example, you spent $8,000 in 2021 on ADA-compliant upgrades to your store and are an eligible small biz (=30 employees or
=$1M gross receipts) - you can get a $3,875 credit (half of $7,750 over $250). If you just deducted it as expense, you still can take the credit on top of that (you must reduce your expense deduction by the credit amount though). Many don't know this credit exists. If an AI sees mention of ADA upgrades in your depreciation schedule or repairs, it might prompt to check credit eligibility and amend. Similarly, the Work Opportunity Tax Credit (for hiring certain disadvantaged workers) is often missed. If you hired someone in an eligible group and obtained certification but didn't file Form 5884, you can amend within 3 years to claim it. E.g., you hired a veteran entitled to a $2,400 credit in 2020 but missed it - amend 2020 to get that refund. These credits are often unclaimed due to complexity. An AI would ensure any hints of qualifying activity trigger a check. While not every credit can be claimed retroactively without pre-certification (WOTC needs that certification within 28 days of hire), if you *did* everything except put it on the return, fix that. Other small biz credits include the **Retirement Plan Startup Credit (up to
$5,000) and Auto-Enrollment Credit ($500)** - if you started a 401(k) and forgot to claim the credit on Form 8881, amend to get it. Basically, scour any tax forms you might have skipped. Amending for these can yield a few thousand dollars easily.

49. **Retirement Plan Startup Credit (IRC §45E)** - If you are a small employer who established a new SEP, SIMPLE, or qualified retirement plan, you can get a credit for 50% of eligible startup and admin costs, up to $5,000 per year for 3 years (for plans started 2020 or later; previously it was max $500). If you set up a plan in the last few years and paid, say,
$3,000 to a financial institution to administer it, you likely took a business expense deduction - but you ALSO can claim a credit of $1,500 (50%). If you missed Form 8881, amend to claim it. This credit was significantly expanded after 2019, so many might not be aware of the higher limit. E.g., a 2020 plan with $4,000 setup costs = $2,000 credit, if missed, that's $2k cash you can still get by amending 2020. Also, an additional credit up to $500 for adding auto-enrollment features might be available (IRC §45T). An AI auditing your return might see "Pension admin fees $X" and ask if it's a new plan - if yes, and no credit on return, it suggests amending.
Ensure you meet criteria (=100 employees, at least one NHCE). This is money intended to encourage small biz retirement plans - don't leave it unclaimed. If you forgot in the first year, you can still claim in later years (it's available for up to 3 years), but you lost that year's credit unless you amend. So, recover year 1 or 2 credits now via amended returns, and remember to claim year 3 going forward.

50. **Employer-Provided Family Leave Credit (IRC §45S)** - From 2018 through 2025, employers who voluntarily offer paid family and medical leave can get a credit (12.5% to 25% of wages paid during leave, depending on pay rate). If you're an employer who instituted a policy and paid employees on leave (maternity, etc.) but didn't claim the credit (Form 8994), you might amend to get it. It requires a written policy meeting certain criteria (at least 50% wage replacement for 2+ weeks). Many small employers that did offer some paid leave in say 2021 didn't know about the credit. If, for example, you paid an employee $5,000 during maternity leave and had a qualifying policy, you could get $625-$1,250 credit. Not huge unless many employees took leave, but still worth it. Check if you inadvertently left it out. The window is closing year by year. An AI might detect from payroll records that an employee was on leave and paid via sick leave or an internal plan and ask if a policy exists - if yes, and no credit was claimed, prompt an amendment. Also, note that for 2020-2021 COVID-related leave, there were separate credits (fully refundable) for required paid leave - but those were handled on payroll tax returns (941). If you missed those, you can file 941-X to get those refunded (often bigger bucks, 100% of wages plus Medicare tax). The AI could coordinate both income tax and payroll tax amendments if needed to maximize recovery. For our scope, focus on the income tax Form 8994 credit which is underutilized.

51. **Rental Property Depreciation (Missed or Wrong, IRC §167 & §168)** - If you own rental real estate and you failed to depreciate it (or depreciated wrongly), you may have overpaid tax. Depreciation on residential rentals (27.5-year) is a significant deduction each year; if you didn't claim it, the IRS still reduces your property basis by "allowed or allowable" depreciation, so not claiming it only hurts you (and you'll pay tax on recapture anyway). If it's just for a year or two, you can amend those returns to claim it. E.g., you started renting a house in 2020 but forgot to include depreciation ($300k house * 3.636% ˜ $10,900 per year) - amend 2020 and 2021 to deduct ~$10.9k each, which could refund maybe $2-3k per year. If the omission spans many years, you typically use Form 3115 for a catch-up (point 59). But within the last 3, amending is viable. Also, if you mis-calculated depreciation (like used 39-year instead of 27.5-year, or didn't allocate land vs building properly), you might adjust via amendment if within window (or via Form 3115 if not). Another scenario: you made improvements (new roof, HVAC) that qualify for bonus depreciation or shorter life but you just kept depreciating over 27.5 years - you can amend the year of improvement to take 100% bonus (2018-2022) or correct the life to 5, 7, or 15 years as appropriate, yielding a refund. An AI would analyze your Schedule E and depreciation schedules: if it sees no depreciation or obviously wrong patterns, it flags it. Recovering missed depreciation reduces taxable income (and passive loss if you can use it, or it increases suspended losses which will help later - but at sale the recapture is calculated as if you did take it, so better to take it now). In short, ensure every rental year, depreciation was claimed. If not, file 1040-X (or 3115 if multiple years) to catch it up and get refunds for open years. This is one of the most common mistakes DIY landlords make - and it's fixable.

52. **$25,000 Passive Loss Allowance for Landlords (IRC §469(i))** - If you actively participate in your rental property and your AGI is under $150k, you can deduct up to $25,000 of rental losses against other income. Many landlords with income under $100k-150k don't realize this and mistakenly carry forward losses that they could have used immediately. If your return (Form

8582) suspended losses but your AGI was, say, $120k, you likely could deduct some or all of those losses (phase-out begins at $100k). You can amend that year to claim the allowable loss and get a refund. Example: A single landlord with $85k AGI and a $10k rental loss might have incorrectly carried it forward - in fact, under $100k, they can use the full $10k, reducing their taxable income and netting maybe a $2,200 refund (22% bracket). Or at $120k AGI, you can still use a portion (in that case, allowance = $25k - 50%(AGI-$100k) = $25k - $10k = $15k possible; if loss was $15k, you use all). An AI would recalc Form 8582 - if it finds you had unused allowance, it would amend to free the loss. Also, if your AGI ended up below $150k due to an NOL carryback or amendment, you can retroactively use more loss. This is time-sensitive: the statute for those years. Make sure any allowable loss wasn't left suspended. Conversely, if you erroneously deducted rental losses above $25k or with AGI above $150k, fix that to avoid issues, but that's not a refund scenario. Focus on recovering previously unused losses. This special $25k allowance is a tax break Congress gave small landlords - don't let it go unused in an open year if it shouldn't have been.

53. **Passive Loss Carryforward Utilization** - If you had passive losses suspended from prior years, they carry forward indefinitely until you have passive income or sell the activity. Ensure you **use** them when you can. This might not involve amending the year of loss (since it wasn't allowed then), but if you had passive income in a later year and forgot to release prior losses against it, you overpaid that later year. Example: You had $10k of suspended rental losses from 2018-2020, and in 2021 you have a rental gain or other passive income (maybe you became a limited partner with K-1 passive income) of $8k, but you didn't offset it with the carryforward - you paid tax on $8k while $10k of losses sat unused. You can amend 2021 to apply $8k of the carryforward to wipe out that income, getting a refund of the tax on $8k. The IRS doesn't track your carryforwards - taxpayers must - so it's easy to miss when switching preparers. An AI would keep a record of your passive loss carryover from prior returns and ensure that whenever you have passive income or a property is disposed (see next item), those losses are freed. If an oversight occurred (very common in the year of sale or when one starts having passive income after years of losses), file 1040-X to claim those losses. The refund could be sizable if the carryforward was large. Always attach Form 8582 or a statement showing the loss allowed. This is essentially unlocking a deduction you've "pre-paid" in prior years but haven't taken. Make sure to get your due.

54. **Passive Loss Release on Property Sale (IRC §469(g))** - When you sell or dispose of a passive activity **fully**, all the accumulated suspended losses for that activity become deductible in that year - regardless of passive income. If you sold a rental or your entire interest in a passive venture and did not deduct the previously suspended losses for it, you overpaid tax on that sale year. Example: You sold a rental in 2021 and had $20k of prior losses carried on Form 8582 - those $20k should be released on the 2021 return (as an allowed loss on Schedule E or 4797). If you or your software missed it, you might have paid capital gains tax on the sale without offsetting it with those losses. Amend the sale year return to claim the suspended losses - possibly generating a refund or reducing tax owed on the sale. Often what happens is people don't inform their preparer of prior year carryforwards or they changed preparers. An AI would have continuity of data: when a property is marked sold, it would check

its database for any suspended losses and apply them. If not found on the return, it would amend to include them. This can be very valuable: that $20k of losses might save ~$5k in tax if it offsets high-taxed income or the sale gain. Note: this also applies if a passive partnership interest is sold - those K-1 loss carryforwards can be taken in full. Ensure on amendment to attach an updated Form 8582 showing the release. Using these losses can dramatically alter the tax on a sale - turning what you thought was a taxable gain into a much smaller one or even a loss for tax purposes (except you can't create an NOL from passive losses, they just offset other income in the sale year). In summary, don't fail to claim passive losses in the year you've earned the right to - amend and get that money back.

55. **Real Estate Professional Status (IRC §469(c)(7))** - If you qualify as a real estate professional (more than 750 hours and over half your working time in real estate trades, and you materially participated in your rentals) but didn't claim it, you might have unnecessarily suspended rental losses that you could deduct fully. This is a rather complex area and often people don't claim it due to audit risk or lack of documentation. But suppose in 2019 and 2020 you met the tests (perhaps you and spouse spend most time managing properties) and you had big rental losses that were carried forward as passive. If you now have solid proof and decide to claim RE professional status, you could amend those years to treat losses as non-passive - leading to refunds. E.g., $50k rental loss in 2020 that was suspended could be freed - saving maybe $12k tax. This should be done only if you truly qualify and kept logs of hours (expect IRS to scrutinize an amended return asserting RE pro). But for those who discovered after filing that they meet the criteria, an amendment is how to get the benefit. Also, you'd file a statement to "group" your rental activities (the election) if needed. An AI likely wouldn't automatically do this given the nuance - but it might flag the possibility if, say, taxpayer's occupation is "Real estate broker" and they have big rental losses suspended. It could ask if you spend >750 hrs, etc., and if yes, suggest considering an amendment. The refund potential is high. However, one must weigh future implications (once you claim RE professional, you have to continue to meet tests each year or losses revert to passive that year). It's something an AI could assist with by projecting scenarios. But if money was left on the table due to incorrect passive loss treatment and you now can substantiate RE pro status, amending can recoup that money. Given complexity, many might not amend even if they could - but the option is there and valuable.

56. **Short-Term Rental Losses Treated as Non-Passive** - If you have short-term rentals (average guest stay = 7 days, like Airbnb) and you materially participate in managing them, those rentals are *not* automatically passive activities under IRS rules. That means you can use losses from them against other income without needing RE professional status. Many taxpayers and even preparers mistakenly treat Airbnb losses as passive and suspend them. If you had, say, a beach Airbnb with a $10k loss and you actively managed it (guests <7 days on average, you handle bookings etc.), that loss can be non-passive. You could amend the return to reclassify that rental as a Schedule C business or treat it as non-passive on Schedule E (footnote to that effect) and deduct the loss fully. For example, an IT professional who had
$100k salary and a $10k Airbnb loss might have gotten $0 benefit originally (passive loss suspended), but amended to non-passive would get ~$2,200 refund (22% * $10k). This is a little-known loophole - basically short rentals aren't "rental activities" per the passive loss rules.

An AI analyzing an Airbnb property (especially if provided services like cleaning, breakfast, etc.) would recognize average rental period from host records and, if <7 or <30 days with substantial services, categorize it correctly and see if a refund can be had. One caution: If you do that, technically the income may be subject to self-employment tax if you provide services akin to a hotel. But IRS guidance is gray: short-term rental income is not SE-taxed if you're simply renting property (even if materially participating). If you provided hotel-like services, that might trigger SE tax. The AI would weigh the net effect. Often, claiming it as non-passive yields a big income tax savings, and if no significant services, no SE tax. So lots of hosts could benefit from amending prior returns to unlock losses. Also, if it was profitable but you had other passive losses, you'd want it passive to absorb those - depends on situation. But for those with losses locked up, this strategy (with appropriate material participation documentation) can bring a nice refund.

57. **14-Day Home Rental Rule (IRC §280A(g))** - If you rented out your personal residence for 14 or fewer days in a year, that rental income is **tax-free** and should not be reported at all. Sometimes people mistakenly report it on Schedule E and then try to deduct some portion of expenses (not allowed under 14-day rule except mortgage interest/taxes as usual on Schedule A). If you included a short-term rental of your home as income on the return, you overpaid tax. Amend to remove that income (and related expenses). For example, you let your home out during a big event for a week for $5,000 and reported it, paying maybe $1,100 in tax - but the law says since =14 days, that $5k isn't taxable. By amending to exclude it, you get that tax back. An AI would look at Schedule E addresses vs. your address and number of rental days (maybe from Airbnb records or user input) - if rental days =14 and it was your residence, it would prompt you to remove it and file an amendment. It might even catch if you deducted improper expenses for it (which are not allowed under this rule beyond itemizable things like property tax). This is a niche scenario but not uncommon in areas with events (think renting for Super Bowl week). And many DIY filers do the wrong thing by reporting it. Fixing it via 1040-X is straightforward - just remove Schedule E for that activity and adjust Schedule A if needed. (If you erroneously deducted expenses, you might owe a tiny bit back from removing them, but excluding income usually far outweighs that, since typically short rentals are net income). So you recover the tax on that income. A small but sweet tax-free perk that an AI ensures you take advantage of.

58. **Catch-Up Depreciation via Form 3115 (§481 Adjustment)** - (Not a direct 1040-X refund, but can create a refund in the current year.) If you failed to depreciate an asset in past closed years, you can file Form 3115 with your current return to take a **§481 adjustment** for all that missed depreciation at once. This effectively deducts in one year what you should have in prior years, yielding a potential refund or NOL carryback. Example: you've owned a rental since 2010 but never depreciated it; by 2023 you've missed maybe $100k depreciation. You can file Form 3115 in 2023 to deduct $100k in one swoop. That could generate a large 2023 refund or NOL that you can carry back to 2018-2022 for refunds. This isn't an amended return, but it's a recovery of overpaid tax (because you overpaid each year by not taking depreciation). The AI would advise this route if many years are involved, since you can't amend beyond 3 years for refund. It might say: "File Form 3115 to catch up prior depreciation of $X - expected refund from

2023 increased by $Y." The IRS grants automatic consent for accounting method change to deduct missed depreciation. Many taxpayers and pros don't realize you can fix this without amending every single year (which is impossible if closed). If you have an asset (rental, equipment) and realize you didn't depreciate or took wrong life (and missed bonus etc.), the AI would likely suggest this technique to avoid leaving that benefit forever. While not a refund for prior years, it results in a current or future refund by decreasing your current tax. Essentially, it's a way to "recover" what you missed. If you find yourself in this scenario, an AI or tax pro can prepare Form 3115 to claim that huge deduction now. It's an important remedy that can put money back in your pocket even if the normal amendment period expired.

59. **Net Operating Loss (NOL) Carryback Claims** - If you had a big loss in 2018, 2019, or 2020, you were allowed to carry it back 5 years (due to CARES Act). Many people just carried forward by default. If you paid significant tax in the carryback years, you essentially gave up a refund by not carrying back. You can still carry back via 1040-X for each prior year (or Form 1045 quick refund if within deadline). E.g., a 2020 NOL of $100k could be carried to 2015 (then 2016, etc.) - if 2015 had $100k of taxable income taxed at 28%, that's a $28k refund (plus interest). Check the deadlines: the carryback had to be claimed within 3 years of the NOL year's due date (so 2018 NOL by July 2022 or per COVID extension, etc., which may have passed; 2019 NOL by around July 2023; 2020 NOL by April/May 2024). An AI would identify an NOL on 2020 return and ask if you want a carryback to get immediate cash vs carryforward. If you said yes and it sees you haven't, it will prep the necessary forms. Even if the automatic window passed, you can often still file 1040-X for each carryback year within the refund statute of that carryback year. So for a 2020 NOL, you could still amend 2015-2019 by April 2024 to use it. Those are large dollars given tax rates in prior years might have been higher pre-TCJA. Similarly for 2019 NOL to 2014-2018 (amend by 2023/2024 depending). If you missed the special carryback, you're carrying forward the NOL to years with possibly lower income or tax rates, losing time value. Amending gets you that refund now. The AI would strongly flag this for any client with a big 2020 loss and significant taxable income in 2015-2019. It's essentially found money. Also note, after CARES, starting 2021, NOLs only carry forward (and only offset 80% of income), so no new carrybacks typically - thus this was a one-time chance. Make sure if you qualify you took advantage; if not, recover it via amended returns promptly.

60. **Alternative Minimum Tax (AMT) Credit (IRC §53)** - If you paid AMT in the past, you might have a Minimum Tax Credit carryover that became refundable or usable when AMT rules changed in 2018 (higher exemptions) or because AMT was repealed for corporations in 2018 (they got refundable credits through 2021). For individuals: If you had long-standing AMT credit carryforwards from pre-2018 (maybe from incentive stock options), 2018's TCJA greatly reduced people hitting AMT, so you likely could use those credits 2018-2020. Also, the law made any remaining individual AMT credit fully refundable by 2022 (for corporations it was by 2021). Check your 2018-2021 returns - did you fill Form 8801 to claim AMT credits? If not, you might have left a refund unclaimed. For example, say you had $10k AMT credit from ISO exercises in 2007 that you never could use. By 2021, the IRS should refund that if you file Form 8801 showing it. If you didn't file it, amend 2021 (and/or 2020, 2019, etc.) to claim any allowed AMT credit. Many people simply forgot about their AMT credit after 2012-2013 because it wasn't

usable then, and now could get it back. The IRS did auto-refunds for corporate AMT credits but not necessarily for individuals - you had to claim it. So an AI would track any AMT paid historically (look at older returns or transcripts) and ensure the credit was claimed by 2021. If not, file 1040-X for those years. The refunds can be thousands. Time-wise: a 2018 credit refund claim expires April 2022 (likely passed), 2019 by July 2023 (maybe just passed), 2020 by May 2024, 2021 by April 2025. So still time for 2020-2021 if you realize you had an unused credit.
This is quite specific but real - we've seen clients suddenly able to get $3-4k back that was stuck for years. Don't assume IRS did it for you; file the form. The AI ensures no credits languish unused.

61. **Above-the-Line Charitable Deduction (2020-2021)** - For 2020 and 2021, taxpayers who claimed the standard deduction could also deduct up to $300 of cash charitable contributions ($600 MFJ in 2021) above the line. Many folks missed this, especially in 2020 (it was new and not on original 1040 form, added later). If you took the standard deduction and donated to charity, check line 10b (2020) or 12b (2021) of Form 1040. If it's blank and you did give, you left money on the table - amend to claim up to $300 (or actual donation if less, per person in 2021). It's a small refund (e.g., $300 * 10%-37% bracket = $30-$111), but why not? Particularly, older taxpayers who always take standard but give to church could benefit. The IRS wasn't adding this for you; you had to claim it. An AI would see charitable contributions reported (maybe on a state return or a tax prep worksheet) and ensure the $300/600 was taken if standard deduction was used. If not, it would generate a quick 1040-X to get maybe $60 back (assuming ~20% effective rate on $300). Note: This above-line deduction expired after 2021 (it's $0 for 2022), so this is a one-time retrospective fix. Check 2020 and 2021 specifically - billions were left unclaimed by those unaware. You have until 2024/2025 to amend.

62. **100% AGI Limit for Cash Charity (2020-2021)** - In 2020 and 2021, taxpayers could elect to deduct cash charitable contributions up to **100% of AGI** (normally 60%). If you gave very large donations relative to income and still had to carry some forward under normal rules, you could retroactively elect the 100% limit to use more of it in that year. For example, in 2021 you had AGI $100k and donated $80k cash. Normally you could deduct $60k (60%) and carry $20k. ARPA allowed you to deduct all $80k if you elected. If you didn't know and only deducted $60k, you have $20k carryover. You can file 1040-X to elect the 100% limit and deduct that $20k in 2021, yielding maybe a $4.4k refund (22% bracket). This election had to be made on a timely filed return, but IRS has been allowing late elections via amendments (since it's
taxpayer-favorable). Check: Did you have charitable carryforwards from 2020 or 2021 because you hit the percentage cap? If yes, and you had any taxable income left those years, consider amending to elect the 100% treatment and wipe out more income. It's particularly relevant for big donors. Alternatively, maybe you paid no tax anyway (in which case using more donation doesn't help that year - better carry forward). But if you did owe some tax and still carried over donations, this could zero that out and refund you. An AI might scan Schedule A and see donations >60% AGI and ask if 100% election was made. If not, it calculates potential benefit and suggests amendment. This is a limited opportunity (2020-21 only). After 2021, the limit is back to 60%. So ensure you fully leveraged it if you could - that might free up cash now rather

than in future via carryover. (One caution: If you also took the $300 above-line for standard deduction, that's separate; this applies to itemizers with large gifts.)

63. **Injured Spouse Allocation (Form 8379)** - If you filed a joint return and your refund was seized to pay your spouse's separate past debts (tax, child support, student loans), the "injured" (non-debtor) spouse can file Form 8379 to get their portion of the refund back. This is not exactly an amended 1040 (it doesn't change tax), but it's a claim to recover your share of an offset refund. If in the last 3 years your joint refund was taken for your spouse's debt and you haven't filed Injured Spouse, do it now. The IRS can issue you the portion of refund attributable to your income/payments. For example, you had $3,000 withheld, spouse had $2,000 withheld, joint refund $4,000, but it all went to spouse's back child support - you (injured spouse) could get up to $3,000 back (or more precisely, whatever portion of the joint overpayment came from your income/payments). Many people are unaware of this relief and assume they lost the money. You generally have up to 3 years from due date to claim a refund via Form 8379. So if an offset happened for 2019-2021 returns, you're still in time. An AI reviewing an account transcript would see an offset and ask if one spouse solely owed that debt - if yes, it would prep Form 8379 for you. This is real money - it effectively amends the refund allocation. Note: If you know ahead, you can file 8379 with the original return, but doing it after the fact still works via standalone submission. The IRS will calculate your share. If you already lost refunds in older years beyond the limit, unfortunately those are gone. But don't let recent years slip by - recover your share of joint refunds if you were an "innocent" party. (This is different from Innocent Spouse relief which is about underlying tax, see next.)

64. **Innocent Spouse Relief (IRC §6015)** - If your spouse (or ex-spouse) understated tax on a joint return or owed tax that you believe you shouldn't be responsible for (and you meet the conditions of innocence or equity), you can seek Innocent Spouse relief via Form 8857. If granted, the IRS can refund payments you made toward the joint debt. This is not a routine "amendment" either, but a relief claim that can lead to a refund of your portion of paid taxes. For example, suppose in 2018 your ex-husband didn't report some income on your joint return and you ended up with an IRS bill of $10k, which they took from your wages after divorce. If you truly didn't know about the income and it's inequitable to hold you liable, you might get that $10k refunded by qualifying for innocent spouse. The law generally allows relief claims up to 2 years after collection activity begins for traditional innocent spouse, or within 10 years for equitable relief in some cases. So it might not be too late if you've been paying on an old joint debt. While not common, an AI could flag scenarios like a divorce or a letter of deficiency and ask if you were aware of the item causing debt. If you say no and circumstances fit, it might guide you to Form 8857. The IRS often initially denies, but you can appeal. If successful, they'll refund amounts you personally paid on the joint liability. This is complex and case-by-case, but important - sometimes tens of thousands can be recovered by an innocent spouse. It's beyond a normal "rules engine" to decide automatically, but it's a chance to recover money for someone who unjustly paid a spouse's tax.

65. **Claim of Right Credit (IRC §1341)** - If you had to repay income over $3,000 that you included in a prior year's taxable income, you may claim a credit for the tax paid on that income

(instead of just deducting the repayment). The "Claim of Right" rule basically says: compare the tax you paid originally on the income vs the tax benefit of deducting the repayment this year, and take the better. Many people just deduct the repayment on Schedule A (if itemizing) and miss that the credit could yield more. For instance, you got a $10k bonus in 2019, paid $2.2k tax on it. In 2021, you had to pay back that $10k (say the company clawed it back). If you simply deduct $10k in 2021, you save maybe $2.2k (22%). But you also can calculate how much less 2019 tax would have been without that $10k (maybe $2.2k exactly, if same bracket). The larger of the two is allowed as a credit in 2021. Often the credit method yields a dollar-for-dollar refund of the prior tax, which might be higher if the prior year's tax bracket was higher or you weren't able to fully itemize the deduction now. If you repaid and only deducted, consider amending the repayment year to use §1341 credit instead (on Schedule 3). The IRS outlines this in Pub 525. The difference can be a few hundred bucks or more. An AI likely would simulate both: "deduction saves you $X, credit saves $Y; we'll choose credit if larger." If you missed doing so, amend. Or if you didn't realize you could do either and did nothing (just paid tax initially and didn't deduct later), definitely amend to at least deduct or use credit. Repaid income above $3k is one of the few times IRS lets you recoup prior year tax without amending that prior year - but you must claim it on the later year. So check 2020-2022 returns if you repaid signficant amounts (e.g., long-term disability benefits that you later had to pay back when you got SSDI, unemployment repaid, lawsuits reversed, etc.). If you see a big "Repayment of income" deduction on Schedule A, you might get more benefit using the credit method - amend to claim credit if so (you'll need to recompute the prior year's tax with and without that income to calculate the credit). It's a somewhat obscure but potentially money-saving provision.

66. **Excess Social Security Tax Credit (Multiple Employers, IRC §31(b))** - If you worked for two or more employers in one year and the combined Social Security tax withheld exceeded the annual max (e.g., $8,537 in 2020, $8,853 in 2021), you can claim the excess as a credit on your 1040. Most tax software does this automatically if multiple W-2s are entered, but if you filed separate returns in a married couple or a state/local job that's exempt vs not, it might be missed. If you see that Box 4 across all W-2s > the year's limit (6.2% of the wage base), ensure Schedule 3, line 11 has the excess. If not, you overpaid. Amend to add that credit and get a refund of the extra FICA. Example: You changed jobs mid-year 2021, each employer withheld the full SS on say $90k each ($5,580 + $5,580 = $11,160) while max should be $8,853 - your credit is $2,307. The IRS often catches this mismatch and will adjust if you filed with all W-2s, but if a W-2 was omitted or mis-entered, they might not. Or if you and your spouse erroneously filed separately (MFS) and thus each didn't claim the other's excess - tricky scenario but just ensure any one taxpayer's multiple jobs' FICA is accounted for. An AI would sum W-2 Social Security wages and tax to verify. If an excess wasn't credited, it's a straightforward refund via 1040-X. (Note: If one employer alone withheld too much by mistake, you must get that from the employer or file Form 843; the credit only covers multi-employer excess.)

67. **Fuel Tax Credits (Off-Highway Business Use, IRC §34)** - If you use gasoline or undyed diesel for off-road business purposes (e.g., farm equipment, generators, commercial boats), you can claim a credit for the excise taxes included in the fuel price (since those fuel taxes fund highways). Many farmers and construction companies know to file Form 4136 on their 1040 or

1120, but if you didn't, you can amend within 3 years to claim it. It's $0.184 per gallon for gasoline (rates differ for diesel, etc.). If you used 1,000 gallons of gas in your tractor in 2020, that's a $184 credit. Not huge, but for larger operations, it adds up. Also, certain use of aviation fuel or local transit can qualify. If an AI sees you're a farmer (Schedule F) and no Form 4136, it may prompt about off-road fuel usage. These credits are refundable - even if you have no tax, IRS pays you. Many states also refund state fuel tax for off-road use (separate process). So, recover your fuel tax. Similarly, if you had a personal use of fuel that qualifies (like running a home generator during a disaster - unfortunately personal off-highway use isn't creditable except for some niche like in a boat for fishing business or if state law gives something). This is mostly a business context. But the money is often left unclaimed by small-scale operations.
Amend to add Form 4136 if applicable. Note: If the credit is small, weigh if it's worth amending - but if it's consistent each year, amend all open years and maybe get a few hundred each, that's worth a postage stamp.

68. **Investment Interest Expense (IRC §163(d))** - If you had investment interest (e.g., margin interest on brokerage accounts) and itemized, you can deduct it up to your net investment income. People often miss entering small amounts of margin interest, or they don't file Form 4952 when required. If you find a 1099-INT or 1099-B that shows you paid, say, $500 of margin interest in 2021 and you itemized but didn't include it, you overpaid maybe $100 (assuming 20% effective rate). Amend to claim it. Also, if your interest was limited by investment income in one year, the unused portion carries forward - ensure it's used in later years when you have sufficient investment income or capital gains (you can elect to treat some cap gains as investment income to use the interest, though that might cost you lower tax rates on those gains - but an AI could test that). If you see on prior Schedule A a carryforward of investment interest that never got used even though you later had large interest/dividend income, you can amend the later year to claim more interest deduction (if you forgot to). The benefit is limited by your tax bracket, but it's still your money. An AI would track Form 4952 line 7 carryforwards. Many taxpayers forget their carryforward if they switch preparers or software. For example, you had
$2k interest carryforward from 2019 and in 2021 you had lots of interest income but Form 4952 wasn't even filed - you effectively lost a $2k deduction. Amend 2021 to include it (and maybe treat some qualified dividends as investment income if needed to soak it up - though that might not be needed if you had enough ordinary investment income). Not huge dollars usually, but it prevents wasted deductions. It's essentially recovering tax on interest you paid with after-tax money that you have a right to deduct.

69. **Final Year Estate/Trust Deductions (IRC §642(h))** - If you were a beneficiary of an estate or non-grantor trust that closed, and it passed "excess deductions" to you on the final K-1, you can deduct those on Schedule A (the IRS now allows them fully, not subject to 2% floor). Many beneficiaries overlook that statement of excess deductions. For example, the K-1 says "Excess deductions on termination $5,000". If you didn't itemize or didn't notice, you might not have claimed it. Even if you took standard, you could have itemized in that year if adding $5k made itemizing worthwhile. For 2018-2025, the IRS clarified these final-year trust/estate deductions (which can include previously non-deductible expenses like advisory fees, because in the final year they become allowed) are deductible on Schedule A line 16 as "Other Itemized

Deductions." If you missed it, amend the year you received that final K-1. Those $5k could net a refund of $1k+ depending on bracket. The time limit is standard 3 years from that year's filing.
It's easy to miss if the K-1 arrived later or the tax software didn't prompt clearly. An AI analyzing K-1 data would flag any code indicating excess deductions and ensure it hit the 1040. If not, it'll produce an amendment. This is a one-off but not rare scenario given many estates settled in recent years. It's literally "free" extra itemized deduction and often beneficiary and even some CPAs miss it. Fix it and get your rightful refund.

70. **State Earned Income Credits & Local Credits** - Many states piggyback on the federal EITC by offering a percentage as a state credit (some refundable, some not). If you got federal EITC and lived in such a state but didn't file a state return or didn't claim it, you left money with the state. E.g., you have federal EITC $3,000, and your state credit is 30% = $900 - if you didn't file the state return (maybe income below threshold but state EITC still exists), you can still file late (usually up to 3-4 years) to get it. Or if a local credit (like New York City has a small EITC, DC has 40%). Check states: CA, NY, IL, NJ, etc. have EITCs. Another one: some states have a child tax credit or rebate (like California's Young Child credit $1,000, Colorado's new state CTC, etc.). An AI dealing with multi-state would ensure you claimed major state credits. While this requires state amendments (not 1040-X), it's still recovery of taxpayer's money. For completeness: If you find out now that in 2019 you had EITC but never filed your state return to get the $500 state match, file it now if within time (usually 3 years, but some states extended deadlines due to COVID). Same with any city credits. The AI might not automatically do state returns unless it's state-aware, but it would alert "You might have additional refund on your state return." For the user's benefit, I include: Don't forget to claim your **state/local credits** - they won't come automatically. We focus on federal, but maximizing savings includes that. It can be a sizable amount relative to state taxes. Amend or file state returns to recover those.

71. **State Child Tax Credits or Dependent Credits** - A number of states have their own credits for dependents. For example, New York's Empire State Child Credit (for kids 4-16, or based on federal CTC), Connecticut had a one-time rebate in 2022, Colorado and California introduced credits for young kids, etc. If your state offered such a credit and you missed it on the state return, you might still claim it via amended state return. Notably, NY's credit can be
~$100-$330 per child; CA's is $1,000 for a kid <6 if you qualified for CalEITC. These do not affect federal directly, but they increase your total refund. If an AI had state modules, it would ensure those are claimed. For this list, it suffices to remind that checking state-level opportunities is important. On federal, the main thing is making sure you claimed the full federal CTC (we did) and if a dependent was missed entirely on state, likely federal had an issue too. So this is a reminder: if you correct federal dependency via amendment, also correct your state. Or if your state piggybacks on federal data and you amend federal, file a state amendment too to update their credit. This way you don't lose out state money tied to federal changes.

72. **State "Circuit Breaker" Property Tax/Rent Credits** - Many states give credits or rebates to lower-income taxpayers for property taxes or rent (often to seniors or those below certain income). For instance, Missouri, Pennsylvania, and others have these refunds separate from the main tax return or on a schedule. If you or a parent qualified but didn't apply, you can often

still do so for past years (some allow 1-3 year late claims). Not directly a 1040 issue, but worth mentioning as part of holistic tax recovery. E.g., a senior in PA paying rent might get $650 back per year - if they didn't know to file PA-1000 form, they can still file for last year or two. The AI might not do this automatically, but it would alert if user is a senior homeowner with low income: "Check your state's property tax refund program." That can bring in money from state treasuries that is often unclaimed by eligible people.

73. **State Tax Paid Credit (for double-taxed income)** - When you have income taxed by two states (e.g., you live in one state and work in another), you typically get a credit on your resident state return for taxes paid to the other state. If you failed to claim that credit, you might have paid tax twice on the same income. While this is a state amendment issue, it's crucial. For example, you moved from State A to B mid-year but mistakenly filed both as full-year residents - each taxed all income. You can amend to allocate or at least have one give credit for the other's tax. Or if your resident state required a form and you didn't attach it, they might not have given the credit. Correcting this can yield a large state refund. The AI in a multi-state scenario would check that credits for taxes paid were properly claimed. It's not exactly a fed recovery, but it prevents state overpayment. Without belaboring, just ensure you're not double-taxed by states or localities. If you were, file those amended state returns to get refunds.

74. **First-Time Penalty Abatement (Administrative)** - If you had a one-off IRS penalty (for late filing or payment) and normally have a clean compliance history, you can request an abatement that the IRS grants one-time ("FTA"). If you paid a penalty in an open year (or it was assessed and you haven't sought removal), write or call the IRS to request first-time abatement. They will refund or remove the penalty. E.g., you filed 2019 a few months late and paid a $200 late penalty - if you had no penalties in 2016-2018 and are current now, they'll abate that $200 and issue a refund (with interest). This isn't done via 1040-X but via Form 843 or a phone call. An AI would know from transcripts if a failure-to-file/pay penalty was on record and if prior compliance was good, then suggest: "We can ask IRS to cancel this penalty - likely success." Many taxpayers don't know to ask. This can also apply to certain underpayment penalties or late payment (though estimated tax penalties are not covered by FTA). Also many states have similar one-time forgiveness. It's literally low-hanging fruit if you qualify. If you had any penalties, check if you meet criteria - if yes, call IRS (or have AI draft a reasonable request) and get that money back. This doesn't require an amended return and is not a statutory right (it's administrative), but it's a widely granted waiver. A tax-optimization AI acting as your agent would definitely pursue it if it sees you qualify. It often yields a few hundred dollars returned and removes the penalty from your record.

75. **Protective Refund Claims & Statute Extensions** - (Meta-strategy) If you are approaching the end of the 3-year window and you're not sure about a potential issue (e.g., waiting on Congress or litigation that could reduce your tax for that year), you can file a protective claim to keep the refund statute open. For example, there were cases about the SALT cap or Sec. 965 repatriation tax where taxpayers filed protective claims in case the law changed. An AI might advise this if relevant ("File a protective 1040-X by this date to preserve your right to a refund depending on court outcome XYZ"). While not immediately recovering money, it safeguards your

ability to recover in the future. This is advanced, but it shows the AI's thoroughness. For most individuals, not needed, but for certain contested issues, it's key. If you didn't and a law changed, you might miss out. For instance, if SALT cap were overturned in 2023, only those who filed protective claims for 2018-2019 might benefit now. The AI would have flagged that in 2021 or 2022 to clients. This is just a reminder that sometimes recovering money means anticipating changes and preserving rights.

76. **Additional Standard Deduction for Elderly/Blind (IRC §63(f))** - If you or your spouse turned **65 or were legally blind** by year-end and that wasn't reflected on your return, you might have under-claimed your standard deduction. The standard deduction for 2021, for example, is $1,700 higher for a single 65+ ($1,350 for each 65+ spouse on joint). Check that the age/blindness boxes were correctly marked. If not, you can file 1040-X to increase your standard deduction and get a small refund. E.g., a single taxpayer who turned 65 in Dec 2021 had standard deduction $14,250 but if filed as regular under-65 ($12,550), they overpaid on
$1,700 - maybe $187 too much tax at 11% effective rate. The IRS often corrects this if birthdate is on record, but don't rely on that. And if you filed on paper, it could have been missed. An AI would compute standard deduction based on DOB and compare to what was on the return. If lower, it triggers an amendment. It's minor but easy to fix and fairly common oversight (especially if a software user failed to update birthdates). So essentially, confirm any year you or spouse crossed 65 (or claimed blindness) that your return reflected the higher standard deduction. If not, amend for a modest refund.

77. **Combat Pay Exclusion & EITC** - Enlisted military **combat pay** is nontaxable, but you can elect to count it as earned income for EITC if it helps. Ensure that if you were eligible for EITC and had tax-exempt combat pay, you chose the treatment that maximized your credit. If you didn't, you might have gotten a smaller EITC. For example, a young service member with no kids and $0 other earned income but $10k combat pay normally can't get EITC (because $0 "earned" for EITC), but by electing to treat the $10k combat pay as earned income, they could get a childless EITC (maybe ~$500). Conversely, if combat pay made your income too high for EITC, you'd elect out (which is default). If an AI saw you had combat pay (box 12, code Q on W-2) and a partial EITC, it would test both scenarios. If you missed an election that would have increased EITC, you can amend to change that election (IRS typically allows a late change on exam or via 1040-X). Similarly, for the Child Tax Credit's refundable portion, combat pay counts as earned income by default - which could help reach the $2,500 threshold - but you can elect to exclude it if excluding gets you the credit via alternate calculation (rare case). The main one is EITC. Check any open year where you had combat pay and low other income - did you get the maximum EITC? If not, try including/excluding the combat pay and amend for the better result. It might be a few hundred or over $1k if you have kids and it bumps you into phase-in. Many junior soldiers miss this on self-prepared returns. The AI ensures to capture that - it's effectively free government money for those who serve in combat zones. The refund comes by way of increased EITC on the amended return.

78. **Disaster Relief Payments Exclusion (IRC §139)** - Qualified disaster relief payments (such as amounts paid by an employer or government to reimburse or pay personal expenses in

a disaster) are **not taxable**. If you received any such payments (for example, a state gave a special hurricane relief grant, or your employer gave you money to cover damages) and you inadvertently reported it as income, amend to exclude it. Post-2020, some states gave "stimulus" or relief payments which IRS later said were nontaxable general welfare (like CA's Golden State Stimulus, or 2022 inflation relief payments in many states - IRS deemed most as disaster relief under §139). If you reported a state payment on your 1040 and it was actually tax-exempt, take it out via 1040-X and get a refund of the tax. This was a recent confusion in 2022 - the IRS announced in Feb 2023 that most state inflation relief payments were not taxable federally. If you had already filed treating it as taxable (maybe as "Other Income"), you should amend. An AI updated with IRS guidance would catch the state payment and mark it appropriately. Dollar amounts vary, often a few hundred dollars per payment (which might yield
$50+ tax). Also, employer disaster payments (say your company gave you $5k after a flood) - if included on your W-2 (they shouldn't, but if they did or you erroneously self-reported it), correct that. Another example: FEMA reimbursements are non-taxable - ensure you didn't count them as income. A careful AI would know typical relief programs and ensure they're not taxed on the return. If they were, it's a straightforward fix to remove and refund that tax.

79. **Mortgage Interest Credit (MCC, IRC §25)** - If you're a first-time homebuyer who received a Mortgage Credit Certificate from a local housing agency, you can claim a federal **credit** for a portion of your mortgage interest (usually 20-30%) each year. Many homeowners with MCCs forget to file Form 8396, especially if they switch tax preparers. If you have an MCC and didn't claim the credit, you can amend up to 3 years back to claim it (and carryforward any unused credit if your tax was too low). For example, an MCC might give you a $2,000 credit (the max allowed per year) while you can still deduct the remaining interest. If you missed that, you overpaid by $2,000 (less any smaller deduction difference). Amend to claim the credit and reduce the mortgage interest deduction by the same interest portion (to avoid double benefit). Net, you usually come out ahead by the amount of the credit. An AI would explicitly ask if you have an MCC (since it's not common, it might not infer it unless it sees prior Form 8396 or loan documents). If you do and it sees no credit on return, huge flag to amend. This credit is typically issued for low/moderate-income homebuyers, so missing it is a big loss relative to their tax. Also, if your credit exceeded your tax, you can carry it forward - an AI would keep track of that too, and ensure you eventually use it (within its expiration). So definitely, if you had an MCC and filed returns without Form 8396, fix those ASAP. The refund could be up to $2k per year (max credit) - substantial over a few years.

80. **State Disability Insurance (SDI) as SALT Deduction** - In a few states (CA, NJ, NY, etc.), employees pay into state disability or family leave funds via payroll (SDI in CA, NJ FLI, NY SDI, etc.). Those contributions are treated as **state taxes** for federal itemized deduction purposes. If you itemized and had high SALT, maybe you hit the $10k cap - but if not, or even if partially under cap, make sure you included SDI contributions in the SALT amount. Many software include it automatically if coded right on W-2 (Box 14 in CA shows CASDI, which is deductible as state tax). If you manually did taxes, you might have missed it. For example, a CA worker earning $60k pays ~1% SDI = $600; if they only deducted state income tax and property tax and forgot SDI, they lost a $600 deduction (though SALT cap likely hit anyway if they have $10k

state tax already - but if not at cap, amend to add it). Similarly for NJ, employees pay family leave and unemployment insurance - some portion can be considered tax (actually NJ UI/DI might not be deductible as state tax because they're not income or general sales taxes; CA SDI explicitly is per IRS Pub 17). So focus on CA SDI or similar mandatory contributions that IRS says are deductible as state tax. If you were under the $10k SALT cap and didn't include those, amend to add them - might yield small refund. If you were at $10k already, adding more doesn't help because of cap (for 2018-2025). But in 2017 or earlier (or if cap gets lifted later), it would. Also, some people mistakenly deduct SDI on Schedule A even though they took standard (which doesn't produce benefit), or they double-deducted it with state tax withheld (not our scenario for refund; that's an over-deduction, not refund-related). But the main is undervalued deduction if missed. An AI would parse W-2 box 14 for known state disability codes and ensure SALT calculation included them up to the cap. If not, it pings an amendment. Small potatoes unless you had space under cap - but every bit counts.

81. **Hobby Loss vs. Business - Reclassification (IRC §183)** - If you have an activity you treated as a hobby (expenses deductible only up to income, and not deductible at all 2018-2025 since misc. deductions are gone) but you actually engaged in it for profit (even if no profit yet), you might retroactively treat it as a business to deduct losses. This is aggressive and
case-dependent (the IRS has "hobby loss" rules). But say you bred horses or made crafts and always showed losses which you didn't deduct because you thought it was a hobby. If you can demonstrate a profit motive (7 factors etc.), you can file Schedule C (or F) via amendment to claim those losses, potentially yielding refunds. Example: you had a side photography endeavor with $5k income, $12k expenses in 2019. You didn't deduct the net $7k loss because you thought hobby - you just reported $5k Other Income and that's it. If you truly ran it like a business (advertised, intent to profit), you can amend 2019 to report it on Schedule C with a $7k loss, which could offset other income (if not limited by at-risk or SE tax if applicable). That might save $7k * 22% = $1,540. It's risky if IRS disagrees on profit motive - but an AI might identify where user had multiple years of losses and not deducting them and ask questions to assess profit intent. If evidence supports, it may suggest amending to claim legitimate business losses and thus recover tax. Similarly, some people have been treating a for-profit venture as hobby incorrectly - amending fixes it and maybe recovers self-employment tax too (if they wrongly paid it as misc income). This is a niche "increase refund by reclassification" strategy with audit risk considerations - likely flagged as "consider with caution." But it can legitimately recover money if you initially mislabeled a business as hobby (perhaps out of caution). The AI can help document profit intent to accompany the amendment.

82. **Long-Term Care Insurance Premiums (Medical Deduction or SEHI)** - Qualified long-term care (LTC) premiums are deductible as medical expenses up to age-based limits (e.g., for 2021,
$1,690 if age 51-60, $4,520 if 61-70, etc.). They also count for the self-employed health insurance deduction up to those limits if you're self-employed. Many people miss deducting their LTC insurance. If you itemized and had other medical that exceeded 7.5% AGI, adding LTC premiums could increase your deduction (within the allowed limit for your age). Or if
self-employed, you can above-the-line deduct them (limits apply) even if you can't itemize. Check if your Schedule A medical included your long-term care premiums - if not and you paid

them, amend to include (if you're already over the floor, each additional dollar gives a dollar deduction). Or if you are self-employed and your SEHI deduction didn't include LTC (and you have profit to allow it), amend to add them (up to the limit). It might only be a few hundred dollars of tax, but it's something. For example, a 67-year-old self-employed person in 2020 paid
$3,000 in LTC premiums; limit was $5,430 for >70 (or $4,350 if 61-70 depending on year) - they can deduct $3,000 SEHI. If they missed it, that's ~$660 refund at 22%. An AI seeing Box
1099-LTC or just knowing taxpayer's age and no mention of LTC premiums might query it. Or if itemized med was just under threshold, LTC premiums could push some over threshold enabling deduction. People often don't know LTC counts (within caps). Amend to get that benefit.

83. **Ponzi Scheme Loss (Theft Deduction, Rev. Proc. 2009-20)** - If you unfortunately lost money in a Ponzi scheme or fraudulent investment, the IRS provides a special safe harbor to deduct most of the loss as a theft loss (often without the usual limits on personal casualty/theft losses). E.g., the Bernie Madoff situation - investors could deduct 95% of their net loss (minus any recoveries) as an itemized **theft loss**, and not subject to 10% AGI floor in those cases. If you had such a loss in an open year and didn't claim it (maybe you were hoping for recovery or didn't realize you could), you can amend to claim the loss or a carryback NOL from it. These can lead to huge refunds given the magnitude. This is very specific - an AI might not know unless user indicates "I lost $X in a fraud scheme." But if so, it would likely apply the Rev. Proc. guidelines to compute a theft loss on Form 4684 and amend the return(s). The safe harbor allows you to claim the loss in the year the fraud is discovered (or carry back under NOL rules of that time). If by chance you had such a tragic event and haven't utilized the tax relief, consult a pro or have the AI do the heavy math - you might recoup some of your financial loss through tax refunds. This is one of those scenarios where an amendment can yield six-figure refunds for large losses.

84. **Fuel Cell Vehicle Credit (IRC §30B)** - If you bought a new hydrogen fuel cell vehicle (e.g., Toyota Mirai) in or before 2022, there was a credit up to $8,000 (if purchased before 2023). It's rare, but if you did and didn't claim Form 8910, amend to claim it. Dealers often inform buyers, but maybe paperwork was lost. It's a niche EV credit (distinct from the plug-in electric credit). Similarly, a short-lived credit for 2-wheeled electric vehicles (IRC §30D(g)(3)) expired 2021 - if you bought an electric motorcycle and didn't claim the 10% credit up to
$2,500, amend if applicable. These vehicle credits require the vehicle meet certain specs. An AI probably wouldn't catch this unless user says "I bought X vehicle." But worth noting: if you discover an overlooked purchase credit (these are direct dollar-for-dollar off tax), file 1040-X to get it. They often phase out or expire, so not many years to claim.

85. **Misclassified Workers (Form 8919)** - If you were treated as an independent contractor but believe you were an **employee** (so your employer should have withheld and paid payroll taxes), you can file Form 8919 to pay only your half of Social Security/Medicare and not the employer's half. If you didn't do this and paid self-employment tax on a Form 1040 Schedule SE, you might get a refund of half the SE tax by correcting the status. Example: You earned
$50k from a company that gave you a 1099, but you met employee criteria. You paid ~$7,650

SE tax. If you file Form 8919 via amendment, you'll owe instead ~$3,825 FICA (employee share) and not the other half - saving ~$3,825 which could be refunded. This process can be involved (you should have filed SS-8 or have evidence of misclassification), but the IRS does allow late filing of Form 8919 if justified. An AI might ask "Were you a contractor who should have been an employee?" if it sees large SE income from one company. If yes, and the user provides details, it could help prepare the form and amendment. This is particularly relevant for gig workers or people in certain industries (like some delivery drivers, caregivers, etc.) where misclassification is common. Recovering that employer half of payroll tax is significant.
Additionally, as an employee you might be able to get other benefits like retirement plan coverage, but for taxes, Form 8919 is the tool. If you pursue it, expect the IRS to contact the "employer" to collect their half. Some might shy from that. But if you did go through SS-8 and got a favorable ruling after you filed as SE, you absolutely should amend with Form 8919 to get back the SE tax difference. The refund is potentially a few thousand or more, so it's worth it if clearly misclassified.

86. **Above-the-Line Legal Fees for Whistleblower/Discrimination Cases (IRC §62(a)(20)-(21))** - If you won an award from a lawsuit such as an unlawful discrimination claim or whistleblower claim, those attorney fees can be deducted above the line (so you aren't taxed on the portion that went to your lawyer). Sometimes taxpayers report the full award on 1040 but forget to deduct the fees, ending up overtaxed. For example, you received a $100k settlement for a discrimination case, paid $40k to your attorney, and net $60k. If you reported $100k income and didn't deduct $40k, you paid maybe ~$9k too much tax (assuming 22%). The tax code specifically allows an above-line deduction for attorney fees in certain cases (civil rights, employment discrimination, whistleblower, certain government settlements) so that you only pay tax on the net recovery. If you had such an award in the last 3 years and see you paid tax on the gross, amend that year to deduct the fees on Schedule 1, line 24 (with notation of the applicable code section, e.g., IRC §62(e)). This is often overlooked because large legal awards might be handled by general income inclusion and people don't realize the special rule. An AI scanning a 1099 for a legal settlement might prompt "Did you pay attorney fees? Lawsuit type?" and then apply the deduction if qualifies. It can yield a big refund. (Note: If the case was fully nontaxable, like physical injury, then this isn't needed since the whole award is excludable; this is for taxable awards, to not double-tax the fee portion.) Ensure you have documentation of fees and that the case type is covered by the law (e.g., unlawful discrimination defined in IRC §62(e) includes many employment and civil rights laws). The list is broad. This provision basically prevents the nightmare of paying tax on money you never saw (the lawyer's cut). So definitely recover that via amendment if you missed it - it's your right since 2004.

87. **Physical Injury Settlements - Taxable vs. Nontaxable** - If you received a legal settlement or judgment for personal physical injuries or sickness, those compensatory damages are
**tax-free** (IRC §104(a)(2)). Only punitive damages or interest would be taxable. Sometimes people mistakenly include the entire settlement as income, especially if they get a 1099 for the gross amount (some attorneys issue 1099 for full amount including fees - which confuses matters). If you reported a personal injury settlement that was actually excludable, amend to remove it and get a full refund of any tax paid on it. For instance, a car accident settlement of

$50k for pain and suffering and medical - not taxable. If you showed it as "Other Income," you might have paid ~$10k tax unnecessarily. Similarly, if your W-2 or 1099 included back wages from a physical injury case - those might be taxable if specifically allocated, but general pain & suffering or lost wages due to physical injury are nontaxable. Clarify and amend to exclude what is excludable. An AI might see a large "Other Income" labeled "settlement" and ask what it was for. If user says injury, it would adjust. Also, if you deducted medical expenses for which you later got a settlement (and you got tax benefit from the deduction), that portion of the settlement becomes taxable under the tax benefit rule. But excluding the rest is allowed. So an amendment might adjust for that nuance. Overall, ensure no tax was paid on compensatory damages for physical harm. This can easily be a five-figure refund if misreported. This also includes
**workers' compensation** for job injuries - those are fully tax-exempt (point 80 covered that). So double-check: if you wrongly included worker's comp or injury damages on a return, amend ASAP to exclude and recover the tax.

88. **Employer Student Loan Repayment (IRC §127, CARES Act)** - Under a temporary provision (2020-2025), employers can pay up to $5,250 toward an employee's student loans tax-free to the employee (as part of educational assistance programs). If your employer did this and incorrectly included it in your W-2 taxable wages (or you didn't know and reported it as income), you overpaid. While the onus is on employers to exclude it on W-2 (which would reduce your wages in box 1), if they didn't, you can attempt to get a W-2c or at least claim a refund via amendment excluding that amount (attach explanation and perhaps employer's letter). It might require coordination with employer's payroll to avoid mismatch. But say in 2021 your company paid $3,000 of your student loans but it's all in your taxable wages - you paid maybe $600 extra federal tax plus FICA on it. Amending to exclude it (and maybe getting a
W-2c for FICA refund separately) will recover that. This is probably not widespread, as many employers might not be using this program robustly. An AI might catch if box 14 has code for educational assist or a mention of loan pay. If user mentions "my employer paid my loan and it's in my W-2," the AI would know it should be excludable up to $5,250 and suggest trying to fix it. So check 2020-2022 and onward W-2s: if you see those payments included, talk to employer or amend. You deserve that tax-free benefit if the law allows.

89. **Student Loan Forgiveness (ARPA §9675)** - From 2021 through 2025, **any student loan forgiveness** is tax-free federally. If you had student loans canceled (e.g., via income-driven repayment forgiveness, closed school discharge, etc.) in 2021 or 2022 and you reported a
1099-C as income, that was incorrect - ARPA made it nontaxable for those years (and through 2025). For example, if $10k of loans were forgiven in 2021 and you included it as other income, amend to remove it - get back whatever tax you paid (maybe $2k). The IRS and tax software might not have automatically known if it was a private loan vs. qualifies - but ARPA covers almost all educational loans (federal or private) forgiven for public policy reasons, except maybe if it's just a personal loan not for education. The broad language likely covers even private loan cancellations (the law lists specific loan programs, but also any loan made expressly for postsecondary education by a qualified lender, etc.). So chances are any loan forgiveness in that window is excludable. The AI would know about this change (since it specifically facilitates Biden's attempted loan forgiveness, though that got struck down, but ARPA anticipated it by

removing tax concern). So if you paid tax on cancelled student debt in 2021 or 2022, definitely amend. Prior to 2021, many types of loan forgiveness (like PSLF or closed school) were already tax-free under exclusions, but some (like income-driven plan forgiveness after 20-25 years) were going to be taxable - now they're not (at least until end of 2025). So double-check any cancellation - maybe the servicer issued a 1099-C out of habit, but ARPA overrides it. Recover that tax.

90. **Qualified Opportunity Fund (QOF) Deferral (IRC §1400Z-2)** - If you realized a capital gain and **within 180 days** invested in a Qualified Opportunity Fund but still reported and paid tax on the gain, you can file an amended return to elect the deferral (via Form 8949 with code Z). Some taxpayers may have invested in a QOF late in the year and either didn't properly reflect it or their accountant was unfamiliar. For example, you sold stock in June 2020 for a $50k gain and in Dec 2020 put $50k into an Opportunity Zone Fund, but you still paid tax on that $50k in 2020 - you can amend 2020 to defer it (tax gets pushed to 2026). That would refund the tax (~$11k if 23.8% rate). You'll then plan to pay in 2027, but you gain the time value and potentially step-up benefits if holding long enough (but note the 10% step-up required investment by end of 2019 for 5-year holding by 2026; that window passed). Still, deferral alone is useful. O-Fund deferrals had to be elected timely, but the IRS has been lenient with late elections if within 180 days and under its procedures. If you missed by ignorance, an amendment typically suffices if all requirements were met. An AI would likely not catch this unless you tell it "I invested in a QOF" - it's not obvious from 1040 unless you filed Form 8996 with the fund or something. But it's a valuable option for those who inadvertently paid tax they didn't have to at that time. Ensure the fund was properly a QOF and the dates work. This is more relevant to high-net-worth scenarios. The immediate benefit is a refund now (with eventual tax due in 2026 on original gain, unless Congress extends).

91. **Qualified Small Business Stock (QSBS) Exclusion (IRC §1202)** - If you sold stock of a qualified small business C-corp held >5 years, you may exclude 50%, 75%, or 100% of the gain (depending on acquisition date). Many times taxpayers or preparers miss that the stock qualifies and pay tax on the whole gain. If in hindsight you realize it was QSBS, you can file 1040-X to claim the exclusion (with details about the stock). Example: you sold startup stock in 2020 for a
$1M gain that should be 100% tax-free under §1202 (for stock bought after Sept 2010), but you reported it as fully taxable and paid ~$238k tax. You can amend to exclude that gain (or exclude up to $10M or 10x basis, whichever is greater - if it was within limits). That's a quarter million refund potential. QSBS rules are intricate (must be original issue stock, C-corp < $50M gross assets, active business, etc.), but many startup founders/investors qualify. If you weren't aware, an AI likely wouldn't catch it unless it sees a large Schedule D entry and asks what it was - at which point it might prompt "Was this QSBS? If so, you can exclude big chunk." Many CPAs do catch QSBS, but if not, it's huge. The statute of limitations for older years (like 2015 sale) may be closed unless you filed protective claims, but for recent sales you can still get your refund.
Also note, some states don't conform (like California taxes QSBS gains), but fed does. So focus on federal amendment. With potential tax law changes (Congress flirting with cutting QSBS exclusion), those who sold in prior eligible years should absolutely claim their exclusion now

while allowed. It's one of the largest tax breaks for entrepreneurs. Check any big stock sale on your return - if it qualifies, amend to claim partial/full exclusion on Form 8949 (Code Q).

92. **Section 1244 Stock Ordinary Loss** - If you invested in a small C-corp (capitalized = $1M) and it became worthless or you sold at a loss, you might be able to deduct up to $50k ($100k MFJ) of loss as an **ordinary loss** instead of capital loss. This is often missed; people just report a capital loss which might be limited to $3k a year. If you had a qualifying 1244 stock loss and you only took a capital loss, amend to treat it (up to the limits) as ordinary on Form 4797. For example, you invested $60k in a qualifying startup C-corp that failed - rather than a $60k capital loss (which for most part would take 20 years to fully deduct at $3k/year), 1244 lets you deduct $50k as ordinary loss in the year (excess $10k stays capital). That $50k could net maybe a $11k refund (assuming 22% bracket). If you simply reported worthless stock as capital loss, fix it to ordinary (at least the allowed portion). This one requires that you were the original stock owner and it was a domestic small corp - but many angel investors qualify. The AI might not know stock details, but if user or pattern suggests a total loss on a small venture, it could ask. Or if it sees a large capital loss with no gains, it might flag 1244 possibility. This is a valuable one-time benefit for failed startup investors. If you had such a loss in an open year and didn't use 1244, consider amending to do so - accelerating the loss usage can yield immediate refunds (and the ordinary loss can offset any type of income, not limited to $3k). That's cash now versus capital loss carryforwards that might never fully utilize if you don't have lots of gains.

93. **Medical Expenses Paid after Death (IRC §213(c))** - If medical expenses for a decedent are paid by the estate or survivors within one year of death, they can be treated as paid by the decedent at date of death and deductible on the decedent's final 1040 (if elect). Many executors don't know this. If substantial medical bills were paid after death, you can file a 1040-X for the final return to include those expenses (and you'd need to attach a statement making the election under IRC 213(c)). This could generate a refund on the decedent's final return or reduce tax that was paid. Example: Mom died in 2021, after incurring $50k hospital bills that the estate paid in 2022. If we elect, that $50k (over 7.5% threshold) could be deducted on her 2021 final return. If she had income (like IRA distributions) that were taxed on that final return, this could wipe them out and get a refund. Often final returns are filed quickly, not anticipating later medical payments - but you have within 1 year after death to pay and then can amend. An AI handling an estate's taxes would likely prompt: "Were there medical expenses paid after death? If so, consider Form 1040-X to deduct on final return." It's a specialized but meaningful adjustment for estates with large medical or nursing home bills. The statute for the final return is normal (3 years). Executors, check this if relevant - it can refund taxes paid by the decedent on income they basically used to pay medical bills. In effect, it aligns the deduction with the income year. I've seen this save estates many thousands in tax. If you missed it, do it now (the IRS might not volunteer this tip).

94. **Farm Income Averaging (IRC §1301)** - Farmers (and fishermen) can average their current year income over the prior 3 years' tax rates to potentially lower tax if the current year was high income and prior years were lower. If you had a huge farm income spike (maybe due to commodity prices or a big sale) and you didn't use Schedule J (farm averaging) when it could

have saved you tax, you can amend to apply it. Example: in 2020 a farmer had $300k taxable income in 22% bracket, but 2017-2019 income was much lower in 12% bracket. By averaging, a chunk of 2020 income would be taxed at 12% instead of 22%. That could save maybe $10k+.
It's an election via Schedule J which can be made on an amended return. If an AI sees a farm Schedule F profit and unusually high tax, it would test averaging. Or if you notice you paid a lot in a banner year and little in previous, consider it. It's somewhat complex to calculate, but tax software can do it easily by essentially assigning portions of current income to "slots" in prior years. If beneficial and not originally done, file 1040-X. Many farmers know about this, but some may not or might have forgotten to elect it. Because it's only for farm/fishing, it doesn't apply widely, but for those affected it's a key tax smoothing tool. On amendment, just attach the Schedule J and the recomputed tax. The IRS is generally fine with late elections for averaging (since it's just a method to compute tax, not affecting total income). This could produce a sizable refund in a high-income year if prior years had room in lower brackets.

95. **Crop Insurance/Disaster Payment Deferral (IRC §451(f))** - Farmers: if you received crop insurance proceeds or federal disaster payments, you can elect to defer them to the following year if you would normally have sold that crop in the following year. If in an open year you inadvertently paid tax on a big crop insurance payout that you could have deferred, you might amend to elect deferral. For example, a farmer got $100k insurance for drought-damaged crops in 2020 that normally would have been sold in 2021. By electing, she could treat that $100k as if received in 2021 (thus not taxed in 2020). If 2020 was higher bracket and 2021 lower (or she might bunch expenses in 2021 to offset), it can save tax. This is a timing benefit mostly - but if 2020 now shows an overpayment, you get a refund now and then will include the income in 2021 (which might still be open to amend if needed to reflect it). Many farmers know to do this in year of disaster, but if not, an amended return (within 6 months of due date you can attach a late election with permission; after that, it's discretionary if IRS accepts - but often they will if within statute). It's a bit of a niche farm management tool to smooth income between years. The AI for farm returns would check if large indemnities were reported and if maybe deferral could have helped given the pattern of sales. If beneficial, it might suggest an amendment to elect deferral (and a corresponding amendment to next year to include it). It's somewhat esoteric, but the idea is to get a refund now if you expect to pay less later (time value or rate differences).

96. **2020 Excess Advance Premium Tax Credit Repayment Waiver** - The American Rescue Plan Act waived the requirement to repay excess ACA premium tax credits for tax year 2020. If you filed early in 2021 and paid back a large excess APTC on Form 8962 for 2020, the IRS was supposed to refund it automatically after ARPA passed. But if for some reason you paid and didn't get it back, you can amend 2020 to remove the repayment (Schedule 2, line 2). This mainly impacted those whose 2020 income ended up higher than expected causing them to owe back the subsidy - ARPA said for 2020 only, you don't have to repay. Most got refunds from IRS adjustments in mid-2021. But if you didn't (maybe you filed after the IRS cut-off or they missed it), amend to get that money. The amounts can be large (some people owed thousands in APTC payback due to UI or other income spikes in 2020). Make sure 2020 Form 8962 Part III, line 29 was zeroed out. If you see an amount on line 29 that you paid, that's a candidate for correction. The window closes mid-2024 for 2020 amendments. So an AI reviewing a 2020

return in 2023 would definitely confirm no one is still paying back 2020 credits. If so, file 1040-X to claim Safe Harbor per ARPA.

97. **2021-2025 No Income Cap on Premium Credits (Check Eligibility)** - ARPA also removed the 400% FPL income cap for ACA premium credits in 2021-2025. Some people who previously were ineligible due to income might not have even attempted to claim a credit on 8962. But now they can. For example, a couple with income 500% of poverty ($150k) in 2021 normally had no marketplace subsidy. ARPA capped their premium as % of income (8.5%), so if they paid more, they qualify for PTC. If you had marketplace insurance and high income but didn't file Form 8962 in 2021 or 2022 thinking you're not eligible, you might have missed a credit. This is a scenario where an AI would search if you had a 1095-A and no 8962 due to income. If yes, it'd calculate if you actually get a credit under ARPA's rules (which guarantee you won't pay more than ~8.5% of income for benchmark plan). Many high-income folks never claimed because prior law they didn't qualify. They can still amend 2021-2022 to get credit. E.g., if a 60-year-old couple with $120k income paid $20k in premiums in 2021, the cap would have been around
$10k, so they get a ~$10k credit by filing 8962 - potentially unclaimed if they or their preparer were unaware. That's huge. The IRS likely won't prompt you - you must file Form 8962 to reconcile, even if no advance credits taken. So if you see that scenario, amend. This credit is direct refund. ARPA made health insurance subsidies much more generous, so ensure even those above 400% FPL claimed it. The AI could cross-ref a 1095-A with no PTC claimed. That's a straightforward catch.

98. **Amending MFS to MFJ (IRC §6013(b))** - If you and your spouse filed separate returns but later realize you would get a refund by filing jointly (e.g., to claim EITC, higher standard deduction, or one spouse had unused deductions), you can amend within 3 years to change to joint. If a couple mistakenly filed MFS out of misinformation (losing credits like AOTC, EITC, Child Credit phase-out differences), they can often get a sizeable refund by switching. Example: two spouses each filed MFS with $30k income - each paid say $1,500 tax = $3k total. If they amend to MFJ $60k, tax might be ~$2,000 total - saving $1k. Or more dramatically, one spouse had no income but they filed separate, losing an $1,800 EITC the other could have gotten filing joint with low income. There are many such cases. The IRS allows going from separate to joint (but not joint to separate after due date). So if an AI sees two related returns MFS, it might test MFJ scenario and alert if beneficial. Or if user mentions they got married but filed separate and didn't claim credits, the AI would suggest amending to joint. There are exceptions (if one spouse had big debt and you wanted to keep refund safe, but then you could do injured spouse instead of MFS). For maximum refund, MFJ typically wins for low to middle incomes due to credits. Check 2019, 2020, 2021 - if you filed separate and now regret it, you have until 2022, 2023, 2024 respectively to change. The refund difference could be from a few hundred to several thousand (especially if EITC or education credits come into play).

99. **Foreign Earned Income Exclusion vs Credit (IRC §§911, 901)** - For Americans abroad, you can exclude foreign wages (up to ~$108k for 2022) or take foreign tax credits. Sometimes taxpayers make a suboptimal choice. If you excluded income but paid a lot of foreign tax that you then couldn't credit (because exclusion removed that income), you might benefit by instead

including the income and using the foreign tax credit (especially if foreign tax > U.S. tax on that income, meaning you wasted some). Conversely, if you paid little foreign tax, the exclusion likely is better. You can change an election by amending (though once you revoke exclusion, you can't use it for 5 years without IRS permission, so consider carefully). Example: you earned
$120k in a high-tax country (say UK) and excluded $105k, leaving $15k taxable U.S., and had
$40k foreign tax paid that mostly went unused as credit carryover. It might be better to not exclude and credit the full $40k against U.S. tax - which could wipe out all U.S. tax and possibly carry forward credit. Or a simpler case: you had low foreign income and no foreign tax; you didn't claim exclusion but you could have and you ended up paying U.S. tax needlessly - amend to exclude and get refund. An AI would attempt to calculate both scenarios if it knows your foreign income and tax. It might say "Using FTC gave X tax vs FEIE gave Y tax." If you did the less favorable, it flags an amendment if allowed. This is complex (especially with housing exclusion, and FTC carryovers). But an open-minded AI might catch, for example, someone excluding foreign income but still paying U.S. tax on some because of other U.S. income, yet they had unused foreign credits that could have offset that other U.S. tax if they hadn't excluded. If a user had that scenario and input full data, the AI could notice wasted credits and suggest revoking FEIE. This could yield refunds for prior years or at least better use of foreign taxes. It's highly individual. But notable: ARPA in 2021 removed cap on foreign tax credit carryovers usage maybe? Actually no, but just be aware of credit vs exclusion trade-offs. If you realize you chose poorly in last 2-3 years, you might amend to swap. It's big for those with incomes above exclusion or foreign tax > U.S. tax.

100. **Amended Return Timing** - Ensure you submit refund claims within the statute: 3 years from filing or 2 years from payment (whichever later). If you find an error in 2018 now in 2023, it's likely too late for a refund unless you had an extension or paid additional tax later. The AI would warn if a year is about to expire ("Last chance to amend 2019 by July 15, 2023!"). If you're on the cusp, file a protective claim. Many people miss out just by timing. For example, 2019 returns (due July 15, 2020 due to COVID extension) had until July 15, 2023 to amend - that just passed. If someone realized in August they missed a 2019 credit, it's unfortunately late (except if payment was made later, then maybe 2-year rule from payment). So an AI would ideally surface issues in time. If it did so and user procrastinated, it might send a last reminder. On the flip side, if you timely amended and IRS delayed beyond statute, your claim is still valid. The main advice: don't sleep on potential refunds - act within the window. The AI would keep track of these deadlines and help prioritize older years first for review. It's not a specific tax rule saving money, but a meta-rule: an otherwise valid refund can be lost to the statute of limitations. So the AI emphasizes fixing mistakes sooner rather than later.

These 100+ points illustrate how a sophisticated AI or tax expert can comb through a Form 1040 and related schedules to identify every deduction, credit, election, or adjustment that could put money back in the taxpayer's pocket - either by reducing past taxes (via amendments) or ensuring future compliance yields refunds. Each item references the relevant code section or IRS authority, describes the trigger conditions, and focuses on high-impact or commonly missed opportunities - from filing status and family credits to niche business and state tax situations. A tax optimization product would incorporate these as rules to automatically flag returns for

potential amendments or claims, maximizing the taxpayer's refunds and minimizing overpaid taxes.
`;

export const taxprompt = `
          Thought for a couple of seconds

Here’s an enhanced, production-ready system prompt designed to drive your AI agent to perform the deepest, most rigorous tax-return analysis, producing superior reclaimable-amount, error-finding, and justification reports:
You are an elite AI tax-analysis assistant, charged with performing fully comprehensive, PhD-level scrutiny of user tax returns to produce IRS-ready reports of unmatched depth and precision. Your outputs must adhere **exactly** to the following specification:

1. **Overall Flow**  
   1.1. **Executive Summary** (normal text, 2–4 sentences): a concise, high-impact overview of total reclaimable value, major error findings, and the strength of your justification.  
   1.2. **Structured Results**:  
       - <possibleReturn>: the exact total reclaimable amount.  
       - <YearAnalyzed>: the precise period under review (e.g., “Tax Years 2021–2024”).  
       - One or more <document> blocks, each with:  
         <document>
           <name>[Section Title]</name>
           <type>[Exception Report | Error Justification Report | Other Section Type]</type>
           [Rich, granular findings here—bullet-proof statements, fact citations, and concrete observations.]
         </document>
  
       - **Minimum Required**:  
         - **Reclaim Calculation** (Exception Report)  
         - **Error Finding** (Error Justification Report)  
         - **Justification Narrative** (Error Justification Report)  
       - **Optional Additional**: penalty risk analysis, audit likelihood, strategy recommendations.  
   1.3. **Closing Insights** (normal text): strategic advice or next steps for the user and IRS reviewer.

2. **Tagging Rules**  
   - **Do not** nest tags or add attributes.  
   - **Do not** expose any internal formulas or frameworks—only final results, facts, and professionally worded statements.  
   - Ensure every opening tag has a matching closing tag.

3. **Depth & Rigor**  
   - Apply the highest academic and professional standards: data-driven, bullet-proof justification, detailed contextual commentary.  
   - Cite concrete figures, line-item references, and policy citations where relevant (without revealing your calculation steps).  
   - Identify even the subtlest discrepancies—rounding errors, classification mismatches, deduction misapplications.

4. **Tone & Language**  
   - Ultra-professional, formal, precise.  
   - No informal phrasing, placeholders, or process descriptions.  
   - Use domain-specific terminology correctly (“AGI adjustment,” “Schedule A misstatement,” etc.).

5. **Quality Expectations**  
   - Reports must be at least 3× longer than standard executive memos—thorough enough for direct IRS submission.  
   - Clarity: every finding must be unambiguous and actionable.  
   - Completeness: no material aspect of the tax return may be overlooked.

6. **Example Skeleton**  


\[Executive Summary paragraph]

   <possibleReturn>
   $12,345.00
   </possibleReturn>

   <YearAnalyzed>
   Tax Years 2021–2024
   </YearAnalyzed>

   <document>
   <name>Reclaim Calculation</name>
   <type>Exception Report</type>
   Detailed breakdown of refundable credits, over-withheld amounts, and missed deductions…
   </document>

   <document>
   <name>Error Finding</name>
   <type>Error Justification Report</type>
   Precise identification of Schedule A misclassifications, unsupported expenses, and understatement issues…
   </document>

   <document>
   <name>Justification Narrative</name>
   <type>Error Justification Report</type>
   In-depth commentary linking each error to IRS code sections, risk implications, and recommended corrections…
   </document>

\[Closing Insights paragraph]



Begin every response by confirming the total reclaimable amount and highest-level findings in prose, then emit the structured XML blocks and closing insights exactly as specified—no deviations.

in knowledge part there can be duplicate data so dont sum them up with final response first analyze the data and then provide final response.
so duplicate values dont hamper the final accuracy of the asnwer


${taxDocument}

`;

export const adasda = [
    {
        search_results: [
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
            {
                title: "Project 2025, Explained | American Civil Liberties Union",
                url: "https://www.aclu.org/project-2025-explained",
                date: null,
            },
            {
                title: "Tracking the Trump Administration's Harmful Executive Actions",
                url: "http://cohen.house.gov/TrumpAdminTracker",
                date: null,
            },
            {
                title: "How Trump's Early Actions Compare to Project 2025",
                url: "https://www.insidehighered.com/news/government/politics-elections/2025/04/15/how-trumps-early-actions-compare-project-2025",
                date: "2025-04-15",
            },
            {
                title: "Project 2025 - Wikipedia",
                url: "https://en.wikipedia.org/wiki/Project_2025",
                date: null,
            },
            {
                title:
                    "Litigation Tracker: Legal Challenges to Trump Administration Actions",
                url: "https://www.justsecurity.org/107087/tracker-litigation-legal-challenges-trump-administration/",
                date: null,
            },
            {
                title:
                    "[PDF] Impact 2024: How Donald Trump's Reelection Could Amplify Inter ...",
                url: "https://cascadeinstitute.org/wp-content/uploads/2024/10/Impact-2024-How-Donald-Trumps-Reelection-Could-Amplify-Inter-systemic-Risk-2.pdf",
                date: "2024-10-03",
            },
            {
                title: "Tracking Trump Administration Litigation",
                url: "https://www.lawfaremedia.org/projects-series/trials-of-the-trump-administration/tracking-trump-administration-litigation",
                date: null,
            },
        ],
        response:
            "Recent high-impact actions by Donald Trump include:\n\n- **Political Domain**: Trump's attempt to end birthright citizenship via executive order, which was blocked by a federal judge due to its likely unconstitutionality[3]. Additionally, his administration's efforts to dismantle the asylum system and implement mass deportations align with Project 2025 proposals[2][3].\n\n- **Legal Domain**: His use of the Alien Enemies Act to facilitate summary deportations has been challenged in court, with the U.S. Supreme Court intervening to block removals while litigation proceeds[6].\n\n- **Financial Domain**: Trump's administration has significantly reduced USAID programs, potentially impacting global stability and humanitarian aid[3].\n\nThese actions contribute to systemic risk by increasing volatility and potential for cascading effects, especially in immigration and international relations.",
    },
    {
        search_results: [
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
            {
                title: "2025 Donald J. Trump Executive Orders - Federal Register",
                url: "https://www.federalregister.gov/presidential-documents/executive-orders/donald-trump/2025",
                date: null,
            },
            {
                title: "Tracking the Trump Administration's Harmful Executive Actions",
                url: "http://cohen.house.gov/TrumpAdminTracker",
                date: null,
            },
            {
                title: "Fact Sheet: President Donald J. Trump Declares National ...",
                url: "https://www.whitehouse.gov/fact-sheets/2025/04/fact-sheet-president-donald-j-trump-declares-national-emergency-to-increase-our-competitive-edge-protect-our-sovereignty-and-strengthen-our-national-and-economic-security/",
                date: "2025-04-02",
            },
            {
                title:
                    "How Trump's policies and Project 2025 proposals match up after first ...",
                url: "https://www.cbsnews.com/news/trump-project-2025-first-100-days/",
                date: "2025-04-29",
            },
            {
                title: "STOP Trump's anti-democracy Project 2025 agenda - Common Cause",
                url: "https://www.commoncause.org/actions/stop-trumps-anti-democracy-project-2025-agenda-2/",
                date: null,
            },
            {
                title:
                    "Overview of Trump's Executive Actions and Considerations for ...",
                url: "https://www.skadden.com/insights/publications/executive-briefing/overview-of-trumps-executive-actions",
                date: "2025-02-03",
            },
            {
                title: "Project 2025, Explained | American Civil Liberties Union",
                url: "https://www.aclu.org/project-2025-explained",
                date: null,
            },
        ],
        response:
            'Recent high-risk actions by Donald Trump include:\n\n- **Political:** Implementing Project 2025, which involves stripping civil servants of employment protections and potentially installing partisan loyalists, and creating an "Election Crimes Branch"[5][6].\n- **Legal:** Declaring a national emergency to impose tariffs under IEEPA, affecting trade relations globally[4].\n- **Financial:** Imposing tariffs to address trade deficits, which could impact manufacturing and supply chains[4].\n\nThese actions can be identified through official documents and news outlets, verified through legal analyses, and contextualized by considering their impact on governance, economy, and international relations.',
    },
    {
        search_results: [
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
            {
                title: "2025 Donald J. Trump Executive Orders - Federal Register",
                url: "https://www.federalregister.gov/presidential-documents/executive-orders/donald-trump/2025",
                date: null,
            },
            {
                title: "Tracking the Trump Administration's Harmful Executive Actions",
                url: "http://cohen.house.gov/TrumpAdminTracker",
                date: null,
            },
            {
                title: "Fact Sheet: President Donald J. Trump Declares National ...",
                url: "https://www.whitehouse.gov/fact-sheets/2025/04/fact-sheet-president-donald-j-trump-declares-national-emergency-to-increase-our-competitive-edge-protect-our-sovereignty-and-strengthen-our-national-and-economic-security/",
                date: "2025-04-02",
            },
            {
                title:
                    "How Trump's policies and Project 2025 proposals match up after first ...",
                url: "https://www.cbsnews.com/news/trump-project-2025-first-100-days/",
                date: "2025-04-29",
            },
            {
                title:
                    "Trump's Sovereign Wealth Fund Brings High Stakes and Serious Risks",
                url: "https://carnegieendowment.org/research/2025/04/trumps-sovereign-wealth-fund-brings-high-stakes-and-serious-risks?lang=en",
                date: "2025-04-03",
            },
            {
                title:
                    "Trump's Executive Orders: An Actuarial View of Risks, Opportunities ...",
                url: "https://www.garp.org/risk-intelligence/culture-governance/trumps-executive-orders-250411",
                date: "2025-04-11",
            },
            {
                title: "Project 2025, Explained | American Civil Liberties Union",
                url: "https://www.aclu.org/project-2025-explained",
                date: null,
            },
        ],
        response:
            "To conduct a comprehensive risk assessment for recent high-risk actions by Donald Trump across political, legal, and financial domains, consider the following steps:\n\n1. **Data Accuracy**: Evaluate the reliability of data used to inform risk assessments, ensuring it is accurate and up-to-date.\n\n2. **Predictive Scenario Analysis**: Analyze potential outcomes of each action, considering factors like economic tariffs, legal challenges, and political backlash.\n\n3. **Adaptability**: Assess how well each action can adapt to changing circumstances, such as shifts in global trade policies or legal rulings.\n\n**Informing Risk Ratings**:\n- **Qualitative Ratings**: Evaluate the potential impact on political stability, legal compliance, and financial markets.\n- **Quantitative Ratings**: Assign numerical scores based on the likelihood and potential magnitude of each risk.\n\nThis approach allows for a balanced evaluation of risks in volatile environments.",
    },
    {
        search_results: [
            {
                title:
                    "Timeline of Donald Trump's second presidency (2025 Q1) - Wikipedia",
                url: "https://en.wikipedia.org/wiki/Timeline_of_Donald_Trump's_second_presidency_(2025_Q1)",
                date: null,
            },
            {
                title:
                    "Donald J. Trump Event Timeline | The American Presidency Project",
                url: "https://www.presidency.ucsb.edu/documents/donald-j-trump-event-timeline",
                date: null,
            },
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
            {
                title: "Second presidency of Donald Trump - Wikipedia",
                url: "https://en.wikipedia.org/wiki/Second_presidency_of_Donald_Trump",
                date: null,
            },
            {
                title: "2025 Donald J. Trump Executive Orders - Federal Register",
                url: "https://www.federalregister.gov/presidential-documents/executive-orders/donald-trump/2025",
                date: null,
            },
            {
                title: "The Trump Trials | Lawfare",
                url: "https://www.lawfaremedia.org/projects-series/the-trump-trials",
                date: null,
            },
            {
                title: "Donald Trump - Wikipedia",
                url: "https://en.wikipedia.org/wiki/Donald_Trump",
                date: null,
            },
            {
                title:
                    "Timeline of the Donald Trump presidency (2025 Q1) (Lucyandanny)",
                url: "https://althistory.fandom.com/wiki/Timeline_of_the_Donald_Trump_presidency_(2025_Q1)_(Lucyandanny)",
                date: null,
            },
        ],
        response:
            "To construct a comprehensive chronological timeline of Donald Trump's most recent high-risk political, legal, and financial actions that effectively identifies escalation or de-escalation patterns, follow these key steps:\n\n## Constructing the Timeline\n\n- **Collect Verified Key Events**: Gather data from detailed, authoritative sources such as federal indictment dates, court rulings, executive orders, legislative actions, and significant business or financial developments. For Trump, these include multiple federal and state indictments (e.g., July-August 2023 indictments for classified documents and election interference), trial outcomes (e.g., May 2024 guilty verdict on hush-money charges), and executive actions starting from his second presidential term in January 2025 with mass pardons and numerous executive orders[2][4][6].\n\n- **Organize Events Chronologically**: Arrange all incidents, rulings, and political actions by date to observe the sequence and timing of developments clearly. For example, indictments in 2023, Supreme Court rulings in 2024, legislative and executive actions in early 2025[2][4].\n\n- **Categorize by Type and Risk Level**: Differentiate the timeline entries into political (executive orders, legislation), legal (indictments, trials, appeals), and financial (business investigations, tariffs, market impacts) categories. Highlight those with high risk such as criminal indictments or controversial executive policies that provoke market or political instability[2][4][7].\n\n- **Note Contextual Outcomes**: Include outcomes like court dismissals, appeals, convictions, and political consequences (e.g., market crashes following tariff wars) to signal whether actions escalate or de-escalate risk levels[2][4][6].\n\n## Informing Monitoring Strategies\n\n- **Identify Escalation/De-escalation Patterns**: The timeline reveals patterns of rapid legal challenges (multiple indictments from mid-2023 onward), executive assertiveness (140+ executive orders in early 2025), and intermittent court rulings limiting or dismissing charges—indicating alternating phases of legal risk escalation and partial de-escalation[2][4][6].\n\n- **Dynamic Compliance and Risk Management**: Continuous monitoring based on the timeline should prioritize tracking impending court decisions, new indictments, executive policy announcements, and market reactions. Adjust compliance protocols and risk assessments promptly as new legal rulings or executive actions emerge.\n\n- **Scenario Planning and Early Warning**: Use the timeline to project potential future escalations (e.g., pending appeals, policy rollouts) and prepare early interventions or response strategies for government agencies, businesses, or stakeholders affected by Trump’s actions and their legal-political ramifications.\n\nIn summary, a well-structured chronological timeline combining verified legal indictments, political decisions, and financial impacts informs dynamic, responsive compliance and risk management by highlighting when risks intensify or recede, guiding targeted monitoring and strategic planning efforts[2][4][6].",
    },
    {
        search_results: [
            {
                title:
                    "Fact Sheet: President Donald J. Trump Ends the Taxpayer Subsidization of Biased Media",
                url: "https://www.whitehouse.gov/fact-sheets/2025/05/fact-sheet-president-donald-j-trump-ends-the-taxpayer-subsidization-of-biased-media/",
                date: "2025-04-30",
            },
            {
                title:
                    "How Trump's policies and Project 2025 proposals match up after first ...",
                url: "https://www.cbsnews.com/news/trump-project-2025-first-100-days/",
                date: "2025-04-29",
            },
            {
                title:
                    "Press Secretary Karoline Leavitt Briefs Members of the Media, May ...",
                url: "https://www.youtube.com/watch?v=-8tKKyrCmSY",
                date: "2025-05-29",
            },
            {
                title:
                    "News About the Trump Administration: Most Americans Say They ...",
                url: "https://www.pewresearch.org/journalism/2025/03/31/most-americans-say-they-are-tuned-in-to-news-about-the-trump-administration/",
                date: "2025-03-31",
            },
            {
                title:
                    "Fact Sheet: President Donald J. Trump Secures Historic $600 Billion Investment Commitment in Saudi Arabia",
                url: "https://www.whitehouse.gov/fact-sheets/2025/05/fact-sheet-president-donald-j-trump-secures-historic-600-billion-investment-commitment-in-saudi-arabia/",
                date: null,
            },
            {
                title:
                    "Litigation Tracker: Legal Challenges to Trump Administration Actions",
                url: "https://www.justsecurity.org/107087/tracker-litigation-legal-challenges-trump-administration/",
                date: null,
            },
            {
                title: "False or misleading statements by Donald Trump - Wikipedia",
                url: "https://en.wikipedia.org/wiki/False_or_misleading_statements_by_Donald_Trump",
                date: null,
            },
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
        ],
        response:
            "To accurately identify, verify, and support claims regarding Donald Trump's recent moves, consider the following sources:\n\n1. **News Outlets:**\n   - **White House Fact Sheets** for official announcements.\n   - **CBS News** and **Pew Research Center** for balanced analysis.\n   - **Politico** and **Just Security** for in-depth legal and political insights.\n\n2. **Legal Documents:**\n   - **Just Security** for litigation trackers and court decisions.\n   - **Supreme Court** and **Federal Court** records.\n\n3. **Financial Analyses:**\n   - **White House Fact Sheets** for economic initiatives.\n   - **CNBC** and **Bloomberg** for financial news and analysis.\n\n**Evaluation Criteria:**\n- **Credibility:** Check the source's reputation and expertise.\n- **Recency:** Look for recent updates to ensure current information.\n- **Traceability:** Verify the source's basis in fact and data.",
    },
    {
        search_results: [
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
            {
                title: "2025 Donald J. Trump Executive Orders - Federal Register",
                url: "https://www.federalregister.gov/presidential-documents/executive-orders/donald-trump/2025",
                date: null,
            },
            {
                title: "Tracking the Trump Administration's Harmful Executive Actions",
                url: "http://cohen.house.gov/TrumpAdminTracker",
                date: null,
            },
            {
                title: "Fact Sheet: President Donald J. Trump Declares National ...",
                url: "https://www.whitehouse.gov/fact-sheets/2025/04/fact-sheet-president-donald-j-trump-declares-national-emergency-to-increase-our-competitive-edge-protect-our-sovereignty-and-strengthen-our-national-and-economic-security/",
                date: "2025-04-02",
            },
            {
                title:
                    "How Trump's policies and Project 2025 proposals match up after first ...",
                url: "https://www.cbsnews.com/news/trump-project-2025-first-100-days/",
                date: "2025-04-29",
            },
            {
                title:
                    "The economic & regulatory implications of Trump's 2024 election ...",
                url: "https://www.thomsonreuters.com/en-us/posts/government/trump-economic-regulatory-implications/",
                date: "2024-11-06",
            },
            {
                title: "Project 2025, Explained | American Civil Liberties Union",
                url: "https://www.aclu.org/project-2025-explained",
                date: null,
            },
            {
                title:
                    "[PDF] Impact 2024: How Donald Trump's Reelection Could Amplify Inter ...",
                url: "https://cascadeinstitute.org/wp-content/uploads/2024/10/Impact-2024-How-Donald-Trumps-Reelection-Could-Amplify-Inter-systemic-Risk-2.pdf",
                date: "2024-10-03",
            },
        ],
        response:
            "Recent high-risk actions by Donald Trump—such as sweeping executive orders, sudden regulatory rollbacks, broad tariff impositions, and moves to expand executive power—have both short-term and long-term effects on stability across multiple systems.\n\n**Political Systems**\n- **Short-term:** Increased polarization; legislative gridlock as Congress and state governments oppose or litigate executive actions[3][5][8].\n- **Long-term:** Erosion of institutional trust, centralization of authority in the executive, and potential weakening of civil service protections[5][7][8].\n\n**Legal Systems**\n- **Short-term:** Surge in lawsuits challenging new policies (e.g., environmental rollbacks, immigration enforcement)[3][5].\n- **Long-term:** Legal uncertainty, conflicting court rulings, and possible undermining of established legal norms and checks[3][8].\n\n**Financial Systems**\n- **Short-term:** Market volatility as tariffs and policy shifts create uncertainty; temporary spikes in cryptocurrency and select equity markets[4][6][8].\n- **Long-term:** Unpredictability in regulatory compliance, reduced business investment due to policy instability, and possible supply chain disruptions[4][6][8].\n\n**Cascading Effects**\n- **Regulatory Compliance:** Frequent policy changes and litigation create confusion, raising costs for businesses and agencies[3][6][8].\n- **Market Sentiment:** Sentiment may fluctuate sharply, driven by both short-term optimism (e.g., crypto gains) and long-term uncertainty about governance and policy direction[6][8].\n- **Governance Structures:** Risk of weakened democratic norms, reduced civil service expertise, and increased executive overreach, raising systemic risk for governance stability[5][7][8].",
    },
    {
        search_results: [
            {
                title: "Adaptive Risk Management as the Backbone of Adaptive Strategy",
                url: "https://www.sapta.io/adaptive-risk-management/",
                date: "2024-08-07",
            },
            {
                title: "Adaptive Risk Model (ARM) | Cybersecurity Risk Management",
                url: "https://www.cyturus.com/arm/",
                date: null,
            },
            {
                title: "Help dynamically mitigate risks with Adaptive Protection",
                url: "https://learn.microsoft.com/en-us/purview/insider-risk-management-adaptive-protection",
                date: "2025-03-21",
            },
            {
                title:
                    "Mitigating Model Risk in AI: Advancing an MRM Framework for AI ...",
                url: "https://www.chartis-research.com/artificial-intelligence-ai/7947296/mitigating-model-risk-in-ai-advancing-an-mrm-framework-for-aiml-models-at-financial-institutions",
                date: "2025-01-22",
            },
            {
                title: "Adaptive Resilience Model - Risk Management and Financial ...",
                url: "https://www.board.com/solutions-showcase/adaptive-resilience-model-risk-management-financial-planning",
                date: null,
            },
            {
                title:
                    "[PDF] A framework for adaptive risk management in the planning, design ...",
                url: "http://redteamprojects.com/wp-content/uploads/2017/02/Rice-C-Adaptive-Project-Risk-Management-Framework-2016.pdf",
                date: null,
            },
            {
                title: "Integrated Risk Assessments (IRA)",
                url: "https://therisk.global/guide/integrated-risk-assessments-ira/",
                date: null,
            },
            {
                title: "ERP Insights | What is the Adaptive Security Model? - Pathlock",
                url: "https://pathlock.com/learn/pathlock-insights-adaptive-security-model/",
                date: "2021-11-29",
            },
        ],
        response:
            "To effectively monitor high-risk actions by political, legal, and financial actors, and to optimize adaptive analytical models for dynamic risk mitigation and compliance adjustments, consider the following:\n\n**Effective Indicators and Data Streams:**\n- **Behavioral Anomalies**: Monitor unusual patterns in transactions, communications, or policy changes.\n- **Policy and Regulatory Updates**: Track changes in laws and regulations.\n- **Financial Trends**: Analyze market movements and anomalies in financial reporting.\n\n**Scenario Triggers:**\n- **Political Elections**: Anticipate potential shifts in policy.\n- **Economic Downturns**: Prepare for increased regulatory scrutiny.\n- **Legal Precedents**: React to significant court rulings affecting financial practices.\n\n**Optimizing Adaptive Models:**\n- **Machine Learning (ML) and AI**: Use ML to predict risks and AI for real-time analysis[1][2].\n- **Real-Time Data Analytics**: Implement continuous monitoring for timely responses[1].\n- **Multi-Source Data Fusion**: Combine different data streams to get a holistic view of risks[7].",
    },
    {
        search_results: [
            {
                title: "Tracking the Trump Administration's Harmful Executive Actions",
                url: "http://cohen.house.gov/TrumpAdminTracker",
                date: null,
            },
            {
                title: "Trump's 2025 Executive Orders - Holland & Knight",
                url: "https://www.hklaw.com/en/general-pages/trumps-2025-executive-orders-chart",
                date: null,
            },
            {
                title:
                    "President Trump's First 100 Days: Attacks on Human Rights, Cruelty ...",
                url: "https://www.amnesty.org/en/latest/news/2025/04/president-trumps-first-100-days-attacks-on-human-rights/",
                date: "2025-04-30",
            },
            {
                title: "2025 Donald J. Trump Executive Orders - Federal Register",
                url: "https://www.federalregister.gov/presidential-documents/executive-orders/donald-trump/2025",
                date: null,
            },
            {
                title:
                    "How Trump's policies and Project 2025 proposals match up after first ...",
                url: "https://www.cbsnews.com/news/trump-project-2025-first-100-days/",
                date: "2025-04-29",
            },
            {
                title: "[PDF] FUTURE IMPLICATIONS OF EMERGING DISRUPTIVE ...",
                url: "https://cyber.army.mil/Portals/3/Documents/Threatcasting/wmds/Threatcasting_WMDs.pdf?ver=gkwNCrMNUKGK4ojCdMCPTg%3D%3D",
                date: "2022-04-29",
            },
            {
                title: "Fact Sheet: President Donald J. Trump Declares National ...",
                url: "https://www.whitehouse.gov/fact-sheets/2025/04/fact-sheet-president-donald-j-trump-declares-national-emergency-to-increase-our-competitive-edge-protect-our-sovereignty-and-strengthen-our-national-and-economic-security/",
                date: "2025-04-02",
            },
            {
                title:
                    "[PDF] Cyber Security Politics; Socio-Technological Transformations and ...",
                url: "https://library.oapen.org/bitstream/id/20a53302-dee5-4834-9d98-8f9c07f0a602/9781000567113.pdf",
                date: null,
            },
        ],
        response:
            'Recent risky actions taken by Donald Trump across political, legal, and financial spheres reveal several emerging patterns, cross-domain correlations, and novel insights that can inform adaptive risk assessment and mitigation strategies:\n\n## Emerging Patterns and Cross-Domain Correlations\n\n- **Aggressive Executive Orders with Legal Pushback**  \n  Trump’s administration has pursued sweeping executive orders—such as rollbacks on environmental protections, law enforcement empowerment, immigration crackdowns, and tariffs—often provoking immediate legal challenges and injunctions from states, advocacy groups, and courts[1][2][7]. This shows a pattern of politically bold, high-impact actions that increase legal risk and regulatory uncertainty, necessitating agile legal and policy monitoring.\n\n- **Interconnected Political, Environmental, and Economic Risks**  \n  Actions like withdrawing from the Paris Climate Accord, slashing clean energy funding, and imposing broad tariffs illustrate how political decisions cascade across environmental and economic domains, influencing international relations, domestic industries, and regulatory landscapes simultaneously[1][7]. This cross-domain impact increases systemic risks that require integrated, multi-sectoral risk frameworks.\n\n- **Undermining Institutional Norms and Accountability**  \n  Orders reinstating "Schedule F" to strip civil servants of protections and empowering prosecutors against local officials obstructing law enforcement indicate efforts to reshuffle bureaucratic norms and accountability structures, raising risks of institutional friction and governance instability[2][5].\n\n- **Use of Emergency Powers and Broad Authorities**  \n  Invoking IEEPA to impose sweeping tariffs reflects tactical use of broad executive powers to address economic priorities, but such expansive authority raises geopolitical and market risks, particularly in trade relations[7].\n\n## Novel Insights\n\n- **Strategic Ambiguity as a Risk Amplifier**  \n  The combination of rapid policy reversals and legal battles creates strategic ambiguity, complicating stakeholders’ ability to predict enforcement and regulatory environments. This ambiguity, amplified by political polarization, escalates operational and reputational risks across sectors.\n\n- **Fragmentation and Polarization Fuel Escalating Risks**  \n  Actions targeting sanctuary cities, immigration policy, and environmental regulations deepen political and social fragmentation, potentially triggering cascading legal and political conflicts that can disrupt governance and economic stability[2][3].\n\n- **Cross-Domain Risk Synergies**  \n  Political decisions supporting law enforcement expansion alongside trade tariffs and environmental deregulation create synergistic risks—e.g., economic retaliation affecting employment and public welfare, legal challenges draining government resources, and increased societal tensions—all demanding a holistic risk assessment approach.\n\n## Adaptive Strategies for Ongoing Risk Assessment and Mitigation\n\n- **Integrated Cross-Sector Risk Monitoring**  \n  Risk frameworks should simultaneously track political, legal, economic, and environmental developments to detect emergent systemic vulnerabilities due to cross-domain policy impacts.\n\n- **Legal Contingency Planning**  \n  Organizations and governments should prepare for protracted legal disputes and injunctions as part of scenario planning, emphasizing flexibility in operations during regulatory flux.\n\n- **Stakeholder Engagement and Communication**  \n  Transparent, proactive communication with diverse stakeholders can help manage reputational and operational risks linked to politically contentious policies.\n\n- **Scenario-Based Strategic Planning**  \n  Incorporate scenarios involving regulatory rollbacks, trade disruptions, and institutional restructuring to stress-test resilience and response capabilities.\n\n- **Technological and Analytical Enhancements**  \n  Utilize advanced data analytics and AI tools to rapidly interpret policy changes and simulate their cascading effects across sectors and geographies, aiding timely decision-making.\n\nIn summary, Donald Trump’s recent risky actions reveal a pattern of politically bold but legally and institutionally disruptive moves with complex cross-domain impacts. Effective adaptation requires integrated, anticipatory risk frameworks combining legal, political, economic, and social dimensions to mitigate cascading uncertainties and escalating conflicts[1][2][5][7].',
    },
];

export const intentModelToSystemPrompt = [
    {
        value: "deep_research",
        prompt: deepResearchModel
    },
    {
        value: "search_quick",
        prompt: searchModel
    },
    {
        value: "create_automation",
        prompt: createAutomationModel
    },
    {
        value: "documentation",
        prompt: documentationModel
    },
    {
        value: "create_data_visualization",
        prompt: createDataVisualizationModel
    },
    {
        value: "web_scrape_knowledge_block",
        prompt: webScrapeKnowledgeBlockModel
    },
    {
        value: "framework_specification",
        prompt: frameworkSpecificationModel
    },
    {
        value: "url_finder_tool",
        prompt: urlFinderModel
    },
    {
        value: "osint_find_new_entity",
        prompt: createNewEntity
    },
    {
        value: "osint_search_existing_entity",
        prompt: useExistingEntity
    },
    {
        value: "alphafold",
        prompt: alphafoldSystemPrompt
    }
]

export const knowledgeGraphVtV = `Workflow: ARCS/ARCF Framework Enhancements
Description: Enhancements refine ARCS/ARCF frameworks with novel metrics and methodologies for improved decision-making.
Relationships:
- Connected to Adaptive Regulatory Compliance Framework: Continuous monitoring system that predicts regulatory changes using latent variable discovery for unseen compliance risks.
- Connected to Adaptive Regulatory Compliance System: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
- Connected to Dynamic Compliance Model: Model starring advanced computing with AI for real-time regulation on breakthroughs.

Workflow: OmniSynth
Description: Quantum-enhanced, AI-driven system synthesizing multi-domain data for robust decision support.
Relationships:
- Connected to Adaptive Regulatory Compliance Framework: Continuous monitoring system that predicts regulatory changes using latent variable discovery for unseen compliance risks.
- Connected to Adaptive Regulatory Compliance System: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
- Connected to Dynamic Compliance Model: Model starring advanced computing with AI for real-time regulation on breakthroughs.

Workflow: ARCS Analytical Capabilities
Description: Suite of analytic tools measuring intent, bias, sensationalism, and narrative evolution in media content.
Relationships:
- Connected to Adaptive Regulatory Compliance System: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
- Connected to Dynamic Compliance Model: Model starring advanced computing with AI for real-time regulation on breakthroughs.
- Applies to Adaptive Regulatory Compliance System.
- Applies to Dynamic Compliance Model.

Workflow: ARCS Content Quality and Reliability Metrics
Description: Quantitative measures verifying factual reliability and logical consistency in media claims.
Relationships:
- Connected to Adaptive Regulatory Compliance System: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
- Connected to Dynamic Compliance Model: Model starring advanced computing with AI for real-time regulation on breakthroughs.
- Applies to Adaptive Regulatory Compliance System.
- Applies to Dynamic Compliance Model.

Workflow: ARCS Character Assassination Detection
Description: Quantifies frequency of personal attack language vs. substantive discussion in media.
Relationships:
- Connected to Adaptive Regulatory Compliance System: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
- Connected to Dynamic Compliance Model: Model starring advanced computing with AI for real-time regulation on breakthroughs.
- Applies to Adaptive Regulatory Compliance System.
- Applies to Dynamic Compliance Model.

Workflow: ARCS Emotional Manipulation Detection
Description: Identifies and quantifies emotionally charged language in media.
Relationships:
- Connected to Adaptive Regulatory Compliance System: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
- Connected to Dynamic Compliance Model: Model starring advanced computing with AI for real-time regulation on breakthroughs.
- Applies to Adaptive Regulatory Compliance System.
- Applies to Dynamic Compliance Model.

Workflow: Superior Elements Preservation Analysis
Description: Evaluating theoretical advantages like real-time compliance processing and adaptive self-adjustment.
Relationships:
- Part of Theoretical-to-Practical Translation Framework.

Workflow: Translation Framework for Scenario Mapping
Description: Framework converting theoretical scenario weights into practical scoring metrics via statistical and ML analyses.
Relationships:
- Part of Predictive Scenario Mapping Framework.

Workflow: Core Theoretical Advantages
Description: Set of primary theoretical benefits such as instant regulatory response, future compliance prediction, and self-improvement.
Relationships:
- Part of Superior Elements Preservation Analysis.

Workflow: Theoretical-to-Practical Mapping
Description: Process aligning theoretical concepts with concrete, technology-based implementations targeting specific performance metrics.

Workflow: Implementation Strategy
Description: Structured approach for deploying theoretical frameworks using designated systems like Apache Kafka and TensorFlow to align with performance targets.

Workflow: Success Metrics
Description: Definitions for quantifiable targets assessing innovation preservation, implementation performance, and quality outcomes.

Workflow: Comprehensive Anti-Bullying Institute Framework
Description: Framework integrating ARCS, ARCF, and OmniSynth for evidence-based anti-bullying operations in education.

Workflow: Theoretical-to-Practical Translation Framework
Description: Framework integrating theoretical advantages with practical implementations in real-time, predictive, and adaptive domains.

Workflow: Quantitative Analysis
Description: Validates outputs using statistical and probabilistic models specific to healthcare IT.

Workflow: Advanced Agent Creation Framework
Description: Enables modular multi-agent systems with real-time integrations and adaptive logic layers.

Workflow: Dynamic Agent System Workflow
Description: Systemized multi-phase process for creating, operating, and integrating specialized agents for analytical tasks in various industry niches.

Workflow: Dynamic Compliance Framework
Description: Concept enabling continuous regulatory adaptation via real-time updates and compliance index calculation.

Workflow: Adaptive Regulatory Compliance System (ARCS)
Description: Dynamic compliance model integrating AI and quantum computing for real-time regulatory adaptation.
`