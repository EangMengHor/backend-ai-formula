import { createUserSavedWorkflowDb } from "../../../../db/services/userSavedWorkflow/createUserSavedWorkflow.db.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { apiError } from "../../response/apiError.response.js";
import { workflowNamer } from "../../../lang/workflowNameAgent.js";

export async function createUserSavedWorkflowController(req, res) {
    try {
        let workflowData = req.body;
        console.log(workflowData, " workflowData");
        // Validate required fields
        if (!workflowData.userId) {
            return res
                .status(400)
                .json(new apiError(400, "Bad Request", "userId is required"));
        }

        // namer agents
        const namer = await workflowNamer(Array.isArray(workflowData.personaList) ? workflowData.personaList.slice(0, 8) : "agents")
        console.log(namer, "namer");
        // Create or update the profile
        workflowData.name = namer;
        console.log(workflowData, " workflowData after namer");
        const result = await createUserSavedWorkflowDb({
            userId: workflowData.userId,
            personaList: workflowData.personaList,
            hit: 0,
            name: namer,
        });

        return res
            .status(201)
            .json(
                new apiResponse(201, result, "User WorkFlow is created successfully")
            );
    } catch (error) {
        console.error("Error in createUserSavedWorkflowController:", error);
        return res
            .status(500)
            .json(new apiError(500, "Internal Server Error", error.message));
    }
}
