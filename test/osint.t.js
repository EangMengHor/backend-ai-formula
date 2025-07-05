// // /*  comprehensive-api-test.js
// //  *  ------------------------
// //  *  Test each OSINT API individually and store results for analysis
// //  *  Calls each API method directly and saves results to files
// //  */

// import { OSINT } from "../src/services/osintModule/OSINT.js";
// import fs from 'fs';
// import path from 'path';

// // // Create results directory if it doesn't exist
// // const resultsDir = path.join(process.cwd(), 'test-results');
// // if (!fs.existsSync(resultsDir)) {
// //     fs.mkdirSync(resultsDir, { recursive: true });
// // }

// // // Helper function to save results to file
// // function saveResults(filename, data) {
// //     const filepath = path.join(resultsDir, `${filename}.json`);
// //     fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
// //     console.log(`📁 Results saved to: ${filepath}`);
// // }

// // // Helper function to wait between API calls
// // function delay(ms) {
// //     return new Promise(resolve => setTimeout(resolve, ms));
// // }

// // async function main() {
// //     // Create OSINT instance
// const osint = new OSINT({
//     sessionId: "c1d2153b-c639-481c-b7f6-cd67559f3fbe",
//     prompt: "Individual API testing",
//     toolCallData: [{
//         key: "name",
//         value: "parshv sheth"
//     }],
//     socket: null
// });

// await osint.init();

// console.log("🚀 Starting individual API tests...\n");


// await osint.sear    chPerson()

// //     // Test data for different APIs
// //     const testData = {
// //         domain: "openai.com",
// //         email: "elon@tesla.com",
// //         company: "Tesla",
// //         person: "Elon Musk",
// //         phone: "+14155552671",
// //         username: "elonmusk",
// //         linkedin: "https://www.linkedin.com/in/satyanadella",
// //         searchQuery: "OpenAI contact information"
// //     };

// //     const results = {};

// //     // =========================
// //     // SNOV.IO API TESTS
// //     // =========================
// //     console.log("🔍 Testing Snov.io APIs..."); try {
// //         // 1. Domain Search
// //         console.log(`\n1️⃣ Testing Domain Search: ${testData.domain}`);
// //         const domainSearch = await osint.startDomainSearch(testData.domain);

// //         // Poll for results and only store final results
// //         if (domainSearch.task_hash) {
// //             console.log("⏳ Polling for domain search results...");
// //             const domainResults = await osint.pollSnovTask(domainSearch.task_hash, domainSearch.task_type);
// //             results.snovDomainSearch = domainResults;
// //             saveResults('snov-domain-search', domainResults);
// //         }

// //         await delay(2000); // Wait 2 seconds between API calls

// //         // 2. Domain Prospects
// //         console.log(`\n2️⃣ Testing Domain Prospects: ${testData.domain}`);
// //         const domainProspects = await osint.startDomainProspectsSearch(testData.domain);

// //         if (domainProspects.task_hash) {
// //             console.log("⏳ Polling for domain prospects results...");
// //             const prospectsResults = await osint.pollSnovTask(domainProspects.task_hash, domainProspects.task_type);
// //             results.snovDomainProspects = prospectsResults;
// //             saveResults('snov-domain-prospects', prospectsResults);
// //         }

// //         await delay(2000);

// //         // 3. Domain Emails
// //         console.log(`\n3️⃣ Testing Domain Emails: ${testData.domain}`);
// //         const domainEmails = await osint.startDomainEmailsSearch(testData.domain);

// //         if (domainEmails.task_hash) {
// //             console.log("⏳ Polling for domain emails results...");
// //             const emailsResults = await osint.pollSnovTask(domainEmails.task_hash, domainEmails.task_type);
// //             results.snovDomainEmails = emailsResults;
// //             saveResults('snov-domain-emails', emailsResults);
// //         }

// //         await delay(2000);

// //         // 4. Generic Contacts
// //         console.log(`\n4️⃣ Testing Generic Contacts: ${testData.domain}`);
// //         const genericContacts = await osint.startGenericContactsSearch(testData.domain);

// //         if (genericContacts.task_hash) {
// //             console.log("⏳ Polling for generic contacts results...");
// //             const contactsResults = await osint.pollSnovTask(genericContacts.task_hash, genericContacts.task_type);
// //             results.snovGenericContacts = contactsResults;
// //             saveResults('snov-generic-contacts', contactsResults);
// //         }

// //         await delay(2000);

// //         // 5. Get Profile by Email (Direct result - no polling needed)
// //         console.log(`\n5️⃣ Testing Get Profile by Email: ${testData.email}`);
// //         const profileByEmail = await osint.getProfileByEmail(testData.email);
// //         results.snovProfileByEmail = profileByEmail;
// //         saveResults('snov-profile-by-email', profileByEmail);

