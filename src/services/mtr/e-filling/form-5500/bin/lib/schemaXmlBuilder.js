/**
 * Schema-Driven XML Builder for EFAST2 Form 5500
 * 
 * This is the OPTIMAL XML builder that:
 * 1. Walks the schema blueprint deterministically
 * 2. Respects XSD element ordering (sequence)
 * 3. Handles xs:choice properly (mutually exclusive elements)
 * 4. Validates type constraints before generating
 * 5. Never generates invalid XML structure
 * 
 * The AI provides ONLY key-value pairs, never XML.
 * This builder transforms those values into valid EFAST2 XML.
 * 
 * @module schemaXmlBuilder
 */

import { generateSchemaBlueprint, SchemaBlueprintGenerator } from './schemaBlueprint.js';
import path from 'path';

// EFAST2 Constants
const EFAST_NAMESPACE = 'http://efast.gov/2024';
const EFAST_PREFIX = 'efast';

/**
 * Schema-Driven XML Builder
 * Generates valid XML by walking the schema blueprint
 */
class SchemaXmlBuilder {
    constructor() {
        this.blueprint = null;
        this.types = null;
        this.errors = [];
        this.warnings = [];
        this.indentLevel = 0;
    }

    /**
     * Initialize with schema blueprint
     * @param {string} schemaDir - Directory containing XSD files
     */
    async initialize(schemaDir) {
        console.log('[SchemaXmlBuilder] Initializing with schema blueprint...');
        
        const generator = new SchemaBlueprintGenerator();
        this.blueprint = await generator.initialize(schemaDir);
        this.types = this.blueprint.types;
        
        console.log('[SchemaXmlBuilder] Schema blueprint loaded successfully');
        return this;
    }

    /**
     * Initialize with pre-loaded blueprint
     * @param {Object} blueprint - Pre-parsed schema blueprint
     */
    initializeWithBlueprint(blueprint) {
        this.blueprint = blueprint;
        this.types = blueprint.types;
        return this;
    }

    /**
     * Build complete Filing XML from flat key-value data
     * 
     * @param {Object} data - Flat key-value pairs from AI
     *   Example: {
     *     "planYearBeginDate": "2024-01-01",
     *     "SponsorDfe.Name": "ABC Corporation",
     *     "SponsorDfe.USMailingAddress.City": "Richmond"
     *   }
     * @param {Object} options - Build options
     * @returns {Object} { xml: string, errors: Array, warnings: Array }
     */
    buildFiling(data, options = {}) {
        console.log('[SchemaXmlBuilder] Building Filing XML from data...');
        this.errors = [];
        this.warnings = [];
        this.indentLevel = 0;

        // Normalize data: convert dot-notation to nested objects
        const normalizedData = this.normalizeData(data);

        // Add computed fields
        this.addComputedFields(normalizedData, options);

        // Build XML by walking the blueprint
        const filingBlueprint = this.blueprint.Filing;
        const xmlContent = this.buildElement(filingBlueprint, normalizedData, '');

        // Assemble final XML document
        const xml = this.assembleDocument(xmlContent);

        console.log(`[SchemaXmlBuilder] Build complete. Errors: ${this.errors.length}, Warnings: ${this.warnings.length}`);

        return {
            xml,
            errors: this.errors,
            warnings: this.warnings,
            isValid: this.errors.length === 0
        };
    }

    /**
     * Normalize flat dot-notation data to nested object structure
     * 
     * Input: { "SponsorDfe.Name": "ABC Corp" }
     * Output: { SponsorDfe: { Name: "ABC Corp" } }
     */
    normalizeData(data) {
        const result = {};

        for (const [key, value] of Object.entries(data)) {
            if (key.includes('.')) {
                // Handle dot notation
                const parts = key.split('.');
                let current = result;
                
                for (let i = 0; i < parts.length - 1; i++) {
                    const part = parts[i];
                    if (!current[part]) {
                        current[part] = {};
                    }
                    current = current[part];
                }
                
                current[parts[parts.length - 1]] = value;
            } else {
                // Direct assignment
                result[key] = value;
            }
        }

        // Also copy any existing nested structures
        for (const [key, value] of Object.entries(data)) {
            if (!key.includes('.') && typeof value === 'object' && value !== null) {
                result[key] = { ...result[key], ...value };
            }
        }

        return result;
    }

