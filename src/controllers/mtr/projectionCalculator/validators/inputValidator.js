/**
 * Comprehensive Tax Input Validation Module
 * Validates all required and optional fields for tax projection calculations
 * Ensures data integrity before processing through complex calculation engines
 */

export class TaxInputValidator {
    constructor() {
        this.errors = [];
        this.warnings = [];
    }

    /**
     * Main validation method - validates all aspects of tax input
     * @param {Object} input - The complete user input object
     * @returns {Object} { isValid: boolean, errors: [], warnings: [], sanitizedInput: {} }
     */
    validate(input) {
        this.errors = [];
        this.warnings = [];

        if (!input || typeof input !== 'object') {
            this.errors.push({
                field: 'root',
                message: 'Input must be a valid object',
                code: 'INVALID_INPUT_TYPE'
            });
            return this.getResult();
        }

        // Create sanitized input object
        const sanitized = this.sanitizeInput(input);

        // Validate required fields
        this.validateBasicInformation(sanitized);
        this.validateFilingStatus(sanitized);
        this.validateStateInformation(sanitized);

        // Validate income fields
        this.validateIncomeFields(sanitized);

        // Validate deductions
        this.validateDeductions(sanitized);

        // Validate credits and dependents
        this.validateCreditsAndDependents(sanitized);

        // Validate payments and withholdings
        this.validatePayments(sanitized);

        // Validate K-1 entries if present
        if (sanitized.k1_entries && Array.isArray(sanitized.k1_entries)) {
            this.validateK1Entries(sanitized.k1_entries);
        }

        // Validate flags and options
        this.validateFlags(sanitized);

        // Cross-field validations
        this.validateCrossFieldLogic(sanitized);

        return this.getResult(sanitized);
    }

    /**
     * Sanitize and normalize input data
     */
    sanitizeInput(input) {
        const sanitized = { ...input };

        // Initialize nested objects if not present
        sanitized.flags = sanitized.flags || {};
        sanitized.itemized = sanitized.itemized || {};
        sanitized.credits = sanitized.credits || {};
        sanitized.children = sanitized.children || [];
        sanitized.k1_entries = sanitized.k1_entries || [];

        // Sanitize numeric fields
        const numericFields = [
            'wages', 'self_employment_income', 'interest_income', 'dividends',
            'qualified_dividends', 'short_term_gains', 'long_term_gains',
            'rental_income_net', 'other_income', 'federal_withholding',
            'estimated_payments', 'ira_contribution', 'hsa_contribution',
            'student_loan_interest', 'educator_expenses', 'qbi_income',
            'qualified_tuition', 'education_expenses', 'retirement_savings_contributions',
            'dependent_count', 'age', 'spouse_age', 'residency_months',
            'state_addbacks', 'state_subtractions', 'state_credits',
            'nol_carryover', 'nol_carryover_pre2018', 'capital_loss_carryover',
            'cap_loss_carry_st', 'cap_loss_carry_lt'
        ];

        numericFields.forEach(field => {
            if (sanitized[field] !== undefined && sanitized[field] !== null) {
                const parsed = Number(sanitized[field]);
                sanitized[field] = Number.isFinite(parsed) ? parsed : 0;
            }
        });

        // Sanitize itemized deduction fields
        const itemizedFields = [
            'state_local_taxes', 'real_estate_taxes', 'mortgage_interest',
            'charitable_cash', 'charitable_non_cash', 'other_itemized',
            'medical_expenses', 'sdi'
        ];

        itemizedFields.forEach(field => {
            if (sanitized.itemized[field] !== undefined) {
                const parsed = Number(sanitized.itemized[field]);
                sanitized.itemized[field] = Number.isFinite(parsed) ? parsed : 0;
            }
        });

        // Sanitize boolean fields
        const booleanFields = [
            'is_blind', 'spouse_is_blind', 'use_itemized', 'use_state_itemized',
            'hsa_family_coverage', 'prorate_by_residency'
        ];

        booleanFields.forEach(field => {
            if (sanitized[field] !== undefined) {
                sanitized[field] = Boolean(sanitized[field]);
            }
        });

        // Sanitize flags
        const flagFields = [
            'include_self_employment_tax', 'include_amt', 'include_niit',
            'include_additional_medicare_tax'
        ];

        flagFields.forEach(field => {
            if (sanitized.flags[field] !== undefined) {
                sanitized.flags[field] = Boolean(sanitized.flags[field]);
            }
        });

        return sanitized;
    }

