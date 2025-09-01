import { getDbAmendmentJob } from "../../src/db/services/MTR/getDbAmendmentJob.js"

(
    async function () {
        const data = await getDbAmendmentJob("1b0a643f-8b73-4cf5-87da-2fbfc2d89f90")
        console.log(JSON.stringify(data, null, 2))
    }
)()