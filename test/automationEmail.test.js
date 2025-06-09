import { automationEmail } from "../src/services/emails/automationEmail.js";

async function automationEmailTest() {
    console.log(await automationEmail({
        link: "https://example.com",
        timeToRead: "5",
        title: "Test Email",
        content: "This is a test email content.",
        email: "nikunjsheth402@gmail.com"
    }))
}

automationEmailTest()
    .then(() => console.log("Automation email test completed successfully."))
    .catch((error) => console.error("Error during automation email test:", error));