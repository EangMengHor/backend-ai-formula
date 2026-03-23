import { nameTheTrigger } from "../../src/controllers/triggers/generateTriggerMetadata.js"

(
    async function () {
        const name = await nameTheTrigger({
            name: "donald trump news trigger is from 5 june",
            description: "news"
        })
        console.log(name)
    }
)()