import { registerUser } from '../db/services/auth/registerUser';
import { getSupabaseClient } from '../db/connectdb.db'; // For potential cleanup

// IMPORTANT:
// 1. Set up Supabase environment variables (SUPABASE_URL, SUPABASE_KEY) in your test environment.
// 2. Set process.env.PEPPER for the hashPassword function.
// 3. These tests will interact with your actual Supabase database. Manage test data carefully.

describe('registerUser - Integration Tests', () => {
    // Generate a unique username for each test suite run to avoid collisions
    const testUsernameBase = `testuser_${Date.now()}`;
    const testPassword = 'password123';
    let createdUsernames = []; // Keep track of created users for cleanup

    beforeAll(() => {
        // Ensure PEPPER is set for password hashing
        if (!process.env.PEPPER) {
            process.env.PEPPER = 'default_test_pepper_for_integration'; // Or load from a test .env file
            console.warn("process.env.PEPPER was not set. Using a default for testing. Ensure this is appropriate.");
        }
        // Check for Supabase environment variables
        if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
            throw new Error(
                "Supabase environment variables SUPABASE_URL and SUPABASE_KEY must be set for integration tests."
            );
        }
    });

    afterAll(async () => {
        // Clean up any users created during the tests
        if (createdUsernames.length > 0) {
            console.log(`Cleaning up ${createdUsernames.length} test user(s)...`);
            try {
                const supabase = await getSupabaseClient();
                for (const username of createdUsernames) {
                    const { error } = await supabase
                        .from('user')
                        .delete()
                        .eq('username', username);
                    if (error) {
                        console.error(`Error cleaning up test user ${username}:`, error.message);
                    } else {
                        console.log(`Test user ${username} cleaned up.`);
                    }
                }
            } catch (err) {
                console.error('Failed during general cleanup of test users:', err);
            }
        }
    });

    it('should register a new user successfully in the database', async () => {
        const username = `${testUsernameBase}_success`;
        createdUsernames.push(username);

        const newUser = await registerUser({
            username: username,
            password: testPassword,
        });

        expect(newUser).toBeDefined();
        expect(newUser.username).toBe(username);
        expect(newUser.id).toBeDefined();
        // The password in the DB should be hashed, not the plain text one
        expect(newUser.password).not.toBe(testPassword);

        // Optionally, verify directly in the database
        const supabase = await getSupabaseClient();
        const { data: dbUser, error } = await supabase
            .from('user')
            .select('id, username')
            .eq('username', username)
            .single();

        expect(error).toBeNull();
        expect(dbUser).toBeDefined();
        expect(dbUser.username).toBe(username);
    });

    it('should throw an error if username already exists', async () => {
        const username = `${testUsernameBase}_exists`;
        createdUsernames.push(username); // Add to cleanup in case first registration succeeds

        // Step 1: Register a user successfully
        await registerUser({
            username: username,
            password: testPassword,
        });

        // Step 2: Attempt to register the same user again
        try {
            await registerUser({
                username: username,
                password: testPassword,
            });
            // If it reaches here, the test failed because no error was thrown
            throw new Error('Test failed: registerUser should have thrown an error for existing username.');
        } catch (error) {
            expect(error.message).toMatch(/Username already exists|Failed to register user: Username already exists/);
        }
    });

    // Add more integration test cases as needed.
    // For example, testing with invalid inputs (though some might be caught before DB interaction).
});