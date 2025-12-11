/**
 * ALWAYS-VALID Form 5500 XML generator.
 * 
 * Rules implemented:
 * - Every tag from the known-valid XML always appears (never omitted).
 * - Defaults exactly follow the known-valid XML.
 * - Optional fields only blank their *text*, never remove tags.
 * - Required-when flags enforced:
 *    - ExtSpecialText required if ExtSpecialInd = 1
 *    - TypeDFEPlanEntityCd always included (blank allowed)
 *    - M1ReceiptConfirmationCode required if SubjM1FilingRqmtInd != 0
 * - PensionCodeTable and WelfareCodeTable always generated correctly.
 */

export function generateXML(values = {}) {

    const v = (key, fallback = '') => {
        const raw = values[key];
        if (raw === undefined || raw === null) return fallback.toString();
        return raw.toString().trim();
    };

    const timestamp = new Date().toISOString().slice(0, 19) + '-06:00';

    // === CONDITIONAL LOGIC ENFORCEMENT ===
    const extSpecialInd = v('filingUnder_specialExtension', '0');
    const extSpecialText = (extSpecialInd === '1')
        ? v('specialExtension_description', 'Special Extension Applied')
        : '';

    const subjM1 = v('subjM1FilingRqmtInd', '0');
    const m1ReceiptCode = (subjM1 !== '0')
        ? v('m1ReceiptConfirmationCode', '000000000000')
        : '';

    // Pension/Welfare codes always exist (per valid XML)
    const pensionCodes = (v('typePensionBnftCode') || '1B')
        .split(',')
        .map(x => x.trim())
        .filter(x => x);

    const welfareCodes = (v('typeWelfareBnftCode') || '4B')
        .split(',')
        .map(x => x.trim())
        .filter(x => x);

    // === XML START ===
    return `
<efast:Filing xmlns:efast='http://efast.gov/2024'>
  <efast:FilingHeader xmlns:efast="http://efast.gov/2024">
    <efast:FilingId>000000000000000000000</efast:FilingId>
    <efast:Timestamp>${timestamp}</efast:Timestamp>
    <efast:EIN>${v('employerEin', '121212121')}</efast:EIN>
    <efast:PN>${v('planNumber', '112')}</efast:PN>
    <efast:PlanYearBeginDate>${v('planYearBeginDate', '2024-01-01')}</efast:PlanYearBeginDate>
    <efast:PlanYearEndDate>${v('planYearEndDate', '2024-12-31')}</efast:PlanYearEndDate>
    <efast:AmendedInd>${v('returnReportIs_amended', '1')}</efast:AmendedInd>
    <efast:FormYear>${v('formYear', '2024')}</efast:FormYear>
    <efast:FormVersion>2024v01.00</efast:FormVersion>
    <efast:PriorYearInd>0</efast:PriorYearInd>
    <efast:FilingSoftwareId>000000000</efast:FilingSoftwareId>
  </efast:FilingHeader>

  <efast:FilingData>
    <efast:Form5500 xmlns:efast="http://efast.gov/2024">

      <efast:PlanYearBeginDate>${v('planYearBeginDate', '2024-01-01')}</efast:PlanYearBeginDate>
      <efast:PlanYearEndDate>${v('planYearEndDate', '2024-12-31')}</efast:PlanYearEndDate>

      <efast:TypePlanEntityCd>${v('returnReportFor_planType', '4')}</efast:TypePlanEntityCd>
      <efast:TypeDFEPlanEntityCd>${v('returnReportFor_DFE_typeCode', 'C')}</efast:TypeDFEPlanEntityCd>

      <efast:InitialFilingInd>${v('returnReportIs_first', '1')}</efast:InitialFilingInd>
      <efast:AmendedInd>${v('returnReportIs_amended', '1')}</efast:AmendedInd>
      <efast:FinalFilingInd>${v('returnReportIs_final', '1')}</efast:FinalFilingInd>
      <efast:ShortPlanYrInd>${v('returnReportIs_shortPlanYear', '1')}</efast:ShortPlanYrInd>

      <efast:CollectiveBargainInd>${v('collectivelyBargainedPlan', '1')}</efast:CollectiveBargainInd>
      <efast:Form5558ApplicationFiledInd>${v('filingUnder_Form5558', '1')}</efast:Form5558ApplicationFiledInd>
      <efast:ExtAutomaticInd>${v('filingUnder_automaticExtension', '1')}</efast:ExtAutomaticInd>
      <efast:DFVCProgramInd>${v('filingUnder_dfvcProgram', '1')}</efast:DFVCProgramInd>

      <efast:ExtSpecialInd>${extSpecialInd}</efast:ExtSpecialInd>
      <efast:ExtSpecialText>${extSpecialText}</efast:ExtSpecialText>

      <efast:AdoptedPlanSECUREAct>${v('retroactivelyAdoptedPlan', '1')}</efast:AdoptedPlanSECUREAct>

      <efast:PlanName>${v('planName', 'Quin Slater')}</efast:PlanName>
      <efast:SponsDfePlanNum>${v('planNumber', '112')}</efast:SponsDfePlanNum>
      <efast:PlanEffDate>${v('effectiveDate', '2024-12-12')}</efast:PlanEffDate>

      <efast:SponsorDfe>
        <efast:Name>${v('sponsorName', 'Sebastian Dudley')}</efast:Name>
        <efast:DbaName>${v('sponsorDBA', 'Piper Berry')}</efast:DbaName>
        <efast:CareOfName>${v('sponsorCareOf', 'Quin Hill')}</efast:CareOfName>

        <efast:USMailingAddress>
          <efast:AddressLine1>${v('sponsorAddress1', '95 New Couet consert')}</efast:AddressLine1>
          <efast:AddressLine2>${v('sponsorAddress2', 'Aliquip laborio')}</efast:AddressLine2>
          <efast:City>${v('sponsorCity', 'Volupt')}</efast:City>
          <efast:State>${v('sponsorState', 'GA')}</efast:State>
          <efast:ZipCode>${v('sponsorZip', '94525')}</efast:ZipCode>
        </efast:USMailingAddress>

        <efast:USLocationAddress>
          <efast:AddressLine1>${v('locationAddress1', '95 New Court')}</efast:AddressLine1>
          <efast:AddressLine2>${v('locationAddress2', 'Aliquip laboriosam maxime et conse')}</efast:AddressLine2>
          <efast:City>${v('locationCity', 'Voluptas animi tenetu')}</efast:City>
          <efast:State>${v('locationState', 'AZ')}</efast:State>
          <efast:ZipCode>${v('locationZip', '94525')}</efast:ZipCode>
        </efast:USLocationAddress>

        <efast:ForeignPhoneNum>${v('sponsorPhone', '+12121212121212121212')}</efast:ForeignPhoneNum>
        <efast:EIN>${v('employerEin', '121212121')}</efast:EIN>
      </efast:SponsorDfe>

      <efast:BusinessCode>${v('businessCode', '111111')}</efast:BusinessCode>

      <efast:Administrator>
        <efast:Name>${v('administratorName', 'Troy Hendrix')}</efast:Name>
        <efast:CareOfName>${v('administratorCareOfName', 'Reece Valenzuela')}</efast:CareOfName>
        <efast:USAddress>
          <efast:AddressLine1>${v('administratorAddress1', '67 East Oak Court')}</efast:AddressLine1>
          <efast:AddressLine2>${v('administratorAddress2', 'Nisi non1')}</efast:AddressLine2>
          <efast:City>${v('administratorCity', 'Veniam facere volupta')}</efast:City>
          <efast:State>${v('administratorState', 'OR')}</efast:State>
          <efast:ZipCode>${v('administratorZip', '19726')}</efast:ZipCode>
        </efast:USAddress>
        <efast:EIN>${v('administratorEin', '121212121')}</efast:EIN>
        <efast:PhoneNum>${v('administratorPhoneNumber', '1694865558')}</efast:PhoneNum>
      </efast:Administrator>

      <efast:LastRptPlanName>${v('lastRptPlanName', 'Knox Holcomb')}</efast:LastRptPlanName>
      <efast:LastRptSponsName>${v('lastRptSponsorName', 'Alec Bush')}</efast:LastRptSponsName>
      <efast:LastRptSponsEIN>${v('lastRptSponsorEin', '121212121')}</efast:LastRptSponsEIN>
      <efast:LastRptPlanNum>${v('lastRptPlanNumber', '121')}</efast:LastRptPlanNum>

      <efast:TotPartcpBoyCnt>${v('totPartcpBoyCnt', '1')}</efast:TotPartcpBoyCnt>
      <efast:TotActPartcpBoyCnt>${v('totActPartcpBoyCnt', '1')}</efast:TotActPartcpBoyCnt>
      <efast:TotActivePartcpCnt>${v('totActivePartcpCnt', '1')}</efast:TotActivePartcpCnt>
      <efast:RtdSepPartcpRcvgCnt>${v('rtdSepPartcpRcvgCnt', '1')}</efast:RtdSepPartcpRcvgCnt>
      <efast:RtdSepPartcpFutCnt>${v('rtdSepPartcpFutCnt', '1')}</efast:RtdSepPartcpFutCnt>
      <efast:SubtlActRtdSepCnt>${v('subtlActRtdSepCnt', '3')}</efast:SubtlActRtdSepCnt>
      <efast:BenefRcvgBnftCnt>${v('benefRcvgBnftCnt', '1')}</efast:BenefRcvgBnftCnt>
      <efast:TotActRtdSepBenefCnt>${v('totActRtdSepBenefCnt', '4')}</efast:TotActRtdSepBenefCnt>
      <efast:PartcpAccountBalCntBoy>${v('partcpAccountBalCntBoy', '1')}</efast:PartcpAccountBalCntBoy>
      <efast:PartcpAccountBalCnt>${v('partcpAccountBalCnt', '1')}</efast:PartcpAccountBalCnt>
      <efast:SepPartcpPartlVstdCnt>${v('sepPartcpPartlVstdCnt', '1')}</efast:SepPartcpPartlVstdCnt>
      <efast:ContribEmployersCnt>${v('contribEmployersCnt', '1')}</efast:ContribEmployersCnt>

      ${pensionCodes.map(code => `
      <efast:PensionCodeTable>
        <efast:TypePensionBnftCode>${code}</efast:TypePensionBnftCode>
      </efast:PensionCodeTable>`).join('')}

      ${welfareCodes.map(code => `
      <efast:WelfareCodeTable>
        <efast:TypeWelfareBnftCode>${code}</efast:TypeWelfareBnftCode>
      </efast:WelfareCodeTable>`).join('')}

      <efast:FundingArrangement>
        <efast:InsuranceInd>${v('fundingArrangement_insuranceInd', '1')}</efast:InsuranceInd>
        <efast:CdSection412Ind>${v('fundingArrangement_cdSection412Ind', '0')}</efast:CdSection412Ind>
        <efast:TrustInd>${v('fundingArrangement_trustInd', '0')}</efast:TrustInd>
        <efast:GeneralAssetInd>${v('fundingArrangement_generalAssetInd', '0')}</efast:GeneralAssetInd>
      </efast:FundingArrangement>

      <efast:BenefitArrangement>
        <efast:InsuranceInd>${v('benefitArrangement_insuranceInd', '1')}</efast:InsuranceInd>
        <efast:CdSection412Ind>${v('benefitArrangement_cdSection412Ind', '0')}</efast:CdSection412Ind>
        <efast:TrustInd>${v('benefitArrangement_trustInd', '0')}</efast:TrustInd>
        <efast:GeneralAssetInd>${v('benefitArrangement_generalAssetInd', '1')}</efast:GeneralAssetInd>
      </efast:BenefitArrangement>

      <efast:SchRAttachedInd>${v('schRAttachedInd', '1')}</efast:SchRAttachedInd>
      <efast:SchMBAttachedInd>${v('schMBAttachedInd', '0')}</efast:SchMBAttachedInd>
      <efast:SchSBAttachedInd>${v('schSBAttachedInd', '0')}</efast:SchSBAttachedInd>
      <efast:SchDCGAttachedInd>${v('schDCGAttachedInd', '0')}</efast:SchDCGAttachedInd>
      <efast:SchMEPAttachedInd>${v('schMEPAttachedInd', '1')}</efast:SchMEPAttachedInd>
      <efast:SchHAttachedInd>${v('schHAttachedInd', '0')}</efast:SchHAttachedInd>
      <efast:SchIAttachedInd>${v('schIAttachedInd', '1')}</efast:SchIAttachedInd>
      <efast:SchAAttachedInd>${v('schAAttachedInd', '0')}</efast:SchAAttachedInd>
      <efast:SchCAttachedInd>${v('schCAttachedInd', '0')}</efast:SchCAttachedInd>
      <efast:SchDAttachedInd>${v('schDAttachedInd', '0')}</efast:SchDAttachedInd>
      <efast:SchGAttachedInd>${v('schGAttachedInd', '0')}</efast:SchGAttachedInd>

      <efast:SubjM1FilingRqmtInd>${subjM1}</efast:SubjM1FilingRqmtInd>
      <efast:ComplianceM1FilingRqmtInd>${v('complianceM1FilingRqmtInd', '1')}</efast:ComplianceM1FilingRqmtInd>

      <efast:M1ReceiptConfirmationCode>${m1ReceiptCode}</efast:M1ReceiptConfirmationCode>

    </efast:Form5500>
  </efast:FilingData>
</efast:Filing>
`;
}
