import { getGraph } from "../../db/services/visualizationTool/getGraph.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getDataVisualizationController(req, res) {

    try {

        const { dataId } = req.body;

        if (!dataId) {
            return res.status(400).json(
                new apiError(400, "Data ID is required for visualization retrieval.")
            );
        }

        const dataIdSanitized = typeof data == "string" ? parseInt(dataId) : dataId;

        const dbData = await getGraph(dataIdSanitized);

        if (!dbData || dbData?.success == false) {
            return res.status(404).json(
                new apiError(404, "Visualization not found or an error occurred while retrieving it.")
            );
        }

        return res.status(200).json(
            new apiResponse(200, dbData, "Visualization retrieved successfully.")
        )

    } catch (error) {

        console.error("Error in getDataVisualizationController:", error);
        return res.status(500).json(
            new apiError(500, "An error occurred while retrieving the visualization data.")
        );
    }


}