

const customNotes = [
    "part 2 and part 3 has US and foreign address options, if foregin then some fields must be avoided to be filled."
]

const form5500Structure = [
    {
        part: 1,
        struct: [
            // Plan year dates (Form5500)
            { tag: "efast:PlanYearBeginDate", id: "planYearBeginDate" },
            { tag: "efast:PlanYearEndDate", id: "planYearEndDate" },

            // A. This return/report is for → TypePlanEntityCd (single coded value)
            // You will set TypePlanEntityCd based on which option is selected.
            { tag: "efast:TypePlanEntityCd", id: "returnReportFor_multiEmployer" },
            { tag: "efast:TypePlanEntityCd", id: "returnReportFor_multipleEmployer" },
            { tag: "efast:TypePlanEntityCd", id: "returnReportFor_singleEmployer" },
            { tag: "efast:TypePlanEntityCd", id: "returnReportFor_DFE" },

            // If DFE selected → TypeDFEPlanEntityCd (C/D/E/G/M/P)
            { tag: "efast:TypeDFEPlanEntityCd", id: "returnReportFor_DFE_typeCode" },

            // B. This return/report is → indicators
            { tag: "efast:InitialFilingInd", id: "returnReportIs_first" },
            { tag: "efast:FinalFilingInd", id: "returnReportIs_final" },
            { tag: "efast:AmendedInd", id: "returnReportIs_amended" },
            { tag: "efast:ShortPlanYrInd", id: "returnReportIs_shortPlanYear" },

            // C. collectively bargained plan
            { tag: "efast:CollectiveBargainInd", id: "collectivelyBargainedPlan" },

            // D. filing under
            { tag: "efast:Form5558ApplicationFiledInd", id: "filingUnder_Form5558" },
            { tag: "efast:ExtAutomaticInd", id: "filingUnder_automaticExtension" },
            { tag: "efast:DFVCProgramInd", id: "filingUnder_dfvcProgram" },
            { tag: "efast:ExtSpecialInd", id: "filingUnder_specialExtension" },
            { tag: "efast:ExtSpecialText", id: "specialExtension_description" },

            // E. Retroactively adopted plan (SECURE Act)
            { tag: "efast:AdoptedPlanSECUREAct", id: "retroactivelyAdoptedPlan" }
        ]

    },
    {
        part: 2,
        struct: [
            // 1a–1c
            { tag: "efast:PlanName", id: "planName" },
            { tag: "efast:SponsDfePlanNum", id: "planNumber" },
            { tag: "efast:PlanEffDate", id: "effectiveDate" },

            // 2a SponsorDfe identity
            { tag: "efast:Name", id: "sponsorName" },
            { tag: "efast:DbaName", id: "sponsorDBA" },
            { tag: "efast:CareOfName", id: "sponsorCareOf" },

            // 2a SponsorDfe mailing address fields (US path)
            { tag: "efast:AddressLine1", id: "sponsorAddress1" },
            { tag: "efast:AddressLine2", id: "sponsorAddress2" },
            { tag: "efast:City", id: "sponsorCity" },
            { tag: "efast:State", id: "sponsorState" },
            { tag: "efast:ZipCode", id: "sponsorZip" },

            // // Address type selectors (CONTROL ONLY — choose which block to emit; no XML value target)
            // { tag: null, id: "sponsorAddressType_US" },
            // { tag: null, id: "sponsorAddressType_Foreign" },

            // Location “same as mailing” (CONTROL ONLY — copy mailing address to location)
            // { tag: null, id: "locationAddressSame" },

            // 2a SponsorDfe location address fields (US path)
            { tag: "efast:AddressLine1", id: "locationAddress1" },
            { tag: "efast:AddressLine2", id: "locationAddress2" },
            { tag: "efast:City", id: "locationCity" },
            { tag: "efast:State", id: "locationState" },
            { tag: "efast:ZipCode", id: "locationZip" },

            // // Location address type selectors (CONTROL ONLY)
            // { tag: null, id: "locationAddressType_US" },
            // { tag: null, id: "locationAddressType_Foreign" },

            // 2b, 2c
            { tag: "efast:EIN", id: "employerEin" },

            // Your XML sample uses ForeignPhoneNum for +numbers; US phone tag differs in schema.
            { tag: "efast:ForeignPhoneNum", id: "sponsorPhone" },

            // 2d
            { tag: "efast:BusinessCode", id: "businessCode" }
        ]
    },
    {
        part: 3,
        struct: [
            // 3a Administrator’s name and address
            { tag: "efast:Name", id: "administratorName" },
            { tag: "efast:CareOfName", id: "administratorCareOfName" },

            { tag: "efast:AddressLine1", id: "administratorAddress1" },
            { tag: "efast:AddressLine2", id: "administratorAddress2" },
            { tag: "efast:City", id: "administratorCity" },
            { tag: "efast:State", id: "administratorState" },
            { tag: "efast:ZipCode", id: "administratorZip" },

            // 3b Administrator’s EIN
            { tag: "efast:EIN", id: "administratorEin" },

            // 3c Administrator’s telephone number
            { tag: "efast:PhoneNum", id: "administratorPhoneNumber" },

            // 4a–4d Prior/last return values
            { tag: "efast:LastRptSponsName", id: "lastRptSponsorName" },
            { tag: "efast:LastRptSponsEIN", id: "lastRptSponsorEin" },
            { tag: "efast:LastRptPlanName", id: "lastRptPlanName" },
            { tag: "efast:LastRptPlanNum", id: "lastRptPlanNumber" }
        ]
    },
    {
        part: 4,
        struct: [
            { tag: "efast:TotPartcpBoyCnt", id: "totPartcpBoyCnt" },                 // line 5
            { tag: "efast:TotActPartcpBoyCnt", id: "totActPartcpBoyCnt" },           // 6a(1)
            { tag: "efast:TotActivePartcpCnt", id: "totActivePartcpCnt" },           // 6a(2)
            { tag: "efast:RtdSepPartcpRcvgCnt", id: "rtdSepPartcpRcvgCnt" },         // 6b
            { tag: "efast:RtdSepPartcpFutCnt", id: "rtdSepPartcpFutCnt" },           // 6c
            { tag: "efast:SubtlActRtdSepCnt", id: "subtlActRtdSepCnt" },             // 6d
            { tag: "efast:BenefRcvgBnftCnt", id: "benefRcvgBnftCnt" },               // 6e
            { tag: "efast:TotActRtdSepBenefCnt", id: "totActRtdSepBenefCnt" },       // 6f
            { tag: "efast:PartcpAccountBalCntBoy", id: "partcpAccountBalCntBoy" },   // 6g(1)
            { tag: "efast:PartcpAccountBalCnt", id: "partcpAccountBalCnt" },         // 6g(2)
            { tag: "efast:SepPartcpPartlVstdCnt", id: "sepPartcpPartlVstdCnt" },     // 6h
            { tag: "efast:ContribEmployersCnt", id: "contribEmployersCnt" }          // line 7
        ]
    },
    {
        part: 5,
        struct: [
            { tag: "efast:TypePensionBnftCode", id: "typePensionBnftCode" },
            { tag: "efast:TypeWelfareBnftCode", id: "typeWelfareBnftCode" }
        ]
    },
    {
        part: 6,
        struct: [
            // 9a Funding arrangement
            { tag: "efast:FundingArrangement/efast:InsuranceInd", id: "fundingArrangement_insuranceInd" },
            { tag: "efast:FundingArrangement/efast:CdSection412Ind", id: "fundingArrangement_cdSection412Ind" },
            { tag: "efast:FundingArrangement/efast:TrustInd", id: "fundingArrangement_trustInd" },
            { tag: "efast:FundingArrangement/efast:GeneralAssetInd", id: "fundingArrangement_generalAssetInd" },

            // 9b Benefit arrangement
            { tag: "efast:BenefitArrangement/efast:InsuranceInd", id: "benefitArrangement_insuranceInd" },
            { tag: "efast:BenefitArrangement/efast:CdSection412Ind", id: "benefitArrangement_cdSection412Ind" },
            { tag: "efast:BenefitArrangement/efast:TrustInd", id: "benefitArrangement_trustInd" },
            { tag: "efast:BenefitArrangement/efast:GeneralAssetInd", id: "benefitArrangement_generalAssetInd" },

            // 10 Schedules attached (indicators)
            { tag: "efast:SchRAttachedInd", id: "schRAttachedInd" },
            { tag: "efast:SchMBAttachedInd", id: "schMBAttachedInd" },
            { tag: "efast:SchSBAttachedInd", id: "schSBAttachedInd" },
            { tag: "efast:SchDCGAttachedInd", id: "schDCGAttachedInd" },
            { tag: "efast:SchMEPAttachedInd", id: "schMEPAttachedInd" },
            { tag: "efast:SchHAttachedInd", id: "schHAttachedInd" },
            { tag: "efast:SchIAttachedInd", id: "schIAttachedInd" },
            { tag: "efast:SchAAttachedInd", id: "schAAttachedInd" },
            { tag: "efast:SchCAttachedInd", id: "schCAttachedInd" },
            { tag: "efast:SchDAttachedInd", id: "schDAttachedInd" },
            { tag: "efast:SchGAttachedInd", id: "schGAttachedInd" }
        ]
    },
    {
        part: 7,
        struct: [
            { tag: "efast:SubjM1FilingRqmtInd", id: "subjM1FilingRqmtInd" },
            { tag: "efast:ComplianceM1FilingRqmtInd", id: "complianceM1FilingRqmtInd" },
            { tag: "efast:M1ReceiptConfirmationCode", id: "m1ReceiptConfirmationCode" }
        ]
    }
]


