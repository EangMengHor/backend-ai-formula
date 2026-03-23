import { createNewEmptyRegistrationLink } from "../../db/services/MTR/createNewEmptyRegistrationLink.js";
import sendCoreEmail from "../../services/emails/sendCoreEmail.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";


const mtrv3Url = `https://mytaxretriever-v-3.jamesscott.tech/register`

const emailTemplate = function (uuid) {
    return `<!DOCTYPE html>
<html lang="en" style="margin:0;padding:0;">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Tax Retriever Onboarding</title>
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

      .button {
        display: inline-block;
        margin-top: 20px;
        background-color: #4a63e7;
        color: #ffffff !important;
        padding: 12px 28px;
        border-radius: 6px;
        font-size: 16px;
        font-weight: 600;
        text-decoration: none !important;
      }

      .button:hover {
        background-color: #3b50c9;
        color: #ffffff !important;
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
        My Tax Retriever Onboarding
      </div>

      <div class="content">
        <img src="https://cdn-icons-png.flaticon.com/512/561/561127.png" alt="email icon">
        <h1>You Are All Set!</h1>
        <p>You have successfully registered for My Tax Retriever.<br />
        Click the button below to create a new account and access My Tax Retriever.</p>

        <p>If you did not register with us, please disregard this email.</p>

        <a href="${mtrv3Url}/${uuid}" class="button">Register Account</a>
        <p>Registration ID: <strong>${uuid}</strong></p>


        <p>Regards,<br/>The My Tax Retriever Team</p>

      </div>

      <div class="footer">
        <strong>Caution:</strong>
        <ul style="margin:0;padding-left:20px;">
          <li>This link can only be used once. Do not forward or share it.</li>
          <li>The link will expire in 7 days. Register your account before the deadline.</li>
          <li>Contact support if you miss the deadline.</li>
        </ul>
      </div>
    </div>
  </body>
</html>
`
}

// TODO: add tracer for failure cases.
export async function generateRegistrationLink(req, res) {
    try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Email is required and must be a string.")
            );
        }

        const dbEntry = await createNewEmptyRegistrationLink();

        if (!dbEntry || !dbEntry.id) {
            return res.status(500).json(
                new apiError(500, "Database Error", "Failed to create a new registration entry.")
            );
        }

        const emailContent = emailTemplate(dbEntry.id);

            const emailSend = await sendCoreEmail({
                senderName: "My Tax Retriever Onboarding",
                recipientEmail: email,
                subject: "Register And Access Your My Tax Retriever Account",
                emailContent,
                isPreprocessing: true
            })

        if (!emailSend) {
            return res.status(500).json(
                new apiError(500, "Email Error", "Failed to send the registration email.")
            );
        }

        return res.status(200).json(
            new apiResponse(200, {
                registrationId: dbEntry.id,
                link: `${mtrv3Url}/${dbEntry.id}`,
                email: emailSend,
                message: "Registration link generated successfully."
            })
        )
    } catch (error) {
        console.error("Error in generateRegistrationLink:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while generating the registration link.")
        )

    }
}