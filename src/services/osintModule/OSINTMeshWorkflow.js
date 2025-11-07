/**
 * OSINT Mesh Workflow Orchestrator
 * Creates a knowledge graph from a single input through phased API calls
 */

import { OSINTNew } from './OSINTNew.js';

export class OSINTMeshWorkflow {
    constructor() {
        this.osint = new OSINTNew();
        this.searchedItems = new Set(); // Track what we've already searched
        this.allData = {
            emails: new Map(),      // email -> sources
            phones: new Map(),      // phone -> sources
            names: new Map(),       // name -> sources
            usernames: new Map(),   // username -> sources
            domains: new Map(),     // domain -> sources
            addresses: new Set(),
            linkedinUrls: new Set(),
            companies: new Map(),   // company -> data
            dataBreaches: []
        };
        this.apiCallCount = 0;
        this.maxAPICalls = 50;
        this.maxDepth = 3;
    }

    /**
     * Main entry point - start the mesh workflow
     */
    async search(input, inputType) {
        const startTime = Date.now();
        
        console.log(`\n🔍 Starting OSINT Mesh Workflow`);
        console.log(`   Input: ${input}`);
        console.log(`   Type: ${inputType}`);
        console.log(`${'='.repeat(80)}\n`);

        try {
            // Phase 1: Direct search on input
            await this.executePhase1(input, inputType);
            
            // Phase 2: Enrichment based on Phase 1 discoveries
            await this.executePhase2();
            
            // Phase 3: Deep dive based on Phase 2 discoveries
            await this.executePhase3();
            
            // Generate knowledge cards
            const knowledgeCards = this.generateKnowledgeCards();
            
            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            
            return {
                success: true,
                input,
                inputType,
                duration: `${duration}s`,
                totalAPICalls: this.apiCallCount,
                knowledgeCards,
                rawData: this.allData,
                summary: this.generateSummary()
            };
            
        } catch (error) {
            console.error('❌ Workflow failed:', error.message);
            return {
                success: false,
                error: error.message,
                knowledgeCards: this.generateKnowledgeCards(),
                partialData: this.allData
            };
        }
    }

    // ============================================================================
    // PHASE 1: Direct Search
    // ============================================================================
    
    async executePhase1(input, inputType) {
        console.log('📍 PHASE 1: Direct Search');
        console.log('-'.repeat(80));
        
        switch (inputType) {
            case 'phone':
                await this.phase1Phone(input);
                break;
            case 'name':
                await this.phase1Name(input);
                break;
            case 'email':
                await this.phase1Email(input);
                break;
            case 'username':
                await this.phase1Username(input);
                break;
            default:
                throw new Error(`Unknown input type: ${inputType}`);
        }
        
        console.log(`\n✅ Phase 1 complete. Found:`);
        console.log(`   Emails: ${this.allData.emails.size}`);
        console.log(`   Phones: ${this.allData.phones.size}`);
        console.log(`   Names: ${this.allData.names.size}`);
        console.log(`   Usernames: ${this.allData.usernames.size}\n`);
    }

    async phase1Phone(phone) {
        // Dehashed phone search
        if (this.canMakeAPICall() && !this.hasSearched('dehashed-phone', phone)) {
            console.log('  🔎 Dehashed: Searching phone...');
            const result = await this.osint.dehashedSearch(`phone:${phone}`);
            this.markSearched('dehashed-phone', phone);
            this.processDehashedResults(result, 'phase1-phone');
        }
    }

    async phase1Name(name) {
        // Dehashed name search
        if (this.canMakeAPICall() && !this.hasSearched('dehashed-name', name)) {
            console.log('  🔎 Dehashed: Searching name...');
            const result = await this.osint.dehashedSearch(`name:${name}`);
            this.markSearched('dehashed-name', name);
            this.processDehashedResults(result, 'phase1-name');
        }
        
        // Tavily web search
        if (this.canMakeAPICall() && !this.hasSearched('tavily', name)) {
            console.log('  🌐 Tavily: Web search for name...');
            const result = await this.osint.tavilyWebSearch(`${name} email contact`);
            this.markSearched('tavily', name);
            this.processTavilyResults(result, 'phase1-name');
        }
    }