const part1Mapping = [
    {
        "tag": "efast:TypePlanEntityCd",
        "id": "returnReportFor_planType"
    },
    {
        "tag": "efast:TypeDFEPlanEntityCd",
        "id": "returnReportFor_dfeSpecify"
    },
    {
        "tag": "efast:InitialFilingInd",
        "id": "initialFilingInd"
    },
    {
        "tag": "efast:AmendedInd",
        "id": "amendedInd"
    },
    {
        "tag": "efast:FinalFilingInd",
        "id": "finalFilingInd"
    },
    {
        "tag": "efast:ShortPlanYrInd",
        "id": "shortPlanYearInd"
    },
    {
        "tag": "efast:CollectiveBargainInd",
        "id": "collectiveBargainingInd"
    },
    {
        "tag": "efast:Form5558ApplicationFiledInd",
        "id": "form5558FiledInd"
    },
    {
        "tag": "efast:ExtAutomaticInd",
        "id": "automaticExtensionInd"
    },
    {
        "tag": "efast:DFVCProgramInd",
        "id": "dfvcProgramInd"
    },
    {
        "tag": "efast:ExtSpecialInd",
        "id": "specialExtensionInd"
    },
    {
        "tag": "efast:ExtSpecialText",
        "id": "specialExtensionText"
    },
    {
        "tag": "efast:AdoptedPlanSECUREAct",
        "id": "secureActAdoptionInd"
    }
]

