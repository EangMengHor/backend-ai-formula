import axios from "axios";
import envVariables from "../../config/envConfig.js";

export async function automationEmail({
    link,
    timeToRead,
    title,
    content,
    email
}) {
    try {
        const emailRes = await axios.post(`${envVariables.N8N_SERVER_URL}/send-email`, {
            link: link,
            timeToRead: timeToRead,
            title: title,
            content: content,
            email: email
        });

        if (emailRes.status !== 200) {
            throw new Error("Failed to send email");
        }

        return {
            status: "success",
            message: "Email sent successfully"
        }
    } catch (error) {
        console.error("Error in automationEmail:", error);
        throw new Error("Internal server error");

    }
}