    /**
     * Add computed/default fields
     */
    addComputedFields(data, options) {
        const now = new Date();
        const formYear = data.formYear || options.formYear || '2024';

        // FilingHeader defaults
        if (!data.FilingHeader) data.FilingHeader = {};
        
        data.FilingHeader.FilingId = data.FilingHeader.FilingId || 
            data.filingId || 
            this.generateFilingId(data.employerEin || data.EIN || data.SponsorDfe?.EIN);
        
        data.FilingHeader.Timestamp = data.FilingHeader.Timestamp || 
            now.toISOString().slice(0, 19) + '-06:00';
        
        data.FilingHeader.EIN = data.FilingHeader.EIN || 
            data.employerEin || 
            data.SponsorDfe?.EIN;
        
        data.FilingHeader.PN = data.FilingHeader.PN || 
            data.planNumber || 
            data.SponsDfePlanNum;
        
        data.FilingHeader.PlanYearBeginDate = data.FilingHeader.PlanYearBeginDate || 
            data.planYearBeginDate || 
            data.PlanYearBeginDate;
        
        data.FilingHeader.PlanYearEndDate = data.FilingHeader.PlanYearEndDate || 
            data.planYearEndDate || 
            data.PlanYearEndDate;
        
        data.FilingHeader.FormYear = formYear;
        data.FilingHeader.FormVersion = `${formYear}v01.00`;
        data.FilingHeader.FilingSoftwareId = data.FilingHeader.FilingSoftwareId || 
            data.filingSoftwareId || 
            '000000000';

        // Map common field names to XSD names
        this.mapFieldNames(data);
    }

    /**
     * Map user-friendly field names to XSD element names
     */
    mapFieldNames(data) {
        const mappings = {
            planYearBeginDate: 'PlanYearBeginDate',
            planYearEndDate: 'PlanYearEndDate',
            typePlanEntityCd: 'TypePlanEntityCd',
            typeDFEPlanEntityCd: 'TypeDFEPlanEntityCd',
            initialFilingInd: 'InitialFilingInd',
            amendedInd: 'AmendedInd',
            finalFilingInd: 'FinalFilingInd',
            shortPlanYrInd: 'ShortPlanYrInd',
            collectiveBargainInd: 'CollectiveBargainInd',
            planName: 'PlanName',
            planNumber: 'SponsDfePlanNum',
            planEffDate: 'PlanEffDate',
            businessCode: 'BusinessCode',
            employerEin: 'EIN',
            sponsorName: 'Name',
            sponsorPhoneNum: 'PhoneNum',
            extSpecialInd: 'ExtSpecialInd',
            extSpecialText: 'ExtSpecialText',
            extAutomaticInd: 'ExtAutomaticInd',
            dfvcProgramInd: 'DFVCProgramInd',
            form5558ApplicationFiledInd: 'Form5558ApplicationFiledInd',
            adoptedPlanSECUREAct: 'AdoptedPlanSECUREAct'
        };

        for (const [from, to] of Object.entries(mappings)) {
            if (data[from] !== undefined && data[to] === undefined) {
                data[to] = data[from];
            }
        }

        // Handle SponsorDfe nested mappings
        if (data.sponsorName && !data.SponsorDfe?.Name) {
            if (!data.SponsorDfe) data.SponsorDfe = {};
            data.SponsorDfe.Name = data.sponsorName;
        }
        if (data.employerEin && !data.SponsorDfe?.EIN) {
            if (!data.SponsorDfe) data.SponsorDfe = {};
            data.SponsorDfe.EIN = data.employerEin;
        }

        // Map address fields
        this.mapAddressFields(data);
    }