const part2 = [
    {
        "tag": "efast:PlanName",
        "id": "planName"
    },
    {
        "tag": "efast:SponsDfePlanNum",
        "id": "planNumber"
    },
    {
        "tag": "efast:PlanEffDate",
        "id": "effectiveDate"
    },

    {
        "tag": "efast:Name",
        "id": "sponsorName"
    },
    {
        "tag": "efast:DbaName",
        "id": "sponsorDBA"
    },
    {
        "tag": "efast:CareOfName",
        "id": "sponsorCareOf"
    },

    {
        "tag": "efast:USMailingAddress",
        "id": "sponsorAddressType_US"
    },
    {
        "tag": "efast:ForeignMailingAddress",
        "id": "sponsorAddressType_Foreign"
    },

    {
        "tag": "efast:AddressLine1",
        "id": "sponsorAddress1"
    },
    {
        "tag": "efast:AddressLine2",
        "id": "sponsorAddress2"
    },
    {
        "tag": "efast:City",
        "id": "sponsorCity"
    },
    {
        "tag": "efast:State",
        "id": "sponsorState"
    },
    {
        "tag": "efast:ZipCode",
        "id": "sponsorZip"
    },

    {
        "tag": "efast:USLocationAddress",
        "id": "locationAddressType_US"
    },
    {
        "tag": "efast:ForeignLocationAddress",
        "id": "locationAddressType_Foreign"
    },

    {
        "tag": "efast:AddressLine1",
        "id": "locationAddress1"
    },
    {
        "tag": "efast:AddressLine2",
        "id": "locationAddress2"
    },
    {
        "tag": "efast:City",
        "id": "locationCity"
    },
    {
        "tag": "efast:State",
        "id": "locationState"
    },
    {
        "tag": "efast:ZipCode",
        "id": "locationZip"
    },

    {
        "tag": "efast:EIN",
        "id": "employerEin"
    },

    {
        "tag": "efast:ForeignPhoneNum",
        "id": "sponsorPhone"
    },

    {
        "tag": "efast:BusinessCode",
        "id": "businessCode"
    }
]

