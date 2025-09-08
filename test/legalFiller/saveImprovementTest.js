import { storeAmendmentImprovement } from "../../src/db/services/MTR/auditAmendment/storeAmendmentImprovement.js"

(
    async function () {
        try {

            const data = await storeAmendmentImprovement({
                imageUrls: ["https://example.com/image1.jpg", "https://example.com/image2.jpg"],
                improvement: "Added more details to the amendment.",
                isImprovement: true
            })
            console.log({
                data
            })

        } catch (error) {

            console.error(error)

        }
    }
)()