    /**
     * Validate basic information fields
     */
    validateBasicInformation(input) {
        // Age validation
        if (input.age === undefined || input.age === null) {
            this.errors.push({
                field: 'age',
                message: 'Age is required',
                code: 'REQUIRED_FIELD'
            });
        } else if (input.age < 0 || input.age > 120) {
            this.errors.push({
                field: 'age',
                message: 'Age must be between 0 and 120',
                code: 'INVALID_RANGE'
            });
        }

        // Spouse age validation (if married filing jointly)
        if (input.filing_status === 'Married Filing Jointly') {
            if (input.spouse_age !== undefined && input.spouse_age !== null) {
                if (input.spouse_age < 0 || input.spouse_age > 120) {
                    this.errors.push({
                        field: 'spouse_age',
                        message: 'Spouse age must be between 0 and 120',
                        code: 'INVALID_RANGE'
                    });
                }
            }
        }

        // Tax year validation
        if (input.tax_year !== undefined) {
            const currentYear = new Date().getFullYear();
            if (input.tax_year < 2020 || input.tax_year > currentYear + 1) {
                this.warnings.push({
                    field: 'tax_year',
                    message: `Tax year ${input.tax_year} may not have accurate rules data`,
                    code: 'UNUSUAL_TAX_YEAR'
                });
            }
        }
    }

    /**
     * Validate filing status
     */
    validateFilingStatus(input) {
        const validStatuses = [
            'Single',
            'Married Filing Jointly',
            'Married Filing Separately',
            'Head of Household'
        ];

        if (!input.filing_status) {
            this.errors.push({
                field: 'filing_status',
                message: 'Filing status is required',
                code: 'REQUIRED_FIELD'
            });
        } else if (!validStatuses.includes(input.filing_status)) {
            this.errors.push({
                field: 'filing_status',
                message: `Invalid filing status. Must be one of: ${validStatuses.join(', ')}`,
                code: 'INVALID_VALUE'
            });
        }
    }

    /**
     * Validate state information
     */
    validateStateInformation(input) {
        const validStates = [
            'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
            'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
            'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
            'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
            'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
        ];

        if (!input.state) {
            this.errors.push({
                field: 'state',
                message: 'State is required',
                code: 'REQUIRED_FIELD'
            });
        } else if (!validStates.includes(input.state.toUpperCase())) {
            this.errors.push({
                field: 'state',
                message: 'Invalid state code',
                code: 'INVALID_VALUE'
            });
        }

        // Residency months validation
        if (input.residency_months !== undefined) {
            if (input.residency_months < 1 || input.residency_months > 12) {
                this.errors.push({
                    field: 'residency_months',
                    message: 'Residency months must be between 1 and 12',
                    code: 'INVALID_RANGE'
                });
            }
        }
    }

