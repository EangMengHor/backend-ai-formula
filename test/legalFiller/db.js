import { getAutoFormFiller } from "../../src/db/services/MTR/getAutoFormFiller.js";
(
    async function () {
        const data = await getAutoFormFiller({
            documentName:"1040X"
        })
        console.log(JSON.stringify(data, null, 2))
    }
)()