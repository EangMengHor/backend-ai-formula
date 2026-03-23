import { hashPassword } from "../../db/services/auth/becrypt.js";
import { createNewApiUserDB } from "../../db/services/mtrDevDashboard/createNewApiUserDB.js";
import { getUserByEmailApiUser } from "../../db/services/mtrDevDashboard/getUserByEmailApiUser.js";
import { generateOTP } from "../../utils/utils.js";
import sendCoreEmail from "../../services/emails/sendCoreEmail.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function mtrDevRegister(req, res) {
    try {

        const { email, password, confirmPassword } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Email is required and must be a string.")
            );
        }

        if (!password || typeof password !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Password is required and must be a string.")
            );
        }

        if (password !== confirmPassword) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Password and confirmPassword do not match.")
            );
        }

        const existingEmail = await getUserByEmailApiUser(email);

        if (existingEmail) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "An account with this email already exists.")
            );
        }

        const otp = generateOTP();

        const emailOTP = emailTemplate(otp);

        const emailSend = await sendCoreEmail({
            senderName: "My Tax Retriever Developer Dashboard",
            recipientEmail: email,
            subject: `${otp} OTP - Verify Your My Tax Retriever Developer Account`,
            emailContent: emailOTP,
            isPreprocessing: true
        })

        if (!emailSend) {
            return res.status(500).json(
                new apiError(500, "Email Error", "Failed to send OTP email.")
            );
        }

        const dbRes = await createNewApiUserDB(email, await hashPassword(password), otp);

        if (!dbRes || !dbRes.id) {
            return res.status(500).json(
                new apiError(500, "Database Error", "Failed to create a new account.")
            );
        }

        return res.status(200).json(
            new apiResponse(200, {
                success: true,
                message: "Account created successfully. Please verify your email using the OTP sent.",
                userId: dbRes.id,
                email: email
            }, "MTR Developer account created successfully.")
        );

    } catch (error) {

        console.error("Error in mtrDevRegister:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "An error occurred while creating a new account.")
        )
    }
}

function emailTemplate(otp) {

    return `<!DOCTYPE html>
<html lang="en" style="margin:0;padding:0;">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Tax Retriever Developer OTP Verification</title>
    <style>
      /* Client reset for safer rendering */
      body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
      table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
      img { -ms-interpolation-mode: bicubic; }
      body { margin: 0; padding: 0; width: 100%; background-color: #f7f7f7; font-family: Arial, sans-serif; }
      a { text-decoration: none; }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        padding: 40px;
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .header {
        text-align: center;
        margin-bottom: 30px;
      }

      .header h1 {
        color: #2c3e50;
        margin: 0;
        font-size: 24px;
      }

      .content {
        text-align: center;
        color: #555;
        line-height: 1.6;
      }

      .otp-box {
        background-color: #f0f3f7;
        padding: 20px;
        border-radius: 8px;
        margin: 30px 0;
        border-left: 4px solid #3498db;
      }

      .otp-code {
        font-size: 32px;
        font-weight: bold;
        color: #2c3e50;
        letter-spacing: 5px;
        font-family: monospace;
      }

      .footer {
        text-align: center;
        margin-top: 30px;
        font-size: 12px;
        color: #999;
        border-top: 1px solid #eee;
        padding-top: 20px;
      }

      .warning {
        background-color: #fff3cd;
        border: 1px solid #ffc107;
        color: #856404;
        padding: 15px;
        border-radius: 4px;
        margin-top: 20px;
        font-size: 14px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>🔐 Verify Your Developer Account</h1>
      </div>

      <div class="content">
        <p>Thank you for registering with My Tax Retriever Developer Dashboard!</p>
        <p>To complete your account setup, please verify your email address using the OTP below:</p>

        <div class="otp-box">
          <div class="otp-code">${otp}</div>
        </div>

        <p>This code will expire in 10 minutes. Please do not share this code with anyone.</p>

        <div class="warning">
          <strong>⚠️ Security Notice:</strong> If you did not create this account, please ignore this email.
        </div>
      </div>

      <div class="footer">
        <p>&copy; 2024 My Tax Retriever. All rights reserved.</p>
        <p>This is an automated email, please do not reply to this message.</p>
      </div>
    </div>
  </body>
</html>`;

}
