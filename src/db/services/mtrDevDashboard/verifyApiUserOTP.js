import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_users } from "../../tables.js";

export async function verifyApiUserOTP(email, otp) {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("Verifying OTP for MTR API user email:", email);

        const { data, error } = await supabaseClient
            .from(MTR_api_users)
            .select("*")
            .eq("email", email)
            .single();
        console.log("Fetched user data for OTP verification:", data);
        if (error) {
            console.error("Supabase select error in verifyApiUserOTP:", error);
            throw new Error(`Error verifying OTP: ${error.message}`);
        }

        if (!data) {
            throw new Error("Invalid OTP or email, or OTP already verified.");
        }

        if (data.isVerified) {
            throw new Error("OTP has already been verified.");
        }

        if (data.otp !== otp) {
            throw new Error("OTP does not match. Please check the OTP and try again.");
        }

        // Check if OTP is expired (10 minutes)
        if (data.otpCreatedAt) {
            let otpCreatedTime;

            if (typeof data.otpCreatedAt === 'number') {
                otpCreatedTime = data.otpCreatedAt;
            } else {
                // Parse ISO string to milliseconds - handle timezone properly
                const dateStr = String(data.otpCreatedAt);
                console.log("Parsing otpCreatedAt:", dateStr);
                const parsedDate = new Date(dateStr);
                otpCreatedTime = parsedDate.getTime();
                console.log("Parsed time in ms:", otpCreatedTime, "Date object:", parsedDate);
            }

            const currentTime = new Date().getTime();
            const timeDifference = currentTime - otpCreatedTime;
            const tenMinutesInMs = 10 * 60 * 1000;

            console.log("OTP Created (ms):", otpCreatedTime, "Current (ms):", currentTime, "Diff (ms):", timeDifference, "10min (ms):", tenMinutesInMs, "Expired:", timeDifference > tenMinutesInMs);

            if (timeDifference > tenMinutesInMs) {
                throw new Error("OTP has expired. Please request a new one.");
            }
        }

        // Update user as verified
        const { data: updateData, error: updateError } = await supabaseClient
            .from(MTR_api_users)
            .update({ isVerified: true })
            .eq("id", data.id)
            .select()
            .single();

        if (updateError) {
            console.error("Supabase update error in verifyApiUserOTP:", updateError);
            throw new Error(`Error verifying OTP: ${updateError.message}`);
        }

        return updateData;

    } catch (error) {
        console.error("Error in verifyApiUserOTP:", error);
        throw new Error(error.message);
    }
}
