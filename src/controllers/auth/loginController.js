import { signAccessToken, signRefreshToken } from "../../auth/token.js";
import { verifyUsernameAndPassword } from "../../db/services/auth/verifyUsernamePassword.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function loginController(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res
                .status(400)
                .json(
                    new apiError(400, "Bad Request", "Email and password are required")
                );
        }

        // check the database
        const verifiedUser = await verifyUsernameAndPassword({
            email: email,
            password: password,
        });

        if (!verifiedUser) {
            return res
                .status(401)
                .json(new apiError(401, "Unauthorized", "Invalid email or password"));
        }

        // If verification is successful, create tokens
        const payload = {
            id: verifiedUser.id,
            email: verifiedUser.email,
            isPersonalKnowlegeOn: verifiedUser.isPersonalKnowledgeOn,
            isPersonalProfileCompleted: verifiedUser.isPersonalProfileCompleted,
            isPersonalProfileOn: verifiedUser.isPersonalProfileOn,
        };

        const accessToken = signAccessToken(payload);
        const refreshToken = signRefreshToken(payload);

        console.log("Access Token:", accessToken);
        console.log("Refresh Token:", refreshToken);

        // Respond with tokens and user data
        // store  refresh token in cookies
        const isProduction = process.env.NODE_ENV === "production";

        // res.cookie("refreshToken", refreshToken, {
        //     httpOnly: true,
        //     secure: true, // ✅ must be false on localhost (HTTP)
        //     sameSite: "None", // ✅ safer default for local
        //     path: "/",
        //     maxAge: 15 * 24 * 60 * 60 * 1000,
        // });
        // console.log("✅ Sent refresh token cookie");
        // res.cookie("accessToken", accessToken, {
        //     httpOnly: true,
        //     secure: true,
        //     sameSite: "None",
        //     path: "/",
        //     maxAge: 1000 * 60 * 15,
        // });
        console.log("✅ Sent access token cookie");

        res.status(200).json(
            new apiResponse(
                200,
                {
                    accessToken: accessToken,
                    refreshToken: refreshToken,
                    user: {
                        id: verifiedUser.id,
                        email: verifiedUser.email,
                        isPersonalKnowlegeOn: verifiedUser.isPersonalKnowledgeOn,
                        isPersonalProfileCompleted: verifiedUser.isPersonalProfileCompleted,
                        isPersonalProfileOn: verifiedUser.isPersonalProfileOn,
                    },
                },
                "Login successful, tokens generated successfully"
            )
        );
    } catch (error) {
        console.error("Error in loginController:", error);
        res
            .status(500)
            .json(new apiError(500, "Internal Server Error", error.message));
    }
}
