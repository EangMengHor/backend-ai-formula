/**
 * Schema Blueprint Generator for EFAST2 Form 5500
 * 
 * Converts XSD schemas into a JSON blueprint that defines:
 * - Element structure and ordering (as per XSD sequence)
 * - Required vs optional fields
 * - Choice groups (mutually exclusive elements)
 * - Type constraints (patterns, enumerations, min/max)
 * - Nested complex types
 * 
 * This blueprint becomes the "contract" for generating valid XML.
 * 
 * @module schemaBlueprint
 */

import { XSDParser } from './xsdParser.js';
import fs from 'fs';
import path from 'path';

// EFAST2 Constants
const EFAST_NAMESPACE = 'http://efast.gov/2024';
const EFAST_PREFIX = 'efast';

/**
 * Schema Blueprint Generator
 * Creates a JSON structure that mirrors XSD for deterministic XML generation
 */
class SchemaBlueprintGenerator {
    constructor() {
        this.parser = null;
        this.blueprint = null;
        this.typeCache = new Map();
    }

    /**
     * Initialize from XSD schema directory
     * @param {string} schemaDir - Directory containing XSD files
     * @returns {Promise<Object>} Generated blueprint
     */
    async initialize(schemaDir) {
        console.log('[SchemaBlueprint] Parsing XSD schemas...');
        
        this.parser = new XSDParser(schemaDir);
        await this.parser.parseSchemas();
        
        console.log('[SchemaBlueprint] Generating blueprint...');
        this.blueprint = this.generateBlueprint();
        
        console.log('[SchemaBlueprint] Blueprint generated successfully');
        return this.blueprint;
    }

    /**
     * Generate complete blueprint from parsed schemas
     */
    generateBlueprint() {
        return {
            namespace: EFAST_NAMESPACE,
            prefix: EFAST_PREFIX,
            version: '2024',
            Filing: this.generateFilingBlueprint(),
            types: this.generateTypeConstraints()
        };
    }

    /**
     * Generate Filing structure blueprint
     */
    generateFilingBlueprint() {
        return {
            _name: 'Filing',
            _type: 'complex',
            _children: [
                this.generateFilingHeaderBlueprint(),
                {
                    _name: 'FilingData',
                    _type: 'complex',
                    _required: true,
                    _children: [
                        this.generateForm5500Blueprint()
                    ]
                }
            ]
        };
    }

    /**
     * Generate FilingHeader blueprint from FilingHeaderType
     */
    generateFilingHeaderBlueprint() {
        const headerType = this.parser.types.get('FilingHeaderType');
        
        return {
            _name: 'FilingHeader',
            _type: 'complex',
            _required: true,
            _children: [
                { _name: 'FilingId', _type: 'FilingIdType', _required: true },
                { _name: 'Timestamp', _type: 'TimestampType', _required: true },
                { _name: 'EIN', _type: 'EINType', _required: true },
                { _name: 'PN', _type: 'PNType', _required: true },
                { _name: 'PlanYearBeginDate', _type: 'DateType', _required: true },
                { _name: 'PlanYearEndDate', _type: 'DateType', _required: true },
                { _name: 'AmendedInd', _type: 'CheckboxType', _required: false },
                { _name: 'RefAckId', _type: 'AckIdType', _required: false },
                { _name: 'FormYear', _type: 'FormYearType', _required: true },
                { _name: 'FormVersion', _type: 'VersionType', _required: true },
                { _name: 'PriorYearInd', _type: 'CheckboxType', _required: false },
                { _name: 'FilingSoftwareId', _type: 'SoftwareIdType', _required: true },
                { _name: 'AdminSignature', _type: 'SignatureType', _required: false },
                { _name: 'SponsorSignature', _type: 'SignatureType', _required: false },
                { _name: 'DfeSignature', _type: 'SignatureType', _required: false },
                { _name: 'ESignature', _type: 'SignatureType', _required: false },
                { _name: 'AgentSecurityCode', _type: 'AgentSecurityCodeType', _required: false }
            ]
        };
    }

