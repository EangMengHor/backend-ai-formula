import { osint } from "../../tables.js";

export async function appendNewLog({
    id,
    data
}) {
    try {
        const { data: getOsingObj, error } = await getSupabaseClient()
            .from(osint)
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            console.error("Error fetching OSINT object:", error.message);
            throw new Error(`Error fetching OSINT object: ${error.message}`);
        }

        if (!getOsingObj) {
            console.error("OSINT object not found for ID:", id);
            throw new Error(`OSINT object not found for ID: ${id}`);
        }

        // Append the new log data to the existing logs
        const updatedLogs = [...(getOsingObj?.message || []), data];
        const { error: updateError } = await getSupabaseClient()
            .from(osint)
            .update({ message: updatedLogs })
            .eq("id", id);
        if (updateError) {
            console.error("Error updating OSINT object:", updateError.message);
            throw new Error(`Error updating OSINT object: ${updateError.message}`);
        }

        console.log("New log appended successfully to OSINT object with ID:", id);
        return { success: true, message: "New log appended successfully" };
    } catch (error) {
        console.error("Error appending new log:", error.message);
        throw new Error(`Error appending new log: ${error.message}`);
    }
}