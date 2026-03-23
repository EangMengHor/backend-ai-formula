import { verifyOtpDB } from "../../db/services/MTR/verifyDbOTP.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function verifyOTP(req, res) {
    try {
        const { email, otp } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Email is required and must be a string.")
            );
        }

        if (!otp || typeof otp !== 'string' || otp.length !== 6) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "OTP is required and must be a 6-digit string.")
            );
        }

        const dbRes = await verifyOtpDB(email, otp);

        return res.status(200).json(
            new apiResponse(200, {
                id: dbRes.id,
                email: dbRes.email,
                isOTPVerified: dbRes.isOTPVerified,
            }, "OTP verified successfully.")
        );
    } catch (error) {

        console.error("Error in verifyOTP:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "An error occurred while verifying OTP.")
        )

    }
}