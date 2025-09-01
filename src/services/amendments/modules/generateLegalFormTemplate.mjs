// this module takes blank IRS form and generate the template with form field and accurate labels.


// it takes file path and first perform OCR of the whole form
// then it extract the form fields using pdf-lib
// then it enhance the labels using llm
// finally it merge the form fields with OCR data and generate the final template and return that.  

import axios from "axios";
import FormData from "form-data";
import fs from "fs"; // note: NOT fs/promises
import { extractPdfFormData } from "./pdf-extractor.mjs";
import { LabelEnhancementService } from "../../../../test/legalFiller/enhanced-pdf-extractor.mjs";
import z from "zod";
import { ChatOpenAI } from "@langchain/openai";
import { GPT4_1 } from "../../lang/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
// import { textAda002 } from "../../src/constants.js";
// import { tool } from "@langchain/core/tools";
// import { queryPinecone } from "../../src/services/pineconeStore.js";
// import { fileDataToolSchemaDefination } from "../../src/services/lang/tools/toolSchemaDefination.js";
import { PDFDocument } from "pdf-lib";
import pLimit from "p-limit";
import { storeAutoFormFiller } from "../../../db/services/MTR/storeAutoFormFiller.js";
import { getStore } from "@langchain/langgraph";
import { getAutoFormFiller } from "../../../db/services/MTR/getAutoFormFiller.js";
import path from "path";
import { snapshotAndUpload } from "./snapshotAndUpload.js";


