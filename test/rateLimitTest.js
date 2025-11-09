/**
 * Rate Limit Testing Script
 * 
 * This script tests the rate limiting implementation for MTR endpoints.
 * Run with: node test/rateLimitTest.js
 */

import axios from 'axios';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

// Helper function to make requests
async function makeRequests(endpoint, method = 'GET', count = 10, data = null) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${method} ${endpoint}`);
    console.log(`Making ${count} requests...`);
    console.log('='.repeat(60));

    const results = {
        success: 0,
        rateLimited: 0,
        errors: 0
    };

    for (let i = 1; i <= count; i++) {
        try {
            const config = {
                method,
                url: `${BASE_URL}${endpoint}`,
                ...(data && { data }),
                validateStatus: () => true // Don't throw on any status
            };

            const response = await axios(config);

            if (response.status === 200 || response.status === 201) {
                results.success++;
                console.log(`✅ Request ${i}: SUCCESS (${response.status})`);
            } else if (response.status === 429) {
                results.rateLimited++;
                console.log(`⛔ Request ${i}: RATE LIMITED (429)`);
                console.log(`   Headers:`, {
                    limit: response.headers['ratelimit-limit'],
                    remaining: response.headers['ratelimit-remaining'],
                    reset: response.headers['ratelimit-reset']
                });
            } else {
                results.errors++;
                console.log(`❌ Request ${i}: ERROR (${response.status})`);
            }

            // Small delay between requests
            await new Promise(resolve => setTimeout(resolve, 100));

        } catch (error) {
            results.errors++;
            console.log(`❌ Request ${i}: EXCEPTION - ${error.message}`);
        }
    }

    console.log('\n' + '-'.repeat(60));
    console.log('Results Summary:');
    console.log(`  ✅ Successful: ${results.success}`);
    console.log(`  ⛔ Rate Limited: ${results.rateLimited}`);
    console.log(`  ❌ Errors: ${results.errors}`);
    console.log('-'.repeat(60));

    return results;
}

// Test functions
async function testApiKeyValidation() {
    return await makeRequests(
        '/api/mtr/validate-api-key',
        'POST',
        70, // Should hit 60/min limit
        { apiKey: 'test-key' }
    );
}

async function testOTPVerification() {
    return await makeRequests(
        '/api/mtr/verify-otp',
        'POST',
        8, // Should hit 5/min limit
        { otp: '123456' }
    );
}

async function testSignIn() {
    return await makeRequests(
        '/api/mtr/sign-in',
        'POST',
        35, // Should hit 30/min limit
        { email: 'test@example.com', password: 'password' }
    );
}

async function testRegisterAccount() {
    return await makeRequests(
        '/api/mtr/register-new-account',
        'POST',
        25, // Should hit 20/min limit
        { email: 'test@example.com', password: 'password' }
    );
}

async function testRefreshToken() {
    return await makeRequests(
        '/api/mtr/refresh-access-token',
        'POST',
        65, // Should hit 60/min limit
        { refreshToken: 'test-token' }
    );
}

async function testChatbot() {
    return await makeRequests(
        '/api/mtr/mtr-chatbot',
        'POST',
        20, // Should hit 15/min limit
        { message: 'Hello' }
    );
}

async function testAmendmentJob() {
    return await makeRequests(
        '/api/mtr/getAmendmentJob',
        'POST',
        15, // Should hit 10/min limit
        { taxYear: 2024 }
    );
}

async function testActivateAmendment() {
    return await makeRequests(
        '/api/mtr/activateAmendment',
        'POST',
        8, // Should hit 5/min limit
        { amendmentId: '123' }
    );
}

// Main test runner
async function runTests() {
    console.log('\n🚀 Starting Rate Limit Tests...\n');
    console.log(`Base URL: ${BASE_URL}`);
    console.log(`Timestamp: ${new Date().toISOString()}\n`);

    const tests = [
        { name: 'OTP Verification (5/min)', fn: testOTPVerification, expectedLimit: 5 },
        { name: 'Activate Amendment (5/min)', fn: testActivateAmendment, expectedLimit: 5 },
        { name: 'Amendment Job (10/min)', fn: testAmendmentJob, expectedLimit: 10 },
        { name: 'Chatbot (15/min)', fn: testChatbot, expectedLimit: 15 },
        { name: 'Register Account (20/min)', fn: testRegisterAccount, expectedLimit: 20 },
        { name: 'Sign In (30/min)', fn: testSignIn, expectedLimit: 30 },
        { name: 'API Key Validation (60/min)', fn: testApiKeyValidation, expectedLimit: 60 },
        { name: 'Refresh Token (60/min)', fn: testRefreshToken, expectedLimit: 60 },
    ];

    const results = [];

    for (const test of tests) {
        console.log(`\n\n📝 Test: ${test.name}`);

        try {
            const result = await test.fn();
            results.push({
                name: test.name,
                expectedLimit: test.expectedLimit,
                ...result,
                passed: result.rateLimited > 0 // Should have some rate limited requests
            });
        } catch (error) {
            console.error(`\n❌ Test failed with exception: ${error.message}`);
            results.push({
                name: test.name,
                expectedLimit: test.expectedLimit,
                passed: false,
                error: error.message
            });
        }

        // Wait between tests to allow rate limits to reset
        console.log('\n⏳ Waiting 5 seconds before next test...');
        await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Final summary
    console.log('\n\n' + '='.repeat(60));
    console.log('FINAL TEST SUMMARY');
    console.log('='.repeat(60));

    results.forEach(result => {
        const status = result.passed ? '✅ PASS' : '❌ FAIL';
        console.log(`\n${status} - ${result.name}`);
        if (!result.error) {
            console.log(`  Expected Limit: ${result.expectedLimit}/min`);
            console.log(`  Success: ${result.success}, Rate Limited: ${result.rateLimited}, Errors: ${result.errors}`);
        } else {
            console.log(`  Error: ${result.error}`);
        }
    });

    const totalPassed = results.filter(r => r.passed).length;
    const totalTests = results.length;

    console.log('\n' + '='.repeat(60));
    console.log(`Tests Passed: ${totalPassed}/${totalTests}`);
    console.log('='.repeat(60) + '\n');
}

// Run tests
runTests().catch(console.error);
