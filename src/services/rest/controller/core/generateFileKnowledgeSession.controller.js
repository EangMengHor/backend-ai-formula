import { getFileSession } from "../../../../db/neo4jFileUploadInstance.db.js";
import { apiError } from "../../response/apiError.response.js";

export async function generateFileKnowledgeSession(req, res) {
    try {
        const { sessionId } = req.query;
        console.log("Session ID:", sessionId);
        const session = getFileSession();
        
        // Check if the session node already exists
        const checkResult = await session.run(
            `
            MATCH (s:Session {id: $sessionId})
            RETURN s
            `,
            { sessionId }
        );
        
        if (checkResult.records.length > 0) {
            // Session already exists
            const existingSessionNode = checkResult.records[0].get('s').properties;
            return res.status(200).json({
                success: true,
                message: "Session already exists",
                data: existingSessionNode
            });
        }
        
        // Create a new session node if it doesn't exist
        const session1 = getFileSession();
        const createResult = await session1.run(
            `
            CREATE (s:Session {id: $sessionId})
            RETURN s
            `,
            { sessionId }
        );

        if (createResult.records.length > 0) {
            const sessionNode = createResult.records[0].get('s').properties;
            res.status(200).json({
                success: true,
                message: "Session created successfully",
                data: sessionNode
            });
        } else {
            res.status(404).json({
                success: false,
                message: "Session creation failed",
                data: null
            });
        }
    } catch (error) {
        console.error("Error in generateFileKnowledgeSession:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}