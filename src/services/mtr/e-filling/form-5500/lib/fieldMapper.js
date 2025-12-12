/**
 * Field Mapper Module for EFAST2 Form 5500
 * 
 * Maps AI-generated field IDs to XSD element paths and provides:
 * - Complete field definitions with types and constraints
 * - Dynamic context generation for AI agents
 * - Value transformation and normalization
 * 
 * @module fieldMapper
 */

/**
 * Complete Form 5500 field definitions
 * Maps user-friendly field IDs to XSD paths, types, and constraints
 */
export const FORM5500_FIELDS = {
    // ============================================
    // FILING HEADER FIELDS
    // ============================================
    filingId: {
        xsdPath: 'FilingHeader/FilingId',
        type: 'string',
        maxLength: 21,
        required: true,
        description: 'Unique filing identifier (21 characters)',
        default: '000000000000000000000'
    },
    formYear: {
        xsdPath: 'FilingHeader/FormYear',
        type: 'string',
        pattern: /^\d{4}$/,
        required: true,
        description: 'Form year (4 digits)',
        default: '2024'
    },
    filingSoftwareId: {
        xsdPath: 'FilingHeader/FilingSoftwareId',
        type: 'string',
        maxLength: 9,
        required: true,
        description: 'Software ID (9 characters)',
        default: '000000000'
    },

    // ============================================
    // PART 1 - PLAN YEAR AND IDENTIFICATION
    // ============================================
    planYearBeginDate: {
        xsdPath: 'Form5500/PlanYearBeginDate',
        type: 'date',
        format: 'YYYY-MM-DD',
        required: true,
        description: 'Plan year beginning date (YYYY-MM-DD format)'
    },
    planYearEndDate: {
        xsdPath: 'Form5500/PlanYearEndDate',
        type: 'date',
        format: 'YYYY-MM-DD',
        required: true,
        description: 'Plan year ending date (YYYY-MM-DD format)'
    },
    typePlanEntityCd: {
        xsdPath: 'Form5500/TypePlanEntityCd',
        type: 'enum',
        values: ['1', '2', '3', '4'],
        valueDescriptions: {
            '1': 'Multiemployer plan',
            '2': 'Single-employer plan',
            '3': 'Multiple-employer plan (other)',
            '4': 'DFE (Direct Filing Entity)'
        },
        required: false,
        description: 'Type of plan entity code (1-4)'
    },
    typeDFEPlanEntityCd: {
        xsdPath: 'Form5500/TypeDFEPlanEntityCd',
        type: 'enum',
        values: ['C', 'D', 'E', 'G', 'M', 'P'],
        valueDescriptions: {
            'C': 'Common/Collective Trust (CCT)',
            'D': 'Pooled Separate Account (PSA)',
            'E': '103-12 Investment Entity',
            'G': 'Group Insurance Arrangement (GIA)',
            'M': 'Master Trust Investment Account (MTIA)',
            'P': 'Pooled Employer Plan (PEP)'
        },
        required: false,
        conditionalRequired: 'Required if typePlanEntityCd is 4',
        description: 'DFE type code (required if plan type is DFE)'
    },

    // Filing Status Indicators
    initialFilingInd: {
        xsdPath: 'Form5500/InitialFilingInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Check if this is the first filing for this plan (1=Yes, 0=No)'
    },
    amendedInd: {
        xsdPath: 'Form5500/AmendedInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Check if this is an amended filing (1=Yes, 0=No)'
    },
    finalFilingInd: {
        xsdPath: 'Form5500/FinalFilingInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Check if this is the final filing for this plan (1=Yes, 0=No)'
    },
    shortPlanYrInd: {
        xsdPath: 'Form5500/ShortPlanYrInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Check if this is a short plan year (1=Yes, 0=No)'
    },

    // Other Part 1 Indicators
    collectiveBargainInd: {
        xsdPath: 'Form5500/CollectiveBargainInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Is this a collectively bargained plan? (1=Yes, 0=No)'
    },
    form5558ApplicationFiledInd: {
        xsdPath: 'Form5500/Form5558ApplicationFiledInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Was Form 5558 extension application filed? (1=Yes, 0=No)'
    },
    extAutomaticInd: {
        xsdPath: 'Form5500/ExtAutomaticInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Filing under automatic extension? (1=Yes, 0=No)'
    },
    dfvcProgramInd: {
        xsdPath: 'Form5500/DFVCProgramInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Filing under DFVC Program? (1=Yes, 0=No)'
    },
    extSpecialInd: {
        xsdPath: 'Form5500/ExtSpecialInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Filing under special extension? (1=Yes, 0=No)'
    },
    extSpecialText: {
        xsdPath: 'Form5500/ExtSpecialText',
        type: 'string',
        maxLength: 35,
        required: false,
        conditionalRequired: 'Required if extSpecialInd is 1',
        description: 'Special extension description (max 35 chars)'
    },
    adoptedPlanSECUREAct: {
        xsdPath: 'Form5500/AdoptedPlanSECUREAct',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Plan retroactively adopted under SECURE Act? (1=Yes, 0=No)'
    },

    // ============================================
    // PART 2 - PLAN SPONSOR INFORMATION
    // ============================================
    planName: {
        xsdPath: 'Form5500/PlanName',
        type: 'string',
        maxLength: 140,
        required: true,
        description: 'Full legal name of the plan'
    },
    planNumber: {
        xsdPath: 'Form5500/SponsDfePlanNum',
        type: 'string',
        pattern: /^\d{3}$/,
        required: true,
        description: 'Three-digit plan number (e.g., 001, 002)'
    },
    planEffDate: {
        xsdPath: 'Form5500/PlanEffDate',
        type: 'date',
        format: 'YYYY-MM-DD',
        required: false,
        description: 'Plan effective date (YYYY-MM-DD format)'
    },

    // Sponsor Information
    sponsorName: {
        xsdPath: 'Form5500/SponsorDfe/Name',
        type: 'string',
        maxLength: 70,
        required: true,
        description: 'Full legal name of the plan sponsor/employer'
    },
    sponsorDbaName: {
        xsdPath: 'Form5500/SponsorDfe/DbaName',
        type: 'string',
        maxLength: 70,
        required: false,
        description: 'Sponsor doing business as (DBA) name'
    },
    sponsorCareOfName: {
        xsdPath: 'Form5500/SponsorDfe/CareOfName',
        type: 'string',
        maxLength: 70,
        required: false,
        description: 'Sponsor care of (c/o) name'
    },

    // Sponsor Address (US)
    sponsorAddressLine1: {
        xsdPath: 'Form5500/SponsorDfe/USMailingAddress/AddressLine1',
        type: 'string',
        maxLength: 35,
        required: true,
        description: 'Sponsor mailing address line 1'
    },
    sponsorAddressLine2: {
        xsdPath: 'Form5500/SponsorDfe/USMailingAddress/AddressLine2',
        type: 'string',
        maxLength: 35,
        required: false,
        description: 'Sponsor mailing address line 2'
    },
    sponsorCity: {
        xsdPath: 'Form5500/SponsorDfe/USMailingAddress/City',
        type: 'string',
        maxLength: 22,
        required: true,
        description: 'Sponsor city'
    },
    sponsorState: {
        xsdPath: 'Form5500/SponsorDfe/USMailingAddress/State',
        type: 'enum',
        pattern: /^[A-Z]{2}$/,
        required: true,
        description: 'Sponsor state (2-letter code, e.g., CA, NY, TX)'
    },
    sponsorZipCode: {
        xsdPath: 'Form5500/SponsorDfe/USMailingAddress/ZipCode',
        type: 'string',
        pattern: /^\d{5}(-\d{4})?$/,
        required: true,
        description: 'Sponsor ZIP code (5 digits or 5+4 format)'
    },

    // Location Address
    locationAddressLine1: {
        xsdPath: 'Form5500/SponsorDfe/USLocationAddress/AddressLine1',
        type: 'string',
        maxLength: 35,
        required: false,
        description: 'Location address line 1 (if different from mailing)'
    },
    locationAddressLine2: {
        xsdPath: 'Form5500/SponsorDfe/USLocationAddress/AddressLine2',
        type: 'string',
        maxLength: 35,
        required: false,
        description: 'Location address line 2'
    },
    locationCity: {
        xsdPath: 'Form5500/SponsorDfe/USLocationAddress/City',
        type: 'string',
        maxLength: 22,
        required: false,
        description: 'Location city'
    },
    locationState: {
        xsdPath: 'Form5500/SponsorDfe/USLocationAddress/State',
        type: 'enum',
        pattern: /^[A-Z]{2}$/,
        required: false,
        description: 'Location state (2-letter code)'
    },
    locationZipCode: {
        xsdPath: 'Form5500/SponsorDfe/USLocationAddress/ZipCode',
        type: 'string',
        pattern: /^\d{5}(-\d{4})?$/,
        required: false,
        description: 'Location ZIP code'
    },

    // Sponsor Contact
    employerEin: {
        xsdPath: 'Form5500/SponsorDfe/EIN',
        type: 'string',
        pattern: /^\d{9}$/,
        required: true,
        description: 'Employer Identification Number (9 digits, no dashes)'
    },
    sponsorPhoneNum: {
        xsdPath: 'Form5500/SponsorDfe/PhoneNum',
        type: 'string',
        pattern: /^\d{10}$/,
        required: false,
        description: 'Sponsor phone number (10 digits, no formatting)'
    },
    sponsorForeignPhoneNum: {
        xsdPath: 'Form5500/SponsorDfe/ForeignPhoneNum',
        type: 'string',
        maxLength: 25,
        required: false,
        description: 'Sponsor foreign phone number (with country code)'
    },
    businessCode: {
        xsdPath: 'Form5500/BusinessCode',
        type: 'string',
        pattern: /^\d{6}$/,
        required: false,
        description: 'NAICS Business Code (6 digits)'
    },

    // ============================================
    // PART 3 - ADMINISTRATOR INFORMATION
    // ============================================
    adminNameSameAsSponsorInd: {
        xsdPath: 'Form5500/Administrator/NameSameAsSponsorInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Administrator same as sponsor? (1=Yes, 0=No)'
    },
    adminName: {
        xsdPath: 'Form5500/Administrator/Name',
        type: 'string',
        maxLength: 70,
        required: false,
        conditionalRequired: 'Required if adminNameSameAsSponsorInd is not 1',
        description: 'Administrator name (if different from sponsor)'
    },
    adminCareOfName: {
        xsdPath: 'Form5500/Administrator/CareOfName',
        type: 'string',
        maxLength: 70,
        required: false,
        description: 'Administrator care of (c/o) name'
    },
    adminAddressLine1: {
        xsdPath: 'Form5500/Administrator/USAddress/AddressLine1',
        type: 'string',
        maxLength: 35,
        required: false,
        description: 'Administrator address line 1'
    },
    adminAddressLine2: {
        xsdPath: 'Form5500/Administrator/USAddress/AddressLine2',
        type: 'string',
        maxLength: 35,
        required: false,
        description: 'Administrator address line 2'
    },
    adminCity: {
        xsdPath: 'Form5500/Administrator/USAddress/City',
        type: 'string',
        maxLength: 22,
        required: false,
        description: 'Administrator city'
    },
    adminState: {
        xsdPath: 'Form5500/Administrator/USAddress/State',
        type: 'enum',
        pattern: /^[A-Z]{2}$/,
        required: false,
        description: 'Administrator state (2-letter code)'
    },
    adminZipCode: {
        xsdPath: 'Form5500/Administrator/USAddress/ZipCode',
        type: 'string',
        pattern: /^\d{5}(-\d{4})?$/,
        required: false,
        description: 'Administrator ZIP code'
    },
    adminEin: {
        xsdPath: 'Form5500/Administrator/EIN',
        type: 'string',
        pattern: /^\d{9}$/,
        required: false,
        description: 'Administrator EIN (9 digits)'
    },
    adminPhoneNum: {
        xsdPath: 'Form5500/Administrator/PhoneNum',
        type: 'string',
        pattern: /^\d{10}$/,
        required: false,
        description: 'Administrator phone number (10 digits)'
    },

    // Last Report Information
    lastRptPlanName: {
        xsdPath: 'Form5500/LastRptPlanName',
        type: 'string',
        maxLength: 140,
        required: false,
        description: 'Plan name from last report (if changed)'
    },
    lastRptSponsName: {
        xsdPath: 'Form5500/LastRptSponsName',
        type: 'string',
        maxLength: 70,
        required: false,
        description: 'Sponsor name from last report (if changed)'
    },
    lastRptSponsEIN: {
        xsdPath: 'Form5500/LastRptSponsEIN',
        type: 'string',
        pattern: /^\d{9}$/,
        required: false,
        description: 'Sponsor EIN from last report (if changed)'
    },
    lastRptPlanNum: {
        xsdPath: 'Form5500/LastRptPlanNum',
        type: 'string',
        pattern: /^\d{3}$/,
        required: false,
        description: 'Plan number from last report (if changed)'
    },

    // ============================================
    // PART 4 - PARTICIPANT INFORMATION
    // ============================================
    totPartcpBoyCnt: {
        xsdPath: 'Form5500/TotPartcpBoyCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Total participants at beginning of plan year'
    },
    totActPartcpBoyCnt: {
        xsdPath: 'Form5500/TotActPartcpBoyCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Active participants at beginning of plan year'
    },
    totActivePartcpCnt: {
        xsdPath: 'Form5500/TotActivePartcpCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Active participants at end of plan year'
    },
    rtdSepPartcpRcvgCnt: {
        xsdPath: 'Form5500/RtdSepPartcpRcvgCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Retired/separated participants receiving benefits'
    },
    rtdSepPartcpFutCnt: {
        xsdPath: 'Form5500/RtdSepPartcpFutCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Retired/separated participants entitled to future benefits'
    },
    subtlActRtdSepCnt: {
        xsdPath: 'Form5500/SubtlActRtdSepCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Subtotal of active and retired/separated participants'
    },
    benefRcvgBnftCnt: {
        xsdPath: 'Form5500/BenefRcvgBnftCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Deceased participants beneficiaries receiving benefits'
    },
    totActRtdSepBenefCnt: {
        xsdPath: 'Form5500/TotActRtdSepBenefCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Total of all participant categories'
    },
    partcpAccountBalCntBoy: {
        xsdPath: 'Form5500/PartcpAccountBalCntBoy',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Participants with account balances at beginning of year'
    },
    partcpAccountBalCnt: {
        xsdPath: 'Form5500/PartcpAccountBalCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Participants with account balances at end of year'
    },
    sepPartcpPartlVstdCnt: {
        xsdPath: 'Form5500/SepPartcpPartlVstdCnt',
        type: 'integer',
        maxDigits: 8,
        required: false,
        description: 'Separated participants with partial vesting'
    },
    contribEmployersCnt: {
        xsdPath: 'Form5500/ContribEmployersCnt',
        type: 'integer',
        maxDigits: 4,
        required: false,
        description: 'Number of contributing employers'
    },

    // ============================================
    // PART 5 - PLAN CHARACTERISTICS
    // ============================================
    pensionBnftCodes: {
        xsdPath: 'Form5500/PensionCodeTable/TypePensionBnftCode',
        type: 'array',
        itemType: 'string',
        itemPattern: /^[123][A-Z]$/,
        maxItems: 20,
        required: true, // REQUIRED for pension plans
        description: 'Pension benefit codes - REQUIRED for ALL pension plans',
        validValues: ['1A', '1B', '1C', '1D', '1E', '1F', '1G', '1H', '1I', '1J', '1K', '1L', '1M', '1N',
                      '2A', '2B', '2C', '2D', '2E', '2F', '2G', '2H', '2I', '2J', '2K', '2L', '2M', '2N', '2O', '2P', '2Q', '2R', '2S', '2T',
                      '3A', '3B', '3C', '3D', '3E', '3F', '3G', '3H', '3I'],
        defaultValues: ['2E', '2F', '2T'], // Common 401(k) defaults
        valueDescriptions: {
            '2E': 'Profit-sharing plan',
            '2F': '401(k) feature',
            '2T': 'Target benefit plan',
            '1A': 'Defined benefit - pension',
            '1B': 'Defined benefit - cash balance',
            '2J': 'Money purchase pension'
        },
        aiGuidance: {
            extractionHint: 'Extract pension benefit codes from plan documents. For 401(k) plans use: ["2E", "2F", "2T"]. Look for plan type description in trust agreement or plan document.',
            example: ['2E', '2F', '2T'],
            commonPlanTypes: {
                '401(k) plan': ['2E', '2F', '2T'],
                '401(k) profit sharing': ['2E', '2F'],
                'defined benefit': ['1A'],
                'cash balance': ['1B'],
                'money purchase': ['2J']
            },
            required: 'CRITICAL: At least ONE pension code REQUIRED for pension plans. If not found in documents, default to 401(k) codes.',
            vectorStoreQuery: 'What type of pension plan is this? Look for 401(k), defined benefit, profit sharing, money purchase in plan document.'
        }
    },
    welfareBnftCodes: {
        xsdPath: 'Form5500/WelfareCodeTable/TypeWelfareBnftCode',
        type: 'array',
        itemType: 'string',
        itemPattern: /^4[A-Z]$/,
        maxItems: 20,
        required: false,
        description: 'Welfare benefit codes (e.g., 4A, 4B, 4C)',
        validValues: [
            '4A - Health (other than dental or vision)',
            '4B - Dental',
            '4C - Vision',
            '4D - Life insurance',
            '4E - Temporary disability',
            '4F - Long-term disability',
            '4G - Severance pay',
            '4H - Apprenticeship training',
            '4I - Scholarship fund',
            '4J - Prepaid legal',
            '4K - Death benefits (other than life insurance)',
            '4L - Vacation benefits',
            '4M - Supplemental unemployment',
            '4N - Housing assistance',
            '4O - Child care',
            '4P - HRA (Health Reimbursement Arrangement)',
            '4Q - HSA (Health Savings Account)',
            '4R - FSA (Flexible Spending Account)',
            '4S - Other'
        ]
    },

    // ============================================
    // PART 6 - FUNDING AND BENEFIT ARRANGEMENTS
    // ============================================
    fundingInsuranceInd: {
        xsdPath: 'Form5500/FundingArrangement/InsuranceInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Funding through insurance? (1=Yes, 0=No)'
    },
    fundingCdSection412Ind: {
        xsdPath: 'Form5500/FundingArrangement/CdSection412Ind',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Funding through Code Section 412(e)(3)? (1=Yes, 0=No)'
    },
    fundingTrustInd: {
        xsdPath: 'Form5500/FundingArrangement/TrustInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Funding through trust? (1=Yes, 0=No)'
    },
    fundingGeneralAssetInd: {
        xsdPath: 'Form5500/FundingArrangement/GeneralAssetInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Funding through general assets? (1=Yes, 0=No)'
    },
    benefitInsuranceInd: {
        xsdPath: 'Form5500/BenefitArrangement/InsuranceInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Benefits through insurance? (1=Yes, 0=No)'
    },
    benefitCdSection412Ind: {
        xsdPath: 'Form5500/BenefitArrangement/CdSection412Ind',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Benefits through Code Section 412(e)(3)? (1=Yes, 0=No)'
    },
    benefitTrustInd: {
        xsdPath: 'Form5500/BenefitArrangement/TrustInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Benefits through trust? (1=Yes, 0=No)'
    },
    benefitGeneralAssetInd: {
        xsdPath: 'Form5500/BenefitArrangement/GeneralAssetInd',
        type: 'checkbox',
        values: ['0', '1'],
        required: false,
        description: 'Benefits through general assets? (1=Yes, 0=No)'
    },

    // Schedule Indicators
    schRAttachedInd: { xsdPath: 'Form5500/SchRAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule R attached?' },
    schMBAttachedInd: { xsdPath: 'Form5500/SchMBAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule MB attached?' },
    schSBAttachedInd: { xsdPath: 'Form5500/SchSBAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule SB attached?' },
    schDCGAttachedInd: { xsdPath: 'Form5500/SchDCGAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule DCG attached?' },
    schDCGAttachedCnt: { xsdPath: 'Form5500/SchDCGAttachedCnt', type: 'integer', maxDigits: 3, description: 'Number of Schedule DCG attached' },
    schMEPAttachedInd: { xsdPath: 'Form5500/SchMEPAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule MEP attached?' },
    schHAttachedInd: { xsdPath: 'Form5500/SchHAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule H attached?' },
    schIAttachedInd: { xsdPath: 'Form5500/SchIAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule I attached?' },
    schAAttachedInd: { xsdPath: 'Form5500/SchAAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule A attached?' },
    numSchAAttachedCnt: { xsdPath: 'Form5500/NumSchAAttachedCnt', type: 'integer', maxDigits: 3, description: 'Number of Schedule A attached' },
    schCAttachedInd: { xsdPath: 'Form5500/SchCAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule C attached?' },
    schDAttachedInd: { xsdPath: 'Form5500/SchDAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule D attached?' },
    schGAttachedInd: { xsdPath: 'Form5500/SchGAttachedInd', type: 'checkbox', values: ['0', '1'], description: 'Schedule G attached?' },

    // ============================================
    // PART 7 - M-1 FILING
    // ============================================
    subjM1FilingRqmtInd: {
        xsdPath: 'Form5500/SubjM1FilingRqmtInd',
        type: 'enum',
        values: ['0', '1', '2'],
        valueDescriptions: {
            '0': 'Not applicable',
            '1': 'Yes',
            '2': 'No'
        },
        required: false,
        description: 'Subject to Form M-1 filing requirement?'
    },
    complianceM1FilingRqmtInd: {
        xsdPath: 'Form5500/ComplianceM1FilingRqmtInd',
        type: 'enum',
        values: ['0', '1', '2'],
        valueDescriptions: {
            '0': 'Not applicable',
            '1': 'Yes',
            '2': 'No'
        },
        required: false,
        description: 'In compliance with Form M-1 filing requirement?'
    },
    m1ReceiptConfirmationCode: {
        xsdPath: 'Form5500/M1ReceiptConfirmationCode',
        type: 'string',
        pattern: /^\d{12}$/,
        required: false,
        conditionalRequired: 'Required if subjM1FilingRqmtInd is 1',
        description: 'M-1 Receipt Confirmation Code (12 digits)'
    }
};

