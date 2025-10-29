import { getUserById } from "../../db/services/MTR/getUserById.js";

export async function checkUserCredits(userId, requiredCredits) {
    try {
        const user = await getUserById(userId);
        if (!user) {
            throw new Error("User not found");
        }
        const totalCredits = user.credits + user.additionalCredits;
        console.log("User total credits:", totalCredits, "Required credits:", requiredCredits);
        if (totalCredits < requiredCredits) {
            return {
                valid: false,
                totalCredits
            }; // Not enough credits
        }
        return {
            valid: true,
            totalCredits
        }; // Enough credits
    } catch (error) {
        console.error("Error in checkUserCredits service:", error);
        throw error;
    }
}