import pLimit from "p-limit"
import { v4 as uuidv4 } from 'uuid'
import { amendmentFillingService } from "../../src/services/amendments/index.js"
(
    async function () {

        const limit = pLimit(4) // adjust concurrency based on system resources

        // Hypothetical amendment situations
        const scenarios = [
            {
                "name": "Amended Return for Incorrect Filing",
                "formName": "1040X",
                "forms": ["1040X", "SCH1"],
                "auditReport": "Amendment required due to discovery of unreported state tax refund income. Corrected filing increases taxable income and results in $2,750 additional liability. Form 1040X is mandatory. dont choose anything else , only 1040X.schedule document is not needed"
            },
            {
                "name": "Freelance Income Omission",
                "formName": "SCH1",
                "forms": ["SCH1", "1040X"],
                "auditReport": "Unreported freelance consulting income of $9,200 discovered. Schedule 1 captures the income, and Form 1040X reflects the amendment. Additional $2,300 owed."
            },
            {
                "name": "Additional Tax Liability",
                "formName": "SCH2",
                "forms": ["SCH2", "1040X"],
                "auditReport": "Audit found unreported Additional Medicare Tax of $1,050. Schedule 2 and 1040X required. Amendment increases total liability by $1,050."
            },
            {
                "name": "Missed Energy Credit",
                "formName": "SCH3",
                "forms": ["SCH3", "1040X"],
                "auditReport": "Taxpayer failed to claim $750 Residential Energy Credit. Filing Schedule 3 with 1040X reduces net tax by $750."
            },
            {
                "name": "Itemized Deductions Update",
                "formName": "SCHA",
                "forms": ["SCHA", "1040X"],
                "auditReport": "Unclaimed mortgage interest ($6,400) and charitable donations ($2,200) found. Schedule A required. Amendment reduces tax owed by $1,850."
            },
            {
                "name": "Dividend Distribution Correction",
                "formName": "SCHB",
                "forms": ["SCHB", "1040X"],
                "auditReport": "Corrected 1099-DIV shows $3,600 more dividends. Schedule B captures dividends, Form 1040X adjusts totals. Amendment adds $940 tax liability."
            },
            {
                "name": "Business Income Adjustment",
                "formName": "SCHC",
                "forms": ["SCHC", "1040X"],
                "auditReport": "Unreported business expense disallowance increased income by $12,000. Schedule C and 1040X required. Amendment adds $2,800 tax."
            },
            {
                "name": "Capital Gain Misreporting",
                "formName": "SCHD",
                "forms": ["SCHD", "1040X"],
                "auditReport": "Sale of stock was misreported as long-term instead of short-term. $5,000 gain difference. Schedule D required. Amendment adds $1,200 liability."
            },
            {
                "name": "Rental Property Correction",
                "formName": "SCH E",
                "forms": ["SCH E", "1040X"],
                "auditReport": "Rental depreciation omitted for property in Phoenix. Schedule E correction decreases taxable income, creating $1,650 refund."
            },
            {
                "name": "Self Employment Tax Correction",
                "formName": "SCHSE",
                "forms": ["SCHSE", "1040X"],
                "auditReport": "Self-employment income understated by $7,500. Schedule SE correction adds $1,060 in self-employment tax."
            },
            {
                "name": "Farm Loss Update",
                "formName": "SCHF",
                "forms": ["SCHF", "1040X"],
                "auditReport": "Amendment required due to unreported crop insurance proceeds. Farm loss reduced, increasing taxable income. Additional $1,400 owed."
            },
            {
                "name": "Household Employment Update",
                "formName": "SCHH",
                "forms": ["SCHH", "1040X"],
                "auditReport": "Audit revealed unfiled household employee wages of $5,000. Schedule H required. Amendment creates $600 in Social Security and Medicare taxes."
            },
            {
                "name": "Earned Income Credit Adjustment",
                "formName": "SCHEIC",
                "forms": ["SCHEIC", "1040X"],
                "auditReport": "EIC eligibility was miscalculated due to dependent income. Correction increases refundable credit by $1,200."
            },
            {
                "name": "Child Credit Correction",
                "formName": "SCH8812",
                "forms": ["SCH8812", "1040X"],
                "auditReport": "Taxpayer failed to claim additional $2,000 for a qualifying dependent. Schedule 8812 required. Refund increases by $2,000."
            },
            {
                "name": "Capital Asset Sale Adjustment",
                "formName": "8949",
                "forms": ["8949", "SCHD", "1040X"],
                "auditReport": "Stock sale was omitted from Form 8949. $15,000 gain required to be reported. Adds $3,600 in tax liability."
            },
            {
                "name": "Premium Tax Credit Reconciliation",
                "formName": "8962",
                "forms": ["8962", "1040X", "1095-A"],
                "auditReport": "Incorrect Premium Tax Credit applied. Marketplace Form 1095-A shows over-advance of $2,500. Filing Form 8962 increases tax owed by $2,500."
            },
            {
                "name": "Child Care Expense Adjustment",
                "formName": "2441",
                "forms": ["2441", "1040X"],
                "auditReport": "Daycare expenses of $4,000 omitted. Claiming credit reduces tax by $1,000."
            },
            {
                "name": "Education Credit Correction",
                "formName": "8863",
                "forms": ["8863", "1040X"],
                "auditReport": "American Opportunity Credit of $2,500 was not claimed. Filing Form 8863 with 1040X produces $2,500 refund."
            },
            {
                "name": "Foreign Tax Credit Claim",
                "formName": "1116",
                "forms": ["1116", "1040X"],
                "auditReport": "Foreign taxes of $1,200 on dividends not claimed. Form 1116 required. Amendment provides $1,200 credit refund."
            },
            {
                "name": "Alternative Minimum Tax Adjustment",
                "formName": "6251",
                "forms": ["6251", "1040X"],
                "auditReport": "Taxpayer originally miscalculated AMT. Correct computation increases tax by $1,100."
            },
            {
                "name": "Estimated Tax Underpayment",
                "formName": "2210",
                "forms": ["2210", "1040X"],
                "auditReport": "Failure to pay sufficient quarterly estimated tax results in $650 penalty. Form 2210 required."
            },
            {
                "name": "Early Withdrawal Penalty",
                "formName": "5329",
                "forms": ["5329", "1040X"],
                "auditReport": "Premature IRA distribution omitted. $10,000 withdrawal incurs $1,000 penalty. Form 5329 required."
            },
            {
                "name": "HSA Distribution Correction",
                "formName": "8889",
                "forms": ["8889", "1040X"],
                "auditReport": "Audit revealed HSA distribution misclassified. Taxable portion adds $850 liability."
            },
            {
                "name": "IRA Contribution Correction",
                "formName": "8606",
                "forms": ["8606", "1040X"],
                "auditReport": "Nondeductible IRA contribution not reported. Filing Form 8606 prevents double taxation and corrects basis. Refund increased $300."
            },
            {
                "name": "Business Property Sale",
                "formName": "4797",
                "forms": ["4797", "1040X"],
                "auditReport": "Unreported sale of machinery ($20,000) identified. Gain reported on Form 4797 adds $5,000 in tax owed."
            },
            {
                "name": "Section 1256 Contracts",
                "formName": "6781",
                "forms": ["6781", "1040X"],
                "auditReport": "Misreported futures contracts corrected. $8,000 gain omitted. Amendment adds $1,800 tax."
            },
            {
                "name": "Business Use of Home",
                "formName": "8829",
                "forms": ["8829", "SCHC", "1040X"],
                "auditReport": "Home office expenses of $3,200 unclaimed. Filing Form 8829 lowers taxable income and produces $900 refund."
            },
            {
                "name": "Foreign Earned Income Exclusion",
                "formName": "2555",
                "forms": ["2555", "1040X"],
                "auditReport": "Taxpayer worked abroad. Excluded $20,000 not claimed. Amendment reduces tax by $4,500."
            },
            {
                "name": "Homebuyer Credit Repayment",
                "formName": "5405",
                "forms": ["5405", "1040X"],
                "auditReport": "Amendment triggered by required $500 repayment of First-Time Homebuyer Credit. Form 5405 required."
            },
            {
                "name": "Net Investment Income Tax",
                "formName": "8960",
                "forms": ["8960", "1040X"],
                "auditReport": "Investment income exceeded threshold. Additional $1,750 NIIT owed. Filing Form 8960 required."
            },
            {
                "name": "Injured Spouse Claim",
                "formName": "8379",
                "forms": ["8379", "1040X"],
                "auditReport": "Refund offset to spouse’s debt improperly applied. Injured spouse allocation protects $1,200 of refund."
            },
            {
                "name": "Casualty Loss Claim",
                "formName": "4684",
                "forms": ["4684", "1040X"],
                "auditReport": "Taxpayer suffered home damage of $15,000. Loss unclaimed. Filing Form 4684 creates $3,500 refund."
            },
            {
                "name": "Passive Activity Limitation",
                "formName": "8582",
                "forms": ["8582", "1040X"],
                "auditReport": "Rental losses disallowed incorrectly. Correct application allows $2,800 deduction. Amendment reduces tax by $750."
            },
            {
                "name": "Archer MSA Correction",
                "formName": "8853",
                "forms": ["8853", "1040X"],
                "auditReport": "Unreported Archer MSA distribution adds $1,200 liability."
            },
            {
                "name": "Investment Interest Deduction",
                "formName": "4952",
                "forms": ["4952", "1040X"],
                "auditReport": "Unclaimed $4,500 investment interest expense. Filing Form 4952 reduces tax owed by $1,100."
            },
            {
                "name": "Child’s Interest Reporting",
                "formName": "8814",
                "forms": ["8814", "1040X"],
                "auditReport": "Child’s $2,000 interest income unreported. Parent elects to report. Adds $300 tax."
            },
            {
                "name": "Bond Interest Exclusion",
                "formName": "8815",
                "forms": ["8815", "1040X"],
                "auditReport": "Taxpayer qualified to exclude $1,800 savings bond interest. Refund increases $450."
            },
            {
                "name": "Installment Sale Reporting",
                "formName": "6252",
                "forms": ["6252", "1040X"],
                "auditReport": "Installment sale of land not properly reported. Correct reporting adds $3,200 liability."
            },
            {
                "name": "Farm Rental Reporting",
                "formName": "4835",
                "forms": ["4835", "1040X"],
                "auditReport": "Farm rental income underreported by $5,500. Amendment required. Adds $1,300 tax."
            },
            {
                "name": "QBI Deduction Simplified",
                "formName": "8995",
                "forms": ["8995", "1040X"],
                "auditReport": "Taxpayer omitted Qualified Business Income deduction of $7,000. Form 8995 reduces tax owed by $1,700."
            },
            {
                "name": "QBI Deduction Detailed",
                "formName": "8995-A",
                "forms": ["8995-A", "1040X"],
                "auditReport": "Complex QBI calculation missed. Amendment yields $12,000 deduction, reducing tax by $2,800."
            },
            {
                "name": "Credit Reinstatement",
                "formName": "8862",
                "forms": ["8862", "1040X"],
                "auditReport": "Previously disallowed EIC now eligible. Filing Form 8862 reinstates $2,500 refundable credit."
            },
            {
                "name": "Preparer Due Diligence Update",
                "formName": "8867",
                "forms": ["8867", "1040X"],
                "auditReport": "Audit found preparer due diligence checklist missing for Head of Household claim. Form 8867 must accompany 1040X to validate claim. Refund remains unchanged but compliance required."
            },
            {
                "name": "Retirement Saver Credit",
                "formName": "8880",
                "forms": ["8880", "1040X"],
                "auditReport": "Saver’s Credit of $400 not claimed. Amendment lowers tax owed by $400."
            },
            {
                "name": "Refund Allocation Update",
                "formName": "8888",
                "forms": ["8888", "1040X"],
                "auditReport": "Taxpayer requested refund allocation to savings bond omitted. Form 8888 ensures allocation. Refund direction corrected."
            },
            {
                "name": "Disaster Retirement Distribution",
                "formName": "8915F",
                "forms": ["8915F", "1040X"],
                "auditReport": "Qualified disaster distribution of $12,000 incorrectly taxed. Form 8915-F spreads income, reducing current liability by $2,400."
            },
            {
                "name": "Corrected Wages",
                "formName": "W-2c",
                "forms": ["W-2c", "1040X"],
                "auditReport": "Corrected W-2c issued for underreported wages. $4,800 increase results in $900 additional tax."
            },
            {
                "name": "Corrected Wage Transmission",
                "formName": "W-3c",
                "forms": ["W-3c", "W-2c", "1040X"],
                "auditReport": "Employer issued W-3c correcting totals. Corresponding W-2c changes increase taxable income. Additional $1,250 tax owed."
            },
            {
                "name": "Marketplace Statement Correction",
                "formName": "1095-A",
                "forms": ["1095-A", "8962", "1040X"],
                "auditReport": "Corrected Form 1095-A shows advance premium credit mismatch. Filing Form 8962 adjusts $1,800 repayment."
            },
            {
                "name": "Partnership K-1 Adjustment",
                "formName": "SCHK1",
                "forms": ["SCHK1", "1040X"],
                "auditReport": "Corrected K-1 from partnership shows $9,500 extra income. Filing required. Amendment adds $2,200 tax owed."
            },
            {
                "name": "S Corporation K-1 Adjustment",
                "formName": "SCHK1S",
                "forms": ["SCHK1S", "1040X"],
                "auditReport": "S-corporation issued corrected K-1 with $6,000 additional dividends. Amendment increases tax by $1,450."
            },
            {
                "name": "Deceased Taxpayer Refund Claim",
                "formName": "1310",
                "forms": ["1310", "1040X"],
                "auditReport": "Refund due to deceased taxpayer must be claimed by surviving spouse. Filing Form 1310 is required with 1040X."
            },
            {
                "name": "Estate K-1 Adjustment",
                "formName": "SCHK1-1041",
                "forms": ["SCHK1-1041", "1040X"],
                "auditReport": "Estate issued corrected Schedule K-1 with misreported deductions. Filing amendment corrects $3,000 underreported income. $720 additional tax owed."
            }
        ]

        // main agent

        const results = await Promise.allSettled(
            [scenarios[15]].map(scenario =>
                limit(() => {
                    const uuid = uuidv4()
                    console.log(uuid, "is session Id!")
                    amendmentFillingService({
                        fileNamespace: "642vhch18j",
                        analysisReport: `Amendment Opportunities Identified
================================================================
TAX YEAR 2022 (Form 1040 2022 – file name “Brooks, Tauren - 2023.pdf”)
----------------------------------------------------------------
Issue 1 Incorrect filing status & standard deduction  
• Return shows a $12,950 standard deduction (single/MFS), yet the taxpayer lists one qualifying child (Gasani Hornsby) and therefore appears eligible for Head-of-Household (HOH) status.  
• HOH standard deduction for 2022 is $19,400 (Rev. Proc. 2021-45, §3.12).  
• Under-claimed deduction = $6,450, overstating taxable income by the same amount.

Issue 2 Earned Income Credit (EIC) not claimed  
• Line 27 (EIC) is blank.  
• With one qualifying child and an AGI of $19,757, taxpayer meets all tests in Pub. 596 (2022).  
• Approximate 2022 EIC for one child at this AGI ≈ $3,733 (IRS EIC Table, Pub. 596, p. 33).

Issue 3 Child Tax Credit/Additional CTC not claimed  
• Lines 19 & 28 are blank.  
• 2022 CTC = $2,000 per qualifying child; up to $1,500 refundable (IRC §24(h); Sch. 8812 Inst.).  
• Potential refundable Additional CTC ≈ $1,500; non-refundable portion up to $500 (subject to tax liability).

Corrective action (TY 2022)  
• File Form 1040-X:  
  – Change filing status to HOH.  
  – Replace line 12 with $19,400.  
  – Add Schedule EIC.  
  – Add Schedule 8812 for CTC/ACTC.  
  – Attach revised Form 1040 & all schedules, child’s SSN proof, and HOH support documents (Pub. 501 checklist).  
• Statute: Original return filed 2023; 3-year refund window open until April 15 2026 (IRC §6511).

Estimated impact: Refund increase likely > $6,000 (exact figure depends on withholding and other credits).

----------------------------------------------------------------
TAX YEAR 2023 (Form 1040 2023 – file name “Brooks, Tauren - 2024.pdf”)
----------------------------------------------------------------
Issue 4 Over-stated standard deduction  
• Return shows $21,900 on line 12.  
• For 2023 HOH, the correct amount is $20,800 (Rev. Proc. 2022-38, §3.12).  
• Excess deduction = $1,100, reducing taxable income incorrectly.

Tax effect (approx.)  
• First-bracket rate 10 % ⇒ minimum additional tax ≈ $110 (could be 12 % if taxable income exceeds 11 ,000, max $132).  
• Because the taxpayer’s tax before credits was only $1,053, correcting the deduction will increase tax and reduce refund by roughly $110–$132.

Corrective action (TY 2023)  
• File Form 1040-X to reduce standard deduction to $20,800.  
• Recompute tax, CTC limitation, and refund; remit any balance due plus interest (IRC §6601).  
• No change expected to EIC or ACTC amounts because they use AGI, not taxable income.

----------------------------------------------------------------
TAX YEAR 2024 (Form 1040 2024 – file name “Brooks, Tauren - 2025.pdf”)
----------------------------------------------------------------
No amendment opportunity found  
• HOH standard deduction of $21,900 matches Rev. Proc. 2023-34.  
• Credits (EIC $2,662; CTC $2,000 split between lines 19 & 28) are within statutory limits for one child and AGI $32,439.  
• No mathematical or compliance errors detected from the supplied data.

================================================================
Summary Table
================================================================
Year | Amendment Needed | Brief Explanation  
---- | ---------------- | ------------------  
2022 | YES | HOH status & $6,450 larger deduction; missed EIC & CTC/ACTC.  
2023 | YES | Standard deduction overstated by $1,100 (HOH should be $20,800).  
2024 | NO  | Figures align with IRS 2024 rules; no errors located.

================================================================
Supporting IRS References
• Rev. Proc. 2021-45 (2022 standard-deduction amounts).  
• Rev. Proc. 2022-38 (2023 standard-deduction amounts).  
• Rev. Proc. 2023-34 (2024 standard-deduction amounts).  
• IRS Publication 596 (2022) – EIC tables & eligibility tests.  
• IRS Schedule 8812 Instructions (2022) – Child Tax Credit rules.  
• IRS Publication 501 (2022 & 2023) – Head-of-Household requirements.  

================================================================
Next Steps for Taxpayer
1. Prepare two Forms 1040-X: one for TY 2022 (refund) and one for TY 2023 (repayment).  
2. Attach revised Form 1040, Schedule EIC, Schedule 8812, and any W-2/1099 copies for each amended year.  
3. Include documentation proving the child lived with the taxpayer > 6 months (school, medical, or daycare records) to substantiate HOH & EIC.  
4. Mail each 1040-X in a separate envelope per IRS instructions or e-file if software permits.  
5. For TY 2023, pay the small balance due promptly to limit interest.  

No other verifiable amendment opportunities were identified in the provided returns after comprehensive review.`,
                        auditReport: JSON.stringify("believe analysis report. "),
                        sessionId: "6a611993-db6d-43a9-acb9-bfd5220b8968"
                    })
                }
                )
            )
        )
        // wait for 100 ms
        await new Promise(resolve => setTimeout(resolve, 1000000))
    }
)()

