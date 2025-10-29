import { deleteLegalFiles } from "../../src/services/mtr/deleteLegalFile.js";

(
    async function () {
        try {

            const a = await deleteLegalFiles("57281191-53bc-4416-a302-7131ad563133");

            console.log("Delete Legal Files Result:", a);

        } catch (error) {
            console.error("Error in standalone execution:", error);

        }
    }
)()