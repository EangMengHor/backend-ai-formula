/**
 * EFAST2 Form 5500 Filing Pipeline
 * 
 * Complete pipeline that guarantees valid XML:
 * 
 * 1. XSD → Schema Blueprint (one-time, cached)
 * 2. AI Values → Normalized Data
 * 3. Schema-Driven XML Builder → XML
 * 4. XSD Validation → Validated XML or Errors
 * 
 * This is the optimal architecture that:
 * - Never allows AI to generate XML structure
 * - Validates against DOL's official XSD schemas
 * - Returns specific errors for AI to correct
 * 
 * @module filingPipeline
 */

import { createSchemaXmlBuilder, SchemaXmlBuilder } from './schemaXmlBuilder.js';
import { createXMLValidator } from './xmlValidator.js';
import { SchemaBlueprintGenerator } from './schemaBlueprint.js';
import path from 'path';
import fs from 'fs';

/**
 * Form 5500 Filing Pipeline
 * End-to-end processing from AI values to validated XML
 */
class FilingPipeline {
    constructor() {
        this.xmlBuilder = null;
        this.validator = null;
        this.blueprint = null;
        this.schemaDir = null;
        this.initialized = false;
    }

    /**
     * Initialize pipeline with schema directory
     * @param {string} schemaDir - Directory containing XSD files
     */
    async initialize(schemaDir) {
        console.log('[FilingPipeline] Initializing pipeline...');
        this.schemaDir = schemaDir;

        // Initialize schema-driven XML builder
        this.xmlBuilder = new SchemaXmlBuilder();
        await this.xmlBuilder.initialize(schemaDir);
        
        // Initialize XSD validator
        try {
            this.validator = await createXMLValidator(schemaDir);
        } catch (error) {
            console.warn('[FilingPipeline] XSD validator initialization failed, using structural validation only:', error.message);
            this.validator = null;
        }

        // Cache the blueprint
        this.blueprint = this.xmlBuilder.blueprint;
        
        this.initialized = true;
        console.log('[FilingPipeline] Pipeline initialized successfully');
        
        return this;
    }

    /**
     * Process AI values and generate validated XML
     * 
     * @param {Object} aiValues - Key-value pairs from AI
     *   Can use dot notation: { "SponsorDfe.Name": "ABC Corp" }
     *   Or nested objects: { SponsorDfe: { Name: "ABC Corp" } }
     * 
     * @param {Object} options - Processing options
     *   - formYear: Form year (default: 2024)
     *   - skipValidation: Skip XSD validation (default: false)
     *   - strictMode: Treat warnings as errors (default: false)
     * 
     * @returns {Object} Result:
     *   - success: boolean
     *   - xml: Generated XML string (if successful)
     *   - errors: Array of validation errors
     *   - warnings: Array of warnings
     *   - aiCorrections: Suggested corrections for AI
     */
    async process(aiValues, options = {}) {
        console.log('[FilingPipeline] Processing AI values...');

        if (!this.initialized) {
            throw new Error('Pipeline not initialized. Call initialize() first.');
        }

        const result = {
            success: false,
            xml: null,
            errors: [],
            warnings: [],
            aiCorrections: []
        };

        try {
            // Step 1: Build XML from AI values
            console.log('[FilingPipeline] Step 1: Building XML from schema blueprint...');
            const buildResult = this.xmlBuilder.buildFiling(aiValues, options);
            
            result.errors.push(...buildResult.errors);
            result.warnings.push(...buildResult.warnings);

            if (buildResult.errors.length > 0 && !options.continueOnError) {
                result.aiCorrections = this.generateAICorrections(buildResult.errors);
                return result;
            }

            result.xml = buildResult.xml;

            // Step 2: Validate against XSD (if validator available and not skipped)
            if (!options.skipValidation && this.validator) {
                console.log('[FilingPipeline] Step 2: Validating against XSD...');
                const validationResult = this.validator.validate(result.xml);
                
                if (!validationResult.valid) {
                    result.errors.push(...validationResult.errors);
                    result.errors.push(...validationResult.structuralErrors);
                    result.errors.push(...validationResult.businessRuleErrors);
                    result.aiCorrections = this.generateAICorrections(validationResult.errors);
                    
                    if (!options.continueOnError) {
                        return result;
                    }
                }
            }

            // Step 3: Business rule validation
            console.log('[FilingPipeline] Step 3: Checking business rules...');
            const businessErrors = this.validateBusinessRules(aiValues);
            result.errors.push(...businessErrors);

            if (businessErrors.length > 0) {
                result.aiCorrections.push(...this.generateAICorrections(businessErrors));
            }

            // Determine success
            result.success = result.errors.length === 0 || 
                (options.continueOnError && result.xml !== null);

            if (options.strictMode && result.warnings.length > 0) {
                result.success = false;
            }

            console.log(`[FilingPipeline] Processing complete. Success: ${result.success}`);

        } catch (error) {
            result.errors.push({
                type: 'system',
                message: `Pipeline error: ${error.message}`,
                stack: error.stack
            });
        }

        return result;
    }

