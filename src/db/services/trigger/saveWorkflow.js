import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { conditionalTrigger, triggers } from "../../tables.js";


async function storeConditionalTrigger({
    workflow,
    triggerId
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(conditionalTrigger)
            .insert([{
                workflow,
                triggerId
            }])
            .select("*")
            .single();

        if (error) {
            console.error("Error storing conditional trigger:", error);
            throw new Error(error.message);
        }

        return data;
    } catch (error) {
        console.error("Error storing conditional trigger:", error);
        throw new Error(error.message);
    }
}

async function storeUnconditionalTrigger({
    frequency,
    times,
    weekDays,
    monthDays,
    timezone,
    triggerId,
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from("unconditionalTrigger")
            .insert([{
                triggerId,
                frequency,
                times,
                weekDays,
                monthDays,
                timezone,
            }])
            .select("*").single();

        if (error) {
            console.error("Error storing unconditional trigger:", error);
            throw new Error(error.message);
        }

        return data;
    } catch (error) {
        console.error("Error storing unconditional trigger:", error);
        throw new Error(error.message);
    }
}

export async function saveWorkflow({
    name,
    type,
    outputFormat,
    prompt,
    // conditional
    workflow = {},
    // unconditional
    frequency = "daily",
    times = [],
    weekDays = [],
    monthDays = [],
    timezone = "UTC",
    nextRun = "",
    userId,
    priority,
    email = "",
    isAgentInvokation = false,
    isDocGen = false
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(triggers)
            .insert([{
                name,
                type,
                outputformat: outputFormat,
                prompt,
                userId,
                priority,
                nextRun,
                isAgentInvokation,
                email,
                isDocGen
            }])
            .select("*")
            .single();

        if (error) throw error;

        if (type === "conditional") {
            const conditionalData = await storeConditionalTrigger({
                workflow,
                triggerId: data.id
            });
            return { ...data, ...conditionalData };
        }

        if (type === "unconditional") {
            const unconditionalData = await storeUnconditionalTrigger({
                frequency,
                times,
                weekDays,
                monthDays,
                timezone,
                triggerId: data.id,
            });
            return { ...data, ...unconditionalData };
        }
    } catch (error) {
        console.error("Error saving workflow:", error);
        throw new Error("Failed to save workflow");
    }
}