const part3 = [
    {
        label: "3a. Plan administrator’s name and address",
        type: "group",
        fields: [
            {
                descriptiveId: "administratorSameAsPlanSponsor",
                label: "Same as Plan Sponsor",
                description: "If checked, administrator name/address is the same as the plan sponsor.",
                type: "checkbox",
                validation: null
            },
            {
                descriptiveId: "administratorName",
                label: "Name",
                description: "Legal name of the plan administrator.",
                type: "text",
                validation:
                    "Valid values for this field include strings up to 70 characters. Allowed characters are letters, numbers, commas, periods, hyphens, slash, apostrophe, ampersand, percent, parenthesis, asterisk, @, plus, question mark, exclamation point, tilde, underscore, semicolon, hash or single space. Leading space, trailing space, or multiple adjacent spaces are invalid. Must begin with letter, number, or apostrophe."
            },
            {
                descriptiveId: "administratorCareOfName",
                label: "Care of Name",
                description: "Care-of / attention line for administrator correspondence.",
                type: "text",
                validation:
                    "Valid values for this field include a string up to 35 characters, which may include letters, numbers, hyphen, slash, apostrophe, pound, comma, period, or single space. Must begin with letter, number, apostrophe or pound. Leading, trailing, or adjacent spaces, or other symbols, are not allowed."
            },

            {
                label: "Administrator Address Type",
                description: "Select whether the administrator address is US or Foreign.",
                type: "radio-group",
                validation: null,
                options: [
                    { descriptiveId: "administratorAddressType_US", value: "US", label: "US" },
                    { descriptiveId: "administratorAddressType_Foreign", value: "Foreign", label: "Foreign" }
                ]
            },

            {
                descriptiveId: "administratorAddress1",
                label: "Address Line 1",
                description: "Street address line 1 for the plan administrator.",
                type: "text",
                validation:
                    "Valid values for this field include a string up to 35 characters, which may include letters, numbers, hyphen, slash, apostrophe, pound, comma, period, or single space. Must begin with letter, number, apostrophe or pound. Leading, trailing, or adjacent spaces, or other symbols, are not allowed."
            },
            {
                descriptiveId: "administratorAddress2",
                label: "Address Line 2",
                description: "Street address line 2 for the plan administrator.",
                type: "text",
                validation:
                    "Valid values for this field include a string up to 35 characters, which may include letters, numbers, hyphen, slash, apostrophe, pound, comma, period, or single space. Must begin with letter, number, apostrophe or pound. Leading, trailing, or adjacent spaces, or other symbols, are not allowed."
            },
            {
                descriptiveId: "administratorCity",
                label: "City",
                description: "City for the plan administrator address.",
                type: "text",
                validation:
                    "Valid values for this field include strings of up to 22 characters including letters, period, hyphen, and single space. Numbers, symbols, leading space, trailing space, or multiple adjacent spaces are not valid."
            },
            {
                descriptiveId: "administratorState",
                label: "State",
                description: "State for the plan administrator address (US only).",
                type: "dropdown",
                options: [],
                validation: null
            },
            {
                descriptiveId: "administratorZip",
                label: "Zip Code",
                description: "ZIP code for the plan administrator address (US).",
                type: "text",
                validation:
                    "Valid values for this field include numeric codes of either 5, 9, or 12 digits. No hyphens or spaces allowed."
            }
        ]
    },

    {
        descriptiveId: "administratorEin",
        label: "3b. Administrator’s EIN",
        description: "9-digit EIN of the plan administrator.",
        type: "text",
        validation:
            "Valid values for this field are 9-digit employer identification numbers issued by the Internal Revenue Service with no spaces or hyphens."
    },

    {
        label: "3c. Administrator’s telephone number (Select US or Foreign)",
        description: "Telephone number for the plan administrator; select whether US or Foreign formatting applies.",
        type: "group",
        fields: [
            {
                label: "Phone Type",
                type: "radio-group",
                validation: null,
                options: [
                    { descriptiveId: "administratorPhoneType_US", value: "US", label: "US" },
                    { descriptiveId: "administratorPhoneType_Foreign", value: "Foreign", label: "Foreign" }
                ]
            },
            {
                descriptiveId: "administratorPhoneNumber",
                label: "Telephone number",
                description: "Administrator phone number (validation depends on selected phone type).",
                type: "text",
                validation:
                    "Valid values for this field include numeric strings of exactly 10 digits. All other characters, including hyphens, parentheses, or spaces, are invalid."
            },
            {
                descriptiveId: "administratorForeignPhoneNumber",
                label: "Foreign telephone number",
                description: "Administrator foreign phone number when Foreign is selected.",
                type: "text",
                validation:
                    "Valid values for this field include a plus sign (+) followed by up to 26 digits. No spaces or other symbols are allowed."
            }
        ]
    },

    {
        label:
            "4. If the name and/or EIN of the plan sponsor or the plan name has changed since the last return/report, enter prior values",
        type: "group",
        fields: [
            {
                descriptiveId: "lastRptSponsorName",
                label: "4a. Sponsor’s name",
                description: "Plan sponsor name from the last return/report for this plan.",
                type: "text",
                validation:
                    "Valid values for this field include strings up to 70 characters. Allowed characters are letters, numbers, commas, periods, hyphens, slash, apostrophe, ampersand, percent, parenthesis, asterisk, @, plus, question mark, exclamation point, tilde, underscore, semicolon, hash or single space. Leading space, trailing space, or multiple adjacent spaces are invalid. Must begin with letter, number, or apostrophe."
            },
            {
                descriptiveId: "lastRptSponsorEin",
                label: "4b. EIN",
                description: "Plan sponsor EIN from the last return/report for this plan.",
                type: "text",
                validation:
                    "Valid values for this field are 9-digit employer identification numbers issued by the Internal Revenue Service with no spaces or hyphens."
            },
            {
                descriptiveId: "lastRptPlanName",
                label: "4c. Plan name",
                description: "Plan name from the last return/report for this plan.",
                type: "text",
                validation:
                    "Valid values for this field include strings up to a maximum of 140 characters. Allowable characters include unaccented letters, numbers, hash, hyphen, slash, comma, period, parentheses, ampersand, apostrophe, asterisk, plus, @, percent, question mark, exclamation point, tilde, underscore, semicolon and single space. Leading space, trailing space, adjacent spaces, and other symbols are invalid. Must begin with letter, number, or apostrophe."
            },
            {
                descriptiveId: "lastRptPlanNumber",
                label: "4d. PN",
                description: "Three-digit plan number (PN) from the last return/report for this plan.",
                type: "text",
                validation:
                    "Valid values for this field include 3-digit numbers from 001 to 999. Leading zeroes are required."
            }
        ]
    }
] // Part II (3a–4d) — “Part 3” section JSON structure (fields only have descriptiveId)

