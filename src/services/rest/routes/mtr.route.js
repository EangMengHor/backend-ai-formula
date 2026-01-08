import { Router } from "express";
import { getAmendmentJob } from "../controller/mtr/getAmendmentJob.js";
import { activateAmendment } from "../controller/mtr/activateAmendment.js";
import { getStateProjectionData } from "../controller/mtr/getStateProjectionData.js";
import { createNewAccount } from "../controller/mtr/createNewAccount.js";
import { verifyOTP } from "../controller/mtr/verifyOTP.js";
import { createCheckoutSession } from "../controller/mtr/createCheckoutSession.js";
import { cancelSubscription } from "../controller/mtr/cancelSubscription.js";
import { submitCancelSubscriptionFeedback } from "../controller/mtr/submitCancelSubscriptionFeedback.js";
import { mtrLogin } from "../controller/mtr/signIn.js";
import { getUserCredits } from "../controller/mtr/getUserCredits.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { getSubscriptionBySessionId } from "../controller/mtr/getSubscriptionBySessionId.js";
import { getUserSubscriptionData } from "../controller/mtr/getUserSubscriptionData.js";
import { getSubscriptionById } from "../controller/mtr/getSubscriptionById.js";
import { refreshMtrAccessToken } from "../controller/mtr/refreshMtrAccessToken.js";
import { supportTicket } from "../controller/mtr/support.js";
import { chatbot } from "../controller/mtr/chatbot.js";
import { storeProjectionData } from "../controller/mtr/storeProjectionData.js";
import { getProjectionById } from "../controller/mtr/getProjectionById.js";
import { mtrMiddleware } from "../../../middleware/mtrMiddleware.js";
import { getUserHistory } from "../controller/mtr/getUserHistory.js";
import { deleteLegalFileController } from "../controller/mtr/deleteLegalFileController.js";
import { mtrApiKeyMiddleware } from "../../../middleware/mtrApiKey.js";
import { apiResponse } from "../response/apiResponse.response.js";
import { MTR_Status_Codes } from "../../mtrStatusCode.js";
import { controllerCore as calculateTaxProjection } from "../controller/mtr/projectionCalculator/controllerCore.js";
import {
    registerAccountLimiter,
    signInLimiter,
    otpVerifyLimiter,
    refreshTokenLimiter,
    apiKeyValidationLimiter,
    amendmentJobLimiter,
    activateAmendmentLimiter,
    chatbotLimiter,
    stateProjectionLimiter,
    storeProjectionLimiter,
    getProjectionLimiter,
    checkoutLimiter,
    cancelSubscriptionLimiter,
    subscriptionDataLimiter,
    supportTicketLimiter,
    deleteFileLimiter,
    userHistoryLimiter,
    generalLimiter,
    testRateLimit
} from "../../../middleware/rateLimiter.js";
import { findAmendment } from "../controller/mtr/findAmendment.js";
import { createMtrNewSession } from "../controller/mtr/createMtrNewSession.js";
import { uploadFileToSession } from "../controller/mtr/uploadFileToSession.js";
import { organizeFiles } from "../controller/mtr/organizeFiles.js";

const mtrRouter = Router()

// api key generate
// mtrRouter.route("/generate-api-key").post()


mtrRouter.route("/test-ratelimit").post(
    testRateLimit,
    (_, res) => {
        return res.status(MTR_Status_Codes.SUCCESS).json(new apiResponse(MTR_Status_Codes.SUCCESS, {}, "Rate limit test successful"));
    }
)
// 2. API Key Validation - 60 req/min/IP
mtrRouter.route("/validate-api-key").post(
    apiKeyValidationLimiter,
    mtrApiKeyMiddleware,
    (_, res) => {
        return res.status(MTR_Status_Codes.SUCCESS).json(new apiResponse(MTR_Status_Codes.SUCCESS, {}, "API Key valid"));
    }
)

// 3. High-Cost Compute-Heavy (LLM/Amendment Pipelines)
mtrRouter.route("/getAmendmentJob").post(amendmentJobLimiter, mtrApiKeyMiddleware, jwtMiddleware, getAmendmentJob) // 10 req/min/IP
mtrRouter.route("/activateAmendment").post(activateAmendmentLimiter, mtrApiKeyMiddleware, jwtMiddleware, activateAmendment) // 5 req/min/IP

// tax projection
// 4. Projection and State Tax Logic
mtrRouter.route("/get-state-projection-data/:state").get(
    stateProjectionLimiter, // 10 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(2, req, res, next),
    getStateProjectionData
)