/**
 * Get field definition by ID
 * @param {string} fieldId - Field identifier
 * @returns {Object|null} Field definition
 */
export function getFieldDefinition(fieldId) {
    return FORM5500_FIELDS[fieldId] || null;
}

/**
 * Get all required fields
 * @returns {Array} Array of required field definitions
 */
export function getRequiredFields() {
    return Object.entries(FORM5500_FIELDS)
        .filter(([_, def]) => def.required)
        .map(([id, def]) => ({ id, ...def }));
}

/**
 * Generate AI context from field definitions
 * @returns {string} Formatted context for AI agent
 */
export function generateAIContext() {
    let context = `# Form 5500 E-Filing Field Definitions

This document contains all field definitions for EFAST2 Form 5500 e-filing.
Each field must be provided in the exact format specified.

## CRITICAL REQUIREMENTS

### Date Format
All dates must be in **YYYY-MM-DD** format (e.g., 2025-01-01)

### EIN Format
All EINs must be **9 digits with no dashes** (e.g., 123456789)

### Phone Format
US phone numbers must be **10 digits with no formatting** (e.g., 5551234567)

### Checkbox Values
All checkbox fields use: **1 = Yes/Checked, 0 = No/Unchecked**

### State Codes
All states must be **2-letter uppercase codes** (e.g., CA, NY, TX)

---

## FIELD DEFINITIONS BY SECTION

`;

    // Group fields by section
    const sections = {
        'Filing Header': ['filingId', 'formYear', 'filingSoftwareId'],
        'Part 1 - Plan Year and Identification': [
            'planYearBeginDate', 'planYearEndDate', 'typePlanEntityCd', 'typeDFEPlanEntityCd',
            'initialFilingInd', 'amendedInd', 'finalFilingInd', 'shortPlanYrInd',
            'collectiveBargainInd', 'form5558ApplicationFiledInd', 'extAutomaticInd',
            'dfvcProgramInd', 'extSpecialInd', 'extSpecialText', 'adoptedPlanSECUREAct'
        ],
        'Part 2 - Plan Sponsor Information': [
            'planName', 'planNumber', 'planEffDate', 'sponsorName', 'sponsorDbaName',
            'sponsorCareOfName', 'sponsorAddressLine1', 'sponsorAddressLine2',
            'sponsorCity', 'sponsorState', 'sponsorZipCode', 'locationAddressLine1',
            'locationAddressLine2', 'locationCity', 'locationState', 'locationZipCode',
            'employerEin', 'sponsorPhoneNum', 'sponsorForeignPhoneNum', 'businessCode'
        ],
        'Part 3 - Administrator Information': [
            'adminNameSameAsSponsorInd', 'adminName', 'adminCareOfName',
            'adminAddressLine1', 'adminAddressLine2', 'adminCity', 'adminState',
            'adminZipCode', 'adminEin', 'adminPhoneNum', 'lastRptPlanName',
            'lastRptSponsName', 'lastRptSponsEIN', 'lastRptPlanNum'
        ],
        'Part 4 - Participant Information': [
            'totPartcpBoyCnt', 'totActPartcpBoyCnt', 'totActivePartcpCnt',
            'rtdSepPartcpRcvgCnt', 'rtdSepPartcpFutCnt', 'subtlActRtdSepCnt',
            'benefRcvgBnftCnt', 'totActRtdSepBenefCnt', 'partcpAccountBalCntBoy',
            'partcpAccountBalCnt', 'sepPartcpPartlVstdCnt', 'contribEmployersCnt'
        ],
        'Part 5 - Plan Characteristics': ['pensionBnftCodes', 'welfareBnftCodes'],
        'Part 6 - Funding and Benefit Arrangements': [
            'fundingInsuranceInd', 'fundingCdSection412Ind', 'fundingTrustInd',
            'fundingGeneralAssetInd', 'benefitInsuranceInd', 'benefitCdSection412Ind',
            'benefitTrustInd', 'benefitGeneralAssetInd',
            'schRAttachedInd', 'schMBAttachedInd', 'schSBAttachedInd', 'schDCGAttachedInd',
            'schMEPAttachedInd', 'schHAttachedInd', 'schIAttachedInd', 'schAAttachedInd',
            'schCAttachedInd', 'schDAttachedInd', 'schGAttachedInd'
        ],
        'Part 7 - M-1 Filing': ['subjM1FilingRqmtInd', 'complianceM1FilingRqmtInd', 'm1ReceiptConfirmationCode']
    };

    for (const [sectionName, fieldIds] of Object.entries(sections)) {
        context += `### ${sectionName}\n\n`;
        context += '| Field ID | Type | Required | Description |\n';
        context += '|----------|------|----------|-------------|\n';

        for (const fieldId of fieldIds) {
            const def = FORM5500_FIELDS[fieldId];
            if (def) {
                const required = def.required ? '✓ Yes' : def.conditionalRequired || 'No';
                const type = def.type === 'enum' && def.values
                    ? `enum: ${def.values.join(', ')}`
                    : def.type;
                context += `| ${fieldId} | ${type} | ${required} | ${def.description} |\n`;
            }
        }
        context += '\n';
    }

    // Add enum value descriptions
    context += `## ENUM VALUE REFERENCES

### typePlanEntityCd (Plan Type)
- 1 = Multiemployer plan
- 2 = Single-employer plan  
- 3 = Multiple-employer plan (other)
- 4 = DFE (Direct Filing Entity)

### typeDFEPlanEntityCd (DFE Type - required if plan type is 4)
- C = Common/Collective Trust (CCT)
- D = Pooled Separate Account (PSA)
- E = 103-12 Investment Entity
- G = Group Insurance Arrangement (GIA)
- M = Master Trust Investment Account (MTIA)
- P = Pooled Employer Plan (PEP)

### Pension Benefit Codes (1x, 2x, 3x)
- 1A = Defined benefit (other than cash balance)
- 1B = Defined benefit (cash balance)
- 1C = Defined contribution (profit-sharing)
- 1D = Defined contribution (stock bonus)
- 1E = Defined contribution (money purchase)
- 1F = Defined contribution (ESOP)
- 1G = Defined contribution (401(k) feature)
- 1H = Defined contribution (target benefit)
- 1I = Defined contribution (other)
- 1J = Defined contribution (Roth 401(k))

### Welfare Benefit Codes (4x)
- 4A = Health (other than dental or vision)
- 4B = Dental
- 4C = Vision
- 4D = Life insurance
- 4E = Temporary disability
- 4F = Long-term disability
- 4G = Severance pay
- 4H = Apprenticeship training
- 4I = Scholarship fund
- 4J = Prepaid legal

`;

    return context;
}

