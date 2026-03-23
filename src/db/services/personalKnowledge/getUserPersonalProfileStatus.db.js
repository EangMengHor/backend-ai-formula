import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getUserPersonalProfileStatusDb(userId) {
  try {
    const supabaseClient = await getSupabaseClient();

    // Query the personalprofiles table to check if user has a completed profile
    const { count, error } = await supabaseClient
      .from("personalprofile")
      .select("*", { count: "exact", head: true })
      .eq("userid", userId);

    if (error) {
      console.error("Error checking personal profile status:", error);
      return false;
    }

    return count > 0;
  } catch (error) {
    console.error("Error in getUserPersonalProfileStatusDb:", error);
    return false;
  }
}
