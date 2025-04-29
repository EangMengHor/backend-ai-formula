import neo4j from 'neo4j-driver';
import envVariables from '../envConfig.js';

// Create and reuse the Neo4j driver (thread-safe and long-lived)
export const driver = neo4j.driver(
    envVariables.NEO4J_FILE_URI,
    neo4j.auth.basic(envVariables.NEO4J_FILE_USERNAME, envVariables.NEO4J_FILE_PASSWORD)
);

// Function to create a new session (always fresh)
export function getFileSession(database = null) {
    return driver.session({ database }); // optional: pass database name if needed
}

// Function to test the connection
export async function testFileConnection() {
    const session = getFileSession();
    try {
        const result = await session.run('RETURN "Neo4j connection successful with file instance" AS message');
        console.log(result.records[0].get('message'));
    } catch (error) {
        console.error('Error connecting to Neo4j:', error);
    } finally {
        await session.close(); // Always close session after use
    }
}

// Gracefully close driver when app exits
process.on('exit', async () => {
    await driver.close();
    console.log('Neo4j driver closed');
});

// Test the connection
testFileConnection();