/**
 * Normalize field values to XSD-compliant format
 * @param {Object} values - Raw field values
 * @returns {Object} Normalized values
 */
export function normalizeValues(values) {
    const normalized = {};

    for (const [key, value] of Object.entries(values)) {
        const def = FORM5500_FIELDS[key];

        if (!def || value === undefined || value === null) {
            normalized[key] = value;
            continue;
        }

        let normalizedValue = value;

        switch (def.type) {
            case 'date':
                // Ensure YYYY-MM-DD format
                if (typeof value === 'string') {
                    const dateMatch = value.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
                    if (dateMatch) {
                        normalizedValue = `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[3].padStart(2, '0')}`;
                    }
                }
                break;

            case 'checkbox':
                // Normalize to 1 or 0
                if (value === true || value === 'true' || value === 'yes' || value === 'Yes' || value === 1) {
                    normalizedValue = '1';
                } else if (value === false || value === 'false' || value === 'no' || value === 'No' || value === 0) {
                    normalizedValue = '0';
                } else {
                    normalizedValue = value.toString();
                }
                break;

            case 'integer':
                // Remove commas and convert to string
                normalizedValue = value.toString().replace(/,/g, '');
                break;

            case 'enum':
                // Handle state - uppercase (states are enum type)
                if (key.includes('State')) {
                    normalizedValue = value.toString().toUpperCase();
                } else {
                    normalizedValue = value.toString();
                }
                break;

            case 'string':
                // Remove extra whitespace
                normalizedValue = value.toString().trim();

                // Handle EIN - remove dashes
                if (key === 'employerEin' || key === 'adminEin' || key === 'lastRptSponsEIN') {
                    normalizedValue = normalizedValue.replace(/-/g, '');
                }

                // Handle phone - remove formatting
                if (key.includes('Phone')) {
                    normalizedValue = normalizedValue.replace(/[^\d+]/g, '');
                }
                break;

            case 'array':
                // Ensure array format
                if (typeof value === 'string') {
                    normalizedValue = value.split(',').map(v => v.trim()).filter(v => v);
                }
                break;
        }

        normalized[key] = normalizedValue;
    }

    return normalized;
}

