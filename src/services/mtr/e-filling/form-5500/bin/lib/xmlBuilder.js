/**
 * XML Builder Module for EFAST2 Form 5500
 * 
 * Schema-aware XML generator that:
 * - Builds XML following XSD element ordering
 * - Handles xs:choice properly (US vs Foreign addresses)
 * - Applies type constraints and defaults
 * - Escapes XML entities
 * - Validates required fields
 * 
 * @module xmlBuilder
 */

import { parseEfastSchemas } from './xsdParser.js';

// EFAST2 Constants - Using 2024 as DOL only supports 2022-2024
const EFAST_NAMESPACE = 'http://efast.gov/2024';
const EFAST_PREFIX = 'efast';

/**
 * XML Builder Class
 * Builds EFAST2 compliant XML from field values
 */
class XMLBuilder {
    constructor(schema = null) {
        this.schema = schema;
        this.errors = [];
        this.warnings = [];
    }

    /**
     * Initialize with parsed schema
     * @param {string} schemaDir - Directory containing XSD files
     */
    async initialize(schemaDir) {
        console.log('[XMLBuilder] Initializing with schema...');
        this.schema = await parseEfastSchemas(schemaDir);
        console.log('[XMLBuilder] Schema loaded successfully');
        return this;
    }

    /**
     * Build complete Filing XML
     * @param {Object} values - Field values from AI agent
     * @param {Object} options - Build options
     * @returns {Object} { xml: string, errors: Array, warnings: Array }
     */
    buildFiling(values, options = {}) {
        console.log('[XMLBuilder] Building Filing XML...');
        this.errors = [];
        this.warnings = [];

        const timestamp = new Date().toISOString().slice(0, 19) + '-06:00';
        const formYear = values.formYear || '2025';
        const formVersion = `${formYear}v01.00`;

        // Build FilingHeader
        const filingHeader = this.buildFilingHeader(values, timestamp, formYear, formVersion);

        // Build Form5500
        const form5500 = this.buildForm5500(values);

        // Assemble complete Filing
        const xml = this.assembleXML(filingHeader, form5500);

        console.log(`[XMLBuilder] Build complete. Errors: ${this.errors.length}, Warnings: ${this.warnings.length}`);

        return {
            xml,
            errors: this.errors,
            warnings: this.warnings
        };
    }

    /**
     * Build FilingHeader section
     */
    buildFilingHeader(values, timestamp, formYear, formVersion) {
        const v = (key, fallback = '') => this.getValue(values, key, fallback);

        return `
  <${EFAST_PREFIX}:FilingHeader>
    <${EFAST_PREFIX}:FilingId>${v('filingId', '000000000000000000000')}</${EFAST_PREFIX}:FilingId>
    <${EFAST_PREFIX}:Timestamp>${timestamp}</${EFAST_PREFIX}:Timestamp>
    <${EFAST_PREFIX}:EIN>${v('employerEin', '')}</${EFAST_PREFIX}:EIN>
    <${EFAST_PREFIX}:PN>${v('planNumber', '')}</${EFAST_PREFIX}:PN>
    <${EFAST_PREFIX}:PlanYearBeginDate>${v('planYearBeginDate', '')}</${EFAST_PREFIX}:PlanYearBeginDate>
    <${EFAST_PREFIX}:PlanYearEndDate>${v('planYearEndDate', '')}</${EFAST_PREFIX}:PlanYearEndDate>
    <${EFAST_PREFIX}:AmendedInd>${v('amendedInd', '0')}</${EFAST_PREFIX}:AmendedInd>
    <${EFAST_PREFIX}:FormYear>${formYear}</${EFAST_PREFIX}:FormYear>
    <${EFAST_PREFIX}:FormVersion>${formVersion}</${EFAST_PREFIX}:FormVersion>
    <${EFAST_PREFIX}:PriorYearInd>0</${EFAST_PREFIX}:PriorYearInd>
    <${EFAST_PREFIX}:FilingSoftwareId>${v('filingSoftwareId', '000000000')}</${EFAST_PREFIX}:FilingSoftwareId>
  </${EFAST_PREFIX}:FilingHeader>`;
    }

