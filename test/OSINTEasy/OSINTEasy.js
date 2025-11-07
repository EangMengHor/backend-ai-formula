/**
 * OSINTEasy - AI-Powered OSINT Intelligence System
 * 
 * Takes 1 input (email/phone/name/username) and intelligently discovers everything possible
 * Uses AI to enhance, deduplicate, and organize data into clean topic-based structure
 * 
 * Features:
 * - Smart workflow orchestration (conditional API chaining)
 * - AI-powered data enhancement and deduplication
 * - Rate limiting (10 req/sec using Bottleneck)
 * - RAG system for large datasets (>500K tokens)
 * - Clean nested JSON output organized by topics
 */

import Bottleneck from 'bottleneck';
import { OSINTNew } from '../../src/services/osintModule/OSINTNew.js';
import { openaiLLm } from '../../src/services/lang/llms.js';
import { queryPinecone, addDocuments } from '../../src/services/pineconeStore.js';
import { OpenAIEmbeddings } from '@langchain/openai';
import envVariables from '../../src/envConfig.js';
import { textLarge3 } from '../../src/constants.js';

export class OSINTEasy {
    constructor(config = {}) {
        // Rate limiter: 10 requests per second
        this.limiter = new Bottleneck({
            reservoir: 10,           // Initial capacity
            reservoirRefreshAmount: 10,
            reservoirRefreshInterval: 1000, // 1 second
            maxConcurrent: 5,        // Max parallel requests
            minTime: 100             // Min 100ms between requests
        });

        // API wrapper
        this.osintAPI = new OSINTNew();

        // Configuration (NO AI - just data collection)
        this.config = {
            maxApiCalls: config.maxApiCalls || 50,
            maxDuration: config.maxDuration || 120000, // 2 minutes
            enrichTopN: config.enrichTopN || 5, // Enrich top 5 discoveries
            ...config
        };

        // Tracking
        this.stats = {
            apiCalls: 0,
            startTime: null,
            timings: {},
            discovered: {
                emails: new Set(),
                phones: new Set(),
                names: new Set(),
                usernames: new Set(),
                domains: new Set(),
                addresses: new Set(),
                urls: new Set()
            }
        };
    }

    /**
     * Main entry point - takes 1 input and discovers everything
     * @param {string} input - The search query
     * @param {string} type - Input type: 'email', 'phone', 'name', 'username'
     * @returns {Object} Clean nested JSON organized by topics
     */
    async investigate(input, type) {
        console.log(`\n🔍 Starting OSINTEasy investigation...`);
        console.log(`   Input: ${input}`);
        console.log(`   Type: ${type}\n`);

        this.stats.startTime = Date.now();

        try {
            // Phase 1: Initial Discovery (Dehashed + Tavily)
            console.log('📊 Phase 1: Initial Discovery');
            const phase1Results = await this.phase1Discovery(input, type);

            // Phase 2: Smart Enrichment (Conditional Snov.io)
            console.log('\n🎯 Phase 2: Smart Enrichment');
            const phase2Results = await this.phase2Enrichment(phase1Results);

            // Phase 3: AI Enhancement & Organization
            console.log('\n🤖 Phase 3: AI Enhancement');
            const organizedData = await this.phase3AIEnhancement(phase1Results, phase2Results);

            // Phase 4: Generate Final Output
            console.log('\n📦 Phase 4: Generating Output');
            const finalOutput = this.generateOutput(organizedData);

            return finalOutput;

        } catch (error) {
            console.error('❌ Investigation failed:', error.message);
            return this.generateErrorOutput(error);
        }
    }

