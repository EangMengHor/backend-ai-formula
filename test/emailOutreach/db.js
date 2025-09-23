import { emailJobTable } from "../../src/db/services/emailOutreach/createNewEmailJob.js";
import { getEmailJobDetails } from "../../src/db/services/emailOutreach/getEmailJobDetails.js";
import { getUserEmailJobs } from "../../src/db/services/emailOutreach/getUserEmailJobs.js";
import { updateMessageId } from "../../src/db/services/emailOutreach/updateMessageId.js";
import sendCoreEmail from "../../src/services/emails/sendCoreEmail.js";

(async function test() {
    // const userId = "53a57dca-83d9-4395-b041-d5ce480da73c"

    // const data2 = await getUserEmailJobs(userId);

    // console.log(data2, "=========================");


    // const data = await getEmailJobDetails(16)
    // console.log(data, "=========================");

    // console.log(data, "=========================");
    // console.log("\n=== Tests finished ===");
    const d = await getEmailJobDetails(54);
    console.log(d, "=========================");
    await new Promise(resolve => setTimeout(resolve, 10000000));
})()