// NEW: Comprehensive Tax Projection Calculator
// Calculates federal and state tax with complete validation and audit trail
mtrRouter.route("/calculate-tax-projection").post(
    stateProjectionLimiter, // 10 req/min/IP (compute-intensive)
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(2, req, res, next), // 5 credits per calculation
    mtrApiKeyMiddleware,
    calculateTaxProjection
)

mtrRouter.route("/find-amendment").post(
    apiKeyValidationLimiter,
    jwtMiddleware,
    mtrApiKeyMiddleware,
    findAmendment
)

// // registration
// webhook after payment
// mtrRouter.route("/generate-registration-link").post(generateRegistrationLink)
// // create new account
// mtrRouter.route("/new-mtr-account").post()
// // frontend route that check the validity of the link
// mtrRouter.route("/get-registration-data").post(getRegistrationData)

// 1. Authentication and Account Routes
mtrRouter.route("/register-new-account").post(registerAccountLimiter, mtrApiKeyMiddleware, createNewAccount) // 20 req/min/IP
mtrRouter.route("/verify-otp").post(otpVerifyLimiter, mtrApiKeyMiddleware, verifyOTP) // 5 req/min/IP
mtrRouter.route("/sign-in").post(signInLimiter, mtrApiKeyMiddleware, mtrLogin) // 30 req/min/IP
mtrRouter.route("/refresh-access-token").post(refreshTokenLimiter, mtrApiKeyMiddleware, refreshMtrAccessToken) // 60 req/min/IP

// 5. Subscription and Billing
mtrRouter.route("/mtr-checkout").post(checkoutLimiter, mtrApiKeyMiddleware, jwtMiddleware, createCheckoutSession) // 20 req/min/IP

mtrRouter.route("/get-user-credits-lw/:id").get(
    subscriptionDataLimiter, // 100 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    getUserCredits
)
mtrRouter.route("/get-user-subscription-data").get(
    subscriptionDataLimiter, // 100 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    getUserSubscriptionData
)
mtrRouter.route("/get-subscription-by-session-id/:sessionId").get(
    subscriptionDataLimiter, // 100 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    getSubscriptionBySessionId
)

mtrRouter.route("/get-subscription-by-id/:subscriptionId").get(
    subscriptionDataLimiter, // 100 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    getSubscriptionById
)

mtrRouter.route("/mtr-cancel-subscription").post(
    jwtMiddleware,
    cancelSubscription
)

mtrRouter.route("/mtr-cancel-subscription-feedback").post(
    jwtMiddleware,
    submitCancelSubscriptionFeedback
)

// 3. Chatbot - High-Cost Compute-Heavy
mtrRouter.route("/mtr-chatbot").post(
    chatbotLimiter, // 15 req/min/IP (and credit-based)
    mtrApiKeyMiddleware,
    jwtMiddleware,
    chatbot
)

// 7. File Operations
mtrRouter.route("/mtr-delete-legal-file").post(
    deleteFileLimiter, // 5 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    deleteLegalFileController
)

// 6. Support and Admin Communication
mtrRouter.route("/mtr-support-ticket").post(
    supportTicketLimiter, // 5 requests per 24 hours
    mtrApiKeyMiddleware,
    jwtMiddleware,
    supportTicket
)

// 4. Projection and State Tax Logic (continued)
mtrRouter.route("/mtr-store-projection").post(
    storeProjectionLimiter, // 60 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    storeProjectionData
)

mtrRouter.route("/mtr-get-projection-by-id/:projectionId").get(
    getProjectionLimiter, // 100 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    getProjectionById
)

// 8. General Convenience / Dashboard Polling
mtrRouter.route("/get-user-history").get(
    userHistoryLimiter, // 100 req/min/IP
    mtrApiKeyMiddleware,
    jwtMiddleware,
    getUserHistory
)

mtrRouter.route("/create-new-session").get(
    generalLimiter,
    mtrApiKeyMiddleware,
    jwtMiddleware,
    createMtrNewSession
)

mtrRouter.route("/upload-file-to-session").post(
    generalLimiter,
    mtrApiKeyMiddleware,
    jwtMiddleware,
    uploadFileToSession // This validates AND proxies the request
)

mtrRouter.route("/organize-file").post(
    generalLimiter,
    mtrApiKeyMiddleware,
    jwtMiddleware,
    organizeFiles
)


mtrRouter.route("/e-filling-form-5500").post(
    (req, res, next) => mtrMiddleware(7, req, res, next),
    jwtMiddleware,

)
export default mtrRouter