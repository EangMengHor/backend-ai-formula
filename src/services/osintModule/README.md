# OSINT (Open Source Intelligence) Module

A comprehensive intelligence gathering system with multiple API integrations, vectorization capabilities, Redis caching, and parallel processing for production-grade OSINT operations.

## Features

### 🔍 Multi-Source Intelligence Gathering
- **Perplexity AI**: Web search and real-time intelligence
- **People's Data Lab**: People and contact information
- **Dehashed**: Credential and breach data search  
- **Snov**: Email finding and verification
- **Prospecting Toolkit**: Social media profile discovery
- **Web Scraper**: Firecrawl-powered content extraction

### 📊 Vectorization & Storage
- Automatic text chunking and embedding
- Pinecone vector storage integration
- Metadata preservation and tagging
- Session-based namespacing

### 🔎 Query & Retrieval
- Semantic search across gathered intelligence
- Context-aware query enhancement
- Historical data retrieval
- Chat-ready integration

### 🧠 AI-Powered Analysis
- Query expansion and classification
- Deep analysis and risk assessment
- Professional report generation
- Source reliability scoring

### ⚡ Redis-Enhanced Features (Built-in)
- **Intelligent Caching**: Avoid duplicate API calls for same targets
- **Job Queuing**: Track progress of long-running intelligence gathering
- **Result Persistence**: Store and retrieve results across sessions
- **Load Balancing**: Distribute processing across multiple instances
- **Progress Tracking**: Real-time updates on gathering progress
- **Parallel Processing**: Handle multiple targets simultaneously
- **Comprehensive Data Gathering**: Enhanced intelligence collection with 8 specialized phases

## Quick Start

### Basic Usage

```javascript
import { createOSINT } from './osintModule/index.js';

// Initialize OSINT instance (Redis features included by default)
const osint = createOSINT({
    userId: 'user123',
    sessionId: 'session456'
});

// Gather intelligence about a person/company
const result = await osint.gatherIntelligence('Elon Musk');

console.log(result.data.personalInfo);
console.log(result.data.citations);
console.log(result.report);
```

### Comprehensive Intelligence Gathering

```javascript
import { createOSINT } from './osintModule/index.js';

// Initialize OSINT instance with custom configuration
const osint = createOSINT({
    userId: 'user123',
    sessionId: 'session456',
    cacheExpiry: 24 * 60 * 60 // 24 hours
});

// Comprehensive intelligence gathering with all enhanced features
const result = await osint.gatherIntelligence('Tim Cook', {
    includePersonal: true,
    includeCompany: true,
    includeSocial: true,
    includeContacts: true,
    includeWebPresence: true,
    includeFinancial: true,      // Enhanced feature
    includeNews: true,           // Enhanced feature
    includeEducation: true,      // Enhanced feature
    vectorize: true,
    deepAnalysis: true,
    comprehensiveMode: true
});

console.log(`Job ID: ${result.jobId}`);
console.log(`Cached: ${result.cached}`);
console.log(`Phase Results: ${result.phases.length} phases completed`);
console.log(result.report);
```

### One-Line Comprehensive Search

```javascript
import { comprehensiveOSINTSearch } from './osintModule/index.js';

// One-line comprehensive intelligence gathering
const result = await comprehensiveOSINTSearch('Jeff Bezos', {
    includeFinancial: true,
    includeNews: true,
    includeEducation: true,
    deepAnalysis: true
});

console.log(`Found ${result.data.citations.length} sources`);
console.log(`Financial data points: ${Object.keys(result.data.financialData).length}`);
console.log(`News mentions: ${result.data.newsArticles.length}`);
```

## Configuration

### Required Environment Variables

```bash
export OPENAI_API_KEY="your-openai-key"
export PERPLEXITY_API_KEY="your-perplexity-key" 
export PINECONE_API_KEY="your-pinecone-key"
export REDIS_CONNECTION_STRING="redis://localhost:6379"  # Required for Redis features
```

### Available API Keys (for enhanced coverage)

