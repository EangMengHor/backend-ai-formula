import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptJobTable } from "../../tables.js";

export async function createNewMPPTJob({
    prompt,
    userId,
    sessionId,
    scenarioId = null
}) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptJobTable)
            .insert([
                {
                    prompt,
                    userId: userId,
                    sessionId: sessionId,
                    status: "pending",
                    scenarioId: scenarioId
                }
            ])
            .select("*");

        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to create new job");
        }

        console.log("New job created with ID:", data);
        return data[0].id;
    } catch (error) {

        console.log("Error creating new job:", error);
        throw new Error("Failed to create new job");

    }
}