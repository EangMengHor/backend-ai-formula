# Form 5500 E-Filing Field Definitions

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

### Filing Header

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| filingId | string | ✓ Yes | Unique filing identifier (21 characters) |
| formYear | string | ✓ Yes | Form year (4 digits) |
| filingSoftwareId | string | ✓ Yes | Software ID (9 characters) |

### Part 1 - Plan Year and Identification

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| planYearBeginDate | date | ✓ Yes | Plan year beginning date (YYYY-MM-DD format) |
| planYearEndDate | date | ✓ Yes | Plan year ending date (YYYY-MM-DD format) |
| typePlanEntityCd | enum: 1, 2, 3, 4 | No | Type of plan entity code (1-4) |
| typeDFEPlanEntityCd | enum: C, D, E, G, M, P | Required if typePlanEntityCd is 4 | DFE type code (required if plan type is DFE) |
| initialFilingInd | checkbox | No | Check if this is the first filing for this plan (1=Yes, 0=No) |
| amendedInd | checkbox | No | Check if this is an amended filing (1=Yes, 0=No) |
| finalFilingInd | checkbox | No | Check if this is the final filing for this plan (1=Yes, 0=No) |
| shortPlanYrInd | checkbox | No | Check if this is a short plan year (1=Yes, 0=No) |
| collectiveBargainInd | checkbox | No | Is this a collectively bargained plan? (1=Yes, 0=No) |
| form5558ApplicationFiledInd | checkbox | No | Was Form 5558 extension application filed? (1=Yes, 0=No) |
| extAutomaticInd | checkbox | No | Filing under automatic extension? (1=Yes, 0=No) |
| dfvcProgramInd | checkbox | No | Filing under DFVC Program? (1=Yes, 0=No) |
| extSpecialInd | checkbox | No | Filing under special extension? (1=Yes, 0=No) |
| extSpecialText | string | Required if extSpecialInd is 1 | Special extension description (max 35 chars) |
| adoptedPlanSECUREAct | checkbox | No | Plan retroactively adopted under SECURE Act? (1=Yes, 0=No) |

### Part 2 - Plan Sponsor Information

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| planName | string | ✓ Yes | Full legal name of the plan |
| planNumber | string | ✓ Yes | Three-digit plan number (e.g., 001, 002) |
| planEffDate | date | No | Plan effective date (YYYY-MM-DD format) |
| sponsorName | string | ✓ Yes | Full legal name of the plan sponsor/employer |
| sponsorDbaName | string | No | Sponsor doing business as (DBA) name |
| sponsorCareOfName | string | No | Sponsor care of (c/o) name |
| sponsorAddressLine1 | string | ✓ Yes | Sponsor mailing address line 1 |
| sponsorAddressLine2 | string | No | Sponsor mailing address line 2 |
| sponsorCity | string | ✓ Yes | Sponsor city |
| sponsorState | enum | ✓ Yes | Sponsor state (2-letter code, e.g., CA, NY, TX) |
| sponsorZipCode | string | ✓ Yes | Sponsor ZIP code (5 digits or 5+4 format) |
| locationAddressLine1 | string | No | Location address line 1 (if different from mailing) |
| locationAddressLine2 | string | No | Location address line 2 |
| locationCity | string | No | Location city |
| locationState | enum | No | Location state (2-letter code) |
| locationZipCode | string | No | Location ZIP code |
| employerEin | string | ✓ Yes | Employer Identification Number (9 digits, no dashes) |
| sponsorPhoneNum | string | No | Sponsor phone number (10 digits, no formatting) |
| sponsorForeignPhoneNum | string | No | Sponsor foreign phone number (with country code) |
| businessCode | string | No | NAICS Business Code (6 digits) |

