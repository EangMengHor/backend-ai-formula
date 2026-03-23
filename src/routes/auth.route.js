import e, { Router } from "express";
import { loginController } from "../controllers/auth/loginController.js";
import { jwtMiddleware } from "../middleware/jwt.middleware.js";
import { registerUser } from "../db/services/auth/registerUser.js";
import { registerController } from "../controllers/auth/registerController.js";
import { refreshAccessTokenController } from "../controllers/auth/refreshAccessTokenController.js";
import { logoutController } from "../controllers/auth/logoutController.js";

const auth = Router();

auth.route("/login").post(loginController);
// use n8n private registrar to register
auth.route("/create").post(registerController);

auth.route("/logout").get(logoutController);
auth.route("/refresh").post(refreshAccessTokenController);

export { auth };