    /**
     * Map address field variants to proper nested structure
     */
    mapAddressFields(data) {
        // Sponsor mailing address
        if (data.sponsorAddressLine1 || data.sponsorCity) {
            if (!data.SponsorDfe) data.SponsorDfe = {};
            
            const isForeign = data.sponsorMailingAddressType === 'foreign' || data.sponsorForeignCountry;
            const addressKey = isForeign ? 'ForeignMailingAddress' : 'USMailingAddress';
            
            if (!data.SponsorDfe[addressKey]) {
                data.SponsorDfe[addressKey] = {};
            }
            
            const addr = data.SponsorDfe[addressKey];
            addr.AddressLine1 = addr.AddressLine1 || data.sponsorAddressLine1;
            addr.AddressLine2 = addr.AddressLine2 || data.sponsorAddressLine2;
            addr.City = addr.City || data.sponsorCity;
            
            if (isForeign) {
                addr.Country = addr.Country || data.sponsorForeignCountry || data.sponsorCountry;
                addr.ProvinceOrState = addr.ProvinceOrState || data.sponsorProvinceOrState;
                addr.PostalCode = addr.PostalCode || data.sponsorPostalCode;
            } else {
                addr.State = addr.State || data.sponsorState;
                addr.ZipCode = addr.ZipCode || data.sponsorZipCode;
            }
        }

        // Sponsor phone
        if (data.sponsorPhoneNum && !data.SponsorDfe?.PhoneNum) {
            if (!data.SponsorDfe) data.SponsorDfe = {};
            data.SponsorDfe.PhoneNum = data.sponsorPhoneNum;
        }
        if (data.sponsorForeignPhoneNum && !data.SponsorDfe?.ForeignPhoneNum) {
            if (!data.SponsorDfe) data.SponsorDfe = {};
            data.SponsorDfe.ForeignPhoneNum = data.sponsorForeignPhoneNum;
        }

        // Administrator mapping
        if (data.adminNameSameAsSponsorInd === '1' || data.adminNameSameAsSponsorInd === true) {
            if (!data.Administrator) data.Administrator = {};
            data.Administrator.NameSameAsSponsorInd = '1';
        } else if (data.adminName) {
            if (!data.Administrator) data.Administrator = {};
            data.Administrator.Name = data.adminName;
            
            // Admin address
            if (data.adminAddressLine1) {
                const isForeign = data.adminAddressType === 'foreign' || data.adminForeignCountry;
                const addressKey = isForeign ? 'ForeignAddress' : 'USAddress';
                
                data.Administrator[addressKey] = {
                    AddressLine1: data.adminAddressLine1,
                    AddressLine2: data.adminAddressLine2,
                    City: data.adminCity
                };
                
                if (isForeign) {
                    data.Administrator[addressKey].Country = data.adminForeignCountry || data.adminCountry;
                    data.Administrator[addressKey].ProvinceOrState = data.adminProvinceOrState;
                    data.Administrator[addressKey].PostalCode = data.adminPostalCode;
                } else {
                    data.Administrator[addressKey].State = data.adminState;
                    data.Administrator[addressKey].ZipCode = data.adminZipCode;
                }
            }
        }
    }

