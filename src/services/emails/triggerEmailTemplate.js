import axios from "axios";
import envVariables from "../../envConfig.js";
import { getUtcAndEasternTimestamps } from "../../libs/utils.js";

function getContent({
    header = "",
    content = "",
    footer = "",
    citations = []
}) {
    // Get current timestamp information
    const timestamps = getUtcAndEasternTimestamps();

    // Generate citations HTML with favicons
    const citationsHtml = citations.length > 0 ? `
        <div style="margin-top: 20px; font-size: 14px; color: #333333;">
            <p style="margin: 0 0 10px; font-weight: bold;">Citations:</p>
            <ul style="list-style: none; padding: 0; margin: 0;">
                ${citations.map(link => `
                    <li style="margin-bottom: 8px;">
                        <img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(link)}&sz=16" alt="favicon" style="width: 16px; height: 16px; vertical-align: middle; margin-right: 8px;">
                        <a href="${link}" style="color: #1a2b49; text-decoration: underline;">${link}</a>
                    </li>
                `).join('')}
            </ul>
        </div>
    ` : '';

    // Add timestamp information to the content
    const timestampInfo = `
        <div style="margin-top: 20px; padding: 15px; background-color: #f8f9fa; border-left: 4px solid #1a2b49; font-size: 14px; color: #666;">
            <p style="margin: 0; font-weight: bold; color: #1a2b49;">Trigger Execution Details:</p>
            <p style="margin: 5px 0 0 0;">
                <strong>UTC:</strong> ${timestamps.utc}<br>
                <strong>Eastern Time:</strong> ${timestamps.eastern}
            </p>
        </div>
    `;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Template</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; background-color: #f4f4f4;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f4; padding: 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color: #1a2b49; padding: 20px; text-align: center; color: #ffffff;">
              ${header}
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding: 20px 40px; font-size: 16px; line-height: 1.6; color: #333333;">
              ${content}
              ${timestampInfo}
              ${citationsHtml}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #1a2b49; padding: 20px; text-align: center; color: #ffffff;">
              ${footer}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function triggerEmailTemplate({
    header = " ",
    content = " ",
    footer = " ",
    citations = [],
    email = ""
}) {
    try {
        console.log("sending email💌")

        // Add interval information to footer
        const enhancedFooter = footer.trim() === "" ?
            "Next trigger notification will be available after a minimum 15-minute interval if new updates are available as per your configurations to prevent spam. " :
            `${footer}\n\nNext trigger notification will be available after a minimum 15-minute interval if new updates are available as per your configurations to prevent spam. `;

        const res = await axios.post(`${envVariables.N8N_SERVER_URL}/send-email`, {
            email,
            template: getContent({ header, content, footer: enhancedFooter, citations }),
            title: header
        });
    } catch (error) {

        console.error("Error generating email template:", error);
        throw new Error("Failed to generate email template");
    }
}

