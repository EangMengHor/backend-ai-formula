# OSINT (Open Source Intelligence) Module

A comprehensive intelligence gathering system with multiple API integrations, vectorization capabilities, and query retrieval for chat integration.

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

## Quick Start

### Basic Usage

```javascript
import { createOSINT } from './osintModule/index.js';

// Initialize OSINT instance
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

### Quick Search Function

```javascript
import { quickOSINTSearch } from './osintModule/index.js';

// One-line intelligence gathering
const result = await quickOSINTSearch('Tim Cook', {
    deepAnalysis: true,
    includeContacts: true
});

console.log(`Found ${result.data.citations.length} sources`);
```

### Chat Integration

```javascript
import { osintForChat, queryOSINTData } from './osintModule/index.js';

// Gather and vectorize for chat
const namespace = 'chat-session-123';
await osintForChat('Jeff Bezos', namespace);

// Query the vectorized data
const chatResults = await queryOSINTData(
    'What is Jeff Bezos background?', 
    namespace, 
    10
);
```

## Configuration

### Required Environment Variables

```bash
export OPENAI_API_KEY="your-openai-key"
export PERPLEXITY_API_KEY="your-perplexity-key" 
export PINECONE_API_KEY="your-pinecone-key"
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

#### Constructor Options

```javascript
const config = {
    indexName: "osint-intelligence",    // Pinecone index name
    namespace: "osint-session-123",     // Vector store namespace
    userId: "user-id",                  // User identifier
    sessionId: "session-id",            // Session identifier
    maxResults: 50,                     // Maximum results per query
    chunkSize: 8000                     // Text chunk size for vectorization
};
```

#### Main Methods

##### `gatherIntelligence(prompt, options)`

Comprehensive intelligence gathering from all sources.

**Parameters:**
- `prompt` (string): Target name, company, or query
- `options` (object): Gathering configuration

**Options:**
```javascript
{
    includePersonal: true,      // Include personal information
    includeCompany: true,       // Include company information  
    includeSocial: true,        // Include social media profiles
    includeContacts: true,      // Include emails/phone numbers
    includeWebPresence: true,   // Include web presence analysis
    vectorize: true,           // Store in vector database
    deepAnalysis: false        // Perform AI analysis
}
```

**Returns:**
```javascript
{
    success: true,
    sessionId: "session-id",
    query: { /* enhanced query info */ },
    data: {
        personalInfo: { /* extracted personal data */ },
        companyInfo: { /* extracted company data */ },
        socialProfiles: { /* social media profiles */ },
        emailsPhones: [ /* contact information */ ],
        webPresence: [ /* web presence data */ ],
        citations: [ /* source citations */ ],
        metadata: { /* analysis and metadata */ }
    },
    report: "AI-generated professional report",
    vectorized: true,
    timestamp: "2024-01-01T00:00:00.000Z"
}
```

##### `queryIntelligence(query, limit)`

Search vectorized intelligence data.

**Parameters:**
- `query` (string): Search query
- `limit` (number): Maximum results (default: 10)

**Returns:**
```javascript
{
    success: true,
    results: [
        {
            content: "relevant text content",
            metadata: { /* associated metadata */ },
            score: 0.95
        }
    ],
    query: "search query",
    totalResults: 5
}
```

##### `addToVectorStore(textData, metadata)`

Add custom data to vector store.

**Parameters:**
- `textData` (string): Text content to vectorize
- `metadata` (object): Associated metadata

**Returns:** Boolean success status

## Testing

### Quick Test

```javascript
import { runQuickOSINTTest } from './osintModule/index.js';

const result = await runQuickOSINTTest('Mark Zuckerberg');
console.log(result);
```

### Comprehensive Test Suite

```javascript
import { runFullOSINTTest } from './osintModule/index.js';

const result = await runFullOSINTTest('Bill Gates');
console.log(result.report);
```

### Manual Testing

```javascript
import { OSINTTest } from './osintModule/index.js';

const tester = new OSINTTest();
const results = await tester.runComprehensiveTest('Satya Nadella');
```

## Usage Examples

### 1. People Research

```javascript
import { createOSINT } from './osintModule/index.js';

const osint = createOSINT();
const result = await osint.gatherIntelligence('Jensen Huang', {
    includePersonal: true,
    includeCompany: true,
    includeSocial: true,
    deepAnalysis: true
});

console.log('Personal Info:', result.data.personalInfo);
console.log('Company Info:', result.data.companyInfo);
console.log('Analysis:', result.data.metadata.deepAnalysis);
```

### 2. Company Research

```javascript
const result = await osint.gatherIntelligence('Tesla Inc', {
    includeCompany: true,
    includeWebPresence: true,
    vectorize: true
});

console.log('Citations:', result.data.citations);
console.log('Web Presence:', result.data.webPresence);
```

### 3. Contact Discovery

```javascript
const result = await osint.gatherIntelligence('john@example.com', {
    includeContacts: true,
    includeSocial: true
});

console.log('Contacts:', result.data.emailsPhones);
console.log('Social Profiles:', result.data.socialProfiles);
```

### 4. Chat Integration Example

```javascript
import { osintForChat, queryOSINTData } from './osintModule/index.js';

// In your chat handler
async function handleOSINTQuery(userQuery, sessionId) {
    // First, check if we have existing data
    let results = await queryOSINTData(userQuery, sessionId);
    
    if (results.results.length === 0) {
        // No existing data, gather fresh intelligence
        await osintForChat(userQuery, sessionId);
        
        // Query again with fresh data
        results = await queryOSINTData(userQuery, sessionId);
    }
    
    return results;
}
```

## Error Handling

The OSINT module is designed to be fault-tolerant:

- API failures are handled gracefully
- Missing API keys result in warnings, not errors
- Partial results are returned when some sources fail
- All operations include comprehensive error logging

```javascript
try {
    const result = await osint.gatherIntelligence('Target Name');
    
    if (!result.success) {
        console.error('OSINT gathering failed:', result.error);
        return;
    }
    
    // Process successful results
    console.log('Gathered data:', result.data);
    
} catch (error) {
    console.error('Unexpected error:', error);
}
```

## Performance Considerations

- **Parallel Processing**: All API calls are made in parallel where possible
- **Caching**: Results can be cached using the vector store
- **Rate Limiting**: Built-in delays and retry logic for API calls
- **Chunking**: Large text is automatically chunked for vectorization
- **Timeouts**: Configurable timeouts prevent hanging requests

## Security & Privacy

- All API keys are loaded from environment variables
- No sensitive data is logged in production
- Vector store data is namespaced by user/session
- Failed API calls don't expose credentials
- OSINT data should be handled according to your privacy policy

## Contributing

To add new API sources:

1. Create a new module class in `OSINTCore.js`
2. Implement the required methods (`search`, `format`, etc.)
3. Add the module to the `apiModules` object
4. Add corresponding tests in `OSINTTest.js`
5. Update documentation

## License

This module is part of the ARX Global AI Formula project. 