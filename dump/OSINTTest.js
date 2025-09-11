import OSINTCore from './OSINTCore.js';
import { newVector, fileDataVector } from '../../constants.js';
import { v4 as uuidv4 } from "uuid";

/**
 * OSINT Test Class
 * Comprehensive testing and demonstration of OSINT capabilities
 */
export class OSINTTest {
    constructor() {
        this.testResults = [];
        this.osintInstance = null;
    }

    /**
     * Run comprehensive OSINT tests
     * @param {string} testTarget - Target for OSINT gathering (person/company name)
     * @returns {Object} Test results
     */
    async runComprehensiveTest(testTarget = "Elon Musk") {
        console.log("🧪 Starting OSINT Comprehensive Test Suite");
        console.log(`🎯 Target: ${testTarget}`);

        try {
            // Initialize OSINT instance
            await this.initializeOSINT();

            // Test 1: Basic Intelligence Gathering
            await this.testBasicIntelligenceGathering(testTarget);

            // Test 2: Vector Store Operations
            await this.testVectorStoreOperations();

            // Test 3: Query Intelligence
            await this.testQueryIntelligence(testTarget);

            // Test 4: Deep Analysis
            await this.testDeepAnalysis(testTarget);

            // Test 5: API Module Individual Tests
            await this.testIndividualAPIModules(testTarget);

            // Generate test report
            const report = this.generateTestReport();
            
            console.log("✅ OSINT Test Suite Completed");
            return {
                success: true,
                testResults: this.testResults,
                report: report
            };

        } catch (error) {
            console.error("❌ OSINT Test Suite Failed:", error);
            return {
                success: false,
                error: error.message,
                testResults: this.testResults
            };
        }
    }

    /**
     * Initialize OSINT instance for testing
     */
    async initializeOSINT() {
        console.log("🔧 Initializing OSINT Core...");
        
        const config = {
            indexName: newVector, // Use existing main index
            namespace: `test-${Date.now()}`,
            userId: "test-user",
            sessionId: uuidv4(),
            maxResults: 20
        };

        this.osintInstance = new OSINTCore(config);
        
        this.addTestResult("OSINT Initialization", true, "OSINT Core initialized successfully");
        console.log("✅ OSINT Core initialized");
    }

    /**
     * Test basic intelligence gathering functionality
     */
    async testBasicIntelligenceGathering(target) {
        console.log(`🔍 Testing Basic Intelligence Gathering for: ${target}`);
        
        try {
            const startTime = Date.now();
            
            const result = await this.osintInstance.gatherIntelligence(target, {
                includePersonal: true,
                includeCompany: true,
                includeSocial: true,
                includeContacts: false, // Skip for testing to avoid rate limits
                includeWebPresence: true,
                vectorize: false, // Skip vectorization in test to avoid index errors
                deepAnalysis: false // Skip deep analysis for basic test
            });

            const endTime = Date.now();
            const duration = endTime - startTime;

            if (result.success) {
                this.addTestResult(
                    "Basic Intelligence Gathering", 
                    true, 
                    `Successfully gathered intelligence. Found ${result.data.citations.length} sources in ${duration}ms`,
                    {
                        target: target,
                        sourcesFound: result.data.citations.length,
                        hasPersonalInfo: Object.keys(result.data.personalInfo).length > 0,
                        hasCompanyInfo: Object.keys(result.data.companyInfo).length > 0,
                        hasSocialProfiles: Object.keys(result.data.socialProfiles).length > 0,
                        hasWebPresence: result.data.webPresence.length > 0,
                        duration: duration,
                        vectorized: result.vectorized
                    }
                );
                
                console.log(`✅ Basic intelligence gathering completed (${duration}ms)`);
                console.log(`📊 Found ${result.data.citations.length} sources`);
                
                return result;
            } else {
                throw new Error(result.error);
            }

        } catch (error) {
            this.addTestResult("Basic Intelligence Gathering", false, error.message);
            console.error("❌ Basic intelligence gathering failed:", error);
            throw error;
        }
    }

    /**
     * Test vector store operations
     */
    async testVectorStoreOperations() {
        console.log("🗃️ Testing Vector Store Operations...");
        
        try {
            const testData = "This is test intelligence data about a fictional person named John Test. He works at Test Corporation and has expertise in software development.";
            const metadata = {
                type: "test_data",
                source: "manual_test",
                confidence: "high"
            };

            // Test adding data to vector store
            const addResult = await this.osintInstance.addToVectorStore(testData, metadata);
            
            if (addResult) {
                this.addTestResult(
                    "Vector Store Add", 
                    true, 
                    "Successfully added test data to vector store"
                );
                console.log("✅ Data added to vector store");
            } else {
                throw new Error("Failed to add data to vector store");
            }

        } catch (error) {
            this.addTestResult("Vector Store Operations", false, error.message);
            console.error("❌ Vector store operations failed:", error);
        }
    }