```bash
export PEOPLES_DATA_LAB_API_KEY="your-pdl-key"
export DEHASHED_API_KEY="your-dehashed-key"
export SNOV_USER_ID="your-snov-user-id"
export SNOV_SECRET_KEY="your-snov-secret-key"
export PROSPECTING_TOOLKIT_API_KEY="your-pt-key"
```

### Optional Environment Variables

```bash
export DEHASHED_USERNAME="your-dehashed-username"  # Optional, defaults to "default"
export FIRECRAWL_API_KEY="your-firecrawl-key"      # Already configured in main system
```

## API Reference

### OSINTCore Class

Unified OSINT functionality with Redis enhancements built-in.

```javascript
const config = {
    indexName: "osint-intelligence",    // Pinecone index name
    namespace: "osint-session-123",     // Vector store namespace
    userId: "user-id",                  // User identifier
    sessionId: "session-id",            // Session identifier
    maxConcurrentJobs: 5,              // Maximum parallel jobs
    cacheExpiry: 24 * 60 * 60,         // Cache expiry in seconds (24 hours)
    queueExpiry: 60 * 60,              // Job queue expiry (1 hour)
    maxResults: 50,                     // Maximum results per query
    chunkSize: 8000                     // Text chunk size for vectorization
};
```

### Enhanced Gathering Options

```javascript
const options = {
    includePersonal: true,      // Include personal information
    includeCompany: true,       // Include company information  
    includeSocial: true,        // Include social media profiles
    includeContacts: true,      // Include emails/phone numbers
    includeWebPresence: true,   // Include web presence analysis
    includeFinancial: true,     // Include financial intelligence
    includeNews: true,          // Include news and media coverage
    includeEducation: true,     // Include educational background
    vectorize: true,           // Store in vector database
    deepAnalysis: true,        // Perform AI analysis
    comprehensiveMode: true,   // Enable all enhanced features
    forceRefresh: false        // Bypass cache and gather fresh data
};
```

## Intelligence Gathering Phases

The Redis-enhanced OSINT system uses an 8-phase approach for comprehensive intelligence gathering:

### Phase 1: Basic Intelligence (20% weight)
- Core personal and company information
- Primary identity verification
- Basic biographical data

### Phase 2: Contact Intelligence (15% weight)
- Email addresses from multiple sources
- Phone numbers and contact methods
- Contact verification and confidence scoring

### Phase 3: Social Intelligence (15% weight)
- LinkedIn, Twitter, Facebook, Instagram profiles
- GitHub, YouTube, TikTok presence
- Social media verification and analysis

### Phase 4: Web Presence (15% weight)
- Personal and professional websites
- Blog posts and publications
- Online portfolio and presence analysis

### Phase 5: News & Media (10% weight)
- News article mentions
- Press coverage and media appearances
- Public statements and interviews

### Phase 6: Financial Intelligence (10% weight)
- Net worth and salary information
- Investment activities and financial mentions
- Business ownership and financial interests

### Phase 7: Educational Background (5% weight)
- University and college information
- Degrees and academic achievements
- Educational timeline and credentials

### Phase 8: Deep Analysis (10% weight)
- Cross-reference verification
- Data consistency analysis
- Risk assessment and confidence scoring
- Professional intelligence report generation

## Advanced Features

### Progress Tracking

```javascript
import { comprehensiveOSINTSearch, trackOSINTProgress, getOSINTResults } from './osintModule/index.js';

// Start comprehensive search
const result = await comprehensiveOSINTSearch('Satya Nadella');
const jobId = result.jobId;

// Track progress in real-time
const progress = await trackOSINTProgress(jobId);
console.log(`Progress: ${progress.percentage}% - ${progress.message}`);

// Get final results
const finalResults = await getOSINTResults(jobId);
console.log(finalResults.result);
```

### Cache Management

```javascript
import { clearOSINTCache, createOSINT } from './osintModule/index.js';

// Clear cache for specific target
await clearOSINTCache('Tim Cook');

// Force refresh (bypass cache)
const osint = createOSINT({
    userId: 'user123',
    sessionId: 'session456',
    forceRefresh: true
});
const result = await osint.gatherIntelligence('Tim Cook');
```

