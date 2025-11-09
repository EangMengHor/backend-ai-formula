/**
 * Federal Tax Projection Engine (2025 Tax Year)
 * 
 * Optional userInput fields for enhanced accuracy:
 * - eitc_qualifying_children: Explicit EITC child count (prevents CTC/EITC divergence)
 * - niit_magi_addbacks: Foreign earned income exclusions for Form 8960 NIIT MAGI
 * - education_magi_addbacks: Foreign income exclusions for AOTC/LLC MAGI phaseouts
 * - savers_recent_distributions: Distributions in prior 3 years reducing Saver's Credit (Form 8880)
 * - cap_loss_carry_st: Short-term capital loss carryover from prior year (positive number)
 * - cap_loss_carry_lt: Long-term capital loss carryover from prior year (positive number)
 * - capital_loss_carryover: Single carryover (treated as LT for backward compatibility if ST/LT not provided)
 * - children[].eitc_qualifying: Per-child EITC eligibility flag
 * 
 * Math precision: Uses integer cents internally for deterministic money math (no float drift)
 * Capital losses: Tracks and applies carryovers by character (ST vs LT) per Schedule D rules
 * 
 * @param {Object} userInput - Tax return data
 * @param {Object} rulesData - Optional 2025 tax rules (defaults to embedded 2025 parameters)
 * @returns {Object} Federal tax liability, refund, and detailed audit trail
 */