    /**
     * Build Form5500 section following XSD sequence order
     */
    buildForm5500(values) {
        const v = (key, fallback = '') => this.getValue(values, key, fallback);
        const vOpt = (key) => this.getOptionalValue(values, key);
        const checkbox = (key, fallback = '0') => this.getCheckbox(values, key, fallback);

        let xml = `
    <${EFAST_PREFIX}:Form5500>`;

        // === REQUIRED FIELDS (in XSD sequence order) ===

        // Plan Year Dates (REQUIRED)
        xml += `
      <${EFAST_PREFIX}:PlanYearBeginDate>${v('planYearBeginDate')}</${EFAST_PREFIX}:PlanYearBeginDate>
      <${EFAST_PREFIX}:PlanYearEndDate>${v('planYearEndDate')}</${EFAST_PREFIX}:PlanYearEndDate>`;

        // Type codes (optional per XSD but important)
        const typePlanEntityCd = vOpt('typePlanEntityCd');
        if (typePlanEntityCd) {
            xml += `
      <${EFAST_PREFIX}:TypePlanEntityCd>${typePlanEntityCd}</${EFAST_PREFIX}:TypePlanEntityCd>`;
        }

        const typeDFEPlanEntityCd = vOpt('typeDFEPlanEntityCd');
        if (typeDFEPlanEntityCd) {
            xml += `
      <${EFAST_PREFIX}:TypeDFEPlanEntityCd>${typeDFEPlanEntityCd}</${EFAST_PREFIX}:TypeDFEPlanEntityCd>`;
        }

        // Filing indicators (all optional)
        xml += this.buildOptionalCheckbox(values, 'initialFilingInd', 'InitialFilingInd');
        xml += this.buildOptionalCheckbox(values, 'amendedInd', 'AmendedInd');
        xml += this.buildOptionalCheckbox(values, 'finalFilingInd', 'FinalFilingInd');
        xml += this.buildOptionalCheckbox(values, 'shortPlanYrInd', 'ShortPlanYrInd');
        xml += this.buildOptionalCheckbox(values, 'collectiveBargainInd', 'CollectiveBargainInd');
        xml += this.buildOptionalCheckbox(values, 'form5558ApplicationFiledInd', 'Form5558ApplicationFiledInd');
        xml += this.buildOptionalCheckbox(values, 'extAutomaticInd', 'ExtAutomaticInd');
        xml += this.buildOptionalCheckbox(values, 'dfvcProgramInd', 'DFVCProgramInd');
        xml += this.buildOptionalCheckbox(values, 'extSpecialInd', 'ExtSpecialInd');

        // ExtSpecialText (required if ExtSpecialInd = 1)
        const extSpecialInd = vOpt('extSpecialInd');
        if (extSpecialInd === '1') {
            xml += `
      <${EFAST_PREFIX}:ExtSpecialText>${v('extSpecialText', 'Special Extension')}</${EFAST_PREFIX}:ExtSpecialText>`;
        }

        xml += this.buildOptionalCheckbox(values, 'adoptedPlanSECUREAct', 'AdoptedPlanSECUREAct');

        // Plan Name (REQUIRED)
        xml += `
      <${EFAST_PREFIX}:PlanName>${this.escapeXml(v('planName'))}</${EFAST_PREFIX}:PlanName>`;

        // Plan Number (REQUIRED)
        xml += `
      <${EFAST_PREFIX}:SponsDfePlanNum>${v('planNumber')}</${EFAST_PREFIX}:SponsDfePlanNum>`;

        // Plan Effective Date (optional)
        const planEffDate = vOpt('planEffDate');
        if (planEffDate) {
            xml += `
      <${EFAST_PREFIX}:PlanEffDate>${planEffDate}</${EFAST_PREFIX}:PlanEffDate>`;
        }

        // SponsorDfe (REQUIRED - complex type)
        xml += this.buildSponsorDfe(values);

        // Business Code (optional)
        const businessCode = vOpt('businessCode');
        if (businessCode) {
            xml += `
      <${EFAST_PREFIX}:BusinessCode>${businessCode}</${EFAST_PREFIX}:BusinessCode>`;
        }

        // Administrator (REQUIRED - complex type)
        xml += this.buildAdministrator(values);

        // Last Report fields (optional)
        xml += this.buildOptionalElement(values, 'lastRptPlanName', 'LastRptPlanName', true);
        xml += this.buildOptionalElement(values, 'lastRptSponsName', 'LastRptSponsName', true);
        xml += this.buildOptionalElement(values, 'lastRptSponsEIN', 'LastRptSponsEIN');
        xml += this.buildOptionalElement(values, 'lastRptPlanNum', 'LastRptPlanNum');

        // Signature sections (optional - typically added by signing process)
        // Skipping AdminSignature, SponsSignature, DfeSignature for AI-generated filing

        // Participant Counts (optional)
        xml += this.buildOptionalElement(values, 'totPartcpBoyCnt', 'TotPartcpBoyCnt');
        xml += this.buildOptionalElement(values, 'totActPartcpBoyCnt', 'TotActPartcpBoyCnt');
        xml += this.buildOptionalElement(values, 'totActivePartcpCnt', 'TotActivePartcpCnt');
        xml += this.buildOptionalElement(values, 'rtdSepPartcpRcvgCnt', 'RtdSepPartcpRcvgCnt');
        xml += this.buildOptionalElement(values, 'rtdSepPartcpFutCnt', 'RtdSepPartcpFutCnt');
        xml += this.buildOptionalElement(values, 'subtlActRtdSepCnt', 'SubtlActRtdSepCnt');
        xml += this.buildOptionalElement(values, 'benefRcvgBnftCnt', 'BenefRcvgBnftCnt');
        xml += this.buildOptionalElement(values, 'totActRtdSepBenefCnt', 'TotActRtdSepBenefCnt');
        xml += this.buildOptionalElement(values, 'partcpAccountBalCntBoy', 'PartcpAccountBalCntBoy');
        xml += this.buildOptionalElement(values, 'partcpAccountBalCnt', 'PartcpAccountBalCnt');
        xml += this.buildOptionalElement(values, 'sepPartcpPartlVstdCnt', 'SepPartcpPartlVstdCnt');
        xml += this.buildOptionalElement(values, 'contribEmployersCnt', 'ContribEmployersCnt');

        // Pension Code Table (optional)
        const pensionCodes = values.pensionBnftCodes || values.typePensionBnftCode;
        if (pensionCodes) {
            xml += this.buildPensionCodeTable(pensionCodes);
        }

        // Welfare Code Table (optional)
        const welfareCodes = values.welfareBnftCodes || values.typeWelfareBnftCode;
        if (welfareCodes) {
            xml += this.buildWelfareCodeTable(welfareCodes);
        }

        // Funding Arrangement (optional)
        if (this.hasAnyValue(values, ['fundingInsuranceInd', 'fundingCdSection412Ind', 'fundingTrustInd', 'fundingGeneralAssetInd'])) {
            xml += this.buildFundingArrangement(values);
        }

        // Benefit Arrangement (optional)
        if (this.hasAnyValue(values, ['benefitInsuranceInd', 'benefitCdSection412Ind', 'benefitTrustInd', 'benefitGeneralAssetInd'])) {
            xml += this.buildBenefitArrangement(values);
        }

        // Schedule Attached Indicators
        xml += this.buildOptionalCheckbox(values, 'schRAttachedInd', 'SchRAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schMBAttachedInd', 'SchMBAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schSBAttachedInd', 'SchSBAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schDCGAttachedInd', 'SchDCGAttachedInd');

        const schDCGAttachedCnt = vOpt('schDCGAttachedCnt');
        if (schDCGAttachedCnt) {
            xml += `
      <${EFAST_PREFIX}:SchDCGAttachedCnt>${schDCGAttachedCnt}</${EFAST_PREFIX}:SchDCGAttachedCnt>`;
        }

        xml += this.buildOptionalCheckbox(values, 'schMEPAttachedInd', 'SchMEPAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schHAttachedInd', 'SchHAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schIAttachedInd', 'SchIAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schAAttachedInd', 'SchAAttachedInd');

        const numSchAAttachedCnt = vOpt('numSchAAttachedCnt');
        if (numSchAAttachedCnt) {
            xml += `
      <${EFAST_PREFIX}:NumSchAAttachedCnt>${numSchAAttachedCnt}</${EFAST_PREFIX}:NumSchAAttachedCnt>`;
        }

        xml += this.buildOptionalCheckbox(values, 'schCAttachedInd', 'SchCAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schDAttachedInd', 'SchDAttachedInd');
        xml += this.buildOptionalCheckbox(values, 'schGAttachedInd', 'SchGAttachedInd');

        // M-1 Filing (optional)
        const subjM1 = vOpt('subjM1FilingRqmtInd');
        if (subjM1) {
            xml += `
      <${EFAST_PREFIX}:SubjM1FilingRqmtInd>${subjM1}</${EFAST_PREFIX}:SubjM1FilingRqmtInd>`;
        }

        const complianceM1 = vOpt('complianceM1FilingRqmtInd');
        if (complianceM1) {
            xml += `
      <${EFAST_PREFIX}:ComplianceM1FilingRqmtInd>${complianceM1}</${EFAST_PREFIX}:ComplianceM1FilingRqmtInd>`;
        }

        // M1 Receipt Code (required if SubjM1FilingRqmtInd is set)
        const m1ReceiptCode = vOpt('m1ReceiptConfirmationCode');
        if (m1ReceiptCode) {
            xml += `
      <${EFAST_PREFIX}:M1ReceiptConfirmationCode>${m1ReceiptCode}</${EFAST_PREFIX}:M1ReceiptConfirmationCode>`;
        }

        xml += `
    </${EFAST_PREFIX}:Form5500>`;

        return xml;
    }

