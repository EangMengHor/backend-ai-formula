import { signAccessToken, verifyRefreshToken } from "../../auth/token.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function refreshAccessTokenController(req, res) {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({
                ...new apiError(401, "Unauthorized", "Refresh token is required"),
                redirectToLogin: true,
            });
        }

        // Verify the refresh token
        const payload = await verifyRefreshToken(refreshToken);
        console.log("Payload from refresh token:", payload);
        if (!payload) {
            return res.status(401).json({
                ...new apiError(401, "Unauthorized", "Refresh token is required"),
                redirectToLogin: true,
            });
        }
        // If verification is successful, create a new access token
        const newAccessToken = signAccessToken({
            id: payload.id,
            email: payload.email,
            isPersonalKnowlegeOn: payload.isPersonalKnowlegeOn,
            isPersonalProfileCompleted: payload.isPersonalProfileCompleted,
            isPersonalProfileOn: payload.isPersonalProfileOn,
        });
        // res.cookie("accessToken", newAccessToken, {
        //     httpOnly: true,
        //     secure: true,
        //     sameSite: "None",
        //     path: "/",
        //     maxAge: 1000 * 60 * 15,
        // });
        console.log("New Access Token:", newAccessToken);

        // Respond with the new access token
        return res.status(200).json({
            ...new apiResponse(
                200,
                {
                    accessToken: newAccessToken,
                    refreshToken: refreshToken, // Keep the same refresh token
                    user: {
                        id: payload.id,
                        email: payload.email,
                        isPersonalKnowlegeOn: payload.isPersonalKnowlegeOn,
                        isPersonalProfileCompleted: payload.isPersonalProfileCompleted,
                        isPersonalProfileOn: payload.isPersonalProfileOn,
                    },
                },
                "Your Session Is Refreshed"
            ),
            redirectToLogin: false,
        });
    } catch (error) {
        console.error("Error refreshing access token:", error);
        return res.status(500).json({
            ...new apiError(
                401,
                "Unauthorized",
                `Refresh token is required - ${error.message.slice(0, 20)}`
            ),
            redirectToLogin: true,
        });
    }
}
