import e, { Router } from "express";
import { loginController } from "../controller/auth/loginController.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { registerUser } from "../../../db/services/auth/registerUser.js";
import { registerController } from "../controller/auth/registerController.js";
import { refreshAccessTokenController } from "../controller/auth/refreshAccessTokenController.js";
import { logoutController } from "../controller/auth/logoutController.js";

const auth = Router()

auth.route("/login").post(loginController)
// use n8n private registrar to register
auth.route("/register").post(
    jwtMiddleware,
    registerController
)

auth.route("/logout").get(logoutController)
auth.route("/refresh").get(refreshAccessTokenController)

export { auth };