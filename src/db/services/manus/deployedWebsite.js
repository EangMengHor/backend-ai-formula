import { getSupabaseClient } from "../../connections/connectdb.db.js";

/**
 * Save deployed website record to database
 * @param {string} sessionId - The session ID
 * @param {string} websiteLink - The preview website link (from Manus)
 * @param {string} vercelLink - The deployed Vercel URL (alias[0])
 * @param {number} chatIndex - The index of the chat message containing the website
 * @returns {Promise<object>} The created record
 */
export async function saveDeployedWebsite(sessionId, websiteLink, vercelLink, chatIndex) {
    if (!sessionId) {
        throw new Error("sessionId is required.");
    }
    if (!vercelLink) {
        throw new Error("vercelLink is required.");
    }
    if (chatIndex === undefined || chatIndex === null) {
        throw new Error("chatIndex is required.");
    }

    try {
        const supabaseClient = await getSupabaseClient();
        if (!supabaseClient) {
            console.error(
                "Supabase client initialization failed. Please check your connection settings."
            );
            throw new Error("Supabase client is not initialized.");
        }

        const { data, error } = await supabaseClient
            .from("manus_deployed_website")
            .insert({
                sessionId: sessionId,
                website_link: websiteLink,
                vercel_link: vercelLink,
                chatIndex: chatIndex
            })
            .select()
            .single();

        if (error) {
            console.error("Error saving deployed website:", error);
            throw new Error("Failed to save deployed website to the database.");
        }

        return data;
    } catch (error) {
        console.error("Error saving deployed website:", error);
        throw error;
    }
}

/**
 * Get all deployed websites for a session
 * @param {string} sessionId - The session ID
 * @returns {Promise<array>} Array of deployed website records
 */
export async function getDeployedWebsitesBySessionId(sessionId) {
    if (!sessionId) {
        throw new Error("sessionId is required.");
    }

    try {
        const supabaseClient = await getSupabaseClient();
        if (!supabaseClient) {
            console.error(
                "Supabase client initialization failed. Please check your connection settings."
            );
            throw new Error("Supabase client is not initialized.");
        }

        const { data, error } = await supabaseClient
            .from("manus_deployed_website")
            .select("*")
            .eq("sessionId", sessionId)
            .order("chatIndex", { ascending: true });

        if (error) {
            console.error("Error fetching deployed websites:", error);
            if (error.code === 'PGRST116') {
                return []; // No matching records found
            }
            throw new Error("Failed to fetch deployed websites from the database.");
        }

        return data || [];
    } catch (error) {
        console.error("Error fetching deployed websites by session ID:", error);
        throw error;
    }
}

/**
 * Check if a website is already deployed for a specific session and chatIndex
 * @param {string} sessionId - The session ID
 * @param {number} chatIndex - The chat index
 * @returns {Promise<object|null>} The deployed website record if exists, null otherwise
 */
export async function getDeployedWebsiteByIndex(sessionId, chatIndex) {
    if (!sessionId) {
        throw new Error("sessionId is required.");
    }
    if (chatIndex === undefined || chatIndex === null) {
        throw new Error("chatIndex is required.");
    }

    try {
        const supabaseClient = await getSupabaseClient();
        if (!supabaseClient) {
            console.error(
                "Supabase client initialization failed. Please check your connection settings."
            );
            throw new Error("Supabase client is not initialized.");
        }

        const { data, error } = await supabaseClient
            .from("manus_deployed_website")
            .select("*")
            .eq("sessionId", sessionId)
            .eq("chatIndex", chatIndex)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return null; // No matching record found
            }
            console.error("Error fetching deployed website by index:", error);
            throw new Error("Failed to fetch deployed website from the database.");
        }

        return data;
    } catch (error) {
        if (error.message === "Failed to fetch deployed website from the database.") {
            throw error;
        }
        // For "no rows" error, return null
        return null;
    }
}