### Parallel Processing

```javascript
import { comprehensiveOSINTSearch } from './osintModule/index.js';

// Process multiple targets in parallel
const targets = ['Elon Musk', 'Tim Cook', 'Jeff Bezos'];
const promises = targets.map(target => 
    comprehensiveOSINTSearch(target, {
        includeFinancial: true,
        includeNews: true
    })
);

const results = await Promise.allSettled(promises);
results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
        console.log(`${targets[index]}: ${result.value.data.citations.length} sources`);
    }
});
```

### Chat Integration

```javascript
import { osintForChat, queryOSINTData } from './osintModule/index.js';

// Gather and vectorize for chat (with Redis enhancements)
await osintForChat('Jeff Bezos', 'chat-session-123', {
    useRedis: true,
    includeFinancial: true,
    includeNews: true
});

// Query the vectorized data
const results = await queryOSINTData('Amazon CEO background', 'chat-session-123');
console.log(results);
```

## Performance Comparison

| Feature | Previous Versions | Current OSINTCore |
|---------|------------------|-------------------|
| Caching | Basic/None | Intelligent Redis caching |
| Parallelization | Limited | Full parallel processing |
| Progress Tracking | No | Real-time progress updates |
| Job Persistence | No | Jobs survive restarts |
| Load Balancing | No | Distributed across instances |
| Data Sources | 6 phases | 8 comprehensive phases |
| Redis Features | Optional | Built-in by default |
| Best For | Quick searches | Production systems |

## Testing

### Quick Test

```bash
node test/osint.test.js quick "Mark Zuckerberg"
```

### Comprehensive Test

```bash
node test/osint.test.js comprehensive "Tim Cook"
```

### Cache Performance Test

```bash
node test/osint.test.js cache "Elon Musk"
```

### Parallel Processing Test

```bash
node test/osint.test.js parallel
```

### Configuration Check

```bash
node test/osint.test.js config
```

## Usage Examples

### 1. High-Performance Person Research

```javascript
import { createOSINT } from './osintModule/index.js';

const osint = createOSINT({
    userId: 'user123',
    sessionId: 'session456',
    cacheExpiry: 6 * 60 * 60, // 6 hours
    maxConcurrentJobs: 3
});

const result = await osint.gatherIntelligence('Jensen Huang', {
    includePersonal: true,
    includeCompany: true,
    includeSocial: true,
    includeFinancial: true,
    includeNews: true,
    deepAnalysis: true
});

console.log('Personal Info:', Object.keys(result.data.personalInfo).length, 'fields');
console.log('Company Info:', Object.keys(result.data.companyInfo).length, 'fields');
console.log('Financial Data:', Object.keys(result.data.financialData).length, 'points');
console.log('News Mentions:', result.data.newsArticles.length, 'articles');
console.log('Confidence:', result.data.metadata.confidence);
```

### 2. Batch Processing with Caching

```javascript
import { comprehensiveOSINTSearch } from './osintModule/index.js';

const executives = [
    'Satya Nadella', 'Sundar Pichai', 'Andy Jassy', 
    'Jensen Huang', 'Lisa Su', 'Pat Gelsinger'
];

// Process in batches to respect rate limits
for (const executive of executives) {
    console.log(`Processing ${executive}...`);
    
    const result = await comprehensiveOSINTSearch(executive, {
        includeFinancial: true,
        includeNews: true,
        includeEducation: true
    });
    
    if (result.cached) {
        console.log(`✅ ${executive}: Cached result used`);
    } else {
        console.log(`🔍 ${executive}: Fresh data gathered`);
    }
    
    console.log(`   Sources: ${result.data.citations.length}`);
    console.log(`   Job ID: ${result.jobId}`);
}
```

### 3. Real-time OSINT for Security Applications

