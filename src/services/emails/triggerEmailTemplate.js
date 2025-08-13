import axios from "axios";
import envVariables from "../../envConfig.js";

function getContent({
    header = "",
    content = "",
    footer = "",
    citations = []
}) {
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

        const res = await axios.post(`${envVariables.N8N_SERVER_URL}/send-email`, {
            email,
            template: getContent({ header, content, footer, citations }),
            title: header
        });
    } catch (error) {

        console.error("Error generating email template:", error);
        throw new Error("Failed to generate email template");
    }
}


console.log(await triggerEmailTemplate({
    header: "Test Email",
    content: "This is a test email content.",
    footer: "Best regards, Test Team",
    citations: ["https://example.com"],
    email: "nikunjsheth402@gmail.com"
}));