    /**
     * Build an element by walking its blueprint definition
     * This is the core deterministic algorithm
     * 
     * @param {Object} blueprint - Element blueprint definition
     * @param {Object} data - Data for this element
     * @param {string} path - Current path for error messages
     */
    buildElement(blueprint, data, path) {
        if (!blueprint) return '';

        // Handle choice groups
        if (blueprint._choice) {
            return this.buildChoice(blueprint, data, path);
        }

        // Handle sequence groups
        if (blueprint._sequence) {
            return this.buildSequence(blueprint._children, data, path);
        }

        const name = blueprint._name;
        const elementPath = path ? `${path}.${name}` : name;

        // Get data for this element
        const elementData = this.getElementData(data, name, blueprint);

        // Check if element should be included
        if (!this.shouldIncludeElement(blueprint, elementData, elementPath)) {
            return '';
        }

        // Build element content
        if (blueprint._type === 'complex' && blueprint._children) {
            // Complex element with children
            return this.buildComplexElement(blueprint, elementData, elementPath);
        } else {
            // Simple element with value
            return this.buildSimpleElement(blueprint, elementData, elementPath);
        }
    }

    /**
     * Build a complex element with children
     */
    buildComplexElement(blueprint, data, path) {
        const name = blueprint._name;
        const indent = this.getIndent();
        
        this.indentLevel++;
        
        // Build all children in sequence order
        let childrenXml = '';
        for (const childBlueprint of blueprint._children) {
            const childXml = this.buildElement(childBlueprint, data, path);
            childrenXml += childXml;
        }
        
        this.indentLevel--;

        // Only output element if it has content or is required
        if (childrenXml.trim() || blueprint._required) {
            return `${indent}<${EFAST_PREFIX}:${name}>${childrenXml}\n${indent}</${EFAST_PREFIX}:${name}>\n`;
        }

        return '';
    }

    /**
     * Build a simple element with a value
     */
    buildSimpleElement(blueprint, data, path) {
        const name = blueprint._name;
        const indent = this.getIndent();

        // Handle repeating elements
        if (blueprint._repeating) {
            return this.buildRepeatingElement(blueprint, data, path);
        }

        // Get value
        let value = data;
        if (typeof data === 'object' && data !== null) {
            value = data[name] || data.value || data._value;
        }

        // Validate and format value
        const formattedValue = this.formatValue(value, blueprint._type, path);
        
        if (formattedValue === null || formattedValue === '') {
            return '';
        }

        // Validate against type constraints
        this.validateValue(formattedValue, blueprint._type, path);

        return `${indent}<${EFAST_PREFIX}:${name}>${this.escapeXml(formattedValue)}</${EFAST_PREFIX}:${name}>\n`;
    }

    /**
     * Build repeating elements (like TypePensionBnftCode)
     */
    buildRepeatingElement(blueprint, data, path) {
        const name = blueprint._name;
        const indent = this.getIndent();
        
        // Get array of values
        let values = data;
        if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
            values = data[name] || data.values || data._values || [];
        }
        
        // Convert string to array if needed
        if (typeof values === 'string') {
            values = values.split(',').map(v => v.trim()).filter(v => v);
        }
        
        if (!Array.isArray(values) || values.length === 0) {
            return '';
        }

        // Limit to maxOccurs
        const maxOccurs = blueprint._maxOccurs || Infinity;
        const limitedValues = values.slice(0, maxOccurs);

        let xml = '';
        for (const value of limitedValues) {
            const formattedValue = this.formatValue(value, blueprint._type, path);
            if (formattedValue) {
                this.validateValue(formattedValue, blueprint._type, path);
                xml += `${indent}<${EFAST_PREFIX}:${name}>${this.escapeXml(formattedValue)}</${EFAST_PREFIX}:${name}>\n`;
            }
        }

