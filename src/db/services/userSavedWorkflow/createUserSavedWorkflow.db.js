import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { userSavedWorkflow } from "../../tables.js";

export async function createUserSavedWorkflowDb(workflowData) {
  try {
    const supabaseClient = await getSupabaseClient();

    const createWorkflowData = {
      userId: workflowData.userId,
      personaList: workflowData.personaList,
      hit: 0,
      name: workflowData.name,
    };
    const { data: createdUserSavedWorkflow, error: createError } =
      await supabaseClient
        .from(userSavedWorkflow)
        .insert(createWorkflowData)
        .select()
        .single();

    return createdUserSavedWorkflow;
  } catch (createError) {
    console.error("Error in createUserSavedWorkflow:", createError);
    throw error;
  }
}
