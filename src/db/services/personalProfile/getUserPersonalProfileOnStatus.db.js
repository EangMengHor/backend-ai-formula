import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { user } from "../../tables.js";
export async function getUserPersonalProfileOnStatusDb(userId) {
  try {
    const supabaseClient = await getSupabaseClient();

    // Query the personalprofiles table to check if user has a completed profile
    const { data, error } = await supabaseClient
      .from(user)
      .select("isPersonalProfileOn")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error checking isPersonalProfileOn status:", error);
      return false;
    }

    return data?.isPersonalProfileOn;
  } catch (error) {
    console.error("Error in getUserPersonalProfileOnStatusDb:", error);
    return false;
  }
}
