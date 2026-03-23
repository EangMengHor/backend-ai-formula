import { verifyAccessToken } from "../../auth/token.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

/**
 * Middleware to verify MTR API User Access Token
 * Validates JWT token for MTR Developer Dashboard API users
 * Token is expected in Authorization header as "Bearer <token>"
 */
export async function mtrDevApiKeyMiddleware(req, res, next) {
    try {
        let token = req.header('Authorization') // Extract token from Authorization header
        console.log(req.path, "Authorization Header:", token);
        if (!token) {
            return res
                .status(401)
                .json(new apiError(401, "Unauthorized", "Access token is required"));
        }

        if (!token.startsWith("Bearer ")) {
            return res
                .status(401)
                .json(new apiError(401, "Unauthorized", "Invalid token format. Use 'Bearer <token>'"));
        }

        // Remove "Bearer " prefix to get the actual token
        const tokenParts = token.split(" ");
        if (tokenParts.length !== 2) {
            return res
                .status(401)
                .json(new apiError(401, "Unauthorized", "Invalid token format"));
        }

        token = tokenParts[1]; // Extract the actual token part

        try {
            const payload = await verifyAccessToken(token);

            if (!payload) {
                return res
                    .status(401)
                    .json(
                        new apiError(401, "Unauthorized", "Invalid or expired access token")
                    );
            }

            // Verify this is an MTR API user token
            if (payload.type !== "mtrApiUser") {
                return res
                    .status(403)
                    .json(
                        new apiError(403, "Forbidden", "This token is not authorized for API access")
                    );
            }

            // Attach the payload to the request for use in controllers
            req.mtrApiUser = payload;
            req.userId = payload.id;
            req.userEmail = payload.email;

            console.log("MTR API User authenticated:", payload.email);
            next();

        } catch (tokenError) {
            console.error("Token verification error:", tokenError);
            if (tokenError.name === 'TokenExpiredError') {
                return res
                    .status(401)
                    .json({
                        ...new apiError(401, "Unauthorized", "Access token has expired"),
                        redirectToLogin: true,
                    });
            }
            if (tokenError.name === 'JsonWebTokenError') {
                return res
                    .status(401)
                    .json(new apiError(401, "Unauthorized", "Invalid token"));
            }
            return res
                .status(401)
                .json(new apiError(401, "Unauthorized", "Token verification failed"));
        }

    } catch (error) {
        console.error("Error in mtrDevApiKeyMiddleware:", error);
        return res
            .status(500)
            .json(new apiError(500, "Internal Server Error", "An error occurred during token verification"));
    }
}
