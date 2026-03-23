import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { user } from "../../tables.js";

export async function toggleUserPersonalProfileOnStatusDb(userId, toggleValue) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from(user)
      .update({ isPersonalProfileOn: toggleValue })
      .eq("id", userId)
      .select("*") // Select the updated row
      .single();
    if (error) {
      console.error("Error updating isPersonalProfileOn status:", error);
      throw new Error("Failed to update isPersonalProfileOn status.");
    }
    delete data?.password;
    return data; // Return the updated data
  } catch (error) {
    console.error("Error in toggleUserPersonalProfileOnStatusDb:", error);
    throw new Error("Failed to update isPersonalProfileOn status.");
  }
}
