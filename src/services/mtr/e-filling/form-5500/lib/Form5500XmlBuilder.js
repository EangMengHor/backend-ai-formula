/**
 * Form 5500 Deterministic XML Builder
 * 
 * The CORE engine that transforms AI key-value pairs into valid EFAST2 XML.
 * 
 * CRITICAL PRINCIPLES:
 * 1. AI NEVER generates XML - only flat key-value pairs
 * 2. This builder WALKS the schema blueprint deterministically
 * 3. Element ORDER is preserved exactly as defined in XSD
 * 4. CHOICE groups are handled correctly (only one option output)
 * 5. Type validation happens BEFORE XML generation
 * 
 * Architecture:
 *   Schema Blueprint (JSON) + AI Values (flat) → Deterministic Walker → Valid XML
 * 
 * @module Form5500XmlBuilder
 */

import { parseForm5500Schema } from './Form5500SchemaParser.js';
import path from 'path';

const EFAST_NAMESPACE = 'http://efast.gov/2024';
const EFAST_PREFIX = 'efast';

/**
 * Form 5500 XML Builder
 * Deterministic, schema-driven XML generation
 */
class Form5500XmlBuilder {
    constructor() {
        this.blueprint = null;
        this.types = null;
        this.errors = [];
        this.warnings = [];
    }

    /**
     * Initialize with schema directory
     * @param {string} schemaDir - Directory containing XSD files
     */
    async initialize(schemaDir) {
        console.log('[Form5500XmlBuilder] Initializing...');
        this.blueprint = await parseForm5500Schema(schemaDir);
        this.types = this.blueprint.types || {};
        console.log('[Form5500XmlBuilder] Initialized with', Object.keys(this.types).length, 'types');
        return this;
    }

    /**
     * Initialize with pre-parsed blueprint
     * @param {Object} blueprint - Pre-parsed schema blueprint
     */
    initializeWithBlueprint(blueprint) {
        this.blueprint = blueprint;
        this.types = blueprint.types || {};
        return this;
    }

    /**
     * Build Form 5500 Filing XML from AI-provided key-value pairs
     * 
     * @param {Object} values - Flat key-value pairs from AI
     *   Can use dot notation: { "SponsorDfe.Name": "ABC Corp" }
     *   Or nested objects: { SponsorDfe: { Name: "ABC Corp" } }
     * 
     * @param {Object} options - Build options
     *   - formYear: Form year (default: 2024)
     *   - validateOnly: Only validate, don't build XML
     * 
     * @returns {Object} Result with xml, errors, warnings
     */
    build(values, options = {}) {
        console.log('[Form5500XmlBuilder] Building XML...');
        this.errors = [];
        this.warnings = [];
        this.defaultsApplied = [];  // Track defaults for user review

        // Step 1: Normalize flat dot-notation to nested structure
        const data = this.normalizeData(values);

        // Step 2: Add computed/default values
        this.addDefaults(data, options);

        // Step 3: Walk the blueprint and build XML
        const filingNode = this.blueprint.Filing;
        const xmlContent = this.buildNode(filingNode, data, '');

        // Step 4: Assemble final document
        const xml = this.assembleDocument(xmlContent);

        console.log(`[Form5500XmlBuilder] Build complete. Errors: ${this.errors.length}, Warnings: ${this.warnings.length}, Defaults Applied: ${this.defaultsApplied.length}`);

        return {
            xml,
            errors: this.errors,
            warnings: this.warnings,
            defaultsApplied: this.defaultsApplied,  // NEW: Return defaults tracking
            isValid: this.errors.length === 0
        };
    }

    /**
     * Normalize flat key-value data to nested object structure
     * 
     * Input: { "SponsorDfe.Name": "ABC Corp", "SponsorDfe.EIN": "123456789" }
     * Output: { SponsorDfe: { Name: "ABC Corp", EIN: "123456789" } }
     */
    normalizeData(values) {
        const result = {};

        for (const [key, value] of Object.entries(values)) {
            if (key.includes('.')) {
                const parts = key.split('.');
                let current = result;
                for (let i = 0; i < parts.length - 1; i++) {
                    if (!current[parts[i]]) current[parts[i]] = {};
                    current = current[parts[i]];
                }
                current[parts[parts.length - 1]] = value;
            } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                result[key] = { ...(result[key] || {}), ...value };
            } else {
                result[key] = value;
            }
        }

