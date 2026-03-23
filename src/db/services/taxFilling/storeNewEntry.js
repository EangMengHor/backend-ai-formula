import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function storeNewEntry({
    userId,
    sessionId,
    oraganizedFiles,
    fileBeingFilled,
    userFileInterrogation,
    isInterrogation = false,
    isError = false,
    errorMessage = ""
}) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .insert([
                {
                    sessionId,
                    userId,
                    organizedFiles: oraganizedFiles,
                    filesBeingFilled: fileBeingFilled,
                    userFileInterrogation,
                    isInterrogationDone: !isInterrogation,
                    isError,
                    errorMessage,
                    loadingLogs: [
                        `Filling ${fileBeingFilled.length || 1} forms.`,
                    ],
                    isLoading: isError ? false : true,
                    taxFillingFileUrl: ""
                }
            ])
            .select()
            .single();
        if (error) {
            throw error;
        }

        return data.id;
    } catch (error) {
        throw error;
    }
}