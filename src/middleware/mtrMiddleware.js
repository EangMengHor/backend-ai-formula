import { checkUserCredits } from "../services/mtr/checkUserCredits.js";
import { getServices } from "../services/mtr/getServices.js";
import { apiError } from "../services/rest/response/apiError.response.js";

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
                return res.status(402).json(
                    new apiError(402, "Payment Required", "Insufficient credits to perform this action.")
                );
            }
            req.availableCredits = isCreditsAvailable.totalCredits;
            req.serviceId = serviceId;
            req.deductCredit = service.creditDeduction;
            next();
        }
    } catch (error) {
        console.error("Error in mtrMiddleware:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred in MTR middleware")
        )

    }
}