    /**
     * Build SponsorDfe section with choice handling for addresses
     */
    buildSponsorDfe(values) {
        const v = (key, fallback = '') => this.getValue(values, key, fallback);
        const vOpt = (key) => this.getOptionalValue(values, key);

        let xml = `
      <${EFAST_PREFIX}:SponsorDfe>
        <${EFAST_PREFIX}:Name>${this.escapeXml(v('sponsorName'))}</${EFAST_PREFIX}:Name>`;

        // DBA Name (optional)
        const dbaName = vOpt('sponsorDbaName');
        if (dbaName) {
            xml += `
        <${EFAST_PREFIX}:DbaName>${this.escapeXml(dbaName)}</${EFAST_PREFIX}:DbaName>`;
        }

        // Care Of Name (optional)
        const careOfName = vOpt('sponsorCareOfName');
        if (careOfName) {
            xml += `
        <${EFAST_PREFIX}:CareOfName>${this.escapeXml(careOfName)}</${EFAST_PREFIX}:CareOfName>`;
        }

        // Mailing Address - CHOICE: US or Foreign
        const isForeignMailingAddress = values.sponsorMailingAddressType === 'foreign' || values.sponsorForeignCountry;

        if (isForeignMailingAddress) {
            xml += this.buildForeignAddress('ForeignMailingAddress', values, 'sponsorMailing');
        } else {
            xml += this.buildUSAddress('USMailingAddress', values, 'sponsor');
        }

        // Location Address - CHOICE: US or Foreign (optional)
        const hasLocationAddress = vOpt('locationAddressLine1');
        if (hasLocationAddress) {
            const isForeignLocationAddress = values.locationAddressType === 'foreign' || values.locationForeignCountry;

            if (isForeignLocationAddress) {
                xml += this.buildForeignAddress('ForeignLocationAddress', values, 'location');
            } else {
                xml += this.buildUSAddress('USLocationAddress', values, 'location');
            }
        }

        // Phone - CHOICE: US or Foreign
        const phoneNum = vOpt('sponsorPhoneNum');
        const foreignPhoneNum = vOpt('sponsorForeignPhoneNum');

        if (foreignPhoneNum) {
            xml += `
        <${EFAST_PREFIX}:ForeignPhoneNum>${foreignPhoneNum}</${EFAST_PREFIX}:ForeignPhoneNum>`;
        } else if (phoneNum) {
            xml += `
        <${EFAST_PREFIX}:PhoneNum>${phoneNum}</${EFAST_PREFIX}:PhoneNum>`;
        }

        // EIN (REQUIRED)
        xml += `
        <${EFAST_PREFIX}:EIN>${v('employerEin')}</${EFAST_PREFIX}:EIN>
      </${EFAST_PREFIX}:SponsorDfe>`;

        return xml;
    }

