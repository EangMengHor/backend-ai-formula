import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { v4 as uuidv4 } from 'uuid';
import { chatSession } from "../../tables.js";

export async function AddOsintNameSpaceToSession(sessionId) {
    try {
        console.log("[AddOsintNameSpaceToSession] Called with sessionId:", sessionId);

        const supabaseClient = await getSupabaseClient();
        console.log("[AddOsintNameSpaceToSession] Supabase client initialized");

        const { data: sessionData, error: fetchError } = await supabaseClient
            .from(chatSession)
            .select("*")
            .eq("sessionid", sessionId)
            .single();

        console.log("[AddOsintNameSpaceToSession] Fetched sessionData:", sessionData);

        const uuid = uuidv4();
        console.log("[AddOsintNameSpaceToSession] Generated UUID:", uuid);

        if (fetchError) {
            console.error("Error fetching session data:", fetchError.message);
            throw new Error(`Error fetching session data: ${fetchError.message}`);
        }
        if (!sessionData) {
            console.error("Session data not found for ID:", sessionId);
            throw new Error(`Session data not found for ID: ${sessionId}`);
        }

        // update the session data with a new OSINT namespace
        const newOsintNamespace = `osint-${uuid}`;
        console.log("[AddOsintNameSpaceToSession] New OSINT namespace:", newOsintNamespace);

        const { error: updateError } = await supabaseClient
            .from(chatSession)
            .update({
                options: {
                    ...sessionData.options,
                    osintNamespaces: newOsintNamespace
                }
            })
            .eq("sessionid", sessionId);

        if (updateError) {
            console.error("Error updating session data:", updateError.message);
            throw new Error(`Error updating session data: ${updateError.message}`);
        }

        console.log("OSINT namespace added to session successfully:", newOsintNamespace);

        return {
            success: true,
            message: "OSINT namespace added to session successfully",
            osintNamespace: newOsintNamespace
        };

    } catch (error) {
        console.error("Error adding OSINT namespace to session:", error.message);
        throw new Error(`Error adding OSINT namespace to session: ${error.message}`);
    }
}