### Part 3 - Administrator Information

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| adminNameSameAsSponsorInd | checkbox | No | Administrator same as sponsor? (1=Yes, 0=No) |
| adminName | string | Required if adminNameSameAsSponsorInd is not 1 | Administrator name (if different from sponsor) |
| adminCareOfName | string | No | Administrator care of (c/o) name |
| adminAddressLine1 | string | No | Administrator address line 1 |
| adminAddressLine2 | string | No | Administrator address line 2 |
| adminCity | string | No | Administrator city |
| adminState | enum | No | Administrator state (2-letter code) |
| adminZipCode | string | No | Administrator ZIP code |
| adminEin | string | No | Administrator EIN (9 digits) |
| adminPhoneNum | string | No | Administrator phone number (10 digits) |
| lastRptPlanName | string | No | Plan name from last report (if changed) |
| lastRptSponsName | string | No | Sponsor name from last report (if changed) |
| lastRptSponsEIN | string | No | Sponsor EIN from last report (if changed) |
| lastRptPlanNum | string | No | Plan number from last report (if changed) |

### Part 4 - Participant Information

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| totPartcpBoyCnt | integer | No | Total participants at beginning of plan year |
| totActPartcpBoyCnt | integer | No | Active participants at beginning of plan year |
| totActivePartcpCnt | integer | No | Active participants at end of plan year |
| rtdSepPartcpRcvgCnt | integer | No | Retired/separated participants receiving benefits |
| rtdSepPartcpFutCnt | integer | No | Retired/separated participants entitled to future benefits |
| subtlActRtdSepCnt | integer | No | Subtotal of active and retired/separated participants |
| benefRcvgBnftCnt | integer | No | Deceased participants beneficiaries receiving benefits |
| totActRtdSepBenefCnt | integer | No | Total of all participant categories |
| partcpAccountBalCntBoy | integer | No | Participants with account balances at beginning of year |
| partcpAccountBalCnt | integer | No | Participants with account balances at end of year |
| sepPartcpPartlVstdCnt | integer | No | Separated participants with partial vesting |
| contribEmployersCnt | integer | No | Number of contributing employers |

### Part 5 - Plan Characteristics

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| pensionBnftCodes | array | No | Pension benefit codes (e.g., 1A, 1B, 2C) |
| welfareBnftCodes | array | No | Welfare benefit codes (e.g., 4A, 4B, 4C) |

### Part 6 - Funding and Benefit Arrangements

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| fundingInsuranceInd | checkbox | No | Funding through insurance? (1=Yes, 0=No) |
| fundingCdSection412Ind | checkbox | No | Funding through Code Section 412(e)(3)? (1=Yes, 0=No) |
| fundingTrustInd | checkbox | No | Funding through trust? (1=Yes, 0=No) |
| fundingGeneralAssetInd | checkbox | No | Funding through general assets? (1=Yes, 0=No) |
| benefitInsuranceInd | checkbox | No | Benefits through insurance? (1=Yes, 0=No) |
| benefitCdSection412Ind | checkbox | No | Benefits through Code Section 412(e)(3)? (1=Yes, 0=No) |
| benefitTrustInd | checkbox | No | Benefits through trust? (1=Yes, 0=No) |
| benefitGeneralAssetInd | checkbox | No | Benefits through general assets? (1=Yes, 0=No) |
| schRAttachedInd | checkbox | No | Schedule R attached? |
| schMBAttachedInd | checkbox | No | Schedule MB attached? |
| schSBAttachedInd | checkbox | No | Schedule SB attached? |
| schDCGAttachedInd | checkbox | No | Schedule DCG attached? |
| schMEPAttachedInd | checkbox | No | Schedule MEP attached? |
| schHAttachedInd | checkbox | No | Schedule H attached? |
| schIAttachedInd | checkbox | No | Schedule I attached? |
| schAAttachedInd | checkbox | No | Schedule A attached? |
| schCAttachedInd | checkbox | No | Schedule C attached? |
| schDAttachedInd | checkbox | No | Schedule D attached? |
| schGAttachedInd | checkbox | No | Schedule G attached? |

### Part 7 - M-1 Filing

| Field ID | Type | Required | Description |
|----------|------|----------|-------------|
| subjM1FilingRqmtInd | enum: 0, 1, 2 | No | Subject to Form M-1 filing requirement? |
| complianceM1FilingRqmtInd | enum: 0, 1, 2 | No | In compliance with Form M-1 filing requirement? |
| m1ReceiptConfirmationCode | string | Required if subjM1FilingRqmtInd is 1 | M-1 Receipt Confirmation Code (12 digits) |

## ENUM VALUE REFERENCES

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