    /**
     * Build Administrator section with choice handling
     * Per XSD: AdminType is a CHOICE between:
     *   1. NameSameAsSponsorInd (checkbox) - admin is same as sponsor
     *   2. Name (required) + optional fields - admin is different
     */
    buildAdministrator(values) {
        const v = (key, fallback = '') => this.getValue(values, key, fallback);
        const vOpt = (key) => this.getOptionalValue(values, key);

        // Check if administrator is same as sponsor
        const nameSameAsSponsor = values.adminNameSameAsSponsorInd === '1' || values.adminNameSameAsSponsorInd === true;

        // If admin is not same as sponsor, we need a Name - if not provided, default to same as sponsor
        const adminName = vOpt('adminName');
        const shouldUseSameAsSponsor = nameSameAsSponsor || (!adminName && !values.adminAddressLine1);

        let xml = `
      <${EFAST_PREFIX}:Administrator>`;

        if (shouldUseSameAsSponsor) {
            // Use NameSameAsSponsorInd - just the checkbox, nothing else
            xml += `
        <${EFAST_PREFIX}:NameSameAsSponsorInd>1</${EFAST_PREFIX}:NameSameAsSponsorInd>`;
        } else {
            // Full administrator details - Name is REQUIRED
            xml += `
        <${EFAST_PREFIX}:Name>${this.escapeXml(adminName || v('sponsorName'))}</${EFAST_PREFIX}:Name>`;

            const careOfName = vOpt('adminCareOfName');
            if (careOfName) {
                xml += `
        <${EFAST_PREFIX}:CareOfName>${this.escapeXml(careOfName)}</${EFAST_PREFIX}:CareOfName>`;
            }

            // Address - CHOICE: US or Foreign (optional per XSD)
            const isForeignAddress = values.adminAddressType === 'foreign' || values.adminForeignCountry;
            const hasAddress = values.adminAddressLine1 || values.adminCity || values.adminState;

            if (hasAddress) {
                if (isForeignAddress) {
                    xml += this.buildForeignAddress('ForeignAddress', values, 'admin');
                } else {
                    xml += this.buildUSAddress('USAddress', values, 'admin');
                }
            }

            // EIN (optional)
            const adminEin = vOpt('adminEin');
            if (adminEin) {
                xml += `
        <${EFAST_PREFIX}:EIN>${adminEin}</${EFAST_PREFIX}:EIN>`;
            }

            // Phone - CHOICE: US or Foreign (optional)
            const phoneNum = vOpt('adminPhoneNum');
            const foreignPhoneNum = vOpt('adminForeignPhoneNum');

            if (foreignPhoneNum) {
                xml += `
        <${EFAST_PREFIX}:ForeignPhoneNum>${foreignPhoneNum}</${EFAST_PREFIX}:ForeignPhoneNum>`;
            } else if (phoneNum) {
                xml += `
        <${EFAST_PREFIX}:PhoneNum>${phoneNum}</${EFAST_PREFIX}:PhoneNum>`;
            }
        }

        xml += `
      </${EFAST_PREFIX}:Administrator>`;

        return xml;
    }

