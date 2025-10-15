import { validateRegistrationId } from "../../src/services/rest/controller/mtr/validateRegistrationId.js";

(
    async function () {

        try {

            const data = await validateRegistrationId("67787d5e-0e3f-4674-bf48-994299b2b8a3")


            console.log("Validation result:", data);

        } catch (error) {

            console.error("Error in validateRegistrationId test:", error);

            throw new Error("Test failed");
        }

    }
)()