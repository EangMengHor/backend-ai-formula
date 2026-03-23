// Enhanced Federal Tax Calculation with Natural Language Explanations
// Wraps fed.js to provide step-by-step explanations

import { federalTaxProjection } from './fed.js';
import { computeStateTax } from './stateTaxEngine.js';

export function calculateTaxWithExplanations(userInput, stateRules = null) {
    const steps = [];
    const nz = (v) => (Number.isFinite(v) ? v : 0);

    // Step 1: Income Aggregation
    const incomeComponents = {
        'W-2 Wages': nz(userInput.wages),
        'Self-Employment Income': nz(userInput.self_employment_income),
        'Interest Income': nz(userInput.interest_income),
        'Dividend Income': nz(userInput.dividends),
        'Short-Term Capital Gains': nz(userInput.short_term_gains),
        'Long-Term Capital Gains': nz(userInput.long_term_gains),
        'Net Rental Income': nz(userInput.rental_income_net),
        'Other Income': nz(userInput.other_income)
    };

    const totalIncome = Object.values(incomeComponents).reduce((sum, val) => sum + val, 0);

    steps.push({
        title: 'Total Income',
        explanation: `We start by adding up all sources of income from wages, self-employment, investments, and other sources.`,
        values: incomeComponents,
        result: totalIncome,
        icon: '💰'
    });

    // Step 1b: K-1 Schedule Income (if any K-1 entries exist)
    const k1Entries = userInput.k1_entries || [];
    if (k1Entries.length > 0) {
        const k1Income = {
            'Number of K-1 Forms': k1Entries.length,
            'Ordinary Business Income (Box 1)': k1Entries.reduce((sum, k1) => sum + nz(k1.box1_ordinary_income), 0),
            'Rental Real Estate (Box 2)': k1Entries.reduce((sum, k1) => sum + nz(k1.box2_rental_real_estate), 0),
            'Other Rental (Box 3)': k1Entries.reduce((sum, k1) => sum + nz(k1.box3_other_rental), 0),
            'Guaranteed Payments (Box 4)': k1Entries.reduce((sum, k1) => sum + nz(k1.box4_guaranteed_payments), 0),
            'Interest Income (Box 5)': k1Entries.reduce((sum, k1) => sum + nz(k1.box5_interest), 0),
            'Dividend Income (Box 6a)': k1Entries.reduce((sum, k1) => sum + nz(k1.box6a_ordinary_dividends), 0),
            'Qualified Dividends (Box 6b)': k1Entries.reduce((sum, k1) => sum + nz(k1.box6b_qualified_dividends), 0),
            'Short-Term Gains (Box 8)': k1Entries.reduce((sum, k1) => sum + nz(k1.box8_short_term_gains), 0),
            'Long-Term Gains (Box 9a)': k1Entries.reduce((sum, k1) => sum + nz(k1.box9a_long_term_gains), 0),
            'QBI Amount': k1Entries.reduce((sum, k1) => sum + nz(k1.qbi_amount), 0),
        };

        const k1TotalIncome = Object.values(k1Income).reduce((sum, val) => typeof val === 'number' ? sum + val : sum, 0) - k1Entries.length;

        const passiveCount = k1Entries.filter(k1 => k1.investment_type === "Passive").length;
        const activeCount = k1Entries.filter(k1 => k1.investment_type === "Active").length;

        steps.push({
            title: 'Schedule K-1 Pass-Through Income',
            explanation: `You have ${k1Entries.length} Schedule K-1 form${k1Entries.length > 1 ? 's' : ''} from partnerships, S corporations, or trusts. This income flows through to your personal return and is categorized by type (ordinary income, rental, portfolio, capital gains). ${passiveCount > 0 ? `${passiveCount} passive investment${passiveCount > 1 ? 's' : ''}` : ''}${passiveCount > 0 && activeCount > 0 ? ' and ' : ''}${activeCount > 0 ? `${activeCount} active investment${activeCount > 1 ? 's' : ''}` : ''}.`,
            values: k1Income,
            result: k1TotalIncome,
            icon: '🏢'
        });
    }

    // Step 2: Capital Loss Treatment
    if (userInput.capital_loss_carryover ||
        userInput.short_term_gains < 0 ||
        userInput.long_term_gains < 0) {
        const priorCarry = Math.max(0, nz(userInput.capital_loss_carryover));
        const capLossLimit = userInput.filing_status === "Married Filing Separately" ? 1500 : 3000;

        steps.push({
            title: 'Capital Loss Deduction',
            explanation: `Capital losses offset capital gains. Any excess loss can be deducted up to $${capLossLimit.toLocaleString()} against ordinary income. Unused losses carry forward to future years.`,
            values: {
                'Prior Year Carryover': priorCarry,
                'Current Year Net Loss': Math.min(0, nz(userInput.short_term_gains) + nz(userInput.long_term_gains)),
                'Deduction Limit': capLossLimit
            },
            icon: '📉'
        });
    }

    // Step 3: Self-Employment Tax
    if (userInput.flags?.include_self_employment_tax && userInput.self_employment_income > 0) {
        const seIncome = nz(userInput.self_employment_income);
        const netEarnings = seIncome * 0.9235;

        steps.push({
            title: 'Self-Employment Tax',
            explanation: `Self-employed individuals pay both the employer and employee portions of Social Security and Medicare taxes. We calculate this on 92.35% of net self-employment income.`,
            values: {
                'Self-Employment Income': seIncome,
                'Net Earnings (92.35%)': netEarnings,
                'Combined SE Tax Rate': '15.3%'
            },
            icon: '💼'
        });
    }

    // Step 4: Above-the-Line Deductions
    const adjustments = [];
    if (userInput.ira_contribution) adjustments.push({ name: 'IRA Contribution', amount: nz(userInput.ira_contribution) });
    if (userInput.hsa_contribution) adjustments.push({ name: 'HSA Contribution', amount: nz(userInput.hsa_contribution) });
    if (userInput.student_loan_interest) adjustments.push({ name: 'Student Loan Interest', amount: Math.min(2500, nz(userInput.student_loan_interest)) });
    if (userInput.educator_expenses) adjustments.push({ name: 'Educator Expenses', amount: nz(userInput.educator_expenses) });

    if (adjustments.length > 0) {
        const adjustmentValues = {};
        adjustments.forEach(adj => adjustmentValues[adj.name] = adj.amount);
        const totalAdjustments = adjustments.reduce((sum, adj) => sum + adj.amount, 0);

        steps.push({
            title: 'Adjustments to Income',
            explanation: `These "above-the-line" deductions reduce your income before calculating AGI. They're available whether you itemize or take the standard deduction.`,
            values: adjustmentValues,
            result: totalAdjustments,
            icon: '📊'
        });
    }

    // Step 5: Deductions
    const stdDed = 15000; // Default standard deduction for Single filer - will be overridden by actual calculation
    let itemizedTotal = 0;

    if (userInput.use_itemized && userInput.itemized) {
        itemizedTotal = Object.values(userInput.itemized).reduce((sum, val) => sum + nz(val), 0);
    }

    const deductionUsed = userInput.use_itemized ? Math.max(stdDed, itemizedTotal) : stdDed;

    steps.push({
        title: 'Deductions',
        explanation: userInput.use_itemized
            ? `You chose to itemize deductions. We compare your itemized total ($${itemizedTotal.toLocaleString()}) with the standard deduction and use the larger amount.`
            : `You're using the standard deduction for ${userInput.filing_status} filers.`,
        values: {
            'Standard Deduction': stdDed,
            ...(userInput.use_itemized && { 'Itemized Total': itemizedTotal }),
            'Deduction Used': deductionUsed
        },
        icon: '🧾'
    });

    // Step 6: QBI Deduction
    if (userInput.qbi_income > 0) {
        const qbiBase = userInput.qbi_income * 0.20;

        steps.push({
            title: 'Qualified Business Income (QBI) Deduction',
            explanation: `Section 199A allows a 20% deduction on qualified business income. This may be limited based on W-2 wages and property (UBIA) for higher-income taxpayers.`,
            values: {
                'QBI Income': nz(userInput.qbi_income),
                'Tentative 20% Deduction': qbiBase,
                'W-2 Wages (for wage limit)': nz(userInput.w2_wages),
                'UBIA': nz(userInput.ubia),
                'SSTB': userInput.is_sstb ? 'Yes' : 'No'
            },
            icon: '🏢'
        });
    }

    // Step 6b: NOL Deduction
    const nolCarryover = nz(userInput.nol_carryover);
    const nolCarryoverPre2018 = nz(userInput.nol_carryover_pre2018);
    if (nolCarryover > 0 || nolCarryoverPre2018 > 0) {
        steps.push({
            title: 'Net Operating Loss (NOL) Deduction',
            explanation: `Business losses from prior years can offset current year taxable income. Pre-2018 NOLs can offset 100% of income, while post-2020 NOLs are limited to 80% of taxable income.`,
            values: {
                'Pre-2018 NOL Carryover': nolCarryoverPre2018,
                'Post-2020 NOL Carryover': nolCarryover,
                'Total NOL Available': nolCarryover + nolCarryoverPre2018,
                'Post-2020 Limitation': '80% of taxable income',
                'Pre-2018 Limitation': '100% of taxable income'
            },
            icon: '📉'
        });
    }

    // Step 7: Tax Calculation
    steps.push({
        title: 'Tax Calculation',
        explanation: `Federal income tax is calculated using graduated tax brackets. Your income is taxed at progressively higher rates as it increases through the brackets for ${userInput.filing_status} filers.`,
        values: {
            'Filing Status': userInput.filing_status
        },
        icon: '🧮'
    });

    // Step 8: Capital Gains Tax
    if (userInput.qualified_dividends > 0 || userInput.long_term_gains > 0) {
        steps.push({
            title: 'Preferential Capital Gains Tax',
            explanation: `Qualified dividends and long-term capital gains are taxed at preferential rates (0%, 15%, or 20%) based on your income level, rather than ordinary income tax rates.`,
            values: {
                'Qualified Dividends': nz(userInput.qualified_dividends),
                'Long-Term Gains': Math.max(0, nz(userInput.long_term_gains))
            },
            icon: '📈'
        });
    }

    // Step 9: AMT
    if (userInput.flags?.include_amt) {
        steps.push({
            title: 'Alternative Minimum Tax (AMT)',
            explanation: `The AMT is a parallel tax system designed to ensure high-income taxpayers pay a minimum amount of tax. We calculate both regular tax and AMT, then you pay whichever is higher.`,
            values: {
                'AMT Exemption': 0 // AMT handled internally by federalTaxProjection
            },
            icon: '⚖️'
        });
    }

    // Step 10: Credits
    const hasCredits = (userInput.children && userInput.children.length > 0) ||
        userInput.qualified_tuition ||
        userInput.education_expenses ||
        userInput.retirement_savings_contributions;

    if (hasCredits) {
        steps.push({
            title: 'Tax Credits',
            explanation: `Tax credits directly reduce your tax liability dollar-for-dollar. This includes Child Tax Credit, education credits, and other applicable credits.`,
            values: {
                ...(userInput.children && { 'Qualifying Children': userInput.children.filter(c => c.age < 17 && c.qualifying).length }),
                ...(userInput.qualified_tuition && { 'Education Expenses (AOTC)': nz(userInput.qualified_tuition) }),
                ...(userInput.education_expenses && { 'Lifetime Learning Credit': nz(userInput.education_expenses) })
            },
            icon: '🎯'
        });
    }

    // Step 11: NIIT
    if (userInput.flags?.include_niit) {
        const niitThreshold = 200000; // Default NIIT threshold - handled internally by federalTaxProjection
        steps.push({
            title: 'Net Investment Income Tax (NIIT)',
            explanation: `The 3.8% NIIT applies to investment income (interest, dividends, capital gains, rental income) if your modified AGI exceeds $${niitThreshold.toLocaleString()}.`,
            values: {
                'NIIT Threshold': niitThreshold,
                'NIIT Rate': '3.8%'
            },
            icon: '📊'
        });
    }

    // Now run the actual calculation
    const result = federalTaxProjection(userInput, null);

    // Calculate state tax
    let stateResult;
    try {
        if (stateRules) {
            console.log('State rules being passed to computeStateTax:', stateRules);
            stateResult = computeStateTax(userInput, stateRules, result.totalBeforeRefundables);
            console.log('State tax result:', stateResult);
        } else {
            // Fallback if no rules provided
            stateResult = {
                state_tax_liability: 0,
                state_tax_refund: 0,
                audit: {
                    error: 'NO_RULES',
                    error_detail: 'State rules not provided',
                    state: userInput.state || 'UNKNOWN'
                }
            };
        }
    } catch (error) {
        console.error('State tax calculation error:', error);
        console.error('State rules that caused error:', stateRules);
        stateResult = {
            state_tax_liability: 0,
            state_tax_refund: 0,
            audit: {
                error: 'CALCULATION_ERROR',
                error_detail: error.message,
                state: userInput.state || 'UNKNOWN'
            }
        };
    }

    // Add final calculation step with actual results
    steps.push({
        title: 'Total Tax Calculation',
        explanation: `Here's your complete federal tax calculation including all taxes, credits, and payments.`,
        values: {
            'Regular Tax': result.audit.regular_tax,
            'Self-Employment Tax': result.audit.se_tax || 0,
            'Additional Medicare Tax': result.audit.additional_medicare_tax || 0,
            'AMT': result.audit.amt?.amt_owed || 0,
            'NIIT': result.audit.niit || 0,
            'Total Tax Before Credits': result.audit.total_tax_before_credits,
            'Non-Refundable Credits': result.audit.non_refundable_credits || 0,
            'Refundable Credits': result.audit.refundable_credits || 0,
            'Tax After Credits': result.audit.tax_after_credits,
            'Payments & Withholding': result.audit.payments || 0
        },
        result: result.federal_refund,
        icon: '💵'
    });

    // Calculate marginal rate from bracket details
    let marginalRate = 0;
    if (result.audit.ordinary_tax_bracket_details && result.audit.ordinary_tax_bracket_details.length > 0) {
        // Find the highest bracket that has taxable income
        const bracketsWithTax = result.audit.ordinary_tax_bracket_details.filter(b => b.amount > 0);
        if (bracketsWithTax.length > 0) {
            marginalRate = bracketsWithTax[bracketsWithTax.length - 1].rate;
        }
    }

    return {
        result,
        stateResult,
        steps,
        summary: {
            agi: result.audit.agi,
            taxableIncome: result.audit.taxable_income,
            totalTax: result.federal_tax_liability,
            refundOrOwed: result.federal_refund > 0 ? result.federal_refund : -result.federal_tax_liability,
            effectiveRate: result.audit.agi > 0
                ? (result.federal_tax_liability / result.audit.agi)
                : 0,
            marginalRate: marginalRate,
            averageRate: result.audit.agi > 0
                ? (result.federal_tax_liability / result.audit.agi)
                : 0,
            stateTaxLiability: stateResult.state_tax_liability,
            stateRefund: stateResult.state_tax_refund,
            totalCombinedTax: result.federal_tax_liability + stateResult.state_tax_liability,
            combinedRefundOrOwed: (result.federal_refund + stateResult.state_tax_refund) > 0
                ? (result.federal_refund + stateResult.state_tax_refund)
                : -(result.federal_tax_liability + stateResult.state_tax_liability)
        }
    };
}
