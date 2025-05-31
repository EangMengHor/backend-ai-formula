import { verifyAccessToken } from "../auth/token.js";
import { dbIsAdminAvailable } from "../db/services/auth/dbIsAdminAvailable.js";
import { apiError } from "../services/rest/response/apiError.response.js";
export async function jwtMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1]; // Extract token from Authorization header

    if (!token) {
        return res.status(401).json(new apiError(401, "Unauthorized", "Access token is required"));
    }

    try {
        const payload = await verifyAccessToken(token); // Assuming verifyToken is a function that verifies the JWT
        req.user = payload; // Attach user info to request object
        console.log("JWT payload:", payload);
        if (req.isAdminRoute) {
            // check in database if the user is admin
            const id = req.user.id;
            if (!id || id === "") {
                return res.status(403).json(new apiError(403, "Forbidden", "Access to admin route is denied - Signed Token does not have user ID or is not an admin"));
            }
            console.log("User is admin:", req.user);
            const dbIsAdmin = await dbIsAdminAvailable(id)
            console.log("dbIsAdmin", dbIsAdmin)
            if (!dbIsAdmin) {
                return res.status(403).json(new apiError(403, "Forbidden", "Access to admin route is denied - User is not an admin"));
            }
        }
        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        console.error("JWT verification error:", error);
        return res.status(401).json(new apiError(401, "Unauthorized", "Invalid or expired access token Or Adming route  " + error.message));
    }
}