    async phase1Email(email) {
        // Dehashed email search
        if (this.canMakeAPICall() && !this.hasSearched('dehashed-email', email)) {
            console.log('  🔎 Dehashed: Searching email...');
            const result = await this.osint.dehashedSearch(`email:${email}`);
            this.markSearched('dehashed-email', email);
            this.processDehashedResults(result, 'phase1-email');
        }
        
        // Snov get profile by email
        if (this.canMakeAPICall() && !this.hasSearched('snov-profile', email)) {
            console.log('  📧 Snov: Getting profile...');
            const result = await this.osint.snovGetProfileByEmail(email);
            this.markSearched('snov-profile', email);
            this.processSnovProfileResults(result, 'phase1-email');
        }
        
        // Extract and search domain
        const domain = this.extractDomain(email);
        if (domain && this.canMakeAPICall()) {
            console.log(`  🌐 Tavily: Searching domain ${domain}...`);
            const result = await this.osint.tavilyWebSearch(domain);
            this.processTavilyResults(result, 'phase1-email-domain');
        }
    }

    async phase1Username(username) {
        // Dehashed username search
        if (this.canMakeAPICall() && !this.hasSearched('dehashed-username', username)) {
            console.log('  🔎 Dehashed: Searching username...');
            const result = await this.osint.dehashedSearch(`username:${username}`);
            this.markSearched('dehashed-username', username);
            this.processDehashedResults(result, 'phase1-username');
        }
        
        // Tavily web search
        if (this.canMakeAPICall() && !this.hasSearched('tavily', username)) {
            console.log('  🌐 Tavily: Web search for username...');
            const result = await this.osint.tavilyWebSearch(`${username} profile email`);
            this.markSearched('tavily', username);
            this.processTavilyResults(result, 'phase1-username');
        }
    }

    // ============================================================================
    // PHASE 2: Enrichment
    // ============================================================================
    
    async executePhase2() {
        console.log('\n📍 PHASE 2: Enrichment');
        console.log('-'.repeat(80));
        
        const phase2Emails = Array.from(this.allData.emails.keys()).slice(0, 5); // Limit to 5 emails
        const phase2Phones = Array.from(this.allData.phones.keys()).slice(0, 3); // Limit to 3 phones
        const phase2Usernames = Array.from(this.allData.usernames.keys()).slice(0, 3);
        const phase2Names = Array.from(this.allData.names.keys()).slice(0, 3);
        
        // Search found emails
        for (const email of phase2Emails) {
            if (!this.canMakeAPICall()) break;
            await this.phase2Email(email);
        }
        
        // Search found phones
        for (const phone of phase2Phones) {
            if (!this.canMakeAPICall()) break;
            await this.phase2Phone(phone);
        }
        
        // Search found usernames
        for (const username of phase2Usernames) {
            if (!this.canMakeAPICall()) break;
            await this.phase2Username(username);
        }
        
        // Search found names
        for (const name of phase2Names) {
            if (!this.canMakeAPICall()) break;
            await this.phase2Name(name);
        }
        
        console.log(`\n✅ Phase 2 complete. Total data:`);
        console.log(`   Emails: ${this.allData.emails.size}`);
        console.log(`   Phones: ${this.allData.phones.size}`);
        console.log(`   Names: ${this.allData.names.size}`);
        console.log(`   Domains: ${this.allData.domains.size}\n`);
    }

    async phase2Email(email) {
        if (this.hasSearched('dehashed-email', email)) return;
        
        console.log(`  📧 Enriching email: ${email}`);
        
        // Dehashed search
        if (this.canMakeAPICall()) {
            const result = await this.osint.dehashedSearch(`email:${email}`);
            this.markSearched('dehashed-email', email);
            this.processDehashedResults(result, 'phase2-email');
        }
        
        // Snov profile (if not already searched)
        if (this.canMakeAPICall() && !this.hasSearched('snov-profile', email)) {
            const result = await this.osint.snovGetProfileByEmail(email);
            this.markSearched('snov-profile', email);
            this.processSnovProfileResults(result, 'phase2-email');
        }
    }

    async phase2Phone(phone) {
        if (this.hasSearched('dehashed-phone', phone)) return;
        
        console.log(`  📱 Enriching phone: ${phone}`);
        
        if (this.canMakeAPICall()) {
            const result = await this.osint.dehashedSearch(`phone:${phone}`);
            this.markSearched('dehashed-phone', phone);
            this.processDehashedResults(result, 'phase2-phone');
        }
    }

