import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailJobsTable } from "../../tables.js";

export async function emailJobTable({
    expandedQuery,
    userPrompt,
    numberOfArticles,
    userId,
    id,
    isCompleted = false,
    isError = false,
    pitchDeskPrompt,
    options: {
        isUpdate = false,
        isCreateNew = true
    } = {},
    mode = "firecrawl"
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        if (isUpdate && !id) {
            throw new Error("id is needed for update!");
        }

        if (isUpdate && !isCreateNew) {
            // 1. Get the existing record
            const { data: existingData, error: existingError } = await supabaseClient
                .from(emailJobsTable)
                .select("*")
                .eq("id", id)
                .single();

            if (existingError) {
                throw new Error("can't fetch existing record for update: " + existingError.message);
            }
            if (!existingData) {
                throw new Error("no record found for update!");
            }

            // 2. Merge provided values with existing data
            const updatedPayload = {
                expandedQuery: expandedQuery ?? existingData.expandedQuery,
                userPrompt: userPrompt ?? existingData.userPrompt,
                numberOfArticles: numberOfArticles ?? existingData.numberOfArticles,
                userId: userId ?? existingData.userId,
                isCompleted: isCompleted ?? existingData.isCompleted,
                isError: isError ?? existingData.isError,
                pitchDeskPrompt: pitchDeskPrompt ?? existingData.pitchDeskPrompt,
                mode: mode ?? existingData.mode
            };

            // 3. Perform update
            const { data: newData, error: newDataError } = await supabaseClient
                .from(emailJobsTable)
                .update(updatedPayload)
                .eq("id", id)
                .select("*")
                .single();

            if (newDataError) {
                throw new Error("update failed: " + newDataError.message);
            }

            return newData;
        } else if (isCreateNew && !isUpdate) {
            // Insert new record (only provided fields)
            const payload = {
                expandedQuery: expandedQuery ?? [],
                userPrompt: userPrompt ?? null,
                numberOfArticles: numberOfArticles ?? null,
                userId,
                isCompleted: isCompleted ?? false,
                isError: isError ?? false,
                pitchDeskPrompt: pitchDeskPrompt ?? null,
                mode: mode ?? null
            };

            const { data: newRecord, error: insertError } = await supabaseClient
                .from(emailJobsTable)
                .insert([payload])
                .select("*")
                .single();

            if (insertError) {
                throw new Error("insert failed: " + insertError.message);
            }

            return newRecord;
        } else {
            throw new Error("either isUpdate or isCreateNew should be true (not both)");
        }
    } catch (error) {
        throw new Error("error in emailJobTable: " + error.message);
    }
}