    /**
     * Validate income fields
     */
    validateIncomeFields(input) {
        // Validate that at least one income source is provided
        const incomeFields = [
            'wages', 'self_employment_income', 'interest_income', 'dividends',
            'short_term_gains', 'long_term_gains', 'rental_income_net', 'other_income'
        ];

        const hasIncome = incomeFields.some(field => {
            const value = input[field];
            return value !== undefined && value !== null && value !== 0;
        });

        if (!hasIncome && (!input.k1_entries || input.k1_entries.length === 0)) {
            this.warnings.push({
                field: 'income',
                message: 'No income sources provided. Result may not be meaningful.',
                code: 'NO_INCOME'
            });
        }

        // Validate negative income warnings (some can be negative)
        if (input.wages !== undefined && input.wages < 0) {
            this.warnings.push({
                field: 'wages',
                message: 'Wages are typically non-negative',
                code: 'UNUSUAL_VALUE'
            });
        }

        // Qualified dividends cannot exceed total dividends
        if (input.qualified_dividends > input.dividends && input.dividends > 0) {
            this.errors.push({
                field: 'qualified_dividends',
                message: 'Qualified dividends cannot exceed total dividends. Please verify your input.',
                code: 'QD_EXCEEDS_TOTAL'
            });
        }

        // Validate reasonable income amounts
        const REASONABLE_MAX = 100000000; // $100M
        incomeFields.forEach(field => {
            if (input[field] !== undefined && Math.abs(input[field]) > REASONABLE_MAX) {
                this.warnings.push({
                    field,
                    message: `${field} amount seems unusually large. Please verify.`,
                    code: 'UNUSUAL_VALUE'
                });
            }
        });
    }

    /**
     * Validate deductions
     */
    validateDeductions(input) {
        if (input.use_itemized) {
            const itemizedFields = [
                'state_local_taxes', 'real_estate_taxes', 'mortgage_interest',
                'charitable_cash', 'charitable_non_cash', 'medical_expenses'
            ];

            const hasAnyItemized = itemizedFields.some(field => {
                const value = input.itemized[field];
                return value !== undefined && value !== null && value > 0;
            });

            if (!hasAnyItemized) {
                this.warnings.push({
                    field: 'itemized',
                    message: 'Itemized deductions selected but no itemized amounts provided',
                    code: 'NO_ITEMIZED_AMOUNTS'
                });
            }

            // Validate negative deductions
            itemizedFields.forEach(field => {
                if (input.itemized[field] !== undefined && input.itemized[field] < 0) {
                    this.errors.push({
                        field: `itemized.${field}`,
                        message: 'Itemized deduction amounts cannot be negative',
                        code: 'INVALID_VALUE'
                    });
                }
            });
        }

        // Validate contribution limits
        if (input.ira_contribution !== undefined && input.ira_contribution > 0) {
            const maxIRA = input.age >= 50 ? 8000 : 7000; // 2025 limits
            if (input.ira_contribution > maxIRA) {
                this.warnings.push({
                    field: 'ira_contribution',
                    message: `IRA contribution exceeds 2025 limit of $${maxIRA.toLocaleString()}`,
                    code: 'EXCEEDS_LIMIT'
                });
            }
        }

        if (input.hsa_contribution !== undefined && input.hsa_contribution > 0) {
            const maxHSA = input.hsa_family_coverage ? 8550 : 4300; // 2025 limits
            const catchup = input.age >= 55 ? 1000 : 0;
            if (input.hsa_contribution > maxHSA + catchup) {
                this.warnings.push({
                    field: 'hsa_contribution',
                    message: `HSA contribution exceeds 2025 limit of $${(maxHSA + catchup).toLocaleString()}`,
                    code: 'EXCEEDS_LIMIT'
                });
            }
        }

        if (input.student_loan_interest !== undefined && input.student_loan_interest > 2500) {
            this.warnings.push({
                field: 'student_loan_interest',
                message: 'Student loan interest deduction is capped at $2,500',
                code: 'EXCEEDS_LIMIT'
            });
        }
    }