    /**
     * Phase 1: Initial Discovery using Dehashed + Tavily
     * These APIs work with any input type
     */
    async phase1Discovery(input, type) {
        const startTime = Date.now();
        const results = {
            dehashed: null,
            tavily: null,
            rawData: []
        };

        try {
            // Dehashed search (primary source)
            console.log('   → Calling Dehashed API...');
            const dehashedQuery = this.buildDehashedQuery(input, type);
            console.log(`   → Query: ${dehashedQuery}`);
            
            results.dehashed = await this.limiter.schedule(() => 
                this.osintAPI.dehashedSearch(dehashedQuery)
            );
            this.stats.apiCalls++;

            console.log('   → Dehashed raw response:', JSON.stringify(results.dehashed, null, 2));

            // Extract all discoveries from Dehashed
            if (results.dehashed?.entries) {
                console.log(`   → Processing ${results.dehashed.entries.length} Dehashed entries...`);
                this.extractDiscoveries(results.dehashed.entries);
                results.rawData.push(...results.dehashed.entries);
                console.log(`   ✓ Found ${results.dehashed.entries.length} breach records`);
                console.log(`   ✓ Extracted: ${this.stats.discovered.emails.size} emails, ${this.stats.discovered.phones.size} phones, ${this.stats.discovered.names.size} names`);
            } else {
                console.log('   ⚠️  No Dehashed entries found in response');
            }

            // Tavily web search (contextual intelligence)
            console.log('   → Calling Tavily API...');
            results.tavily = await this.limiter.schedule(() =>
                this.osintAPI.tavilyWebSearch(input)
            );
            this.stats.apiCalls++;

            console.log('   → Tavily raw response:', JSON.stringify(results.tavily, null, 2));

            // Extract discoveries from Tavily content
            if (results.tavily?.results) {
                console.log(`   → Processing ${results.tavily.results.length} Tavily results...`);
                this.extractFromTavilyContent(results.tavily.results);
                console.log(`   ✓ Found ${results.tavily.results.length} web results`);
                console.log(`   ✓ After Tavily: ${this.stats.discovered.emails.size} emails, ${this.stats.discovered.urls.size} URLs`);
            } else {
                console.log('   ⚠️  No Tavily results found in response');
            }

        } catch (error) {
            console.error('   ✗ Phase 1 error:', error.message);
            console.error('   ✗ Stack:', error.stack);
        }

        this.stats.timings.phase1 = Date.now() - startTime;
        console.log(`   → Phase 1 complete. Total discovered: emails=${this.stats.discovered.emails.size}, phones=${this.stats.discovered.phones.size}, names=${this.stats.discovered.names.size}`);
        return results;
    }

    /**
     * Phase 2: Smart Enrichment with Snov.io (conditional)
     * Only calls Snov if we found business emails/domains
     */
    async phase2Enrichment(phase1Results) {
        const startTime = Date.now();
        const results = {
            profiles: [],
            companies: [],
            enriched: false
        };

        try {
            // Extract business emails (not gmail, yahoo, etc.)
            const businessEmails = Array.from(this.stats.discovered.emails)
                .filter(email => this.isBusinessEmail(email))
                .slice(0, this.config.enrichTopN); // Only enrich top N

            if (businessEmails.length === 0) {
                console.log('   ⊗ No business emails found - skipping Snov.io');
                this.stats.timings.phase2 = Date.now() - startTime;
                return results;
            }

            console.log(`   → Enriching ${businessEmails.length} business emails...`);

            // Get profiles for each business email
            for (const email of businessEmails) {
                try {
                    const profile = await this.limiter.schedule(() =>
                        this.osintAPI.snovGetProfileByEmail(email)
                    );
                    this.stats.apiCalls++;

                    if (profile?.success && profile.name) {
                        results.profiles.push({ email, ...profile });
                        console.log(`   ✓ Enriched profile: ${profile.name}`);
                    }
                } catch (error) {
                    console.log(`   ⊗ Could not enrich ${email}`);
                }

                // Check limits
                if (this.stats.apiCalls >= this.config.maxApiCalls) break;
            }

            // Extract unique company domains
            const companyDomains = [...new Set(
                businessEmails.map(e => e.split('@')[1])
            )].slice(0, 3); // Top 3 domains

            // Get company information
            for (const domain of companyDomains) {
                try {
                    const companyInfo = await this.limiter.schedule(() =>
                        this.osintAPI.snovGetDomainEmailsCount(domain)
                    );
                    this.stats.apiCalls++;

                    if (companyInfo?.success && companyInfo.result > 0) {
                        results.companies.push(companyInfo);
                        console.log(`   ✓ Found company: ${domain} (${companyInfo.result} employees)`);
                    }
                } catch (error) {
                    console.log(`   ⊗ Could not get company info for ${domain}`);
                }

                if (this.stats.apiCalls >= this.config.maxApiCalls) break;
            }

            results.enriched = results.profiles.length > 0 || results.companies.length > 0;

        } catch (error) {
            console.error('   ✗ Phase 2 error:', error.message);
        }

        this.stats.timings.phase2 = Date.now() - startTime;
        return results;
    }