    async phase2Username(username) {
        if (this.hasSearched('dehashed-username', username)) return;
        
        console.log(`  👤 Enriching username: ${username}`);
        
        // Dehashed search
        if (this.canMakeAPICall()) {
            const result = await this.osint.dehashedSearch(`username:${username}`);
            this.markSearched('dehashed-username', username);
            this.processDehashedResults(result, 'phase2-username');
        }
        
        // Tavily search (if not already searched)
        if (this.canMakeAPICall() && !this.hasSearched('tavily', username)) {
            const result = await this.osint.tavilyWebSearch(username);
            this.markSearched('tavily', username);
            this.processTavilyResults(result, 'phase2-username');
        }
    }

    async phase2Name(name) {
        if (this.hasSearched('dehashed-name', name)) return;
        
        console.log(`  👥 Enriching name: ${name}`);
        
        if (this.canMakeAPICall()) {
            const result = await this.osint.dehashedSearch(`name:${name}`);
            this.markSearched('dehashed-name', name);
            this.processDehashedResults(result, 'phase2-name');
        }
    }

    // ============================================================================
    // PHASE 3: Deep Dive
    // ============================================================================
    
    async executePhase3() {
        console.log('\n📍 PHASE 3: Deep Dive');
        console.log('-'.repeat(80));
        
        const phase3Domains = Array.from(this.allData.domains.keys()).slice(0, 3);
        const phase3LinkedIn = Array.from(this.allData.linkedinUrls).slice(0, 2);
        
        // Search found domains
        for (const domain of phase3Domains) {
            if (!this.canMakeAPICall()) break;
            await this.phase3Domain(domain);
        }
        
        // Search LinkedIn profiles
        for (const linkedinUrl of phase3LinkedIn) {
            if (!this.canMakeAPICall()) break;
            await this.phase3LinkedIn(linkedinUrl);
        }
        
        console.log(`\n✅ Phase 3 complete. Final totals:`);
        console.log(`   Total API Calls: ${this.apiCallCount}`);
        console.log(`   Emails: ${this.allData.emails.size}`);
        console.log(`   Phones: ${this.allData.phones.size}`);
        console.log(`   Companies: ${this.allData.companies.size}\n`);
    }

    async phase3Domain(domain) {
        console.log(`  🌐 Deep dive on domain: ${domain}`);
        
        // Tavily search
        if (this.canMakeAPICall() && !this.hasSearched('tavily', domain)) {
            const result = await this.osint.tavilyWebSearch(`${domain} company information`);
            this.markSearched('tavily', domain);
            this.processTavilyResults(result, 'phase3-domain');
        }
        
        // Snov domain count
        if (this.canMakeAPICall()) {
            const result = await this.osint.snovGetDomainEmailsCount(domain);
            this.processSnovDomainCountResults(result, domain);
        }
    }

    async phase3LinkedIn(linkedinUrl) {
        console.log(`  💼 Deep dive on LinkedIn: ${linkedinUrl}`);
        
        // Add URL for search
        if (this.canMakeAPICall()) {
            const result = await this.osint.snovAddUrlForSearch(linkedinUrl);
            this.processSnovLinkedInResults(result, 'phase3-linkedin-add');
        }
        
        // Get emails from URL
        if (this.canMakeAPICall()) {
            const result = await this.osint.snovGetEmailsFromUrl(linkedinUrl);
            this.processSnovLinkedInResults(result, 'phase3-linkedin-emails');
        }
    }

    // ============================================================================
    // RESULT PROCESSORS
    // ============================================================================
    
    processDehashedResults(result, source) {
        if (!result || !result.entries) return;
        
        result.entries.forEach(entry => {
            if (entry.email) this.addEmail(entry.email, source);
            if (entry.phone) this.addPhone(entry.phone, source);
            if (entry.name) this.addName(entry.name, source);
            if (entry.username) this.addUsername(entry.username, source);
            if (entry.address) this.allData.addresses.add(entry.address);
            
            // Track data breach
            if (entry.database_name) {
                this.allData.dataBreaches.push({
                    source: entry.database_name,
                    email: entry.email,
                    username: entry.username,
                    exposedData: this.determineExposedData(entry)
                });
            }
        });
    }

