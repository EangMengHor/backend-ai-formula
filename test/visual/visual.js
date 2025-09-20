import { Visualization } from "../../src/services/lang/visualizations/visualization.js"

(
    async function () {
        try {
            const visualization = new Visualization({
                prompt: `simple bar chart with or oracle stock `,
                numberOfVisualization: 1,
                context: ``,
                isUploadToStorage: true
            })
            await visualization.init();
            console.log(visualization.results, "visual")
        } catch (error) {

        }
    }
)()