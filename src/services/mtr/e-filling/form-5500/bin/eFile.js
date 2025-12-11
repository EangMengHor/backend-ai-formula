import { openaiLLm } from "../../../lang/llms.js";
import { GPT5 } from "../../../lang/llmModels.js";
import { tool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { z } from "zod";
import { form5500Structure, part3, part4, part5, part6, part7, customNotes } from "./constants.js";
import { generateXML } from "./xml.js";
import { fileDataVector, textAda002 } from "../../../../constants.js";
import fs from "fs";
import path from "path";
import { queryPinecone } from "../../../pineconeStore.js";

/**
 * eFile class - Handles Form 5500 e-filing workflow
 * Uses agentic RAG approach with structured JSON response
 */
class eFile {

    constructor({
        namespace,
        sessionId
    }) {
        this.namespace = namespace;
        this.sessionId = sessionId;
    }

    /**
     * Build comprehensive context for AI agent from constants.js
     * Includes field structure, descriptions, validations, and mapping
     */
    buildFormContext() {
        let context = "# Form 5500 Complete Field Structure and Requirements\n\n";

        // Add custom notes
        context += "## Important Notes:\n";
        customNotes.forEach(note => {
            context += `- ${note}\n`;
        });
        context += "\n";

        // Add structured field information from form5500Structure
        context += "## Field Mapping (XML Tags to Field IDs):\n\n";
        form5500Structure.forEach(part => {
            context += `### Part ${part.part}:\n`;
            part.struct.forEach(field => {
                context += `- **${field.id}**: XML Tag = \`${field.tag}\`\n`;
            });
            context += "\n";
        });

        // Add detailed field descriptions from part3, part4, part5, part6, part7
        context += "## Detailed Field Descriptions with Validations:\n\n";

        const addFieldDetails = (partData, partName) => {
            context += `### ${partName}:\n`;
            partData.forEach(item => {
                if (item.descriptiveId) {
                    context += `\n**${item.descriptiveId}**:\n`;
                    context += `  - Label: ${item.label}\n`;
                    if (item.description) context += `  - Description: ${item.description}\n`;
                    if (item.validation) context += `  - Validation: ${item.validation}\n`;
                    context += `  - Type: ${item.type}\n`;
                } else if (item.fields) {
                    item.fields.forEach(field => {
                        if (field.descriptiveId) {
                            context += `\n**${field.descriptiveId}**:\n`;
                            context += `  - Label: ${field.label}\n`;
                            if (field.description) context += `  - Description: ${field.description}\n`;
                            if (field.validation) context += `  - Validation: ${field.validation}\n`;
                            context += `  - Type: ${field.type}\n`;
                        }
                        if (field.fields) {
                            field.fields.forEach(subfield => {
                                if (subfield.descriptiveId) {
                                    context += `\n**${subfield.descriptiveId}**:\n`;
                                    context += `  - Label: ${subfield.label}\n`;
                                    if (subfield.description) context += `  - Description: ${subfield.description}\n`;
                                    if (subfield.validation) context += `  - Validation: ${subfield.validation}\n`;
                                    context += `  - Type: ${subfield.type}\n`;
                                }
                            });
                        }
                    });
                }
            });
            context += "\n";
        };

        addFieldDetails(part3, "Part 3 - Administrator Information");
        addFieldDetails(part4, "Part 4 - Participant Counts");
        addFieldDetails(part5, "Part 5 - Plan Characteristics");
        addFieldDetails(part6, "Part 6 - Funding & Benefit Arrangements");
        addFieldDetails(part7, "Part 7 - Form M-1 Compliance");

        return context;
    }

    /**
     * Create internal vector store tool with AI sub-agent
     * This tool has an internal AI agent that processes questions using RAG
     */
    createInternalVectorStoreTool() {
        const namespace = this.namespace;

        return tool(
            async (props) => {
                const questions = props.questions;
                const answers = [];

                // Create internal AI agent for answering questions
                const internalLLM = openaiLLm(GPT5);

                for (const question of questions) {
                    try {
                        // Query vector store
                        const pineConeData = await queryPinecone(
                            question,
                            15, // Get more results for better context
                            {
                                indexName: fileDataVector,
                                namespace: namespace,
                                embeddingModel: textAda002,
                            }
                        );

                        if (!pineConeData || pineConeData.length === 0) {
                            answers.push({
                                question,
                                answer: "No relevant data found in vector store",
                                confidence: "low"
                            });
                            continue;
                        }

                        // Prepare context from vector store results
                        const vectorContext = pineConeData
                            .map((item, idx) => `[Document ${idx + 1}]\n${item.pageContent}`)
                            .join("\n\n");

                        // Use internal AI agent to generate clear answer
                        const answerPrompt = `Based on the following documents from the user's data, answer this specific question clearly and concisely.

Question: ${question}

Documents:
${vectorContext}

Instructions:
1. Provide a direct, factual answer based on the documents
2. If the answer is a specific value (name, date, number), extract it precisely
3. If information is incomplete or unclear, state that explicitly
4. Include your confidence level: high, medium, or low

Format your response as JSON:
{
  "answer": "your answer here",
  "confidence": "high|medium|low",
  "reasoning": "brief explanation of why you gave this answer"
}`;

                        const response = await internalLLM.invoke([
                            { role: "system", content: "You are a precise data extraction assistant. Extract accurate information from documents and assess your confidence." },
                            { role: "user", content: answerPrompt }
                        ]);

                        // Parse the response
                        let parsedAnswer;
                        try {
                            const jsonMatch = response.content.match(/\{[\s\S]*\}/);
                            parsedAnswer = jsonMatch ? JSON.parse(jsonMatch[0]) : {
                                answer: response.content,
                                confidence: "medium",
                                reasoning: "Direct response"
                            };
                        } catch (parseError) {
                            parsedAnswer = {
                                answer: response.content,
                                confidence: "medium",
                                reasoning: "Direct response"
                            };
                        }

                        answers.push({
                            question,
                            ...parsedAnswer
                        });

                    } catch (error) {
                        console.error(`Error processing question "${question}":`, error.message);
                        answers.push({
                            question,
                            answer: "Error retrieving data",
                            confidence: "low",
                            reasoning: error.message
                        });
                    }
                }

                return { answers };
            },
            {
                name: "internalVectorStore",
                description: "Query the user's document vector store with specific questions. This tool has an internal AI agent that retrieves relevant documents and provides clear, confident answers with reasoning. Use this aggressively to gather all needed information for Form 5500.",
                schema: z.object({
                    questions: z.array(z.string()).describe("Array of specific questions to answer from user's documents. Each question should be clear and focused on extracting specific information needed for Form 5500 fields.")
                })
            }
        );
    }

    /**
     * Main initialization method - orchestrates the entire workflow
     */
    async init() {
        try {
            console.log("[Form 5500 eFile] Starting e-filing workflow...");
            console.log(`[Form 5500 eFile] Session ID: ${this.sessionId}`);
            console.log(`[Form 5500 eFile] Namespace: ${this.namespace}`);

            // Step 1: Build comprehensive context
            const formContext = this.buildFormContext();
            console.log("[Form 5500 eFile] Built form context with field descriptions and validations");

            // Step 2: Create internal vector store tool with AI sub-agent
            const internalVectorStoreTool = this.createInternalVectorStoreTool();
            console.log("[Form 5500 eFile] Created internal vector store tool with AI sub-agent");

            // Step 3: Create parent AI agent (without structured output - can't combine with tools)
            const parentLLM = openaiLLm(GPT5);

            const agent = createReactAgent({
                llm: parentLLM,
                tools: [internalVectorStoreTool],
            });

            console.log("[Form 5500 eFile] Created parent AI agent with tools");

            // Step 4: Create comprehensive prompt for agent with strict JSON output instructions
            const agentPrompt = `You are an expert Form 5500 e-filing assistant. Your task is to generate accurate values for all fields in Form 5500 based on the user's documents.

${formContext}

## CRITICAL REQUIRED FIELDS (MUST have values):
These fields are MANDATORY for IRS validation and MUST be included in your output:

### Absolutely Required (Schema will reject without these):
1. "returnReportFor_planType" - Plan type code (values: "1" for multiemployer, "2" for single employer, "3" for multiple employer, "4" for DFE). Default to "2" if unknown.
2. "returnReportFor_DFE_typeCode" - DFE type code (values: "C", "D", "E", "G", "M", "P"). REQUIRED if returnReportFor_planType is "4" (DFE). Leave empty for non-DFE plans.
3. "businessCode" - NAICS business code (6 digits). Default to "999999" if unknown.
4. "employerEin" - Employer EIN (9 digits, no hyphens). MUST match across header, sponsor, and administrator.
5. "administratorCareOfName" - Administrator care of name. Extract if available in documents.

### Highly Recommended (May cause validation failure):
6. "lastRptPlanName" - Prior year plan name (if not initial filing)
7. "lastRptSponsorName" - Prior year sponsor name (if not initial filing)
8. "lastRptSponsorEin" - Prior year sponsor EIN (if not initial filing)
9. "lastRptPlanNumber" - Prior year plan number (if not initial filing)

### Participant Counts (REQUIRED for Form 5500 base form):
10. "totPartcpBoyCnt" - Total participants at beginning of year
11. "totActPartcpBoyCnt" - Total active participants at beginning of year
12. "totActivePartcpCnt" - Total active participants at end of year
13. "rtdSepPartcpRcvgCnt" - Retired/separated participants receiving benefits
14. "rtdSepPartcpFutCnt" - Retired/separated participants with future benefits
15. "subtlActRtdSepCnt" - Subtotal active and retired/separated
16. "benefRcvgBnftCnt" - Beneficiaries receiving benefits
17. "totActRtdSepBenefCnt" - Total of all above
18. "partcpAccountBalCntBoy" - Participants with account balance at BOY
19. "partcpAccountBalCnt" - Participants with account balance at EOY
20. "sepPartcpPartlVstdCnt" - Separated participants partially vested
21. "contribEmployersCnt" - Contributing employers

### Code Tables (REQUIRED based on plan type):
22. "typePensionBnftCode" - Pension benefit code (2-char: 1A-3Z for pension plans)
23. "typeWelfareBnftCode" - Welfare benefit code (2-char: 4A-4Z for welfare plans)

### Administrator Information (CRITICAL - must match sponsor if same entity):
24. "administratorName" - Administrator name
25. "administratorAddress1" - Administrator address line 1
26. "administratorCity" - Administrator city
27. "administratorState" - Administrator state
28. "administratorZip" - Administrator ZIP code
29. "administratorEin" - Administrator EIN (use same as employerEin if sponsor administers)
30. "administratorPhoneNumber" - Administrator phone (10 digits)

If these fields are missing from user documents, use reasonable defaults or extract from context.

## Your Task:
1. Use the internalVectorStore tool AGGRESSIVELY to gather information from user documents
2. Ask multiple specific questions to extract all required data
3. For each field in the form structure, determine the appropriate value
4. Follow validation rules strictly - ensure data format matches requirements
5. If data is missing or confidence is low, add to considerations array
6. ALWAYS include the CRITICAL REQUIRED FIELDS listed above with at least their default values

## Question Strategy:
You MUST ask the internalVectorStore tool for ALL of the following information:
1. Plan identification: plan name, plan number, effective date, plan year dates
2. Plan type: single employer, multiemployer, multiple employer, or DFE
3. Sponsor/Employer: full legal name, DBA name, care of name, EIN, business address (street, city, state, ZIP), mailing address if different, phone number
4. Administrator: name, care of name, EIN, address, phone number (use sponsor info if self-administered)
5. Participant counts: total participants beginning/end of year, active participants, retired/separated participants receiving benefits, retired/separated with future benefits, beneficiaries, account balances, partially vested separated participants, contributing employers count
6. Plan characteristics: pension benefit codes (1A-3Z), welfare benefit codes (4A-4Z)
7. Funding arrangement: insurance, trust, Code 412, general assets (which apply?)
8. Benefit arrangement: insurance, trust, Code 412, general assets (which apply?)
9. Schedules attached: R, MB, SB, DCG, MEP, H, I, A, C, D, G (which schedules are being filed?)
10. Prior year information: if not initial filing, get prior year plan name, sponsor name, sponsor EIN, plan number
11. Form M-1: is plan subject to Form M-1 filing? If yes, compliance status and receipt confirmation code
12. Filing status: initial filing? amended? final filing? short plan year?
13. Extensions: Form 5558 filed? Automatic extension? DFVC program? Special extension with description?
14. SECURE Act: Was plan retroactively adopted under SECURE Act?
15. Collective bargaining: Is this a collectively bargained plan?

For EACH category above, formulate specific questions and use the internalVectorStore tool to extract the information.

## CRITICAL OUTPUT FORMAT:
After gathering all information, you MUST output ONLY a valid JSON object in this EXACT format:
{
  "fill": [
    {"id": "planYearBeginDate", "value": "2024-01-01"},
    {"id": "planYearEndDate", "value": "2024-12-31"},
    {"id": "planName", "value": "Example Plan Name"},
    {"id": "employerEin", "value": "123456789"}
  ],
  "considerations": [
    "Missing data for administrator EIN - please provide",
    "Low confidence value for participant count - please review"
  ]
}

## JSON Output Rules:
- Output ONLY the JSON object, no additional text before or after
- Use exact field IDs from the structure provided
- Ensure values comply with validation rules
- For indicator fields (yes/no), use: "1" for Yes, "0" for No
- For dates, use format: "YYYY-MM-DD"
- For optional fields with no data, use empty string ""
- Add to considerations if unsure or data unavailable
- Ensure the JSON is properly formatted and parseable

Begin by using the internalVectorStore tool to gather comprehensive information, then output ONLY the JSON object.`;

            console.log("[Form 5500 eFile] Invoking agent to generate form values...");

            // Step 5: Invoke agent
            const response = await agent.invoke({
                messages: [{ role: "user", content: agentPrompt }]
            });

            // Extract the final response
            const agentOutput = response.messages[response.messages.length - 1].content;
            console.log("[Form 5500 eFile] Raw agent output received, attempting to parse JSON...");

            let parsedOutput;

            try {
                // First, try to parse the entire output as JSON
                parsedOutput = typeof agentOutput === 'string' ? JSON.parse(agentOutput) : agentOutput;
                console.log("[Form 5500 eFile] Successfully parsed JSON directly");
            } catch (parseError) {
                console.log("[Form 5500 eFile] Direct parse failed, attempting JSON extraction...");

                // Try to extract JSON from markdown code blocks
                let jsonString = agentOutput;

                // Remove markdown code blocks if present
                jsonString = jsonString.replace(/```json\s*/g, '').replace(/```\s*/g, '');

                // Try to find JSON object
                const jsonMatch = jsonString.match(/\{[\s\S]*\}/);

                if (jsonMatch) {
                    try {
                        parsedOutput = JSON.parse(jsonMatch[0]);
                        console.log("[Form 5500 eFile] Successfully extracted and parsed JSON");
                    } catch (innerError) {
                        console.error("[Form 5500 eFile] Failed to parse extracted JSON:", innerError.message);
                        parsedOutput = { fill: [], considerations: ["Failed to parse agent output - invalid JSON format"] };
                    }
                } else {
                    console.error("[Form 5500 eFile] No JSON object found in agent output");
                    parsedOutput = { fill: [], considerations: ["Failed to extract JSON from agent output"] };
                }
            }

            // Validate the parsed output structure
            if (!parsedOutput.fill || !Array.isArray(parsedOutput.fill)) {
                console.warn("[Form 5500 eFile] Invalid 'fill' array, initializing empty array");
                parsedOutput.fill = [];
            }
            if (!parsedOutput.considerations || !Array.isArray(parsedOutput.considerations)) {
                console.warn("[Form 5500 eFile] Invalid 'considerations' array, initializing empty array");
                parsedOutput.considerations = [];
            }

            console.log(`[Form 5500 eFile] Agent generated ${parsedOutput.fill.length} field values`);
            console.log(`[Form 5500 eFile] Agent identified ${parsedOutput.considerations.length} considerations`);

            // Step 6: Display considerations for user
            console.log("\n" + "=".repeat(80));
            console.log("USER REVIEW REQUIRED - CONSIDERATIONS:");
            console.log("=".repeat(80));
            if (parsedOutput.considerations && parsedOutput.considerations.length > 0) {
                parsedOutput.considerations.forEach((item, index) => {
                    console.log(`${index + 1}. ${item}`);
                });
            } else {
                console.log("No considerations - all fields filled with high confidence.");
            }
            console.log("=".repeat(80) + "\n");

            // Step 7: Create values object from agent response
            const values = {};
            parsedOutput.fill.forEach(item => {
                values[item.id] = item.value;
            });

            console.log("[Form 5500 eFile] Created values object with all field mappings");

            // Step 8: Generate XML
            const xmlContent = generateXML(values);
            console.log("[Form 5500 eFile] Generated XML content");

            // Step 9: Save XML file
            const xmlDir = path.join("processingIRSFile", this.sessionId);
            const xmlPath = path.join(xmlDir, "form5500.xml");

            if (!fs.existsSync(xmlDir)) {
                fs.mkdirSync(xmlDir, { recursive: true });
            }

            fs.writeFileSync(xmlPath, xmlContent, 'utf8');
            console.log(`[Form 5500 eFile] Saved XML file: ${xmlPath}`);

            // Step 10: Generate readable PDF using string operations
            const pdfContent = this.generateReadablePDF(values);
            const pdfPath = path.join(xmlDir, "form5500_readable.txt");
            fs.writeFileSync(pdfPath, pdfContent, 'utf8');
            console.log(`[Form 5500 eFile] Saved readable PDF (text format): ${pdfPath}`);

            console.log("\n[Form 5500 eFile] ✓ Workflow completed successfully!");

            return {
                success: true,
                xmlPath,
                pdfPath,
                considerations: parsedOutput.considerations,
                fieldsProcessed: parsedOutput.fill.length
            };

        } catch (error) {
            console.error("[Form 5500 eFile] Error in init:", error);
            throw error;
        }
    }

    /**
     * Generate human-readable PDF-like document using string operations
     * Uses context from constants.js for field descriptions
     */
    generateReadablePDF(values) {
        let content = "";

        // Header
        content += "═".repeat(100) + "\n";
        content += "                                    FORM 5500\n";
        content += "              Annual Return/Report of Employee Benefit Plan\n";
        content += "═".repeat(100) + "\n\n";

        // Helper to format field
        const formatField = (label, value, tag = null) => {
            const displayValue = value || "[Not Provided]";
            let line = `${label}: ${displayValue}`;
            if (tag) line += ` (${tag})`;
            return line + "\n";
        };

        // Part 1 - Basic Information
        content += "─".repeat(100) + "\n";
        content += "PART I - ANNUAL RETURN/REPORT IDENTIFICATION INFORMATION\n";
        content += "─".repeat(100) + "\n\n";

        content += formatField("Plan Year Begin Date", values.planYearBeginDate, "efast:PlanYearBeginDate");
        content += formatField("Plan Year End Date", values.planYearEndDate, "efast:PlanYearEndDate");
        content += formatField("Return/Report Type", values.returnReportFor_planType, "efast:TypePlanEntityCd");
        content += formatField("DFE Type Code", values.returnReportFor_DFE_typeCode, "efast:TypeDFEPlanEntityCd");
        content += formatField("Initial Filing", values.returnReportIs_first === '1' ? 'Yes' : 'No');
        content += formatField("Amended Return", values.returnReportIs_amended === '1' ? 'Yes' : 'No');
        content += formatField("Final Return", values.returnReportIs_final === '1' ? 'Yes' : 'No');
        content += formatField("Short Plan Year", values.returnReportIs_shortPlanYear === '1' ? 'Yes' : 'No');
        content += formatField("Collectively Bargained Plan", values.collectivelyBargainedPlan === '1' ? 'Yes' : 'No');
        content += "\n";

        // Part 2 - Plan Information
        content += "─".repeat(100) + "\n";
        content += "PART II - BASIC PLAN INFORMATION\n";
        content += "─".repeat(100) + "\n\n";

        content += formatField("Plan Name", values.planName);
        content += formatField("Plan Number", values.planNumber);
        content += formatField("Effective Date", values.effectiveDate);
        content += "\n";

        content += "SPONSOR/DFE INFORMATION:\n";
        content += formatField("  Name", values.sponsorName);
        content += formatField("  DBA Name", values.sponsorDBA);
        content += formatField("  Care Of", values.sponsorCareOf);
        content += formatField("  Address Line 1", values.sponsorAddress1);
        content += formatField("  Address Line 2", values.sponsorAddress2);
        content += formatField("  City", values.sponsorCity);
        content += formatField("  State", values.sponsorState);
        content += formatField("  ZIP Code", values.sponsorZip);
        content += formatField("  EIN", values.employerEin);
        content += formatField("  Phone", values.sponsorPhone);
        content += formatField("  Business Code", values.businessCode);
        content += "\n";

        content += "LOCATION ADDRESS:\n";
        content += formatField("  Address Line 1", values.locationAddress1);
        content += formatField("  Address Line 2", values.locationAddress2);
        content += formatField("  City", values.locationCity);
        content += formatField("  State", values.locationState);
        content += formatField("  ZIP Code", values.locationZip);
        content += "\n";

        // Part 3 - Administrator
        content += "ADMINISTRATOR INFORMATION:\n";
        content += formatField("  Name", values.administratorName);
        content += formatField("  Care Of", values.administratorCareOfName);
        content += formatField("  Address Line 1", values.administratorAddress1);
        content += formatField("  Address Line 2", values.administratorAddress2);
        content += formatField("  City", values.administratorCity);
        content += formatField("  State", values.administratorState);
        content += formatField("  ZIP Code", values.administratorZip);
        content += formatField("  EIN", values.administratorEin);
        content += formatField("  Phone", values.administratorPhoneNumber);
        content += "\n";

        content += "LAST REPORT INFORMATION (if name/EIN changed):\n";
        content += formatField("  Sponsor Name", values.lastRptSponsorName);
        content += formatField("  Sponsor EIN", values.lastRptSponsorEin);
        content += formatField("  Plan Name", values.lastRptPlanName);
        content += formatField("  Plan Number", values.lastRptPlanNumber);
        content += "\n";

        // Part 4 - Participant Counts
        content += "─".repeat(100) + "\n";
        content += "PART IV - PARTICIPANT INFORMATION\n";
        content += "─".repeat(100) + "\n\n";

        content += formatField("Total Participants (Beginning of Year)", values.totPartcpBoyCnt);
        content += formatField("Active Participants (Beginning)", values.totActPartcpBoyCnt);
        content += formatField("Active Participants (End)", values.totActivePartcpCnt);
        content += formatField("Retired/Separated Receiving Benefits", values.rtdSepPartcpRcvgCnt);
        content += formatField("Retired/Separated Entitled to Future Benefits", values.rtdSepPartcpFutCnt);
        content += formatField("Subtotal", values.subtlActRtdSepCnt);
        content += formatField("Deceased Participants' Beneficiaries", values.benefRcvgBnftCnt);
        content += formatField("Total Participants (End)", values.totActRtdSepBenefCnt);
        content += formatField("Account Balances (Beginning)", values.partcpAccountBalCntBoy);
        content += formatField("Account Balances (End)", values.partcpAccountBalCnt);
        content += formatField("Separated with Partial Vesting", values.sepPartcpPartlVstdCnt);
        content += formatField("Contributing Employers", values.contribEmployersCnt);
        content += "\n";

        // Part 5 - Plan Characteristics
        content += "─".repeat(100) + "\n";
        content += "PART V - PLAN CHARACTERISTICS\n";
        content += "─".repeat(100) + "\n\n";

        content += formatField("Pension Benefit Code", values.typePensionBnftCode);
        content += formatField("Welfare Benefit Code", values.typeWelfareBnftCode);
        content += "\n";

        // Part 6 - Funding & Benefits
        content += "─".repeat(100) + "\n";
        content += "PART VI - FUNDING AND BENEFIT ARRANGEMENTS\n";
        content += "─".repeat(100) + "\n\n";

        content += "FUNDING ARRANGEMENT:\n";
        content += formatField("  Insurance", values.fundingArrangement_insuranceInd === '1' ? 'Yes' : 'No');
        content += formatField("  Code Section 412(e)(3)", values.fundingArrangement_cdSection412Ind === '1' ? 'Yes' : 'No');
        content += formatField("  Trust", values.fundingArrangement_trustInd === '1' ? 'Yes' : 'No');
        content += formatField("  General Assets", values.fundingArrangement_generalAssetInd === '1' ? 'Yes' : 'No');
        content += "\n";

        content += "BENEFIT ARRANGEMENT:\n";
        content += formatField("  Insurance", values.benefitArrangement_insuranceInd === '1' ? 'Yes' : 'No');
        content += formatField("  Code Section 412(e)(3)", values.benefitArrangement_cdSection412Ind === '1' ? 'Yes' : 'No');
        content += formatField("  Trust", values.benefitArrangement_trustInd === '1' ? 'Yes' : 'No');
        content += formatField("  General Assets", values.benefitArrangement_generalAssetInd === '1' ? 'Yes' : 'No');
        content += "\n";

        content += "SCHEDULES ATTACHED:\n";
        content += formatField("  Schedule R", values.schRAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule MB", values.schMBAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule SB", values.schSBAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule DCG", values.schDCGAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule MEP", values.schMEPAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule H", values.schHAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule I", values.schIAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule A", values.schAAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule C", values.schCAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule D", values.schDAttachedInd === '1' ? 'Yes' : 'No');
        content += formatField("  Schedule G", values.schGAttachedInd === '1' ? 'Yes' : 'No');
        content += "\n";

        // Part 7 - Form M-1 Compliance
        content += "─".repeat(100) + "\n";
        content += "PART VII - FORM M-1 COMPLIANCE\n";
        content += "─".repeat(100) + "\n\n";

        content += formatField("Subject to M-1 Filing Requirements", values.subjM1FilingRqmtInd === '1' ? 'Yes' : values.subjM1FilingRqmtInd === '2' ? 'No' : '[Not Specified]');
        content += formatField("In Compliance with M-1", values.complianceM1FilingRqmtInd === '1' ? 'Yes' : values.complianceM1FilingRqmtInd === '2' ? 'No' : '[Not Specified]');
        content += formatField("M-1 Receipt Confirmation Code", values.m1ReceiptConfirmationCode);
        content += "\n";

        // Footer
        content += "═".repeat(100) + "\n";
        content += "                            END OF FORM 5500\n";
        content += "═".repeat(100) + "\n";

        return content;
    }
}

(
    async function () {
        try {


            const eFiler = new eFile({
                namespace: "h555oxh90d",
                sessionId: "7026674b-f318-40ba-943f-63d534cc0603"
            });

            const result = await eFiler.init();


        } catch (error) {

            console.error("Error in eFile self-invoking function:", error);


        }
    }
)()