    processSnovProfileResults(result, source) {
        if (!result || result.error) return;
        
        if (result.name) this.addName(result.name, source);
        if (result.firstName && result.lastName) {
            this.addName(`${result.firstName} ${result.lastName}`, source);
        }
        
        if (result.emails && Array.isArray(result.emails)) {
            result.emails.forEach(email => this.addEmail(email, source));
        }
        
        if (result.company) {
            const domain = this.extractDomainFromCompany(result.company);
            if (domain) this.addDomain(domain, source);
            
            this.allData.companies.set(result.company, {
                name: result.company,
                position: result.position,
                locality: result.locality,
                source
            });
        }
        
        if (result.linkedinUrl) {
            this.allData.linkedinUrls.add(result.linkedinUrl);
        }
        
        if (result.socialLinks) {
            // Store social links
        }
    }

    processTavilyResults(result, source) {
        if (!result || !result.results) return;
        
        result.results.forEach(item => {
            if (item.url) {
                const domain = this.extractDomainFromUrl(item.url);
                if (domain) this.addDomain(domain, source);
            }
            
            // Parse content for emails and phones (basic regex)
            if (item.content) {
                this.extractContactsFromText(item.content, source);
            }
        });
    }

    processSnovDomainCountResults(result, domain) {
        if (!result || result.error) return;
        
        if (result.companyName) {
            this.allData.companies.set(result.companyName, {
                name: result.companyName,
                domain: domain,
                emailCount: result.result,
                source: 'snov-domain-count'
            });
        }
    }

    processSnovLinkedInResults(result, source) {
        if (!result || result.error) return;
        
        if (result.emails && Array.isArray(result.emails)) {
            result.emails.forEach(email => this.addEmail(email, source));
        }
        
        if (result.phones && Array.isArray(result.phones)) {
            result.phones.forEach(phone => this.addPhone(phone, source));
        }
        
        if (result.firstName && result.lastName) {
            this.addName(`${result.firstName} ${result.lastName}`, source);
        }
        
        if (result.companyName) {
            this.allData.companies.set(result.companyName, {
                name: result.companyName,
                position: result.position,
                source
            });
        }
    }

    // ============================================================================
    // HELPER FUNCTIONS
    // ============================================================================
    
    addEmail(email, source) {
        if (!email || !this.isValidEmail(email)) return;
        email = email.toLowerCase().trim();
        
        if (!this.allData.emails.has(email)) {
            this.allData.emails.set(email, []);
        }
        this.allData.emails.get(email).push(source);
    }

    addPhone(phone, source) {
        if (!phone) return;
        phone = this.normalizePhone(phone);
        
        if (!this.allData.phones.has(phone)) {
            this.allData.phones.set(phone, []);
        }
        this.allData.phones.get(phone).push(source);
    }

    addName(name, source) {
        if (!name || name.length < 3) return;
        name = name.trim();
        
        if (!this.allData.names.has(name)) {
            this.allData.names.set(name, []);
        }
        this.allData.names.get(name).push(source);
    }

    addUsername(username, source) {
        if (!username || username.length < 3) return;
        username = username.toLowerCase().trim();
        
        if (!this.allData.usernames.has(username)) {
            this.allData.usernames.set(username, []);
        }
        this.allData.usernames.get(username).push(source);
    }

    addDomain(domain, source) {
        if (!domain) return;
        domain = domain.toLowerCase().trim();
        
        if (!this.allData.domains.has(domain)) {
            this.allData.domains.set(domain, []);
        }
        this.allData.domains.get(domain).push(source);
    }

    extractDomain(email) {
        if (!email || !email.includes('@')) return null;
        return email.split('@')[1].toLowerCase();
    }

