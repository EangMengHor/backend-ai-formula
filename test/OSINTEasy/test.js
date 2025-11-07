/**
 * Comprehensive Test Suite for OSINTEasy
 * 
 * Tests all 4 input types (email, phone, name, username) with real data scenarios
 */

import { OSINTEasy } from './OSINTEasy.js';
import fs from 'fs';
import path from 'path';

// Test configurations
const TEST_CASES = [
    {
        name: 'Email Investigation',
        input: 'test@example.com',
        type: 'email',
        description: 'Test email-based investigation workflow'
    },
    {
        name: 'Phone Investigation',
        input: '+1234567890',
        type: 'phone',
        description: 'Test phone number investigation workflow'
    },
    {
        name: 'Name Investigation',
        input: 'John Smith',
        type: 'name',
        description: 'Test name-based investigation workflow'
    },
    {
        name: 'Username Investigation',
        input: 'johndoe123',
        type: 'username',
        description: 'Test username investigation workflow'
    }
];

// Test with different AI configurations
const AI_CONFIGS = [
    {
        name: 'Full AI (No RAG)',
        config: { useAI: true, useRAG: false, tokenThreshold: 1000000 }
    },
    {
        name: 'Simple (No AI)',
        config: { useAI: false, useRAG: false }
    },
    {
        name: 'RAG Enabled (Low Threshold)',
        config: { useAI: true, useRAG: true, tokenThreshold: 10000 } // Force RAG
    }
];

