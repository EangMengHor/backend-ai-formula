import { Router } from "express";
import { getAmendmentJob } from "../controller/mtr/getAmendmentJob.js";
import { activateAmendment } from "../controller/mtr/activateAmendment.js";
import { getStateProjectionData } from "../controller/mtr/getStateProjectionData.js";
import { createNewAccount } from "../controller/mtr/createNewAccount.js";
import { verifyOTP } from "../controller/mtr/verifyOTP.js";
import { createCheckoutSession } from "../controller/mtr/createCheckoutSession.js";
import { cancelSubscription } from "../controller/mtr/cancelSubscription.js";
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

const mtrRouter = Router()

// api key generate
// mtrRouter.route("/generate-api-key").post()

mtrRouter.route("/test").post(
    mtrApiKeyMiddleware,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "API Key is valid and middleware passed."
        });
    }
)

mtrRouter.route("/getAmendmentJob").post(getAmendmentJob)
mtrRouter.route("/activateAmendment").post(activateAmendment)

// tax projection
mtrRouter.route("/get-state-projection-data/:state").get(
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(2, req, res, next),
    getStateProjectionData
)

// // registration
// webhook after payment
// mtrRouter.route("/generate-registration-link").post(generateRegistrationLink)
// // create new account
// mtrRouter.route("/new-mtr-account").post()
// // frontend route that check the validity of the link
// mtrRouter.route("/get-registration-data").post(getRegistrationData)

// auth
mtrRouter.route("/register-new-account").post(createNewAccount)
mtrRouter.route("/verify-otp").post(verifyOTP)
mtrRouter.route("/sign-in").post(mtrLogin)
mtrRouter.route("/refresh-access-token").post(refreshMtrAccessToken)
// subscription
mtrRouter.route("/mtr-checkout").post(createCheckoutSession)
mtrRouter.route("/mtr-cancel-subscription").post(
    jwtMiddleware,
    cancelSubscription
)
mtrRouter.route("/get-user-credits-lw/:id").get(
    jwtMiddleware,
    getUserCredits
)
mtrRouter.route("/get-user-subscription-data").get(
    jwtMiddleware,
    getUserSubscriptionData
)
mtrRouter.route("/get-subscription-by-session-id/:sessionId").get(getSubscriptionBySessionId)
mtrRouter.route("/get-subscription-by-id/:subscriptionId").get(
    jwtMiddleware,
    getSubscriptionById
)

// chatbot
mtrRouter.route("/mtr-chatbot").post(
    jwtMiddleware,
    chatbot
)

mtrRouter.route("/mtr-delete-legal-file").post(
    jwtMiddleware,
    deleteLegalFileController
)
// support
mtrRouter.route("/mtr-support-ticket").post(
    jwtMiddleware,
    supportTicket
)

// projection 
mtrRouter.route("/mtr-store-projection").post(
    jwtMiddleware,
    storeProjectionData
)

mtrRouter.route("/mtr-get-projection-by-id/:projectionId").get(
    jwtMiddleware,
    getProjectionById
)

mtrRouter.route("/get-user-history").get(
    jwtMiddleware,
    getUserHistory
)



export default mtrRouter