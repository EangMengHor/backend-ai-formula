import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { conditionalTrigger, triggers, unconditionalTrigger } from "../../tables.js";

export async function getConditionalTriggerData(triggerIds) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(conditionalTrigger)
            .select("*")
            .in("triggerId", triggerIds);

        if (error) {
            throw new Error("Failed to fetch conditional trigger data");
        }

        return data;
    } catch (error) {
        console.error("Error fetching conditional trigger data:", error);
        throw new Error("Failed to fetch conditional trigger data");
    }
}

async function getUnconditionalTriggerData(triggerIds) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(unconditionalTrigger)
            .select("*")
            .in("triggerId", triggerIds);

        if (error) {
            throw new Error("Failed to fetch unconditional trigger data");
        }

        return data;
    } catch (error) {
        console.error("Error fetching unconditional trigger data:", error);
        throw new Error("Failed to fetch unconditional trigger data");
    }
}

export async function getUserTrigger(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(triggers)
            .select("*")
            .eq("userId", userId);

        if (error) {
            console.error("Error fetching user trigger data:", error);
            throw new Error("Failed to fetch user trigger data");
        }

        const ConditionalTriggerIds = []
        const UnconditionalTriggerIds = []

        for (const trigger of data) {
            if (trigger.type === "conditional") {
                ConditionalTriggerIds.push(trigger.id);
            } else {
                UnconditionalTriggerIds.push(trigger.id);
            }
        }

        const [conditionalTriggers, unconditionalTriggers] = await Promise.all([
            getConditionalTriggerData(ConditionalTriggerIds),
            getUnconditionalTriggerData(UnconditionalTriggerIds)
        ]);

        // join
        const userTriggers = data.map(trigger => {
            if (trigger.type === "conditional") {
                return {
                    ...trigger,
                    ...conditionalTriggers.find(ct => ct.id === trigger.id)
                };
            } else {
                return {
                    ...trigger,
                    ...unconditionalTriggers.find(ut => ut.id === trigger.id)
                };
            }
        });

        return userTriggers;

    } catch (error) {
        console.error("Error fetching user trigger data:", error);
        throw new Error("Failed to fetch user trigger data");
    }
}