        return result;
    }

    /**
     * Add default values and computed fields
     */
    addDefaults(data, options) {
        const formYear = options.formYear || data.formYear || '2024';
        const now = new Date();

        // Ensure FilingHeader exists
        if (!data.FilingHeader) data.FilingHeader = {};

        const fh = data.FilingHeader;

        // FilingHeader defaults
        fh.FilingId = fh.FilingId || data.filingId || this.generateFilingId(
            data.SponsorDfe?.EIN || data.employerEin || data.EIN
        );
        fh.Timestamp = fh.Timestamp || now.toISOString().slice(0, 19) + '-06:00';
        fh.EIN = fh.EIN || data.SponsorDfe?.EIN || data.employerEin || data.EIN;
        fh.PN = fh.PN || data.SponsDfePlanNum || data.planNumber;
        fh.PlanYearBeginDate = fh.PlanYearBeginDate || data.PlanYearBeginDate || data.planYearBeginDate;
        fh.PlanYearEndDate = fh.PlanYearEndDate || data.PlanYearEndDate || data.planYearEndDate;
        fh.FormYear = formYear;
        fh.FormVersion = `${formYear}v01.00`;
        fh.FilingSoftwareId = fh.FilingSoftwareId || data.filingSoftwareId || '000000000';

        // Ensure FilingData.Form5500 structure
        if (!data.FilingData) data.FilingData = {};
        if (!data.FilingData.Form5500) data.FilingData.Form5500 = {};

        const f5500 = data.FilingData.Form5500;

        // Copy root-level Form5500 fields into the nested structure
        this.mapField(data, f5500, 'PlanYearBeginDate', 'planYearBeginDate');
        this.mapField(data, f5500, 'PlanYearEndDate', 'planYearEndDate');
        this.mapField(data, f5500, 'TypePlanEntityCd', 'typePlanEntityCd');
        this.mapField(data, f5500, 'TypeDFEPlanEntityCd', 'typeDFEPlanEntityCd');

        // *** ENHANCED: Checkbox fields with explicit defaults (0 = unchecked) ***
        // FilingHeader checkboxes
        if (fh.AmendedInd === undefined || fh.AmendedInd === null || fh.AmendedInd === '') {
            fh.AmendedInd = data.amendedInd || '0';
        }
        if (fh.PriorYearInd === undefined || fh.PriorYearInd === null || fh.PriorYearInd === '') {
            fh.PriorYearInd = data.priorYearInd || '0';
        }

        // Form5500 checkbox fields with defaults
        this.mapField(data, f5500, 'InitialFilingInd', 'initialFilingInd');
        if (f5500.InitialFilingInd === undefined || f5500.InitialFilingInd === null || f5500.InitialFilingInd === '') {
            f5500.InitialFilingInd = '0';
        }

        this.mapField(data, f5500, 'AmendedInd', 'amendedInd');
        if (f5500.AmendedInd === undefined || f5500.AmendedInd === null || f5500.AmendedInd === '') {
            f5500.AmendedInd = '0';
        }

        this.mapField(data, f5500, 'FinalFilingInd', 'finalFilingInd');
        if (f5500.FinalFilingInd === undefined || f5500.FinalFilingInd === null || f5500.FinalFilingInd === '') {
            f5500.FinalFilingInd = '0';
        }

        this.mapField(data, f5500, 'ShortPlanYrInd', 'shortPlanYrInd');
        if (f5500.ShortPlanYrInd === undefined || f5500.ShortPlanYrInd === null || f5500.ShortPlanYrInd === '') {
            f5500.ShortPlanYrInd = '0';
        }

        this.mapField(data, f5500, 'CollectiveBargainInd', 'collectiveBargainInd');
        if (f5500.CollectiveBargainInd === undefined || f5500.CollectiveBargainInd === null || f5500.CollectiveBargainInd === '') {
            f5500.CollectiveBargainInd = '0';
        }

        this.mapField(data, f5500, 'Form5558ApplicationFiledInd', 'form5558ApplicationFiledInd');
        if (f5500.Form5558ApplicationFiledInd === undefined || f5500.Form5558ApplicationFiledInd === null || f5500.Form5558ApplicationFiledInd === '') {
            f5500.Form5558ApplicationFiledInd = '0';
        }

        this.mapField(data, f5500, 'ExtAutomaticInd', 'extAutomaticInd');
        if (f5500.ExtAutomaticInd === undefined || f5500.ExtAutomaticInd === null || f5500.ExtAutomaticInd === '') {
            f5500.ExtAutomaticInd = '0';
        }

        this.mapField(data, f5500, 'DFVCProgramInd', 'dfvcProgramInd');
        if (f5500.DFVCProgramInd === undefined || f5500.DFVCProgramInd === null || f5500.DFVCProgramInd === '') {
            f5500.DFVCProgramInd = '0';
        }

        this.mapField(data, f5500, 'ExtSpecialInd', 'extSpecialInd');
        if (f5500.ExtSpecialInd === undefined || f5500.ExtSpecialInd === null || f5500.ExtSpecialInd === '') {
            f5500.ExtSpecialInd = '0';
        }

        this.mapField(data, f5500, 'ExtSpecialText', 'extSpecialText');
        this.mapField(data, f5500, 'AdoptedPlanSECUREAct', 'adoptedPlanSECUREAct');
        if (f5500.AdoptedPlanSECUREAct === undefined || f5500.AdoptedPlanSECUREAct === null || f5500.AdoptedPlanSECUREAct === '') {
            f5500.AdoptedPlanSECUREAct = '0';
        }

        this.mapField(data, f5500, 'PlanName', 'planName');
        this.mapField(data, f5500, 'SponsDfePlanNum', 'planNumber');
        this.mapField(data, f5500, 'PlanEffDate', 'planEffDate');
        this.mapField(data, f5500, 'BusinessCode', 'businessCode');

        // SponsorDfe
        if (!f5500.SponsorDfe && data.SponsorDfe) {
            f5500.SponsorDfe = data.SponsorDfe;
        }
        if (!f5500.SponsorDfe) f5500.SponsorDfe = {};

        this.mapField(data, f5500.SponsorDfe, 'Name', 'sponsorName');
        this.mapField(data, f5500.SponsorDfe, 'DbaName', 'sponsorDbaName');
        this.mapField(data, f5500.SponsorDfe, 'CareOfName', 'sponsorCareOfName');
        this.mapField(data, f5500.SponsorDfe, 'EIN', 'employerEin');
        this.mapField(data, f5500.SponsorDfe, 'PhoneNum', 'sponsorPhoneNum');
        this.mapField(data, f5500.SponsorDfe, 'ForeignPhoneNum', 'sponsorForeignPhoneNum');

        // Map address fields
        this.mapAddressFields(data, f5500);

        // Administrator
        if (!f5500.Administrator && data.Administrator) {
            f5500.Administrator = data.Administrator;
        }
        if (!f5500.Administrator) f5500.Administrator = {};

        this.mapAdministratorFields(data, f5500);

        // Participant counts
        const countFields = [
            'TotPartcpBoyCnt', 'TotActPartcpBoyCnt', 'TotActivePartcpCnt',
            'RtdSepPartcpRcvgCnt', 'RtdSepPartcpFutCnt', 'SubtlActRtdSepCnt',
            'BenefRcvgBnftCnt', 'TotActRtdSepBenefCnt', 'PartcpAccountBalCntBoy',
            'PartcpAccountBalCnt', 'SepPartcpPartlVstdCnt', 'ContribEmployersCnt'
        ];
        for (const field of countFields) {
            const camel = field.charAt(0).toLowerCase() + field.slice(1);
            this.mapField(data, f5500, field, camel);
        }

        // Code tables with smart defaults
        // CRITICAL: Pension codes are REQUIRED for pension plans
        if (data.pensionBnftCodes || data.PensionCodeTable) {
            let pensionCodes = data.PensionCodeTable?.TypePensionBnftCode || data.pensionBnftCodes;

            // If empty array or no codes, apply smart defaults based on plan type
            if (!pensionCodes || (Array.isArray(pensionCodes) && pensionCodes.length === 0)) {
                // Check plan type indicators to determine appropriate defaults
                const planName = (data.planName || '').toLowerCase();

                if (planName.includes('401(k)') || planName.includes('401k')) {
                    // 401(k) plan defaults
                    pensionCodes = ['2E', '2F', '2T'];  // Profit-sharing, 401(k) feature, Target benefit
                    this.warnings.push({
                        type: 'default_applied',
                        field: 'PensionCodeTable',
                        message: 'Pension benefit codes not found. Applied defaults for 401(k) plan: 2E (Profit-sharing), 2F (401(k) feature), 2T (Target benefit).',
                        action: 'Verify these codes match your plan type.'
                    });
                } else if (planName.includes('profit sharing')) {
                    pensionCodes = ['2E'];  // Profit-sharing
                    this.warnings.push({
                        type: 'default_applied',
                        field: 'PensionCodeTable',
                        message: 'Pension benefit codes not found. Applied default for profit-sharing plan: 2E.',
                        action: 'Verify this code matches your plan type.'
                    });
                } else {
                    // Generic pension plan default
                    pensionCodes = ['2E', '2F', '2T'];
                    this.warnings.push({
                        type: 'default_applied',
                        field: 'PensionCodeTable',
                        message: 'Pension benefit codes not found. Applied generic defaults: 2E, 2F, 2T.',
                        action: 'Verify these codes match your plan type. Common codes: 1A (defined benefit), 2E (profit-sharing), 2F (401(k) feature).'
                    });
                }
            }

            f5500.PensionCodeTable = { TypePensionBnftCode: pensionCodes };
        }

        if (data.welfareBnftCodes || data.WelfareCodeTable) {
            f5500.WelfareCodeTable = data.WelfareCodeTable || { TypeWelfareBnftCode: data.welfareBnftCodes };
        }

        // *** ENHANCED: Funding and Benefit Arrangements with defaults ***
        if (!f5500.FundingArrangement) {
            f5500.FundingArrangement = data.FundingArrangement || {};
        }
        // Set defaults for FundingArrangement checkboxes
        if (f5500.FundingArrangement.InsuranceInd === undefined || f5500.FundingArrangement.InsuranceInd === null || f5500.FundingArrangement.InsuranceInd === '') {
            f5500.FundingArrangement.InsuranceInd = data.fundingInsuranceInd || '0';
        }
        if (f5500.FundingArrangement.CdSection412Ind === undefined || f5500.FundingArrangement.CdSection412Ind === null || f5500.FundingArrangement.CdSection412Ind === '') {
            f5500.FundingArrangement.CdSection412Ind = data.fundingSection412Ind || '0';
        }
        if (f5500.FundingArrangement.TrustInd === undefined || f5500.FundingArrangement.TrustInd === null || f5500.FundingArrangement.TrustInd === '') {
            f5500.FundingArrangement.TrustInd = data.fundingTrustInd || '1';  // Default to Trust (common for 401k)
        }
        if (f5500.FundingArrangement.GeneralAssetInd === undefined || f5500.FundingArrangement.GeneralAssetInd === null || f5500.FundingArrangement.GeneralAssetInd === '') {
            f5500.FundingArrangement.GeneralAssetInd = data.fundingGeneralAssetInd || '0';
        }

        if (!f5500.BenefitArrangement) {
            f5500.BenefitArrangement = data.BenefitArrangement || {};
        }
        // Set defaults for BenefitArrangement checkboxes
        if (f5500.BenefitArrangement.InsuranceInd === undefined || f5500.BenefitArrangement.InsuranceInd === null || f5500.BenefitArrangement.InsuranceInd === '') {
            f5500.BenefitArrangement.InsuranceInd = data.benefitInsuranceInd || '0';
        }
        if (f5500.BenefitArrangement.CdSection412Ind === undefined || f5500.BenefitArrangement.CdSection412Ind === null || f5500.BenefitArrangement.CdSection412Ind === '') {
            f5500.BenefitArrangement.CdSection412Ind = data.benefitSection412Ind || '0';
        }
        if (f5500.BenefitArrangement.TrustInd === undefined || f5500.BenefitArrangement.TrustInd === null || f5500.BenefitArrangement.TrustInd === '') {
            f5500.BenefitArrangement.TrustInd = data.benefitTrustInd || '1';  // Default to Trust (common for 401k)
        }
        if (f5500.BenefitArrangement.GeneralAssetInd === undefined || f5500.BenefitArrangement.GeneralAssetInd === null || f5500.BenefitArrangement.GeneralAssetInd === '') {
            f5500.BenefitArrangement.GeneralAssetInd = data.benefitGeneralAssetInd || '0';
        }

        // Schedule indicators
        const scheduleFields = [
            'SchRAttachedInd', 'SchMBAttachedInd', 'SchSBAttachedInd',
            'SchDCGAttachedInd', 'SchDCGAttachedCnt', 'SchMEPAttachedInd',
            'SchHAttachedInd', 'SchIAttachedInd', 'SchAAttachedInd',
            'NumSchAAttachedCnt', 'SchCAttachedInd', 'SchDAttachedInd', 'SchGAttachedInd'
        ];
        for (const field of scheduleFields) {
            const camel = field.charAt(0).toLowerCase() + field.slice(1);
            this.mapField(data, f5500, field, camel);
        }

        // M-1 fields with defaults (ENUMERATION: must be 1 or 2, not 0)
        // CRITICAL: Avoid contradiction - if NOT subject to M-1, don't set compliance indicator
        this.mapField(data, f5500, 'SubjM1FilingRqmtInd', 'subjM1FilingRqmtInd');
        if (f5500.SubjM1FilingRqmtInd === undefined || f5500.SubjM1FilingRqmtInd === null || f5500.SubjM1FilingRqmtInd === '') {
            f5500.SubjM1FilingRqmtInd = '2';  // Default: Not subject to M-1 filing (2 = No)
        }

        // Only set compliance indicator if SUBJECT to M-1 (value = '1')
        this.mapField(data, f5500, 'ComplianceM1FilingRqmtInd', 'complianceM1FilingRqmtInd');
        if (f5500.SubjM1FilingRqmtInd === '1') {
            // Subject to M-1 - set compliance default if not provided
            if (f5500.ComplianceM1FilingRqmtInd === undefined || f5500.ComplianceM1FilingRqmtInd === null || f5500.ComplianceM1FilingRqmtInd === '') {
                f5500.ComplianceM1FilingRqmtInd = '1';  // Default: In compliance (1 = Yes)
            }
            this.mapField(data, f5500, 'M1ReceiptConfirmationCode', 'm1ReceiptConfirmationCode');
        } else {
            // NOT subject to M-1 - clear compliance fields to avoid contradiction
            delete f5500.ComplianceM1FilingRqmtInd;
            delete f5500.M1ReceiptConfirmationCode;
        }

        // *** ENHANCED: Track all defaults applied for user review ***
        // Initialize defaults tracking array if needed
        if (!this.defaultsApplied) {
            this.defaultsApplied = [];
        }

        // Track checkbox defaults that were applied
        const checkboxDefaults = [
            { field: 'InitialFilingInd', value: f5500.InitialFilingInd, description: 'Initial Filing Indicator' },
            { field: 'AmendedInd', value: f5500.AmendedInd, description: 'Amended Filing Indicator' },
            { field: 'FinalFilingInd', value: f5500.FinalFilingInd, description: 'Final Filing Indicator' },
            { field: 'ShortPlanYrInd', value: f5500.ShortPlanYrInd, description: 'Short Plan Year Indicator' },
            { field: 'CollectiveBargainInd', value: f5500.CollectiveBargainInd, description: 'Collective Bargaining Indicator' },
            { field: 'Form5558ApplicationFiledInd', value: f5500.Form5558ApplicationFiledInd, description: 'Form 5558 Application Filed' },
            { field: 'ExtAutomaticInd', value: f5500.ExtAutomaticInd, description: 'Automatic Extension Indicator' },
            { field: 'DFVCProgramInd', value: f5500.DFVCProgramInd, description: 'DFVC Program Indicator' },
            { field: 'ExtSpecialInd', value: f5500.ExtSpecialInd, description: 'Special Extension Indicator' },
            { field: 'AdoptedPlanSECUREAct', value: f5500.AdoptedPlanSECUREAct, description: 'Adopted Plan SECURE Act' },
            { field: 'SubjM1FilingRqmtInd', value: f5500.SubjM1FilingRqmtInd, description: 'Subject to M-1 Filing Requirement' },
            { field: 'ComplianceM1FilingRqmtInd', value: f5500.ComplianceM1FilingRqmtInd, description: 'Compliance with M-1 Filing' }
        ];

        for (const item of checkboxDefaults) {
            if (item.value === '0' && !data[item.field.charAt(0).toLowerCase() + item.field.slice(1)]) {
                this.defaultsApplied.push({
                    field: item.field,
                    defaultValue: '0',
                    meaning: 'Unchecked/No',
                    description: item.description,
                    reason: 'Field not found in documents'
                });
            }
        }
    }

    /**
     * Map a field from source to target
     */
    mapField(source, target, targetKey, ...sourceKeys) {
        if (target[targetKey] !== undefined && target[targetKey] !== null && target[targetKey] !== '') {
            return; // Already set
        }
        for (const key of sourceKeys) {
            if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
                target[targetKey] = source[key];
                return;
            }
        }
        // Also check Pascal case version
        if (source[targetKey] !== undefined && source[targetKey] !== null && source[targetKey] !== '') {
            target[targetKey] = source[targetKey];
        }
    }

    /**
     * Auto-fix address field that exceeds 35 character limit
     * Splits into Line1 and Line2 intelligently
     */
    splitLongAddress(addressLine1, existingLine2) {
        if (!addressLine1 || addressLine1.length <= 35) {
            return { line1: addressLine1, line2: existingLine2 };
        }

        // Address exceeds 35 chars - need to split
        let line1 = addressLine1;
        let line2 = existingLine2 || '';

        // Find good split point (comma, "Suite", "Apt", etc.)
        const splitPoints = [
            { pattern: /, (Suite|Ste|Apt|Apartment|Unit|#|Building|Bldg)/i, keepDelimiter: true },
            { pattern: / (Suite|Ste|Apt|Apartment|Unit|#|Building|Bldg)/i, keepDelimiter: true },
            { pattern: /,/, keepDelimiter: false }
        ];

        let splitFound = false;
        for (const { pattern, keepDelimiter } of splitPoints) {
            const match = addressLine1.match(pattern);
            if (match && match.index < 35) {
                const splitIndex = keepDelimiter ? match.index : match.index + 1;
                line1 = addressLine1.substring(0, splitIndex).trim();
                const remainder = addressLine1.substring(splitIndex).replace(/^,\s*/, '').trim();

                if (line1.length <= 35) {
                    line2 = remainder;
                    if (existingLine2) {
                        line2 += ', ' + existingLine2;
                    }
                    splitFound = true;
                    break;
                }
            }
        }

        // If no good split point found, split at word boundary before char 35
        if (!splitFound && addressLine1.length > 35) {
            const truncated = addressLine1.substring(0, 35);
            const lastSpace = truncated.lastIndexOf(' ');

            if (lastSpace > 20) {
                line1 = addressLine1.substring(0, lastSpace).trim();
                line2 = addressLine1.substring(lastSpace + 1).trim();
                if (existingLine2) {
                    line2 += ', ' + existingLine2;
                }
            } else {
                // Force split at 35 if no space found
                line1 = addressLine1.substring(0, 35).trim();
                line2 = addressLine1.substring(35).trim();
                if (existingLine2) {
                    line2 += ', ' + existingLine2;
                }
            }
        }

        // Validate line2 doesn't exceed 35 chars
        if (line2 && line2.length > 35) {
            line2 = line2.substring(0, 35);
            this.warnings.push({
                type: 'length_truncation',
                field: 'AddressLine2',
                message: `Address Line 2 truncated to 35 characters. Original exceeded limit.`,
                action: 'Review address formatting.'
            });
        }

        // Log the split
        if (addressLine1 !== line1) {
            this.warnings.push({
                type: 'address_split',
                field: 'AddressLine1',
                message: `Address Line 1 exceeded 35 characters (${addressLine1.length} chars). Auto-split into two lines.`,
                original: addressLine1,
                line1: line1,
                line2: line2,
                action: 'Verify split is acceptable.'
            });
        }

        return { line1, line2 };
    }

    /**
     * Map address fields for SponsorDfe with auto-fix for length
     */
    mapAddressFields(data, f5500) {
        const sponsor = f5500.SponsorDfe;

        // Check if using foreign address
        const isForeignMailing = data.sponsorMailingAddressType === 'foreign' || data.sponsorForeignCountry;
        const mailingKey = isForeignMailing ? 'ForeignMailingAddress' : 'USMailingAddress';

        if (!sponsor[mailingKey] && (data.sponsorAddressLine1 || data.sponsorCity)) {
            sponsor[mailingKey] = {};
            const addr = sponsor[mailingKey];

            // Auto-fix address length issues
            const { line1, line2 } = this.splitLongAddress(data.sponsorAddressLine1, data.sponsorAddressLine2);
            addr.AddressLine1 = line1;
            if (line2) addr.AddressLine2 = line2;

            addr.City = data.sponsorCity;

            if (isForeignMailing) {
                addr.Country = data.sponsorForeignCountry || data.sponsorCountry;
                addr.ProvinceOrState = data.sponsorProvinceOrState;
                addr.PostalCode = data.sponsorPostalCode;
            } else {
                addr.State = data.sponsorState;
                addr.ZipCode = data.sponsorZipCode;
            }
        }

        // Location address (optional) with auto-fix
        const isForeignLocation = data.locationAddressType === 'foreign' || data.locationForeignCountry;
        const locationKey = isForeignLocation ? 'ForeignLocationAddress' : 'USLocationAddress';

        if (!sponsor[locationKey] && data.locationAddressLine1) {
            sponsor[locationKey] = {};
            const addr = sponsor[locationKey];

            // Auto-fix address length issues
            const { line1, line2 } = this.splitLongAddress(data.locationAddressLine1, data.locationAddressLine2);
            addr.AddressLine1 = line1;
            if (line2) addr.AddressLine2 = line2;

            addr.City = data.locationCity;

            if (isForeignLocation) {
                addr.Country = data.locationForeignCountry || data.locationCountry;
                addr.ProvinceOrState = data.locationProvinceOrState;
                addr.PostalCode = data.locationPostalCode;
            } else {
                addr.State = data.locationState;
                addr.ZipCode = data.locationZipCode;
            }
        }
    }

    /**
     * Map administrator fields - CHOICE: NameSameAsSponsorInd OR full admin details
     * CRITICAL: Only one branch should have data, not both
     */
    mapAdministratorFields(data, f5500) {
        const admin = f5500.Administrator;

        // Check if same as sponsor - this is a CHOICE, so only one should be set
        if (data.adminNameSameAsSponsorInd === '1' || data.adminNameSameAsSponsorInd === true ||
            data.adminSameAsSponsor === '1' || data.adminSameAsSponsor === true) {
            // CHOICE OPTION 1: Same as sponsor - ONLY set this indicator
            admin.NameSameAsSponsorInd = '1';
            // Clear any other admin fields to prevent invalid XML
            delete admin.Name;
            delete admin.CareOfName;
            delete admin.USAddress;
            delete admin.ForeignAddress;
            delete admin.EIN;
            delete admin.PhoneNum;
            delete admin.ForeignPhoneNum;
            return;
        }

        // CHOICE OPTION 2: Full admin details
        // Map admin name
        this.mapField(data, admin, 'Name', 'adminName');
        this.mapField(data, admin, 'CareOfName', 'adminCareOfName');
        this.mapField(data, admin, 'EIN', 'adminEin');
        this.mapField(data, admin, 'PhoneNum', 'adminPhoneNum');
        this.mapField(data, admin, 'ForeignPhoneNum', 'adminForeignPhoneNum');

        // Admin address - check for foreign first with auto-fix
        const isForeignAdmin = data.adminAddressType === 'foreign' || data.adminForeignCountry;
        const adminAddrKey = isForeignAdmin ? 'ForeignAddress' : 'USAddress';

        if (!admin[adminAddrKey] && (data.adminAddressLine1 || data.adminCity)) {
            admin[adminAddrKey] = {};
            const addr = admin[adminAddrKey];

            // Auto-fix address length issues
            const { line1, line2 } = this.splitLongAddress(data.adminAddressLine1, data.adminAddressLine2);
            addr.AddressLine1 = line1;
            if (line2) addr.AddressLine2 = line2;

            addr.City = data.adminCity;

            if (isForeignAdmin) {
                addr.Country = data.adminForeignCountry || data.adminCountry;
                addr.ProvinceOrState = data.adminProvinceOrState;
                addr.PostalCode = data.adminPostalCode;
            } else {
                addr.State = data.adminState;
                addr.ZipCode = data.adminZipCode;
            }
        }

        // *** ENHANCED: If admin has name but no address, default to sponsor address ***
        // This is common when admin committee is at the same company location
        if (admin.Name && !admin[adminAddrKey] && f5500.SponsorDfe) {
            const sponsor = f5500.SponsorDfe;

            // Copy sponsor's mailing address to admin
            if (sponsor.USMailingAddress) {
                admin.USAddress = { ...sponsor.USMailingAddress };
                this.warnings.push({
                    type: 'default_applied',
                    field: 'Administrator.USAddress',
                    message: 'Administrator address not found. Defaulted to sponsor address (common for benefit committees at same location).',
                    action: 'Verify administrator is located at this address.'
                });
            } else if (sponsor.ForeignMailingAddress) {
                admin.ForeignAddress = { ...sponsor.ForeignMailingAddress };
                this.warnings.push({
                    type: 'default_applied',
                    field: 'Administrator.ForeignAddress',
                    message: 'Administrator address not found. Defaulted to sponsor address (common for benefit committees at same location).',
                    action: 'Verify administrator is located at this address.'
                });
            }
        }

        // *** CRITICAL FIX: Handle empty Administrator case ***
        // If admin is not marked as "same as sponsor" but no admin details provided,
        // default to "same as sponsor" to satisfy XSD CHOICE requirement
        if (!admin.Name || (typeof admin.Name === 'string' && admin.Name.trim() === '')) {
            admin.NameSameAsSponsorInd = '1';
            // Clear any partial admin fields
            delete admin.Name;
            delete admin.CareOfName;
            delete admin.USAddress;
            delete admin.ForeignAddress;
            delete admin.EIN;
            delete admin.PhoneNum;
            delete admin.ForeignPhoneNum;

            // Add warning to track this defaulting
            this.warnings.push({
                type: 'default_applied',
                field: 'Administrator',
                message: 'Administrator details not found in documents. Defaulted to "Same as Sponsor".',
                action: 'If plan has a separate administrator, please provide administrator details.'
            });
        }
    }

    // ========================================
    // CORE XML BUILDING - DETERMINISTIC WALKER
    // ========================================

    /**
     * Build XML for a node by walking the blueprint
     * This is THE CORE ALGORITHM that ensures valid XML
     * 
     * @param {Object} node - Blueprint node
     * @param {Object} data - Data for this node
     * @param {string} path - Current path for error reporting
     * @param {number} indent - Indentation level
     */
    buildNode(node, data, path, indent = 0) {
        if (!node) return '';

        // Handle choice groups
        if (node._choice) {
            return this.buildChoice(node, data, path, indent);
        }

        // Handle sequence groups
        if (node._sequence) {
            return this.buildSequence(node._children, data, path, indent);
        }

        // Skip nodes without names (shouldn't happen but be safe)
        const name = node._name;
        if (!name) {
            // If this node has children, process them
            if (node._children) {
                return this.buildSequence(node._children, data, path, indent);
            }
            return '';
        }

        const fullPath = path ? `${path}.${name}` : name;
        const nodeData = this.getNodeData(data, name);

        // Check if required but missing
        if (node._required && !this.hasValue(nodeData)) {
            this.errors.push({
                type: 'required',
                field: fullPath,
                message: `Required element missing: ${fullPath}`
            });
        }

        // Skip optional elements without data
        if (!node._required && !this.hasValue(nodeData)) {
            return '';
        }

        // Complex element with children
        if (node._type === 'complex' && node._children) {
            return this.buildComplexElement(node, nodeData, fullPath, indent);
        }

        // Simple element with value
        return this.buildSimpleElement(node, nodeData, fullPath, indent);
    }

    /**
     * Build a complex element with children
     */
    buildComplexElement(node, data, path, indent) {
        const name = node._name;
        if (!name) return ''; // Safety check

        const ind = '  '.repeat(indent);

        // CRITICAL: Use specialized builders for elements with strict XSD ordering
        if (name === 'SponsorDfe') {
            return this.buildSponsorDfeElement(data, indent);
        }
        if (name === 'Administrator') {
            return this.buildAdministratorElement(data, indent);
        }

        let childrenXml = '';
        for (const child of node._children) {
            childrenXml += this.buildNode(child, data, path, indent + 1);
        }

        // Only output if there's content or it's required
        if (childrenXml.trim() || node._required) {
            // Add namespace declaration to root Filing element
            if (name === 'Filing' && indent === 0) {
                return `<${EFAST_PREFIX}:${name} xmlns:${EFAST_PREFIX}="${EFAST_NAMESPACE}">\n${childrenXml}${ind}</${EFAST_PREFIX}:${name}>\n`;
            }
            return `${ind}<${EFAST_PREFIX}:${name}>\n${childrenXml}${ind}</${EFAST_PREFIX}:${name}>\n`;
        }

        return '';
    }

    /**
     * Build SponsorDfe element following EXACT XSD order:
     * Name, DbaName?, CareOfName?, (USMailingAddress|ForeignMailingAddress)?, 
     * (USLocationAddress|ForeignLocationAddress)?, (PhoneNum|ForeignPhoneNum)?, EIN
     */
    buildSponsorDfeElement(data, indent) {
        const ind = '  '.repeat(indent);
        const childInd = '  '.repeat(indent + 1);
        const addrInd = '  '.repeat(indent + 2);

        let xml = `${ind}<${EFAST_PREFIX}:SponsorDfe>\n`;

        // 1. Name (required)
        if (data.Name) {
            xml += `${childInd}<${EFAST_PREFIX}:Name>${this.escapeXml(data.Name)}</${EFAST_PREFIX}:Name>\n`;
        }

        // 2. DbaName (optional)
        if (data.DbaName) {
            xml += `${childInd}<${EFAST_PREFIX}:DbaName>${this.escapeXml(data.DbaName)}</${EFAST_PREFIX}:DbaName>\n`;
        }

        // 3. CareOfName (optional)
        if (data.CareOfName) {
            xml += `${childInd}<${EFAST_PREFIX}:CareOfName>${this.escapeXml(data.CareOfName)}</${EFAST_PREFIX}:CareOfName>\n`;
        }

        // 4. Mailing Address (choice: US or Foreign)
        if (data.USMailingAddress) {
            xml += this.buildUSAddressElement('USMailingAddress', data.USMailingAddress, indent + 1);
        } else if (data.ForeignMailingAddress) {
            xml += this.buildForeignAddressElement('ForeignMailingAddress', data.ForeignMailingAddress, indent + 1);
        }

        // 5. Location Address (choice: US or Foreign, optional)
        if (data.USLocationAddress) {
            xml += this.buildUSAddressElement('USLocationAddress', data.USLocationAddress, indent + 1);
        } else if (data.ForeignLocationAddress) {
            xml += this.buildForeignAddressElement('ForeignLocationAddress', data.ForeignLocationAddress, indent + 1);
        }

        // 6. Phone (choice: US or Foreign, optional)
        if (data.PhoneNum) {
            xml += `${childInd}<${EFAST_PREFIX}:PhoneNum>${this.escapeXml(data.PhoneNum)}</${EFAST_PREFIX}:PhoneNum>\n`;
        } else if (data.ForeignPhoneNum) {
            xml += `${childInd}<${EFAST_PREFIX}:ForeignPhoneNum>${this.escapeXml(data.ForeignPhoneNum)}</${EFAST_PREFIX}:ForeignPhoneNum>\n`;
        }

        // 7. EIN (required - MUST BE LAST per XSD)
        if (data.EIN) {
            xml += `${childInd}<${EFAST_PREFIX}:EIN>${this.escapeXml(data.EIN)}</${EFAST_PREFIX}:EIN>\n`;
        }

        xml += `${ind}</${EFAST_PREFIX}:SponsorDfe>\n`;
        return xml;
    }

    /**
     * Build Administrator element following EXACT XSD order:
     * CHOICE: NameSameAsSponsorInd | (Name, CareOfName?, (USAddress|ForeignAddress)?, EIN?, (PhoneNum|ForeignPhoneNum)?)
     */
    buildAdministratorElement(data, indent) {
        const ind = '  '.repeat(indent);
        const childInd = '  '.repeat(indent + 1);

        let xml = `${ind}<${EFAST_PREFIX}:Administrator>\n`;

        // CHOICE: Either NameSameAsSponsorInd OR full admin details
        if (data.NameSameAsSponsorInd === '1' || data.NameSameAsSponsorInd === 1 || data.NameSameAsSponsorInd === true) {
            // Option 1: Same as sponsor
            xml += `${childInd}<${EFAST_PREFIX}:NameSameAsSponsorInd>1</${EFAST_PREFIX}:NameSameAsSponsorInd>\n`;
        } else {
            // Option 2: Full admin details in XSD order
            // 1. Name (required in this branch)
            if (data.Name) {
                xml += `${childInd}<${EFAST_PREFIX}:Name>${this.escapeXml(data.Name)}</${EFAST_PREFIX}:Name>\n`;
            }

            // 2. CareOfName (optional)
            if (data.CareOfName) {
                xml += `${childInd}<${EFAST_PREFIX}:CareOfName>${this.escapeXml(data.CareOfName)}</${EFAST_PREFIX}:CareOfName>\n`;
            }

            // 3. Address (choice: US or Foreign)
            if (data.USAddress) {
                xml += this.buildUSAddressElement('USAddress', data.USAddress, indent + 1);
            } else if (data.ForeignAddress) {
                xml += this.buildForeignAddressElement('ForeignAddress', data.ForeignAddress, indent + 1);
            }

            // 4. EIN (optional)
            if (data.EIN) {
                xml += `${childInd}<${EFAST_PREFIX}:EIN>${this.escapeXml(data.EIN)}</${EFAST_PREFIX}:EIN>\n`;
            }

            // 5. Phone (choice: US or Foreign)
            if (data.PhoneNum) {
                xml += `${childInd}<${EFAST_PREFIX}:PhoneNum>${this.escapeXml(data.PhoneNum)}</${EFAST_PREFIX}:PhoneNum>\n`;
            } else if (data.ForeignPhoneNum) {
                xml += `${childInd}<${EFAST_PREFIX}:ForeignPhoneNum>${this.escapeXml(data.ForeignPhoneNum)}</${EFAST_PREFIX}:ForeignPhoneNum>\n`;
            }
        }

        xml += `${ind}</${EFAST_PREFIX}:Administrator>\n`;
        return xml;
    }

    /**
     * Build US Address element following XSD order
     */
    buildUSAddressElement(tagName, data, indent) {
        if (!data || !data.AddressLine1) return '';

        const ind = '  '.repeat(indent);
        const childInd = '  '.repeat(indent + 1);

        let xml = `${ind}<${EFAST_PREFIX}:${tagName}>\n`;

        if (data.AddressLine1) xml += `${childInd}<${EFAST_PREFIX}:AddressLine1>${this.escapeXml(data.AddressLine1)}</${EFAST_PREFIX}:AddressLine1>\n`;
        if (data.AddressLine2) xml += `${childInd}<${EFAST_PREFIX}:AddressLine2>${this.escapeXml(data.AddressLine2)}</${EFAST_PREFIX}:AddressLine2>\n`;
        if (data.City) xml += `${childInd}<${EFAST_PREFIX}:City>${this.escapeXml(data.City)}</${EFAST_PREFIX}:City>\n`;
        if (data.State) xml += `${childInd}<${EFAST_PREFIX}:State>${this.escapeXml(data.State)}</${EFAST_PREFIX}:State>\n`;
        if (data.ZipCode) xml += `${childInd}<${EFAST_PREFIX}:ZipCode>${this.escapeXml(data.ZipCode)}</${EFAST_PREFIX}:ZipCode>\n`;
        if (data.ZipCodeExt) xml += `${childInd}<${EFAST_PREFIX}:ZipCodeExt>${this.escapeXml(data.ZipCodeExt)}</${EFAST_PREFIX}:ZipCodeExt>\n`;

        xml += `${ind}</${EFAST_PREFIX}:${tagName}>\n`;
        return xml;
    }

    /**
     * Build Foreign Address element following XSD order
     */
    buildForeignAddressElement(tagName, data, indent) {
        if (!data || !data.AddressLine1) return '';

        const ind = '  '.repeat(indent);
        const childInd = '  '.repeat(indent + 1);

        let xml = `${ind}<${EFAST_PREFIX}:${tagName}>\n`;

        if (data.AddressLine1) xml += `${childInd}<${EFAST_PREFIX}:AddressLine1>${this.escapeXml(data.AddressLine1)}</${EFAST_PREFIX}:AddressLine1>\n`;
        if (data.AddressLine2) xml += `${childInd}<${EFAST_PREFIX}:AddressLine2>${this.escapeXml(data.AddressLine2)}</${EFAST_PREFIX}:AddressLine2>\n`;
        if (data.City) xml += `${childInd}<${EFAST_PREFIX}:City>${this.escapeXml(data.City)}</${EFAST_PREFIX}:City>\n`;
        if (data.ProvinceOrState) xml += `${childInd}<${EFAST_PREFIX}:ProvinceOrState>${this.escapeXml(data.ProvinceOrState)}</${EFAST_PREFIX}:ProvinceOrState>\n`;
        if (data.Country) xml += `${childInd}<${EFAST_PREFIX}:Country>${this.escapeXml(data.Country)}</${EFAST_PREFIX}:Country>\n`;
        if (data.PostalCode) xml += `${childInd}<${EFAST_PREFIX}:PostalCode>${this.escapeXml(data.PostalCode)}</${EFAST_PREFIX}:PostalCode>\n`;

        xml += `${ind}</${EFAST_PREFIX}:${tagName}>\n`;
        return xml;
    }

    /**
     * Build a simple element with a value
     */
    buildSimpleElement(node, data, path, indent) {
        const name = node._name;
        if (!name) return ''; // Safety check

        const ind = '  '.repeat(indent);

        // Handle repeating elements (arrays)
        if (node._maxOccurs > 1 || node._maxOccurs === Infinity) {
            return this.buildRepeatingElement(node, data, path, indent);
        }

        // Get the value
        let value = data;
        if (typeof data === 'object' && data !== null) {
            // Try to extract the actual value from object
            if (data[name] !== undefined) {
                value = data[name];
            } else if (data.value !== undefined) {
                value = data.value;
            } else if (data._value !== undefined) {
                value = data._value;
            } else {
                // This is likely an empty object or a complex type passed incorrectly
                // Don't output anything for empty objects
                if (Object.keys(data).length === 0) return '';
                // For non-empty objects without a clear value, skip
                return '';
            }
        }

        // Skip if value is still an object (complex type)
        if (typeof value === 'object' && value !== null) {
            return '';
        }

        if (value === null || value === undefined || value === '') {
            return '';
        }

        // Format and validate value
        const formatted = this.formatValue(value, node._type, path);
        if (formatted === null || formatted === '') return '';

        this.validateValue(formatted, node._type, path);

        return `${ind}<${EFAST_PREFIX}:${name}>${this.escapeXml(formatted)}</${EFAST_PREFIX}:${name}>\n`;
    }

    /**
     * Build repeating elements (e.g., TypePensionBnftCode can occur up to 20 times)
     */
    buildRepeatingElement(node, data, path, indent) {
        const name = node._name;
        const ind = '  '.repeat(indent);

        let values = data;
        if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
            values = data[name] || data.values || [];
        }

        // Convert comma-separated string to array
        if (typeof values === 'string') {
            values = values.split(',').map(v => v.trim()).filter(v => v);
        }

        if (!Array.isArray(values) || values.length === 0) return '';

        // Respect maxOccurs
        const max = node._maxOccurs === Infinity ? values.length : Math.min(values.length, node._maxOccurs);

        let xml = '';
        for (let i = 0; i < max; i++) {
            const formatted = this.formatValue(values[i], node._type, `${path}[${i}]`);
            if (formatted) {
                this.validateValue(formatted, node._type, `${path}[${i}]`);
                xml += `${ind}<${EFAST_PREFIX}:${name}>${this.escapeXml(formatted)}</${EFAST_PREFIX}:${name}>\n`;
            }
        }

        return xml;
    }

    /**
     * Build a choice group - select ONE option based on data
     */
    buildChoice(node, data, path, indent) {
        const options = node._options || [];

        // Find which option has data
        for (const option of options) {
            if (option._sequence) {
                // Check if any child in sequence has data
                const hasData = option._children?.some(child =>
                    this.hasDataForElement(data, child._name)
                );
                if (hasData) {
                    return this.buildSequence(option._children, data, path, indent);
                }
            } else if (option._name) {
                if (this.hasDataForElement(data, option._name)) {
                    return this.buildNode(option, data, path, indent);
                }
            }
        }

        // No option selected
        if (node._required) {
            this.errors.push({
                type: 'choice',
                field: path,
                message: `Required choice not satisfied at ${path}. Must provide one of: ${options.map(o => o._name || 'sequence').join(' | ')
                    }`
            });
        }

        return '';
    }

    /**
     * Build a sequence of elements
     */
    buildSequence(children, data, path, indent) {
        let xml = '';
        for (const child of children || []) {
            xml += this.buildNode(child, data, path, indent);
        }
        return xml;
    }

    // ========================================
    // UTILITY METHODS
    // ========================================

    /**
     * Get data for a specific node
     */
    getNodeData(data, name) {
        if (!data || typeof data !== 'object') return data;
        if (!name) return data; // Safety check for undefined name

        // Try exact match
        if (data[name] !== undefined) return data[name];

        // Try camelCase
        const camel = name.charAt(0).toLowerCase() + name.slice(1);
        if (data[camel] !== undefined) return data[camel];

        return data;
    }

    /**
     * Check if data has a meaningful value
     */
    hasValue(data) {
        if (data === null || data === undefined || data === '') return false;
        if (typeof data === 'object') {
            if (Array.isArray(data)) return data.length > 0;
            return Object.keys(data).length > 0;
        }
        return true;
    }

    /**
     * Check if data exists for a specific element name
     */
    hasDataForElement(data, name) {
        if (!data || typeof data !== 'object') return false;

        if (data[name] !== undefined && data[name] !== null && data[name] !== '') {
            if (typeof data[name] === 'object' && !Array.isArray(data[name])) {
                return Object.keys(data[name]).length > 0;
            }
            return true;
        }

        const camel = name.charAt(0).toLowerCase() + name.slice(1);
        if (data[camel] !== undefined && data[camel] !== null && data[camel] !== '') {
            return true;
        }

        return false;
    }

    /**
     * Format value according to type constraints
     */
    formatValue(value, typeName, path) {
        if (value === null || value === undefined || value === '') return null;

        const str = String(value).trim();
        const type = this.types[typeName];

        // Checkbox types
        if (typeName === 'CheckboxType' || typeName === 'YesNoType') {
            if (['1', 'true', 'yes', 'Yes', 'Y', true, 1].includes(value)) return '1';
            if (['0', 'false', 'no', 'No', 'N', false, 0].includes(value)) return '0';
            return str;
        }

        // Date type (YYYY-MM-DD)
        if (typeName === 'DateType') {
            if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
            try {
                const d = new Date(str);
                if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
            } catch { }
            return str;
        }

        // Timestamp type
        if (typeName === 'TimestampType') {
            if (/T.+(Z|[+-]\d{2}:\d{2})$/.test(str)) return str;
            try {
                const d = new Date(str);
                if (!isNaN(d.getTime())) return d.toISOString().slice(0, 19) + '-06:00';
            } catch { }
            return str;
        }

        // EIN - strip non-digits and format
        if (typeName === 'EINType') {
            return str.replace(/\D/g, '').slice(0, 9);
        }

        // Plan Number - ensure 3 digits with leading zeros
        if (typeName === 'PNType') {
            const num = parseInt(str, 10);
            if (!isNaN(num)) return String(num).padStart(3, '0');
            return str;
        }

        return str;
    }

    /**
     * Validate value against type constraints
     */
    validateValue(value, typeName, path) {
        const type = this.types[typeName];
        if (!type) return;

        // Check pattern - CRITICAL: patterns must match
        if (type.pattern) {
            try {
                const regex = new RegExp(type.pattern);
                if (!regex.test(value)) {
                    this.errors.push({
                        type: 'pattern',
                        field: path,
                        message: `Value "${value}" at ${path} does not match required pattern. ${type.errorText || ''}`
                    });
                }
            } catch { }
        }

        // Check enumeration - CRITICAL: must be valid enum value
        if (type.enumeration?.length > 0) {
            if (!type.enumeration.includes(value)) {
                this.errors.push({
                    type: 'enumeration',
                    field: path,
                    message: `Invalid value "${value}" at ${path}. Must be one of: ${type.enumeration.join(', ')}`
                });
            }
        }

        // Check maxLength - CRITICAL: DOL will reject if exceeded
        if (type.maxLength && value.length > type.maxLength) {
            this.errors.push({
                type: 'length',
                field: path,
                message: `Value at ${path} exceeds maximum allowed length of ${type.maxLength} characters (current: ${value.length})`
            });
        }

        // Check minLength - WARNING: may indicate incomplete data
        if (type.minLength && value.length < type.minLength) {
            this.warnings.push({
                type: 'length',
                field: path,
                message: `Value at ${path} is shorter than minimum length of ${type.minLength} characters (current: ${value.length})`
            });
        }
    }

    /**
     * Escape XML special characters
     */
    escapeXml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    /**
     * Generate a unique Filing ID
     */
    generateFilingId(ein) {
        const cleanEin = (ein || '000000000').replace(/\D/g, '').padStart(9, '0').slice(0, 9);
        const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(2, 14);
        return cleanEin + timestamp;
    }

    /**
     * Assemble final XML document
     * Note: The content already includes the Filing element, so we just add XML declaration
     */
    assembleDocument(content) {
        // Check if content already starts with Filing element
        if (content.trim().startsWith(`<${EFAST_PREFIX}:Filing`)) {
            return `<?xml version="1.0" encoding="UTF-8"?>\n${content}`;
        }
        // Otherwise wrap it
        return `<?xml version="1.0" encoding="UTF-8"?>
<${EFAST_PREFIX}:Filing xmlns:${EFAST_PREFIX}="${EFAST_NAMESPACE}">
${content}</${EFAST_PREFIX}:Filing>`;
    }
}

/**
 * Create and initialize Form 5500 XML Builder
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<Form5500XmlBuilder>}
 */
export async function createForm5500XmlBuilder(schemaDir) {
    const builder = new Form5500XmlBuilder();
    await builder.initialize(schemaDir);
    return builder;
}

export { Form5500XmlBuilder };
export default Form5500XmlBuilder;
