import { hashPassword } from "../../../../../db/services/auth/becrypt.js";
import { storeNewKey } from "../../../../../db/services/MTR/apiKey/storeNewKey.js";
import crypto from "crypto";

/**
 * Generates a strong, cryptographically secure API key with prefix mtr_
 * @returns {Promise<Object>} { success: true, key: string, data: ... }
 */
export async function generateApiKey() {
    try {
        // 32 bytes = 256 bits of entropy → extremely strong
        const randomBytes = crypto.randomBytes(32);

        // Convert to base64url (URL-safe, no padding)
        const randomPart = randomBytes
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');

        // Final key: mtr_<random>
        const key = `mtr_${randomPart}`;

        const store = await storeNewKey(key);

        return { success: true, store };
    } catch (error) {
        console.error("Error generating API key:", error);
        throw error;
    }
}

// Test
(async () => {
    const res = await generateApiKey();
    console.log("Generated API Key:", res);
})();