class OSINTEasyTester {
    constructor() {
        this.results = [];
        this.outputDir = path.join(process.cwd(), 'test', 'OSINTEasy', 'test_results');

        // Create output directory
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    /**
     * Run all tests
     */
    async runAllTests() {
        console.log('\n' + '='.repeat(80));
        console.log('🧪 OSINT EASY - COMPREHENSIVE TEST SUITE');
        console.log('='.repeat(80));
        console.log(`\nTesting ${TEST_CASES.length} input types × ${AI_CONFIGS.length} configurations`);
        console.log(`Total tests: ${TEST_CASES.length * AI_CONFIGS.length}\n`);

        const startTime = Date.now();

        // Test each input type with each configuration
        for (const testCase of TEST_CASES) {
            console.log('\n' + '━'.repeat(80));
            console.log(`📋 ${testCase.name.toUpperCase()}`);
            console.log('━'.repeat(80));
            console.log(`Description: ${testCase.description}`);
            console.log(`Input: ${testCase.input}`);
            console.log(`Type: ${testCase.type}\n`);

            for (const aiConfig of AI_CONFIGS) {
                await this.runTest(testCase, aiConfig);
            }
        }

        const totalTime = Date.now() - startTime;

        // Generate summary report
        this.generateSummaryReport(totalTime);

        console.log('\n' + '='.repeat(80));
        console.log('✨ ALL TESTS COMPLETED');
        console.log('='.repeat(80));
        console.log(`\nTotal time: ${(totalTime / 1000).toFixed(2)}s`);
        console.log(`Results saved to: ${this.outputDir}\n`);
    }

    /**
     * Run a single test
     */
    async runTest(testCase, aiConfig) {
        console.log(`\n   🔬 Testing with: ${aiConfig.name}`);
        console.log('   ' + '-'.repeat(70));

        const testStartTime = Date.now();
        let result = {
            test_name: testCase.name,
            input: testCase.input,
            type: testCase.type,
            ai_config: aiConfig.name,
            success: false,
            error: null,
            duration_ms: 0,
            output: null,
            validation: {
                has_data: false,
                topics_present: [],
                data_quality: 'unknown'
            }
        };

        try {
            // Create OSINTEasy instance with specific config
            const osint = new OSINTEasy(aiConfig.config);

            // Run investigation
            const output = await osint.investigate(testCase.input, testCase.type);

            result.success = output.success;
            result.duration_ms = Date.now() - testStartTime;
            result.output = output;

            // Validate output
            result.validation = this.validateOutput(output);

            // Log results
            this.logTestResult(result);

            // Save detailed output to file
            this.saveTestOutput(testCase, aiConfig, output);

        } catch (error) {
            result.success = false;
            result.error = error.message;
            result.duration_ms = Date.now() - testStartTime;
            console.log(`   ❌ Test failed: ${error.message}`);
        }

        this.results.push(result);
    }

    /**
     * Validate output structure and data quality
     */
    validateOutput(output) {
        const validation = {
            has_data: false,
            topics_present: [],
            data_quality: 'poor',
            issues: []
        };

        if (!output.success) {
            validation.issues.push('Investigation failed');
            return validation;
        }

        // Check if intelligence data exists
        if (!output.intelligence) {
            validation.issues.push('No intelligence data');
            return validation;
        }

        // Check each topic
        const topics = ['identity', 'contacts', 'professional', 'digital_footprint', 'breaches', 'locations', 'relationships'];

        for (const topic of topics) {
            if (output.intelligence[topic]) {
                validation.topics_present.push(topic);

                // Check if topic has actual data (not just empty arrays)
                const topicData = output.intelligence[topic];
                const hasData = Object.keys(topicData).some(key => {
                    if (key === 'summary') return false;
                    const value = topicData[key];
                    return Array.isArray(value) && value.length > 0;
                });

                if (hasData) {
                    validation.has_data = true;
                }
            }
        }

        // Check data counts
        const totalDataPoints = Object.values(output.data_counts || {}).reduce((a, b) => a + b, 0);

        if (totalDataPoints === 0) {
            validation.data_quality = 'no_data';
        } else if (totalDataPoints < 5) {
            validation.data_quality = 'minimal';
        } else if (totalDataPoints < 20) {
            validation.data_quality = 'moderate';
        } else if (totalDataPoints < 50) {
            validation.data_quality = 'good';
        } else {
            validation.data_quality = 'excellent';
        }

        return validation;
    }

    /**
     * Log test result to console
     */
    logTestResult(result) {
        if (result.success) {
            console.log(`   ✅ Success`);
            console.log(`   ⏱️  Duration: ${result.duration_ms}ms`);
            console.log(`   📊 Data Quality: ${result.validation.data_quality}`);
            console.log(`   📁 Topics Found: ${result.validation.topics_present.length}/${7}`);

            if (result.output?.data_counts) {
                const counts = result.output.data_counts;
                console.log(`   📈 Data Points: ${Object.values(counts).reduce((a, b) => a + b, 0)}`);
                console.log(`      • Emails: ${counts.emails}`);
                console.log(`      • Phones: ${counts.phones}`);
                console.log(`      • Names: ${counts.names}`);
                console.log(`      • Usernames: ${counts.usernames}`);
            }
        } else {
            console.log(`   ❌ Failed: ${result.error || 'Unknown error'}`);
        }
    }

    /**
     * Save detailed test output to JSON file
     */
    saveTestOutput(testCase, aiConfig, output) {
        const fileName = `${testCase.type}_${aiConfig.name.toLowerCase().replace(/\s+/g, '_')}.json`;
        const filePath = path.join(this.outputDir, fileName);

        fs.writeFileSync(filePath, JSON.stringify(output, null, 2));
        console.log(`   💾 Saved: ${fileName}`);
    }

    /**
     * Generate summary report
     */
    generateSummaryReport(totalTime) {
        const summary = {
            test_run_date: new Date().toISOString(),
            total_duration_ms: totalTime,
            total_tests: this.results.length,
            successful_tests: this.results.filter(r => r.success).length,
            failed_tests: this.results.filter(r => !r.success).length,
            success_rate: ((this.results.filter(r => r.success).length / this.results.length) * 100).toFixed(2) + '%',
            results_by_input_type: {},
            results_by_ai_config: {},
            data_quality_distribution: {},
            detailed_results: this.results
        };

        // Group by input type
        for (const testCase of TEST_CASES) {
            const typeResults = this.results.filter(r => r.type === testCase.type);
            summary.results_by_input_type[testCase.type] = {
                total: typeResults.length,
                successful: typeResults.filter(r => r.success).length,
                failed: typeResults.filter(r => !r.success).length,
                avg_duration_ms: Math.round(
                    typeResults.reduce((sum, r) => sum + r.duration_ms, 0) / typeResults.length
                )
            };
        }

        // Group by AI config
        for (const aiConfig of AI_CONFIGS) {
            const configResults = this.results.filter(r => r.ai_config === aiConfig.name);
            summary.results_by_ai_config[aiConfig.name] = {
                total: configResults.length,
                successful: configResults.filter(r => r.success).length,
                failed: configResults.filter(r => !r.success).length,
                avg_duration_ms: Math.round(
                    configResults.reduce((sum, r) => sum + r.duration_ms, 0) / configResults.length
                )
            };
        }

        // Data quality distribution
        const qualityLevels = ['no_data', 'minimal', 'moderate', 'good', 'excellent'];
        for (const level of qualityLevels) {
            summary.data_quality_distribution[level] = this.results.filter(
                r => r.validation.data_quality === level
            ).length;
        }

        // Save summary
        const summaryPath = path.join(this.outputDir, 'TEST_SUMMARY.json');
        fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

        // Generate markdown report
        this.generateMarkdownReport(summary);

        console.log('\n📊 SUMMARY REPORT');
        console.log('━'.repeat(80));
        console.log(`Total Tests: ${summary.total_tests}`);
        console.log(`Successful: ${summary.successful_tests} (${summary.success_rate})`);
        console.log(`Failed: ${summary.failed_tests}`);
        console.log(`\nAverage Duration by Input Type:`);
        Object.entries(summary.results_by_input_type).forEach(([type, stats]) => {
            console.log(`  ${type}: ${stats.avg_duration_ms}ms (${stats.successful}/${stats.total} passed)`);
        });
        console.log(`\nData Quality Distribution:`);
        Object.entries(summary.data_quality_distribution).forEach(([quality, count]) => {
            console.log(`  ${quality}: ${count}`);
        });
    }

    /**
     * Generate markdown report
     */
    generateMarkdownReport(summary) {
        const md = `# OSINTEasy Test Report

**Date:** ${new Date(summary.test_run_date).toLocaleString()}
**Total Duration:** ${(summary.total_duration_ms / 1000).toFixed(2)}s

## Overview

- **Total Tests:** ${summary.total_tests}
- **Successful:** ${summary.successful_tests} (${summary.success_rate})
- **Failed:** ${summary.failed_tests}

## Results by Input Type

| Input Type | Total | Passed | Failed | Avg Duration |
|------------|-------|--------|--------|--------------|
${Object.entries(summary.results_by_input_type).map(([type, stats]) =>
            `| ${type} | ${stats.total} | ${stats.successful} | ${stats.failed} | ${stats.avg_duration_ms}ms |`
        ).join('\n')}

## Results by AI Configuration

| Configuration | Total | Passed | Failed | Avg Duration |
|---------------|-------|--------|--------|--------------|
${Object.entries(summary.results_by_ai_config).map(([config, stats]) =>
            `| ${config} | ${stats.total} | ${stats.successful} | ${stats.failed} | ${stats.avg_duration_ms}ms |`
        ).join('\n')}

## Data Quality Distribution

| Quality Level | Count |
|--------------|-------|
${Object.entries(summary.data_quality_distribution).map(([quality, count]) =>
            `| ${quality} | ${count} |`
        ).join('\n')}

## Detailed Results

${this.results.map(r => `
### ${r.test_name} - ${r.ai_config}

- **Input:** \`${r.input}\`
- **Type:** ${r.type}
- **Status:** ${r.success ? '✅ Success' : '❌ Failed'}
- **Duration:** ${r.duration_ms}ms
- **Data Quality:** ${r.validation.data_quality}
- **Topics Found:** ${r.validation.topics_present.join(', ') || 'None'}
${r.error ? `- **Error:** ${r.error}` : ''}
`).join('\n')}
`;

        const mdPath = path.join(this.outputDir, 'TEST_REPORT.md');
        fs.writeFileSync(mdPath, md);
    }
}

// Run tests
async function main() {
    const tester = new OSINTEasyTester();
    await tester.runAllTests();
}

main().catch(console.error);