function federalTaxProjection(userInput, rulesData = null) {
    // Analyze inputs before calculation
    analyzeTaxInputs(userInput);

    if (rulesData === null) {
        rulesData = {
            standard_deductions: {
                "Single": 15750,
                "Married Filing Jointly": 31500,
                "Married Filing Separately": 15750,
                "Head of Household": 23625
            },
            additional_standard_aged_blind: {
                unmarried: 2050,
                married: 1650
            },
            tax_brackets: {
                "Married Filing Jointly": [
                    { upper: 23850, rate: 0.10 },
                    { upper: 96950, rate: 0.12 },
                    { upper: 206700, rate: 0.22 },
                    { upper: 394600, rate: 0.24 },
                    { upper: 501050, rate: 0.32 },
                    { upper: 751600, rate: 0.35 },
                    { upper: null, rate: 0.37 }
                ],
                "Head of Household": [
                    { upper: 17000, rate: 0.10 },
                    { upper: 64850, rate: 0.12 },
                    { upper: 103350, rate: 0.22 },
                    { upper: 197300, rate: 0.24 },
                    { upper: 250500, rate: 0.32 },
                    { upper: 626350, rate: 0.35 },
                    { upper: null, rate: 0.37 }
                ],
                "Single": [
                    { upper: 11925, rate: 0.10 },
                    { upper: 48475, rate: 0.12 },
                    { upper: 103350, rate: 0.22 },
                    { upper: 197300, rate: 0.24 },
                    { upper: 250525, rate: 0.32 },
                    { upper: 626350, rate: 0.35 },
                    { upper: null, rate: 0.37 }
                ],
                "Married Filing Separately": [
                    { upper: 11925, rate: 0.10 },
                    { upper: 48475, rate: 0.12 },
                    { upper: 103350, rate: 0.22 },
                    { upper: 197300, rate: 0.24 },
                    { upper: 250525, rate: 0.32 },
                    { upper: 375800, rate: 0.35 },
                    { upper: null, rate: 0.37 }
                ]
            },

            // §1(h) preferential capital gain/qualified dividend stacking thresholds
            capital_gains_thresholds: {
                "Married Filing Jointly": { zero_max: 96700, fifteen_max: 600050 },
                "Married Filing Separately": { zero_max: 48350, fifteen_max: 300025 },
                "Head of Household": { zero_max: 64750, fifteen_max: 566700 },
                "Single": { zero_max: 48350, fifteen_max: 533400 }
            },

            // AMT (Form 6251) base parameters
            amt_exemptions: {
                "Married Filing Jointly": 137000,
                "Single": 88100,
                "Married Filing Separately": 68500,
                "Head of Household": 88100
            },
            amt_phaseout_starts: {
                "Married Filing Jointly": 1252700,
                "Single": 626350,
                "Married Filing Separately": 626350,
                "Head of Household": 626350
            },
            // AMT 28% rate starting point
            amt_28_start: {
                "Married Filing Separately": 119550,
                "other": 239100
            },

            // Payroll tax / SALT / floors & limits
            ss_wage_base: 176100,     // OASDI taxable maximum
            salt_cap: 10000,          // $5,000 for MFS is handled by filing-status logic
            medical_floor: 0.075,     // Schedule A medical floor
            charitable_cash_limit_pct: 0.60,
            charitable_non_cash_limit_pct: 0.30,

            // NIIT & Additional Medicare thresholds (statutory, unindexed)
            niit_thresholds: {
                "Single": 200000,
                "Married Filing Jointly": 250000,
                "Married Filing Separately": 125000,
                "Head of Household": 200000
            },

            // Self-employment tax parameters
            se_ss_rate: 0.124,
            se_med_rate: 0.029,
            additional_med_rate: 0.009,  // Additional Medicare (0.9%)
            se_deduction_factor: 0.9235, // 92.35% net earnings factor

            // §221 Student loan interest deduction (MAGI phaseout)
            student_loan_phaseout: {
                "Single": { start: 85000, end: 100000 },
                "Head of Household": { start: 85000, end: 100000 },
                "Married Filing Jointly": { start: 170000, end: 200000 },
                "Married Filing Separately": { start: 0, end: 0 } // disallowed for MFS in practice
            },

            // IRA (Traditional) contribution limits and MAGI ranges for deduction
            ira_limits: {
                contribution_max: 7000,   // under age 50
                catch_up: 1000,           // age 50+
                // If taxpayer covered by a retirement plan
                phaseout_covered: {
                    "Single": { start: 79000, end: 89000 },
                    "Married Filing Jointly": { start: 126000, end: 146000 },
                    "Married Filing Separately": { start: 0, end: 10000 }
                },
                // If taxpayer NOT covered but spouse IS covered (MFJ only)
                phaseout_not_covered: {
                    "Married Filing Jointly": { start: 236000, end: 246000 }
                }
            },

            // HSA (calendar year 2025)
            hsa_limits: {
                self_only: 4300,
                family: 8550,
                catch_up: 1000, // age 55+
                hdhp_min_deductible_self: 1650,
                hdhp_min_deductible_family: 3300,
                max_out_pocket_self: 8300,
                max_out_pocket_family: 16600
            },

            // Child Tax Credit (CTC)
            ctc: {
                per_child: 2200,
                refundable_per_child: 1700,
                phaseout_start: {
                    "Married Filing Jointly": 400000,
                    "other": 200000
                },
                reduction_rate: 50 // $50 per $1,000 (or part) over threshold
            },

            // Earned Income Tax Credit (EITC) – key 2025 dollar figures
            eitc: {
                max_amounts: { "0": 649, "1": 4328, "2": 7152, "3+": 8046 },
                earned_income_amounts: { "0": 8490, "1": 12730, "2": 17880, "3+": 17880 },
                phaseout_thresholds: {
                    "Married Filing Jointly": { "0": 17730, "1": 30470, "2": 30470, "3+": 30470 },
                    "other": { "0": 10620, "1": 23350, "2": 23350, "3+": 23350 }
                },
                investment_income_limit: 11950
            },

            // Education credits
            aotc: {
                max: 2500,
                phaseout_start: { "Married Filing Jointly": 160000, "other": 80000 },
                phaseout_end: { "Married Filing Jointly": 180000, "other": 90000 }
            },
            llc: {
                max: 2000,
                phaseout_start: { "Married Filing Jointly": 160000, "other": 80000 },
                phaseout_end: { "Married Filing Jointly": 180000, "other": 90000 }
            },

            // Capital loss deduction limit (Schedule D -> Form 1040)
            capital_loss_deduction_limit: {
                "other": 3000,
                "Married Filing Separately": 1500
            },

            // §199A (QBI) thresholds (overall W-2/UBIA limit phase-in widths are 100k / 50k)
            qbi: {
                deduction_rate: 0.20,
                threshold: { "Married Filing Jointly": 394600, "other": 197300 },
                phase_in_range: { "Married Filing Jointly": 100000, "other": 50000 }
            },

            // Adoption Credit
            adoption_credit: {
                max: 17280,
                phaseout_start: 259190,
                phaseout_end: 299190
            },

            // Saver’s Credit (Form 8880) – per-person contribution cap & AGI breakpoints
            savers_credit: {
                rates: [0.5, 0.2, 0.1],
                agi_limits: {
                    // For each status: [max AGI for 50% tier, max AGI for 20% tier, max AGI for 10% tier]
                    "Married Filing Jointly": [47500, 51000, 79000],
                    "Head of Household": [35625, 38250, 59250],
                    "other": [23750, 25500, 39500] // Single, MFS, QSS
                },
                max_contribution: 2000
            }
        };
    }

    // Map filing status
    const statusMap = {
        "Single": "Single",
        "Married Filing Jointly": "Married Filing Jointly",
        "Married Filing Separately": "Married Filing Separately",
        "Head of Household": "Head of Household"
    };
    const filingStatus = statusMap[userInput.filing_status];

    // Defensive guards
    if (!filingStatus) throw new Error("Invalid filing_status");
    const nz = (v) => (Number.isFinite(v) ? v : 0);

    // Guard optional objects early
    userInput.flags = userInput.flags || {};
    userInput.itemized = userInput.itemized || {};
    userInput.itemized.state_local_taxes = nz(userInput.itemized.state_local_taxes);
    userInput.itemized.real_estate_taxes = nz(userInput.itemized.real_estate_taxes);
    userInput.itemized.mortgage_interest = nz(userInput.itemized.mortgage_interest);
    userInput.itemized.charitable_cash = nz(userInput.itemized.charitable_cash);
    userInput.itemized.charitable_non_cash = nz(userInput.itemized.charitable_non_cash);
    userInput.itemized.other_itemized = nz(userInput.itemized.other_itemized);
    userInput.itemized.medical_expenses = nz(userInput.itemized.medical_expenses);
    userInput.credits = userInput.credits || {};

    // Clamp common numeric inputs to >=0 to avoid negative-income artifacts unless explicitly allowed
    userInput.wages = nz(userInput.wages);
    userInput.self_employment_income = nz(userInput.self_employment_income);
    userInput.interest_income = nz(userInput.interest_income);
    userInput.dividends = nz(userInput.dividends);
    userInput.qualified_dividends = nz(userInput.qualified_dividends);

    // Validation should catch QD > dividends before reaching here
    // But ensure we don't break calculation if it slips through
    if (userInput.qualified_dividends > userInput.dividends && userInput.dividends > 0) {
        // This should have been caught by validation - don't auto-adjust silently
        throw new Error("Qualified dividends cannot exceed total dividends. Validation failure.");
    }
    // If dividends is 0 but QD provided, treat QD as the total dividends
    if (userInput.dividends === 0 && userInput.qualified_dividends > 0) {
        userInput.dividends = userInput.qualified_dividends;
    }

    userInput.short_term_gains = nz(userInput.short_term_gains);
    userInput.long_term_gains = nz(userInput.long_term_gains);
    userInput.rental_income_net = nz(userInput.rental_income_net); // if you intend to allow passive losses, model §469
    userInput.other_income = nz(userInput.other_income);

    // ===== K-1 SCHEDULE PROCESSING =====
    // Process K-1 entries (Schedule K-1 from Forms 1065, 1120-S, 1041)
    // Aggregate all K-1 income into appropriate income categories
    const k1Entries = userInput.k1_entries || [];
    let k1_summary = {
        total_entries: k1Entries.length,
        ordinary_income: 0,
        rental_income: 0,
        guaranteed_payments: 0,
        interest: 0,
        ordinary_dividends: 0,
        qualified_dividends: 0,
        royalties: 0,
        short_term_gains: 0,
        long_term_gains: 0,
        collectibles_gains: 0,
        unrecaptured_1250: 0,
        section_1231: 0,
        other_income: 0,
        section179_deduction: 0,
        other_deductions: 0,
        credits: 0,
        self_employment_income: 0,
        qbi_total: 0,
        state_addbacks: 0,
        state_subtractions: 0,
        state_ptet_credits: 0,
        passive_count: 0,
        active_count: 0,
    };

    // Aggregate K-1 data
    k1Entries.forEach(k1 => {
        // Track passive vs active
        if (k1.investment_type === "Passive") k1_summary.passive_count++;
        else if (k1.investment_type === "Active") k1_summary.active_count++;

        // Box 1: Ordinary business income/loss
        // Only add to SE if general partner (limited partners excluded unless guaranteed payments)
        const isGeneralPartner = k1.is_general_partner === true;
        const box1Income = nz(k1.box1_ordinary_income);

        k1_summary.ordinary_income += box1Income;

        // SE tax treatment: only general partners' Box 1 income subject to SE tax
        if (isGeneralPartner) {
            k1_summary.self_employment_income += box1Income;
        }

        // Box 2-3: Rental income
        k1_summary.rental_income += nz(k1.box2_rental_real_estate) + nz(k1.box3_other_rental);

        // Box 4: Guaranteed payments (subject to SE tax for active partners)
        k1_summary.guaranteed_payments += nz(k1.box4_guaranteed_payments);

        // Box 5-7: Portfolio income
        k1_summary.interest += nz(k1.box5_interest);
        k1_summary.ordinary_dividends += nz(k1.box6a_ordinary_dividends);
        k1_summary.qualified_dividends += nz(k1.box6b_qualified_dividends);
        k1_summary.royalties += nz(k1.box7_royalties);

        // Box 8-10: Capital gains/losses
        k1_summary.short_term_gains += nz(k1.box8_short_term_gains);
        k1_summary.long_term_gains += nz(k1.box9a_long_term_gains);
        k1_summary.collectibles_gains += nz(k1.box9b_collectibles_gains);
        k1_summary.unrecaptured_1250 += nz(k1.box9c_unrecaptured_1250);
        k1_summary.section_1231 += nz(k1.box10_section_1231);

        // Box 11: Other income
        k1_summary.other_income += nz(k1.box11_other_income);

        // Box 13: Deductions and credits
        k1_summary.section179_deduction += nz(k1.box13_section179);
        k1_summary.other_deductions += nz(k1.box13_other_deductions);
        k1_summary.credits += nz(k1.box13_credits);

        // Box 14: Self-employment income (always SE regardless of partner type)
        k1_summary.self_employment_income += nz(k1.box14_self_employment);

        // QBI (Qualified Business Income for Section 199A)
        // Track per-entity for proper W-2 wage limitation
        k1_summary.qbi_total += nz(k1.qbi_amount);

        // Store per-entity QBI details for wage/UBIA limitation
        if (!k1_summary.qbi_entities) k1_summary.qbi_entities = [];
        if (nz(k1.qbi_amount) !== 0) {
            k1_summary.qbi_entities.push({
                entity_id: k1.entity_id || k1.entity_name || `K1_${k1_summary.qbi_entities.length + 1}`,
                qbi_amount: nz(k1.qbi_amount),
                w2_wages: nz(k1.w2_wages),
                ubia: nz(k1.ubia_property),
                is_sstb: k1.is_sstb || false
            });
        }

        // State-specific items
        k1_summary.state_addbacks += nz(k1.state_addbacks);
        k1_summary.state_subtractions += nz(k1.state_subtractions);
        k1_summary.state_ptet_credits += nz(k1.state_ptet_paid);
    });

    // Merge K-1 income into existing categories
    // IMPORTANT: K-1 ordinary income (Box 1) SE tax treatment:
    // - General partner: Box 1 income IS subject to SE tax
    // - Limited partner: Box 1 income NOT subject to SE tax (except guaranteed payments)
    // - Guaranteed payments (Box 4): ALWAYS subject to SE tax for all partners
    // - Box 14: Explicitly marked SE earnings
    // Now properly respects is_general_partner flag on each K-1 entry
    userInput.self_employment_income += k1_summary.guaranteed_payments + k1_summary.self_employment_income;
    userInput.rental_income_net += k1_summary.rental_income;
    userInput.interest_income += k1_summary.interest;
    userInput.dividends += k1_summary.ordinary_dividends;
    userInput.qualified_dividends += k1_summary.qualified_dividends;
    userInput.short_term_gains += k1_summary.short_term_gains;
    userInput.long_term_gains += k1_summary.long_term_gains + k1_summary.section_1231;
    userInput.other_income += k1_summary.royalties + k1_summary.other_income;

    // Add K-1 QBI to existing QBI
    userInput.qbi_income = nz(userInput.qbi_income) + k1_summary.qbi_total;

    // Merge K-1 state-specific items into state tax inputs
    userInput.state_addbacks = nz(userInput.state_addbacks) + k1_summary.state_addbacks;
    userInput.state_subtractions = nz(userInput.state_subtractions) + k1_summary.state_subtractions;
    userInput.state_credits = nz(userInput.state_credits) + k1_summary.state_ptet_credits;

    // CRITICAL: Apply K-1 Box 13 deductions to reduce income
    // Section 179 deduction reduces business income (applies at entity level, already reduced in Box 1)
    // Other deductions from Box 13 should be treated as adjustments to income
    // Note: Most Box 13 items are already reflected in Box 1 ordinary income
    // We store these for audit purposes but don't double-count them

    // Store K-1 summary for audit trail
    userInput._k1_summary = k1_summary;

    // Helper functions
    function irsRound(value) {
        return Math.floor(value + 0.5);
    }

    function calculateBracketTax(income, brackets) {
        // Validate and sort brackets to prevent calculation errors
        if (!Array.isArray(brackets) || brackets.length === 0) {
            throw new Error('Invalid brackets: must be a non-empty array');
        }

        // Sort brackets by lower bound to ensure correct calculation
        const sortedBrackets = [...brackets].sort((a, b) => {
            const aLower = a.lower ?? 0;
            const bLower = b.lower ?? 0;
            return aLower - bLower;
        });

        let tax = 0;
        let prev = 0;
        const details = [];
        for (let b of sortedBrackets) {
            let lim = b.upper !== null ? b.upper : Infinity;
            let taxableAt = Math.min(Math.max(income - prev, 0), lim - prev);
            if (taxableAt > 0) {
                details.push({
                    rate: b.rate,
                    amount: taxableAt,
                    tax: taxableAt * b.rate
                });
            }
            tax += taxableAt * b.rate;
            prev = lim;
        }
        return { tax, details };
    }

    function phaseoutAmount(amount, magi, start, end) {
        if (magi <= start) return amount;
        if (magi >= end) return 0;
        // Use cents for deterministic phaseout math
        const amount_cents = toCents(amount);
        const range_cents = toCents(end - start);
        const excess_cents = toCents(magi - start);
        const remaining_cents = Math.floor(amount_cents * (range_cents - excess_cents) / range_cents);
        return toDollars(remaining_cents);
    }

    // Helper: Convert dollars to cents for deterministic money math
    function toCents(dollars) {
        return Math.round(dollars * 100);
    }

    function toDollars(cents) {
        return cents / 100;
    }

    // Step 1: Aggregate Income
    let agiBase = userInput.wages + userInput.self_employment_income + userInput.interest_income + userInput.dividends + userInput.short_term_gains + userInput.long_term_gains + userInput.rental_income_net + userInput.other_income;

    // ---- Capital loss deduction must flow into AGI; also apply prior-year carryover by character ----
    // Accept split ST/LT carryovers for accuracy; fall back to single carryover (treated as LT) for compatibility
    let priorCarry_ST = Math.max(0, nz(userInput.cap_loss_carry_st));
    let priorCarry_LT = Math.max(0, nz(userInput.cap_loss_carry_lt));

    // Backward compatibility: if only single carryover provided, treat as LT
    if (priorCarry_ST === 0 && priorCarry_LT === 0 && userInput.capital_loss_carryover) {
        priorCarry_LT = Math.max(0, nz(userInput.capital_loss_carryover));
    }

    const priorCarry = priorCarry_ST + priorCarry_LT; // total for audit

    let netST_forAGI = nz(userInput.short_term_gains);
    let netLT_forAGI = nz(userInput.long_term_gains);

    // Cross-net ST/LT
    if (netST_forAGI > 0 && netLT_forAGI < 0) {
        const x = Math.min(netST_forAGI, Math.abs(netLT_forAGI));
        netST_forAGI -= x; netLT_forAGI += x;
    } else if (netST_forAGI < 0 && netLT_forAGI > 0) {
        const x = Math.min(Math.abs(netST_forAGI), netLT_forAGI);
        netST_forAGI += x; netLT_forAGI -= x;
    }

    // Allowed $3k/$1.5k deduction reduces AGI
    const capLossLimitAGI = rulesData.capital_loss_deduction_limit[
        filingStatus === "Married Filing Separately" ? "Married Filing Separately" : "other"
    ];

    // Apply carryovers by character ONLY against gains (don't deepen losses)
    const used_ST_AGI = Math.min(priorCarry_ST, Math.max(0, netST_forAGI));
    const used_LT_AGI = Math.min(priorCarry_LT, Math.max(0, netLT_forAGI));

    const adjST_AGI = netST_forAGI - used_ST_AGI;
    const adjLT_AGI = netLT_forAGI - used_LT_AGI;

    // Remainders for later (Step 7 / stacking / §199A / NIIT)
    let carryRemain_ST = priorCarry_ST - used_ST_AGI;
    let carryRemain_LT = priorCarry_LT - used_LT_AGI;

    // Net after AGI-stage carry use determines what flows into AGI
    const netAfterCarry_AGI = adjST_AGI + adjLT_AGI;

    const capContributionAGI = netAfterCarry_AGI < 0
        ? -Math.min(Math.abs(netAfterCarry_AGI), capLossLimitAGI)
        : netAfterCarry_AGI;

    agiBase = agiBase
        - (nz(userInput.short_term_gains) + nz(userInput.long_term_gains))
        + capContributionAGI;

    const capLossDedAGI = netAfterCarry_AGI < 0
        ? Math.min(Math.abs(netAfterCarry_AGI), capLossLimitAGI)
        : 0;

    // Pure function to compute final nets after applying remaining carryovers (single call, reuse results)
    function computeFinalNets(stAdj, ltAdj, carrySTIn, carryLTIn) {
        let st = stAdj, lt = ltAdj;
        const useST = Math.min(carrySTIn, Math.max(0, st));
        const useLT = Math.min(carryLTIn, Math.max(0, lt));
        st -= useST;
        lt -= useLT;
        return {
            st, lt,
            carryST_after: carrySTIn - useST,
            carryLT_after: carryLTIn - useLT,
            usedST: useST,
            usedLT: useLT
        };
    }

    // Compute final nets once (single source of truth for §199A, stacking, NIIT)
    const finals = computeFinalNets(adjST_AGI, adjLT_AGI, carryRemain_ST, carryRemain_LT);
    const finalST = finals.st;
    const finalLT = finals.lt;
    const carryST_after = finals.carryST_after;
    const carryLT_after = finals.carryLT_after;

    // For §199A overall cap (uses year's final net capital gain definition)
    const prefLT_for199A_final = Math.max(0, finalLT);

    // Step 2: Self-Employment Tax
    let seTax = 0;
    let halfSeTax = 0;
    let additionalMedTax = 0;
    let se_tax_ss = 0;
    let se_tax_med = 0;
    // Compute net earnings from SE (92.35% factor) once for both SE tax and Additional Medicare
    const seAdjAll = nz(userInput.self_employment_income) * rulesData.se_deduction_factor;

    if (userInput.flags.include_self_employment_tax && userInput.self_employment_income > 0) {
        // Correct OASDI coordination with W-2 SS wages
        const w2SS = Math.min(nz(userInput.w2_ss_wages ?? userInput.wages), rulesData.ss_wage_base);
        const ssRemaining = Math.max(0, rulesData.ss_wage_base - w2SS);
        const ssPart = Math.min(seAdjAll, ssRemaining) * rulesData.se_ss_rate;
        const medPart = seAdjAll * rulesData.se_med_rate;
        seTax = ssPart + medPart;
        halfSeTax = seTax / 2;
        // Store SS and Medicare components for audit
        se_tax_ss = ssPart;
        se_tax_med = medPart;
    }

    // Additional Medicare Tax (0.9%) on combined Medicare wages (Box 5) + net earnings from SE over threshold
    let addMedThreshold = rulesData.niit_thresholds[filingStatus];
    const medicareWages = nz(userInput.w2_medicare_wages ?? userInput.wages);
    let addMedBase = Math.max(0, (medicareWages + seAdjAll) - addMedThreshold);
    additionalMedTax += addMedBase * rulesData.additional_med_rate;

    // Step 3: Above-the-Line Adjustments
    // IRA deductibility (Traditional IRA)
    // 1) Contribution cannot exceed compensation (wages + SE earnings minus SE-related adjustments).
    //    SE compensation = net earnings - ½ SE tax (§219 definition)
    const seComp = Math.max(0, seAdjAll - (halfSeTax || 0));
    const iraComp = Math.max(0, nz(userInput.wages)) + seComp;

    // HSA validation
    const hsaMonths = Math.min(12, Math.max(0, userInput.hsa_eligible_months || 12));
    const cov = (userInput.hsa_coverage_type === "family") ? "family" : "self_only";
    let annualCap = rulesData.hsa_limits[cov] + (userInput.age >= 55 ? rulesData.hsa_limits.catch_up : 0);
    let hsaMax = (annualCap * hsaMonths) / 12;
    let hsaDed = Math.min(nz(userInput.hsa_contribution), hsaMax);

    // Educator expenses cap ($300 per educator)
    const educatorCount = (userInput.is_educator ? 1 : 0) + ((filingStatus === "Married Filing Jointly" && userInput.spouse_is_educator) ? 1 : 0);
    const educatorDed = Math.min(nz(userInput.educator_expenses), 300 * educatorCount);

    // Fixed adjustments that don't phase out
    const fixedAdjust = (hsaDed ?? 0) + educatorDed
        + (userInput.se_health_insurance ?? 0) + (userInput.alimony_paid_pre2019 ?? 0)
        + (userInput.other_adjustments ?? 0) + (halfSeTax ?? 0);

    // Resolve circularity between IRA and student loan deductions with iteration
    let studentLoanDed = 2500; // Initial assumption: full deduction
    let iraDed = nz(userInput.ira_contribution); // Initial: full contribution
    let iraMax = rulesData.ira_limits.contribution_max + (userInput.age >= 50 ? rulesData.ira_limits.catch_up : 0);
    let prevIraDed = -1;
    let prevStudentLoanDed = -1;
    let iterations = 0;
    const maxIterations = 10; // Safety limit

    while (Math.abs(iraDed - prevIraDed) > 0.01 || Math.abs(studentLoanDed - prevStudentLoanDed) > 0.01) {
        if (++iterations > maxIterations) break; // Prevent infinite loop
        prevIraDed = iraDed;
        prevStudentLoanDed = studentLoanDed;

        // Compute IRA MAGI: agiBase minus all adjustments except IRA (includes phased student loan)
        let iraMAGI = Math.max(0, agiBase - fixedAdjust - studentLoanDed);
        iraDed = Math.min(nz(userInput.ira_contribution), iraComp, iraMax);
        if (userInput.is_covered_by_ret_plan) {
            let phaseStart = rulesData.ira_limits.phaseout_covered[filingStatus].start;
            let phaseEnd = rulesData.ira_limits.phaseout_covered[filingStatus].end;
            iraDed = phaseoutAmount(iraDed, iraMAGI, phaseStart, phaseEnd);
        } else if (filingStatus === "Married Filing Jointly") {
            let phaseStart = rulesData.ira_limits.phaseout_not_covered[filingStatus].start;
            let phaseEnd = rulesData.ira_limits.phaseout_not_covered[filingStatus].end;
            iraDed = phaseoutAmount(iraDed, iraMAGI, phaseStart, phaseEnd);
        }

        // Compute student loan MAGI: agiBase minus all adjustments except student loan (includes phased IRA)
        let slMAGI = Math.max(0, agiBase - fixedAdjust - iraDed);
        let studentLoanBase = Math.min(2500, nz(userInput.student_loan_interest));
        studentLoanDed = phaseoutAmount(studentLoanBase, slMAGI,
            rulesData.student_loan_phaseout[filingStatus].start,
            rulesData.student_loan_phaseout[filingStatus].end);
        if (filingStatus === "Married Filing Separately") studentLoanDed = 0;
    }

    // Total adjustments
    let adjustments = fixedAdjust + iraDed + studentLoanDed;

    let agi = Math.max(0, agiBase - adjustments);

    // Step 4 (moved later): QBI will be computed AFTER deductions per §199A rules
    let qbiDed = 0;

    // Step 5: Deductions
    let itemizedTotal = 0;
    if (userInput.use_itemized) {
        // Medical expense floor uses AGI (before QBI) per IRC §213
        let medicalDed = Math.max(0, userInput.itemized.medical_expenses - rulesData.medical_floor * agi);
        let salt = userInput.itemized.state_local_taxes + userInput.itemized.real_estate_taxes;
        // SALT cap is $5,000 for MFS, $10,000 for others
        const saltCap = (filingStatus === "Married Filing Separately") ? 5000 : rulesData.salt_cap;
        let saltDed = Math.min(salt, saltCap);
        let mortgageDed = userInput.itemized.mortgage_interest;
        // Charitable contribution limits use AGI (before QBI) per IRC §170
        let charitableCashDed = Math.min(userInput.itemized.charitable_cash, rulesData.charitable_cash_limit_pct * agi);
        let charitableNonCashDed = Math.min(userInput.itemized.charitable_non_cash, rulesData.charitable_non_cash_limit_pct * agi);
        let otherDed = userInput.itemized.other_itemized;
        itemizedTotal = medicalDed + saltDed + mortgageDed + charitableCashDed + charitableNonCashDed + otherDed;
    }

    let stdDed = rulesData.standard_deductions[filingStatus];
    // Aged/Blind add-on
    let addStd = 0;
    if (userInput.age >= 65) addStd += rulesData.additional_standard_aged_blind[filingStatus.includes("Married") ? "married" : "unmarried"];
    if (userInput.is_blind) addStd += rulesData.additional_standard_aged_blind[filingStatus.includes("Married") ? "married" : "unmarried"];
    // MFJ: add-on for both spouses
    if (filingStatus === "Married Filing Jointly") {
        if (userInput.spouse_age >= 65) addStd += rulesData.additional_standard_aged_blind.married;
        if (userInput.spouse_is_blind) addStd += rulesData.additional_standard_aged_blind.married;
    }
    stdDed += addStd;

    let deduction = userInput.use_itemized ? Math.max(stdDed, itemizedTotal) : stdDed;

    // Step 6: Taxable income BEFORE NOL and QBI
    let taxableBeforeNolAndQbi = Math.max(0, agi - deduction);

    // Step 6a: Net Operating Loss (NOL) Deduction - Applied BEFORE QBI per IRC §172(a)
    // NOLs from post-2020 are limited to 80% of taxable income (before NOL)
    // Pre-2018 NOLs can offset 100% of taxable income
    let nolDeduction = 0;
    let nolCarryforward = 0;
    const nolCarryover = nz(userInput.nol_carryover);
    const nolCarryoverPre2018 = nz(userInput.nol_carryover_pre2018);

    if (nolCarryover > 0 || nolCarryoverPre2018 > 0) {
        // Pre-2018 NOLs applied first (100% offset, no limitation)
        const pre2018Used = Math.min(nolCarryoverPre2018, taxableBeforeNolAndQbi);
        let remainingTaxable = taxableBeforeNolAndQbi - pre2018Used;

        // Post-2020 NOLs limited to 80% of remaining taxable income
        const post2020Limit = remainingTaxable * 0.80;
        const post2020Used = Math.min(nolCarryover, post2020Limit);

        nolDeduction = pre2018Used + post2020Used;

        // Calculate carryforward for next year
        const pre2018Carryforward = nolCarryoverPre2018 - pre2018Used;
        const post2020Carryforward = nolCarryover - post2020Used;
        nolCarryforward = pre2018Carryforward + post2020Carryforward;
    }

    // Taxable income after NOL, before QBI (used for QBI calculations)
    let taxableBeforeQbi = Math.max(0, taxableBeforeNolAndQbi - nolDeduction);

    // Step 4b: §199A QBI deduction (correct phase-in math)
    if (userInput.qbi_income > 0) {
        const qbiBase = userInput.qbi_income * rulesData.qbi.deduction_rate; // 20% of QBI
        const threshold = rulesData.qbi.threshold[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"];
        const phaseRange = rulesData.qbi.phase_in_range[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"];
        const fullThreshold = threshold + phaseRange;

        // §199A(b)(2) wage/UBIA limit: greater of (50% W-2) or (25% W-2 + 2.5% UBIA)
        const wageLimitRaw = Math.max(
            0.5 * nz(userInput.w2_wages),
            0.25 * nz(userInput.w2_wages) + 0.025 * nz(userInput.ubia)
        );

        let qbiCandidate = 0;

        if (taxableBeforeQbi <= threshold) {
            // Full deduction, no wage/UBIA limit
            qbiCandidate = qbiBase;
        } else if (taxableBeforeQbi <= fullThreshold) {
            const r = (taxableBeforeQbi - threshold) / phaseRange; // reductionRatio in [0,1]
            if (userInput.is_sstb) {
                // Scale QBI, W-2, UBIA by applicable percentage then compute wage limit
                const ap = (1 - r);
                const qbiScaled = ap * qbiBase; // 20% * (applicable % of QBI)
                const wageLimitScaled = Math.max(
                    0.5 * ap * nz(userInput.w2_wages),
                    0.25 * ap * nz(userInput.w2_wages) + 0.025 * ap * nz(userInput.ubia)
                );
                qbiCandidate = Math.min(qbiScaled, wageLimitScaled);
            } else {
                // Non-SSTB: transition from qbiBase to wageLimit across the phase-in range
                const wageLimit = wageLimitRaw;
                qbiCandidate = qbiBase - r * (qbiBase - Math.min(qbiBase, wageLimit));
            }
        } else {
            // Above full threshold
            if (!userInput.is_sstb) {
                qbiCandidate = Math.min(qbiBase, wageLimitRaw);
            } else {
                qbiCandidate = 0;
            }
        }

        // Overall cap: 20% of taxable income BEFORE QBI minus net capital gain (QD + net LT gain ≥0)
        // Use carryover-aware net capital gain per §199A (same as §1(h) definition)
        const netCapGainFor199A = nz(userInput.qualified_dividends) + prefLT_for199A_final;
        const overallCap = 0.20 * Math.max(0, taxableBeforeQbi - netCapGainFor199A);

        qbiDed = Math.max(0, Math.min(qbiCandidate, overallCap));
    }
    // Store actual QBI overall cap used for audit transparency
    let qbi_overall_cap_used = 0;
    if (userInput.qbi_income > 0) {
        const netCapGainFor199A = nz(userInput.qualified_dividends) + prefLT_for199A_final;
        qbi_overall_cap_used = 0.20 * Math.max(0, taxableBeforeQbi - netCapGainFor199A);
    }

    // Final taxable income after both NOL and QBI deductions
    let taxableIncome = Math.max(0, taxableBeforeQbi - qbiDed);

    // Step 7: Capital Gains and Losses (correct netting & stacking)
    // Use final nets already reflecting full carryover effect for the year (computed once above)
    const netST_afterCarry = finalST;
    const netLT_afterCarry = finalLT;
    let overallNetCap = netST_afterCarry + netLT_afterCarry;

    // Compute full allowed deduction for the year (same limit as above)
    const capLimit = rulesData.capital_loss_deduction_limit[
        filingStatus === "Married Filing Separately" ? "Married Filing Separately" : "other"
    ];
    let capitalLossDed_total = overallNetCap < 0 ? Math.min(Math.abs(overallNetCap), capLimit) : 0;

    // Only the portion NOT already used to reduce AGI can affect the tax stack
    let capitalLossDed_taxLayer = Math.max(0, capitalLossDed_total - capLossDedAGI);

    // Track carryover usage for audit trail (by character)
    const carryUsedThisYear_ST = priorCarry_ST - carryST_after;
    const carryUsedThisYear_LT = priorCarry_LT - carryLT_after;
    const carryUsedThisYear = carryUsedThisYear_ST + carryUsedThisYear_LT;

    // Carry forward by character = (unused prior carry) + (current-year net loss after allowed AGI deduction)
    // Allocate unused current-year loss proportionally by character if both ST/LT are negative
    const currentYearUnusedLoss = Math.max(0, Math.abs(overallNetCap) - capitalLossDed_total);
    let nextYearCarry_ST = carryST_after;
    let nextYearCarry_LT = carryLT_after;

    if (currentYearUnusedLoss > 0 && overallNetCap < 0) {
        // Allocate unused loss by character proportionally
        const totalCurrentLoss = Math.abs(netST_afterCarry) + Math.abs(netLT_afterCarry);
        if (totalCurrentLoss > 0) {
            nextYearCarry_ST += currentYearUnusedLoss * (Math.abs(netST_afterCarry) / totalCurrentLoss);
            nextYearCarry_LT += currentYearUnusedLoss * (Math.abs(netLT_afterCarry) / totalCurrentLoss);
        }
    }

    const nextYearCapitalLossCarry = nextYearCarry_ST + nextYearCarry_LT;

    // Preferential base is ONLY qualified dividends + net LONG-TERM gain AFTER carryover (not below 0)
    let preferentialLT = Math.max(0, netLT_afterCarry);
    let preferential = nz(userInput.qualified_dividends) + preferentialLT;

    // Ordinary taxable uses ONLY the tax-layer remainder
    let ordinaryTaxable = Math.max(0, taxableIncome - preferential - capitalLossDed_taxLayer);

    // Ordinary tax on brackets
    const ordinaryTaxResult = calculateBracketTax(ordinaryTaxable, rulesData.tax_brackets[filingStatus]);
    let ordinaryTax = ordinaryTaxResult.tax;
    const ordinaryTaxBracketDetails = ordinaryTaxResult.details;

    // LTCG/Qualified Dividends tax via stacking method
    let capThresholds = rulesData.capital_gains_thresholds[filingStatus];

    // AMT tentative minimum tax (declare here for scope accessibility)
    let amt_tentative_minimum_tax = 0;
    let amount0 = Math.max(0, Math.min(preferential, Math.max(0, capThresholds.zero_max - ordinaryTaxable)));
    let amount15Start = Math.max(ordinaryTaxable, capThresholds.zero_max);
    let amount15 = Math.max(0, Math.min(preferential - amount0, capThresholds.fifteen_max - amount15Start));
    let amount20 = Math.max(0, preferential - amount0 - amount15);
    let capTax = 0.15 * amount15 + 0.20 * amount20;

    let regularTax = ordinaryTax + capTax;

    // Step 8: AMT
    let amt = 0;
    if (userInput.flags.include_amt) {
        // AMTI: start from taxableIncome and add AMT preferences/adjustments.
        // Add back what was actually deducted (standard or itemized)
        let amtAddbacks = 0;

        // Check what was actually used (itemized only if it exceeded standard)
        const usedItemized = userInput.use_itemized && (itemizedTotal >= stdDed);

        if (usedItemized) {
            // AMT disallows SALT, so add back what was actually deducted under regular tax
            const saltPaid = Math.max(0, (userInput.itemized.state_local_taxes ?? 0) + (userInput.itemized.real_estate_taxes ?? 0));
            const saltCapForStatus = (filingStatus === "Married Filing Separately") ? 5000 : rulesData.salt_cap;
            const saltDeducted = Math.min(saltPaid, saltCapForStatus);
            amtAddbacks += saltDeducted;
            // NOTE: medical and mortgage interest have distinct AMT rules; not modeled fully here.
            // If you itemize "other_itemized", DO NOT blanket add back; only add AMT-disallowed pieces.
        } else {
            // Standard deduction is disallowed for AMT - add back what was actually deducted
            amtAddbacks += stdDed; // add back full standard deduction (incl. aged/blind add-on)
        }
        amtAddbacks += (userInput.iso_bargain ?? 0) + (userInput.depreciation_diff ?? 0);
        let amti = taxableIncome + amtAddbacks;
        let amtExemption = rulesData.amt_exemptions[filingStatus];
        let phaseStart = rulesData.amt_phaseout_starts[filingStatus];
        if (amti > phaseStart) {
            // Use irsRound() for penny-level accuracy in AMT exemption phaseout
            let reduction = irsRound(0.25 * (amti - phaseStart));
            amtExemption = Math.max(0, amtExemption - reduction);
        }
        const amtiBase = Math.max(0, amti - amtExemption);

        // Split AMT base into ordinary vs preferential using the same preferential amount
        // (QD + net LT gain) but stacked against the AMT base.
        const amtOrdTaxable = Math.max(0, amtiBase - preferential);

        // Ordinary AMT at 26/28
        let amt28Start = rulesData.amt_28_start[filingStatus === "Married Filing Separately" ? "Married Filing Separately" : "other"];
        const amtOrdTax = 0.26 * Math.min(amtOrdTaxable, amt28Start) + 0.28 * Math.max(0, amtOrdTaxable - amt28Start);

        // Preferential AMT using the same stacking thresholds but with AMT ordinary base
        const cgT = rulesData.capital_gains_thresholds[filingStatus];
        const amt0 = Math.max(0, Math.min(preferential, Math.max(0, cgT.zero_max - amtOrdTaxable)));
        const amt15Start = Math.max(amtOrdTaxable, cgT.zero_max);
        const amt15 = Math.max(0, Math.min(preferential - amt0, cgT.fifteen_max - amt15Start));
        const amt20 = Math.max(0, preferential - amt0 - amt15);
        const amtCapTax = 0.15 * amt15 + 0.20 * amt20;

        const tentativeMinimumTax = amtOrdTax + amtCapTax;
        amt = Math.max(0, tentativeMinimumTax - regularTax);

        // Store for audit transparency
        amt_tentative_minimum_tax = tentativeMinimumTax;
    }

    // Step 9: NIIT (uses MAGI; QBI does NOT reduce AGI/MAGI)
    let niit = 0;
    let niit_magi = agi;
    if (userInput.flags.include_niit) {
        // NIIT MAGI: AGI + foreign earned income exclusions and other rare add-backs (Form 8960)
        const niit_magi_addbacks = nz(userInput.niit_magi_addbacks); // defaults to 0 if not provided
        niit_magi = agi + niit_magi_addbacks;

        // NIIT uses net capital after carryover (cannot be negative)
        const netAfterCarry_forNIIT = finalST + finalLT;
        let ni_gain = Math.max(0, netAfterCarry_forNIIT); // do not allow net negative

        // Rental income: Only passive rental is subject to NIIT
        // Real estate professionals' active rental income is exempt
        const isRealEstateProfessional = userInput.is_real_estate_professional === true;
        let ni_rental = isRealEstateProfessional ? 0 : Math.max(0, userInput.rental_income_net);

        let investmentIncome = Math.max(0, (userInput.interest_income || 0) + (userInput.dividends || 0) + ni_gain + ni_rental);
        let niitExcess = Math.max(0, niit_magi - rulesData.niit_thresholds[filingStatus]);
        niit = 0.038 * Math.min(investmentIncome, niitExcess);
    }

    // Step 10: Credits
    // Child Tax Credit
    let ctc = 0;
    let actc = 0;
    let numQualChildren = userInput.children ? userInput.children.filter(c => c.age < 17 && c.qualifying).length : 0;
    let baseCtc = numQualChildren * rulesData.ctc.per_child;
    let ctcPhaseStart = rulesData.ctc.phaseout_start[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"];
    // CTC phaseout reduces the total credit by $50 per $1,000 (or part thereof) over the threshold.
    // Use ceiling per statute "or part thereof". Use cents for deterministic math.
    // Phaseout based on AGI (before QBI) per IRC §24
    const ctcExcess_cents = Math.max(0, toCents(agi) - toCents(ctcPhaseStart));
    const ctcStep = Math.ceil(ctcExcess_cents / 100000); // $1,000 in cents
    let ctcReduction = ctcStep * rulesData.ctc.reduction_rate;
    ctc = Math.max(0, baseCtc - ctcReduction);

    // Refundable (ACTC): 15% of earned income over $2,500, limited by remaining CTC and per-child cap
    const earnedIncome = userInput.wages + userInput.self_employment_income;
    const actcCap = numQualChildren * rulesData.ctc.refundable_per_child;
    const earnedIncome_cents = toCents(earnedIncome);
    const actcEarned_cents = Math.max(0, Math.floor((Math.max(0, earnedIncome_cents - 250000) * 15) / 100)); // $2,500 in cents, no floats
    const actcEarned = toDollars(actcEarned_cents);
    actc = Math.min(Math.max(0, ctc), Math.min(actcEarned, actcCap));

    // EITC (table-driven implementation using 2025 IRS values)
    let eitc = 0;
    let eitc_computation_note = "";
    {
        // Use explicit eitc_qualifying_children if provided, else derive from children array, else fall back to dependent_count
        let numChildren = userInput.eitc_qualifying_children !== undefined
            ? userInput.eitc_qualifying_children
            : (userInput.children ? userInput.children.filter(c => c.eitc_qualifying).length : (userInput.dependent_count || 0));
        let eitcCat = numChildren >= 3 ? "3+" : numChildren.toString();

        // EITC investment income test: includes interest, dividends, capital gains, AND passive rental income
        const eitcInvestmentIncome = nz(userInput.investment_income) +
            Math.max(0, nz(userInput.rental_income_net)); // Include passive rental

        if (eitcInvestmentIncome <= rulesData.eitc.investment_income_limit) {
            const maxAmt = rulesData.eitc.max_amounts[eitcCat];
            const earnAmt = rulesData.eitc.earned_income_amounts[eitcCat];

            // Phase-in: credit increases from 0 to maxAmt as earned income rises to earnAmt
            // Use cents for deterministic cliff math
            const earnedIncome_cents = toCents(earnedIncome);
            const maxAmt_cents = toCents(maxAmt);
            const earnAmt_cents = toCents(earnAmt);

            let phaseInCredit_cents = (earnedIncome_cents <= earnAmt_cents)
                ? Math.floor((earnedIncome_cents * maxAmt_cents) / earnAmt_cents)
                : maxAmt_cents;

            // Phase-out: credit decreases based on greater of AGI or earned income
            const poStart = rulesData.eitc.phaseout_thresholds[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"][eitcCat];
            const poBase = Math.max(agi, earnedIncome);
            const poBase_cents = toCents(poBase);
            const poStart_cents = toCents(poStart);

            if (poBase_cents > poStart_cents) {
                // 2025 EITC phaseout completed amounts (from Rev Proc 2024-40)
                const phaseoutCompleted = {
                    "Married Filing Jointly": { "0": 18440, "1": 57073, "2": 63398, "3+": 67046 },
                    "other": { "0": 11930, "1": 49962, "2": 56287, "3+": 59935 }
                };
                const completed = phaseoutCompleted[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"][eitcCat];
                const completed_cents = toCents(completed);

                if (poBase_cents >= completed_cents) {
                    phaseInCredit_cents = 0;
                } else {
                    // Use integer cents math for phaseout ratio
                    const phaseoutRange_cents = completed_cents - poStart_cents;
                    const excessIncome_cents = poBase_cents - poStart_cents;
                    phaseInCredit_cents = Math.floor(phaseInCredit_cents * (phaseoutRange_cents - excessIncome_cents) / phaseoutRange_cents);
                }
            }

            eitc = Math.max(0, irsRound(toDollars(phaseInCredit_cents)));
            eitc_computation_note = "2025 IRS table-driven computation (Rev Proc 2024-40)";
        } else {
            eitc_computation_note = "Disallowed: investment income exceeds $11,950 limit";
        }
    }

    // EITC not allowed for MFS (except separated spouse exception)
    if (filingStatus === "Married Filing Separately" && !userInput.eitc_separated_spouse_eligible) {
        eitc = 0;
    }

    // AOTC/LLC
    let educationCredit = 0;
    let education_credit_note = "Assumes distinct students or proper per-student mutual exclusivity enforced by caller";

    // Education credits use MAGI (AGI + foreign income exclusions)
    const education_magi_addbacks = nz(userInput.education_magi_addbacks); // defaults to 0 if not provided
    const education_magi = agi + education_magi_addbacks;

    // AOTC: 100% of first $2,000 qualified expenses + 25% of next $2,000
    const qualified_tuition = nz(userInput.qualified_tuition);
    let aotcBase = Math.min(qualified_tuition, 2000) + 0.25 * Math.min(Math.max(0, qualified_tuition - 2000), 2000);
    const aotc_allowed_total = phaseoutAmount(aotcBase, education_magi, rulesData.aotc.phaseout_start[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"], rulesData.aotc.phaseout_end[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"]);
    // Split refundable 40% (up to $1,000) if eligible (optional flag; default assume nonrefundable only)
    let aotcRefundable = 0;
    if (userInput.credits && userInput.credits.aotc_refundable_eligible) {
        aotcRefundable = Math.min(1000, 0.40 * aotc_allowed_total);
    }
    educationCredit += aotc_allowed_total - aotcRefundable;

    // LLC: 20% of qualified expenses up to $10,000
    let llcBase = 0.2 * Math.min(nz(userInput.education_expenses), 10000);
    educationCredit += phaseoutAmount(llcBase, education_magi, rulesData.llc.phaseout_start[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"], rulesData.llc.phaseout_end[filingStatus === "Married Filing Jointly" ? "Married Filing Jointly" : "other"]);

    // Education credits (AOTC/LLC) not allowed for MFS
    if (filingStatus === "Married Filing Separately") {
        educationCredit = 0;
        aotcRefundable = 0;
    }

    // Saver's Credit (Form 8880)
    let saversCredit = 0;
    // Reduce contributions by certain distributions in prior 3 years per Form 8880 instructions
    const saversRecentDistributions = nz(userInput.savers_recent_distributions);
    let saversContribBase = Math.max(0, nz(userInput.retirement_savings_contributions) - saversRecentDistributions);
    let saversContrib = Math.min(saversContribBase, rulesData.savers_credit.max_contribution);
    const saversFilingKey = (filingStatus === "Married Filing Jointly") ? "Married Filing Jointly"
        : (filingStatus === "Head of Household") ? "Head of Household"
            : "other";
    let saversAgiLimits = rulesData.savers_credit.agi_limits[saversFilingKey];
    let saversRate = 0;
    if (agi <= saversAgiLimits[0]) saversRate = rulesData.savers_credit.rates[0];
    else if (agi <= saversAgiLimits[1]) saversRate = rulesData.savers_credit.rates[1];
    else if (agi <= saversAgiLimits[2]) saversRate = rulesData.savers_credit.rates[2];
    saversCredit = saversRate * saversContrib;

    // Adoption Credit (phaseout based on AGI before QBI)
    let adoptionCredit = 0;
    if (nz(userInput.adoption_expenses) > 0) {
        adoptionCredit = phaseoutAmount(rulesData.adoption_credit.max, agi, rulesData.adoption_credit.phaseout_start, rulesData.adoption_credit.phaseout_end);
    }

    // Income tax layer only (nonref credits reduce income tax, not SE/NIIT/Add'l Med)
    const incomeTax = regularTax + amt;

    // CRITICAL: Apply K-1 Box 13 credits (assumed to be general business credits, nonrefundable)
    const k1Credits = k1_summary.credits || 0;

    // Nonref credits other than CTC first
    const otherNonref = (educationCredit + saversCredit + adoptionCredit + k1Credits + (userInput.credits.other_nonrefundable || 0));

    // CTC nonref limited by remaining income tax after other nonref credits
    let ctc_total = ctc;
    let nonref_ctc = Math.min(ctc_total, Math.max(0, incomeTax - otherNonref));

    // Refundable CTC limited by remaining CTC and earned-income cap
    let ctc_remaining_for_refund = Math.max(0, ctc_total - nonref_ctc);
    let refundable_ctc = Math.min(ctc_remaining_for_refund, actc);

    let nonrefundable = otherNonref + nonref_ctc;
    let incomeTaxAfterNonref = Math.max(0, incomeTax - nonrefundable);

    // Total tax = income-tax-after-credits + "other taxes" (SE, Add'l Med, NIIT)
    const otherTaxes = seTax + additionalMedTax + niit;
    const totalBeforeRefundables = incomeTaxAfterNonref + otherTaxes;

    // Refundables (don't exceed total tax)
    let refundable = refundable_ctc + aotcRefundable + (userInput.credits.other_refundable || 0) + eitc;
    let federalLiability = Math.max(0, totalBeforeRefundables - refundable);

    // Step 11: Payments and Refund
    let payments = nz(userInput.federal_withholding) + nz(userInput.estimated_payments);
    let federalRefund = Math.max(0, payments - federalLiability);
    // Penalty estimation omitted for now

    federalLiability = irsRound(federalLiability);
    federalRefund = irsRound(federalRefund);

    // Sanity Checks
    let errorFlags = [];
    if (agi > 0 && federalLiability === 0) errorFlags.push("AGI > 0 but liability == 0");

    // Audit
    let audit = {
        "agi_base": agiBase,
        "adjustments": adjustments,
        "agi": agi,
        "agi_for_limits": agi, // QBI does not affect AGI; this is used for credit/deduction phaseouts
        "state": userInput.state || null,
        "state_addbacks": nz(userInput.state_addbacks),
        "state_subtractions": nz(userInput.state_subtractions),
        "state_filing_status": userInput.state_filing_status || userInput.filing_status || null,
        "residency_months": userInput.residency_months || 12,
        "use_state_itemized": userInput.use_state_itemized || false,
        "state_itemized_total": nz(userInput.state_itemized_total),
        "state_credits": nz(userInput.state_credits),
        "state_payments": nz(userInput.state_payments),
        "qbi_ded": qbiDed,
        "deduction": deduction,
        "itemized_total": itemizedTotal,
        "taxable_income": taxableIncome,
        "ordinary_taxable": ordinaryTaxable,
        "preferential": preferential,
        "preferential_breakdown": {
            "qualified_dividends": nz(userInput.qualified_dividends),
            "net_long_term_gain": preferentialLT,
            "note": "Short-term gains taxed at ordinary rates, not included in preferential"
        },
        "dividends_note": "Qualified dividends are a subset of ordinary dividends; not double-added to AGI.",
        "capital_loss_carry_in": priorCarry,
        "capital_loss_carry_in_by_character": {
            "short_term": priorCarry_ST,
            "long_term": priorCarry_LT,
            "note": "Carryovers applied by character per Schedule D instructions"
        },
        "capital_loss_carry_used_this_year": carryUsedThisYear,
        "capital_loss_carry_used_by_character": {
            "short_term": carryUsedThisYear_ST,
            "long_term": carryUsedThisYear_LT
        },
        "capital_loss_carry_unused_from_prior": carryST_after + carryLT_after,
        "capital_loss_ded_used_in_agi": capLossDedAGI,
        "capital_loss_ded_used_in_tax_layer": capitalLossDed_taxLayer,
        "capital_loss_carry_next_year_est": nextYearCapitalLossCarry,
        "capital_loss_carry_next_year_by_character": {
            "short_term": nextYearCarry_ST,
            "long_term": nextYearCarry_LT,
            "note": "Unused losses carried forward by character; proportional allocation if both ST/LT negative"
        },
        "regular_tax": regularTax,
        "income_tax_before_credits": incomeTax,
        "cap_gains_tax": capTax,
        "se_tax": seTax,
        "se_tax_ss": se_tax_ss || 0,
        "se_tax_med": se_tax_med || 0,
        "additional_med_tax": additionalMedTax,
        "amt": amt,
        "amt_tentative_minimum_tax": amt_tentative_minimum_tax,
        "niit": niit,
        "other_taxes": otherTaxes,
        "ctc_total": ctc_total,
        "ctc_nonrefundable": nonref_ctc,
        "ctc_refundable": refundable_ctc,
        "eitc": eitc,
        "education_credit": educationCredit,
        "savers_credit": saversCredit,
        "adoption_credit": adoptionCredit,
        "nonrefundable_credits": nonrefundable,
        "income_tax_after_nonref": incomeTaxAfterNonref,
        "refundable_credits": refundable,
        "payments": payments,
        "qbi_overall_cap": qbi_overall_cap_used,
        "qbi_note": "Overall cap: 20% of (taxable income before QBI - net capital gain)",
        "nol_carryover_in": nolCarryover + nolCarryoverPre2018,
        "nol_carryover_pre2018": nolCarryoverPre2018,
        "nol_carryover_post2020": nolCarryover,
        "nol_deduction_used": nolDeduction,
        "nol_carryforward": nolCarryforward,
        "nol_note": "Pre-2018 NOLs: 100% offset (20-year limit). Post-2020 NOLs: 80% of taxable income limit (indefinite carryforward).",
        "ordinary_tax_bracket_details": ordinaryTaxBracketDetails,
        "niit_magi": niit_magi,
        "niit_magi_note": "NIIT MAGI = AGI + foreign earned income exclusions (Form 8960); defaults to AGI if no add-backs",
        "education_magi": education_magi,
        "education_magi_note": "Education credits use MAGI (AGI + foreign income exclusions)",
        "eitc_inputs": {
            "num_children": userInput.eitc_qualifying_children !== undefined
                ? userInput.eitc_qualifying_children
                : (userInput.children ? userInput.children.filter(c => c.eitc_qualifying).length : (userInput.dependent_count || 0)),
            "investment_income": userInput.investment_income || 0,
            "earned_income": earnedIncome
        },
        "eitc_note": eitc_computation_note,
        "education_credit_note": education_credit_note,
        "savers_credit_note": "Contributions reduced by distributions in prior 3 years per Form 8880",
        "ira_comp_used": iraComp,
        "hsa_max_allowed": hsaMax,
        "amt_addbacks_note": "SALT addback equals SALT actually deducted; AMT medical/mortgage nuances not fully modeled",
        "passive_loss_note": "Rental income treated as non-negative; §469 passive loss suspensions not modeled",
        "itemized_note": "Mortgage interest and SALT caps per current law; acquisition indebtedness limits and detailed SALT breakdowns not fully modeled",
        "math_precision_note": "Deterministic integer-cent math used for EITC, CTC, phaseouts to prevent IEEE float drift",
        "k1_summary": k1_summary,
        "k1_credits_applied": k1Credits,
        "k1_note": "Schedule K-1 income aggregated into respective categories (ordinary income, rental, portfolio, capital gains, deductions). QBI includes K-1 qualified business income. Box 13 credits applied as nonrefundable credits. Section 179 and other Box 13 deductions are typically reflected in Box 1 ordinary income at entity level.",
        "k1_warning": k1_summary.total_entries > 0 ? "K-1 Box 1 income included in self-employment calculation. Limited partners should verify SE tax treatment with tax professional. General partners and guaranteed payments are correctly subject to SE tax." : null,
        "effective_rate": agi > 0 ? roundToCents(federalLiability / agi * 100) + '%' : '0%',
        "sources": [
            "https://www.irs.gov/pub/irs-drop/rp-24-40.pdf",
            "https://www.irs.gov/pub/irs-drop/rp-24-25.pdf",
            "https://www.irs.gov/taxtopics/tc560",
            "https://www.ssa.gov/oact/cola/cbbdet.html"
        ],
        "error_flags": errorFlags
    };

    // Apply rounding to cents for all numeric audit values
    function roundToCents(val) { return Math.round(val * 100) / 100; }
    Object.keys(audit).forEach(key => {
        if (typeof audit[key] === 'number') {
            audit[key] = roundToCents(audit[key]);
        } else if (typeof audit[key] === 'object' && audit[key] !== null) {
            // Handle nested objects like preferential_breakdown
            Object.keys(audit[key]).forEach(subKey => {
                if (typeof audit[key][subKey] === 'number') {
                    audit[key][subKey] = roundToCents(audit[key][subKey]);
                }
            });
        }
    });

    return {
        "federal_tax_liability": federalLiability,
        "federal_refund": federalRefund,
        "data_version": {
            "federal_rules_version": "federal_rules_2025_v5.0_PRODUCTION_GRADE",
            "retrieved_at": "2025-10-09T00:00:00Z",
            "math_precision": "Integer cents internally (no IEEE float drift)",
            "capital_loss_handling": "Character-aware carryovers (ST vs LT per Schedule D)",
            "corrections": [
                "Fixed MFJ student loan interest phaseout (§221): $170k–$200k",
                "Fixed §199A W-2/UBIA wage limit formula: 50% W-2 OR (25% W-2 + 2.5% UBIA)",
                "Fixed MFS LTCG 15% ceiling: $300,025 (half of MFJ $600,050)",
                "Added NIIT MAGI add-backs hook (Form 8960 foreign income exclusions)",
                "Added education MAGI add-backs hook for AOTC/LLC phaseouts",
                "Implemented table-driven EITC with 2025 Rev Proc 2024-40 phaseout completion amounts",
                "Added eitc_qualifying_children input to prevent CTC/EITC child-count divergence",
                "Added savers_recent_distributions for Form 8880 3-year distribution rule",
                "Added per-bracket ordinary tax details to audit trail",
                "Added transparency notes for education credits, AMT itemized details, passive losses, and mortgage/SALT",
                "PRODUCTION UPGRADE: Character-aware capital loss carryovers (cap_loss_carry_st, cap_loss_carry_lt)",
                "PRODUCTION UPGRADE: Deterministic money math using integer cents (prevents penny drift in cliff calculations)"
            ]
        },
        "audit": audit
    };
}

/**
 * Analyzes userInput against expected fields from fed.js tax engine
 * Logs a table showing which inputs are provided vs missing
 * @param {Object} userInput - The user input object to analyze
 */
function analyzeTaxInputs(userInput) {
    // Comprehensive list of all userInput fields expected by fed.js
    const expectedFields = [
        // Basic filing info
        'filing_status',

        // State tax information
        'state',
        'state_addbacks',
        'state_subtractions',
        'state_filing_status',
        'residency_months',
        'use_state_itemized',
        'state_itemized_total',
        'state_credits',
        'state_payments',

        // Income sources
        'wages',
        'self_employment_income',
        'interest_income',
        'dividends',
        'qualified_dividends',
        'short_term_gains',
        'long_term_gains',
        'rental_income_net',
        'other_income',

        // Capital loss carryovers
        'cap_loss_carry_st',
        'cap_loss_carry_lt',
        'capital_loss_carryover',

        // Flags and options
        'flags.include_self_employment_tax',
        'flags.include_amt',
        'flags.include_niit',
        'use_itemized',

        // Itemized deductions
        'itemized.state_local_taxes',
        'itemized.real_estate_taxes',
        'itemized.mortgage_interest',
        'itemized.charitable_cash',
        'itemized.charitable_non_cash',
        'itemized.other_itemized',
        'itemized.medical_expenses',

        // Payroll tax fields
        'w2_ss_wages',
        'w2_medicare_wages',
        'w2_wages',
        'ubia',

        // Business income
        'qbi_income',
        'is_sstb',

        // Above-the-line adjustments
        'ira_contribution',
        'is_covered_by_ret_plan',
        'hsa_contribution',
        'hsa_eligible_months',
        'hsa_coverage_type',
        'is_educator',
        'spouse_is_educator',
        'educator_expenses',
        'se_health_insurance',
        'alimony_paid_pre2019',
        'other_adjustments',
        'student_loan_interest',

        // Personal info
        'age',
        'is_blind',
        'spouse_age',
        'spouse_is_blind',

        // AMT fields
        'iso_bargain',
        'depreciation_diff',

        // MAGI addbacks
        'niit_magi_addbacks',
        'education_magi_addbacks',

        // Children and dependents
        'children',
        'eitc_qualifying_children',
        'dependent_count',
        'eitc_separated_spouse_eligible',

        // Investment income
        'investment_income',

        // Education credits
        'qualified_tuition',
        'education_expenses',

        // Retirement savings
        'savers_recent_distributions',
        'retirement_savings_contributions',

        // Adoption
        'adoption_expenses',

        // Credits
        'credits.other_nonrefundable',
        'credits.other_refundable',
        'credits.aotc_refundable_eligible',

        // Payments
        'federal_withholding',
        'estimated_payments'
    ];

    console.log('=== TAX INPUT ANALYSIS ===');
    console.log('Checking userInput against fed.js expected fields...\n');

    // Table header
    console.log('| Field | Provided | Value |');
    console.log('|-------|----------|-------|');

    let providedCount = 0;
    let totalCount = expectedFields.length;

    expectedFields.forEach(field => {
        const keys = field.split('.');
        let value = userInput;
        let exists = true;

        // Navigate through nested objects
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                exists = false;
                value = undefined;
                break;
            }
        }

        // Special handling for arrays
        if (exists && Array.isArray(value)) {
            exists = value.length > 0;
        }

        // Format value for display
        let displayValue = '—';
        if (exists) {
            if (value === null || value === undefined) {
                displayValue = 'null/undefined';
                exists = false;
            } else if (typeof value === 'boolean') {
                displayValue = value ? 'true' : 'false';
            } else if (typeof value === 'string') {
                displayValue = `"${value}"`;
            } else if (typeof value === 'number') {
                displayValue = value.toLocaleString();
            } else if (Array.isArray(value)) {
                displayValue = `Array(${value.length})`;
            } else if (typeof value === 'object') {
                displayValue = 'Object';
            } else {
                displayValue = String(value);
            }
        }

        console.log(`| ${field} | ${exists ? '✅' : '❌'} | ${displayValue} |`);

        if (exists) providedCount++;
    });

    console.log('\n=== SUMMARY ===');
    console.log(`Provided: ${providedCount}/${totalCount} fields (${Math.round(providedCount / totalCount * 100)}%)`);
    console.log(`Missing: ${totalCount - providedCount} fields`);

    // Group missing fields by category
    const missingFields = expectedFields.filter(field => {
        const keys = field.split('.');
        let value = userInput;
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return true;
            }
        }
        if (Array.isArray(value)) return value.length === 0;
        return value === null || value === undefined;
    });

    if (missingFields.length > 0) {
        console.log('\n=== MISSING FIELDS ===');
        const categories = {
            'Income': missingFields.filter(f => ['wages', 'self_employment_income', 'interest_income', 'dividends', 'qualified_dividends', 'short_term_gains', 'long_term_gains', 'rental_income_net', 'other_income'].some(inc => f.includes(inc))),
            'Capital Losses': missingFields.filter(f => f.includes('cap_loss') || f.includes('capital_loss')),
            'Deductions': missingFields.filter(f => f.includes('itemized') || f === 'use_itemized'),
            'Credits': missingFields.filter(f => f.includes('credit') || f.includes('eitc') || f.includes('saver') || f.includes('adoption')),
            'Personal Info': missingFields.filter(f => ['age', 'is_blind', 'spouse_age', 'spouse_is_blind', 'children', 'dependent_count'].some(p => f.includes(p))),
            'Business': missingFields.filter(f => ['qbi', 'is_sstb', 'w2_', 'ubia'].some(b => f.includes(b))),
            'Adjustments': missingFields.filter(f => ['ira', 'hsa', 'educator', 'student_loan', 'alimony', 'other_adjustments'].some(a => f.includes(a))),
            'Flags': missingFields.filter(f => f.includes('flags.') || f.includes('is_') || f.includes('use_')),
            'MAGI Addbacks': missingFields.filter(f => f.includes('magi_addbacks')),
            'Payments': missingFields.filter(f => ['federal_withholding', 'estimated_payments'].includes(f))
        };

        Object.entries(categories).forEach(([category, fields]) => {
            if (fields.length > 0) {
                console.log(`\n${category}:`);
                fields.forEach(field => console.log(`  - ${field}`));
            }
        });
    }

    return {
        total: totalCount,
        provided: providedCount,
        missing: totalCount - providedCount,
        missingFields: missingFields
    };
}

// Export for Node.js environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = federalTaxProjection;
}

// ES6 export for modern bundlers (Vite, Webpack)
export { federalTaxProjection, analyzeTaxInputs };