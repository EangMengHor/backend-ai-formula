import { apiError } from "../../services/rest/response/apiError.response";
import { validateRegistrationId } from "./validateRegistrationId";

export async function registerNewAccount(req, res) {
    try {
        const { email, password, confirmPassword, registrationId } = req.body;

        if (!email || typeof email !== 'string' || !password || typeof password !== 'string' || !confirmPassword || typeof confirmPassword !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Email, password and confirmPassword are required and must be strings.")
            );
        }

        if (password !== confirmPassword) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Password and confirm password do not match.")
            );
        }

        const validationData = await validateRegistrationId(registrationId, {
            maxValidation: 1000 * 60 * 60 * 24 * 7 // 7 days
        });

        if (validationData.isAlreadyUsed) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "This registration link has already been used.")
            );
        }

        if (validationData.isExpired) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "This registration link has expired.")
            );
        }

        




    } catch (error) {

        console.error("Error in registerNewAccount:", error);

        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while registering a new account.")
        )



    }
}