const limit = pLimit(5); // Limit to 5 concurrent operations
async function getOCROfDoc(filePath) {
    const api = "https://backend.jamesscott.tech/webhook/pdf-ocr";
    try {
        const formData = new FormData();
        // Change 'file' to whatever field name the API expects
        formData.append("data", fs.createReadStream(filePath), {
            filename: "f1040x.pdf",
            contentType: "application/pdf",
        });
        const { data } = await axios.post(api, formData, {
            headers: {
                ...formData.getHeaders(), // sets multipart boundary
            },
        });
        return data;
    } catch (error) {
        console.error("Error:", error.response?.data || error.message);
        throw error;
    }
}
(
    async function () {
        try {
            const filePath = path.join(process.cwd(), '/forms/f1040x.pdf');
            console.log("Processing file:", filePath);
            const formName = "Form1040X"

            const storedData = await getAutoFormFiller({
                documentName: formName
            })

            if (storedData) {
                console.log("Template already exists in DB:", JSON.stringify(storedData, null, 2));
                return;
            }
            else {
                console.log("No existing template found, generating new one...");
            }

            // OCR whole file
            const ocrData = await getOCROfDoc(filePath);

            // extract form fields
            const basicFormData = await extractPdfFormData(filePath);
            const enhancedFormData = await LabelEnhancementService.enhanceLabels(basicFormData);
            if (ocrData && Array.isArray(ocrData) && ocrData.length <= 0) {
                console.log(`OCR detected ${ocrData.length} pages`);
                return;
            }

            // merge form fields with OCR data
            const refinedFields = enhancedFormData?.fieldsByPages ? Object.keys(enhancedFormData.fieldsByPages).map(key => {
                return enhancedFormData.fieldsByPages[key]?.map(f => ({
                    name: f.name,
                    position: f.position,
                    rules: f.rules,
                    datatype: f.type, // Add datatype from the extracted field data
                })).flat();
            }) : [];
            if (refinedFields.length === 0) {
                console.log("No enhanced fields found");
                return;
            }
            const refinedFormWithOcr = ocrData.map((ocrItem, index) => {
                return {
                    ...ocrItem,
                    ...refinedFields[index] ? {
                        fields: refinedFields[index].map((item, index) => ({ ...item, index }))
                    } : {},
                }
            })
            await fs.writeFileSync(path.join(process.cwd(), 'ocr.json'), JSON.stringify(ocrData, null, 2));
            const EachAiFormRefinementSchema = z.object({
                accurateFormLabel: z.string().describe("using the OCr content give the label of the form field"),
                whatToFill: z.string().describe("what computer is supposed to fill in this field, assume data needed to be pulled from 1040 returns. make sure to not include large sentence , just quick quote on this field "),
                i: z.number().describe(`index number of this field in the given context.`),
            })
            const aiFormRefinementSchema = z.object({
                fields: z.array(EachAiFormRefinementSchema).describe(`give list of form field back by attaching accurate labels(use the OCR content of that page and list of form fields and partically accurate lableReasoning)`)
            })
            const llm = new ChatOpenAI({
                apiKey: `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`,
                model: "o3-2025-04-16"
            });

            const llmWithStructureResponse = llm.withStructuredOutput(aiFormRefinementSchema)

            const mergedData = await Promise.all(
                refinedFormWithOcr.map(
                    (item, index) => limit(
                        async () => {
                            const image = await snapshotAndUpload(
                                filePath,   // local PDF
                                index + 1,                      // Page N
                                `snapshots/f1040x-page${index + 1}.png` // path in Supabase bucket
                            );
                            console.log(`📷 Uploaded snapshot for page ${index + 1}:`, image);
                            const data = await llmWithStructureResponse.invoke([
                                new SystemMessage(`
                    You are an expert document labeling agent specialized in IRS and government forms.  
Your task is to analyze form field metadata together with OCR text extracted from the corresponding PDF page.

### Inputs you will receive:
1. An array of form field objects. Each object includes:
   - name: the technical field identifier (e.g., "topmostSubform[0].Page1[0].Line18_ReadOrder[0].c1_3[0]")  
   - position: { x, y } coordinates on the page  for this field to predict the direction and placement when necessary.
   - datatype: the extracted field type (text, dropdown, checkbox, radio, button, signature)
   - index: the sequential field index on the page  

2. OCR text of the page as plain text. This is the ground-truth visible content.

---

### Your labeling goal:
- Map each form field to the best possible semantic label by combining:
  - OCR text (look for nearby words, instructions, or line items around the coordinates)  
  - The technical field name (pattern often reveals numbering or section position)  
  - The field datatype (helps understand what kind of input is expected)
  - The heuristic enhancedLabel and reasoning  
  - Form context (e.g., IRS forms usually follow standard labels like "Social Security Number," "Filing Status," "Signature," etc.)
- When confident, assign the precise label from OCR text.  
- If uncertain, fall back to heuristic + position reasoning.  
---
### Key rules:
- Do not hallucinate labels that are not present in OCR or consistent with IRS form structure.  
- Always process every field given.  
- Provide reasoning that clearly explains how the decision was made (OCR match, positional context, or heuristic support).  
- Confidence values should reflect actual certainty rather than being always high.  
 `),
                                new SystemMessage(`there can be complex form , so dont think like it is direct one to one mapping, use your intelligence to map the fields correctly.`),
                                new HumanMessage(`
        OCR Content
        Page Number : ${item.page + 1}
        OCR Text : ${item.content}
        Form Fields Metadata:
        ${JSON.stringify(item.fields || [], null, 2)}

        Expectation : the output must contain exact length of fields and not even single field should be left unprocessed. there needed to be 100% coverage of all fields with given context of form image, OCR text and form fields.
                    `),
                                new HumanMessage({
                                    content: [
                                        {
                                            type: "image_url",
                                            image_url: {
                                                url: image
                                            }
                                        },
                                        {
                                            type: "text",
                                            text: "this is the image of the form that you are processing, i have gave you OCR and form fields for this ,  you need to check the positioning and layout and very accuratly predict the form fields of the IRS form. and dont miss even 1 field because that is maximum level of context that you have been given to predict 100% of the labels, there are some dark brown type area which are in dont care so ignore those form fields value areas which have dark brown background"
                                        }
                                    ]
                                })
                            ])
                            console.log("Refining form fields with OCR data...", JSON.stringify(data, null, 2));
                            return {
                                page: refinedFormWithOcr[index].page,
                                ocr: refinedFormWithOcr[index],
                                fields: refinedFormWithOcr[index].fields.map(field => {
                                    const aiField = data.fields.find(f => f.i === field.index);
                                    return {
                                        ...field,
                                        aiLabel: aiField?.accurateFormLabel || 'void',
                                        whatToFill: aiField?.whatToFill || 'void',
                                        datatype: field.datatype // Use the already extracted datatype from PDF
                                    }
                                })
                            }
                        }
                    )
                )
            )

            if (!mergedData || mergedData.length === 0) {
                console.log("No merged data generated");
                return;
            }

            console.log("Final Merged Data with AI Labels:", JSON.stringify(mergedData, null, 2));


            // store in database
            await storeAutoFormFiller({
                documentName: formName,
                formFieldData: mergedData
            })

            console.log("saved !")
            // const namespace = `cmdlupyiqq`
            // const vectorStoreFile = "ai-formula-session-001"
            // const embeddingModel = textAda002;

            // const getfileData = tool(
            //     async function (props) {
            //         try {
            //             const searchQuery = props.searchQuery || "";
            //             const numOfDocuments = props.numOfDocuments || 50;
            //             let pineConeData = []


            //             pineConeData = await queryPinecone(
            //                 searchQuery || "",
            //                 typeof numOfDocuments == "number" && numOfDocuments > 50
            //                     ? numOfDocuments > 100
            //                         ? 90
            //                         : numOfDocuments
            //                     : 50,
            //                 {
            //                     indexName: vectorStoreFile,
            //                     namespace: namespace || "",
            //                     embeddingModel: embeddingModel,
            //                 }
            //             )

            //             const fileNames = []
            //             // merge all the embedded data into one string
            //             const fileDataMerged = pineConeData
            //                 .map((item) => {
            //                     if (item.metadata && item.metadata.fileName && !fileNames.includes(item.metadata.fileName)) {
            //                         fileNames.push(item.metadata.fileName);
            //                     }
            //                     const fileName = item.metadata.fileName || "";
            //                     if (fileName) {
            //                         return `<FILECONTENT> File Name: ${fileName} >  ${item.pageContent}<FILECONTENT>`;
            //                     }
            //                     return item.pageContent;
            //                 })
            //                 .join("<CHUNK>");

            //             const res = `This is the file that user have uploaded and this is the data that we have extracted from the file(YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA):
            //     ${fileNames.length > 0 ? `file names : ${fileNames.join(", ")}` : " "}
            //     ${fileDataMerged}`;
            //             console.log("file data content", res, fileDataMerged, fileNames);

            //             return {
            //                 uploadedFileContext: res,
            //             };
            //         } catch (error) {

            //             return {
            //                 res: "Error occurred while getting file data ,ignore this and move forward with the process"

            //             }


            //         }
            //     },
            //     fileDataToolSchemaDefination
            // )
        } catch (error) {
            console.error("Error:", error.response?.data || error.message);
            throw error;
        }
    }
)()

