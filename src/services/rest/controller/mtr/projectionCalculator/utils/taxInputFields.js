// Complete userInput field definitions extracted from fed.js

export const taxInputFields = {
    // Basic Information
    basic: {
        filing_status: {
            label: "Filing Status",
            type: "select",
            options: [
                "Single",
                "Married Filing Jointly",
                "Married Filing Separately",
                "Head of Household"
            ],
            required: true,
            description: "Your filing status determines your tax brackets, standard deduction, and credit eligibility. Choose the status that applies to you on the last day of the tax year.",
            tooltip: "Single: Unmarried or legally separated. MFJ: Married and filing together. MFS: Married but filing separately. HOH: Unmarried and paying more than half the cost of maintaining a home for a qualifying person."
        },
        age: {
            label: "Your Age",
            type: "number",
            required: true,
            description: "Your age on December 31 of the tax year. Taxpayers 65 or older qualify for a higher standard deduction.",
            tooltip: "Enter your age as of the last day of the tax year (December 31, 2025). If 65 or older, you qualify for an additional standard deduction."
        },
        is_blind: {
            label: "Are you blind?",
            type: "checkbox",
            description: "Check if you are legally blind. This qualifies you for an additional standard deduction amount.",
            tooltip: "You're considered blind if your best eye can't see better than 20/200 with glasses, or your field of vision is 20 degrees or less. Qualifies for additional standard deduction."
        },
        spouse_age: {
            label: "Spouse Age",
            type: "number",
            condition: (data) => data.filing_status === "Married Filing Jointly",
            tooltip: "Enter your spouse's age as of December 31, 2025. If 65 or older, qualifies for additional standard deduction."
        },
        spouse_is_blind: {
            label: "Is spouse blind?",
            type: "checkbox",
            condition: (data) => data.filing_status === "Married Filing Jointly",
            tooltip: "Check if your spouse is legally blind. Qualifies for an additional standard deduction amount."
        }
    },

    // State Tax Information
    state: {
        state: {
            label: "State of Residence",
            type: "select",
            options: [
                "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
                "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
                "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
                "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
                "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
            ],
            required: true,
            description: "Select your state of residence for 2025. Our calculator covers all 50 states with updated 2025 tax rules, including states with no income tax.",
            tooltip: "Choose the state where you lived for most of the year. Nine states have no income tax: AK, FL, NV, NH, SD, TN, TX, WA, WY"
        },
        residency_months: {
            label: "Months of Residency in State",
            type: "number",
            default: 12,
            min: 1,
            max: 12,
            required: true,
            tooltip: "Number of months you lived in this state during the tax year. Part-year residents should enter actual months of residency."
        },
        state_filing_status: {
            label: "State Filing Status",
            type: "select",
            options: [
                "Single",
                "Married Filing Jointly",
                "Married Filing Separately",
                "Head of Household",
                "Widow(er)"
            ],
            required: true,
            tooltip: "Your filing status for state tax purposes. Usually matches federal filing status, but some states have different rules."
        },
        state_addbacks: {
            label: "State-Specific Add-backs",
            type: "currency",
            default: 0,
            tooltip: "State-specific adjustments added back to federal AGI",
            detailedTooltip: {
                title: "State-Specific Add-Backs",
                description: "Income items not taxed federally but taxed by the state",
                examples: [
                    "Municipal bond interest from out-of-state bonds",
                    "Federal tax refunds (if previously deducted)",
                    "529 plan non-qualified withdrawals",
                    "Certain federal deductions not allowed by state",
                    "State-specific income adjustments"
                ]
            }
        },
        state_subtractions: {
            label: "State-Specific Subtractions",
            type: "currency",
            default: 0,
            tooltip: "State-specific adjustments subtracted from federal AGI",
            detailedTooltip: {
                title: "State-Specific Subtractions",
                description: "Income taxed federally but not by the state",
                examples: [
                    "US government bond interest",
                    "Certain pension income (varies by state)",
                    "State tax refunds",
                    "Social Security benefits (in some states)",
                    "Railroad retirement benefits",
                    "Military retirement pay (varies by state)"
                ]
            }
        },
        use_state_itemized: {
            label: "Use State Itemized Deductions",
            type: "checkbox",
            default: false,
            tooltip: "Check if you want to itemize deductions for state tax purposes. You can itemize for state even if you take the standard deduction federally (and vice versa)."
        },
        state_itemized_total: {
            label: "State Itemized Deductions Total",
            type: "currency",
            default: 0,
            condition: (data) => data.use_state_itemized === true,
            tooltip: "Total itemized deductions for state tax purposes",
            detailedTooltip: {
                title: "State Itemized Deductions",
                description: "Allowable itemized deductions for state tax calculation",
                examples: [
                    "State and local taxes not deducted federally (if applicable)",
                    "Medical expenses over threshold (state threshold may differ)",
                    "Charitable contributions (may have state-specific limits)",
                    "Mortgage interest (state rules may vary)",
                    "Casualty and theft losses",
                    "Other miscellaneous deductions allowed by state"
                ],
                note: "State-specific rules may differ from federal itemized deductions. Check your state's tax guidelines."
            }
        },
        state_credits: {
            label: "State Tax Credits",
            type: "currency",
            default: 0,
            tooltip: "Credits that reduce state tax liability",
            detailedTooltip: {
                title: "State Tax Credits",
                description: "Common state tax credits that reduce your tax liability",
                examples: [
                    "Pass-Through Entity Tax (PTET) Credit - Important for business owners",
                    "Dependent care credits",
                    "Education credits (tuition, textbooks, supplies)",
                    "Historic rehabilitation credits",
                    "Renewable energy credits (solar, wind, geothermal)",
                    "Film production credits",
                    "Research & development (R&D) credits",
                    "Low-income housing credits",
                    "Agricultural preservation credits"
                ],
                note: "Credit availability and amounts vary significantly by state. Consult your state's tax authority for eligible credits."
            }
        },
        state_payments: {
            label: "State Tax Payments",
            type: "currency",
            default: 0,
            tooltip: "Total state tax payments made during the year, including withholding from paychecks and estimated tax payments."
        }
    },

    // K-1 Pass-Through Income
    k1: {
        entity_name: {
            label: "Entity Name",
            type: "text",
            required: true,
            tooltip: "Name of the partnership, S corporation, or trust issuing the K-1"
        },
        entity_type: {
            label: "Entity Type",
            type: "select",
            options: [
                "Partnership (Form 1065)",
                "S Corporation (Form 1120-S)",
                "Estate/Trust (Form 1041)"
            ],
            required: true,
            tooltip: "Type of pass-through entity. Partnerships use Form 1065, S Corps use 1120-S, and Estates/Trusts use 1041."
        },
        ein: {
            label: "EIN (Optional)",
            type: "text",
            tooltip: "Employer Identification Number - for reference purposes"
        },
        investment_type: {
            label: "Investment Type",
            type: "select",
            options: [
                "Passive",
                "Active",
                "Portfolio"
            ],
            required: true,
            tooltip: "Passive: Limited partnerships, rental properties where you don't materially participate. Active: Business where you materially participate >500 hours/year. Portfolio: Investment income only.",
            detailedTooltip: {
                title: "Investment Type Classification",
                description: "This determines how income/losses are treated for tax purposes",
                examples: [
                    "Passive: Rental properties, limited partnership interests where owner doesn't materially participate",
                    "Active: Business operations where owner works >500 hours/year or is sole participant",
                    "Portfolio: Dividends, interest, royalties from investments"
                ],
                note: "Passive losses can only offset passive income. Active income may be subject to self-employment tax."
            }
        },
        box1_ordinary_income: {
            label: "Box 1: Ordinary Business Income (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Ordinary business income or loss from the entity's operations. This is your share of the business profit/loss."
        },
        box2_rental_real_estate: {
            label: "Box 2: Net Rental Real Estate Income (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net rental income from real estate activities. Typically passive unless you're a real estate professional."
        },
        box3_other_rental: {
            label: "Box 3: Other Net Rental Income (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net rental income from non-real estate property (equipment leasing, etc.)"
        },
        box4_guaranteed_payments: {
            label: "Box 4: Guaranteed Payments",
            type: "currency",
            default: 0,
            tooltip: "Payments guaranteed to partners regardless of partnership income. Similar to salary but for partners. Subject to self-employment tax."
        },
        box5_interest: {
            label: "Box 5: Interest Income",
            type: "currency",
            default: 0,
            tooltip: "Interest income earned by the entity and passed through to you. Typically portfolio income."
        },
        box6a_ordinary_dividends: {
            label: "Box 6a: Ordinary Dividends",
            type: "currency",
            default: 0,
            tooltip: "Total dividends received. Portfolio income not subject to self-employment tax."
        },
        box6b_qualified_dividends: {
            label: "Box 6b: Qualified Dividends",
            type: "currency",
            default: 0,
            tooltip: "Portion of dividends eligible for lower capital gains tax rates. Must meet holding period requirements."
        },
        box7_royalties: {
            label: "Box 7: Royalties",
            type: "currency",
            default: 0,
            tooltip: "Royalty income from patents, copyrights, oil/gas interests, etc."
        },
        box8_short_term_gains: {
            label: "Box 8: Net Short-Term Capital Gain (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net gain or loss from sale of capital assets held 1 year or less. Taxed as ordinary income."
        },
        box9a_long_term_gains: {
            label: "Box 9a: Net Long-Term Capital Gain (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net gain or loss from sale of capital assets held more than 1 year. Taxed at preferential rates."
        },
        box9b_collectibles_gains: {
            label: "Box 9b: Collectibles (28%) Gain (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Gains from collectibles (art, coins, stamps, etc.) taxed at maximum 28% rate."
        },
        box9c_unrecaptured_1250: {
            label: "Box 9c: Unrecaptured Section 1250 Gain",
            type: "currency",
            default: 0,
            tooltip: "Depreciation recapture on real estate. Taxed at maximum 25% rate."
        },
        box10_section_1231: {
            label: "Box 10: Net Section 1231 Gain (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Gain or loss from sale of business property. Gains taxed as capital gains, losses as ordinary."
        },
        box11_other_income: {
            label: "Box 11: Other Income (Loss)",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Other income or loss not classified elsewhere."
        },
        box13_section179: {
            label: "Box 13: Section 179 Deduction",
            type: "currency",
            default: 0,
            tooltip: "Your share of Section 179 expensing for equipment/property purchases. Limited by overall income."
        },
        box13_other_deductions: {
            label: "Box 13: Other Deductions",
            type: "currency",
            default: 0,
            tooltip: "Other deductions passed through (charitable contributions, investment expenses, etc.)"
        },
        box13_credits: {
            label: "Box 13: Credits",
            type: "currency",
            default: 0,
            tooltip: "Tax credits passed through (low-income housing, renewable energy, R&D credits, etc.)"
        },
        box14_self_employment: {
            label: "Box 14: Self-Employment Earnings",
            type: "currency",
            default: 0,
            tooltip: "Earnings subject to self-employment tax (15.3%). Typically applies to general partners and active LLC members."
        },
        qbi_amount: {
            label: "Qualified Business Income (QBI)",
            type: "currency",
            default: 0,
            tooltip: "Income eligible for Section 199A deduction (up to 20%). Critical for pass-through deduction calculation.",
            detailedTooltip: {
                title: "Qualified Business Income (QBI) - Section 199A",
                description: "QBI is the net amount of income, gain, deduction, and loss from qualified trades or businesses",
                examples: [
                    "Includes: Ordinary business income from US-based trades or businesses",
                    "Excludes: W-2 wages, guaranteed payments, investment income, foreign income",
                    "Excludes: Specified Service Trade or Business (SSTB) income above thresholds"
                ],
                note: "Up to 20% of QBI may be deductible, subject to limitations based on W-2 wages, property basis, and income level."
            }
        },
        state_addbacks: {
            label: "State-Specific Add-Backs",
            type: "currency",
            default: 0,
            tooltip: "State tax adjustments that increase your state taxable income from this K-1."
        },
        state_subtractions: {
            label: "State-Specific Subtractions",
            type: "currency",
            default: 0,
            tooltip: "State tax adjustments that decrease your state taxable income from this K-1."
        },
        state_ptet_paid: {
            label: "State Pass-Through Entity Tax (PTET) Paid",
            type: "currency",
            default: 0,
            tooltip: "Tax paid by the entity on your behalf at the state level. This is a credit against your state tax liability.",
            detailedTooltip: {
                title: "Pass-Through Entity Tax (PTET)",
                description: "Many states now allow pass-through entities to pay tax at the entity level",
                examples: [
                    "Benefits: Converts non-deductible state tax into deductible business expense",
                    "Credit: You receive a credit for tax paid on your behalf",
                    "Common in: CA, NY, NJ, CT, and many other states post-SALT cap"
                ],
                note: "This is increasingly common as a workaround to the $10,000 SALT deduction cap. Check if your state offers PTET election."
            }
        }
    },

    // Income
    income: {
        wages: {
            label: "W-2 Wages",
            type: "currency",
            default: 0,
            tooltip: "Total wages, salaries, and tips from all W-2 forms (Box 1). This is your income from employment before any deductions."
        },
        self_employment_income: {
            label: "Self-Employment Income",
            type: "currency",
            default: 0,
            tooltip: "Net profit from self-employment, freelancing, or business activities (Schedule C). Enter the net amount after business expenses."
        },
        interest_income: {
            label: "Interest Income",
            type: "currency",
            default: 0,
            tooltip: "Interest earned from savings accounts, CDs, bonds, and other interest-bearing accounts. Reported on Form 1099-INT."
        },
        dividends: {
            label: "Dividend Income",
            type: "currency",
            default: 0,
            tooltip: "Total dividends received from stocks, mutual funds, and other investments. Reported on Form 1099-DIV."
        },
        qualified_dividends: {
            label: "Qualified Dividends",
            type: "currency",
            default: 0,
            tooltip: "Dividends that qualify for lower capital gains tax rates (typically from US corporations held for 60+ days). Found on Form 1099-DIV Box 1b."
        },
        short_term_gains: {
            label: "Short-Term Capital Gains/Losses",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net gain or loss from sale of assets held 1 year or less. Taxed as ordinary income. Enter losses as negative numbers."
        },
        long_term_gains: {
            label: "Long-Term Capital Gains/Losses",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net gain or loss from sale of assets held more than 1 year. Taxed at preferential capital gains rates. Enter losses as negative numbers."
        },
        capital_loss_carryover: {
            label: "Capital Loss Carryover from Prior Year",
            type: "currency",
            default: 0,
            tooltip: "Unused capital losses from prior years that can offset current year gains. Maximum $3,000 can offset ordinary income per year."
        },
        cap_loss_carry_st: {
            label: "Short-Term Capital Loss Carryover",
            type: "currency",
            default: 0,
            tooltip: "Short-term capital loss carryover from prior year (applied before netting current year gains/losses)."
        },
        cap_loss_carry_lt: {
            label: "Long-Term Capital Loss Carryover",
            type: "currency",
            default: 0,
            tooltip: "Long-term capital loss carryover from prior year (applied before netting current year gains/losses)."
        },
        nol_carryover: {
            label: "Net Operating Loss (NOL) Carryover",
            type: "currency",
            default: 0,
            tooltip: "Business losses from prior years that can offset current income",
            detailedTooltip: {
                title: "Net Operating Loss (NOL) Carryover",
                description: "NOLs are business losses from prior years that exceed your income in those years. They can be carried forward to offset taxable income in future years.",
                examples: [
                    "Post-2020 NOLs: Can offset up to 80% of current taxable income",
                    "Pre-2018 NOLs: Can offset up to 100% of current taxable income",
                    "NOLs can be carried forward indefinitely (post-2017 losses)",
                    "Pre-2018 NOLs have a 20-year carryforward limit"
                ],
                note: "Enter the total NOL carryover from all prior years. The calculator will apply the 80% limitation for post-2020 NOLs automatically."
            }
        },
        nol_carryover_pre2018: {
            label: "Pre-2018 NOL Carryover (if any)",
            type: "currency",
            default: 0,
            tooltip: "NOL carryover from tax years before 2018 (not subject to 80% limitation)",
            detailedTooltip: {
                title: "Pre-2018 NOL Carryover",
                description: "NOLs from tax years before 2018 can offset 100% of taxable income, unlike post-2020 NOLs which are limited to 80%.",
                examples: [
                    "Tax years 2017 and earlier",
                    "Can offset up to 100% of taxable income",
                    "Has a 20-year carryforward period",
                    "Applied before post-2020 NOLs"
                ],
                note: "If you have NOLs from different years, enter pre-2018 NOLs here and post-2020 NOLs in the main NOL field above."
            }
        },
        rental_income_net: {
            label: "Net Rental Income",
            type: "currency",
            default: 0,
            allowNegative: true,
            tooltip: "Net rental income after expenses from rental properties (Schedule E). Enter net losses as negative numbers."
        },
        other_income: {
            label: "Other Income",
            type: "currency",
            default: 0,
            tooltip: "Other taxable income not covered elsewhere (prizes, awards, hobby income, jury duty pay, gambling winnings, etc.)."
        }
    },

    // Adjustments to Income
    adjustments: {
        ira_contribution: {
            label: "Traditional IRA Contribution",
            type: "currency",
            default: 0,
            tooltip: "Contributions to traditional IRA. 2025 limit: $7,000 ($8,000 if age 50+). Deductibility may be limited if covered by workplace retirement plan."
        },
        is_covered_by_ret_plan: {
            label: "Covered by retirement plan at work?",
            type: "checkbox",
            tooltip: "Check if you (or your spouse) are covered by a 401(k), pension, or other employer retirement plan. This may limit IRA deduction eligibility."
        },
        hsa_contribution: {
            label: "HSA Contribution",
            type: "currency",
            default: 0,
            tooltip: "Health Savings Account contributions. 2025 limits: $4,300 (self-only) or $8,550 (family). Additional $1,000 if age 55+. Requires HDHP coverage."
        },
        hsa_eligible_months: {
            label: "HSA Eligible Months",
            type: "number",
            default: 12,
            min: 0,
            max: 12,
            tooltip: "Number of months you had HSA-eligible High Deductible Health Plan (HDHP) coverage. Affects maximum contribution limit."
        },
        hsa_coverage_type: {
            label: "HSA Coverage Type",
            type: "select",
            options: ["self_only", "family"],
            tooltip: "Select 'self_only' for individual coverage or 'family' for family coverage. This determines your HSA contribution limit."
        },
        student_loan_interest: {
            label: "Student Loan Interest Paid",
            type: "currency",
            default: 0,
            tooltip: "Interest paid on qualified student loans. Maximum deduction: $2,500. Subject to income phaseouts. Reported on Form 1098-E."
        },
        educator_expenses: {
            label: "Educator Expenses",
            type: "currency",
            default: 0,
            tooltip: "Unreimbursed expenses for K-12 educators. Maximum $300 per educator ($600 if married filing jointly, both educators). Must be eligible educator."
        },
        is_educator: {
            label: "Are you an educator?",
            type: "checkbox",
            tooltip: "Check if you're a K-12 teacher, instructor, counselor, principal, or aide who worked at least 900 hours during the school year."
        },
        spouse_is_educator: {
            label: "Is spouse an educator?",
            type: "checkbox",
            condition: (data) => data.filing_status === "Married Filing Jointly",
            tooltip: "Check if your spouse is a K-12 educator. Allows up to $600 total educator expense deduction ($300 each)."
        },
        se_health_insurance: {
            label: "Self-Employed Health Insurance",
            type: "currency",
            default: 0,
            tooltip: "Health insurance premiums paid if self-employed. Cannot exceed net self-employment income. Not available if eligible for employer plan."
        },
        alimony_paid_pre2019: {
            label: "Alimony Paid (pre-2019 divorce)",
            type: "currency",
            default: 0,
            tooltip: "Alimony paid under divorce or separation agreements executed before 2019. Not deductible for post-2018 divorces. Requires recipient's SSN."
        },
        other_adjustments: {
            label: "Other Adjustments",
            type: "currency",
            default: 0,
            tooltip: "Other adjustments to income (penalty on early withdrawal of savings, jury duty pay given to employer, certain business expenses, etc.)."
        }
    },

    // Deductions
    deductions: {
        use_itemized: {
            label: "Itemize deductions?",
            type: "checkbox",
            tooltip: "Choose to itemize if your total itemized deductions exceed the standard deduction. 2025 standard deduction: $15,000 (Single), $30,000 (MFJ), $22,500 (HOH)."
        },
        itemized: {
            medical_expenses: {
                label: "Medical & Dental Expenses",
                type: "currency",
                default: 0,
                tooltip: "Total medical and dental expenses paid. Only the amount exceeding 7.5% of AGI is deductible. Includes insurance premiums, prescriptions, doctors, hospitals, etc."
            },
            state_local_taxes: {
                label: "State & Local Income Taxes",
                type: "currency",
                default: 0,
                tooltip: "State and local income taxes paid (or sales taxes if higher). Combined with real estate taxes, limited to $10,000 ($5,000 if MFS)."
            },
            real_estate_taxes: {
                label: "Real Estate Taxes",
                type: "currency",
                default: 0,
                tooltip: "Property taxes on real estate. Combined with state/local taxes, limited to $10,000 total ($5,000 if MFS). Does not include homeowner association fees."
            },
            mortgage_interest: {
                label: "Mortgage Interest",
                type: "currency",
                default: 0,
                tooltip: "Interest paid on mortgage debt (Form 1098). Deductible on loans up to $750,000 for acquisition debt ($1M if before 12/15/2017). Home equity loan interest may be limited."
            },
            charitable_cash: {
                label: "Charitable Contributions (Cash)",
                type: "currency",
                default: 0,
                tooltip: "Cash donations to qualified charities. Limited to 60% of AGI. Must have receipt for contributions $250+. Includes check, credit card, payroll deduction."
            },
            charitable_non_cash: {
                label: "Charitable Contributions (Non-Cash)",
                type: "currency",
                default: 0,
                tooltip: "Fair market value of property donated to charity (clothing, household items, stocks, etc.). Limited to 30% or 50% of AGI depending on property type. Appraisal required for items over $5,000."
            },
            other_itemized: {
                label: "Other Itemized Deductions",
                type: "currency",
                default: 0,
                tooltip: "Other allowable itemized deductions (gambling losses up to winnings, casualty losses from federally declared disasters, etc.). Most miscellaneous deductions are no longer allowed."
            }
        }
    },

    // Business Income (QBI)
    business: {
        qbi_income: {
            label: "Qualified Business Income (QBI)",
            type: "currency",
            default: 0,
            tooltip: "Net income from qualified business, partnership, S-corp, or sole proprietorship. Qualifies for up to 20% QBI deduction (Section 199A). Does not include W-2 wages or guaranteed payments."
        },
        w2_wages: {
            label: "W-2 Wages Paid by Business",
            type: "currency",
            default: 0,
            tooltip: "W-2 wages paid by the business (used for QBI deduction calculation). Required for QBI deduction if income exceeds threshold ($197,300 Single, $394,600 MFJ for 2025)."
        },
        ubia: {
            label: "Unadjusted Basis in Assets (UBIA)",
            type: "currency",
            default: 0,
            tooltip: "Unadjusted basis immediately after acquisition of qualified property used in business. Used for QBI deduction wage/asset limitation. Includes machinery, equipment, buildings, etc."
        },
        is_sstb: {
            label: "Is this a Specified Service Trade or Business?",
            type: "checkbox",
            tooltip: "Check if business is health, law, accounting, consulting, financial services, brokerage, performing arts, or athletics. SSTB may have limited/no QBI deduction above income thresholds."
        }
    },

    // Dependents & Credits
    dependents: {
        children: {
            label: "Children",
            type: "array",
            fields: {
                age: { label: "Age", type: "number" },
                qualifying: { label: "Qualifying Child?", type: "checkbox" },
                eitc_qualifying: { label: "EITC Qualifying?", type: "checkbox" }
            },
            tooltip: "Add each child/dependent. Qualifying children under 17 eligible for Child Tax Credit ($2,000). Dependents 17+ may qualify for $500 Credit for Other Dependents."
        },
        dependent_count: {
            label: "Total Number of Dependents",
            type: "number",
            default: 0,
            tooltip: "Total number of qualifying dependents (children and other dependents). Used for calculating various credits and deductions."
        },
        eitc_qualifying_children: {
            label: "EITC Qualifying Children Count",
            type: "number",
            default: 0,
            tooltip: "Number of children who meet EITC requirements (under 19, or under 24 if full-time student, lived with you 6+ months, relationship and age tests). Prevents CTC/EITC divergence."
        }
    },

    // Credits
    credits: {
        qualified_tuition: {
            label: "Qualified Tuition & Fees (AOTC)",
            type: "currency",
            default: 0,
            tooltip: "Qualified education expenses for American Opportunity Tax Credit. Maximum credit: $2,500 per student (first 4 years of college). Covers tuition, fees, course materials. Subject to income limits."
        },
        education_expenses: {
            label: "Education Expenses (Lifetime Learning)",
            type: "currency",
            default: 0,
            tooltip: "Qualified education expenses for Lifetime Learning Credit. Maximum credit: $2,000 per return (20% of first $10,000). For undergraduate, graduate, or job skills courses. Subject to income limits."
        },
        retirement_savings_contributions: {
            label: "Retirement Savings Contributions",
            type: "currency",
            default: 0,
            tooltip: "Contributions to IRA, 401(k), 403(b), or other retirement plans for Saver's Credit. Credit: 10%, 20%, or 50% based on AGI (up to $2,000 contribution/$1,000 credit). Low/moderate income only."
        },
        savers_recent_distributions: {
            label: "Saver's Credit: Distributions in Prior 3 Years",
            type: "currency",
            default: 0,
            tooltip: "Distributions from retirement accounts in prior 3 years (including current year). Reduces or eliminates Saver's Credit eligibility. Includes IRA, 401(k), 403(b) distributions."
        },
        adoption_expenses: {
            label: "Adoption Expenses",
            type: "currency",
            default: 0,
            tooltip: "Qualified adoption expenses paid. Maximum credit: $16,810 per child (2025). Includes adoption fees, court costs, attorney fees, travel. Subject to income phaseouts. Special needs adoption may qualify for full credit."
        },
        aotc_refundable_eligible: {
            label: "Eligible for refundable AOTC?",
            type: "checkbox",
            tooltip: "Check if you meet AOTC refundable portion requirements (not claimed as dependent by another, at least half-time student, no felony drug conviction). Up to 40% ($1,000) may be refundable."
        },
        other_nonrefundable: {
            label: "Other Non-Refundable Credits",
            type: "currency",
            default: 0,
            tooltip: "Other non-refundable credits (foreign tax credit, residential energy credit, electric vehicle credit, etc.). These credits can reduce tax to zero but won't create a refund."
        },
        other_refundable: {
            label: "Other Refundable Credits",
            type: "currency",
            default: 0,
            tooltip: "Other refundable credits (fuel tax credit, health coverage tax credit, etc.). These credits can create a refund even if you owe no tax."
        }
    },

    // EITC
    eitc: {
        investment_income: {
            label: "Investment Income (for EITC)",
            type: "currency",
            default: 0,
            tooltip: "Total investment income (interest, dividends, capital gains, rental income, etc.). EITC not allowed if investment income exceeds $11,600 (2025). Used for EITC eligibility determination."
        },
        eitc_separated_spouse_eligible: {
            label: "Eligible for EITC as separated spouse (MFS)?",
            type: "checkbox",
            tooltip: "Check if filing MFS but lived apart from spouse for last 6 months and have qualifying child. Normally EITC not allowed for MFS, but this exception may apply."
        }
    },

    // Withholding & Payments
    payments: {
        federal_withholding: {
            label: "Federal Income Tax Withheld",
            type: "currency",
            default: 0,
            tooltip: "Total federal income tax withheld from all W-2s and 1099s. Found in Box 2 of Form W-2 or Box 4 of Form 1099. This is a credit toward your tax liability."
        },
        estimated_payments: {
            label: "Estimated Tax Payments",
            type: "currency",
            default: 0,
            tooltip: "Total estimated tax payments made during the year (Form 1040-ES). Include all quarterly payments made for this tax year. This is a credit toward your tax liability."
        }
    },

    // Advanced (W-2 details)
    advanced: {
        w2_ss_wages: {
            label: "W-2 Box 3 (Social Security Wages)",
            type: "currency",
            tooltip: "Social Security wages from W-2 Box 3. Used for calculating Social Security tax. 2025 wage base: $176,100. Includes most wages but not pre-tax benefits like 401(k), HSA, health insurance."
        },
        w2_medicare_wages: {
            label: "W-2 Box 5 (Medicare Wages)",
            type: "currency",
            tooltip: "Medicare wages from W-2 Box 5. Used for calculating Medicare tax (1.45%) and Additional Medicare Tax (0.9% over $200,000 Single, $250,000 MFJ). No wage base limit."
        },
        niit_magi_addbacks: {
            label: "NIIT MAGI Add-backs",
            type: "currency",
            default: 0,
            tooltip: "Foreign earned income exclusions and other items added back for Net Investment Income Tax (NIIT) MAGI calculation. Applies 3.8% tax on investment income if MAGI exceeds thresholds."
        },
        education_magi_addbacks: {
            label: "Education Credits MAGI Add-backs",
            type: "currency",
            default: 0,
            tooltip: "Foreign income exclusions added back for AOTC/LLC MAGI phaseout calculations. Required if claiming education credits and excluding foreign income."
        }
    },

    // AMT Preferences
    amt: {
        iso_bargain: {
            label: "ISO Bargain Element",
            type: "currency",
            default: 0,
            tooltip: "Incentive Stock Option (ISO) bargain element: difference between fair market value and exercise price at exercise. AMT preference item. Not taxed for regular tax until sale, but included in AMT calculation."
        },
        depreciation_diff: {
            label: "Depreciation Difference (AMT)",
            type: "currency",
            default: 0,
            tooltip: "Difference between regular tax depreciation and AMT depreciation. AMT generally requires longer recovery periods or different methods. Enter positive number if AMT depreciation is less than regular."
        }
    },

    // Flags
    flags: {
        include_self_employment_tax: {
            label: "Include Self-Employment Tax",
            type: "checkbox",
            default: true,
            tooltip: "Calculate self-employment tax (15.3% on net self-employment income). Covers Social Security (12.4%) and Medicare (2.9%). Half is deductible as adjustment to income."
        },
        include_amt: {
            label: "Calculate Alternative Minimum Tax",
            type: "checkbox",
            default: true,
            tooltip: "Calculate Alternative Minimum Tax (AMT). AMT ensures taxpayers with certain deductions/credits pay minimum tax. 2025 exemption: $88,100 (Single), $137,000 (MFJ). May apply if you have AMT preferences."
        },
        include_niit: {
            label: "Calculate Net Investment Income Tax",
            type: "checkbox",
            default: true,
            tooltip: "Calculate 3.8% Net Investment Income Tax on investment income (interest, dividends, capital gains, rental income). Applies if MAGI exceeds $200,000 (Single) or $250,000 (MFJ)."
        }
    }
};

