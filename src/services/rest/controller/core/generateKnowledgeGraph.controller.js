import { getFileSession } from "../../../../db/neo4jFileUploadInstance.db.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";


async function createNodes(data) {
    const session = getFileSession();
    const uniqueNodes = new Map();

    // Filter out duplicate nodes based on their IDs
    for (const node of data.nodes) {
        const uniqueKey = `${node.id}:${node.label}`;
        if (node.id && node.label && !uniqueNodes.has(uniqueKey)) {
            uniqueNodes.set(uniqueKey, node);
        }
    }

    try {
        for (const node of uniqueNodes.values()) {
            if (!node.properties || !node.label || !node.id) {
                continue; // Skip if properties, id, or labels are not defined
            }
            const props = Object.entries(node.properties)
                .map(([key, value]) => `${key}: "${value}"`)
                .join(", ");
            const query = `
                MERGE (n:${node.label} {id: "${node.id}"})
                ON CREATE SET n += { ${props} }
                ON MATCH SET n += { ${props} }
            `;
            await session.run(query);
        }
    } finally {
        session.close(); // Ensure the session is closed
    }
}
// Create relationships
async function createRelationships(data) {
    const session = getFileSession();
    for (const rel of data.relationships) {
        // For simplicity assuming no relationship properties.
        const query = `MATCH (a {id: "${rel.from}"}), (b {id: "${rel.to}"})
                   MERGE (a)-[:${rel.type}]->(b)`;
        await session.run(query);
    }
}

export async function generateKnowledgeGraph(req, res) {
    try {
        const data = await req.body;
        console.log("Nodes:", data.nodes);
        console.log("Relationships:", data.relationships);

        await createNodes(data);
        await createRelationships(data);
        console.log("Graph created successfully.");

        return res.json(
            new apiResponse(
                200,
                "Graph created successfully",
                {
                    nodes: data.nodes,
                    relationships: data.relationships,
                }
            )
        )
    } catch (error) {
        console.error("Error in generateKnowledgeGraph controller:", error);
        return res.status(500).json(
            new apiError(
                500,
                "Internal Server Error",
                [error.message],
            )
        );
    }
}