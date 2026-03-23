/**
 * Form 5500 E-File Agent
 * 
 * AI-powered Form 5500 e-filing workflow with:
 * - Dynamic XSD-based context generation
 * - Robust XML building and validation
 * - Vector store integration for document analysis
 * 
 * @module eFile
 */

import { openaiLLm } from "../../../lang/llms.js";
import { GPT5 } from "../../../lang/llmModels.js";
import { tool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

// Import our ROBUST schema-driven library modules (RECOMMENDED)
import { Form5500XmlBuilder, createForm5500XmlBuilder } from './lib/Form5500XmlBuilder.js';
import { Form5500SchemaParser } from './lib/Form5500SchemaParser.js';
import { XMLValidator, createXMLValidator } from './lib/xmlValidator.js';
import { generateAIContext, generateEnhancedAIContext, normalizeValues, validateFields, FORM5500_FIELDS } from './lib/fieldMapper.js';

// Import existing dependencies
import { fileDataVector, textAda002 } from "../../../../config/constants.js";
import { queryPinecone } from "../../../pineconeStore.js";

// Import database utilities for persistence
import { updateFinalResult } from '../../../../db/services/EFilling/updateFinalResult.js';
import { updateEntryForErrorById } from '../../../../db/services/EFilling/updateEntryForErrorById.js';
import { deductCredit } from '../../deductCredit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Using 2024 schema as DOL only supports 2022-2024 form years
const SCHEMA_DIR = path.join(__dirname, 'schema2024');

/**
 * Form 5500 E-File Class
 * Orchestrates AI-powered form filling and XML generation
 */
class EFile {
    constructor({ namespace, sessionId, formId = null, userId = null, serviceId = null, creditToDeduct = null }) {
        this.namespace = namespace;
        this.sessionId = sessionId;
        this.formId = formId;
        this.userId = userId;
        this.serviceId = serviceId;
        this.creditToDeduct = creditToDeduct;
        this.xmlBuilder = null;
        this.xmlValidator = null;

        console.log('[EFile] Initialized with:');
        console.log(`  - Namespace: ${namespace}`);
        console.log(`  - Session ID: ${sessionId}`);
        console.log(`  - Form ID: ${formId}`);
        console.log(`  - User ID: ${userId}`);
    }

    /**
     * Initialize XML builder and validator
     * Uses the ROBUST schema-driven Form5500XmlBuilder
     */
    async initializeComponents() {
        console.log('[EFile] Initializing XML components...');
        console.log('[EFile] Using ROBUST schema-driven Form5500XmlBuilder');

        // Initialize Schema-Driven XML Builder (RECOMMENDED)
        this.xmlBuilder = await createForm5500XmlBuilder(SCHEMA_DIR);
        console.log('[EFile] Form5500XmlBuilder initialized with XSD schema');

        // Initialize XML Validator
        try {
            this.xmlValidator = await createXMLValidator(SCHEMA_DIR);
            console.log('[EFile] XMLValidator initialized');
        } catch (err) {
            console.warn('[EFile] XMLValidator not available:', err.message);
            this.xmlValidator = null;
        }

        console.log('[EFile] XML components initialized successfully');
    }

    /**
     * Build dynamic context for AI agent from field definitions
     * This replaces the hardcoded constants.js context
     */
    buildDynamicContext() {
        console.log('[EFile] Building ENHANCED AI context with comprehensive validation rules...');

        // Use the new enhanced context with complete field specifications
        let context = generateEnhancedAIContext();

        // Add extraction strategy
        context += `
## EXTRACTION STRATEGY

When extracting information from user documents, follow this priority:

1. **Plan Documents** - Trust agreements, plan documents, SPDs
2. **Financial Statements** - Audited reports, Form 5500 schedules
3. **Corporate Documents** - Articles of incorporation, EIN letters
4. **Census Data** - Participant counts, eligibility records
5. **Insurance Policies** - Group health, life, disability contracts

### Key Information to Extract

**From Plan Documents:**
- Plan name (official name from trust agreement)
- Plan number (3 digits)
- Effective date
- Plan type (pension vs welfare, single vs multi-employer)
- Benefit codes

**From Corporate/Employer Documents:**
- Sponsor legal name
- DBA name (if applicable)
- EIN (9 digits)
- Business address
- Phone number
- NAICS business code

**From Financial/Census Data:**
- Participant counts (active, retired, beneficiaries)
- Account balances
- Contributing employers count

---

## OUTPUT FORMAT

You MUST output a valid JSON object with this EXACT structure:

\`\`\`json
{
  "values": {
    "planYearBeginDate": "2025-01-01",
    "planYearEndDate": "2025-12-31",
    "planName": "Company 401(k) Plan",
    "planNumber": "001",
    "sponsorName": "ABC Corporation",
    "employerEin": "123456789",
    "sponsorAddressLine1": "123 Main Street",
    "sponsorCity": "New York",
    "sponsorState": "NY",
    "sponsorZipCode": "10001"
  },
  "confidence": {
    "planName": "high",
    "planNumber": "medium",
    "employerEin": "high"
  },
  "missingFields": [
    "businessCode",
    "sponsorPhoneNum"
  ],
  "notes": [
    "Plan number extracted from document header",
    "EIN confirmed from IRS letter attachment"
  ]
}
\`\`\`

### CRITICAL OUTPUT RULES:
1. Output ONLY the JSON object - no markdown, no explanations
2. Use EXACT field IDs from the definitions above
3. Format dates as YYYY-MM-DD
4. Format EINs as 9 digits (no dashes)
5. Format states as 2-letter uppercase codes
6. Use "1" for Yes/checked, "0" for No/unchecked on checkboxes
7. Include confidence level for each extracted field
8. List fields that couldn't be found in missingFields
`;

        console.log('[EFile] Dynamic context built successfully');
        return context;
    }

    /**
     * Create vector store query tool with internal AI sub-agent
     */
    createVectorStoreQueryTool() {
        const namespace = this.namespace;

        return tool(
            async ({ questions }) => {
                console.log(`[EFile] Vector store query with ${questions.length} questions`);
                const answers = [];
                const internalLLM = openaiLLm(GPT5);

                for (const question of questions) {
                    try {
                        console.log(`[EFile] Querying: "${question.substring(0, 50)}..."`);

                        // Query Pinecone vector store
                        const pineconeResults = await queryPinecone(
                            question,
                            15,
                            {
                                indexName: fileDataVector,
                                namespace: namespace,
                                embeddingModel: textAda002,
                            }
                        );

                        if (!pineconeResults || pineconeResults.length === 0) {
                            answers.push({
                                question,
                                answer: "No relevant documents found",
                                confidence: "none",
                                sources: []
                            });
                            continue;
                        }

                        // Build context from retrieved documents
                        const documentContext = pineconeResults
                            .map((doc, idx) => `[Document ${idx + 1}]\n${doc.pageContent}`)
                            .join("\n\n---\n\n");

                        // Use internal LLM to extract answer
                        const extractionPrompt = `Extract the specific information requested from the following documents.

Question: ${question}

Documents:
${documentContext}

Instructions:
1. Find the most specific and accurate answer from the documents
2. If multiple values are found, use the most authoritative source
3. If information is not found, say "NOT FOUND"
4. For numerical values, extract exact numbers without formatting
5. For dates, extract in YYYY-MM-DD format if possible
6. For names/addresses, extract complete and accurate text

Respond with JSON:
{
  "answer": "extracted value or NOT FOUND",
  "confidence": "high|medium|low|none",
  "source": "brief description of which document contained the answer",
  "reasoning": "why this answer was selected"
}`;

                        const response = await internalLLM.invoke([
                            { role: "system", content: "You are a precise document extraction specialist. Extract accurate information from provided documents." },
                            { role: "user", content: extractionPrompt }
                        ]);

                        // Parse response
                        let parsed;
                        try {
                            const jsonMatch = response.content.match(/\{[\s\S]*\}/);
                            parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {
                                answer: response.content,
                                confidence: "medium",
                                source: "direct response"
                            };
                        } catch {
                            parsed = {
                                answer: response.content,
                                confidence: "medium",
                                source: "direct response"
                            };
                        }

                        answers.push({
                            question,
                            ...parsed
                        });

                        // Properly serialize objects for logging
                        const answerDisplay = typeof parsed.answer === 'object'
                            ? JSON.stringify(parsed.answer)
                            : parsed.answer;
                        console.log(`[EFile] Answer: "${answerDisplay}" (${parsed.confidence} confidence)`);

                    } catch (error) {
                        console.error(`[EFile] Error querying "${question}":`, error.message);
                        answers.push({
                            question,
                            answer: "Error during extraction",
                            confidence: "none",
                            error: error.message
                        });
                    }
                }

                return { answers };
            },
            {
                name: "queryUserDocuments",
                description: `Query the user's uploaded documents to extract specific Form 5500 information. 
                              Use this tool to find: plan names, EINs, addresses, participant counts, 
                              benefit codes, and any other required filing data. 
                              Ask multiple specific questions to gather all needed information.`,
                schema: z.object({
                    questions: z.array(z.string()).describe(
                        "Array of specific questions to find in user documents. Each question should target specific Form 5500 field data."
                    )
                })
            }
        );
    }

    /**
     * Build the comprehensive AI agent prompt
     */
    buildAgentPrompt(dynamicContext) {
        return `You are an expert Form 5500 e-filing assistant for the Department of Labor EFAST2 system.

Your task is to extract all required information from the user's documents and generate accurate Form 5500 field values.

${dynamicContext}

## YOUR WORKFLOW

1. **GATHER INFORMATION**: Use the queryUserDocuments tool extensively to extract ALL required data from user documents. Query comprehensively - don't stop after getting basic info.

2. **ASK COMPREHENSIVE QUESTIONS**: Query for ALL fields listed in the field specifications above. For EVERY field in the context, attempt to find its value.

3. **ANALYZE AND COMPILE**: After gathering information, compile all extracted values into JSON.

4. **CRITICAL - USE EXACT FIELD NAMES**: When outputting JSON, you MUST use the EXACT field names (camelCase) from the "FIELD-BY-FIELD SPECIFICATIONS" section above. For example:
   - Use "totPartcpBoyCnt" NOT "totalParticipantsBOY" or "totalParticipantsBOYCnt"
   - Use "totActivePartcpCnt" NOT "activeParticipantsEOY" or "activeParticipantsEOYCnt"
   - Use "rtdSepPartcpRcvgCnt" NOT "retiredSeparatedParticipants" or "retiredSeparatedParticipantsCnt"
   - Use "benefRcvgBnftCnt" NOT "beneficiariesReceivingBenefits" or "beneficiariesReceivingBenefitsCnt"
   - Use "partcpAccountBalCnt" NOT "participantsWithAcctBal" or "participantsWithAcctBalEOYCnt"
   - Use "sponsorAddressLine1" NOT "sponsorAddress" or "sponsorAddr1"
   - Use "adminAddressLine1" NOT "adminAddress" or "administratorAddressLine1"

   THE FIELD NAMES ARE CASE-SENSITIVE. Use camelCase exactly as shown in the specifications.

5. **QUERY EXHAUSTIVELY**: For each major category below, query the documents thoroughly:

   **Plan Identification** (planName, planNumber, planEffDate, planYearBeginDate, planYearEndDate)
   **Sponsor** (sponsorName, sponsorDbaName, employerEin, sponsorAddressLine1, sponsorAddressLine2, sponsorCity, sponsorState, sponsorZipCode, sponsorPhoneNum, businessCode)
   **Administrator** (adminNameSameAsSponsorInd, adminName, adminAddressLine1, adminCity, adminState, adminZipCode, adminPhoneNum, adminEin)
   **Participants** (totPartcpBoyCnt, totActPartcpBoyCnt, totActivePartcpCnt, rtdSepPartcpRcvgCnt, rtdSepPartcpFutCnt, subtlActRtdSepCnt, benefRcvgBnftCnt, partcpAccountBalCntBoy, partcpAccountBalCnt, sepPartcpPartlVstdCnt, contribEmployersCnt)
   **Plan Type** (typePlanEntityCd, typeDFEPlanEntityCd, pensionBnftCodes, welfareBnftCodes)
   **Funding** (fundingInsuranceInd, fundingCdSection412Ind, fundingTrustInd, fundingGeneralAssetInd)
   **Benefits** (benefitInsuranceInd, benefitCdSection412Ind, benefitTrustInd, benefitGeneralAssetInd)
   **Filing Status** (initialFilingInd, amendedInd, finalFilingInd, shortPlanYrInd, collectiveBargainInd, form5558ApplicationFiledInd, extAutomaticInd, dfvcProgramInd, extSpecialInd, extSpecialText, adoptedPlanSECUREAct)
   **Schedules** (schRAttachedInd, schMBAttachedInd, schSBAttachedInd, schDCGAttachedInd, schMEPAttachedInd, schHAttachedInd, schIAttachedInd, schAAttachedInd, schCAttachedInd, schDAttachedInd, schGAttachedInd)
   **M-1 Filing** (subjM1FilingRqmtInd, complianceM1FilingRqmtInd, m1ReceiptConfirmationCode)

6. **OUTPUT JSON**: Return a JSON object with:
   - "values": object with ALL extracted fields using EXACT field names
   - "confidence": object with confidence level for each field
   - "missingFields": array of field names that couldn't be found
   - "notes": array of extraction notes

BEGIN by querying the user's documents comprehensively for ALL required information.`;
    }

    /**
     * Parse AI agent output to extract structured values
     */
    parseAgentOutput(agentOutput) {
        console.log('[EFile] Parsing agent output...');

        let content = agentOutput;
        if (typeof agentOutput === 'object' && agentOutput.content) {
            content = agentOutput.content;
        }

        // Try to extract JSON from the response
        let parsed = null;

        // Method 1: Direct JSON parse
        try {
            parsed = JSON.parse(content);
            console.log('[EFile] Parsed as direct JSON');
            return parsed;
        } catch { }

        // Method 2: Extract from markdown code block
        const jsonBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonBlockMatch) {
            try {
                parsed = JSON.parse(jsonBlockMatch[1].trim());
                console.log('[EFile] Extracted from markdown code block');
                return parsed;
            } catch { }
        }

        // Method 3: Find JSON object in text
        const jsonMatch = content.match(/\{[\s\S]*"values"[\s\S]*\}/);
        if (jsonMatch) {
            try {
                parsed = JSON.parse(jsonMatch[0]);
                console.log('[EFile] Extracted JSON object from text');
                return parsed;
            } catch { }
        }

        // Method 4: Try to find any JSON object
        const anyJsonMatch = content.match(/\{[\s\S]*\}/);
        if (anyJsonMatch) {
            try {
                parsed = JSON.parse(anyJsonMatch[0]);
                console.log('[EFile] Extracted generic JSON object');
                return parsed;
            } catch { }
        }

        console.warn('[EFile] Could not parse JSON from agent output');
        return {
            values: {},
            confidence: {},
            missingFields: [],
            notes: ['Failed to parse agent output - using empty values']
        };
    }

    /**
     * Validate confidence levels for extracted values
     * Ensures critical fields have acceptable confidence levels
     * @param {Object} parsedOutput - Parsed AI output with values and confidence
     * @returns {Object} Validation result with warnings/errors
     */
    validateConfidenceLevels(parsedOutput) {
        const result = {
            valid: true,
            errors: [],
            warnings: [],
            lowConfidenceFields: []
        };

        const values = parsedOutput.values || {};
        const confidence = parsedOutput.confidence || {};

        // Define critical fields that MUST have high confidence
        const criticalFields = [
            'employerEin',
            'sponsorName',
            'planName',
            'planNumber',
            'planYearBeginDate',
            'planYearEndDate'
        ];

        // Define important fields that should have at least medium confidence
        const importantFields = [
            'sponsorAddressLine1',
            'sponsorCity',
            'sponsorState',
            'sponsorZipCode',
            'typePlanEntityCd'
        ];

        // Check critical fields
        for (const field of criticalFields) {
            if (values[field]) {
                const fieldConfidence = confidence[field];

                if (!fieldConfidence || fieldConfidence === 'none') {
                    result.errors.push({
                        field,
                        message: `Critical field "${field}" has no confidence level. Value: "${values[field]}"`,
                        value: values[field],
                        confidence: fieldConfidence
                    });
                    result.valid = false;
                } else if (fieldConfidence === 'low') {
                    result.errors.push({
                        field,
                        message: `Critical field "${field}" has LOW confidence. Value may be incorrect: "${values[field]}"`,
                        value: values[field],
                        confidence: fieldConfidence
                    });
                    result.valid = false;
                } else if (fieldConfidence === 'medium') {
                    result.warnings.push({
                        field,
                        message: `Critical field "${field}" has MEDIUM confidence. Please verify: "${values[field]}"`,
                        value: values[field],
                        confidence: fieldConfidence
                    });
                    result.lowConfidenceFields.push(field);
                }
                // 'high' confidence is acceptable
            }
        }

        // Check important fields
        for (const field of importantFields) {
            if (values[field]) {
                const fieldConfidence = confidence[field];

                if (!fieldConfidence || fieldConfidence === 'none' || fieldConfidence === 'low') {
                    result.warnings.push({
                        field,
                        message: `Important field "${field}" has ${fieldConfidence || 'NO'} confidence. Please verify: "${values[field]}"`,
                        value: values[field],
                        confidence: fieldConfidence
                    });
                    result.lowConfidenceFields.push(field);
                }
            }
        }

        // Log confidence validation results
        if (result.errors.length > 0) {
            console.log('[EFile] ⚠️  CONFIDENCE VALIDATION FAILED - Critical fields have low confidence:');
            for (const err of result.errors) {
                console.log(`  ❌ ${err.field}: ${err.message}`);
            }
        }

        if (result.warnings.length > 0) {
            console.log('[EFile] ⚠️  Confidence warnings for important fields:');
            for (const warn of result.warnings) {
                console.log(`  ⚠️  ${warn.field}: ${warn.message}`);
            }
        }

        if (result.valid && result.warnings.length === 0) {
            console.log('[EFile] ✓ Confidence validation passed - all critical fields have acceptable confidence');
        }

        return result;
    }

    /**
     * Generate human-readable summary document
     */
    generateReadableSummary(values, validationResult, buildResult = {}) {
        let summary = '';

        summary += '═'.repeat(80) + '\n';
        summary += '                    FORM 5500 E-FILING SUMMARY\n';
        summary += '              Annual Return/Report of Employee Benefit Plan\n';
        summary += '═'.repeat(80) + '\n\n';

        summary += `Generated: ${new Date().toISOString()}\n`;
        summary += `Session ID: ${this.sessionId}\n\n`;

        // Validation Status
        summary += '─'.repeat(80) + '\n';
        summary += 'VALIDATION STATUS\n';
        summary += '─'.repeat(80) + '\n';
        if (validationResult.valid) {
            summary += '✓ XML validation PASSED\n';
        } else {
            summary += '✗ XML validation FAILED\n';
            if (validationResult.errors.length > 0) {
                summary += '\nErrors:\n';
                for (const err of validationResult.errors) {
                    summary += `  - ${err.message}\n`;
                }
            }
            if (validationResult.businessRuleErrors.length > 0) {
                summary += '\nBusiness Rule Errors:\n';
                for (const err of validationResult.businessRuleErrors) {
                    summary += `  - ${err.message}\n`;
                }
            }
        }
        summary += '\n';

        // *** NEW: Defaults Applied Section ***
        if (buildResult.defaultsApplied && buildResult.defaultsApplied.length > 0) {
            summary += '─'.repeat(80) + '\n';
            summary += 'DEFAULTS APPLIED (User Review Required)\n';
            summary += '─'.repeat(80) + '\n\n';
            summary += '⚠️  The following fields were not found in your documents.\n';
            summary += '    Default values were applied to make the XML valid.\n';
            summary += '    Please review and update these values if needed:\n\n';

            for (const item of buildResult.defaultsApplied) {
                summary += `  • ${item.description}:\n`;
                summary += `      Field: ${item.field}\n`;
                summary += `      Default Value: ${item.defaultValue} (${item.meaning})\n`;
                summary += `      Reason: ${item.reason}\n\n`;
            }
        }

        // *** NEW: Warnings Section ***
        if (buildResult.warnings && buildResult.warnings.length > 0) {
            summary += '─'.repeat(80) + '\n';
            summary += 'WARNINGS\n';
            summary += '─'.repeat(80) + '\n\n';

            for (const warning of buildResult.warnings) {
                summary += `  ⚠️  ${warning.message}\n`;
                if (warning.action) {
                    summary += `      Action: ${warning.action}\n`;
                }
                summary += '\n';
            }
        }
        summary += '\n';

        // Part 1 - Plan Identification
        summary += '─'.repeat(80) + '\n';
        summary += 'PART 1 - PLAN IDENTIFICATION\n';
        summary += '─'.repeat(80) + '\n\n';
        summary += `Plan Year: ${values.planYearBeginDate || 'N/A'} to ${values.planYearEndDate || 'N/A'}\n`;
        summary += `Plan Type: ${this.getPlanTypeDescription(values.typePlanEntityCd)}\n`;
        summary += `Initial Filing: ${values.initialFilingInd === '1' ? 'Yes' : 'No'}\n`;
        summary += `Amended Filing: ${values.amendedInd === '1' ? 'Yes' : 'No'}\n`;
        summary += `Final Filing: ${values.finalFilingInd === '1' ? 'Yes' : 'No'}\n`;
        summary += '\n';

        // Part 2 - Plan Information
        summary += '─'.repeat(80) + '\n';
        summary += 'PART 2 - PLAN INFORMATION\n';
        summary += '─'.repeat(80) + '\n\n';
        summary += `Plan Name: ${values.planName || 'N/A'}\n`;
        summary += `Plan Number: ${values.planNumber || 'N/A'}\n`;
        summary += `Effective Date: ${values.planEffDate || 'N/A'}\n\n`;

        summary += 'SPONSOR:\n';
        summary += `  Name: ${values.sponsorName || 'N/A'}\n`;
        summary += `  DBA: ${values.sponsorDbaName || 'N/A'}\n`;
        summary += `  EIN: ${values.employerEin || 'N/A'}\n`;
        summary += `  Address: ${values.sponsorAddressLine1 || ''} ${values.sponsorAddressLine2 || ''}\n`;
        summary += `           ${values.sponsorCity || ''}, ${values.sponsorState || ''} ${values.sponsorZipCode || ''}\n`;
        summary += `  Phone: ${values.sponsorPhoneNum || values.sponsorForeignPhoneNum || 'N/A'}\n`;
        summary += `  Business Code: ${values.businessCode || 'N/A'}\n`;
        summary += '\n';

        // Part 3 - Administrator
        summary += '─'.repeat(80) + '\n';
        summary += 'PART 3 - ADMINISTRATOR\n';
        summary += '─'.repeat(80) + '\n\n';
        if (values.adminNameSameAsSponsorInd === '1') {
            summary += 'Administrator: Same as Sponsor\n';
        } else {
            summary += `Name: ${values.adminName || 'N/A'}\n`;
            summary += `EIN: ${values.adminEin || 'N/A'}\n`;
            summary += `Address: ${values.adminAddressLine1 || ''} ${values.adminCity || ''}, ${values.adminState || ''} ${values.adminZipCode || ''}\n`;
            summary += `Phone: ${values.adminPhoneNum || 'N/A'}\n`;
        }
        summary += '\n';

        // Part 4 - Participants
        summary += '─'.repeat(80) + '\n';
        summary += 'PART 4 - PARTICIPANTS\n';
        summary += '─'.repeat(80) + '\n\n';
        summary += `Total at Beginning of Year: ${values.totPartcpBoyCnt || '0'}\n`;
        summary += `Active at Beginning of Year: ${values.totActPartcpBoyCnt || '0'}\n`;
        summary += `Active at End of Year: ${values.totActivePartcpCnt || '0'}\n`;
        summary += `Retired/Separated Receiving Benefits: ${values.rtdSepPartcpRcvgCnt || '0'}\n`;
        summary += `Retired/Separated Future Benefits: ${values.rtdSepPartcpFutCnt || '0'}\n`;
        summary += `Beneficiaries: ${values.benefRcvgBnftCnt || '0'}\n`;
        summary += `Total: ${values.totActRtdSepBenefCnt || '0'}\n`;
        summary += `With Account Balances (EOY): ${values.partcpAccountBalCnt || '0'}\n`;
        summary += `Contributing Employers: ${values.contribEmployersCnt || '0'}\n`;
        summary += '\n';

        // Part 5 - Characteristics
        summary += '─'.repeat(80) + '\n';
        summary += 'PART 5 - PLAN CHARACTERISTICS\n';
        summary += '─'.repeat(80) + '\n\n';
        summary += `Pension Benefit Codes: ${values.pensionBnftCodes || 'None'}\n`;
        summary += `Welfare Benefit Codes: ${values.welfareBnftCodes || 'None'}\n`;
        summary += '\n';

        // Part 6 - Funding
        summary += '─'.repeat(80) + '\n';
        summary += 'PART 6 - FUNDING & BENEFIT ARRANGEMENTS\n';
        summary += '─'.repeat(80) + '\n\n';
        summary += 'Funding Arrangement:\n';
        summary += `  Insurance: ${values.fundingInsuranceInd === '1' ? 'Yes' : 'No'}\n`;
        summary += `  Section 412: ${values.fundingCdSection412Ind === '1' ? 'Yes' : 'No'}\n`;
        summary += `  Trust: ${values.fundingTrustInd === '1' ? 'Yes' : 'No'}\n`;
        summary += `  General Assets: ${values.fundingGeneralAssetInd === '1' ? 'Yes' : 'No'}\n`;
        summary += '\nBenefit Arrangement:\n';
        summary += `  Insurance: ${values.benefitInsuranceInd === '1' ? 'Yes' : 'No'}\n`;
        summary += `  Section 412: ${values.benefitCdSection412Ind === '1' ? 'Yes' : 'No'}\n`;
        summary += `  Trust: ${values.benefitTrustInd === '1' ? 'Yes' : 'No'}\n`;
        summary += `  General Assets: ${values.benefitGeneralAssetInd === '1' ? 'Yes' : 'No'}\n`;
        summary += '\n';

        summary += '═'.repeat(80) + '\n';
        summary += '                         END OF SUMMARY\n';
        summary += '═'.repeat(80) + '\n';

        return summary;
    }

    /**
     * Get plan type description
     */
    getPlanTypeDescription(code) {
        const types = {
            '1': 'Multiemployer Plan',
            '2': 'Single-Employer Plan',
            '3': 'Multiple-Employer Plan (Other)',
            '4': 'DFE (Direct Filing Entity)'
        };
        return types[code] || 'Not Specified';
    }

    /**
     * Update database with final result or error
     */
    async updateDatabase({ success, XML = null, summaryText = null, errorMessage = null }) {
        if (!this.formId) {
            console.log('[EFile] No formId provided, skipping database update');
            return;
        }

        try {
            if (success) {
                console.log('[EFile] Updating database with successful result...');
                await updateFinalResult({
                    id: this.formId,
                    XML: XML,
                    reviewForUser: summaryText
                });
                console.log('[EFile] Database updated successfully');

                // Deduct credits after successful completion
                if (this.userId && this.serviceId && this.creditToDeduct) {
                    try {
                        await deductCredit(this.userId, this.serviceId, this.creditToDeduct);
                        console.log(`[EFile] Credits deducted for user ${this.userId}`);
                    } catch (creditError) {
                        console.error('[EFile] Credit deduction failed:', creditError);
                        // Don't throw - result is already saved
                    }
                }
            } else {
                console.log('[EFile] Updating database with error...');
                await updateEntryForErrorById({
                    id: this.formId,
                    errorMessage: errorMessage || 'Unknown error occurred'
                });
                console.log('[EFile] Error status updated in database');
            }
        } catch (error) {
            console.error('[EFile] Failed to update database:', error);
            throw error;
        }
    }

    /**
     * Clean up session folder after successful processing
     */
    async cleanupSessionFolder() {
        try {
            const outputDir = path.join(process.cwd(), 'processingIRSFile', this.sessionId);

            if (fs.existsSync(outputDir)) {
                fs.rmSync(outputDir, { recursive: true, force: true });
                console.log(`[EFile] Cleaned up session folder: ${outputDir}`);
            } else {
                console.log(`[EFile] Session folder does not exist: ${outputDir}`);
            }
        } catch (error) {
            console.error('[EFile] Error cleaning up session folder:', error);
            // Don't throw - cleanup failure shouldn't fail the workflow
        }
    }

    /**
     * Main initialization and execution method
     */
    async init() {
        console.log('\n' + '═'.repeat(80));
        console.log('[EFile] STARTING FORM 5500 E-FILING WORKFLOW');
        console.log('═'.repeat(80) + '\n');

        try {
            // Step 1: Initialize components
            console.log('[EFile] Step 1: Initializing XML components...');
            await this.initializeComponents();

            // Step 2: Build dynamic context
            console.log('[EFile] Step 2: Building dynamic AI context...');
            const dynamicContext = this.buildDynamicContext();

            // Step 3: Create tools and agent
            console.log('[EFile] Step 3: Creating AI agent with tools...');
            const vectorStoreTool = this.createVectorStoreQueryTool();
            const agentLLM = openaiLLm(GPT5);

            const agent = createReactAgent({
                llm: agentLLM,
                tools: [vectorStoreTool],
            });

            // Step 4: Build and execute agent prompt
            console.log('[EFile] Step 4: Executing AI agent to extract form values...');
            const agentPrompt = this.buildAgentPrompt(dynamicContext);

            const response = await agent.invoke({
                messages: [{ role: "user", content: agentPrompt }]
            });

            // Step 5: Parse agent output
            console.log('[EFile] Step 5: Parsing agent output...');
            const lastMessage = response.messages[response.messages.length - 1];
            const parsedOutput = this.parseAgentOutput(lastMessage.content);

            // Step 5a: Validate confidence levels
            console.log('[EFile] Step 5a: Validating confidence levels for extracted values...');
            const confidenceValidation = this.validateConfidenceLevels(parsedOutput);

            // STOP if critical fields have low/no confidence
            if (!confidenceValidation.valid) {
                const errorMsg = 'E-filing aborted: Critical fields have insufficient confidence levels';
                console.error(`[EFile] ❌ ${errorMsg}`);
                return {
                    success: false,
                    errors: [errorMsg],
                    confidenceErrors: confidenceValidation.errors,
                    confidenceWarnings: confidenceValidation.warnings,
                    missingFields: parsedOutput.missingFields || [],
                    message: 'AI extraction failed confidence validation. Critical fields (EIN, Plan Name, Plan Number, etc.) must have high confidence.'
                };
            }

            // Step 6: Normalize and validate values
            console.log('[EFile] Step 6: Normalizing and validating field values...');
            const normalizedValues = normalizeValues(parsedOutput.values || {});
            const fieldValidation = validateFields(normalizedValues);

            if (!fieldValidation.valid) {
                console.log('[EFile] Field validation issues:');
                for (const err of fieldValidation.errors) {
                    console.log(`  - ${err.field}: ${err.message}`);
                }
            }

            // Step 7: Build XML using robust schema-driven builder
            console.log('[EFile] Step 7: Building XML document with Form5500XmlBuilder...');
            const buildResult = this.xmlBuilder.build(normalizedValues);
            
            console.log(`[EFile] XML Build Result: ${buildResult.isValid ? 'SUCCESS' : 'FAILED'}`);
            if (buildResult.errors.length > 0) {
                console.log('[EFile] Build Errors:');
                buildResult.errors.forEach(err => console.log(`  - ${err}`));
            }
            if (buildResult.warnings.length > 0) {
                console.log('[EFile] Build Warnings:');
                buildResult.warnings.slice(0, 10).forEach(warn => console.log(`  - ${warn}`));
            }

            // Step 8: Validate XML against XSD schema
            console.log('[EFile] Step 8: Validating generated XML...');
            let validationResult = { valid: true, errors: [], structuralErrors: [], businessRuleErrors: [] };
            
            if (this.xmlValidator) {
                validationResult = this.xmlValidator.validate(buildResult.xml);
                console.log('[EFile] Validation result:');
                console.log(this.xmlValidator.getSummary(validationResult));
            } else {
                console.log('[EFile] XSD validation skipped (validator not available)');
                validationResult.valid = buildResult.isValid;
            }

            // Step 9: Save files
            console.log('[EFile] Step 9: Saving output files...');
            const outputDir = path.join(process.cwd(), 'processingIRSFile', this.sessionId);

            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            // Save XML
            const xmlPath = path.join(outputDir, 'form5500.xml');
            fs.writeFileSync(xmlPath, buildResult.xml, 'utf8');
            console.log(`[EFile] Saved XML: ${xmlPath}`);

            // Save minified XML
            const xmlMinifiedPath = path.join(outputDir, 'form5500_minified.xml');
            fs.writeFileSync(xmlMinifiedPath, buildResult.xml.replace(/\s+/g, ' ').trim(), 'utf8');
            console.log(`[EFile] Saved minified XML: ${xmlMinifiedPath}`);

            // Save readable summary with defaults and warnings
            const summaryPath = path.join(outputDir, 'form5500_readable.txt');
            const summary = this.generateReadableSummary(normalizedValues, validationResult, buildResult);
            fs.writeFileSync(summaryPath, summary, 'utf8');
            console.log(`[EFile] Saved summary: ${summaryPath}`);

            // Save extracted values as JSON
            const valuesPath = path.join(outputDir, 'form5500_values.json');
            fs.writeFileSync(valuesPath, JSON.stringify({
                values: normalizedValues,
                confidence: parsedOutput.confidence || {},
                missingFields: parsedOutput.missingFields || [],
                notes: parsedOutput.notes || [],
                validation: {
                    fieldValidation,
                    xmlValidation: validationResult
                },
                metadata: {
                    sessionId: this.sessionId,
                    namespace: this.namespace,
                    generatedAt: new Date().toISOString()
                }
            }, null, 2), 'utf8');
            console.log(`[EFile] Saved values JSON: ${valuesPath}`);

            // Step 10: Log considerations/warnings
            console.log('\n' + '─'.repeat(80));
            console.log('[EFile] CONSIDERATIONS FOR REVIEW:');
            console.log('─'.repeat(80));

            if (parsedOutput.missingFields && parsedOutput.missingFields.length > 0) {
                console.log('\nMissing Fields (not found in documents):');
                for (const field of parsedOutput.missingFields) {
                    const def = FORM5500_FIELDS[field];
                    console.log(`  - ${field}: ${def?.description || 'Unknown field'}`);
                }
            }

            if (parsedOutput.notes && parsedOutput.notes.length > 0) {
                console.log('\nExtraction Notes:');
                for (const note of parsedOutput.notes) {
                    console.log(`  - ${note}`);
                }
            }

            if (!validationResult.valid) {
                console.log('\nValidation Issues:');
                const allErrors = [
                    ...validationResult.errors,
                    ...validationResult.structuralErrors,
                    ...validationResult.businessRuleErrors
                ];
                for (const err of allErrors) {
                    console.log(`  - ${err.message}`);
                }
            }

            // Final summary
            console.log('\n' + '═'.repeat(80));
            console.log('[EFile] WORKFLOW COMPLETED');
            console.log('═'.repeat(80));
            console.log(`\nOutput Directory: ${outputDir}`);
            console.log(`XML Valid: ${validationResult.valid ? 'YES ✓' : 'NO ✗'}`);
            console.log(`Fields Extracted: ${Object.keys(normalizedValues).length}`);
            console.log(`Missing Fields: ${parsedOutput.missingFields?.length || 0}`);

            // Update database and cleanup (if formId provided)
            if (this.formId) {
                console.log('\n[EFile] Updating database with results...');

                try {
                    // Read the summary file for reviewForUser
                    const summaryContent = fs.readFileSync(summaryPath, 'utf8');

                    // Update database with success
                    await this.updateDatabase({
                        success: true,
                        XML: buildResult.xml,
                        summaryText: summaryContent
                    });

                    // Clean up session folder after successful DB update
                    console.log('[EFile] Cleaning up session folder...');
                    await this.cleanupSessionFolder();

                } catch (dbError) {
                    console.error('[EFile] Database update failed, keeping session folder:', dbError);
                    // Don't throw - the XML is generated, just DB update failed
                }
            }

            return {
                success: true,
                outputDir,
                xmlPath,
                summaryPath,
                valuesPath,
                validation: validationResult,
                fieldsExtracted: Object.keys(normalizedValues).length,
                missingFields: parsedOutput.missingFields || [],
                confidenceValidation: {
                    warnings: confidenceValidation.warnings,
                    lowConfidenceFields: confidenceValidation.lowConfidenceFields
                }
            };

        } catch (error) {
            console.error('\n' + '═'.repeat(80));
            console.error('[EFile] ERROR IN WORKFLOW');
            console.error('═'.repeat(80));
            console.error(error);

            // Update database with error if formId exists
            if (this.formId) {
                try {
                    await this.updateDatabase({
                        success: false,
                        errorMessage: error.message || 'Unknown error occurred during e-filing'
                    });
                } catch (dbError) {
                    console.error('[EFile] Failed to update error status in database:', dbError);
                }
            }

            throw error;
        }
    }
}

// Self-invoking test function (commented out - use only for testing)
/*
(async function main() {
    try {
        console.log('\n' + '█'.repeat(80));
        console.log('█  FORM 5500 E-FILE AGENT - TEST EXECUTION');
        console.log('█'.repeat(80) + '\n');

        const eFiler = new EFile({
            namespace: "h555oxh90d",
            sessionId: "7026674b-f318-40ba-943f-63d534cc0603"
        });

        const result = await eFiler.init();

        console.log('\n' + '█'.repeat(80));
        console.log('█  TEST COMPLETED SUCCESSFULLY');
        console.log('█'.repeat(80) + '\n');

        console.log('Result:', JSON.stringify(result, null, 2));

    } catch (error) {
        console.error('\n' + '█'.repeat(80));
        console.error('█  TEST FAILED');
        console.error('█'.repeat(80) + '\n');
        console.error('Error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
})();
*/

export { EFile };
export default EFile;