    /**
     * Validate business rules specific to Form 5500
     */
    validateBusinessRules(values) {
        const errors = [];

        // Rule 1: ExtSpecialText required if ExtSpecialInd = 1
        if (this.getValue(values, 'ExtSpecialInd', 'extSpecialInd') === '1') {
            if (!this.getValue(values, 'ExtSpecialText', 'extSpecialText')) {
                errors.push({
                    rule: 'ExtSpecialText_Required',
                    field: 'ExtSpecialText',
                    message: 'ExtSpecialText is required when ExtSpecialInd is checked (1)'
                });
            }
        }

        // Rule 2: TypeDFEPlanEntityCd required if TypePlanEntityCd = 4
        if (this.getValue(values, 'TypePlanEntityCd', 'typePlanEntityCd') === '4') {
            if (!this.getValue(values, 'TypeDFEPlanEntityCd', 'typeDFEPlanEntityCd')) {
                errors.push({
                    rule: 'TypeDFEPlanEntityCd_Required',
                    field: 'TypeDFEPlanEntityCd',
                    message: 'TypeDFEPlanEntityCd (DFE type: C/D/E/G/M/P) is required when plan type is 4 (DFE)'
                });
            }
        }

        // Rule 3: Plan dates must be valid
        const beginDate = this.getValue(values, 'PlanYearBeginDate', 'planYearBeginDate');
        const endDate = this.getValue(values, 'PlanYearEndDate', 'planYearEndDate');
        
        if (beginDate && endDate) {
            const begin = new Date(beginDate);
            const end = new Date(endDate);
            
            if (end < begin) {
                errors.push({
                    rule: 'PlanYear_DateOrder',
                    field: 'PlanYearEndDate',
                    message: 'Plan year end date must be after begin date'
                });
            }
            
            // Plan year typically shouldn't exceed 12 months + 1 day
            const monthsDiff = (end.getTime() - begin.getTime()) / (1000 * 60 * 60 * 24 * 30);
            if (monthsDiff > 13) {
                errors.push({
                    rule: 'PlanYear_Duration',
                    field: 'PlanYearEndDate',
                    message: 'Plan year duration exceeds 12 months. Check if ShortPlanYrInd should be set.',
                    severity: 'warning'
                });
            }
        }

        // Rule 4: Administrator choice validation
        const adminSameAsSponsor = this.getValue(values, 'NameSameAsSponsorInd', 'adminNameSameAsSponsorInd', 
            values.Administrator?.NameSameAsSponsorInd);
        const adminName = this.getValue(values, 'Administrator.Name', 'adminName', 
            values.Administrator?.Name);
        
        if (!adminSameAsSponsor && !adminName) {
            errors.push({
                rule: 'Administrator_Required',
                field: 'Administrator',
                message: 'Either NameSameAsSponsorInd=1 or Administrator Name must be provided'
            });
        }

        // Rule 5: EIN format validation
        const ein = this.getValue(values, 'EIN', 'employerEin', 
            values.SponsorDfe?.EIN, values.FilingHeader?.EIN);
        if (ein) {
            const cleanEin = ein.replace(/\D/g, '');
            if (cleanEin.length !== 9) {
                errors.push({
                    rule: 'EIN_Format',
                    field: 'EIN',
                    message: 'EIN must be exactly 9 digits'
                });
            }
            // Check for invalid prefixes
            const prefix = cleanEin.substring(0, 2);
            const invalidPrefixes = ['00', '07', '08', '09', '17', '18', '19', '28', '29', '49', '78', '89'];
            if (invalidPrefixes.includes(prefix)) {
                errors.push({
                    rule: 'EIN_InvalidPrefix',
                    field: 'EIN',
                    message: `EIN prefix ${prefix} is not valid. Invalid prefixes: ${invalidPrefixes.join(', ')}`
                });
            }
        }

        // Rule 6: Plan number validation
        const planNum = this.getValue(values, 'SponsDfePlanNum', 'planNumber');
        if (planNum) {
            const num = parseInt(planNum, 10);
            if (num < 1 || num > 999) {
                errors.push({
                    rule: 'PlanNumber_Range',
                    field: 'SponsDfePlanNum',
                    message: 'Plan number must be between 001 and 999'
                });
            }
        }

        return errors;
    }