    /**
     * Phase 3: Organization (NO AI - just structure the data)
     * Returns ALL data found, no filtering, no assumptions
     */
    async phase3AIEnhancement(phase1Results, phase2Results) {
        const startTime = Date.now();

        try {
            // Compile ALL raw data - no filtering
            const allData = {
                breaches: phase1Results.dehashed?.entries || [],
                webIntelligence: phase1Results.tavily?.results || [],
                profiles: phase2Results.profiles || [],
                companies: phase2Results.companies || [],
                discovered: {
                    emails: Array.from(this.stats.discovered.emails),
                    phones: Array.from(this.stats.discovered.phones),
                    names: Array.from(this.stats.discovered.names),
                    usernames: Array.from(this.stats.discovered.usernames),
                    domains: Array.from(this.stats.discovered.domains),
                    addresses: Array.from(this.stats.discovered.addresses),
                    urls: Array.from(this.stats.discovered.urls)
                }
            };

            console.log(`   → Organizing ${allData.breaches.length} breach records, ${allData.webIntelligence.length} web results`);

            // Just organize without AI - return ALL data
            return this.organizeAllData(allData);

        } catch (error) {
            console.error('   ✗ Phase 3 error:', error.message);
            return this.organizeAllData({ breaches: [], webIntelligence: [], profiles: [], companies: [], discovered: {} });
        } finally {
            this.stats.timings.phase3 = Date.now() - startTime;
        }
    }