    /**
     * Validate credits and dependents
     */
    validateCreditsAndDependents(input) {
        // Validate children array
        if (input.children && Array.isArray(input.children)) {
            input.children.forEach((child, index) => {
                if (child.age === undefined || child.age === null) {
                    this.errors.push({
                        field: `children[${index}].age`,
                        message: 'Child age is required',
                        code: 'REQUIRED_FIELD'
                    });
                } else if (child.age < 0 || child.age > 100) {
                    this.errors.push({
                        field: `children[${index}].age`,
                        message: 'Child age must be between 0 and 100',
                        code: 'INVALID_RANGE'
                    });
                }

                // Validate relationship if provided
                if (child.relationship) {
                    const validRelationships = ['son', 'daughter', 'stepchild', 'foster child', 'sibling', 'half-sibling', 'step-sibling', 'grandchild', 'niece', 'nephew', 'other'];
                    if (!validRelationships.includes(child.relationship.toLowerCase())) {
                        this.warnings.push({
                            field: `children[${index}].relationship`,
                            message: `Unusual relationship type: ${child.relationship}`,
                            code: 'UNUSUAL_VALUE'
                        });
                    }
                }
            });

            // Validate dependent_count matches children array
            if (input.dependent_count !== undefined && input.dependent_count !== input.children.length) {
                this.warnings.push({
                    field: 'dependent_count',
                    message: `dependent_count (${input.dependent_count}) doesn't match children array length (${input.children.length}). Using children array.`,
                    code: 'MISMATCH'
                });
            }
        }

        // Validate education credits
        if (input.qualified_tuition !== undefined && input.qualified_tuition < 0) {
            this.errors.push({
                field: 'qualified_tuition',
                message: 'Qualified tuition expenses cannot be negative',
                code: 'INVALID_VALUE'
            });
        }

        if (input.education_expenses !== undefined && input.education_expenses < 0) {
            this.errors.push({
                field: 'education_expenses',
                message: 'Education expenses cannot be negative',
                code: 'INVALID_VALUE'
            });
        }

        // Cannot claim both AOTC and LLC for same expenses
        if (input.qualified_tuition > 0 && input.education_expenses > 0) {
            this.warnings.push({
                field: 'education_credits',
                message: 'Both AOTC (qualified_tuition) and LLC (education_expenses) provided. Calculator will prioritize AOTC.',
                code: 'CONFLICT'
            });
        }
    }

    /**
     * Validate payments and withholdings
     */
    validatePayments(input) {
        if (input.federal_withholding !== undefined && input.federal_withholding < 0) {
            this.errors.push({
                field: 'federal_withholding',
                message: 'Federal withholding cannot be negative',
                code: 'INVALID_VALUE'
            });
        }

        if (input.estimated_payments !== undefined && input.estimated_payments < 0) {
            this.errors.push({
                field: 'estimated_payments',
                message: 'Estimated tax payments cannot be negative',
                code: 'INVALID_VALUE'
            });
        }

        if (input.state_withholding !== undefined && input.state_withholding < 0) {
            this.errors.push({
                field: 'state_withholding',
                message: 'State withholding cannot be negative',
                code: 'INVALID_VALUE'
            });
        }
    }

