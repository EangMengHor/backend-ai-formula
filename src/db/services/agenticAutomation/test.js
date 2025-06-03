import { getAllAutomationOfUser } from "./getAllAutomationOfUser.js";

const userId = "b369abcd-a85f-4fce-b5dc-30f4aa4c4725";

async function getUserAutomation() {
  console.log(await getAllAutomationOfUser(userId));
}

getUserAutomation();
