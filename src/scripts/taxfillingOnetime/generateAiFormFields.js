import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import FormData from "form-data";
import pLimit from "p-limit";
import { extractPdfFormData } from "../../services/amendments/utils/pdf-extractor.mjs";
import { allTaxFillingFormImages } from "../../constants.js";
import { grokLLm, openaiLLm } from "../../services/lang/llms.js";
import { GPT4_1, GROK_4, GROK_4_fast } from "../../services/lang/llmModels.js";
import z from "zod";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { taxFillingDocumentFieldInput } from "../../db/services/bucket/taxfillingdocumentFieldsInput.js";
async function downloadPDF(url, outputPath) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Failed to download: ${response.statusText}`);
        }

        const buffer = await response.arrayBuffer();
        fs.writeFileSync(outputPath, Buffer.from(buffer));
    } catch (error) {
        console.error(`Error downloading ${url}:`, error);


    }
}

/**
 * Perform OCR on entire PDF file
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Promise<Array>} Array of objects with page number and text
 */
async function performOCROnPDF(pdfPath) {
    try {
        // Read the PDF file
        const pdfBuffer = fs.readFileSync(pdfPath);

        // Create FormData for OCR API
        const formData = new FormData();
        formData.append('data0', pdfBuffer, {
            filename: path.basename(pdfPath),
            contentType: 'application/pdf'
        });
        formData.append('formName', 'sample');

        // Call OCR API
        console.log(`   🔍 Performing OCR on entire PDF...`);
        const response = await fetch('https://backend.jamesscott.tech/webhook/OCR', {
            method: 'POST',
            body: formData,
            headers: formData.getHeaders()
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`OCR API failed: ${response.statusText} - ${errorText}`);
        }

        const ocrResult = await response.json();

        // OCR API returns array of objects with page and text
        if (Array.isArray(ocrResult)) {
            console.log(`   ✅ OCR completed for ${ocrResult.length} pages`);
            return ocrResult;
        }

        return [];
    } catch (error) {
        console.error(`   ❌ Error performing OCR:`, error.message);
        return [];
    }
}
(


    async function () {
        try {

            const files = [
                { name: "Form 1040", url: "https://www.irs.gov/pub/irs-pdf/f1040.pdf" },
                { name: "Form 1040-SR", url: "https://www.irs.gov/pub/irs-pdf/f1040s.pdf" },
                { name: "Schedule 1", url: "https://www.irs.gov/pub/irs-pdf/f1040s1.pdf" },
                { name: "Schedule 2", url: "https://www.irs.gov/pub/irs-pdf/f1040s2.pdf" },
                { name: "Schedule 3", url: "https://www.irs.gov/pub/irs-pdf/f1040s3.pdf" },
                { name: "Schedule A", url: "https://www.irs.gov/pub/irs-pdf/f1040sa.pdf" },
                { name: "Schedule B", url: "https://www.irs.gov/pub/irs-pdf/f1040sb.pdf" },
                { name: "Schedule C", url: "https://www.irs.gov/pub/irs-pdf/f1040sc.pdf" },
                { name: "Schedule D", url: "https://www.irs.gov/pub/irs-pdf/f1040sd.pdf" },
                { name: "Form 8949", url: "https://www.irs.gov/pub/irs-pdf/f8949.pdf" },
                { name: "Schedule E", url: "https://www.irs.gov/pub/irs-pdf/f1040se.pdf" },
                { name: "Schedule F", url: "https://www.irs.gov/pub/irs-pdf/f1040sf.pdf" },
                { name: "Schedule SE", url: "https://www.irs.gov/pub/irs-pdf/f1040sse.pdf" },
                { name: "Schedule 8812", url: "https://www.irs.gov/pub/irs-pdf/f8812.pdf" },
                { name: "Form 8995", url: "https://www.irs.gov/pub/irs-pdf/f8995.pdf" },
                { name: "Form 8995-A", url: "https://www.irs.gov/pub/irs-pdf/f8995a.pdf" },
                { name: "Form 2441", url: "https://www.irs.gov/pub/irs-pdf/f2441.pdf" },
                { name: "Form 6251", url: "https://www.irs.gov/pub/irs-pdf/f6251.pdf" },
                { name: "Form 8863", url: "https://www.irs.gov/pub/irs-pdf/f8863.pdf" },
                { name: "Form 8862", url: "https://www.irs.gov/pub/irs-pdf/f8862.pdf" },
                { name: "Form 8962", url: "https://www.irs.gov/pub/irs-pdf/f8962.pdf" },
                { name: "Form 8960", url: "https://www.irs.gov/pub/irs-pdf/f8960.pdf" },
                { name: "Form 8889", url: "https://www.irs.gov/pub/irs-pdf/f8889.pdf" },
                { name: "Form 5329", url: "https://www.irs.gov/pub/irs-pdf/f5329.pdf" },
                { name: "Form 4562", url: "https://www.irs.gov/pub/irs-pdf/f4562.pdf" },
                { name: "Form 4797", url: "https://www.irs.gov/pub/irs-pdf/f4797.pdf" },
                { name: "Form 8829", url: "https://www.irs.gov/pub/irs-pdf/f8829.pdf" },
                { name: "Form 461", url: "https://www.irs.gov/pub/irs-pdf/f461.pdf" },
                { name: "Form W-2 Input", url: "https://www.irs.gov/pub/irs-pdf/fw2.pdf" },
                { name: "Form 1099 Series Input", url: "https://www.irs.gov/pub/irs-pdf/i1099gi.pdf" },
                { name: "Form 1040-ES", url: "https://www.irs.gov/pub/irs-pdf/f1040es.pdf" },
                { name: "Form 4868", url: "https://www.irs.gov/pub/irs-pdf/f4868.pdf" },
                { name: "Form 1040-X", url: "https://www.irs.gov/pub/irs-pdf/f1040x.pdf" },
                { name: "Form 1310", url: "https://www.irs.gov/pub/irs-pdf/f1310.pdf" },
                { name: "Schedule H", url: "https://www.irs.gov/pub/irs-pdf/f1040sh.pdf" },
                { name: "Form 2555", url: "https://www.irs.gov/pub/irs-pdf/f2555.pdf" },
                { name: "Form 8938", url: "https://www.irs.gov/pub/irs-pdf/f8938.pdf" },
                { name: "Form 1116", url: "https://www.irs.gov/pub/irs-pdf/f1116.pdf" },
                { name: "Form 4835", url: "https://www.irs.gov/pub/irs-pdf/f4835.pdf" },
                { name: "Form 6252", url: "https://www.irs.gov/pub/irs-pdf/f6252.pdf" },
                { name: "Form 8606", url: "https://www.irs.gov/pub/irs-pdf/f8606.pdf" },
                { name: "Form 8283", url: "https://www.irs.gov/pub/irs-pdf/f8283.pdf" },
                { name: "Form 8379", url: "https://www.irs.gov/pub/irs-pdf/f8379.pdf" },
                { name: "Form 8853", url: "https://www.irs.gov/pub/irs-pdf/f8853.pdf" },
                { name: "Form 8880", url: "https://www.irs.gov/pub/irs-pdf/f8880.pdf" },
                { name: "Form 8885", url: "https://www.irs.gov/pub/irs-pdf/f8885.pdf" },
                { name: "Form 9465", url: "https://www.irs.gov/pub/irs-pdf/f9465.pdf" },
                { name: "Schedule J", url: "https://www.irs.gov/pub/irs-pdf/f1040sj.pdf" },
                { name: "Schedule R", url: "https://www.irs.gov/pub/irs-pdf/f1040sr.pdf" },
                { name: "Form 8839", url: "https://www.irs.gov/pub/irs-pdf/f8839.pdf" },
                { name: "Form 5695", url: "https://www.irs.gov/pub/irs-pdf/f5695.pdf" },
                { name: "Form 8936", url: "https://www.irs.gov/pub/irs-pdf/f8936.pdf" },
                { name: "Schedule EIC", url: "https://www.irs.gov/pub/irs-pdf/f1040sei.pdf" },
                { name: "Form 4684", url: "https://www.irs.gov/pub/irs-pdf/f4684.pdf" },
                { name: "Form 3903", url: "https://www.irs.gov/pub/irs-pdf/f3903.pdf" },
                { name: "Form 8615", url: "https://www.irs.gov/pub/irs-pdf/f8615.pdf" },
                { name: "Form 8814", url: "https://www.irs.gov/pub/irs-pdf/f8814.pdf" },
                { name: "Schedule 1-A", url: "https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf", note: "2025 Draft - Update to final" },
                { name: "Form 3800", url: "https://www.irs.gov/pub/irs-pdf/f3800.pdf" }
            ]


            const downloadedFilePaths = [
                { name: 'Form 1040', path: './irsTaxForms/Form_1040.pdf' },
                { name: 'Form 1040-SR', path: './irsTaxForms/Form_1040-SR.pdf' },
                { name: 'Schedule 1', path: './irsTaxForms/Schedule_1.pdf' },
                { name: 'Schedule 2', path: './irsTaxForms/Schedule_2.pdf' },
                { name: 'Schedule 3', path: './irsTaxForms/Schedule_3.pdf' },
                { name: 'Schedule A', path: './irsTaxForms/Schedule_A.pdf' },
                { name: 'Schedule B', path: './irsTaxForms/Schedule_B.pdf' },
                { name: 'Schedule C', path: './irsTaxForms/Schedule_C.pdf' },
                { name: 'Schedule D', path: './irsTaxForms/Schedule_D.pdf' },
                { name: 'Form 8949', path: './irsTaxForms/Form_8949.pdf' },
                { name: 'Schedule E', path: './irsTaxForms/Schedule_E.pdf' },
                { name: 'Schedule F', path: './irsTaxForms/Schedule_F.pdf' },
                { name: 'Schedule SE', path: './irsTaxForms/Schedule_SE.pdf' },
                { name: 'Schedule 8812', path: './irsTaxForms/Schedule_8812.pdf' },
                { name: 'Form 8995', path: './irsTaxForms/Form_8995.pdf' },
                { name: 'Form 8995-A', path: './irsTaxForms/Form_8995-A.pdf' },
                { name: 'Form 2441', path: './irsTaxForms/Form_2441.pdf' },
                { name: 'Form 8938', path: './irsTaxForms/Form_8938.pdf' },
                { name: 'Form 1116', path: './irsTaxForms/Form_1116.pdf' },
                { name: 'Form 4835', path: './irsTaxForms/Form_4835.pdf' },
                { name: 'Form 6252', path: './irsTaxForms/Form_6252.pdf' },
                { name: 'Form 8606', path: './irsTaxForms/Form_8606.pdf' },
                { name: 'Form 8283', path: './irsTaxForms/Form_8283.pdf' },
                { name: 'Form 8379', path: './irsTaxForms/Form_8379.pdf' },
                { name: 'Form 8853', path: './irsTaxForms/Form_8853.pdf' },
                { name: 'Form 8880', path: './irsTaxForms/Form_8880.pdf' },
                { name: 'Form 8885', path: './irsTaxForms/Form_8885.pdf' },
                { name: 'Form 9465', path: './irsTaxForms/Form_9465.pdf' },
                { name: 'Schedule J', path: './irsTaxForms/Schedule_J.pdf' },
                { name: 'Schedule R', path: './irsTaxForms/Schedule_R.pdf' },
                { name: 'Form 8839', path: './irsTaxForms/Form_8839.pdf' },
                { name: 'Form 5695', path: './irsTaxForms/Form_5695.pdf' },
                { name: 'Form 8936', path: './irsTaxForms/Form_8936.pdf' },
                { name: 'Schedule EIC', path: './irsTaxForms/Schedule_EIC.pdf' },
                { name: 'Form 4684', path: './irsTaxForms/Form_4684.pdf' },
                { name: 'Form 3903', path: './irsTaxForms/Form_3903.pdf' },
                { name: 'Form 8615', path: './irsTaxForms/Form_8615.pdf' },
                { name: 'Form 8814', path: './irsTaxForms/Form_8814.pdf' },
                { name: 'Schedule 1-A', path: './irsTaxForms/Schedule_1-A.pdf' },
                { name: 'Form 3800', path: './irsTaxForms/Form_3800.pdf' }
            ]

            const llm = openaiLLm("gpt-5.1-2025-11-13")
            const llmWithStructured = llm.withStructuredOutput(z.object({
                fields: z.array(z.object({
                    name: z.string().describe("The exact name of the form field as it appears on the PDF form. Must match exactly with the field name from the metadata. from formFieldName"),
                    desc: z.string().describe("A clear, specific description of what information should be entered in this field. Include context from the form labels and OCR text. For example: 'Taxpayer's first name', 'Total wages from W-2 forms', 'Number of qualifying children for EITC', etc."),
                }))
            }))
            // Store all form field data in array
            const allFormsData = [];

            // Create a limit for concurrent processing (5 files at a time)
            const limit = pLimit(5);

            // Process each form with concurrency limit
            console.log(`\n🚀 Processing forms with concurrency limit of 5...\n`);

            const processingPromises = downloadedFilePaths.map(file =>
                limit(async () => {
                    try {
                        console.log(`\n📄 Processing ${file.name}...`);
                        const formData = await extractPdfFormData(file.path);

                        // Perform OCR on entire PDF
                        const ocrResults = await performOCROnPDF(file.path);

                        const processedForm = {
                            formName: file.name,
                            formPath: file.path,
                            ocrResults: ocrResults, // Store OCR results for all pages
                            ...formData
                        };

                        console.log(`✅ Extracted ${formData.totalFields} fields from ${file.name}`);
                        return processedForm;
                    } catch (error) {
                        console.error(`❌ Error processing ${file.name}:`, error.message);
                        return null;
                    }
                })
            );

            // Wait for all forms to be processed
            const processedForms = await Promise.all(processingPromises);

            // Filter out null values (failed processing)
            allFormsData.push(...processedForms.filter(form => form !== null));

            console.log(`\n${"=".repeat(60)}`);
            console.log(`📊 EXTRACTION COMPLETE`);
            console.log(`${"=".repeat(60)}`);
            console.log(`Total forms processed: ${allFormsData.length}`);
            console.log(`Total fields across all forms: ${allFormsData.reduce((sum, form) => sum + form.totalFields, 0)}`);
            console.log(`${"=".repeat(60)}\n`);

            // Process each form and generate AI labels
            console.log("📋 GENERATING AI LABELS FOR FORM FIELDS:\n");

            // Create a limit for concurrent form processing (5 forms at a time)
            const formLimit = pLimit(5);

            const aiProcessingPromises = allFormsData.map((form, formIndex) =>
                formLimit(async () => {
                    console.log(`\n${formIndex + 1}. ${form.formName}`);
                    console.log(`   Total Fields: ${form.totalFields}`);
                    console.log(`   Total Pages: ${form.metadata.pageCount}`);
                    console.log(`   Has Form: ${form.hasForm}`);

                    const formFieldsByPage = [];

                    // Process pages
                    if (form.fieldsByPages && Object.keys(form.fieldsByPages).length > 0) {
                        console.log(`   Pages with fields:`);

                        // Process all pages in parallel
                        const pageProcessingPromises = Object.entries(form.fieldsByPages).map(async ([pageName, fields], pageIndex) => {

                            // Find the form's image data
                            const formImageData = allTaxFillingFormImages.find(img => img.form === form.formName);

                            // Get the specific page snapshot
                            const pageSnapshot = formImageData?.snapshots?.[pageIndex];

                            // Get OCR text for this specific page
                            const pageOCR = form.ocrResults?.find(ocr => ocr.page === (pageIndex + 1));
                            const ocrText = pageOCR?.text || '';

                            const allFieldsStr = fields.map(field => `${JSON.stringify(field)} `).join(", ");

                            console.log(`   📄 Processing page ${pageIndex + 1} with ${fields.length} fields...`);
                            console.log("OCR TEXT LENGTH:", ocrText.length);
                            console.log("ALL FIELDS STR LENGTH:", allFieldsStr.length);
                            // Build AI prompt content
                            const promptContent = [
                                {
                                    type: "text",
                                    text: `You are analyzing IRS tax form "${form.formName}" — Page ${pageIndex + 1}.

