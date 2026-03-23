import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptBranchesTable } from "../../tables.js";

export async function createNewBranches(jobs) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptBranchesTable)
            .insert(jobs)
            .select("*");
        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to create new branch");
        }

        console.log("New branch created with ID:", data);
        return data;
    } catch (error) {
        console.log("Error creating new branch:", error);
        throw new Error("Failed to create new branch");
    }
}