// Helper function to get all field paths
export const getAllFieldPaths = () => {
    const paths = [];

    Object.entries(taxInputFields).forEach(([category, fields]) => {
        Object.entries(fields).forEach(([key, config]) => {
            if (key === 'itemized') {
                Object.keys(config).forEach(subKey => {
                    paths.push(`itemized.${subKey}`);
                });
            } else if (config.type === 'array') {
                paths.push(key);
            } else {
                paths.push(key);
            }
        });
    });

    return paths;
};

// Form step configuration
export const formSteps = [
    {
        id: 'basic',
        title: 'Basic Information',
        description: 'Filing status and personal details',
        fields: ['filing_status', 'age', 'is_blind', 'spouse_age', 'spouse_is_blind'],
        tooltip: 'Your filing status and age determine your standard deduction amount and tax bracket. Additional deductions are available for taxpayers 65+ or those who are legally blind.'
    },
    {
        id: 'state',
        title: 'State Tax Information',
        description: 'State of residence and state-specific adjustments',
        category: 'state',
        tooltip: 'State tax calculations vary significantly. Enter your state information and any state-specific adjustments. Add-backs increase your state taxable income, while subtractions decrease it.'
    },
    {
        id: 'income',
        title: 'Income',
        description: 'Wages, self-employment, investments',
        category: 'income',
        tooltip: 'Report all sources of income including wages (W-2), self-employment, interest, dividends, and capital gains. This forms the basis of your tax calculation.'
    },
    {
        id: 'k1',
        title: 'Pass-Through Income (K-1)',
        description: 'Partnership, S Corp, Trust income',
        isK1: true,
        tooltip: 'Report income from partnerships, S corporations, and trusts. K-1 income flows through to your personal return and may be eligible for the 20% QBI deduction.'
    },
    {
        id: 'adjustments',
        title: 'Adjustments',
        description: 'IRA, HSA, student loan interest',
        category: 'adjustments',
        tooltip: 'Adjustments reduce your Adjusted Gross Income (AGI). Common adjustments include IRA contributions, HSA contributions, student loan interest, and self-employed health insurance.'
    },
    {
        id: 'deductions',
        title: 'Deductions',
        description: 'Standard or itemized deductions',
        category: 'deductions',
        tooltip: 'Choose between standard deduction or itemizing. Itemize only if your total itemized deductions exceed the standard deduction for your filing status.'
    },
    {
        id: 'business',
        title: 'Business Income',
        description: 'QBI deduction (§199A)',
        category: 'business',
        tooltip: 'If you have qualified business income from a pass-through entity, you may be eligible for up to 20% QBI deduction. Limitations apply based on income level and business type.'
    },
    {
        id: 'dependents',
        title: 'Dependents',
        description: 'Children and other dependents',
        category: 'dependents',
        tooltip: 'List all qualifying children and dependents. Children under 17 may qualify for Child Tax Credit ($2,000), while other dependents may qualify for Credit for Other Dependents ($500).'
    },
    {
        id: 'credits',
        title: 'Credits',
        description: 'Education and other tax credits',
        category: 'credits',
        tooltip: 'Tax credits directly reduce your tax liability dollar-for-dollar. Common credits include education credits (AOTC, LLC), retirement savings contributions credit, and child tax credit.'
    },
    {
        id: 'payments',
        title: 'Payments & Withholding',
        description: 'Federal withholding and estimated payments',
        category: 'payments',
        tooltip: 'Enter total federal tax withheld from paychecks and any estimated tax payments made. These payments are credited against your total tax liability.'
    },
    {
        id: 'advanced',
        title: 'Advanced Options',
        description: 'AMT, NIIT, and other calculations',
        categories: ['advanced', 'amt', 'flags', 'eitc'],
        tooltip: 'Advanced options include Alternative Minimum Tax (AMT), Net Investment Income Tax (NIIT), and self-employment tax calculations. These may apply based on your income sources and amounts.'
    }
];
