import { deleteApiKey as deleteApiKeyFromDB } from "../../../../../db/services/MTR/apiKey/deleteApiKey.js";

/**
 * Deletes an API key by its ID
 * @param {number|string} keyId - The ID of the API key to delete
 * @returns {Promise<Object>} Result of the deletion operation
 */
export async function deleteApiKey(keyId) {
    try {
        // Validate keyId
        if (!keyId) {
            throw new Error("API key ID is required");
        }

        // Call the database service to delete the key
        const result = await deleteApiKeyFromDB(keyId);

        return {
            success: true,
            message: "API key deleted successfully",
            data: result
        };

    } catch (error) {
        console.error("Error deleting API key:", error);
        throw error;
    }
}

// Uncomment to test
(async () => {
    const keyIdToDelete = 1; // Replace with actual key ID
    const res = await deleteApiKey(keyIdToDelete);
    console.log("Delete Result:", res);
})();
