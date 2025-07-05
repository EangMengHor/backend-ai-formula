# Production-Ready OSINT System Documentation

## Overview

The OSINT (Open Source Intelligence) system is a comprehensive solution for gathering and analyzing intelligence from various public sources. This system integrates multiple APIs, provides automatic vectorization and storage, and includes workflow management for real-time tracking.

## Key Features

### 🔧 Core Functionality

- **Multi-API Integration**: Snov.io, People Data Labs, Dehashed, Tavily, Firecrawl
- **Automated Workflows**: Pre-defined investigation workflows for different input types
- **Real-time Vectorization**: Automatic conversion and storage of results in vector database
- **Database Storage**: Structured storage of all results for analysis
- **Workflow Management**: Track progress and status of all operations
- **Error Handling**: Robust error handling with proper logging

### 📊 Data Processing

- **Smart Result Formatting**: Standardized result structure across all APIs
- **Automatic Vectorization**: All results are automatically vectorized using OpenAI embeddings
- **Database Logging**: All operations are logged in database for audit and analysis
- **Result Limiting**: Arrays are automatically limited to top 20 results for efficiency

### 🔄 Workflow System

- **Input-based Workflows**: Different workflows for domain, email, person, company, etc.
- **Sequential Processing**: Tasks are processed in order with proper dependencies
- **Polling Support**: Automatic polling for async operations (Snov.io tasks)
- **Spawn Rules**: Automatic creation of related tasks based on results

## API Integration

### Snov.io APIs

- Domain Search
- Domain Prospects
- Domain Emails
- Generic Contacts
- Profile by Email
- Company Domain by Name
- LinkedIn Profiles
- Email Finder
- URL Search
- And more...

### People Data Labs (PDL)

- Person Search
- Person Search by Email
- Person Search by Phone
- Advanced filtering with field mapping

### Dehashed

- Domain searches
- Email searches
- Phone searches
- Data breach information

### Tavily

- Web search
- Advanced search with context
- Answer extraction

### Firecrawl

- Website scraping
- Content extraction
- LLM-based data extraction

## Usage Examples

### Basic Usage

```javascript
import { OSINT } from './src/services/osintModule/OSINT.js';

// Initialize OSINT
const osint = new OSINT({
  sessionId: 'your-session-id',
  prompt: 'Investigation description',
  toolCallData: [
    { key: 'name', value: 'John Doe' },
    { key: 'email', value: 'john@example.com' },
  ],
  socket: null,
});

// Initialize the system
await osint.init();

// Run complete workflow
const results = await osint.runFullWorkflow('domain', 'example.com');
```

### Workflow Examples

#### Domain Investigation

```javascript
// Runs: domain-search, domain-prospects, domain-emails, generic-contacts, dehashed, tavily, firecrawl
const domainResults = await osint.runFullWorkflow('domain', 'tesla.com');
```

#### Email Investigation

```javascript
// Runs: profile-by-email, person-search-by-email, dehashed-email
const emailResults = await osint.runFullWorkflow('email', 'elon@tesla.com');
```

#### Person Investigation

```javascript
// Runs: person-search with filters
const personResults = await osint.runFullWorkflow('person', 'Elon Musk');
```

#### Company Investigation

```javascript
// Runs: company-domain-by-name, then spawns domain workflow
const companyResults = await osint.runFullWorkflow('company', 'Tesla');
```

### Single API Tasks

```javascript
// Run individual API tasks
const tavilyResult = await osint.runSingleTask('tavily:web-search', 'Tesla CEO contact');
const pdlResult = await osint.runSingleTask('pdl:person-search-by-email', 'elon@tesla.com');
const snovResult = await osint.runSingleTask('snov:domain-search', 'tesla.com');
```

## Result Structure

All API results are formatted with a consistent structure:

```javascript
{
    apiIntent: "snov:domain-search",
    resultFoundStr: "Found 25 results for tesla.com",
    result: {
        // API-specific data (limited to top 20 for arrays)
        // Objects are kept as-is
        // Arrays are limited to 20 items
    }
}
```

## Data Storage

### Vector Database (Pinecone)

- All results are automatically vectorized using OpenAI embeddings
- Stored in namespace: `osint-{sessionNamespace}`
- Includes metadata for filtering and search

### Database Storage

- All results are stored via `appendToOSINTDump()`
- Organized by source (snov, pdl, dehashed, tavily, firecrawl)
- Includes timestamps and session tracking

### Workflow Tracking

- All workflows are stored in database
- Real-time status updates for frontend polling
- Error tracking and recovery

## Configuration

### Environment Variables Required

```bash
# Snov.io
SNOV_USER_ID=your_snov_user_id
SNOV_SECRET_KEY=your_snov_secret_key

# People Data Labs
PEOPLES_DATA_LAB_API_KEY=your_pdl_api_key

# Dehashed
DEHASHED_API_KEY=your_dehashed_api_key

# Tavily
TAVILY_API_KEY=your_tavily_api_key

# Firecrawl
FIRECRAWL_API_KEY=your_firecrawl_api_key

# OpenAI (for embeddings)
OPENAI_API_KEY=your_openai_api_key
```

## Workflow Blueprints

### Domain Workflow

1. Snov domain search
2. Snov domain prospects
3. Snov domain emails
4. Snov generic contacts
5. Dehashed domain search
6. Tavily web search
7. Firecrawl scraping

### Email Workflow

1. Snov profile by email
2. PDL person search by email
3. Dehashed email search

### Person Workflow

1. PDL person search with filters

### Company Workflow

1. Snov company domain by name
2. Spawns domain workflow for found domains

### LinkedIn Workflow

1. Snov LinkedIn profiles
2. Snov add URL for search
3. Snov get emails from URL

### Phone Workflow

1. PDL person search by phone
2. Dehashed phone search

### Username Workflow

1. Tavily web search
2. Firecrawl GitHub scraping

## Error Handling

- All APIs have robust error handling
- Errors are logged and tracked in workflows
- System continues processing other tasks when one fails
- Detailed error messages for debugging

## Testing

Use the production test file to verify the system:

```bash
node test/osint-production-test.js
```

This will:

- Initialize the OSINT system
- Run complete workflows for domain, email, and person
- Test individual API tasks
- Verify data storage and vectorization
- Provide comprehensive test results

## Performance Considerations

- Results are limited to top 20 for arrays to prevent memory issues
- Automatic polling intervals for async operations
- Efficient vectorization with proper batching
- Database operations are optimized for performance

## Security

- All API keys are stored securely in environment variables
- Metadata is sanitized before storage
- Session-based namespacing for data isolation
- Proper error handling prevents information leakage

## Future Enhancements

- Additional API integrations
- Advanced filtering and search capabilities
- Real-time notifications
- Advanced analytics and reporting
- Machine learning-based result ranking

## Support

For issues or questions, refer to the individual API documentation or contact the development team.
