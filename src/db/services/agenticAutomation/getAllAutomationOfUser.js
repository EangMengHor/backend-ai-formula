import { getSupabaseClient } from "../../connectdb.db.js";
import { getUserAutomation } from "./getUserAutomation.js";

export function groupAutomationsByCreatedAt(data) {
    const groups = {};
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    data.forEach(entry => {
        const createdAt = new Date(entry.created_at);
        const createdDate = new Date(createdAt.getFullYear(), createdAt.getMonth(), createdAt.getDate());
        const diffInDays = Math.floor((today - createdDate) / (1000 * 60 * 60 * 24));

        let category;
        if (diffInDays === 0) {
            category = "Today";
        } else if (diffInDays === 1) {
            category = "Yesterday";
        } else if (diffInDays < 30) {
            category = `${diffInDays} days ago`;
        } else if (diffInDays < 365) {
            const months = Math.floor(diffInDays / 30);
            category = `${months} month${months > 1 ? 's' : ''} ago`;
        } else {
            const years = Math.floor(diffInDays / 365);
            category = `${years} year${years > 1 ? 's' : ''} ago`;
        }

        if (!groups[category]) {
            groups[category] = [];
        }
        groups[category].push(entry);
    });

    // Sort entries within each group by most recent first
    Object.values(groups).forEach(group => {
        group.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    });

    // Convert to array format and sort groups by most recent entry
    const result = Object.entries(groups)
        .map(([createdAt, data]) => ({ createdAt, data }))
        .sort((a, b) => new Date(b.data[0].created_at) - new Date(a.data[0].created_at));

    return result;
}

export async function getAllAutomationOfUser(userId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const automationIds = await getUserAutomation(userId);

        if (!automationIds?.length) {
            return [];
        }

        const allIds = automationIds.map(automation => automation.id);

        const { data, error } = await supabaseClient
            .from("automationJobs")
            .select(`
                id,
                created_at,
                "automationId",
                "timeToReadInMin",
                   title,
                "isSaved",
                status,
                "errorMessage",
                images,
                hook,
                citations
            `)
            .in("automationId", allIds);

        if (error) {
            throw new Error(error.message || JSON.stringify(error));
        }

        return groupAutomationsByCreatedAt(data || []);

    } catch (error) {
        console.error("Error in getAllAutomationOfUser:", error);
        throw new Error(`Failed to get all automations of user: ${error.message}`);
    }
}