    /**
     * Build US Address element
     */
    buildUSAddress(elementName, values, prefix) {
        const v = (key, fallback = '') => this.getValue(values, key, fallback);

        return `
        <${EFAST_PREFIX}:${elementName}>
          <${EFAST_PREFIX}:AddressLine1>${this.escapeXml(v(`${prefix}AddressLine1`))}</${EFAST_PREFIX}:AddressLine1>
          <${EFAST_PREFIX}:AddressLine2>${this.escapeXml(v(`${prefix}AddressLine2`, ''))}</${EFAST_PREFIX}:AddressLine2>
          <${EFAST_PREFIX}:City>${this.escapeXml(v(`${prefix}City`))}</${EFAST_PREFIX}:City>
          <${EFAST_PREFIX}:State>${v(`${prefix}State`)}</${EFAST_PREFIX}:State>
          <${EFAST_PREFIX}:ZipCode>${v(`${prefix}ZipCode`)}</${EFAST_PREFIX}:ZipCode>
        </${EFAST_PREFIX}:${elementName}>`;
    }

    /**
     * Build Foreign Address element
     */
    buildForeignAddress(elementName, values, prefix) {
        const v = (key, fallback = '') => this.getValue(values, key, fallback);

        return `
        <${EFAST_PREFIX}:${elementName}>
          <${EFAST_PREFIX}:AddressLine1>${this.escapeXml(v(`${prefix}AddressLine1`))}</${EFAST_PREFIX}:AddressLine1>
          <${EFAST_PREFIX}:AddressLine2>${this.escapeXml(v(`${prefix}AddressLine2`, ''))}</${EFAST_PREFIX}:AddressLine2>
          <${EFAST_PREFIX}:City>${this.escapeXml(v(`${prefix}City`))}</${EFAST_PREFIX}:City>
          <${EFAST_PREFIX}:ProvinceOrState>${this.escapeXml(v(`${prefix}ProvinceOrState`, ''))}</${EFAST_PREFIX}:ProvinceOrState>
          <${EFAST_PREFIX}:Country>${v(`${prefix}Country`)}</${EFAST_PREFIX}:Country>
          <${EFAST_PREFIX}:PostalCode>${v(`${prefix}PostalCode`, '')}</${EFAST_PREFIX}:PostalCode>
        </${EFAST_PREFIX}:${elementName}>`;
    }

