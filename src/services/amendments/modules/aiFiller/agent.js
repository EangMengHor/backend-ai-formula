import z from "zod";
import { textAda002 } from "../../../../constants.js";
import { v4 as uuidv4 } from "uuid";
import { getAutoFormFiller } from "../../../../db/services/MTR/getAutoFormFiller";
const availableIRSForms = [
    {
        name: "f1040x",
        path: "forms/f1040x.pdf"
    }
]
async function fillFormField(pdfPath, formField, value) {
    // Read the existing PDF
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // Ensure form exists
    const form = pdfDoc.getForm();

    // Lookup field by the `name` you extracted
    const fieldName = formField.name;
    const field = form.getFieldMaybe(fieldName);

    if (!field) {
        throw new Error(`Field "${fieldName}" not found in PDF`);
    }

    // Handle different field types
    if (field.setText) {
        field.setText(value);
    } else if (field.setCheck) {
        field.setCheck(value === true || value === "Yes" || value === "1");
    } else if (field.setDropdown) {
        field.select(value);
    } else {
        console.warn(`Unsupported field type for "${fieldName}"`);
    }
    // Save and overwrite the file (persistent updates)
    const updatedPdfBytes = await pdfDoc.save();
    fs.writeFileSync(pdfPath, updatedPdfBytes);
}


function getFormFillerTools({
    fileDataNamespace,
    id
}) {
    // initialize the tool with user context
    const namespace = fileDataNamespace || ""
    const vectorStoreFile = "ai-formula-session-001"
    const embeddingModel = textAda002;

    const getfileData = tool(
        async function (props) {
            try {
                const searchQuery = props.searchQuery || "";
                const numOfDocuments = props.numOfDocuments || 50;
                let pineConeData = []


                pineConeData = await queryPinecone(
                    searchQuery || "",
                    typeof numOfDocuments == "number" && numOfDocuments > 50
                        ? numOfDocuments > 100
                            ? 90
                            : numOfDocuments
                        : 50,
                    {
                        indexName: vectorStoreFile,
                        namespace: namespace || "",
                        embeddingModel: embeddingModel,
                    }
                )

                const fileNames = []
                // merge all the embedded data into one string
                const fileDataMerged = pineConeData
                    .map((item) => {
                        if (item.metadata && item.metadata.fileName && !fileNames.includes(item.metadata.fileName)) {
                            fileNames.push(item.metadata.fileName);
                        }
                        const fileName = item.metadata.fileName || "";
                        if (fileName) {
                            return `<FILECONTENT> File Name: ${fileName} >  ${item.pageContent}<FILECONTENT>`;
                        }
                        return item.pageContent;
                    })
                    .join("<CHUNK>");

                const res = `This is the file that user have uploaded and this is the data that we have extracted from the file(YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA):
        ${fileNames.length > 0 ? `file names : ${fileNames.join(", ")}` : " "}
        ${fileDataMerged}`;
                console.log("file data content", res, fileDataMerged, fileNames);

                return {
                    uploadedFileContext: res,
                };
            } catch (error) {

                return {
                    res: "Error occurred while getting file data ,ignore this and move forward with the process"

                }


            }
        },
        fileDataToolSchemaDefination
    )

    const fillForm = tool(
        async function (props) {
            try {
                if (props?.formName && availableIRSForms.find(item => item.name == props.formName)) {
                    const formDetails = availableIRSForms.find(item => item.name == props.formName);
                    if (props?.dataToFill && Array.isArray(props?.dataToFill) && props?.dataToFill.length > 0) {
                        for (let i = 0; i < props.dataToFill.length; i++) {
                            const field = props.dataToFill[i];
                            try {
                                await fillFormField(formDetails.path, { name: field.formFieldName }, field.value);
                            } catch (error) {
                                console.error(`Error filling field ${field.formFieldName}:`, error);
                            }
                        }
                        return {
                            res: `form ${props?.formName} filled successfully, you can download it from path ${formDetails.path}`
                        }
                    } else {
                        return {
                            res: `no data provided to fill the form ${props?.formName}, please provide valid data to fill the form`
                        }
                    }
                }
                else {
                    return {
                        res: `form name ${props?.formName} is not available in the system, available forms are ${availableIRSForms.map(item => item.name).join(", ")} , try calling this tool again with valid form name`
                    }
                }
            } catch (error) {
                return {
                    res: "error occurred while filling the form, please try again" + error.message
                }
            }
        },
        {
            name: "fill_form",
            description: "this tool helps you to fill the form based on given form fields(using tool) and available IRS forms. only call this tool after reasoning over forms , query uploaded user files",
            schema: z.object({
                formName: z.string().describe("name of the available form and which you want to fill"),
                dataToFill: z.array(
                    z.object({
                        formFieldName: z.string().describe("name of the form field which you want to fill"),
                        value: z.string().describe("value which you want to fill in the form field")
                    })
                )
            })
        }
    )

    const getFormStructure = tool(
        async function (props) {
            try {

                const formDetails = availableIRSForms.find(item => item.name == props.formName);
                if (!formDetails) {
                    return {
                        res: `form name ${props?.formName} is not available in the system, available forms are ${availableIRSForms.map(item => item.name).join(", ")} , try calling this tool again with valid form name`
                    }
                }

                const data = await getAutoFormFiller({
                    documentName: props.formName
                });
                if(!data || !data.formStructure || !Array.isArray(data.formStructure) || data.formStructure.length == 0 || props.pageNumber >= data.formStructure.length){


                if (data && data.formStructure && Array.isArray(data.formStructure) && data.formStructure.length > 0) {
                    const remainingPages = data.formStructure.length - props.pageNumber - 1
                    return {
                        formStructure: `this is the structure of the form ${props.formName} : Page: ${props.pageNumber} in json format : ${data.formStructure[props.pageNumber]} || remaining form pages: ${remainingPages}  `
                    }
                }

            } catch (error) {

                return {
                    res: "error occurred while getting the form structure, please try again" + error.message
                }

            }
        },
        {
            name: "get_IRS_form_structure",
            description: "this tool helps you to get the structure of the IRS form, it will return the fiels for give page, so try to take the first page , work on it, fill the form using fill_form tool and then move to next page, this will help you to fill the form in more structured way",
            schema: z.object({
                formName: z.string().describe("name of the available form and which you want to get the structure"),
                pageNumber: z.number().describe("page number for which you want to get the structure, if you want to get all the pages then pass -1")
            })
        }

    )


}

export async function fillForm(fileNamespace) {


    const id = uuidv4();




}