    /**
     * Validate K-1 entries (Schedule K-1 from partnerships/S-corps)
     */
    validateK1Entries(k1Entries) {
        // Limit to 20 K-1 entries maximum
        if (k1Entries.length > 20) {
            this.errors.push({
                field: 'k1_entries',
                message: 'Maximum 20 K-1 entries allowed. Please consolidate or contact support for bulk processing.',
                code: 'EXCEEDS_LIMIT'
            });
            return; // Don't validate individual entries if over limit
        }

        if (k1Entries.length === 0) {
            return; // Nothing to validate
        }

        k1Entries.forEach((k1, index) => {
            // Validate entity type
            if (k1.entity_type) {
                const validTypes = ['partnership', 's_corp', 'estate', 'trust'];
                if (!validTypes.includes(k1.entity_type.toLowerCase())) {
                    this.warnings.push({
                        field: `k1_entries[${index}].entity_type`,
                        message: `Unusual entity type: ${k1.entity_type}`,
                        code: 'UNUSUAL_VALUE'
                    });
                }
            }

            // Validate is_general_partner flag (important for SE tax treatment)
            if (k1.is_general_partner !== undefined && typeof k1.is_general_partner !== 'boolean') {
                this.errors.push({
                    field: `k1_entries[${index}].is_general_partner`,
                    message: 'is_general_partner must be a boolean value (true/false)',
                    code: 'INVALID_TYPE'
                });
            }

            // Warn if Box 1 income but no partner type specified
            if (k1.box1_ordinary_income && k1.box1_ordinary_income !== 0 && k1.is_general_partner === undefined) {
                this.warnings.push({
                    field: `k1_entries[${index}].is_general_partner`,
                    message: 'Box 1 income present but partner type (general vs limited) not specified. SE tax treatment may be incorrect.',
                    code: 'MISSING_PARTNER_TYPE'
                });
            }

            // Validate QBI with W-2 wages and UBIA for proper limitation
            if (k1.qbi_amount && k1.qbi_amount !== 0) {
                if (k1.w2_wages === undefined || k1.w2_wages === null) {
                    this.warnings.push({
                        field: `k1_entries[${index}].w2_wages`,
                        message: 'QBI amount provided but W-2 wages not specified. QBI deduction may be limited.',
                        code: 'MISSING_QBI_DATA'
                    });
                }
                if (k1.ubia_property === undefined || k1.ubia_property === null) {
                    this.warnings.push({
                        field: `k1_entries[${index}].ubia_property`,
                        message: 'QBI amount provided but UBIA not specified. QBI deduction limitation may be incomplete.',
                        code: 'MISSING_QBI_DATA'
                    });
                }
            }

            // Validate EIN format if provided
            if (k1.ein && !/^\d{2}-\d{7}$/.test(k1.ein)) {
                this.warnings.push({
                    field: `k1_entries[${index}].ein`,
                    message: 'EIN should be in format XX-XXXXXXX',
                    code: 'INVALID_FORMAT'
                });
            }

            // Validate numeric fields
            const k1NumericFields = [
                'box1_ordinary_income', 'box2_rental_real_estate', 'box3_other_rental',
                'box4_guaranteed_payments', 'box5_interest', 'box6a_ordinary_dividends',
                'box6b_qualified_dividends', 'box7_royalties', 'box8_short_term_gains',
                'box9a_long_term_gains', 'box10_section_1231', 'box11_other_income',
                'box13_section179_deduction', 'box13_other_deductions',
                'box14_self_employment_earnings', 'qbi_amount'
            ];

            k1NumericFields.forEach(field => {
                if (k1[field] !== undefined && !Number.isFinite(Number(k1[field]))) {
                    this.errors.push({
                        field: `k1_entries[${index}].${field}`,
                        message: 'K-1 field must be a valid number',
                        code: 'INVALID_TYPE'
                    });
                }
            });

            // Validate passive activity flag
            if (k1.is_passive !== undefined && typeof k1.is_passive !== 'boolean') {
                this.warnings.push({
                    field: `k1_entries[${index}].is_passive`,
                    message: 'is_passive should be a boolean value',
                    code: 'INVALID_TYPE'
                });
            }
        });
    }

    /**
     * Validate flags
     */
    validateFlags(input) {
        const validFlags = [
            'include_self_employment_tax',
            'include_amt',
            'include_niit',
            'include_additional_medicare_tax'
        ];

        Object.keys(input.flags || {}).forEach(flag => {
            if (!validFlags.includes(flag)) {
                this.warnings.push({
                    field: `flags.${flag}`,
                    message: `Unknown flag: ${flag}`,
                    code: 'UNKNOWN_FLAG'
                });
            }
        });

        // Warn if self-employment income but SE tax not included
        if (input.self_employment_income > 0 && !input.flags.include_self_employment_tax) {
            this.warnings.push({
                field: 'flags.include_self_employment_tax',
                message: 'Self-employment income present but SE tax calculation not enabled',
                code: 'MISSING_FLAG'
            });
        }

        // Warn if high investment income but NIIT not included
        const investmentIncome = (input.interest_income || 0) + (input.dividends || 0) +
            Math.max(0, (input.short_term_gains || 0) + (input.long_term_gains || 0));
        if (investmentIncome > 50000 && !input.flags.include_niit) {
            this.warnings.push({
                field: 'flags.include_niit',
                message: 'Significant investment income detected. Consider enabling NIIT calculation.',
                code: 'SUGGESTED_FLAG'
            });
        }
    }