const part4 = [
    {
        descriptiveId: "totPartcpBoyCnt",
        label: "5. Total number of participants at the beginning of the plan year",
        description: "Total participants at the beginning of the plan year.",
        type: "text",
        validation:
            "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
    },
    {
        label:
            "6. Number of participants as of the end of the plan year unless otherwise stated",
        type: "group",
        fields: [
            {
                descriptiveId: "totActPartcpBoyCnt",
                label: "6a(1). Total number of active participants at the beginning of the plan year",
                description: "Active participants at beginning of plan year.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "totActivePartcpCnt",
                label: "6a(2). Total number of active participants at the end of the plan year",
                description: "Active participants at end of plan year.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "rtdSepPartcpRcvgCnt",
                label: "6b. Retired or separated participants receiving benefits",
                description: "Retired/separated participants receiving benefits.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "rtdSepPartcpFutCnt",
                label: "6c. Other retired or separated participants entitled to future benefits",
                description: "Retired/separated participants entitled to future benefits.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "subtlActRtdSepCnt",
                label: "6d. Subtotal. Add lines 6a(2), 6b, and 6c",
                description: "Subtotal of lines 6a(2), 6b, and 6c.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "benefRcvgBnftCnt",
                label:
                    "6e. Deceased participants whose beneficiaries are receiving or are entitled to receive benefits",
                description: "Deceased participants with beneficiaries receiving/entitled to benefits.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "totActRtdSepBenefCnt",
                label: "6f. Total. Add lines 6d and 6e",
                description: "Total of lines 6d and 6e.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "partcpAccountBalCntBoy",
                label:
                    "6g(1). Number of participants with account balances as of the beginning of the plan year",
                description: "Participants with account balances at beginning of plan year.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "partcpAccountBalCnt",
                label:
                    "6g(2). Number of participants with account balances as of the end of the plan year",
                description: "Participants with account balances at end of plan year.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            },
            {
                descriptiveId: "sepPartcpPartlVstdCnt",
                label:
                    "6h. Number of participants who terminated employment during the plan year with accrued benefits that were less than 100% vested",
                description: "Separated participants with accrued benefits < 100% vested.",
                type: "text",
                validation:
                    "Valid values for this field include unsigned integers up to a maximum of 99999999 (8 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
            }
        ]
    },
    {
        descriptiveId: "contribEmployersCnt",
        label:
            "7. Enter the total number of employers obligated to contribute to the plan (only multiemployer plans complete this item)",
        description: "Total number of contributing employers (multiemployer plans).",
        type: "text",
        validation:
            "Valid values for this field include unsigned integers up to a maximum of 9999 (4 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
    }
]

const part5 = [{
    label: "8. Plan Characteristics Codes",
    type: "group",
    fields: [
        {
            descriptiveId: "typePensionBnftCode",
            label: "8a. Pension Codes (repeatable)",
            description:
                "Enter applicable pension feature codes. All possible codes allowed by the validation rule (first char 1-3, second char A-Z): " +
                "1A, 1B, 1C, 1D, 1E, 1F, 1G, 1H, 1I, 1J, 1K, 1L, 1M, 1N, 1O, 1P, 1Q, 1R, 1S, 1T, 1U, 1V, 1W, 1X, 1Y, 1Z, " +
                "2A, 2B, 2C, 2D, 2E, 2F, 2G, 2H, 2I, 2J, 2K, 2L, 2M, 2N, 2O, 2P, 2Q, 2R, 2S, 2T, 2U, 2V, 2W, 2X, 2Y, 2Z, " +
                "3A, 3B, 3C, 3D, 3E, 3F, 3G, 3H, 3I, 3J, 3K, 3L, 3M, 3N, 3O, 3P, 3Q, 3R, 3S, 3T, 3U, 3V, 3W, 3X, 3Y, 3Z.",
            type: "text",
            validation:
                "Valid values for this field include 2-character codes where the first character is 1-3 and the second character is A-Z.",
            repeatable: true
        },
        {
            descriptiveId: "typeWelfareBnftCode",
            label: "8b. Welfare Codes (repeatable)",
            description:
                "Enter applicable welfare feature codes. All possible codes allowed by the validation rule (first char 4, second char A-Z): " +
                "4A, 4B, 4C, 4D, 4E, 4F, 4G, 4H, 4I, 4J, 4K, 4L, 4M, 4N, 4O, 4P, 4Q, 4R, 4S, 4T, 4U, 4V, 4W, 4X, 4Y, 4Z.",
            type: "text",
            validation:
                "Valid values for this field include 2-character codes where the first character is 4 and the second character is A-Z.",
            repeatable: true
        }
    ]
}
]

const part6 = [
    {
        label: "Part II — Basic Plan Information (Lines 9–10)",
        type: "group",
        fields: [
            {
                label: "9a. Plan funding arrangement (check all that apply)",
                type: "checkbox-group",
                options: [
                    { descriptiveId: "fundingArrangement_insuranceInd", label: "Insurance", type: "checkbox" },
                    { descriptiveId: "fundingArrangement_cdSection412Ind", label: "Code section 412(e)(3) insurance contracts", type: "checkbox" },
                    { descriptiveId: "fundingArrangement_trustInd", label: "Trust", type: "checkbox" },
                    { descriptiveId: "fundingArrangement_generalAssetInd", label: "General assets of the sponsor", type: "checkbox" }
                ]
            },
            {
                label: "9b. Plan benefit arrangement (check all that apply)",
                type: "checkbox-group",
                options: [
                    { descriptiveId: "benefitArrangement_insuranceInd", label: "Insurance", type: "checkbox" },
                    { descriptiveId: "benefitArrangement_cdSection412Ind", label: "Code section 412(e)(3) insurance contracts", type: "checkbox" },
                    { descriptiveId: "benefitArrangement_trustInd", label: "Trust", type: "checkbox" },
                    { descriptiveId: "benefitArrangement_generalAssetInd", label: "General assets of the sponsor", type: "checkbox" }
                ]
            },
            {
                label: "10. Schedules attached",
                type: "group",
                fields: [
                    {
                        label: "10a. Pension Schedules",
                        type: "group",
                        fields: [
                            { descriptiveId: "schRAttachedInd", label: "R (Retirement Plan Information)", type: "checkbox" },
                            { descriptiveId: "schMBAttachedInd", label: "MB (Multiemployer Defined Benefit Plan and Certain Money Purchase Plan Actuarial Information)", type: "checkbox" },
                            { descriptiveId: "schSBAttachedInd", label: "SB (Single-Employer Defined Benefit Plan Actuarial Information)", type: "checkbox" },
                            { descriptiveId: "schDCGAttachedInd", label: "DCG (Individual Plan Information)", type: "checkbox" },
                            {
                                descriptiveId: "schDCGNumberAttached",
                                label: "DCG — Number Attached",
                                description: "Number of Schedule DCG documents attached.",
                                type: "text",
                                validation:
                                    "Valid values for this field include unsigned integers up to a maximum of 9999 (4 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
                            },
                            { descriptiveId: "schMEPAttachedInd", label: "MEP (Multiple-Employer Retirement Plan Information)", type: "checkbox" }
                        ]
                    },
                    {
                        label: "10b. General Schedules",
                        type: "group",
                        fields: [
                            { descriptiveId: "schHAttachedInd", label: "H (Financial Information)", type: "checkbox" },
                            { descriptiveId: "schIAttachedInd", label: "I (Financial Information - Small Plan)", type: "checkbox" },
                            { descriptiveId: "schAAttachedInd", label: "A (Insurance Information)", type: "checkbox" },
                            {
                                descriptiveId: "schANumberAttached",
                                label: "A — Number Attached",
                                description: "Number of Schedule A documents attached.",
                                type: "text",
                                validation:
                                    "Valid values for this field include unsigned integers up to a maximum of 9999 (4 digits). Commas cannot be typed into this field, but are shown in IFILE for display purposes only."
                            },
                            { descriptiveId: "schCAttachedInd", label: "C (Service Provider Information)", type: "checkbox" },
                            { descriptiveId: "schDAttachedInd", label: "D (DFE/Participating Plan Information)", type: "checkbox" },
                            { descriptiveId: "schGAttachedInd", label: "G (Financial Transaction Schedules)", type: "checkbox" }
                        ]
                    }
                ]
            }
        ]
    }
]

const part7 = [
    {
        label: "Part III — Form M-1 Compliance Information",
        type: "group",
        fields: [
            {
                descriptiveId: "subjM1FilingRqmtInd",
                label: "11a. If the plan provides welfare benefits, was the plan subject to the Form M-1 filing requirements during the plan year?",
                description: "Yes/No indicator. In XML this is coded (commonly 1=Yes, 2=No).",
                type: "radio-group",
                options: [
                    { value: 1, label: "Yes" },
                    { value: 2, label: "No" }
                ]
            },
            {
                descriptiveId: "complianceM1FilingRqmtInd",
                label: "11b. Is the plan currently in compliance with the Form M-1 filing requirements?",
                description: "Yes/No indicator. In XML this is coded (commonly 1=Yes, 2=No).",
                type: "radio-group",
                options: [
                    { value: 1, label: "Yes" },
                    { value: 2, label: "No" }
                ]
            },
            {
                descriptiveId: "m1ReceiptConfirmationCode",
                label: "11c. Receipt Confirmation Code",
                description: "Receipt Confirmation Code for the Form M-1 annual report.",
                type: "text",
                validation:
                    "Valid values for this field include numeric strings of exactly 12 digits. All other characters, including hyphens, parentheses, or spaces, are invalid."
            }
        ]
    }
]

export { customNotes, form5500Structure, part1Mapping, part2, part3, part4, part5, part6, part7 };