    /**
     * Generate Form5500 blueprint from Form5500Type
     * This follows the EXACT sequence order from the XSD
     */
    generateForm5500Blueprint() {
        return {
            _name: 'Form5500',
            _type: 'complex',
            _required: true,
            _children: [
                // Plan Year Dates (REQUIRED)
                { _name: 'PlanYearBeginDate', _type: 'DateType', _required: true },
                { _name: 'PlanYearEndDate', _type: 'DateType', _required: true },
                
                // Type codes
                { _name: 'TypePlanEntityCd', _type: 'Enum1To4Type', _required: false },
                { _name: 'TypeDFEPlanEntityCd', _type: 'TypeDFEEntityType', _required: false },
                
                // Filing indicators
                { _name: 'InitialFilingInd', _type: 'CheckboxType', _required: false },
                { _name: 'AmendedInd', _type: 'CheckboxType', _required: false },
                { _name: 'FinalFilingInd', _type: 'CheckboxType', _required: false },
                { _name: 'ShortPlanYrInd', _type: 'CheckboxType', _required: false },
                { _name: 'CollectiveBargainInd', _type: 'CheckboxType', _required: false },
                { _name: 'Form5558ApplicationFiledInd', _type: 'CheckboxType', _required: false },
                { _name: 'ExtAutomaticInd', _type: 'CheckboxType', _required: false },
                { _name: 'DFVCProgramInd', _type: 'CheckboxType', _required: false },
                { _name: 'ExtSpecialInd', _type: 'CheckboxType', _required: false },
                { _name: 'ExtSpecialText', _type: 'String35Type', _required: false },
                { _name: 'AdoptedPlanSECUREAct', _type: 'CheckboxType', _required: false },
                
                // Plan identification
                { _name: 'PlanName', _type: 'PlanNameType', _required: true },
                { _name: 'SponsDfePlanNum', _type: 'PNType', _required: true },
                { _name: 'PlanEffDate', _type: 'DateType', _required: false },
                
                // Sponsor/DFE (complex)
                this.generateSponsorDfeBlueprint(),
                
                // Business code
                { _name: 'BusinessCode', _type: 'BusinessCodeType', _required: false },
                
                // Administrator (complex)
                this.generateAdministratorBlueprint(),
                
                // Last report fields
                { _name: 'LastRptPlanName', _type: 'PlanNameType', _required: false },
                { _name: 'LastRptSponsName', _type: 'SponsorNameType', _required: false },
                { _name: 'LastRptSponsEIN', _type: 'EINType', _required: false },
                { _name: 'LastRptPlanNum', _type: 'PNType', _required: false },
                
                // Signature sections
                this.generateSignatureBlueprint('AdminSignature'),
                this.generateSignatureBlueprint('SponsSignature'),
                this.generateSignatureBlueprint('DfeSignature'),
                
                // Participant counts
                { _name: 'TotPartcpBoyCnt', _type: 'Count8Type', _required: false },
                { _name: 'TotActPartcpBoyCnt', _type: 'Count8Type', _required: false },
                { _name: 'TotActivePartcpCnt', _type: 'Count8Type', _required: false },
                { _name: 'RtdSepPartcpRcvgCnt', _type: 'Count8Type', _required: false },
                { _name: 'RtdSepPartcpFutCnt', _type: 'Count8Type', _required: false },
                { _name: 'SubtlActRtdSepCnt', _type: 'Count8Type', _required: false },
                { _name: 'BenefRcvgBnftCnt', _type: 'Count8Type', _required: false },
                { _name: 'TotActRtdSepBenefCnt', _type: 'Count8Type', _required: false },
                { _name: 'PartcpAccountBalCntBoy', _type: 'Count8Type', _required: false },
                { _name: 'PartcpAccountBalCnt', _type: 'Count8Type', _required: false },
                { _name: 'SepPartcpPartlVstdCnt', _type: 'Count8Type', _required: false },
                { _name: 'ContribEmployersCnt', _type: 'Count4Type', _required: false },
                
                // Code tables
                this.generatePensionCodeTableBlueprint(),
                this.generateWelfareCodeTableBlueprint(),
                
                // Funding and Benefit arrangements
                this.generateFundingArrangementBlueprint(),
                this.generateBenefitArrangementBlueprint(),
                
                // Schedule indicators
                { _name: 'SchRAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchMBAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchSBAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchDCGAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchDCGAttachedCnt', _type: 'Count3Type', _required: false },
                { _name: 'SchMEPAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchHAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchIAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchAAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'NumSchAAttachedCnt', _type: 'Count3Type', _required: false },
                { _name: 'SchCAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchDAttachedInd', _type: 'CheckboxType', _required: false },
                { _name: 'SchGAttachedInd', _type: 'CheckboxType', _required: false },
                
                // M-1 Filing
                { _name: 'SubjM1FilingRqmtInd', _type: 'YesNoType', _required: false },
                { _name: 'ComplianceM1FilingRqmtInd', _type: 'YesNoType', _required: false },
                { _name: 'M1ReceiptConfirmationCode', _type: 'M1RcptConfirmationCodeType', _required: false }
            ]
        };
    }

    /**
     * Generate SponsorDfe blueprint with choice handling
     */
    generateSponsorDfeBlueprint() {
        return {
            _name: 'SponsorDfe',
            _type: 'complex',
            _required: true,
            _children: [
                { _name: 'Name', _type: 'SponsorNameType', _required: true },
                { _name: 'DbaName', _type: 'SponsorNameType', _required: false },
                { _name: 'CareOfName', _type: 'SponsorNameType', _required: false },
                
                // CHOICE: US or Foreign Mailing Address
                {
                    _choice: true,
                    _required: false,
                    _options: [
                        this.generateUSAddressBlueprint('USMailingAddress'),
                        this.generateForeignAddressBlueprint('ForeignMailingAddress')
                    ]
                },
                
                // CHOICE: US or Foreign Location Address
                {
                    _choice: true,
                    _required: false,
                    _options: [
                        this.generateUSAddressBlueprint('USLocationAddress'),
                        this.generateForeignAddressBlueprint('ForeignLocationAddress')
                    ]
                },
                
                // CHOICE: Phone Number
                {
                    _choice: true,
                    _required: false,
                    _options: [
                        { _name: 'PhoneNum', _type: 'PhoneNumberType', _required: false },
                        { _name: 'ForeignPhoneNum', _type: 'ForeignPhoneNumberType', _required: false }
                    ]
                },
                
                { _name: 'EIN', _type: 'EINType', _required: true }
            ]
        };
    }

    /**
     * Generate Administrator blueprint with choice handling
     * AdminType has a CHOICE at the top level:
     *   Option 1: NameSameAsSponsorInd
     *   Option 2: Name + CareOfName + Address + EIN + Phone
     */
    generateAdministratorBlueprint() {
        return {
            _name: 'Administrator',
            _type: 'complex',
            _required: true,
            _children: [
                {
                    _choice: true,
                    _required: true,
                    _options: [
                        // Option 1: Same as sponsor
                        { _name: 'NameSameAsSponsorInd', _type: 'CheckboxType', _required: true },
                        // Option 2: Full admin details (sequence)
                        {
                            _sequence: true,
                            _children: [
                                { _name: 'Name', _type: 'SponsorNameType', _required: true },
                                { _name: 'CareOfName', _type: 'SponsorNameType', _required: false },
                                // CHOICE: US or Foreign Address
                                {
                                    _choice: true,
                                    _required: false,
                                    _options: [
                                        this.generateUSAddressBlueprint('USAddress'),
                                        this.generateForeignAddressBlueprint('ForeignAddress')
                                    ]
                                },
                                { _name: 'EIN', _type: 'EINType', _required: false },
                                // CHOICE: Phone Number
                                {
                                    _choice: true,
                                    _required: false,
                                    _options: [
                                        { _name: 'PhoneNum', _type: 'PhoneNumberType', _required: false },
                                        { _name: 'ForeignPhoneNum', _type: 'ForeignPhoneNumberType', _required: false }
                                    ]
                                }
                            ]
                        }
                    ]
                }
            ]
        };
    }

    /**
     * Generate US Address blueprint
     */
    generateUSAddressBlueprint(name) {
        return {
            _name: name,
            _type: 'complex',
            _required: false,
            _children: [
                { _name: 'AddressLine1', _type: 'StreetAddressType', _required: true },
                { _name: 'AddressLine2', _type: 'StreetAddressType', _required: false },
                { _name: 'City', _type: 'CityType', _required: true },
                { _name: 'State', _type: 'StateType', _required: true },
                { _name: 'ZipCode', _type: 'ZipCodeType', _required: true }
            ]
        };
    }

    /**
     * Generate Foreign Address blueprint
     */
    generateForeignAddressBlueprint(name) {
        return {
            _name: name,
            _type: 'complex',
            _required: false,
            _children: [
                { _name: 'AddressLine1', _type: 'StreetAddressType', _required: true },
                { _name: 'AddressLine2', _type: 'StreetAddressType', _required: false },
                { _name: 'City', _type: 'CityType', _required: true },
                { _name: 'ProvinceOrState', _type: 'ProvinceOrStateType', _required: false },
                { _name: 'Country', _type: 'CountryType', _required: true },
                { _name: 'PostalCode', _type: 'PostalCodeType', _required: false }
            ]
        };
    }

    /**
     * Generate Signature blueprint (inline complex type)
     */
    generateSignatureBlueprint(name) {
        return {
            _name: name,
            _type: 'complex',
            _required: false,
            _children: [
                { _name: 'SignedDate', _type: 'TimestampType', _required: false },
                { _name: 'ManualSignedDate', _type: 'TimestampType', _required: false },
                { _name: 'SignedName', _type: 'PersonNameType', _required: false },
                { _name: 'ManualSignedName', _type: 'PersonNameType', _required: false }
            ]
        };
    }

    /**
     * Generate PensionCodeTable blueprint
     */
    generatePensionCodeTableBlueprint() {
        return {
            _name: 'PensionCodeTable',
            _type: 'complex',
            _required: false,
            _children: [
                { 
                    _name: 'TypePensionBnftCode', 
                    _type: 'TypePensionBnftCodeType', 
                    _required: true,
                    _maxOccurs: 20,
                    _repeating: true
                }
            ]
        };
    }

    /**
     * Generate WelfareCodeTable blueprint
     */
    generateWelfareCodeTableBlueprint() {
        return {
            _name: 'WelfareCodeTable',
            _type: 'complex',
            _required: false,
            _children: [
                { 
                    _name: 'TypeWelfareBnftCode', 
                    _type: 'TypeWelfareBnftCodeType', 
                    _required: true,
                    _maxOccurs: 20,
                    _repeating: true
                }
            ]
        };
    }

    /**
     * Generate FundingArrangement blueprint
     */
    generateFundingArrangementBlueprint() {
        return {
            _name: 'FundingArrangement',
            _type: 'complex',
            _required: false,
            _children: [
                { _name: 'InsuranceInd', _type: 'CheckboxType', _required: false },
                { _name: 'CdSection412Ind', _type: 'CheckboxType', _required: false },
                { _name: 'TrustInd', _type: 'CheckboxType', _required: false },
                { _name: 'GeneralAssetInd', _type: 'CheckboxType', _required: false }
            ]
        };
    }

    /**
     * Generate BenefitArrangement blueprint
     */
    generateBenefitArrangementBlueprint() {
        return {
            _name: 'BenefitArrangement',
            _type: 'complex',
            _required: false,
            _children: [
                { _name: 'InsuranceInd', _type: 'CheckboxType', _required: false },
                { _name: 'CdSection412Ind', _type: 'CheckboxType', _required: false },
                { _name: 'TrustInd', _type: 'CheckboxType', _required: false },
                { _name: 'GeneralAssetInd', _type: 'CheckboxType', _required: false }
            ]
        };
    }

    /**
     * Generate type constraints from XSD types
     */
    generateTypeConstraints() {
        const constraints = {};
        
        // Define all type constraints from XSD
        constraints['CheckboxType'] = {
            type: 'string',
            enumeration: ['0', '1'],
            errorText: '1 (checked), or 0 (unchecked).'
        };
        
        constraints['YesNoType'] = {
            type: 'string',
            enumeration: ['0', '1'],
            errorText: '1 (Yes), or 0 (No).'
        };
        
        constraints['DateType'] = {
            type: 'date',
            pattern: /^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/,
            errorText: 'valid calendar dates in the format YYYY-MM-DD (hyphens required).'
        };
        
        constraints['TimestampType'] = {
            type: 'dateTime',
            pattern: /^[1-9][0-9]{3}-.+T[^.]+(Z|[+-].+)$/,
            errorText: 'strings of the form YYYY-MM-DD+Thh:mm:ss-HH:MM'
        };
        
        constraints['EINType'] = {
            type: 'string',
            pattern: /^(0[1-6]|1[0-6]|2[0-7]|3[0-9]|4[0-8]|5[0-9]|6[0-9]|7[0-7]|79|8[0-8]|9[0-9])[0-9]{7}$/,
            errorText: '9-digit numbers with no spaces or hyphens.'
        };
        
        constraints['PNType'] = {
            type: 'string',
            pattern: /^[0-9][0-9][1-9]|[0-9][1-9][0-9]|[1-9][0-9][0-9]$/,
            errorText: '3-digit numbers from 001 to 999. Leading zeroes are required.'
        };
        
        constraints['FilingIdType'] = {
            type: 'string',
            pattern: /^[0-9]{21}$/,
            errorText: 'a unique 21-character numeric identifier.'
        };
        
        constraints['SoftwareIdType'] = {
            type: 'string',
            pattern: /^[0-9]{9}$/,
            errorText: 'a 9 digit identifier.'
        };
        
        constraints['PhoneNumberType'] = {
            type: 'string',
            pattern: /^[0-9]{10}$/,
            errorText: 'numeric strings of exactly 10 digits.'
        };
        
        constraints['ForeignPhoneNumberType'] = {
            type: 'string',
            pattern: /^\+[0-9]*$/,
            maxLength: 27,
            errorText: 'a plus sign (+) followed by up to 26 digits.'
        };
        
        constraints['BusinessCodeType'] = {
            type: 'string',
            pattern: /^[0-9]{6}$/,
            errorText: '6-digit business codes.'
        };
        
        constraints['PlanNameType'] = {
            type: 'string',
            maxLength: 140,
            minLength: 1,
            pattern: /^[A-Za-z0-9']( ?[A-Za-z0-9,'&\-\./%\(\)\*@\+\?!~_;#])*$/,
            errorText: 'strings up to 140 characters.'
        };
        
        constraints['SponsorNameType'] = {
            type: 'string',
            maxLength: 70,
            minLength: 1,
            pattern: /^[A-Za-z0-9']( ?[A-Za-z0-9,'&\-\./%\(\)\*@\+\?~_;#!])*$/,
            errorText: 'strings up to 70 characters.'
        };
        
        constraints['PersonNameType'] = {
            type: 'string',
            maxLength: 35,
            minLength: 1,
            errorText: 'strings up to 35 characters.'
        };
        
        constraints['StreetAddressType'] = {
            type: 'string',
            maxLength: 35,
            pattern: /^[A-Za-z0-9#']( ?[A-Za-z0-9#',\.\-/])*$/,
            errorText: 'a string up to 35 characters.'
        };
        
        constraints['CityType'] = {
            type: 'string',
            maxLength: 22,
            pattern: /^([A-Za-z\-\.] ?)*[A-Za-z\.]$/,
            errorText: 'strings of up to 22 characters.'
        };
        
        constraints['StateType'] = {
            type: 'string',
            enumeration: ['AL','AK','AS','AZ','AR','CA','CO','MP','CT','DE','DC','FM','FL','GA','GU','HI','ID','IL','IN','IA','KS','KY','LA','ME','MH','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PW','PA','PR','RI','SC','SD','TN','TX','VI','UT','VT','VA','WA','WV','WI','WY','AA','AE','AP'],
            errorText: 'valid 2-character state codes.'
        };
        
        constraints['ZipCodeType'] = {
            type: 'string',
            pattern: /^[0-9]{5}([0-9]{4})?$/,
            errorText: '5 or 9 digit zip codes.'
        };
        
        constraints['CountryType'] = {
            type: 'string',
            maxLength: 2,
            errorText: '2-digit country codes.'
        };
        
        constraints['ProvinceOrStateType'] = {
            type: 'string',
            maxLength: 22,
            errorText: 'strings of up to 22 characters.'
        };
        
        constraints['PostalCodeType'] = {
            type: 'string',
            maxLength: 22,
            errorText: 'up to 22 uppercase characters or numerals.'
        };
        
        constraints['String35Type'] = {
            type: 'string',
            maxLength: 35,
            errorText: 'any string of up to 35 characters.'
        };
        
        constraints['Enum1To4Type'] = {
            type: 'string',
            enumeration: ['1', '2', '3', '4'],
            errorText: '1, 2, 3, or 4.'
        };
        
        constraints['TypeDFEEntityType'] = {
            type: 'string',
            enumeration: ['C', 'D', 'E', 'G', 'M', 'P'],
            errorText: 'C, D, E, G, M, or P.'
        };
        
        constraints['TypePensionBnftCodeType'] = {
            type: 'string',
            pattern: /^[1-3][A-Z]$/,
            errorText: '2-character codes where the first character is 1-3 and the second is A-Z.'
        };
        
        constraints['TypeWelfareBnftCodeType'] = {
            type: 'string',
            pattern: /^4[A-Z]$/,
            errorText: '2-character codes where the first character is 4 and the second is A-Z.'
        };
        
        constraints['Count3Type'] = {
            type: 'integer',
            minValue: 0,
            maxValue: 999,
            errorText: 'unsigned integers up to 999.'
        };
        
        constraints['Count4Type'] = {
            type: 'integer',
            minValue: 0,
            maxValue: 9999,
            errorText: 'unsigned integers up to 9999.'
        };
        
        constraints['Count8Type'] = {
            type: 'integer',
            minValue: 0,
            maxValue: 99999999,
            errorText: 'unsigned integers up to 99999999.'
        };
        
        constraints['M1RcptConfirmationCodeType'] = {
            type: 'string',
            pattern: /^[0-9]{12}$/,
            errorText: 'numeric strings of exactly 12 digits.'
        };
        
        constraints['FormYearType'] = {
            type: 'string',
            pattern: /^\d{4}$/,
            errorText: '4-digit year.'
        };
        
        constraints['VersionType'] = {
            type: 'string',
            pattern: /^\d{4}v\d{2}\.\d{2}$/,
            errorText: 'a string of the form 2024v01.00.'
        };
        
        return constraints;
    }

    /**
     * Get the generated blueprint
     */
    getBlueprint() {
        return this.blueprint;
    }

    /**
     * Save blueprint to JSON file
     */
    saveBlueprint(outputPath) {
        const json = JSON.stringify(this.blueprint, null, 2);
        fs.writeFileSync(outputPath, json, 'utf-8');
        console.log(`[SchemaBlueprint] Blueprint saved to ${outputPath}`);
    }

    /**
     * Load blueprint from JSON file
     */
    static loadBlueprint(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    }
}

/**
 * Generate schema blueprint from XSD directory
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<Object>} Generated blueprint
 */
export async function generateSchemaBlueprint(schemaDir) {
    const generator = new SchemaBlueprintGenerator();
    return await generator.initialize(schemaDir);
}

export { SchemaBlueprintGenerator };
export default SchemaBlueprintGenerator;
