import { signAccessToken, signRefreshToken } from "../../auth/token.js";
import { checkApiUserPassword } from "../../db/services/mtrDevDashboard/checkApiUserPassword.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function mtrDevLogin(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Email is required and must be a string.")
            );
        }

        if (!password || typeof password !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Password is required and must be a string.")
            );
        }

        const db = await checkApiUserPassword({ email, password });
        delete db.password;

        const jwtPayload = {
            email: db.email,
            type: "mtrApiUser",
            id: db.id
        }
        const accessToken = signAccessToken(jwtPayload);
        const refreshToken = signRefreshToken(jwtPayload);

        if (!db || !db.id) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "Invalid email or password.")
            );
        }

        return res.status(200).json(
            new apiResponse(200, {
                email: db.email,
                id: db.id,
                credits: db.credits,
                accessToken,
                refreshToken
            }, "MTR Developer signed in successfully.")
        )

    } catch (error) {

        console.error("Error in mtrDevLogin:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "An error occurred while signing in.")
        )

    }
}
