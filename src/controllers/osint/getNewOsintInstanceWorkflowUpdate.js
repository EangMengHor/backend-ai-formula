import { getOsintSnovWorkflow } from "../../db/services/osint/getOsintSnoveWorkflow.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getNewOsintInstanceWorkflowUpdate(req, res) {

    try {

        const { workflowId } = req.params;

        if (!workflowId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Workflow ID is required.")
            );
        }

        const data = await getOsintSnovWorkflow(workflowId);

        if (!data) {
            return res.status(404).json(
                new apiError(404, "Not Found", `No Snov Dynamic Workflow found with ID: ${workflowId}`)
            );
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    status: "success",
                    message: "Snov Dynamic Workflow fetched successfully.",
                    data: data.status,
                    message: data.workflow.reduce((acc, curr) => {
                        if (!curr.isLoading) {
                            acc.push(curr?.result?.resultFoundStr || curr?.result?.error || "-")
                        }
                        else {
                            acc.push("Loading...")
                        }
                        return acc
                    }, [])
                    // data: data
                },
                "Snov Dynamic Workflow fetched successfully."
            )
        );


    } catch (error) {

        console.error("Error in getNewOsintInstanceWorkflowUpdate:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while processing your request.")
        );

    }

}