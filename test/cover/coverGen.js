import { generateAllImages } from "../../src/services/images/docGenImage.js"

(
    async function () {
        console.log(await generateAllImages({
            title: "USA Stock market analysis 2025",
            theme: "#3498db"
        }))
    }
)()