        return xml;
    }

    /**
     * Build a choice group - select one option based on data
     */
    buildChoice(blueprint, data, path) {
        const options = blueprint._options;
        
        // Find which option has data
        for (const option of options) {
            if (option._sequence) {
                // Check if any element in sequence has data
                const hasData = option._children.some(child => 
                    this.hasDataForElement(data, child._name)
                );
                if (hasData) {
                    return this.buildSequence(option._children, data, path);
                }
            } else {
                // Single element option
                const optionName = option._name;
                if (this.hasDataForElement(data, optionName)) {
                    return this.buildElement(option, data, path);
                }
            }
        }

        // No option selected - if required, use first option (for error reporting)
        if (blueprint._required) {
            this.addError(`Required choice not satisfied at ${path}`, path);
        }

        return '';
    }

    /**
     * Build a sequence of elements
     */
    buildSequence(children, data, path) {
        let xml = '';
        for (const child of children) {
            xml += this.buildElement(child, data, path);
        }
        return xml;
    }

    /**
     * Get data for a specific element
     */
    getElementData(data, name, blueprint) {
        if (!data || typeof data !== 'object') {
            return data;
        }

        // Try exact name match
        if (data[name] !== undefined) {
            return data[name];
        }

        // Try camelCase version
        const camelName = name.charAt(0).toLowerCase() + name.slice(1);
        if (data[camelName] !== undefined) {
            return data[camelName];
        }

        return data;
    }

    /**
     * Check if element should be included in output
     */
    shouldIncludeElement(blueprint, data, path) {
        // Required elements must be included
        if (blueprint._required) {
            if (!this.hasValue(data)) {
                this.addError(`Required element missing: ${path}`, path);
            }
            return true;
        }

        // Optional elements only if they have data
        return this.hasValue(data);
    }

    /**
     * Check if data has a value
     */
    hasValue(data) {
        if (data === null || data === undefined || data === '') {
            return false;
        }
        if (typeof data === 'object') {
            if (Array.isArray(data)) {
                return data.length > 0;
            }
            return Object.keys(data).length > 0;
        }
        return true;
    }

    /**
     * Check if data exists for a specific element name
     */
    hasDataForElement(data, name) {
        if (!data || typeof data !== 'object') return false;
        
        // Check exact match
        if (data[name] !== undefined && data[name] !== null && data[name] !== '') {
            return true;
        }
        
        // Check camelCase
        const camelName = name.charAt(0).toLowerCase() + name.slice(1);
        if (data[camelName] !== undefined && data[camelName] !== null && data[camelName] !== '') {
            return true;
        }
        
        return false;
    }

    /**
     * Format value according to type
     */
    formatValue(value, typeName, path) {
        if (value === null || value === undefined || value === '') {
            return null;
        }

        const strValue = String(value).trim();
        const typeConstraint = this.types[typeName];

        if (!typeConstraint) {
            return strValue;
        }

        // Format based on type
        switch (typeConstraint.type) {
            case 'checkbox':
            case 'string':
                if (typeName === 'CheckboxType' || typeName === 'YesNoType') {
                    return this.formatCheckbox(strValue);
                }
                return strValue;
            
            case 'date':
                return this.formatDate(strValue);
            
            case 'dateTime':
                return this.formatDateTime(strValue);
            
            case 'integer':
                return this.formatInteger(strValue);
            
            default:
                return strValue;
        }
    }

    /**
     * Format checkbox value to '0' or '1'
     */
    formatCheckbox(value) {
        if (value === '1' || value === 1 || value === true || 
            value === 'true' || value === 'yes' || value === 'Yes' || value === 'Y') {
            return '1';
        }
        if (value === '0' || value === 0 || value === false || 
            value === 'false' || value === 'no' || value === 'No' || value === 'N') {
            return '0';
        }
        return value;
    }

    /**
     * Format date to YYYY-MM-DD
     */
    formatDate(value) {
        // If already in correct format
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return value;
        }
        
        // Try to parse and format
        try {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
                return date.toISOString().split('T')[0];
            }
        } catch (e) {
            // Return as-is
        }
        
        return value;
    }

    /**
     * Format dateTime to ISO format with timezone
     */
    formatDateTime(value) {
        // If already has timezone
        if (/T.+(Z|[+-]\d{2}:\d{2})$/.test(value)) {
            return value;
        }
        
        try {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
                return date.toISOString().slice(0, 19) + '-06:00';
            }
        } catch (e) {
            // Return as-is
        }
        
        return value;
    }

    /**
     * Format integer value
     */
    formatInteger(value) {
        const num = parseInt(value, 10);
        if (isNaN(num)) {
            return value;
        }
        return String(num);
    }

    /**
     * Validate value against type constraints
     */
    validateValue(value, typeName, path) {
        const typeConstraint = this.types[typeName];
        if (!typeConstraint) return;

        // Check pattern
        if (typeConstraint.pattern) {
            const regex = typeof typeConstraint.pattern === 'string' 
                ? new RegExp(typeConstraint.pattern) 
                : typeConstraint.pattern;
            
            if (!regex.test(value)) {
                this.addWarning(
                    `Value "${value}" at ${path} does not match expected pattern. ${typeConstraint.errorText || ''}`,
                    path
                );
            }
        }

        // Check enumeration
        if (typeConstraint.enumeration && typeConstraint.enumeration.length > 0) {
            if (!typeConstraint.enumeration.includes(value)) {
                this.addWarning(
                    `Value "${value}" at ${path} must be one of: ${typeConstraint.enumeration.join(', ')}`,
                    path
                );
            }
        }

        // Check length constraints
        if (typeConstraint.maxLength && value.length > typeConstraint.maxLength) {
            this.addWarning(
                `Value at ${path} exceeds maximum length of ${typeConstraint.maxLength}`,
                path
            );
        }

        if (typeConstraint.minLength && value.length < typeConstraint.minLength) {
            this.addWarning(
                `Value at ${path} is shorter than minimum length of ${typeConstraint.minLength}`,
                path
            );
        }

        // Check numeric constraints
        if (typeConstraint.type === 'integer') {
            const numValue = parseInt(value, 10);
            if (typeConstraint.minValue !== undefined && numValue < typeConstraint.minValue) {
                this.addWarning(
                    `Value ${value} at ${path} is less than minimum ${typeConstraint.minValue}`,
                    path
                );
            }
            if (typeConstraint.maxValue !== undefined && numValue > typeConstraint.maxValue) {
                this.addWarning(
                    `Value ${value} at ${path} exceeds maximum ${typeConstraint.maxValue}`,
                    path
                );
            }
        }
    }

    /**
     * Assemble the final XML document
     */
    assembleDocument(content) {
        return `<?xml version="1.0" encoding="UTF-8"?>
<${EFAST_PREFIX}:Filing xmlns:${EFAST_PREFIX}="${EFAST_NAMESPACE}">
${content}</${EFAST_PREFIX}:Filing>`;
    }

    /**
     * Generate Filing ID
     */
    generateFilingId(ein) {
        const cleanEin = (ein || '000000000').replace(/\D/g, '').padStart(9, '0');
        const now = new Date();
        const timestamp = now.toISOString()
            .replace(/[-:T]/g, '')
            .slice(2, 14); // YYMMDDhhmmss
        return cleanEin + timestamp;
    }

    /**
     * Get current indentation
     */
    getIndent() {
        return '  '.repeat(this.indentLevel);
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
     * Add error
     */
    addError(message, path) {
        this.errors.push({ message, path, severity: 'error' });
    }

    /**
     * Add warning
     */
    addWarning(message, path) {
        this.warnings.push({ message, path, severity: 'warning' });
    }

    /**
     * Get validation summary
     */
    getValidationSummary() {
        return {
            isValid: this.errors.length === 0,
            errorCount: this.errors.length,
            warningCount: this.warnings.length,
            errors: this.errors,
            warnings: this.warnings
        };
    }
}

/**
 * Create and initialize schema-driven XML builder
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<SchemaXmlBuilder>} Initialized builder
 */
export async function createSchemaXmlBuilder(schemaDir) {
    const builder = new SchemaXmlBuilder();
    await builder.initialize(schemaDir);
    return builder;
}

export { SchemaXmlBuilder };
export default SchemaXmlBuilder;
