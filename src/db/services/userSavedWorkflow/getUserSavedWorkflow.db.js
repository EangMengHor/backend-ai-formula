import { getSupabaseClient } from "../../connectdb.db.js";
import { userSavedWorkflow } from "../../tables.js";

export async function getUserSavedWorkflowByUserIdDb(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data: userSavedWorkflowData, error: fetchError } =
            await supabaseClient
                .from(userSavedWorkflow)
                .select("*")
                .eq("userId", userId);

        console.log(userSavedWorkflowData);

        return userSavedWorkflowData;
    } catch (error) {
        console.error("Error in getUserSavedWorkflowByUserId:", error);
        throw error;
    }
}