    extractDomainFromUrl(url) {
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace('www.', '');
        } catch {
            return null;
        }
    }

    extractDomainFromCompany(company) {
        // Simple heuristic: convert "Example Corp" to "example.com"
        // This is basic - real implementation would use more sophisticated logic
        return null; // Skip for now
    }

    extractContactsFromText(text, source) {
        // Basic email regex
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
        const emails = text.match(emailRegex) || [];
        emails.forEach(email => this.addEmail(email, source));
        
        // Basic phone regex (US format)
        const phoneRegex = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g;
        const phones = text.match(phoneRegex) || [];
        phones.forEach(phone => this.addPhone(phone, source));
    }

    normalizePhone(phone) {
        return phone.replace(/[^0-9+]/g, '');
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    determineExposedData(entry) {
        const exposed = [];
        if (entry.email) exposed.push('email');
        if (entry.password) exposed.push('password');
        if (entry.phone) exposed.push('phone');
        if (entry.name) exposed.push('name');
        if (entry.address) exposed.push('address');
        return exposed;
    }

    hasSearched(type, value) {
        const key = `${type}:${value}`;
        return this.searchedItems.has(key);
    }

    markSearched(type, value) {
        const key = `${type}:${value}`;
        this.searchedItems.add(key);
        this.apiCallCount++;
    }

    canMakeAPICall() {
        return this.apiCallCount < this.maxAPICalls;
    }

    // ============================================================================
    // KNOWLEDGE CARD GENERATION
    // ============================================================================
    
    generateKnowledgeCards() {
        const cards = [];
        
        // Person Card
        const personCard = this.generatePersonCard();
        if (personCard) cards.push(personCard);
        
        // Contact Info Card
        const contactCard = this.generateContactCard();
        if (contactCard) cards.push(contactCard);
        
        // Digital Footprint Card
        const footprintCard = this.generateFootprintCard();
        if (footprintCard) cards.push(footprintCard);
        
        // Company Cards
        const companyCards = this.generateCompanyCards();
        cards.push(...companyCards);
        
        return cards;
    }

    generatePersonCard() {
        if (this.allData.names.size === 0) return null;
        
        const names = Array.from(this.allData.names.entries())
            .map(([name, sources]) => ({ name, sources: sources.length }))
            .sort((a, b) => b.sources - a.sources);
        
        return {
            type: 'person',
            confidence: this.calculateConfidence(this.allData.names),
            data: {
                primaryName: names[0].name,
                alternateNames: names.slice(1, 5).map(n => n.name),
                totalSources: names[0].sources,
                employment: Array.from(this.allData.companies.entries()).map(([name, data]) => ({
                    company: name,
                    position: data.position,
                    domain: data.domain
                })),
                dataBreaches: this.allData.dataBreaches.slice(0, 10)
            }
        };
    }

    generateContactCard() {
        return {
            type: 'contact_info',
            confidence: 'high',
            data: {
                emails: Array.from(this.allData.emails.entries())
                    .map(([email, sources]) => ({
                        email,
                        verified: sources.length > 1,
                        sources: sources.length
                    }))
                    .sort((a, b) => b.sources - a.sources)
                    .slice(0, 10),
                phones: Array.from(this.allData.phones.entries())
                    .map(([phone, sources]) => ({
                        phone,
                        verified: sources.length > 1,
                        sources: sources.length
                    }))
                    .sort((a, b) => b.sources - a.sources)
                    .slice(0, 10),
                addresses: Array.from(this.allData.addresses).slice(0, 5)
            }
        };
    }

    generateFootprintCard() {
        return {
            type: 'digital_footprint',
            confidence: 'medium',
            data: {
                usernames: Array.from(this.allData.usernames.keys()).slice(0, 10),
                linkedinProfiles: Array.from(this.allData.linkedinUrls).slice(0, 5),
                domains: Array.from(this.allData.domains.keys()).slice(0, 10)
            }
        };
    }

    generateCompanyCards() {
        return Array.from(this.allData.companies.entries()).map(([name, data]) => ({
            type: 'company',
            confidence: 'medium',
            data: {
                name,
                domain: data.domain,
                position: data.position,
                locality: data.locality,
                emailCount: data.emailCount
            }
        }));
    }

    calculateConfidence(dataMap) {
        const avgSources = Array.from(dataMap.values())
            .reduce((sum, sources) => sum + sources.length, 0) / dataMap.size;
        
        if (avgSources >= 3) return 'high';
        if (avgSources >= 2) return 'medium';
        return 'low';
    }

    generateSummary() {
        return {
            totalEmails: this.allData.emails.size,
            totalPhones: this.allData.phones.size,
            totalNames: this.allData.names.size,
            totalUsernames: this.allData.usernames.size,
            totalDomains: this.allData.domains.size,
            totalCompanies: this.allData.companies.size,
            totalDataBreaches: this.allData.dataBreaches.length,
            apiCallsMade: this.apiCallCount,
            searchesPerformed: this.searchedItems.size
        };
    }
}

// Export convenience function
export async function osintMeshSearch(input, inputType) {
    const workflow = new OSINTMeshWorkflow();
    return await workflow.search(input, inputType);
}
