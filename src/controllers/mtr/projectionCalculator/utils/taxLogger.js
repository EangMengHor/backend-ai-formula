// Markdown Logger for Tax Calculations
// This module generates clean markdown output for debugging and auditing

export class TaxCalculationLogger {
    constructor() {
        this.logs = [];
        this.sections = [];
    }

    // Add a section header
    addSection(title, level = 2) {
        const header = '#'.repeat(level) + ' ' + title;
        this.sections.push({ type: 'header', content: header, level });
        return this;
    }

    // Add user inputs
    addUserInputs(userInput) {
        this.addSection('User Input Summary', 2);

        const grouped = {
            'Basic Information': {},
            'Income': {},
            'Adjustments': {},
            'Deductions': {},
            'Business': {},
            'Credits & Payments': {}
        };

        // Basic
        grouped['Basic Information']['Filing Status'] = userInput.filing_status;
        grouped['Basic Information']['Age'] = userInput.age;
        if (userInput.is_blind) grouped['Basic Information']['Blind'] = 'Yes';
        if (userInput.spouse_age) grouped['Basic Information']['Spouse Age'] = userInput.spouse_age;

        // Income
        if (userInput.wages) grouped['Income']['W-2 Wages'] = this.formatCurrency(userInput.wages);
        if (userInput.self_employment_income) grouped['Income']['Self-Employment'] = this.formatCurrency(userInput.self_employment_income);
        if (userInput.interest_income) grouped['Income']['Interest'] = this.formatCurrency(userInput.interest_income);
        if (userInput.dividends) grouped['Income']['Dividends'] = this.formatCurrency(userInput.dividends);
        if (userInput.qualified_dividends) grouped['Income']['Qualified Dividends'] = this.formatCurrency(userInput.qualified_dividends);
        if (userInput.short_term_gains) grouped['Income']['Short-Term Gains'] = this.formatCurrency(userInput.short_term_gains);
        if (userInput.long_term_gains) grouped['Income']['Long-Term Gains'] = this.formatCurrency(userInput.long_term_gains);
        if (userInput.rental_income_net) grouped['Income']['Net Rental Income'] = this.formatCurrency(userInput.rental_income_net);

        // Adjustments
        if (userInput.ira_contribution) grouped['Adjustments']['IRA Contribution'] = this.formatCurrency(userInput.ira_contribution);
        if (userInput.hsa_contribution) grouped['Adjustments']['HSA Contribution'] = this.formatCurrency(userInput.hsa_contribution);
        if (userInput.student_loan_interest) grouped['Adjustments']['Student Loan Interest'] = this.formatCurrency(userInput.student_loan_interest);

        // Deductions
        grouped['Deductions']['Method'] = userInput.use_itemized ? 'Itemized' : 'Standard';
        if (userInput.use_itemized && userInput.itemized) {
            Object.entries(userInput.itemized).forEach(([key, value]) => {
                if (value) grouped['Deductions'][this.formatKey(key)] = this.formatCurrency(value);
            });
        }

        // Business
        if (userInput.qbi_income) {
            grouped['Business']['QBI Income'] = this.formatCurrency(userInput.qbi_income);
            grouped['Business']['W-2 Wages'] = this.formatCurrency(userInput.w2_wages || 0);
            grouped['Business']['UBIA'] = this.formatCurrency(userInput.ubia || 0);
            grouped['Business']['SSTB'] = userInput.is_sstb ? 'Yes' : 'No';
        }

        // Credits & Payments
        if (userInput.federal_withholding) grouped['Credits & Payments']['Federal Withholding'] = this.formatCurrency(userInput.federal_withholding);
        if (userInput.estimated_payments) grouped['Credits & Payments']['Estimated Payments'] = this.formatCurrency(userInput.estimated_payments);
        if (userInput.dependent_count) grouped['Credits & Payments']['Dependents'] = userInput.dependent_count;

        // Generate markdown tables for each group
        Object.entries(grouped).forEach(([groupName, items]) => {
            if (Object.keys(items).length > 0) {
                this.addSection(groupName, 3);
                this.addTable(Object.entries(items).map(([k, v]) => ({ Field: k, Value: v })));
            }
        });

        return this;
    }

    // Add calculation steps
    addCalculationSteps(steps) {
        this.addSection('Calculation Steps', 2);

        steps.forEach((step, index) => {
            this.sections.push({
                type: 'step',
                content: `**Step ${index + 1}: ${step.title}**\n\n${step.explanation}\n`
            });

            if (step.values && Object.keys(step.values).length > 0) {
                this.addTable(Object.entries(step.values).map(([k, v]) => ({
                    Item: k,
                    Amount: typeof v === 'number' ? this.formatCurrency(v) : v
                })));
            }

            if (step.result !== undefined) {
                this.sections.push({
                    type: 'result',
                    content: `> **Result:** ${typeof step.result === 'number' ? this.formatCurrency(step.result) : step.result}\n`
                });
            }
        });

        return this;
    }

