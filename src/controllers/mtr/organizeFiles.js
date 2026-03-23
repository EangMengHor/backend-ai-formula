import z from "zod";
import pLimit from "p-limit";
import { fileDataVector, textAda002 } from "../../config/constants.js";
import { getFileNameBySessionId } from "../../db/services/getFileNameBySessionId.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { queryPinecone } from "../../services/pineconeStore.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { tool } from "@langchain/core/tools";
import { wrapWithRetry } from "../../utils/utils.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { grokLLm } from "../../services/lang/llms.js";
import { GROK_4_fast } from "../../services/lang/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import developerApiUsageMonitoring from "./logAndMoniter/logApiUsage.js";

function queryVectorStoreFile(fileNamespace, fileName) {
    const truncatedFileName = fileName.length > 30 ? fileName.substring(0, 30) + "..." : fileName;

    return tool(
        async function (props) {
            try {
                const { query } = props;
                console.log(`[Pinecone Query] File: ${truncatedFileName} | Query: ${query}`);
                const pineConeData = await queryPinecone(
                    query || "",
                    10,
                    {
                        indexName: fileDataVector,
                        namespace: fileNamespace || "",
                        embeddingModel: textAda002,
                    },
                    {
                        rerank: false,
                    },
                    {
                        fileName: fileName
                    }
                )

                if (!pineConeData || pineConeData.length === 0) {
                    console.warn(`[Pinecone] No data found for file: ${truncatedFileName}`);
                    return {
                        res: "No data found in the file for the given query. ignore this tool and move forward with the process",
                    };
                }

                const fileDataMerged = pineConeData
                    .map((item) => {
                        const metadataFileName = item.metadata.fileName || "";
                        if (metadataFileName) {
                            return `<FILECONTENT>${item.pageContent}<FILECONTENT>`;
                        }
                        return item.pageContent;
                    })
                    .join("\n");

                return {
                    res: `Here are Vector embeddings for file ${truncatedFileName}: ${fileDataMerged}`,
                };

            } catch (error) {
                console.error(`[Pinecone Error] File: ${truncatedFileName} | Error:`, error.message);
                return {
                    res: "Error occurred while getting file data ,ignore this and move forward with the process" + error.message,
                };

            }
        },
        {
            name: `query_vector_store_file_${fileName}`,
            description: `Use this tool to get relevant data from the file named ${truncatedFileName} when answering questions related to it. Input to this tool is a JSON object with a 'query' field containing vector store/RAG optimized query, maximum 1-4 words. The output will be vector embeddings related to that query.`,
            schema: z.object({
                query: z.string().describe(`vector store/ RAG optimized query that you need to search in ${fileName}, maximum 1-4 words`),
            })
        }
    )

}