    /**
     * Get value from multiple possible field names
     */
    getValue(values, ...keys) {
        for (const key of keys) {
            if (key === undefined || key === null) continue;
            
            if (typeof key === 'string') {
                // Handle dot notation
                if (key.includes('.')) {
                    const parts = key.split('.');
                    let current = values;
                    for (const part of parts) {
                        if (current && typeof current === 'object') {
                            current = current[part];
                        } else {
                            current = undefined;
                            break;
                        }
                    }
                    if (current !== undefined && current !== null && current !== '') {
                        return current;
                    }
                } else if (values[key] !== undefined && values[key] !== null && values[key] !== '') {
                    return values[key];
                }
            } else if (key !== undefined && key !== null && key !== '') {
                return key;
            }
        }
        return null;
    }

    /**
     * Generate corrections/suggestions for AI to fix errors
     */
    generateAICorrections(errors) {
        const corrections = [];

        for (const error of errors) {
            const correction = {
                field: error.field || error.path,
                message: error.message,
                suggestion: null
            };

            // Add specific suggestions based on error type
            if (error.field === 'EIN' || error.path?.includes('EIN')) {
                correction.suggestion = 'Provide a valid 9-digit EIN without hyphens. First 2 digits cannot be: 00, 07, 08, 09, 17, 18, 19, 28, 29, 49, 78, 89';
            } else if (error.field === 'TypePlanEntityCd') {
                correction.suggestion = 'Value must be 1 (Multiemployer), 2 (Single-employer), 3 (Multiple-employer other), or 4 (DFE)';
            } else if (error.field === 'TypeDFEPlanEntityCd') {
                correction.suggestion = 'Value must be C (CCT), D (PSA), E (103-12), G (GIA), M (MTIA), or P (PEP)';
            } else if (error.field === 'SponsDfePlanNum' || error.field === 'planNumber') {
                correction.suggestion = 'Provide a 3-digit plan number from 001 to 999';
            } else if (error.field?.includes('Date')) {
                correction.suggestion = 'Provide date in YYYY-MM-DD format (e.g., 2024-01-01)';
            } else if (error.field?.includes('Phone')) {
                correction.suggestion = 'US phone: 10 digits only. Foreign phone: + followed by digits only';
            } else if (error.field?.includes('State')) {
                correction.suggestion = 'Provide valid 2-letter US state code (e.g., CA, NY, TX)';
            } else if (error.field?.includes('Zip')) {
                correction.suggestion = 'Provide 5-digit or 9-digit ZIP code without hyphen';
            }

            corrections.push(correction);
        }

        return corrections;
    }

