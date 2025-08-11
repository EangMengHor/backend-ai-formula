import { nameTheTrigger } from "../../src/services/rest/controller/triggers/generateTriggerMetadata.js"

(
    async function () {
        const name = await nameTheTrigger({
            name: "donald trump news trigger is from 5 june",
            description: "news"
        })
        console.log(name)
    }
)()