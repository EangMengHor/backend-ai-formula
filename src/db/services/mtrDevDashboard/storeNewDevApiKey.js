import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_key } from "../../tables.js";
import { hashPassword } from "../auth/becrypt.js";

/**
 * Stores a new API key for MTR Developer user
 * Associates key with developer user ID and stores name and preview
 * @param {string} key - The API key to store
 * @param {number} userId - The developer user ID
 * @param {string} name - The name/label for the API key (optional, defaults to 'API_KEY')
 * @returns {Promise<string>} The generated API key with ID suffix
 */
export async function storeNewDevApiKey(key, userId, name = "API_KEY") {
    try {
        const supabaseClient = await getSupabaseClient();

        // Insert initial record to get auto-increment ID
        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .insert([
                {
                    api_key: "temp",
                    called: 0,
                    userId: userId,  // Associate with developer user
                    name: name || "API_KEY"  // Store the provided name
                }
            ])
            .select("*")
            .single();

        if (error) {
            console.error("Error storing new API key (insert):", error);
            throw error;
        }

        const keyId = data.id;

        // Append ID to key for uniqueness
        const newKey = key + "_" + keyId;

        // Generate API preview: MTR_<first 3 chars>...<last 3 chars>
        const keyWithoutPrefix = newKey.replace(/^mtrdev_/, "");
        const apiPreview = keyWithoutPrefix.length > 6
            ? `MTR_${keyWithoutPrefix.substring(0, 3)}...${keyWithoutPrefix.substring(keyWithoutPrefix.length - 3)}`
            : `MTR_${keyWithoutPrefix}`;

        // Update with hashed final key and apiPreview
        const { error: updateError } = await supabaseClient
            .from(MTR_api_key)
            .update({
                api_key: await hashPassword(newKey),
                apiPreview: apiPreview
            })
            .eq("id", keyId);

        if (updateError) {
            console.error("Error storing new API key (update):", updateError);
            throw updateError;
        }

        return newKey;

    } catch (error) {
        console.error("Exception in storeNewDevApiKey:", error);
        throw error;
    }
}
