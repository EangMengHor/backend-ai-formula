import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { amendments } from "../../../tables.js";
// form filled logs are jsonb
// for isAmendment boolean check the log will be 
// {
//     date: new Date().toISOString(),
//     lifeCyclePhase:"isAmendmentDecision",
//     data:{
//         isAmendment:true/false,
//         reason:"string"
//     }
// }
// for decision of group of amendment forms
/*
    {
date: new Date().toISOString(),
lifeCyclePhase:"amendmentFormDecision",
data:{
formList:[
{
name:"form1324",
reason:"string"
}
]
}
}
*/
// for filling the form
/*
{
date: new Date().toISOString(),
lifeCyclePhase:"fillingForm",
data:{
    formName:"1040X",
    fillings:{
        formName:"1040x",
        amountOfFields:13
    }
}
}
}
*/
// for analyzing the form field
// {
//     date: new Date().toISOString(),
//         lifeCyclePhase: "analyzingFormField",
//             data: {
//         formName: "1040X",
//             amountOfFields: 14
//     }
// }
// for completing 
// {
//     date:new Date(),
//     lifeCyclePhase:"completed",
//     data:{}
// }

// for loading status
// {
//     date: new Date(),
//         lifeCyclePhase: "status",
//    data: {
//         text: "Loading text !"
//     }
// }
export async function   amendmentLogs({
    inputData = {
        sessionId: "",
        isAmendment: false,
        formFillingLogs: [],
        amendmentDocumentFilePath: "",
        isError: false,
        errorMessage: ""
    },
    options = {
        createNew: false,
        appendToLogs: false,
        preservePrevious: false,
    }
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        // Merge inputData with defaults to ensure all fields have values
        const mergedData = {
            sessionId: inputData.sessionId || "",
            isAmendment: inputData.isAmendment ?? false,
            formFillingLogs: inputData.formFillingLogs || [],
            amendmentDocumentFilePath: inputData.amendmentDocumentFilePath || "",
            isError: inputData.isError ?? false,
            errorMessage: inputData.errorMessage || ""
        };

        // handle case of creating new log
        if (options?.createNew) {
            const { data: newLogData, error: newLogError } = await supabaseClient
                .from(amendments)
                .insert([
                    {
                        sessionId: mergedData.sessionId,
                        isAmendment: mergedData.isAmendment,
                        formFillingLogs: mergedData.formFillingLogs,
                        amendmentDocumentFilePath: mergedData.amendmentDocumentFilePath,
                        isError: mergedData.isError,
                        errorMessage: mergedData.errorMessage
                    }
                ])
                .select("*");

            if (newLogError) {
                console.error("Error inserting amendment log:", newLogError);
                throw newLogError;
            }

            return newLogData?.[0] || null;
        }

        // handle case of appending to existing log
        if (options?.appendToLogs && inputData?.sessionId) {
            const { data: existingLog, error: fetchError } = await supabaseClient
                .from(amendments)
                .select("*")
                .eq("sessionId", inputData.sessionId)
                .single();

            if (fetchError) {
                console.error("Error fetching amendment log:", fetchError);
                throw fetchError;
            }

            const mergedLogs = [
                ...(existingLog?.formFillingLogs || []),
                ...(inputData?.formFillingLogs || [])
            ];

            const { data: appendedLogData, error: appendedError } = await supabaseClient
                .from(amendments)
                .update({
                    formFillingLogs: mergedLogs,
                    amendmentDocumentFilePath: existingLog?.amendmentDocumentFilePath,
                    isError: existingLog?.isError,
                    errorMessage: existingLog?.errorMessage,
                    isAmendment: existingLog?.isAmendment
                })
                .eq("sessionId", inputData.sessionId)
                .select("*");

            if (appendedError) {
                console.error("Error appending to amendment log:", appendedError);
                throw appendedError;
            }

            return appendedLogData?.[0] || null;
        } else if (options?.appendToLogs && !inputData?.sessionId) {
            throw new Error("No sessionId provided!");
        }

        // handle case where we preserve previous state
        if (options?.preservePrevious && inputData?.sessionId) {
            const { data: preservedLogData, error: preservedError } = await supabaseClient
                .from(amendments)
                .select("*")
                .eq("sessionId", inputData.sessionId)
                .single();

            if (preservedError) {
                console.error("Error fetching preserved amendment log:", preservedError);
                throw preservedError;
            }

            const { data: preservedPreviousNewLog, error: preservedPreviousNewLogError } = await supabaseClient
                .from(amendments)
                .update({
                    isAmendment: inputData.isAmendment ?? preservedLogData.isAmendment,
                    formFillingLogs: [
                        ...(preservedLogData?.formFillingLogs || []),
                        ...(inputData?.formFillingLogs || [])
                    ],
                    amendmentDocumentFilePath: inputData.amendmentDocumentFilePath ?? preservedLogData.amendmentDocumentFilePath,
                    isError: inputData.isError ?? preservedLogData.isError,
                    errorMessage: inputData.errorMessage ?? preservedLogData.errorMessage
                })
                .eq("sessionId", inputData.sessionId)
                .select("*");

            if (preservedPreviousNewLogError) {
                console.error("Error preserving previous amendment log:", preservedPreviousNewLogError);
                throw preservedPreviousNewLogError;
            }

            return preservedPreviousNewLog?.[0] || null;
        }

        // handle case of updating existing log
        const { data: updatedLogData, error: updatedError } = await supabaseClient
            .from(amendments)
            .update({
                formFillingLogs: mergedData.formFillingLogs,
                amendmentDocumentFilePath: mergedData.amendmentDocumentFilePath,
                isError: mergedData.isError,
                errorMessage: mergedData.errorMessage,
                isAmendment: mergedData.isAmendment
            })
            .eq("sessionId", inputData.sessionId)
            .select("*");

        if (updatedError) {
            console.error("Error updating amendment log:", updatedError);
            throw updatedError;
        }

        return updatedLogData?.[0] || null;
    } catch (error) {
        console.error("Error logging amendment:", error);
        throw error;
    }
}
