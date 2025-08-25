import { Visualization } from "../../src/services/lang/visualizations/visualization.js"

(
    async function () {
        try {
            const visualization = new Visualization({
                prompt: `simple bar chart with dummy data `,
                numberOfVisualization: 1,
                context: ``
            })
            await visualization.init();
            console.log(visualization.results.map(data => ({ ...data, path: data?.path.replaceAll("files\\", ""), })), "visual")
        } catch (error) {

        }
    }
)()