// //         await delay(2000);

// //         // 6. Company Domain by Name
// //         console.log(`\n6️⃣ Testing Company Domain by Name: ${testData.company}`);
// //         const companyDomain = await osint.startCompanyDomainByName([testData.company]);

// //         if (companyDomain.task_hash) {
// //             console.log("⏳ Polling for company domain results...");
// //             const companyResults = await osint.pollSnovTask(companyDomain.task_hash, companyDomain.task_type);
// //             results.snovCompanyDomain = companyResults;
// //             saveResults('snov-company-domain', companyResults);
// //         }

// //         await delay(2000);

// //         // 7. LinkedIn Profiles by URLs
// //         console.log(`\n7️⃣ Testing LinkedIn Profiles: ${testData.linkedin}`);
// //         const linkedinProfiles = await osint.startLinkedInProfilesByUrls([testData.linkedin]);

// //         if (linkedinProfiles.task_hash) {
// //             console.log("⏳ Polling for LinkedIn profiles results...");
// //             const linkedinResults = await osint.pollSnovTask(linkedinProfiles.task_hash, linkedinProfiles.task_type);
// //             results.snovLinkedinProfiles = linkedinResults;
// //             saveResults('snov-linkedin-profiles', linkedinResults);
// //         }

// //         await delay(2000);

// //         // 8. Add URL for Search (Direct result - no polling needed)
// //         console.log(`\n8️⃣ Testing Add URL for Search: ${testData.linkedin}`);
// //         const addUrl = await osint.addUrlForSearch(testData.linkedin);
// //         results.snovAddUrl = addUrl;
// //         saveResults('snov-add-url', addUrl);

// //         await delay(2000);

// //         // 9. Get Emails from URL (Direct result - no polling needed)
// //         console.log(`\n9️⃣ Testing Get Emails from URL: ${testData.linkedin}`);
// //         const emailsFromUrl = await osint.getEmailsFromUrl(testData.linkedin);
// //         results.snovEmailsFromUrl = emailsFromUrl;
// //         saveResults('snov-emails-from-url', emailsFromUrl);

// //         await delay(2000);

// //         // 10. Get Domain Emails Count (Direct result - no polling needed)
// //         console.log(`\n🔟 Testing Domain Emails Count: ${testData.domain}`);
// //         const domainEmailsCount = await osint.getDomainEmailsCount(testData.domain);
// //         results.snovDomainEmailsCount = domainEmailsCount;
// //         saveResults('snov-domain-emails-count', domainEmailsCount);

// //     } catch (error) {
// //         console.error("❌ Snov.io API tests failed:", error.message);
// //         results.snovError = error.message;
// //     }

// //     // =========================
// //     // PEOPLE DATA LABS API TESTS
// //     // =========================
// //     console.log("\n\n👥 Testing People Data Labs APIs...");

// //     try {
// //         // 1. Person Search by Email
// //         console.log(`\n1️⃣ Testing PDL Person Search by Email: ${testData.email}`);
// //         const personByEmail = await osint.searchPersonByEmail(testData.email);
// //         results.pdlPersonByEmail = personByEmail;
// //         saveResults('pdl-person-by-email', personByEmail);

// //         await delay(2000);

// //         // 2. Person Search by Phone
// //         console.log(`\n2️⃣ Testing PDL Person Search by Phone: ${testData.phone}`);
// //         const personByPhone = await osint.searchPersonByPhone(testData.phone);
// //         results.pdlPersonByPhone = personByPhone;
// //         saveResults('pdl-person-by-phone', personByPhone);

// //         await delay(2000);

// //         // 3. General Person Search
// //         console.log(`\n3️⃣ Testing PDL General Person Search`);
// //         const personSearch = await osint.searchPerson();
// //         results.pdlPersonSearch = personSearch;
// //         saveResults('pdl-person-search', personSearch);

// //     } catch (error) {
// //         console.error("❌ People Data Labs API tests failed:", error.message);
// //         results.pdlError = error.message;
// //     }

// //     // =========================
// //     // DEHASHED API TESTS
// //     // =========================
// //     console.log("\n\n🔐 Testing Dehashed APIs...");

// //     try {
// //         // 1. Domain Search
// //         console.log(`\n1️⃣ Testing Dehashed Domain Search: ${testData.domain}`);
// //         const dehashedDomain = await osint.dehashedAndStore(`domain:${testData.domain}`);
// //         results.dehashedDomain = dehashedDomain;
// //         saveResults('dehashed-domain', dehashedDomain);

// //         await delay(3000);

