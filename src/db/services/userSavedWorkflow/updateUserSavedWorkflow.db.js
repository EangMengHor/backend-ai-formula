import { getSupabaseClient } from "../../connectdb.db.js";
import { userSavedWorkflow } from "../../tables.js";

export async function updateUserSavedWorkflowDb(data) {
  const { id } = data;
  const updateData = {
    userId: data.userId,
    hit: data.hit,
    personaList: data.personaList,
    name: data.name,
  };
  try {
    const supabaseClient = await getSupabaseClient();

    const { data: updatedUserSavedWorkflow, error: updateError } =
      await supabaseClient
        .from(userSavedWorkflow)
        .update(updateData)
        .select()
        .eq("id", id)
        .single();

    console.log(updatedUserSavedWorkflow);

    return updatedUserSavedWorkflow;
  } catch (updateError) {
    console.error("Error in updateUserSavedWorkflow:", updateError);
    throw error;
  }
}
