import { apiError } from "../../response/apiError.response.js";

export async function logoutController(_, res) {
    try {
        // Clear the refresh token cookie
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict"
        });
    
        // Respond with a success message
        return res.status(200).json({
            status: 200,
            message: "Successfully logged out"
        });
    } catch (error) {

        console.error("Error during logout:", error);
        return res.status(500).json(
            new apiError(500, {
                status: 500,
                message: "Internal Server Error",
                error: error.message
            }, error.message)
        );

    }
}