export async function organizeFiles(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "sessionId is required in the request body.")
            );
        }

        console.log(`[organizeFiles] Starting for sessionId: ${sessionId}`);

        const [rawFiles, fileKnowledge] = await Promise.all([
            getFileNameBySessionId(sessionId),
            getFileOfChat(sessionId),
        ]);

        const files = [...new Set(rawFiles)];

        if(files.length == 0){
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "No files found for the provided sessionId.")
            );
        }
        if (files.length > 20) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Too many files to organize. Please limit to 20 files per session.")
            );
        }
        const fileNamespace = fileKnowledge?.namespace || null;

        console.log(`[organizeFiles] Retrieved ${files.length} files for sessionId: ${sessionId}`);

        const limit = pLimit(5);

        const allSummary = await Promise.all(
            files.map((fileName) =>
                limit(
                    wrapWithRetry(async () => {
                        const truncatedFileName = fileName.length > 30 ? fileName.substring(0, 30) + "..." : fileName;
                        console.log(`[Summary Generation] Starting for file: ${truncatedFileName}`);

                        try {
                            const queryTool = queryVectorStoreFile(fileNamespace, fileName);
                            const agent = createReactAgent({
                                llm: grokLLm(GROK_4_fast),
                                tools: [queryTool],
                            });

                            const response = await agent.invoke({
                                messages: [
                                    new SystemMessage(
                                        `You are a file summary generator for file ${truncatedFileName}. Your task is to generate a concise summary based on vector embeddings data. Use the tool to get relevant data and generate a summary in  plain text for tax filing purposes. make sure to not include any sensitive information in summary. normal reference are ok. but critical sensitive information like ssn,account numbers ,addresss etc should not be included in summary. 
                                    
                                    you need to return JSON object which looks something like this 
                                     {

    "filename": { "type": "string" },
    "original_filename": { "type": "string" },

    "summary": { "type": "string" },

    "purpose_class": {
      "type": "string",
      "enum": [
        "verify_taxpayer",
        "report_income",
        "reduce_tax",
        "support_computation",
        "verify_payment",
        "prior_year_reference",
        "correspondence",
        "misc"
      ]
    },

    "content_class": { "type": "string" },

    "tax_year": {
      "type": ["integer", "null"],
      "minimum": 1900,
      "maximum": 2100
    },

    "document_date": {
      "type": ["string", "null"],
      "format": "date"
    },

    "confidence": {
      "type": "object",
      "properties": {
        "classification": { "type": "number", "minimum": 0, "maximum": 1 },
        "extraction": { "type": "number", "minimum": 0, "maximum": 1 }
      },
      "required": ["classification", "extraction"]
    },

   
  }

    Example output:
  {
    "newfilename": "1098_WellsFargo_2024_143ff.pdf",
    "originalfilename": "${fileName}",
    "summary": "Mortgage interest statement from Wells Fargo.",
    
    "purpose_class": "reduce_tax",
    "content_class": "mortgage_interest",

    "date":  "2024-02-15",

    "relevance_rules": {
      "type": "conditional_required",
      "conditions": ["if itemizing_deductions", "if mortgage_owned"]
    },

    "confidence": {
      "classification": 0.91,
      "extraction": 0.80
    }
  }


  all possible content class : 

  Grouped for clarity.

A. VERIFY TAXPAYER CONTENT
id_document
ssn_document
itin_document
passport
drivers_license
residency_proof
address_proof
dependent_proof
marriage_proof
separation_divorce_proof
birth_certificate
adoption_record
immigration_document

B. INCOME CONTENT (ALL TYPES OF INCOME)
Wage + Employment
wage_statement_w2
paystub
employment_contract_income
union_statement

Independent Contractor / Self-employment
contract_income_1099_nec
gig_income
self_employment_activity
business_sales_report
tips_income

Interest, Dividends, Investments
interest_income_1099_int
dividend_income_1099_div
capital_gains_1099_b
brokerage_year_end_summary
brokerage_monthly_statement
crypto_transaction_report
crypto_1099
foreign_investment_statement

Retirement, Pensions, etc.
retirement_distribution_1099_r
social_security_statement_ssa1099
pension_statement
ira_distribution

Rental, Royalty, K-1, Pass-through
rental_income_statement
royalty_income
partnership_k1
s_corp_k1
trust_k1
estate_k1

Other Income Classes
unemployment_1099_g
gambling_winnings
alimony_received
jury_duty_income
settlement_or_lawsuit_income
scholarship_grant_income
foreign_income
hobby_income
farm_income

C. DEDUCTIONS & CREDIT CONTENT
Home + Mortgage
mortgage_interest_1098
property_tax_statement
home_purchase_document
home_sale_document
home_improvement_bill
mortgage_closing_statement

Medical
medical_receipt
hospital_bill
insurance_eob
pharmacy_statement
health_insurance_1095_a
health_insurance_1095_b
health_insurance_1095_c

Charity
charitable_receipt
donation_acknowledgement
church_donation_log
non_cash_donation_form_8283

Education
tuition_statement_1098_t
student_loan_interest_1098_e
education_expense_receipt
school_fee_statement

Child & Dependent Credits
childcare_expense_receipt
daycare_statement
dependent_care_2441_statement
adoption_expense_statement

Retirement + HSA
ira_contribution_statement
401k_contribution_record
retirement_savings_credit_doc
hsa_contribution_5498_sa
hsa_distribution_1099_sa
fsa_receipt

Energy + Other Credits
energy_credit_receipt
solar_install_invoice
ev_purchase_document
electric_upgrade_receipt
home_energy_audit_report

D. SUPPORT COMPUTATION CONTENT
bank_statement
credit_card_statement
bookkeeping_ledger
profit_and_loss_statement
balance_sheet
mileage_log
business_expense_receipt
spreadsheet_export
excel_financial_model
transaction_history
year_end_summary
quarterly_estimate_calculation
cash_app_export
venmo_export
paypal_statement
invoice
bill
contract
rental_agreement
rental_ledger
utility_bill

E. VERIFY PAYMENT CONTENT
irs_payment_receipt
state_tax_payment_receipt
estimated_tax_payment_voucher_1040_es
property_tax_payment_proof
withholding_statement
refund_check_copy

F. PRIOR YEAR CONTENT
prior_year_tax_return
carryover_statement
prior_year_w2
prior_year_1099
prior_year_k1
prior_year_depreciation_schedule
prior_year_capital_loss_carryforward

G. CORRESPONDENCE CONTENT
irs_notice
state_notice
audit_letter
cp2000_letter
refund_status_letter
identity_verification_letter_5071c
tax_authority_mail
tax_professional_letter

H. MISC CONTENT
unknown_document
uncategorized_scan
handwritten_note
photo_of_screen
generic_pdf

all possible purpose class :

1. verify_taxpayer
2. report_income
3. reduce_tax
4. support_computation
5. verify_payment
6. prior_year_reference
7. correspondence
8. misc
 ` ),
                                    new HumanMessage(
                                        `Generate a concise summary of file ${truncatedFileName} for tax filing. Query in chunks to understand the file, then generate the summary. dont repeat the content inside tool result,rather understand that and explain what is inside file and how it an be used for tax filing purposes. chain query file ,and make sure summary is accurate and high quality. 
                                    
                                    make sure to return only JSON object as per format. no need for any explanation. just start with JSON object as per format. your output is going to be directly parsed so make sure your whole output is valid JSON. `
                                    ),
                                ],
                            });

                            const content = response.messages
                                .filter((msg) => msg.getType() === "ai")
                                .map((msg) => msg.content)
                                .filter((c) => c !== undefined && c !== "");

                            console.log(`[Summary Generation] Completed for file: ${truncatedFileName}`);

                            return {
                                fileName,
                                summary: JSON.parse(content.join("\n"))
                            };
                        } catch (error) {
                            console.error(`[Summary Generation] Error for file ${truncatedFileName}:`, error.message);
                            throw error;
                        }
                    }, 5, 2000)
                )
            )
        );
        if (!req.isInternalClient) {

            developerApiUsageMonitoring({
                developerId: req.developerMetadata?.developerId,
                apiKeyId: req.developerMetadata?.apiKeyId,
                creditToDeduct: req.developerMetadata?.creditsUsed,
                apiEndpoint: req.developerMetadata?.cleanedEndpoint
            })
        }
        console.log(`[organizeFiles] Successfully generated summaries for ${allSummary.length} files`);
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, { summaries: allSummary }, "File summaries generated successfully.")
        );
    } catch (error) {
        console.error("[organizeFiles] Error:", error.message);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "An unexpected error occurred while organizing files.")
        );
    }
}