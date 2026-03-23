import { Router } from "express";
import { mtrDevRegister } from "../controllers/mtrDevDash/mtrDevRegister.js";
import { mtrDevLogin } from "../controllers/mtrDevDash/mtrDevLogin.js";
import { mtrDevVerifyOtp } from "../controllers/mtrDevDash/mtrDevVerifyOtp.js";
import { mtrDevRefreshToken } from "../controllers/mtrDevDash/mtrDevRefreshToken.js";
import { mtrDevApiKeyMiddleware } from "../middleware/mtr/mtrDevApiKeyMiddleware.js";
import { mtrDevGenerateApiKey } from "../controllers/mtrDevDash/mtrDevGenerateApiKey.js";
import { mtrDevRevokeApiKey } from "../controllers/mtrDevDash/mtrDevRevokeApiKey.js";
import { mtrDevGetUserApiKeys } from "../controllers/mtrDevDash/mtrDevGetUserApiKeys.js";
import { mtrDevGetSubscriptionBySessionId } from "../controllers/mtrDevDash/mtrDevGetSubscriptionBySessionId.js";
import { mtrDeveloperCheckout } from "../controllers/mtrDevDash/mtrDeveloperCheckout.js";
import { mtrDevGetUserCreditBalance } from "../controllers/mtrDevDash/mtrDevGetUserCreditBalance.js";
import { mtrDevGetPaymentLogs } from "../controllers/mtrDevDash/mtrDevGetPaymentLogs.js";
import { mtrDevGetApiUsageLogs } from "../controllers/mtrDevDash/mtrDevGetApiUsageLogs.js";
import { mtrDevGetPaymentById } from "../controllers/mtrDevDash/mtrDevGetPaymentById.js";
// import { mtrDevPurchaseCredits } from "../controllers/mtrDevDash/mtrDevPurchaseCredits.js";
// import { mtrDevGetDashboardData } from "../controllers/mtrDevDash/mtrDevGetDashboardData.js";

const mtrDevDashboard = new Router()

// auth routes
mtrDevDashboard.route("/register").post(mtrDevRegister)
mtrDevDashboard.route("/login").post(mtrDevLogin)
mtrDevDashboard.route("/verify-otp").post(mtrDevVerifyOtp)
mtrDevDashboard.route("/refresh-token").post(mtrDevRefreshToken)

// api key routes
mtrDevDashboard.route("/generate-api-key").post(mtrDevApiKeyMiddleware, mtrDevGenerateApiKey)
mtrDevDashboard.route("/revoke-api-key").post(mtrDevApiKeyMiddleware, mtrDevRevokeApiKey)
mtrDevDashboard.route("/user-api-keys").get(mtrDevApiKeyMiddleware, mtrDevGetUserApiKeys)

// stripe & credits routes
mtrDevDashboard.route("/get-subscription-by-sessionId").post(mtrDevGetSubscriptionBySessionId)
mtrDevDashboard.route("/mtr-developer-checkout").post(mtrDevApiKeyMiddleware, mtrDeveloperCheckout)
mtrDevDashboard.route("/user-credit-balance").get(mtrDevApiKeyMiddleware, mtrDevGetUserCreditBalance)

// get Payment logs
mtrDevDashboard.route("/developer-payment-logs").get(mtrDevApiKeyMiddleware, mtrDevGetPaymentLogs)
// get Payment details by ID
mtrDevDashboard.route("/developer-payment/:paymentId").get(mtrDevApiKeyMiddleware, mtrDevGetPaymentById)
// get API usage logs
mtrDevDashboard.route("/developer-api-usage-logs").get(mtrDevApiKeyMiddleware, mtrDevGetApiUsageLogs)

export default mtrDevDashboard