import { verifyAccessToken } from "../auth/token.js";
import { getRedisData, setRedisData } from "../db/redis.js";
import { dbIsAdminAvailable } from "../db/services/auth/dbIsAdminAvailable.js";
import { apiError } from "../services/rest/response/apiError.response.js";
export async function jwtMiddleware(req, res, next) {
    let token = req.header('Authorization') // Extract token from Authorization header
    console.log("cookes", req.cookies);
    console.log(token, "token in jwt middleware");
    if (!token) {
        return res
            .status(401)
            .json(new apiError(401, "Unauthorized", "Access token is required"));
    }

    if (!token.startsWith("Bearer ")) {
        return res
            .status(401)
            .json(new apiError(401, "Unauthorized", "Invalid token format"));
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
        const payload = await verifyAccessToken(token); // Assuming verifyToken is a function that verifies the JWT
        if (!payload) {
            return res
                .status(401)
                .json(
                    new apiError(401, "Unauthorized", "Invalid or expired access token")
                );
        }

        const userExploitationLog = await getRedisData(
            `exploitation:${payload.id}`
        );
        if (userExploitationLog && userExploitationLog.isUserExploited) {
            return res
                .status(403)
                .json(
                    new apiError(
                        403,
                        "Forbidden",
                        "Access denied - User is blocked due to exploitation"
                    )
                );
        }

        req.user = payload; // Attach user info to request object
        console.log("JWT payload:", payload);
        if (req.isAdminRoute) {
            // check in database if the user is admin
            const id = req.user.id;
            if (!id || id === "") {
                return res
                    .status(403)
                    .json(
                        new apiError(
                            403,
                            "Forbidden",
                            "Access to admin route is denied - Signed Token does not have user ID or is not an admin"
                        )
                    );
            }
            console.log("User is admin:", req.user);
            const dbIsAdmin = await dbIsAdminAvailable(id);
            console.log("dbIsAdmin", dbIsAdmin);
            if (!dbIsAdmin) {
                return res
                    .status(403)
                    .json(
                        new apiError(
                            403,
                            "Forbidden",
                            "Access to admin route is denied - User is not an admin"
                        )
                    );
            }
        }

        // check if user is admin
        const cache = await getRedisData(`user:${req.user.id}`);
        if (!cache) {
            console.log("cache miss !!!!!!!!!!!!!!!");
            const dbIsAdmin = await dbIsAdminAvailable(req.user.id);
            req.user.isAdmin = dbIsAdmin; // Attach isAdmin to user object
            await setRedisData({
                key: `user:${req.user.id}`,
                value: JSON.stringify({ isAdmin: dbIsAdmin }),
                expiryInSeconds: 60 * 60 * 24,
            }); // Cache for 24 hours
        } else {
            console.log("cache hit !!!!!!!!!!!!!!!");
            req.user.isAdmin = JSON.parse(cache).isAdmin; // Attach isAdmin to user object from cache
        }
        console.log("is user admin ?? ", req.user.isAdmin);
        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        console.error("JWT verification error:", error);
        return res
            .status(401)
            .json(
                new apiError(
                    401,
                    "Unauthorized",
                    "Invalid or expired access token Or Adming route  " + error.message
                )
            );
    }
}
