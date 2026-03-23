import { checkUserCredits } from "../../services/mtr/checkUserCredits.js";
import { getServices } from "../../services/mtr/getServices.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function mtrMiddleware(serviceId, req, res, next) {
    try {
        const isMTRUser = req.user?.type === "mtrUser";
        console.log("MTR Middleware - isMTRUser:", req.user, isMTRUser);
        if (!isMTRUser) {
            next();
        }
        else {
            console.log("MTR user detected, proceeding with credit check...", serviceId);
            const services = await getServices();
            const service = services.find(s => s.id === serviceId);
            console.log("Available MTR services:", services, service);
            const isCreditsAvailable = await checkUserCredits(req.user.id, service.creditDeduction);

            console.log("Credit check result:", isCreditsAvailable);

            if (!isCreditsAvailable.valid) {
                return res.status(MTR_Status_Codes.PAYMENT_REQUIRED).json(
                    new apiError(MTR_Status_Codes.PAYMENT_REQUIRED, "Payment Required", "Insufficient credits to perform this action.")
                );
            }
            req.availableCredits = isCreditsAvailable.totalCredits;
            req.serviceId = serviceId;
            req.deductCredit = service.creditDeduction;
            next();
        }
    } catch (error) {
        console.error("Error in mtrMiddleware:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Internal Server Error", "An error occurred in MTR middleware")
        );

    }
}