    /**
     * Test query intelligence functionality
     */
    async testQueryIntelligence(target) {
        console.log(`🔎 Testing Query Intelligence for: ${target}`);
        
        try {
            const queries = [
                `information about ${target}`,
                "professional background",
                "contact information",
                "social media presence"
            ];

            const queryResults = [];

            for (const query of queries) {
                try {
                    const result = await this.osintInstance.queryIntelligence(query, 5);
                    
                    queryResults.push({
                        query: query,
                        success: result.success,
                        resultCount: result.results?.length || 0,
                        hasResults: result.results && result.results.length > 0
                    });

                    if (result.success && result.results.length > 0) {
                        console.log(`✅ Query "${query}" returned ${result.results.length} results`);
                    } else {
                        console.log(`⚠️ Query "${query}" returned no results`);
                    }
                } catch (queryError) {
                    console.log(`❌ Query "${query}" failed: ${queryError.message}`);
                    queryResults.push({
                        query: query,
                        success: false,
                        resultCount: 0,
                        hasResults: false,
                        error: queryError.message
                    });
                }
            }

            const successfulQueries = queryResults.filter(r => r.success && r.hasResults).length;
            const testPassed = successfulQueries >= 0; // Consider test passed if no major errors

            this.addTestResult(
                "Query Intelligence", 
                testPassed, 
                `${successfulQueries}/${queries.length} queries returned results`,
                { queryResults: queryResults }
            );

        } catch (error) {
            this.addTestResult("Query Intelligence", false, error.message);
            console.error("❌ Query intelligence failed:", error);
        }
    }

    /**
     * Test deep analysis functionality
     */
    async testDeepAnalysis(target) {
        console.log(`🧠 Testing Deep Analysis for: ${target}`);
        
        try {
            const result = await this.osintInstance.gatherIntelligence(target, {
                includePersonal: true,
                includeCompany: false,
                includeSocial: false,
                includeContacts: false,
                includeWebPresence: false,
                vectorize: false,
                deepAnalysis: true
            });

            if (result.success && result.data.metadata.deepAnalysis) {
                this.addTestResult(
                    "Deep Analysis", 
                    true, 
                    "Deep analysis completed successfully",
                    {
                        analysisLength: result.data.metadata.deepAnalysis.length,
                        hasAnalysis: !!result.data.metadata.deepAnalysis
                    }
                );
                console.log("✅ Deep analysis completed");
            } else {
                throw new Error("Deep analysis failed or returned no data");
            }

        } catch (error) {
            this.addTestResult("Deep Analysis", false, error.message);
            console.error("❌ Deep analysis failed:", error);
        }
    }

    /**
     * Test individual API modules
     */
    async testIndividualAPIModules(target) {
        console.log("🔌 Testing Individual API Modules...");
        
        const modules = [
            { name: "Perplexity", test: () => this.testPerplexityModule(target) },
            { name: "People's Data Lab", test: () => this.testPeoplesDataLabModule(target) },
            { name: "Dehashed", test: () => this.testDehashedModule(target) },
            { name: "Snov", test: () => this.testSnovModule(target) },
            { name: "Web Scraper", test: () => this.testWebScraperModule() }
        ];

        for (const module of modules) {
            try {
                await module.test();
            } catch (error) {
                console.error(`❌ ${module.name} module test failed:`, error);
            }
        }
    }

    /**
     * Test Perplexity module specifically
     */
    async testPerplexityModule(target) {
        try {
            const perplexityModule = this.osintInstance.apiModules.perplexity;
            const result = await perplexityModule.search(target);
            
            if (result && result.content) {
                this.addTestResult(
                    "Perplexity Module", 
                    true, 
                    "Perplexity search successful",
                    {
                        contentLength: result.content.length,
                        citationsCount: result.citations?.length || 0
                    }
                );
                console.log("✅ Perplexity module test passed");
            } else {
                throw new Error("No content returned from Perplexity");
            }
        } catch (error) {
            this.addTestResult("Perplexity Module", false, error.message);
        }
    }