Your objective is to generate *accurate, human-readable descriptions* for each form field. The output must explicitly map **every formFieldName** to the exact description based on the page’s OCR text, image layout, and field metadata.

CORE DIRECTIVES:
1. **Use all sources together**  
   - OCR text for nearby printed labels, line numbers, context phrases  
   - Page snapshot for spatial alignment  
   - Field metadata (formFieldName + type + position)

2. **Every field must be matched**  
   - No skipping  
   - No renaming  
   - Output must contain all provided formFieldName entries

3. **Positional + semantic mapping**  
   - Compare each field’s *bounding box* with nearby OCR text positions  
   - Resolve ambiguous labels by spatial proximity  
   - If two labels are candidates, choose the closest in visual layout  
   - Use left-to-right / top-to-bottom flow if OCR text is misaligned


4. **Completeness rule**  
   - Do not omit fields  
   - Do not merge fields  
   - Do not assume unrelated context beyond OCR + visual layout  
   - If OCR is unclear, derive meaning through *position relative to nearby labels*

Image Analysis  
- Light gray (HEX #F4F7FF) rectangles mark user-fillable fields (text, number, checkbox, etc.)  
- Analyze the page image from top to bottom, left to right, to identify and describe each #F4F7FF box  

Accuracy Mapping  
- Ensure 1:1 coverage: every input formFieldName gets one precise description  
- Use OCR labels, proximity, and layout to predict what the user should enter in each #F4F7FF field  
- Verify no field is missed or misassigned

- make sure that all fields are covered and all fields are properly match amount of form field passed to you as input 

for example : in form field there can be 60 fields which are in HEX F4F7FF color including checkboxes, text fields number fields etc. and you are also given 60 form fields metadata so you have to make sure that all 60 fields are properly mapped and described in output. dont miss any field or dont map any field incorrectly utilize OCR and image to predict the fields. 


DATA PROVIDED FOR ANALYSIS:

OCR TEXT (Page ${pageIndex + 1}):
${ocrText}

FORM FIELDS (use all formFieldName items exactly as given):
${allFieldsStr}

Treat each formFieldName as the canonical name to describe.`
                                }
                            ];

                            if (pageSnapshot) {
                                promptContent.unshift({
                                    type: "image_url",
                                    image_url: { url: pageSnapshot },
                                });
                            }

                            const response = await llmWithStructured.invoke([
                                new SystemMessage(
                                    "You are an IRS form analysis specialist. Your output must map each provided formFieldName to a precise human-readable description using OCR context, the image layout, and field position. Use IRS terminology, line numbers, and ensure 100% field coverage."
                                ),
                                new HumanMessage({ content: promptContent })
                            ]);


                            console.log(`   ✅ Generated AI labels for page ${pageIndex + 1}`);

                            return {
                                pageNumber: pageIndex + 1,
                                fields: response.fields.map(aiField => {
                                    // Find the original field metadata
                                    const originalField = fields.find(f => f.name === aiField.name);

                                    // Merge AI response with original field metadata
                                    return {
                                        ...originalField,
                                        ...aiField
                                    };
                                })
                            };
                        });

                        // Wait for all pages to complete
                        const processedPages = await Promise.all(pageProcessingPromises);

                        // Store in database
                        try {
                            console.log(`   💾 Storing ${form.formName} in database...`);
                            await taxFillingDocumentFieldInput({
                                formName: form.formName,
                                fields: processedPages
                            });
                            console.log(`   ✅ Stored ${form.formName} successfully`);
                        } catch (dbError) {
                            console.error(`   ❌ Error storing ${form.formName} in database:`, dbError.message);
                        }

                    } else {
                        console.log(`   ⚠️  No fields found in this form`);
                    }
                })
            );

            // Wait for all forms to complete AI processing
            await Promise.all(aiProcessingPromises);

            console.log("\n" + "=".repeat(60));
            console.log("✅ AI FORM FIELDS EXTRACTION AND STORAGE COMPLETE");
            console.log("=".repeat(60));

        } catch (error) {
            console.error("Error in processing forms:", error);
        }
    }
)()