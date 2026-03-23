import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptBranchesTable } from "../../tables.js";

export async function updateBranchStatus({
    dbId,
    status,
    result
}) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(mpptBranchesTable)
            .update({
                status,
                result
            })
            .eq("id", dbId)
        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to update branch status");
        }
        return data;
    } catch (error) {
        console.log("Error updating branch status:", error);
        throw new Error("Failed to update branch status");
    }
}