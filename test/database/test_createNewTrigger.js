import { saveWorkflow } from "../../src/db/services/trigger/saveWorkflow.js"

// Test function to run all test cases
async function runTests() {
    console.log("🚀 Starting Trigger Tests...\n");

    // Test 1: Conditional Trigger
    await testConditionalTrigger();

    // Test 2: Unconditional Trigger with Daily frequency
    await testUnconditionalTriggerDaily();

    // Test 3: Unconditional Trigger with Weekly frequency
    await testUnconditionalTriggerWeekly();

    // Test 4: Unconditional Trigger with Monthly frequency
    await testUnconditionalTriggerMonthly();

    await testManualTrigger();
    // Test 5: Error handling test
    await testErrorHandling();

    console.log("\n✅ All tests completed!");
}

// Test Case 1: Conditional Trigger
async function testConditionalTrigger() {
    try {
        console.log("📋 Test 1: Testing Conditional Trigger");

        const data = await saveWorkflow({
            name: "Conditional Email Alert",
            type: "conditional",
            outputFormat: "json",
            prompt: "Send alert when conditions are met",
            workflow: {
                conditions: ["price > 100", "volume > 1000"],
                actions: ["send_email", "log_event"]
            }
        });

        console.log("✅ Conditional trigger created successfully:");
        console.log(JSON.stringify(data, null, 2));
        console.log("");

    } catch (error) {
        console.error("❌ Conditional trigger test failed:", error.message);
        console.log("");
    }
}

// Test Case 2: Unconditional Trigger - Daily
async function testUnconditionalTriggerDaily() {
    try {
        console.log("📋 Test 2: Testing Unconditional Trigger (Daily)");

        const data = await saveWorkflow({
            name: "Daily Report Generator",
            type: "unconditional",
            outputFormat: "pdf",
            prompt: "Generate daily performance report",
            frequency: "daily",
            times: ["09:00:00", "17:00:00"],
            weekDays: null,
            monthDays: null,
            timezone: "UTC"
        });

        console.log("✅ Daily unconditional trigger created successfully:");
        console.log(JSON.stringify(data, null, 2));
        console.log("");

    } catch (error) {
        console.error("❌ Daily unconditional trigger test failed:", error.message);
        console.log("");
    }
}

// Test Case 3: Unconditional Trigger - Weekly
async function testUnconditionalTriggerWeekly() {
    try {
        console.log("📋 Test 3: Testing Unconditional Trigger (Weekly)");

        const data = await saveWorkflow({
            name: "Weekly Summary",
            type: "unconditional",
            outputFormat: "excel",
            prompt: "Generate weekly analytics summary",
            frequency: "weekly",
            times: ["10:30:00"],
            weekDays: [1, 3, 5], // Monday, Wednesday, Friday
            monthDays: null,
            timezone: "America/New_York"
        });

        console.log("✅ Weekly unconditional trigger created successfully:");
        console.log(JSON.stringify(data, null, 2));
        console.log("");

    } catch (error) {
        console.error("❌ Weekly unconditional trigger test failed:", error.message);
        console.log("");
    }
}

// Test Case 4: Unconditional Trigger - Monthly
async function testUnconditionalTriggerMonthly() {
    try {
        console.log("📋 Test 4: Testing Unconditional Trigger (Monthly)");

        const data = await saveWorkflow({
            name: "Monthly Financial Report",
            type: "unconditional",
            outputFormat: "json",
            prompt: "Generate comprehensive monthly financial analysis",
            frequency: "monthly",
            times: ["08:00:00"],
            weekDays: null,
            monthDays: [1, 15], // 1st and 15th of each month
            timezone: "Europe/London"
        });

        console.log("✅ Monthly unconditional trigger created successfully:");
        console.log(JSON.stringify(data, null, 2));
        console.log("");

    } catch (error) {
        console.error("❌ Monthly unconditional trigger test failed:", error.message);
        console.log("");
    }
}

// Test Case 5: Error Handling
async function testErrorHandling() {
    try {
        console.log("📋 Test 5: Testing Error Handling (Missing required fields)");

        // This should fail due to missing required fields
        const data = await saveWorkflow({
            name: "", // Empty name should cause error
            type: "conditional",
            // Missing outputFormat and prompt
        });

        console.log("❌ Error handling test failed - should have thrown an error");
        console.log("");

    } catch (error) {
        console.log("✅ Error handling test passed - correctly caught error:");
        console.log("Error:", error.message);
        console.log("");
    }
}

// Run all tests
runTests().catch(console.error);