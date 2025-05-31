import { hashPassword } from "../../../../db/services/auth/becrypt.js";
import { registerUser } from "../../../../db/services/auth/registerUser.js";
import { apiError } from "../../response/apiError.response.js"

export async function registerController(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Email and password are required")
            );
        }
        console.log("Registering user with email:", email);
        const addToDatabase = await registerUser({
            email: email,
            password: await hashPassword(password)
        });

        if (!addToDatabase) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to register user")
            );
        }

        return res.status(200).json({
            message: "User registered successfully",
            user: {
                id: addToDatabase.id,
                email: addToDatabase.email
            }
        });
    } catch (error) {

        console.error(error.message)
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        )

    }
}