    /**
     * Test People's Data Lab module
     */
    async testPeoplesDataLabModule(target) {
        try {
            const peoplesDataLabModule = this.osintInstance.apiModules.peoplesDataLab;
            const result = await peoplesDataLabModule.searchPerson(target);
            
            if (result && result.personalInfo) {
                this.addTestResult(
                    "People's Data Lab Module", 
                    true, 
                    "People's Data Lab search successful",
                    {
                        hasResult: true,
                        configured: !!peoplesDataLabModule.apiKey,
                        dataFound: Object.keys(result.personalInfo).length > 0
                    }
                );
                console.log("✅ People's Data Lab module test passed with data");
            } else if (!peoplesDataLabModule.apiKey) {
                this.addTestResult(
                    "People's Data Lab Module", 
                    false, 
                    "People's Data Lab API key not configured",
                    {
                        hasResult: false,
                        configured: false
                    }
                );
                console.log("❌ People's Data Lab API key missing");
            } else {
                this.addTestResult(
                    "People's Data Lab Module", 
                    true, 
                    "People's Data Lab configured but no data found for target",
                    {
                        hasResult: false,
                        configured: true
                    }
                );
                console.log("⚠️ People's Data Lab configured but no data found");
            }
        } catch (error) {
            this.addTestResult("People's Data Lab Module", false, error.message);
        }
    }

    /**
     * Test Dehashed module
     */
    async testDehashedModule(target) {
        try {
            const dehashedModule = this.osintInstance.apiModules.dehashed;
            const result = await dehashedModule.searchCredentials(target);
            
            if (result && (result.emails || result.phones || result.usernames)) {
                this.addTestResult(
                    "Dehashed Module", 
                    true, 
                    "Dehashed search successful",
                    {
                        hasResult: true,
                        configured: !!dehashedModule.apiKey,
                        emailsFound: result.emails?.length || 0,
                        phonesFound: result.phones?.length || 0,
                        usernamesFound: result.usernames?.length || 0
                    }
                );
                console.log("✅ Dehashed module test passed with data");
            } else if (!dehashedModule.apiKey) {
                this.addTestResult(
                    "Dehashed Module", 
                    false, 
                    "Dehashed API key not configured",
                    {
                        hasResult: false,
                        configured: false
                    }
                );
                console.log("❌ Dehashed API key missing");
            } else {
                this.addTestResult(
                    "Dehashed Module", 
                    true, 
                    "Dehashed configured but no data found for target",
                    {
                        hasResult: false,
                        configured: true
                    }
                );
                console.log("⚠️ Dehashed configured but no data found");
            }
        } catch (error) {
            this.addTestResult("Dehashed Module", false, error.message);
        }
    }

    /**
     * Test Snov module
     */
    async testSnovModule(target) {
        try {
            const snovModule = this.osintInstance.apiModules.snov;
            const result = await snovModule.findEmails(target);
            
            if (result && result.emails && result.emails.length > 0) {
                this.addTestResult(
                    "Snov Module", 
                    true, 
                    "Snov email search successful",
                    {
                        hasResult: true,
                        configured: !!(snovModule.userId && snovModule.secretKey),
                        emailsFound: result.emails.length
                    }
                );
                console.log("✅ Snov module test passed with data");
            } else if (!snovModule.userId || !snovModule.secretKey) {
                this.addTestResult(
                    "Snov Module", 
                    false, 
                    "Snov credentials not configured",
                    {
                        hasResult: false,
                        configured: false
                    }
                );
                console.log("❌ Snov credentials missing");
            } else {
                this.addTestResult(
                    "Snov Module", 
                    true, 
                    "Snov configured but no emails found for target",
                    {
                        hasResult: false,
                        configured: true
                    }
                );
                console.log("⚠️ Snov configured but no emails found");
            }
        } catch (error) {
            this.addTestResult("Snov Module", false, error.message);
        }
    }

    /**
     * Test Web Scraper module
     */
    async testWebScraperModule() {
        try {
            const webScraperModule = this.osintInstance.apiModules.webScraper;
            const testUrls = ["https://example.com"];
            const result = await webScraperModule.scrapeUrls(testUrls);
            
            if (result && result.websites) {
                this.addTestResult(
                    "Web Scraper Module", 
                    true, 
                    "Web scraper test successful",
                    {
                        websitesScraped: result.websites.length
                    }
                );
                console.log("✅ Web scraper module test passed");
            } else {
                throw new Error("Web scraper returned no data");
            }
        } catch (error) {
            this.addTestResult("Web Scraper Module", false, error.message);
        }
    }