    // Add final summary
    addFinalSummary(result) {
        this.addSection('Final Tax Summary', 2);

        const summaryItems = [
            { Item: 'Adjusted Gross Income (AGI)', Amount: this.formatCurrency(result.audit?.agi || 0) },
            { Item: 'Taxable Income', Amount: this.formatCurrency(result.audit?.taxable_income || 0) },
            { Item: 'Regular Tax', Amount: this.formatCurrency(result.audit?.regular_tax || 0) },
            { Item: 'Alternative Minimum Tax (AMT)', Amount: this.formatCurrency(result.audit?.amt?.amt_owed || 0) },
            { Item: 'Self-Employment Tax', Amount: this.formatCurrency(result.audit?.se_tax || 0) },
            { Item: 'Additional Medicare Tax', Amount: this.formatCurrency(result.audit?.additional_medicare_tax || 0) },
            { Item: 'Net Investment Income Tax (NIIT)', Amount: this.formatCurrency(result.audit?.niit || 0) },
            { Item: 'Total Tax Before Credits', Amount: this.formatCurrency(result.audit?.total_tax_before_credits || 0) },
            { Item: 'Total Credits', Amount: this.formatCurrency((result.audit?.non_refundable_credits || 0) + (result.audit?.refundable_credits || 0)) },
            { Item: 'Tax After Credits', Amount: this.formatCurrency(result.audit?.tax_after_credits || 0) },
            { Item: 'Payments', Amount: this.formatCurrency(result.audit?.payments || 0) }
        ];

        this.addTable(summaryItems);

        // Final outcome
        this.sections.push({
            type: 'outcome',
            content: `\n### Final Outcome\n\n` +
                `**${result.federal_refund > 0 ? '💰 Refund' : result.federal_refund < 0 ? '💸 Amount Owed' : '✓ Break Even'}:** ` +
                `${this.formatCurrency(Math.abs(result.federal_refund))}\n`
        });

        return this;
    }

    // Add rules data reference
    addRulesReference(rulesData) {
        this.addSection('Tax Rules Applied (2025)', 2);

        this.sections.push({
            type: 'text',
            content: `Version: ${rulesData.federal_rules_version || 'N/A'}\n`
        });

        // Key thresholds
        this.addSection('Key Thresholds & Limits', 3);
        const thresholds = [
            { Rule: 'Social Security Wage Base', Amount: this.formatCurrency(rulesData.ss_wage_base || 0) },
            { Rule: 'SALT Deduction Cap', Amount: this.formatCurrency(rulesData.salt_cap || 0) },
            { Rule: 'Capital Loss Deduction Limit', Amount: this.formatCurrency(3000) },
            { Rule: 'EITC Investment Income Limit', Amount: this.formatCurrency(rulesData.eitc?.investment_income_limit || 0) }
        ];
        this.addTable(thresholds);

        return this;
    }

    // Add a markdown table
    addTable(data) {
        if (!data || data.length === 0) return this;

        const keys = Object.keys(data[0]);
        const header = '| ' + keys.join(' | ') + ' |';
        const separator = '| ' + keys.map(() => '---').join(' | ') + ' |';
        const rows = data.map(row =>
            '| ' + keys.map(key => this.escapeMarkdown(String(row[key] || ''))).join(' | ') + ' |'
        );

        this.sections.push({
            type: 'table',
            content: [header, separator, ...rows].join('\n') + '\n'
        });

        return this;
    }

    // Helper: Format currency
    formatCurrency(amount) {
        if (amount === null || amount === undefined) return '$0';
        const formatted = Math.abs(amount).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        return amount < 0 ? `($${formatted})` : `$${formatted}`;
    }

    // Helper: Format key names
    formatKey(key) {
        return key
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    // Helper: Escape markdown special characters
    escapeMarkdown(text) {
        return text.replace(/[|]/g, '\\|');
    }

    // Generate final markdown string
    generate() {
        return this.sections.map(section => section.content).join('\n');
    }

    // Log to console
    logToConsole() {
        console.log('\n' + '='.repeat(80));
        console.log('TAX CALCULATION DEBUG LOG');
        console.log('='.repeat(80) + '\n');
        console.log(this.generate());
        console.log('\n' + '='.repeat(80) + '\n');
    }
}

// Export helper function for easy use
export function logTaxCalculation(userInput, result, steps, rulesData) {
    const logger = new TaxCalculationLogger();

    logger
        .addSection('Federal Tax Calculation Report', 1)
        .addUserInputs(userInput)
        .addCalculationSteps(steps)
        .addFinalSummary(result);

    if (rulesData) {
        logger.addRulesReference(rulesData);
    }

    logger.logToConsole();
    return logger.generate();
}