```javascript
import { createOSINT } from './osintModule/index.js';

async function securityInvestigation(targetName) {
    const osint = createOSINT({
        userId: 'security-team',
        sessionId: `investigation-${Date.now()}`,
        cacheExpiry: 2 * 60 * 60, // 2 hours for security data
        maxConcurrentJobs: 5
    });
    
    // Start comprehensive investigation
    const investigation = await osint.gatherIntelligence(targetName, {
        includePersonal: true,
        includeCompany: true,
        includeSocial: true,
        includeContacts: true,
        includeWebPresence: true,
        includeFinancial: true,
        includeNews: true,
        includeEducation: true,
        deepAnalysis: true,
        comprehensiveMode: true
    });
    
    if (investigation.success) {
        // Analyze for security risks
        const riskFactors = [];
        
        if (investigation.data.emailsPhones.length > 10) {
            riskFactors.push('High contact exposure');
        }
        
        if (investigation.data.newsArticles.some(article => 
            article.snippet.toLowerCase().includes('controversy'))) {
            riskFactors.push('Media controversy detected');
        }
        
        if (Object.keys(investigation.data.socialProfiles).length > 5) {
            riskFactors.push('High social media presence');
        }
        
        return {
            target: targetName,
            jobId: investigation.jobId,
            riskLevel: riskFactors.length > 2 ? 'HIGH' : riskFactors.length > 0 ? 'MEDIUM' : 'LOW',
            riskFactors: riskFactors,
            sourcesFound: investigation.data.citations.length,
            confidence: investigation.data.metadata.confidence,
            report: investigation.report
        };
    }
    
    return { error: investigation.error };
}

// Example usage
const securityReport = await securityInvestigation('Target Person');
console.log('Security Assessment:', securityReport);
```

## Error Handling

The Redis-enhanced OSINT module is designed to be fault-tolerant:

- **API failures**: Handled gracefully with fallback options
- **Redis connectivity**: Degrades gracefully if Redis is unavailable
- **Missing API keys**: Results in warnings, not errors
- **Partial results**: Returns available data when some sources fail
- **Job persistence**: Jobs can be resumed after system restarts
- **Rate limiting**: Built-in delays and retry logic for all APIs

```javascript
try {
    const result = await osint.gatherIntelligence('Target Name');
    
    if (!result.success) {
        console.error('OSINT gathering failed:', result.error);
        return;
    }
    
    // Check if results are cached
    if (result.cached) {
        console.log('Using cached results - data may be up to', osint.config.cacheExpiry / 3600, 'hours old');
    }
    
    // Check phase completion
    if (result.phases) {
        const failedPhases = result.phases.filter(phase => !phase.completed);
        if (failedPhases.length > 0) {
            console.warn('Some phases failed:', failedPhases.map(p => p.name));
        }
    }
    
    // Process successful results
    console.log('Gathered data:', result.data);
    
} catch (error) {
    console.error('Unexpected error:', error);
    
    // Handle specific error types
    if (error.message.includes('Redis')) {
        console.log('Redis unavailable - falling back to basic OSINT');
        // Fallback to basic OSINTCore
    }
}
```

## Security & Privacy

- All API keys are loaded from environment variables
- No sensitive data is logged in production
- Vector store data is namespaced by user/session
- Failed API calls don't expose credentials
- Redis data is automatically expired based on configuration
- Cache keys are normalized to prevent injection attacks
- Job data includes user isolation and access controls

## Performance Optimization

### Redis Configuration
- **Memory**: Allocate sufficient memory for caching large intelligence datasets
- **Persistence**: Configure Redis persistence for job queue reliability
- **Clustering**: Use Redis clustering for high-availability deployments

### API Rate Limiting
- **Staggered requests**: Automatic delays between API calls
- **Parallel execution**: Optimized parallel processing within rate limits
- **Intelligent caching**: Reduces API calls through smart cache management

### Vectorization Optimization
- **Chunking strategy**: Optimized text chunking for better retrieval
- **Embedding batching**: Efficient batch processing for vector generation
- **Index selection**: Automatic selection of appropriate Pinecone indexes

## Contributing

To add new intelligence sources:

1. Create a new API module class in `OSINTRedisCore.js`
2. Add the module to the appropriate gathering phase
3. Implement proper error handling and rate limiting
4. Add corresponding tests in `redis-osint.test.js`
5. Update documentation and examples

## License

This module is part of the ARX Global AI Formula project. 