// //         // 2. Email Search
// //         console.log(`\n2️⃣ Testing Dehashed Email Search: ${testData.email}`);
// //         const dehashedEmail = await osint.dehashedAndStore(`email:${testData.email}`);
// //         results.dehashedEmail = dehashedEmail;
// //         saveResults('dehashed-email', dehashedEmail);

// //         await delay(3000);

// //         // 3. Phone Search
// //         console.log(`\n3️⃣ Testing Dehashed Phone Search: ${testData.phone}`);
// //         const dehashedPhone = await osint.dehashedAndStore(`phone:${testData.phone}`);
// //         results.dehashedPhone = dehashedPhone;
// //         saveResults('dehashed-phone', dehashedPhone);

// //     } catch (error) {
// //         console.error("❌ Dehashed API tests failed:", error.message);
// //         results.dehashedError = error.message;
// //     }

// //     // =========================
// //     // TAVILY API TESTS
// //     // =========================
// //     console.log("\n\n🔍 Testing Tavily Web Search API...");

// //     try {
// //         // 1. Web Search
// //         console.log(`\n1️⃣ Testing Tavily Web Search: ${testData.searchQuery}`);
// //         const tavilySearch = await osint.tavilyWebSearch(testData.searchQuery);
// //         results.tavilySearch = tavilySearch;
// //         saveResults('tavily-web-search', tavilySearch);

// //         await delay(2000);

// //         // 2. Domain-specific search
// //         console.log(`\n2️⃣ Testing Tavily Domain Search: ${testData.domain}`);
// //         const tavilyDomainSearch = await osint.tavilyWebSearch(`${testData.domain} contact email`);
// //         results.tavilyDomainSearch = tavilyDomainSearch;
// //         saveResults('tavily-domain-search', tavilyDomainSearch);

// //     } catch (error) {
// //         console.error("❌ Tavily API tests failed:", error.message);
// //         results.tavilyError = error.message;
// //     }

// //     // =========================
// //     // FIRECRAWL API TESTS
// //     // =========================
// //     console.log("\n\n🔥 Testing Firecrawl Scraping API...");

// //     try {
// //         // 1. Scrape main domain
// //         console.log(`\n1️⃣ Testing Firecrawl Scrape: https://${testData.domain}`);
// //         const firecrawlScrape = await osint.firecrawlScrape(`https://${testData.domain}`);
// //         results.firecrawlScrape = firecrawlScrape;
// //         saveResults('firecrawl-scrape', firecrawlScrape);

// //         await delay(3000);

// //         // 2. Scrape GitHub profile
// //         console.log(`\n2️⃣ Testing Firecrawl GitHub Scrape: https://github.com/${testData.username}`);
// //         const firecrawlGithub = await osint.firecrawlScrape(`https://github.com/${testData.username}`);
// //         results.firecrawlGithub = firecrawlGithub;
// //         saveResults('firecrawl-github', firecrawlGithub);

// //     } catch (error) {
// //         console.error("❌ Firecrawl API tests failed:", error.message);
// //         results.firecrawlError = error.message;
// //     }

// //     // =========================
// //     // SAVE COMPLETE RESULTS
// //     // =========================
// //     console.log("\n\n📊 Saving complete test results...");
// //     results.testMetadata = {
// //         timestamp: new Date().toISOString(),
// //         testData: testData,
// //         sessionId: osint.sessionId,
// //         totalAPIs: Object.keys(results).length
// //     };

// //     saveResults('complete-test-results', results);

// //     // =========================
// //     // GENERATE SUMMARY
// //     // =========================
// //     console.log("\n\n📋 Test Summary:");
// //     console.log("================");

// //     const summary = {
// //         totalTests: 0,
// //         successfulTests: 0,
// //         failedTests: 0,
// //         apiResults: {}
// //     };

// //     Object.keys(results).forEach(key => {
// //         if (key.endsWith('Error')) {
// //             summary.failedTests++;
// //             summary.apiResults[key] = 'FAILED';
// //         } else if (key !== 'testMetadata') {
// //             summary.totalTests++;
// //             summary.successfulTests++;
// //             summary.apiResults[key] = 'SUCCESS';
// //         }
// //     });

// //     console.log(`✅ Successful Tests: ${summary.successfulTests}`);
// //     console.log(`❌ Failed Tests: ${summary.failedTests}`);
// //     console.log(`📈 Total API Calls: ${summary.totalTests}`);
// //     console.log(`📁 Results saved in: ${resultsDir}`);

// //     saveResults('test-summary', summary);

// //     console.log("\n🎉 All API tests completed!");
// //     console.log("📁 Check the 'test-results' folder for detailed results.");
// // }

// // main().catch(err => {
// //     console.error("💥 Test execution failed:", err);
// //     process.exit(1);
// // });
