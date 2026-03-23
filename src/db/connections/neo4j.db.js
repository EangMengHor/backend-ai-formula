import neo4j from "neo4j-driver";
import envVariables from "../../config/envConfig.js";

// Create and reuse the Neo4j driver (thread-safe and long-lived)
export const driver = neo4j.driver(
    envVariables.NEO4J_URI,
    neo4j.auth.basic(envVariables.NEO4J_USERNAME, envVariables.NEO4J_PASSWORD)
);

// Function to create a new session (always fresh)
export function getSession(database = null) {
    return driver.session({ database }); // optional: pass database name if needed
}

// Function to test the connection
export async function testConnection() {
    const session = getSession();
    try {
        const result = await session.run(
            'RETURN "Neo4j connection successful 12" AS message'
        );
    } catch (error) {
        console.error("Error connecting to Neo4j:", error);
    } finally {
        await session.close(); // Always close session after use
    }
}

// Gracefully close driver when app exits
process.on("exit", async () => {
    await driver.close();
});

// Test the connection
testConnection();
