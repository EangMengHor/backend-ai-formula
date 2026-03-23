import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona, MTR_persona_chats } from "../../tables.js";

export async function getUserFormContext({
    userId,
    sessionId
}) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_persona_chats)
            .select("id,formData, personaId")
            .eq("userId", userId)
            .eq("sessionId", sessionId)
            .single();

        if (error) {
            console.error("Supabase error in getUserFormContext:", error);
            throw error;
        }

        if (!data) {
            return null;
        }

        const personaId = data?.personaId;

        if (!personaId) {
            console.error("No personaId found for userId:", userId, "sessionId:", sessionId);
            return null;
        }

        const { data: formData, error: formError } = await supabase
            .from(MTR_persona)
            .select("form,prompt,personaName,personaDescription")
            .eq("id", personaId)
            .single();

        if (formError) {
            console.error("Supabase error in getUserFormContext (form):", formError);
            throw formError;
        }

        return {
            prompt: formData?.prompt || "",
            personaName: formData?.personaName || "",
            personaDescription: formData?.personaDescription || "",
            form: formData?.form || [],
            userFormData: data?.formData || {},
            id: data?.id
        }
    } catch (error) {
        console.error("Error in getUserFormContext:", error);
        throw error;
    }
}

