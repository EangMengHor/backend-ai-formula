import { hashPassword } from "../../../../db/services/auth/becrypt.js";
import { createNewAccountDB } from "../../../../db/services/MTR/createNewAccountDB.js";
import { getUserByEmail } from "../../../../db/services/MTR/getUserByEmail.js";
import { generateOTP } from "../../../../libs/utils.js";
import sendCoreEmail from "../../../emails/sendCoreEmail.js";
import { apiError } from "../../response/apiError.response.js";

export async function createNewAccount(req, res) {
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

        const existingEmail = await getUserByEmail(email);

        if (existingEmail) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "An account with this email already exists.")
            );
        }


        const otp = generateOTP();

        const emailOTP = emailTemplate(otp);

        const emailSend = await sendCoreEmail({
            senderName: "My Tax Retriever Onboarding",
            recipientEmail: email,
            subject: `${otp} OTP - Verify Your My Tax Retriever Account`,
            emailContent: emailOTP,
            isPreprocessing: true
        })

        if (!emailSend) {
            return res.status(500).json(
                new apiError(500, "Email Error", "Failed to send OTP email.")
            );
        }

        const dbRes = await createNewAccountDB(email, await hashPassword(password), otp);

        if (!dbRes || !dbRes.id) {
            return res.status(500).json(
                new apiError(500, "Database Error", "Failed to create a new account.")
            );
        }

        return res.status(200).json({
            success: true,
            message: "Account created successfully. Please verify your email using the OTP sent.",
            userId: dbRes.id,
            email: emailSend
        });

    } catch (error) {

        console.error("Error in createNewAccount:", error);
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
    <title>My Tax Retriever OTP Verification</title>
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
        border-radius: 8px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        overflow: hidden;
      }

      .header {
        text-align: center;
        padding: 30px 20px 10px;
        font-size: 28px;
        font-weight: 700;
        color: #111;
      }

      .content {
        text-align: center;
        padding: 20px 40px;
        color: #333;
        line-height: 1.6;
      }

      .content img {
        width: 80px;
        margin-bottom: 10px;
      }

      .content h1 {
        font-size: 26px;
        margin: 10px 0;
        color: #222;
      }

      .content p {
        font-size: 16px;
        margin: 8px 0;
      }

      .otp {
        display: inline-block;
        margin: 20px 0;
        background-color: #f0f0f0;
        padding: 12px 28px;
        border-radius: 6px;
        font-size: 24px;
        font-weight: 600;
        color: #4a63e7;
        letter-spacing: 2px;
      }

      .footer {
        margin-top: 25px;
        padding: 20px 40px 40px;
        color: #555;
        font-size: 14px;
        line-height: 1.6;
        text-align: left;
      }

      .footer strong {
        display: block;
        margin-bottom: 8px;
        color: #000;
      }
    </style>
  </head>

  <body>
    <div class="container">
      <div class="header">
        My Tax Retriever OTP Verification
      </div>

      <div class="content">
        <h1>Your Verification Code</h1>
        <p>You have requested to verify your account with My Tax Retriever.<br />
        Please use the following OTP to complete your verification:</p>

        <div class="otp">${otp}</div>

        <p>If you did not initiate this request, please disregard this email.</p>

        <p>Regards,<br/>The My Tax Retriever Team</p>
      </div>

      <div class="footer">
        <strong>Caution:</strong>
        <ul style="margin:0;padding-left:20px;">
          <li>Do not share this OTP with anyone.</li>
          <li>The OTP will expire in 10 minutes. Verify your account before the deadline.</li>
          <li>Contact support if you encounter any issues.</li>
        </ul>
      </div>
    </div>
  </body>
</html>`
}