    /**
     * Organize data using AI (for datasets < 500K tokens)
     */
    async organizeWithAI(allData) {
        console.log('      → Preparing data for AI organization...');
        console.log('      → Raw data summary:', {
            breaches: allData.breaches?.length || 0,
            webIntelligence: allData.webIntelligence?.length || 0,
            profiles: allData.profiles?.length || 0,
            companies: allData.companies?.length || 0,
            discovered_emails: allData.discovered?.emails?.length || 0,
            discovered_phones: allData.discovered?.phones?.length || 0,
            discovered_names: allData.discovered?.names?.length || 0
        });
        
        const prompt = `You are an OSINT intelligence analyst. Organize the following data into a clean, nested JSON structure.

REQUIREMENTS:
1. Organize by TOPICS (not by API service):
   - identity: Core person info (names, aliases)
   - contacts: All contact methods (emails, phones)
   - professional: Work/business info (companies, positions)
   - digital_footprint: Online presence (usernames, URLs, social media)
   - breaches: Data breach information
   - locations: Physical addresses
   - relationships: Connections to other people/entities

2. Deduplicate all data (remove duplicates, merge similar entries)

3. Enrich entries with confidence scores (high/medium/low)

4. Create a "summary" for each topic with key findings

5. DO NOT include API metadata or service names

6. Keep entries clean and factual

DATA TO ORGANIZE:
${JSON.stringify(allData, null, 2)}

Return ONLY valid JSON in this exact structure:
{
  "identity": {
    "summary": "Brief overview",
    "names": [{name: "", confidence: "high/medium/low", sources: []}],
    "aliases": []
  },
  "contacts": {
    "summary": "",
    "emails": [{email: "", type: "personal/business", confidence: "", sources: []}],
    "phones": [{phone: "", confidence: "", sources: []}]
  },
  "professional": {
    "summary": "",
    "companies": [],
    "positions": [],
    "skills": []
  },
  "digital_footprint": {
    "summary": "",
    "usernames": [],
    "social_media": [],
    "websites": []
  },
  "breaches": {
    "summary": "",
    "entries": [{database: "", date: "", exposed_data: []}]
  },
  "locations": {
    "summary": "",
    "addresses": []
  },
  "relationships": {
    "summary": "",
    "connections": []
  }
}`;

        try {
            console.log('      → Sending to AI...');
            const response = await this.llm.invoke(prompt);
            const content = response.content;
            
            console.log('      → AI response received (first 500 chars):', content.substring(0, 500));
            
            // Extract JSON from response (might be wrapped in code blocks)
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                console.log('      ✓ Extracted JSON from AI response');
                const parsed = JSON.parse(jsonMatch[0]);
                console.log('      → Parsed structure keys:', Object.keys(parsed));
                return parsed;
            }
            
            console.log('      ✓ Parsing raw AI response as JSON');
            return JSON.parse(content);
        } catch (error) {
            console.error('   ✗ AI organization failed:', error.message);
            console.log('      → Falling back to simple organization');
            return this.organizeSimple(allData);
        }
    }

    /**
     * Organize data using RAG system (for large datasets > 500K tokens)
     */
    async organizeWithRAG(allData) {
        console.log('   → Vectorizing data into Pinecone...');
        
        const namespace = `osint-${Date.now()}`;
        const indexName = 'newvector1';

        try {
            // Prepare documents for vectorization
            const documents = this.prepareDocumentsForRAG(allData);

            // Create embeddings
            const embeddings = new OpenAIEmbeddings({
                model: textLarge3,
                openAIApiKey: envVariables.OPENAI_API_KEY,
            });

            // Store in Pinecone
            await addDocuments({
                documents,
                embedder: embeddings,
                indexName,
                namespace,
                chunkSize: 2000,
                chunkOverlap: 200
            });

            console.log(`   ✓ Stored ${documents.length} documents in Pinecone`);

            // Query for each topic
            const topics = [
                'identity and names',
                'contact information emails phones',
                'professional work companies',
                'digital footprint usernames',
                'data breaches exposed information',
                'physical addresses locations',
                'relationships connections'
            ];

            const organizedData = {};

            for (const topic of topics) {
                const results = await queryPinecone(
                    topic,
                    10,
                    { indexName, namespace, embeddingModel: textLarge3 },
                    { rerank: true, rerankThreshold: 70 }
                );

                const topicKey = topic.split(' ')[0]; // e.g., 'identity', 'contact'
                organizedData[topicKey] = {
                    summary: await this.summarizeWithAI(results),
                    entries: results.map(r => JSON.parse(r.pageContent))
                };
            }

            // Clean up namespace
            // await deletePineconeDocument(namespace, indexName);

            return organizedData;

        } catch (error) {
            console.error('   ✗ RAG organization failed:', error.message);
            return this.organizeSimple(allData);
        }
    }

    /**
     * Organize ALL data - Clean structure, NO AI, NO filtering
     * Returns EVERY record organized by meaningful topics
     */
    organizeAllData(allData) {
        console.log('      → Organizing all data into clean structure');
        
        const breaches = allData.breaches || [];
        const webResults = allData.webIntelligence || [];
        const profiles = allData.profiles || [];
        const companies = allData.companies || [];
        
        // Organize breach data by what was exposed
        const breachData = {
            summary: `Found ${breaches.length} breach records from ${new Set(breaches.map(b => b.database_name)).size} databases`,
            total_records: breaches.length,
            databases: [...new Set(breaches.map(b => b.database_name))],
            
            // All breach entries with clean structure
            all_entries: breaches.map(entry => ({
                breach_id: entry.id,
                database: entry.database_name,
                exposed_data: {
                    emails: entry.email || [],
                    usernames: entry.username || [],
                    passwords_plain: entry.password || [],
                    passwords_hashed: entry.hashed_password || [],
                    names: entry.name || [],
                    phones: entry.phone || [],
                    addresses: entry.address || [],
                    urls: entry.url || []
                },
                fields_exposed: this.getExposedFields(entry)
            }))
        };

        // Organize identity information
        const identityData = {
            summary: `Found ${allData.discovered?.names?.length || 0} unique names across all sources`,
            total_unique_names: allData.discovered?.names?.length || 0,
            
            // All names found with their sources
            names: (allData.discovered?.names || []).map(name => {
                // Find which breaches contained this name
                const sources = breaches
                    .filter(b => b.name && b.name.includes(name))
                    .map(b => ({
                        database: b.database_name,
                        breach_id: b.id
                    }));
                
                return {
                    name: name,
                    found_in_breaches: sources.length,
                    breach_sources: sources
                };
            })
        };

        // Organize contact information
        const contactData = {
            summary: `Found ${allData.discovered?.emails?.length || 0} unique emails and ${allData.discovered?.phones?.length || 0} unique phones`,
            
            emails: {
                total_unique: allData.discovered?.emails?.length || 0,
                all_emails: (allData.discovered?.emails || []).map(email => {
                    const emailType = this.isBusinessEmail(email) ? 'business' : 'personal';
                    
                    // Find all breaches containing this email
                    const breachSources = breaches
                        .filter(b => b.email && b.email.includes(email))
                        .map(b => ({
                            database: b.database_name,
                            breach_id: b.id,
                            has_password: (b.password && b.password.length > 0) || (b.hashed_password && b.hashed_password.length > 0)
                        }));
                    
                    return {
                        email: email,
                        type: emailType,
                        found_in_breaches: breachSources.length,
                        breach_sources: breachSources
                    };
                })
            },
            
            phones: {
                total_unique: allData.discovered?.phones?.length || 0,
                all_phones: (allData.discovered?.phones || []).map(phone => {
                    // Find all breaches containing this phone
                    const breachSources = breaches
                        .filter(b => b.phone && b.phone.includes(phone))
                        .map(b => ({
                            database: b.database_name,
                            breach_id: b.id
                        }));
                    
                    return {
                        phone: phone,
                        found_in_breaches: breachSources.length,
                        breach_sources: breachSources
                    };
                })
            }
        };

        // Organize professional information
        const professionalData = {
            summary: `Found ${profiles.length} professional profiles and ${companies.length} company records`,
            
            profiles: {
                total: profiles.length,
                all_profiles: profiles.map(p => ({
                    email: p.email,
                    full_name: p.name,
                    first_name: p.firstName,
                    last_name: p.lastName,
                    company: p.company,
                    position: p.position,
                    linkedin_url: p.linkedinUrl,
                    additional_emails: p.emails || [],
                    social_links: p.socialLinks || []
                }))
            },
            
            companies: {
                total: companies.length,
                all_companies: companies.map(c => ({
                    domain: c.domain,
                    is_webmail: c.webmail,
                    employee_count: c.result,
                    source: 'snov_io'
                }))
            }
        };

        // Organize digital footprint
        const digitalFootprint = {
            summary: `Found ${allData.discovered?.usernames?.length || 0} usernames and ${allData.discovered?.urls?.length || 0} URLs`,
            
            usernames: {
                total_unique: allData.discovered?.usernames?.length || 0,
                all_usernames: (allData.discovered?.usernames || []).map(username => {
                    // Find breaches with this username
                    const breachSources = breaches
                        .filter(b => b.username && b.username.includes(username))
                        .map(b => ({
                            database: b.database_name,
                            breach_id: b.id
                        }));
                    
                    return {
                        username: username,
                        found_in_breaches: breachSources.length,
                        breach_sources: breachSources
                    };
                })
            },
            
            urls: {
                total_unique: allData.discovered?.urls?.length || 0,
                all_urls: (allData.discovered?.urls || []).map(url => ({
                    url: url,
                    source: breaches.some(b => b.url && b.url.includes(url)) ? 'breach_database' : 'web_search'
                }))
            },
            
            domains: {
                total_unique: allData.discovered?.domains?.length || 0,
                all_domains: Array.from(allData.discovered?.domains || [])
            }
        };

        // Organize location data
        const locationData = {
            summary: `Found ${allData.discovered?.addresses?.length || 0} unique addresses`,
            total_unique: allData.discovered?.addresses?.length || 0,
            
            addresses: (allData.discovered?.addresses || []).map(address => {
                // Find breaches with this address
                const breachSources = breaches
                    .filter(b => b.address && b.address.includes(address))
                    .map(b => ({
                        database: b.database_name,
                        breach_id: b.id
                    }));
                
                return {
                    address: address,
                    found_in_breaches: breachSources.length,
                    breach_sources: breachSources
                };
            })
        };

        // Organize web intelligence
        const webIntelligence = {
            summary: `Found ${webResults.length} web search results with contextual information`,
            total_results: webResults.length,
            
            all_results: webResults.map(result => ({
                url: result.url,
                title: result.title,
                content_preview: result.content ? result.content.substring(0, 500) : '',
                full_content: result.content,
                relevance_score: result.score
            }))
        };

        // Final organized structure
        return {
            summary: `Found ${breaches.length} breach records across ${allData.discovered?.emails?.length || 0} emails, ${allData.discovered?.phones?.length || 0} phones, ${allData.discovered?.names?.length || 0} names, ${allData.discovered?.usernames?.length || 0} usernames from ${new Set(breaches.map(b => b.database_name)).size} databases`,
            
            investigation_overview: {
                total_breach_records: breaches.length,
                total_databases: new Set(breaches.map(b => b.database_name)).size,
                total_web_results: webResults.length,
                total_professional_profiles: profiles.length,
                total_companies: companies.length,
                unique_data_points: {
                    emails: allData.discovered?.emails?.length || 0,
                    phones: allData.discovered?.phones?.length || 0,
                    names: allData.discovered?.names?.length || 0,
                    usernames: allData.discovered?.usernames?.length || 0,
                    addresses: allData.discovered?.addresses?.length || 0,
                    urls: allData.discovered?.urls?.length || 0,
                    domains: allData.discovered?.domains?.length || 0
                }
            },
            
            // Organized by topic - ALL data included
            identity: identityData,
            contacts: contactData,
            professional: professionalData,
            digital_footprint: digitalFootprint,
            locations: locationData,
            web_intelligence: webIntelligence,
            breach_data: breachData
        };
    }

    /**
     * Generate final output with metadata
     */
    generateOutput(organizedData) {
        const duration = Date.now() - this.stats.startTime;

        return {
            success: true,
            investigation_time_ms: duration,
            api_calls_made: this.stats.apiCalls,
            
            // Clean, organized intelligence data
            data: organizedData,
            
            // Metadata
            metadata: {
                phase_timings: this.stats.timings,
                timestamp: new Date().toISOString()
            }
        };
    }

    /**
     * Generate error output
     */
    generateErrorOutput(error) {
        return {
            success: false,
            error: error.message,
            investigation_time_ms: Date.now() - this.stats.startTime,
            api_calls_made: this.stats.apiCalls,
            data_counts: {
                emails: this.stats.discovered.emails.size,
                phones: this.stats.discovered.phones.size,
                names: this.stats.discovered.names.size,
                usernames: this.stats.discovered.usernames.size,
                domains: this.stats.discovered.domains.size,
                addresses: this.stats.discovered.addresses.size,
                urls: this.stats.discovered.urls.size
            }
        };
    }

    // ============================================================================
    // HELPER METHODS
    // ============================================================================

    buildDehashedQuery(input, type) {
        // Dehashed uses query syntax like "email:test@example.com"
        const queryMap = {
            email: `email:"${input}"`,
            phone: `phone:"${input}"`,
            name: `name:"${input}"`,
            username: `username:"${input}"`
        };
        return queryMap[type] || `"${input}"`;
    }

    extractDiscoveries(entries) {
        console.log(`      → Extracting from ${entries.length} entries...`);
        
        for (const entry of entries) {
            // All Dehashed fields are arrays!
            if (entry.email && Array.isArray(entry.email)) {
                console.log(`      → Found ${entry.email.length} emails in entry:`, entry.email);
                entry.email.forEach(e => {
                    if (e) this.stats.discovered.emails.add(e);
                });
            }
            
            if (entry.phone && Array.isArray(entry.phone)) {
                console.log(`      → Found ${entry.phone.length} phones in entry:`, entry.phone);
                entry.phone.forEach(p => {
                    if (p) this.stats.discovered.phones.add(p);
                });
            }
            
            if (entry.name && Array.isArray(entry.name)) {
                console.log(`      → Found ${entry.name.length} names in entry:`, entry.name);
                entry.name.forEach(n => {
                    if (n) this.stats.discovered.names.add(n);
                });
            }
            
            if (entry.username && Array.isArray(entry.username)) {
                entry.username.forEach(u => {
                    if (u) this.stats.discovered.usernames.add(u);
                });
            }
            
            if (entry.address && Array.isArray(entry.address)) {
                entry.address.forEach(a => {
                    if (a) this.stats.discovered.addresses.add(a);
                });
            }
            
            if (entry.url && Array.isArray(entry.url)) {
                entry.url.forEach(u => {
                    if (u) this.stats.discovered.urls.add(u);
                });
            }
        }
        
        console.log(`      → Extraction complete. Sets now contain: emails=${this.stats.discovered.emails.size}, phones=${this.stats.discovered.phones.size}, names=${this.stats.discovered.names.size}`);
    }

    extractFromTavilyContent(results) {
        console.log(`      → Extracting from ${results.length} Tavily results...`);
        
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const phoneRegex = /(\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/g;

        for (const result of results) {
            const content = result.content || '';
            
            // Extract emails
            const emails = content.match(emailRegex) || [];
            if (emails.length > 0) {
                console.log(`      → Found ${emails.length} emails in content:`, emails);
            }
            emails.forEach(e => this.stats.discovered.emails.add(e));

            // Extract phones
            const phones = content.match(phoneRegex) || [];
            if (phones.length > 0) {
                console.log(`      → Found ${phones.length} phones in content:`, phones);
            }
            phones.forEach(p => this.stats.discovered.phones.add(p));

            // Add URL
            if (result.url) {
                this.stats.discovered.urls.add(result.url);
                try {
                    const domain = new URL(result.url).hostname;
                    this.stats.discovered.domains.add(domain);
                } catch (e) {
                    console.log(`      ⚠️  Invalid URL: ${result.url}`);
                }
            }
        }
        
        console.log(`      → Tavily extraction complete.`);
    }

    isBusinessEmail(email) {
        const personalDomains = [
            'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
            'aol.com', 'icloud.com', 'protonmail.com', 'mail.com'
        ];
        const domain = email.split('@')[1]?.toLowerCase();
        return domain && !personalDomains.includes(domain);
    }

    getExposedFields(breach) {
        const fields = [];
        if (breach.email?.length) fields.push('email');
        if (breach.password?.length) fields.push('password');
        if (breach.hashed_password?.length) fields.push('hashed_password');
        if (breach.name?.length) fields.push('name');
        if (breach.phone?.length) fields.push('phone');
        if (breach.address?.length) fields.push('address');
        return fields;
    }

    prepareDocumentsForRAG(allData) {
        const documents = [];

        // Convert breach entries
        if (allData.breaches) {
            allData.breaches.forEach((entry, idx) => {
                documents.push({
                    pageContent: JSON.stringify(entry),
                    metadata: { type: 'breach', index: idx }
                });
            });
        }

        // Convert profiles
        if (allData.profiles) {
            allData.profiles.forEach((profile, idx) => {
                documents.push({
                    pageContent: JSON.stringify(profile),
                    metadata: { type: 'profile', index: idx }
                });
            });
        }

        // Convert web intelligence
        if (allData.webIntelligence) {
            allData.webIntelligence.forEach((result, idx) => {
                documents.push({
                    pageContent: result.content,
                    metadata: { 
                        type: 'web_intelligence',
                        url: result.url,
                        title: result.title,
                        index: idx 
                    }
                });
            });
        }

        return documents;
    }

    async summarizeWithAI(results) {
        if (!results.length) return 'No data found';
        
        const prompt = `Summarize these findings in 1-2 sentences:\n${results.map(r => r.pageContent).join('\n')}`;
        
        try {
            const response = await this.llm.invoke(prompt);
            return response.content;
        } catch {
            return `Found ${results.length} relevant entries`;
        }
    }
}