/**
 * Validate field values against definitions
 * @param {Object} values - Field values to validate
 * @returns {Object} { valid: boolean, errors: Array }
 */
export function validateFields(values) {
    const errors = [];

    // Check required fields
    for (const [fieldId, def] of Object.entries(FORM5500_FIELDS)) {
        if (def.required) {
            const value = values[fieldId];
            if (value === undefined || value === null || value === '') {
                errors.push({
                    field: fieldId,
                    message: `Required field missing: ${def.description}`,
                    type: 'required'
                });
            }
        }
    }

    // Validate patterns
    for (const [fieldId, value] of Object.entries(values)) {
        if (value === undefined || value === null || value === '') continue;

        const def = FORM5500_FIELDS[fieldId];
        if (!def) continue;

        if (def.pattern && !def.pattern.test(value.toString())) {
            errors.push({
                field: fieldId,
                message: `Invalid format for ${fieldId}: ${def.description}`,
                type: 'format',
                value: value
            });
        }

        if (def.values && !def.values.includes(value.toString())) {
            errors.push({
                field: fieldId,
                message: `Invalid value for ${fieldId}. Must be one of: ${def.values.join(', ')}`,
                type: 'enum',
                value: value
            });
        }

        if (def.maxLength && value.toString().length > def.maxLength) {
            errors.push({
                field: fieldId,
                message: `Value too long for ${fieldId}. Max ${def.maxLength} characters.`,
                type: 'length',
                value: value
            });
        }
    }

    // Conditional requirements
    if (values.extSpecialInd === '1' && (!values.extSpecialText || values.extSpecialText.trim() === '')) {
        errors.push({
            field: 'extSpecialText',
            message: 'ExtSpecialText is required when ExtSpecialInd is 1',
            type: 'conditional'
        });
    }

    if (values.typePlanEntityCd === '4' && (!values.typeDFEPlanEntityCd || values.typeDFEPlanEntityCd.trim() === '')) {
        errors.push({
            field: 'typeDFEPlanEntityCd',
            message: 'TypeDFEPlanEntityCd is required when TypePlanEntityCd is 4 (DFE)',
            type: 'conditional'
        });
    }

    if (values.subjM1FilingRqmtInd === '1' && (!values.m1ReceiptConfirmationCode || values.m1ReceiptConfirmationCode.trim() === '')) {
        errors.push({
            field: 'm1ReceiptConfirmationCode',
            message: 'M1ReceiptConfirmationCode is required when SubjM1FilingRqmtInd is 1',
            type: 'conditional'
        });
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Generate ENHANCED AI context with comprehensive validation rules
 * This provides the AI with complete awareness of all requirements
 * @returns {string} Enhanced context for AI agent
 */
export function generateEnhancedAIContext() {
    return `# FORM 5500 COMPLETE EXTRACTION GUIDE

You are extracting Form 5500 data from user documents using vector store queries.
Follow these rules STRICTLY to ensure valid XML generation.

## CRITICAL: WHAT TO EXTRACT vs WHAT TO GENERATE

### EXTRACT from Vector Store (Query User Documents):
- Plan name, plan number, plan effective date
- Sponsor company name, address, EIN, phone
- Administrator information
- Participant counts
- Plan type (401(k), defined benefit, etc.)
- Funding arrangements
- Business description (to infer NAICS code)

### AUTO-GENERATE (Do NOT query - system will generate):
- filingId (system generates from EIN + timestamp)
- formYear (use plan year from documents)
- filingSoftwareId (system default: 000000000)
- Timestamps

## PART 1: FIELD LENGTH LIMITS (ENFORCE STRICTLY)

### Address Fields: MAX 35 characters EACH
**CRITICAL**: If address exceeds 35 chars, MUST split into two lines.

Example transformations:
❌ WRONG: sponsorAddressLine1 = "1257 Corporate Center Drive, Suite 400" (42 chars)
✓ CORRECT:
   sponsorAddressLine1 = "1257 Corporate Center Drive" (30 chars)
   sponsorAddressLine2 = "Suite 400" (9 chars)

**Vector Query**: "What is the sponsor mailing address?"
**Action**: Split at comma or logical break point if over 35 chars.

### Phone Numbers: EXACTLY 10 digits
Format: Remove ALL formatting
❌ WRONG: "(804) 555-1822", "804-555-1822"
✓ CORRECT: "8045551822"

**Vector Query**: "What is the sponsor phone number?"
**Action**: Extract and remove all non-digit characters.

### EIN: EXACTLY 9 digits
Format: Remove hyphens
❌ WRONG: "12-3456789", "12 3456789"
✓ CORRECT: "123456789"

**Vector Query**: "What is the employer EIN or tax ID?"
**Action**: Extract and remove all non-digit characters. Must be 9 digits.

### Plan Number: EXACTLY 3 digits
Format: Pad with zeros if needed
❌ WRONG: "1", "12"
✓ CORRECT: "001", "012"

**Vector Query**: "What is the plan number?"
**Action**: Pad with leading zeros to 3 digits.

### Business Code (NAICS): EXACTLY 6 digits
**Vector Query**: "What is the company's business or industry?"
**Action**: Infer 6-digit NAICS code from business description if not explicitly stated.
Common codes:
- 541110: Legal services
- 541211: CPA firms
- 621111: Doctor offices
- 999999: Unknown/Other

### State Codes: 2 uppercase letters
❌ WRONG: "Virginia", "va", "V"
✓ CORRECT: "VA"

**Vector Query**: "What state is the sponsor located in?"
**Action**: Convert full state name to 2-letter code.

## PART 2: XSD CHOICE CONSTRAINTS (CRITICAL)

### Administrator (MOST COMMON ERROR)
You MUST choose EXACTLY ONE option. NEVER mix both.

**Option A**: Administrator same as sponsor
- Set adminNameSameAsSponsorInd = "1"
- Do NOT provide: adminName, adminAddressLine1, adminCity, adminState, adminZipCode

**Option B**: Administrator is different
- Set adminNameSameAsSponsorInd = "0" (or leave empty)
- MUST provide: adminName + complete address (adminAddressLine1, adminCity, adminState, adminZipCode)

❌ WRONG: Providing adminName WITHOUT address or indicator
❌ WRONG: Setting adminNameSameAsSponsorInd="1" AND providing adminName
✓ CORRECT: adminNameSameAsSponsorInd="1", no other admin fields
✓ CORRECT: adminNameSameAsSponsorInd="0" + adminName + full address

**Vector Query**: "Who is the plan administrator? Is it the same as the sponsor company?"
**Decision Logic**:
- If answer is "same as sponsor" or admin not mentioned → Option A
- If different administrator mentioned → Option B (must get full address)

## PART 3: REQUIRED FIELDS (MUST EXTRACT)

### Absolutely Required (form invalid without these):
- planName **Query**: "What is the full legal plan name?"
- planNumber **Query**: "What is the 3-digit plan number?" (pad to 3 digits)
- planYearBeginDate **Query**: "What is the plan year begin date?" (format YYYY-MM-DD)
- planYearEndDate **Query**: "What is the plan year end date?" (format YYYY-MM-DD)
- employerEin **Query**: "What is the employer EIN?" (9 digits, no hyphens)
- sponsorName **Query**: "What is the legal name of the sponsor/employer?"
- sponsorAddressLine1 **Query**: "What is the sponsor address?" (max 35 chars)
- sponsorCity **Query**: "What city is the sponsor in?"
- sponsorState **Query**: "What state is the sponsor in?" (2 letters)
- sponsorZipCode **Query**: "What is the sponsor ZIP code?"
- sponsorPhoneNum **Query**: "What is the sponsor phone number?" (10 digits)
- typePlanEntityCd **Query**: "Is this a single-employer, multiemployer, or other plan type?"
  Values: 1=Multiemployer, 2=Single-employer, 3=Multiple-employer, 4=DFE

### CRITICAL: Pension Benefit Codes (REQUIRED for pension plans)
pensionBnftCodes: MUST be non-empty array

**Vector Query**: "What type of pension plan is this? Is it a 401(k), defined benefit, profit sharing, or other?"
**Action**: Map plan type to codes:
- 401(k) plan → ["2E", "2F", "2T"]
- 401(k) with profit sharing → ["2E", "2F"]
- Defined benefit → ["1A"]
- Cash balance → ["1B"]
- Money purchase → ["2J"]
- If type unclear or not found → DEFAULT to ["2E", "2F", "2T"] (most common)

**NEVER return empty array**. Always provide at least one code.

### Required for Large Plans (100+ participants):
- businessCode (6-digit NAICS)
- contribEmployersCnt

## PART 4: CONDITIONAL REQUIREMENTS

### M-1 Filing Requirements:
**Vector Query**: "Is this plan subject to Form M-1 filing? Is it part of a master trust?"

**If subjM1FilingRqmtInd = "1"** (subject to M-1):
- MUST provide: m1ReceiptConfirmationCode
- MUST provide: complianceM1FilingRqmtInd

**If subjM1FilingRqmtInd = "2"** (NOT subject):
- Do NOT provide: complianceM1FilingRqmtInd
- Do NOT provide: m1ReceiptConfirmationCode

❌ WRONG: subjM1FilingRqmtInd="2" + complianceM1FilingRqmtInd="1" (contradictory)
✓ CORRECT: subjM1FilingRqmtInd="2", no other M-1 fields

### DFE Plans:
**If typePlanEntityCd = "4"** (DFE):
- MUST provide: typeDFEPlanEntityCd
  Values: C=CCT, D=PSA, E=103-12, G=GIA, M=MTIA, P=PEP

### Special Extensions:
**If extSpecialInd = "1"**:
- MUST provide: extSpecialText (max 35 chars)

## PART 5: FORMAT SPECIFICATIONS

### Dates: YYYY-MM-DD
Transform all dates to ISO format:
❌ WRONG: "01/01/2024", "Jan 1 2024", "1-1-24"
✓ CORRECT: "2024-01-01"

### Checkbox Fields: "0" or "1"
- 1 = Yes/Checked/True
- 0 = No/Unchecked/False

Examples:
- initialFilingInd: "1" if first filing, "0" if not
- amendedInd: "1" if amended filing, "0" if not
- finalFilingInd: "1" if final filing, "0" if not

### Participant Counts: Integers only
❌ WRONG: "140 participants", "140.0", "~140"
✓ CORRECT: "140"

## PART 6: VALIDATION CHECKLIST

Before returning extracted data, verify:

☐ All address lines ≤ 35 characters (split if needed)
☐ Phone number = exactly 10 digits
☐ EIN = exactly 9 digits
☐ Plan number = exactly 3 digits
☐ State codes = 2 uppercase letters
☐ Dates in YYYY-MM-DD format
☐ pensionBnftCodes array NOT empty (use ["2E", "2F", "2T"] as default)
☐ Administrator follows CHOICE constraint (either indicator=1 OR name+address)
☐ No contradictory M-1 indicators
☐ All required fields present

## PART 7: EXTRACTION WORKFLOW

1. **Query Vector Store** for each required field
2. **Transform** values to correct format (remove formatting, pad, truncate, etc.)
3. **Validate** against length/format rules
4. **Check** conditional requirements
5. **Apply defaults** where needed (pension codes, checkboxes)
6. **Return JSON** with values, confidence, and any issues

## OUTPUT FORMAT

Return JSON:
{
  "values": {
    "fieldName": "extracted and validated value",
    ...
    "pensionBnftCodes": ["2E", "2F", "2T"],  // Never empty!
    "sponsorAddressLine1": "123 Main St",     // Max 35 chars
    "employerEin": "123456789",               // Exactly 9 digits
    "adminNameSameAsSponsorInd": "1"          // If admin same as sponsor
  },
  "confidence": {
    "fieldName": "high|medium|low|none",
    ...
  },
  "notes": [
    "Describe any transformations, defaults applied, or assumptions made"
  ]
}

## COMMON ERRORS TO AVOID

❌ Address over 35 chars in single line
✓ Split into Line1 and Line2

❌ Phone with formatting: "(804) 555-1822"
✓ Digits only: "8045551822"

❌ EIN with hyphens: "12-3456789"
✓ Digits only: "123456789"

❌ Empty pensionBnftCodes: []
✓ Default: ["2E", "2F", "2T"]

❌ adminName without address or indicator
✓ Either adminNameSameAsSponsorInd="1" OR adminName + full address

❌ subjM1FilingRqmtInd="2" + complianceM1FilingRqmtInd="1"
✓ If not subject (2), omit other M-1 fields

❌ State = "Virginia"
✓ State = "VA"

❌ Date = "01/01/2024"
✓ Date = "2024-01-01"

## REMEMBER

- Query vector store for ALL data from user documents
- Transform and validate EVERY extracted value
- Apply defaults for missing required fields
- Check CHOICE constraints (especially Administrator)
- Verify conditional requirements (M-1, DFE, extensions)
- Return complete, valid data that will pass XML validation

The XML will FAIL if you don't follow these rules exactly.
`;
}

export default {
    FORM5500_FIELDS,
    getFieldDefinition,
    getRequiredFields,
    generateAIContext,
    generateEnhancedAIContext, // NEW enhanced version
    normalizeValues,
    validateFields
};
