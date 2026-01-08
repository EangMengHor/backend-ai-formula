import { Router } from "express";
import { mtrDevRegister } from "../controller/mtrDevDash/mtrDevRegister.js";
import { mtrDevLogin } from "../controller/mtrDevDash/mtrDevLogin.js";
import { mtrDevVerifyOtp } from "../controller/mtrDevDash/mtrDevVerifyOtp.js";
import { mtrDevRefreshToken } from "../controller/mtrDevDash/mtrDevRefreshToken.js";
import { mtrDevApiKeyMiddleware } from "../../../middleware/mtrDevApiKeyMiddleware.js";
import { mtrDevGenerateApiKey } from "../controller/mtrDevDash/mtrDevGenerateApiKey.js";
import { mtrDevRevokeApiKey } from "../controller/mtrDevDash/mtrDevRevokeApiKey.js";
import { mtrDevGetUserApiKeys } from "../controller/mtrDevDash/mtrDevGetUserApiKeys.js";
import { mtrDevGetSubscriptionBySessionId } from "../controller/mtrDevDash/mtrDevGetSubscriptionBySessionId.js";
import { mtrDeveloperCheckout } from "../controller/mtrDevDash/mtrDeveloperCheckout.js";
import { mtrDevGetUserCreditBalance } from "../controller/mtrDevDash/mtrDevGetUserCreditBalance.js";
import { mtrDevGetPaymentLogs } from "../controller/mtrDevDash/mtrDevGetPaymentLogs.js";
import { mtrDevGetApiUsageLogs } from "../controller/mtrDevDash/mtrDevGetApiUsageLogs.js";
import { mtrDevGetPaymentById } from "../controller/mtrDevDash/mtrDevGetPaymentById.js";
// import { mtrDevPurchaseCredits } from "../controller/mtrDevDash/mtrDevPurchaseCredits.js";
// import { mtrDevGetDashboardData } from "../controller/mtrDevDash/mtrDevGetDashboardData.js";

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