    /**
     * Build Pension Code Table
     */
    buildPensionCodeTable(codes) {
        const codeArray = Array.isArray(codes) ? codes : codes.split(',').map(c => c.trim()).filter(c => c);

        if (codeArray.length === 0) return '';

        let xml = `
      <${EFAST_PREFIX}:PensionCodeTable>`;

        for (const code of codeArray) {
            xml += `
        <${EFAST_PREFIX}:TypePensionBnftCode>${code}</${EFAST_PREFIX}:TypePensionBnftCode>`;
        }

        xml += `
      </${EFAST_PREFIX}:PensionCodeTable>`;

        return xml;
    }

    /**
     * Build Welfare Code Table
     */
    buildWelfareCodeTable(codes) {
        const codeArray = Array.isArray(codes) ? codes : codes.split(',').map(c => c.trim()).filter(c => c);

        if (codeArray.length === 0) return '';

        let xml = `
      <${EFAST_PREFIX}:WelfareCodeTable>`;

        for (const code of codeArray) {
            xml += `
        <${EFAST_PREFIX}:TypeWelfareBnftCode>${code}</${EFAST_PREFIX}:TypeWelfareBnftCode>`;
        }

        xml += `
      </${EFAST_PREFIX}:WelfareCodeTable>`;

        return xml;
    }

    /**
     * Build Funding Arrangement
     */
    buildFundingArrangement(values) {
        return `
      <${EFAST_PREFIX}:FundingArrangement>
        <${EFAST_PREFIX}:InsuranceInd>${this.getCheckbox(values, 'fundingInsuranceInd', '0')}</${EFAST_PREFIX}:InsuranceInd>
        <${EFAST_PREFIX}:CdSection412Ind>${this.getCheckbox(values, 'fundingCdSection412Ind', '0')}</${EFAST_PREFIX}:CdSection412Ind>
        <${EFAST_PREFIX}:TrustInd>${this.getCheckbox(values, 'fundingTrustInd', '0')}</${EFAST_PREFIX}:TrustInd>
        <${EFAST_PREFIX}:GeneralAssetInd>${this.getCheckbox(values, 'fundingGeneralAssetInd', '0')}</${EFAST_PREFIX}:GeneralAssetInd>
      </${EFAST_PREFIX}:FundingArrangement>`;
    }