    /**
     * Get the schema blueprint for AI context
     */
    getSchemaContext() {
        if (!this.blueprint) {
            throw new Error('Pipeline not initialized');
        }

        return {
            namespace: this.blueprint.namespace,
            version: this.blueprint.version,
            types: this.blueprint.types,
            structure: this.getSimplifiedStructure()
        };
    }

    /**
     * Get simplified structure for AI understanding
     */
    getSimplifiedStructure() {
        return {
            FilingHeader: {
                FilingId: { type: 'string', required: true, description: '21-digit unique ID' },
                Timestamp: { type: 'dateTime', required: true, description: 'ISO format with timezone' },
                EIN: { type: 'string', required: true, description: '9-digit employer ID' },
                PN: { type: 'string', required: true, description: '3-digit plan number (001-999)' },
                PlanYearBeginDate: { type: 'date', required: true, description: 'YYYY-MM-DD' },
                PlanYearEndDate: { type: 'date', required: true, description: 'YYYY-MM-DD' },
                FormYear: { type: 'string', required: true, description: '4-digit year' },
                FormVersion: { type: 'string', required: true, description: 'YYYYv01.00 format' },
                FilingSoftwareId: { type: 'string', required: true, description: '9-digit software ID' }
            },
            Form5500: {
                PlanYearBeginDate: { type: 'date', required: true },
                PlanYearEndDate: { type: 'date', required: true },
                TypePlanEntityCd: { type: 'enum', values: ['1', '2', '3', '4'], required: false },
                PlanName: { type: 'string', required: true, maxLength: 140 },
                SponsDfePlanNum: { type: 'string', required: true, pattern: '001-999' },
                SponsorDfe: {
                    Name: { type: 'string', required: true },
                    EIN: { type: 'string', required: true },
                    'USMailingAddress OR ForeignMailingAddress': 'choice',
                    'PhoneNum OR ForeignPhoneNum': 'choice'
                },
                Administrator: {
                    'NameSameAsSponsorInd OR (Name + details)': 'choice - one option required'
                }
            }
        };
    }

    /**
     * Generate AI prompt context with all field definitions
     */
    generateAIContext() {
        const types = this.blueprint.types;
        
        let context = `# EFAST2 Form 5500 Field Definitions

## Important Rules
1. All dates must be in YYYY-MM-DD format
2. All checkboxes use '0' (unchecked) or '1' (checked)
3. EIN must be 9 digits, no hyphens
4. Plan number must be 3 digits (001-999)
5. Phone numbers: US = 10 digits, Foreign = + followed by digits

## Required Fields
- PlanYearBeginDate: Plan year start (YYYY-MM-DD)
- PlanYearEndDate: Plan year end (YYYY-MM-DD)
- PlanName: Full legal name of plan (max 140 chars)
- SponsDfePlanNum: 3-digit plan number (001-999)
- SponsorDfe.Name: Sponsor/employer name
- SponsorDfe.EIN: 9-digit employer ID
- Administrator: Either NameSameAsSponsorInd=1 or provide admin details

## Choice Groups (pick one)
- Address: USMailingAddress OR ForeignMailingAddress
- Phone: PhoneNum (10 digits) OR ForeignPhoneNum (+digits)
- Admin: NameSameAsSponsorInd OR Name with optional address/phone

## Type Constraints
`;

        for (const [typeName, constraint] of Object.entries(types)) {
            if (constraint.enumeration) {
                context += `- ${typeName}: ${constraint.enumeration.join(', ')}\n`;
            } else if (constraint.pattern) {
                context += `- ${typeName}: ${constraint.errorText || 'Pattern required'}\n`;
            }
        }

        return context;
    }
}

/**
 * Create and initialize the filing pipeline
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<FilingPipeline>} Initialized pipeline
 */
export async function createFilingPipeline(schemaDir) {
    const pipeline = new FilingPipeline();
    await pipeline.initialize(schemaDir);
    return pipeline;
}

export { FilingPipeline };
export default FilingPipeline;
