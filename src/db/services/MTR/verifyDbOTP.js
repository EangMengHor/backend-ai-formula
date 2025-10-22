import { getSupabaseClient } from "../../connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function verifyOtpDB(email, otp) {
    try {

        const supabaseClient = await getSupabaseClient();
        console.log("Verifying OTP for email:", email, typeof otp === 'string' ? parseInt(otp) : otp);
        const { data, error } = await supabaseClient
            .from(mtrUser)
            .select("*")
            .eq("email", email)
            .single();

        if (error) {
            console.error("Supabase select error in verifyDbOTP:", error);
            throw new Error(`Error verifying OTP: ${error.message}`);
        }

        if (!data) {
            throw new Error("Invalid OTP or email, or OTP already verified.");
        }


        if (data.isOTPVerified) {
            throw new Error("OTP has already been verified.");
        }
        console.log(data, data.OTP, data.OTP_created_at)
        if (data.OTP !== parseInt(otp)) {
            throw new Error("OTP does not match. Please check the OTP and try again.");
        }

        // otp expired
        if (data.OTP_created_at) {
            let otpCreatedTime;
            
            if (typeof data.OTP_created_at === 'number') {
                otpCreatedTime = data.OTP_created_at;
            } else {
                // Parse ISO string to milliseconds - handle timezone properly
                const dateStr = String(data.OTP_created_at);
                console.log("Parsing OTP_created_at:", dateStr);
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

        const { data: updateData, error: updateError } = await supabaseClient
            .from(mtrUser)
            .update({ isOTPVerified: true })
            .eq("id", data.id)
            .select()
            .single();

        if (updateError) {
            console.error("Supabase update error in verifyDbOTP:", updateError);
            throw new Error(`Error verifying OTP: ${updateError.message}`);
        }
        return updateData;
    } catch (error) {

        console.error("Error in verifyOTP:", error);
        throw new Error(error.message);

    }
}