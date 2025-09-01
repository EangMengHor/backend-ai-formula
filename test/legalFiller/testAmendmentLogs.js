// Comprehensive test file for amendmentLogs function
// Tests all cases: createNew, appendToLogs, update, and error handling

console.log("🚀 Starting Amendment Logs Function Tests");
console.log("==========================================\n");

// Test utilities
function generateUniqueSessionId() {
    return `test_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function createTestData(overrides = {}) {
    return {
        sessionId: generateUniqueSessionId(),
        isAmendment: false,
        formFillingLogs: [
            {
                timestamp: new Date().toISOString(),
                action: "form_filled",
                field: "test_field",
                value: "test_value"
            }
        ],
        amendmentDocumentFilePath: "/test/path/document.pdf",
        isError: false,
        errorMessage: "",
        ...overrides
    };
}

// Test case tracker
let testsPassed = 0;
let testsFailed = 0;
let testResults = [];

function logTest(testName, success, message, result = null) {
    const status = success ? "✅ PASS" : "❌ FAIL";
    console.log(`${status}: ${testName}`);
    if (message) console.log(`   ${message}`);
    if (result && typeof result === 'object') {
        console.log(`   Result:`, JSON.stringify(result, null, 2));
    }

    testResults.push({ testName, success, message, result });
    if (success) testsPassed++;
    else testsFailed++;
    console.log("---");
}

// Import the function with error handling
let amendmentLogs;
try {
    console.log("Importing amendmentLogs function...");
    const module = await import("../../src/db/services/MTR/amendmentLifecycleLogging/amendmentLog.js");
    amendmentLogs = module.amendmentLogs;
    console.log("✅ Successfully imported amendmentLogs function");
} catch (error) {
    console.error("❌ Failed to import amendmentLogs function:", error.message);
    process.exit(1);
}

// Test Database Connection
async function testDatabaseConnection() {
    try {
        console.log("Testing database connection...");

        // Try to import database connection
        const { getSupabaseClient } = await import("../../src/db/connectdb.db.js");
        const client = await getSupabaseClient();

        if (client) {
            console.log("✅ Database connection successful");
            return true;
        } else {
            console.log("❌ Database connection failed - no client returned");
            return false;
        }
    } catch (error) {
        console.error("❌ Database connection error:", error.message);
        return false;
    }
}

// Test Case 1: Create New Amendment Log
async function testCreateNewLog() {
    try {
        const testData = createTestData();

        const result = await amendmentLogs({
            inputData: testData,
            options: { createNew: true, appendToLogs: false }
        });

        if (result && result.sessionId === testData.sessionId) {
            logTest("Create New Log", true, "Successfully created new amendment log", result);
            return result;
        } else {
            logTest("Create New Log", false, "Failed to create new log or invalid response", result);
            return null;
        }
    } catch (error) {
        logTest("Create New Log", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 2: Create New Log with Amendment = true
async function testCreateNewAmendmentLog() {
    try {
        const testData = createTestData({
            isAmendment: true,
            formFillingLogs: [
                {
                    timestamp: new Date().toISOString(),
                    action: "amendment_started",
                    field: "income_line_1",
                    oldValue: "50000",
                    newValue: "55000"
                }
            ]
        });

        const result = await amendmentLogs({
            inputData: testData,
            options: { createNew: true, appendToLogs: false }
        });

        if (result && result.isAmendment === true) {
            logTest("Create New Amendment Log", true, "Successfully created amendment log", result);
            return result;
        } else {
            logTest("Create New Amendment Log", false, "Failed to create amendment log", result);
            return null;
        }
    } catch (error) {
        logTest("Create New Amendment Log", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 3: Create New Log with Error State
async function testCreateNewErrorLog() {
    try {
        const testData = createTestData({
            isError: true,
            errorMessage: "Test error occurred during form processing",
            formFillingLogs: [
                {
                    timestamp: new Date().toISOString(),
                    action: "error_occurred",
                    error: "Validation failed"
                }
            ]
        });

        const result = await amendmentLogs({
            inputData: testData,
            options: { createNew: true, appendToLogs: false }
        });

        if (result && result.isError === true && result.errorMessage === testData.errorMessage) {
            logTest("Create New Error Log", true, "Successfully created error log", result);
            return result;
        } else {
            logTest("Create New Error Log", false, "Failed to create error log", result);
            return null;
        }
    } catch (error) {
        logTest("Create New Error Log", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 4: Append to Existing Log
async function testAppendToExistingLog() {
    try {
        // First create a log
        const initialData = createTestData();
        const createdLog = await amendmentLogs({
            inputData: initialData,
            options: { createNew: true, appendToLogs: false }
        });

        if (!createdLog) {
            logTest("Append to Existing Log", false, "Failed to create initial log for append test");
            return null;
        }

        // Then append to it
        const appendData = {
            sessionId: initialData.sessionId,
            formFillingLogs: [
                {
                    timestamp: new Date().toISOString(),
                    action: "field_updated",
                    field: "additional_field",
                    value: "additional_value"
                }
            ]
        };

        const result = await amendmentLogs({
            inputData: appendData,
            options: { createNew: false, appendToLogs: true }
        });

        if (result && result.formFillingLogs && result.formFillingLogs.length > initialData.formFillingLogs.length) {
            logTest("Append to Existing Log", true, "Successfully appended to existing log", result);
            return result;
        } else {
            logTest("Append to Existing Log", false, "Failed to append to existing log", result);
            return null;
        }
    } catch (error) {
        logTest("Append to Existing Log", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 5: Append without Session ID (Should Fail)
async function testAppendWithoutSessionId() {
    try {
        const result = await amendmentLogs({
            inputData: {
                formFillingLogs: [{ action: "test" }]
            },
            options: { createNew: false, appendToLogs: true }
        });

        logTest("Append without Session ID", false, "Should have thrown error but didn't", result);
        return null;
    } catch (error) {
        if (error.message.includes("No sessionId provided")) {
            logTest("Append without Session ID", true, "Correctly threw error for missing sessionId", { error: error.message });
            return true;
        } else {
            logTest("Append without Session ID", false, `Unexpected error: ${error.message}`, { error: error.message });
            return null;
        }
    }
}

// Test Case 6: Update Existing Log
async function testUpdateExistingLog() {
    try {
        // First create a log
        const initialData = createTestData();
        const createdLog = await amendmentLogs({
            inputData: initialData,
            options: { createNew: true, appendToLogs: false }
        });

        if (!createdLog) {
            logTest("Update Existing Log", false, "Failed to create initial log for update test");
            return null;
        }

        // Then update it
        const updateData = {
            sessionId: initialData.sessionId,
            isAmendment: true,
            formFillingLogs: [
                {
                    timestamp: new Date().toISOString(),
                    action: "form_completed",
                    status: "success"
                }
            ],
            amendmentDocumentFilePath: "/updated/path/document.pdf",
            isError: false,
            errorMessage: ""
        };

        const result = await amendmentLogs({
            inputData: updateData,
            options: { createNew: false, appendToLogs: false }
        });

        if (result && result.isAmendment === true && result.amendmentDocumentFilePath === updateData.amendmentDocumentFilePath) {
            logTest("Update Existing Log", true, "Successfully updated existing log", result);
            return result;
        } else {
            logTest("Update Existing Log", false, "Failed to update existing log", result);
            return null;
        }
    } catch (error) {
        logTest("Update Existing Log", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 7: Update with Error State
async function testUpdateWithErrorState() {
    try {
        // First create a log
        const initialData = createTestData();
        const createdLog = await amendmentLogs({
            inputData: initialData,
            options: { createNew: true, appendToLogs: false }
        });

        if (!createdLog) {
            logTest("Update with Error State", false, "Failed to create initial log for error update test");
            return null;
        }

        // Then update it with error
        const errorUpdateData = {
            sessionId: initialData.sessionId,
            isAmendment: false,
            formFillingLogs: [
                {
                    timestamp: new Date().toISOString(),
                    action: "processing_failed",
                    error: "Database connection timeout"
                }
            ],
            amendmentDocumentFilePath: "",
            isError: true,
            errorMessage: "Processing failed due to database timeout"
        };

        const result = await amendmentLogs({
            inputData: errorUpdateData,
            options: { createNew: false, appendToLogs: false }
        });

        if (result && result.isError === true && result.errorMessage === errorUpdateData.errorMessage) {
            logTest("Update with Error State", true, "Successfully updated log with error state", result);
            return result;
        } else {
            logTest("Update with Error State", false, "Failed to update log with error state", result);
            return null;
        }
    } catch (error) {
        logTest("Update with Error State", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 8: Test with Empty Form Filling Logs
async function testWithEmptyFormFillingLogs() {
    try {
        const testData = createTestData({
            formFillingLogs: []
        });

        const result = await amendmentLogs({
            inputData: testData,
            options: { createNew: true, appendToLogs: false }
        });

        if (result && Array.isArray(result.formFillingLogs) && result.formFillingLogs.length === 0) {
            logTest("Empty Form Filling Logs", true, "Successfully handled empty form filling logs", result);
            return result;
        } else {
            logTest("Empty Form Filling Logs", false, "Failed to handle empty form filling logs", result);
            return null;
        }
    } catch (error) {
        logTest("Empty Form Filling Logs", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 9: Test with Complex Form Filling Logs
async function testWithComplexFormFillingLogs() {
    try {
        const complexLogs = [
            {
                timestamp: new Date().toISOString(),
                action: "form_started",
                formType: "1040X",
                userId: "user123"
            },
            {
                timestamp: new Date().toISOString(),
                action: "field_filled",
                field: "taxpayer_name",
                value: "John Doe",
                validation: "passed"
            },
            {
                timestamp: new Date().toISOString(),
                action: "field_filled",
                field: "ssn",
                value: "***-**-1234",
                validation: "passed",
                encrypted: true
            },
            {
                timestamp: new Date().toISOString(),
                action: "calculation_performed",
                field: "tax_owed",
                oldValue: 5000,
                newValue: 4500,
                reason: "additional_deduction"
            },
            {
                timestamp: new Date().toISOString(),
                action: "validation_run",
                status: "success",
                errors: [],
                warnings: ["Review dependent information"]
            }
        ];

        const testData = createTestData({
            formFillingLogs: complexLogs,
            isAmendment: true
        });

        const result = await amendmentLogs({
            inputData: testData,
            options: { createNew: true, appendToLogs: false }
        });

        if (result && result.formFillingLogs && result.formFillingLogs.length === complexLogs.length) {
            logTest("Complex Form Filling Logs", true, "Successfully handled complex form filling logs", result);
            return result;
        } else {
            logTest("Complex Form Filling Logs", false, "Failed to handle complex form filling logs", result);
            return null;
        }
    } catch (error) {
        logTest("Complex Form Filling Logs", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Test Case 10: Test Default Values
async function testDefaultValues() {
    try {
        // Test with minimal data
        const result = await amendmentLogs({
            inputData: {
                sessionId: generateUniqueSessionId()
            },
            options: { createNew: true }
        });

        if (result &&
            result.isAmendment === false &&
            Array.isArray(result.formFillingLogs) &&
            result.amendmentDocumentFilePath === "" &&
            result.isError === false &&
            result.errorMessage === "") {
            logTest("Default Values", true, "Successfully applied default values", result);
            return result;
        } else {
            logTest("Default Values", false, "Failed to apply default values correctly", result);
            return null;
        }
    } catch (error) {
        logTest("Default Values", false, `Error: ${error.message}`, { error: error.message });
        return null;
    }
}

// Main test runner
async function runAllTests() {
    console.log("\n� Pre-flight checks...");

    // Test database connection first
    const dbConnected = await testDatabaseConnection();
    if (!dbConnected) {
        console.log("❌ Database connection failed. Skipping database-dependent tests.");
        console.log("📝 Note: Ensure your Supabase environment variables are set correctly.");
        return {
            passed: 0,
            failed: 1,
            total: 1,
            successRate: 0,
            results: [{ testName: "Database Connection", success: false, message: "Connection failed" }]
        };
    }

    console.log("\n🚀 Running Amendment Logs Function Tests");
    console.log("==========================================\n");

    // Run all test cases with timeout protection
    const testFunctions = [
        testCreateNewLog,
        testCreateNewAmendmentLog,
        testCreateNewErrorLog,
        testAppendToExistingLog,
        testAppendWithoutSessionId,
        testUpdateExistingLog,
        testUpdateWithErrorState,
        testWithEmptyFormFillingLogs,
        testWithComplexFormFillingLogs,
        testDefaultValues
    ];

    for (const testFn of testFunctions) {
        try {
            console.log(`Running ${testFn.name}...`);
            await Promise.race([
                testFn(),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Test timeout after 30 seconds')), 30000)
                )
            ]);
        } catch (error) {
            logTest(testFn.name, false, `Test failed or timed out: ${error.message}`);
        }
    }

    // Print summary
    console.log("\n==========================================");
    console.log("🎯 TEST SUMMARY");
    console.log("==========================================");
    console.log(`✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log(`📊 Total Tests: ${testsPassed + testsFailed}`);
    console.log(`🎭 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);

    if (testsFailed > 0) {
        console.log("\n❌ FAILED TESTS:");
        testResults.filter(t => !t.success).forEach(test => {
            console.log(`   - ${test.testName}: ${test.message}`);
        });
    }

    console.log("\n🏁 Testing Complete!");

    return {
        passed: testsPassed,
        failed: testsFailed,
        total: testsPassed + testsFailed,
        successRate: (testsPassed / (testsPassed + testsFailed)) * 100,
        results: testResults
    };
}

// Export for use as module

// Run tests if this file is executed directly
console.log("🎯 Starting test execution...");
runAllTests()
    .then((summary) => {
        console.log("\n✨ Test execution completed!");
        process.exit(summary.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
        console.error("\n💥 Test execution failed:", error);
        process.exit(1);
    });