    /**
     * Cross-field validation logic
     */
    validateCrossFieldLogic(input) {
        // Capital loss carryover double-count prevention
        const hasGenericCarryover = input.capital_loss_carryover !== undefined &&
            input.capital_loss_carryover !== null &&
            input.capital_loss_carryover !== 0;
        const hasSpecificCarryovers = (input.cap_loss_carry_st !== undefined && input.cap_loss_carry_st !== null && input.cap_loss_carry_st !== 0) ||
            (input.cap_loss_carry_lt !== undefined && input.cap_loss_carry_lt !== null && input.cap_loss_carry_lt !== 0);

        if (hasGenericCarryover && hasSpecificCarryovers) {
            this.errors.push({
                field: 'capital_loss_carryover',
                message: 'Cannot provide both generic capital_loss_carryover AND specific cap_loss_carry_st/cap_loss_carry_lt. Use only one method.',
                code: 'DOUBLE_COUNT_RISK'
            });
        }

        // Head of Household specific validations
        if (input.filing_status === 'Head of Household') {
            if (!input.children || input.children.length === 0) {
                this.warnings.push({
                    field: 'filing_status',
                    message: 'Head of Household status typically requires a qualifying dependent',
                    code: 'UNUSUAL_COMBINATION'
                });
            }
        }

        // Married Filing Separately limitations
        if (input.filing_status === 'Married Filing Separately') {
            if (input.use_itemized && !input.spouse_itemizes) {
                this.warnings.push({
                    field: 'use_itemized',
                    message: 'If filing MFS and one spouse itemizes, the other must also itemize',
                    code: 'MFS_RULE'
                });
            }
        }

        // QBI income should come from business income
        if (input.qbi_income > 0) {
            if (input.self_employment_income === 0 && (!input.k1_entries || input.k1_entries.length === 0)) {
                this.warnings.push({
                    field: 'qbi_income',
                    message: 'QBI income provided without corresponding business income source',
                    code: 'UNUSUAL_COMBINATION'
                });
            }
        }

        // Validate total income is reasonable
        const totalIncome = (input.wages || 0) + (input.self_employment_income || 0) +
            (input.interest_income || 0) + (input.dividends || 0) +
            (input.short_term_gains || 0) + (input.long_term_gains || 0) +
            (input.rental_income_net || 0) + (input.other_income || 0);

        if (totalIncome < 0) {
            this.warnings.push({
                field: 'income',
                message: 'Total income is negative. This may result in $0 tax liability.',
                code: 'NEGATIVE_INCOME'
            });
        }

        // Validate withholding vs income ratio
        if (input.federal_withholding > 0 && totalIncome > 0) {
            const withholdingRatio = input.federal_withholding / totalIncome;
            if (withholdingRatio > 0.5) {
                this.warnings.push({
                    field: 'federal_withholding',
                    message: 'Federal withholding exceeds 50% of total income. Please verify.',
                    code: 'UNUSUAL_RATIO'
                });
            }
        }
    }

    /**
     * Get validation result
     */
    getResult(sanitizedInput = null) {
        return {
            isValid: this.errors.length === 0,
            errors: this.errors,
            warnings: this.warnings,
            sanitizedInput: sanitizedInput,
            summary: {
                totalErrors: this.errors.length,
                totalWarnings: this.warnings.length,
                criticalErrors: this.errors.filter(e => e.code === 'REQUIRED_FIELD').length,
                validationPassed: this.errors.length === 0
            }
        };
    }

    /**
     * Get a formatted error message string
     */
    getFormattedErrors() {
        if (this.errors.length === 0) return null;

        return this.errors.map(err =>
            `[${err.field}] ${err.message} (${err.code})`
        ).join('\n');
    }

    /**
     * Get a formatted warning message string
     */
    getFormattedWarnings() {
        if (this.warnings.length === 0) return null;

        return this.warnings.map(warn =>
            `[${warn.field}] ${warn.message} (${warn.code})`
        ).join('\n');
    }
}

// Export convenience function
export function validateTaxInput(input) {
    const validator = new TaxInputValidator();
    return validator.validate(input);
}

export default TaxInputValidator;