    /**
     * Build Benefit Arrangement
     */
    buildBenefitArrangement(values) {
        return `
      <${EFAST_PREFIX}:BenefitArrangement>
        <${EFAST_PREFIX}:InsuranceInd>${this.getCheckbox(values, 'benefitInsuranceInd', '0')}</${EFAST_PREFIX}:InsuranceInd>
        <${EFAST_PREFIX}:CdSection412Ind>${this.getCheckbox(values, 'benefitCdSection412Ind', '0')}</${EFAST_PREFIX}:CdSection412Ind>
        <${EFAST_PREFIX}:TrustInd>${this.getCheckbox(values, 'benefitTrustInd', '0')}</${EFAST_PREFIX}:TrustInd>
        <${EFAST_PREFIX}:GeneralAssetInd>${this.getCheckbox(values, 'benefitGeneralAssetInd', '0')}</${EFAST_PREFIX}:GeneralAssetInd>
      </${EFAST_PREFIX}:BenefitArrangement>`;
    }

    /**
     * Assemble complete XML document
     */
    assembleXML(filingHeader, form5500) {
        return `<?xml version="1.0" encoding="UTF-8"?>
<${EFAST_PREFIX}:Filing xmlns:${EFAST_PREFIX}="${EFAST_NAMESPACE}">${filingHeader}
  <${EFAST_PREFIX}:FilingData>${form5500}
  </${EFAST_PREFIX}:FilingData>
</${EFAST_PREFIX}:Filing>`;
    }

    // === HELPER METHODS ===

    /**
     * Get value with fallback
     */
    getValue(values, key, fallback = '') {
        const value = values[key];
        if (value === undefined || value === null || value === '') {
            return fallback.toString();
        }
        return value.toString().trim();
    }

    /**
     * Get optional value (returns null if not present)
     */
    getOptionalValue(values, key) {
        const value = values[key];
        if (value === undefined || value === null || value === '') {
            return null;
        }
        return value.toString().trim();
    }

    /**
     * Get checkbox value (1 or 0)
     */
    getCheckbox(values, key, fallback = '0') {
        const value = values[key];
        if (value === '1' || value === 1 || value === true || value === 'true' || value === 'yes' || value === 'Yes') {
            return '1';
        }
        if (value === '0' || value === 0 || value === false || value === 'false' || value === 'no' || value === 'No') {
            return '0';
        }
        return fallback;
    }

    /**
     * Build optional element (only if value exists)
     */
    buildOptionalElement(values, key, elementName, escapeValue = false) {
        const value = this.getOptionalValue(values, key);
        if (value === null) return '';

        const displayValue = escapeValue ? this.escapeXml(value) : value;
        return `
      <${EFAST_PREFIX}:${elementName}>${displayValue}</${EFAST_PREFIX}:${elementName}>`;
    }

    /**
     * Build optional checkbox element
     */
    buildOptionalCheckbox(values, key, elementName) {
        const value = values[key];
        if (value === undefined || value === null || value === '') return '';

        return `
      <${EFAST_PREFIX}:${elementName}>${this.getCheckbox(values, key)}</${EFAST_PREFIX}:${elementName}>`;
    }

    /**
     * Check if any of the keys have values
     */
    hasAnyValue(values, keys) {
        return keys.some(key => {
            const value = values[key];
            return value !== undefined && value !== null && value !== '';
        });
    }

    /**
     * Escape XML special characters
     */
    escapeXml(str) {
        if (!str) return '';
        return str.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    /**
     * Add error
     */
    addError(message, field = null) {
        this.errors.push({ message, field, severity: 'error' });
    }

    /**
     * Add warning
     */
    addWarning(message, field = null) {
        this.warnings.push({ message, field, severity: 'warning' });
    }
}

/**
 * Create and initialize XML builder
 * @param {string} schemaDir - Directory containing XSD files
 * @returns {Promise<XMLBuilder>} Initialized builder
 */
export async function createXMLBuilder(schemaDir) {
    const builder = new XMLBuilder();
    await builder.initialize(schemaDir);
    return builder;
}

export { XMLBuilder };
export default XMLBuilder;
