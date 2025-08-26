import { generateAllImages } from "../../src/services/images/docGenImage.js"

(
    async function () {
        console.log(await generateAllImages({
            title: "Bitcoin investment strategy",
            theme: "#3498db"
        }))
    }
)()