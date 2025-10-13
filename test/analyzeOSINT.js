/**
 * OSINT Test Results Analyzer
 * Analyzes test results and generates reports
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const resultsDir = path.join(__dirname, 'osint_results');

// Check if results directory exists
if (!fs.existsSync(resultsDir)) {
    console.error(`❌ Results directory not found: ${resultsDir}`);
    console.log(`\n💡 Run the tests first: node test/OSINT.js`);
    process.exit(1);
}

// Load summary
const summaryPath = path.join(resultsDir, 'FINAL_SUMMARY.json');
if (!fs.existsSync(summaryPath)) {
    console.error(`❌ FINAL_SUMMARY.json not found`);
    console.log(`\n💡 Run the tests first: node test/OSINT.js`);
    process.exit(1);
}

const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));

console.log(`\n${'='.repeat(70)}`);
console.log(`  📊 OSINT TEST RESULTS ANALYSIS`);
console.log(`${'='.repeat(70)}\n`);

// 1. Overall Statistics
console.log(`📈 OVERALL STATISTICS`);
console.log(`${'─'.repeat(70)}`);
console.log(`  Start Time: ${summary.startTime}`);
console.log(`  End Time: ${summary.endTime}`);
console.log(`  Total Duration: ${summary.totalDurationFormatted}`);
console.log(`  Average Duration: ${summary.averageDuration}`);
console.log(`  Total Tests: ${summary.totalTests}`);
console.log(`  ✅ Passed: ${summary.passedTests} (${((summary.passedTests / summary.totalTests) * 100).toFixed(2)}%)`);
console.log(`  ❌ Failed: ${summary.failedTests} (${((summary.failedTests / summary.totalTests) * 100).toFixed(2)}%)`);

// 2. Results by Type
console.log(`\n\n📋 RESULTS BY TYPE`);
console.log(`${'─'.repeat(70)}`);

const typeStats = {};
summary.testResults.forEach(test => {
    if (!typeStats[test.type]) {
        typeStats[test.type] = {
            total: 0,
            passed: 0,
            failed: 0,
            totalRecords: 0,
            totalDuration: 0,
            minDuration: Infinity,
            maxDuration: 0
        };
    }

    const stats = typeStats[test.type];
    stats.total++;
    if (test.success) {
        stats.passed++;
        stats.totalRecords += test.summary?.totalRecordsFound || 0;
    } else {
        stats.failed++;
    }

    stats.totalDuration += test.durationMs || 0;
    stats.minDuration = Math.min(stats.minDuration, test.durationMs || Infinity);
    stats.maxDuration = Math.max(stats.maxDuration, test.durationMs || 0);
});

// Sort by type name
const sortedTypes = Object.keys(typeStats).sort();

sortedTypes.forEach(type => {
    const stats = typeStats[type];
    const successRate = ((stats.passed / stats.total) * 100).toFixed(0);
    const avgDuration = ((stats.totalDuration / stats.total) / 1000).toFixed(2);
    const avgRecords = stats.passed > 0 ? (stats.totalRecords / stats.passed).toFixed(1) : 0;

    console.log(`\n  ${type.toUpperCase()}`);
    console.log(`    Tests: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed} | Success: ${successRate}%`);
    console.log(`    Avg Duration: ${avgDuration}s | Min: ${(stats.minDuration / 1000).toFixed(2)}s | Max: ${(stats.maxDuration / 1000).toFixed(2)}s`);
    console.log(`    Avg Records Found: ${avgRecords}`);
});

// 3. API Coverage
console.log(`\n\n🔌 API COVERAGE`);
console.log(`${'─'.repeat(70)}`);

const apiCoverage = {
    dehashed: { available: 0, null: 0 },
    snov: { available: 0, null: 0 },
    tavily: { available: 0, null: 0 }
};

summary.testResults.forEach(test => {
    if (test.apiResults) {
        ['dehashed', 'snov', 'tavily'].forEach(api => {
            if (test.apiResults[api] === 'available') {
                apiCoverage[api].available++;
            } else {
                apiCoverage[api].null++;
            }
        });
    }
});

Object.keys(apiCoverage).forEach(api => {
    const { available, null: nullCount } = apiCoverage[api];
    const total = available + nullCount;
    const coverage = total > 0 ? ((available / total) * 100).toFixed(1) : 0;
    console.log(`  ${api.padEnd(10)}: ${available}/${total} tests (${coverage}% coverage)`);
});

// 4. Performance Analysis
console.log(`\n\n⚡ PERFORMANCE ANALYSIS`);
console.log(`${'─'.repeat(70)}`);

const durations = summary.testResults
    .filter(t => t.durationMs)
    .map(t => t.durationMs)
    .sort((a, b) => a - b);

if (durations.length > 0) {
    const min = durations[0];
    const max = durations[durations.length - 1];
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    const median = durations[Math.floor(durations.length / 2)];

    console.log(`  Min Response Time: ${(min / 1000).toFixed(2)}s`);
    console.log(`  Max Response Time: ${(max / 1000).toFixed(2)}s`);
    console.log(`  Avg Response Time: ${(avg / 1000).toFixed(2)}s`);
    console.log(`  Median Response Time: ${(median / 1000).toFixed(2)}s`);

    // Performance categories
    const fast = durations.filter(d => d < 3000).length;
    const normal = durations.filter(d => d >= 3000 && d < 5000).length;
    const slow = durations.filter(d => d >= 5000).length;

    console.log(`\n  Performance Distribution:`);
    console.log(`    Fast (< 3s): ${fast} tests (${((fast / durations.length) * 100).toFixed(1)}%)`);
    console.log(`    Normal (3-5s): ${normal} tests (${((normal / durations.length) * 100).toFixed(1)}%)`);
    console.log(`    Slow (> 5s): ${slow} tests (${((slow / durations.length) * 100).toFixed(1)}%)`);
}

// 5. Data Collection Analysis
console.log(`\n\n📦 DATA COLLECTION ANALYSIS`);
console.log(`${'─'.repeat(70)}`);

const totalData = {
    emails: 0,
    names: 0,
    phones: 0,
    domains: 0,
    companies: 0
};

summary.testResults.forEach(test => {
    if (test.aggregatedCounts) {
        totalData.emails += test.aggregatedCounts.emails || 0;
        totalData.names += test.aggregatedCounts.names || 0;
        totalData.phones += test.aggregatedCounts.phones || 0;
        totalData.domains += test.aggregatedCounts.domains || 0;
        totalData.companies += test.aggregatedCounts.companies || 0;
    }
});

console.log(`  Total Emails Found: ${totalData.emails}`);
console.log(`  Total Names Found: ${totalData.names}`);
console.log(`  Total Phones Found: ${totalData.phones}`);
console.log(`  Total Domains Found: ${totalData.domains}`);
console.log(`  Total Companies Found: ${totalData.companies}`);
console.log(`  Total Data Points: ${Object.values(totalData).reduce((a, b) => a + b, 0)}`);

// 6. Failed Tests Analysis
if (summary.failedTests > 0) {
    console.log(`\n\n❌ FAILED TESTS ANALYSIS`);
    console.log(`${'─'.repeat(70)}`);

    const failedTests = summary.testResults.filter(t => !t.success);

    console.log(`  Total Failed: ${failedTests.length}`);
    console.log(`\n  Failed Test Details:`);

    failedTests.forEach((test, index) => {
        console.log(`\n  ${index + 1}. ${test.testName}`);
        console.log(`     Type: ${test.type} | Query: ${test.query}`);
        console.log(`     Error: ${test.error || 'Unknown error'}`);
    });
}

// 7. Top Performers
console.log(`\n\n🏆 TOP PERFORMING QUERIES`);
console.log(`${'─'.repeat(70)}`);

const topByRecords = summary.testResults
    .filter(t => t.success && t.summary?.totalRecordsFound > 0)
    .sort((a, b) => (b.summary?.totalRecordsFound || 0) - (a.summary?.totalRecordsFound || 0))
    .slice(0, 5);

console.log(`\n  By Records Found:`);
topByRecords.forEach((test, index) => {
    console.log(`    ${index + 1}. ${test.query.padEnd(30)} | ${test.summary.totalRecordsFound} records | ${test.duration}`);
});

const topBySpeed = summary.testResults
    .filter(t => t.success)
    .sort((a, b) => (a.durationMs || 0) - (b.durationMs || 0))
    .slice(0, 5);

console.log(`\n  By Speed:`);
topBySpeed.forEach((test, index) => {
    console.log(`    ${index + 1}. ${test.query.padEnd(30)} | ${test.duration}`);
});

// 8. Recommendations
console.log(`\n\n💡 RECOMMENDATIONS`);
console.log(`${'─'.repeat(70)}`);

const recommendations = [];

// Check success rate
const successRate = (summary.passedTests / summary.totalTests) * 100;
if (successRate < 80) {
    recommendations.push(`⚠️  Success rate is ${successRate.toFixed(1)}% (target: >80%). Review failed tests and API configurations.`);
} else {
    recommendations.push(`✅ Success rate is ${successRate.toFixed(1)}% - Excellent!`);
}

// Check response time
const avgResponseTime = summary.totalDuration / summary.totalTests;
if (avgResponseTime > 5000) {
    recommendations.push(`⚠️  Average response time is ${(avgResponseTime / 1000).toFixed(2)}s (target: <5s). Consider optimizing API calls.`);
} else {
    recommendations.push(`✅ Average response time is ${(avgResponseTime / 1000).toFixed(2)}s - Good performance!`);
}

// Check API coverage
Object.keys(apiCoverage).forEach(api => {
    const { available, null: nullCount } = apiCoverage[api];
    const total = available + nullCount;
    const coverage = (available / total) * 100;
    if (coverage < 50) {
        recommendations.push(`⚠️  ${api} API has low coverage (${coverage.toFixed(1)}%). Check API configuration.`);
    }
});

// Check data collection
const totalRecords = summary.testResults.reduce((sum, t) => sum + (t.summary?.totalRecordsFound || 0), 0);
const avgRecordsPerTest = totalRecords / summary.passedTests;
if (avgRecordsPerTest < 5) {
    recommendations.push(`⚠️  Average records per test is ${avgRecordsPerTest.toFixed(1)}. Consider using more diverse queries.`);
}

recommendations.forEach(rec => console.log(`  ${rec}`));

// 9. Summary Score
console.log(`\n\n🎯 OVERALL SCORE`);
console.log(`${'─'.repeat(70)}`);

let score = 0;
let maxScore = 100;

// Success rate (40 points)
score += (successRate / 100) * 40;

// Performance (30 points)
const perfScore = avgResponseTime < 3000 ? 30 : avgResponseTime < 5000 ? 20 : avgResponseTime < 7000 ? 10 : 0;
score += perfScore;

// Data collection (20 points)
const dataScore = avgRecordsPerTest > 10 ? 20 : avgRecordsPerTest > 5 ? 15 : avgRecordsPerTest > 1 ? 10 : 5;
score += dataScore;

// API coverage (10 points)
const avgApiCoverage = Object.values(apiCoverage).reduce((sum, api) => {
    const total = api.available + api.null;
    return sum + (api.available / total);
}, 0) / 3;
score += avgApiCoverage * 10;

const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : score >= 50 ? 'D' : 'F';

console.log(`  Score: ${score.toFixed(1)}/${maxScore}`);
console.log(`  Grade: ${grade}`);
console.log(`\n  Breakdown:`);
console.log(`    Success Rate: ${((successRate / 100) * 40).toFixed(1)}/40`);
console.log(`    Performance: ${perfScore}/30`);
console.log(`    Data Collection: ${dataScore}/20`);
console.log(`    API Coverage: ${(avgApiCoverage * 10).toFixed(1)}/10`);

console.log(`\n${'='.repeat(70)}`);
console.log(`  Report generated at: ${new Date().toISOString()}`);
console.log(`  Results directory: ${resultsDir}`);
console.log(`${'='.repeat(70)}\n`);

// Save analysis report
const report = {
    generatedAt: new Date().toISOString(),
    overallStats: {
        totalTests: summary.totalTests,
        passedTests: summary.passedTests,
        failedTests: summary.failedTests,
        successRate: successRate.toFixed(2) + '%',
        totalDuration: summary.totalDurationFormatted,
        averageDuration: summary.averageDuration
    },
    typeStats,
    apiCoverage,
    performance: {
        min: (durations[0] / 1000).toFixed(2) + 's',
        max: (durations[durations.length - 1] / 1000).toFixed(2) + 's',
        avg: ((durations.reduce((a, b) => a + b, 0) / durations.length) / 1000).toFixed(2) + 's',
        median: ((durations[Math.floor(durations.length / 2)]) / 1000).toFixed(2) + 's'
    },
    dataCollection: totalData,
    topPerformers: {
        byRecords: topByRecords.map(t => ({ query: t.query, records: t.summary.totalRecordsFound, duration: t.duration })),
        bySpeed: topBySpeed.map(t => ({ query: t.query, duration: t.duration }))
    },
    recommendations,
    score: {
        total: score.toFixed(1),
        max: maxScore,
        grade
    }
};

const reportPath = path.join(resultsDir, 'ANALYSIS_REPORT.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`📄 Analysis report saved to: ANALYSIS_REPORT.json\n`);
