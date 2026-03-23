import { signAccessToken, verifyRefreshToken } from "../../auth/token.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function mtrDevRefreshToken(req, res) {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "Refresh token is required.")
            );
        }

        const payload = await verifyRefreshToken(refreshToken);

        console.log("Payload from refresh token:", payload);
        if (!payload) {
            return res.status(401).json({
                ...new apiError(401, "Unauthorized", "Refresh token is invalid"),
                redirectToLogin: true,
            });
        }

        const newAccessToken = signAccessToken({
            id: payload.id,
            email: payload.email,
            type: "mtrApiUser"
        });

        return res.status(200).json({
            ...new apiResponse(
                200,
                {
                    accessToken: newAccessToken,
                    refreshToken: refreshToken, // Keep the same refresh token
                    user: {
                        id: payload.id,
                        email: payload.email,
                        type: "mtrApiUser"
                    },
                },
                "Your Session Is Refreshed"
            ),
            redirectToLogin: false,
        });

    } catch (error) {

        console.error("Error in mtrDevRefreshToken:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while refreshing MTR API user access token.")
        );

    }
}