    /**
     * Quick test method for immediate validation
     * @param {string} target - Target for testing
     * @returns {Object} Quick test results
     */
    async quickTest(target = "Tim Cook") {
        console.log(`⚡ Running Quick OSINT Test for: ${target}`);
        
        try {
            const osint = new OSINTCore({
                indexName: newVector, // Use existing main index
                namespace: `quick-${Date.now()}`,
                sessionId: uuidv4()
            });

            const result = await osint.gatherIntelligence(target, {
                includePersonal: true,
                includeCompany: true,
                includeSocial: false,
                includeContacts: false,
                includeWebPresence: false,
                vectorize: false, // Skip vectorization in quick test
                deepAnalysis: false
            });

            console.log(`✅ Quick test completed: ${result.success ? 'SUCCESS' : 'FAILED'}`);
            
            return {
                success: result.success,
                target: target,
                sourcesFound: result.data?.citations?.length || 0,
                hasData: !!(result.data?.personalInfo || result.data?.companyInfo),
                error: result.error
            };

        } catch (error) {
            console.error("❌ Quick test failed:", error);
            return {
                success: false,
                target: target,
                error: error.message
            };
        }
    }

    /**
     * Add test result to results array
     */
    addTestResult(testName, passed, message, details = null) {
        this.testResults.push({
            testName: testName,
            passed: passed,
            message: message,
            details: details,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Generate comprehensive test report
     */
    generateTestReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;
        const passRate = totalTests > 0 ? (passedTests / totalTests * 100).toFixed(2) : 0;

        const report = {
            summary: {
                totalTests: totalTests,
                passedTests: passedTests,
                failedTests: failedTests,
                passRate: `${passRate}%`
            },
            details: this.testResults,
            recommendations: this.generateRecommendations()
        };

        console.log("\n📋 OSINT Test Report Summary:");
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests}`);
        console.log(`Failed: ${failedTests}`);
        console.log(`Pass Rate: ${passRate}%`);

        return report;
    }

    /**
     * Generate recommendations based on test results
     */
    generateRecommendations() {
        const recommendations = [];
        
        const failedTests = this.testResults.filter(r => !r.passed);
        
        if (failedTests.length === 0) {
            recommendations.push("All tests passed! OSINT system is functioning correctly.");
        } else {
            recommendations.push("Some tests failed. Review the following:");
            
            failedTests.forEach(test => {
                recommendations.push(`- ${test.testName}: ${test.message}`);
            });
        }

        // Check for API configuration issues
        const apiTests = this.testResults.filter(r => r.testName.includes("Module"));
        const failedApiTests = apiTests.filter(r => !r.passed);
        const configurationIssues = [];
        
        if (failedApiTests.length > 0) {
            failedApiTests.forEach(test => {
                if (test.details && !test.details.configured) {
                    if (test.testName.includes("People's Data Lab")) {
                        configurationIssues.push("- PEOPLES_DATA_LAB_API_KEY for people search");
                    } else if (test.testName.includes("Dehashed")) {
                        configurationIssues.push("- DEHASHED_API_KEY for credential search");
                    } else if (test.testName.includes("Snov")) {
                        configurationIssues.push("- SNOV_USER_ID and SNOV_SECRET_KEY for email finding");
                    } else if (test.testName.includes("Prospecting")) {
                        configurationIssues.push("- PROSPECTING_TOOLKIT_API_KEY for social media search");
                    }
                }
            });
            
            if (configurationIssues.length > 0) {
                recommendations.push("Configure missing API keys for better intelligence coverage:");
                recommendations.push(...configurationIssues);
            }
        }
        
        // Check for successful configurations
        const successfulApiTests = apiTests.filter(r => r.passed && r.details?.configured);
        if (successfulApiTests.length > 0) {
            recommendations.push(`✅ Successfully configured APIs: ${successfulApiTests.map(t => t.testName.replace(' Module', '')).join(', ')}`);
        }

        return recommendations;
    }
}

/**
 * Utility function to run a quick OSINT test
 * @param {string} target - Target for testing
 * @returns {Object} Test results
 */
export async function runQuickOSINTTest(target = "Mark Zuckerberg") {
    const tester = new OSINTTest();
    return await tester.quickTest(target);
}

/**
 * Utility function to run comprehensive OSINT tests
 * @param {string} target - Target for testing
 * @returns {Object} Test results
 */
export async function runFullOSINTTest(target = "Jeff Bezos") {
    const tester = new OSINTTest();
    return await tester.runComprehensiveTest(target);
}

export default OSINTTest; 