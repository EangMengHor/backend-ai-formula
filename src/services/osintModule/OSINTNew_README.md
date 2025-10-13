# OSINTNew Module Documentation

## Overview

The new OSINT module is a complete rewrite that simplifies the architecture by removing workflow management, vector storage, and database persistence. It focuses on pure API orchestration and returns structured, deconstructed JSON results.

## Key Differences from Old OSINT.js

| Feature          | Old OSINT.js                            | New OSINTNew.js                   |
| ---------------- | --------------------------------------- | --------------------------------- |
| **Architecture** | Complex workflow system with DB storage | Simple function calls, no storage |
| **Vector Store** | Stores all results in Pinecone          | Returns raw data, no storage      |
| **Database**     | Persists workflows and tasks            | No database operations            |
| **Response**     | Workflow status and task tracking       | Direct JSON results               |
| **Complexity**   | ~1300 lines, multiple dependencies      | ~600 lines, minimal dependencies  |
| **Use Case**     | Long-running background jobs            | Immediate API results             |

## Architecture

```
Query + Type → Determine APIs → Execute in Parallel → Aggregate Results → Return JSON
```

### Flow:

1. **Input**: Takes `query` and `type`
2. **Determine APIs**: Based on type, decides which APIs to call
3. **Execute**: Calls all APIs in parallel using `Promise.allSettled`
4. **Aggregate**: Combines results into structured format
5. **Return**: Returns complete JSON with all data

## Usage

### Basic Usage

```javascript
import { OSINTNew, osintSearch } from './services/osintModule/OSINTNew.js';

// Option 1: Using convenience function
const results = await osintSearch('example@email.com', 'email');

// Option 2: Using class instance
const osint = new OSINTNew();
const results = await osint.search('example.com', 'domain');
```

### Supported Types

1. **email** - Search by email address
   - APIs: Dehashed, Snov (Profile)
2. **domain** - Search by domain name
   - APIs: Dehashed, Tavily, Snov (Email Count)
3. **person** - Search by person name
   - APIs: Dehashed
4. **phone** - Search by phone number
   - APIs: Dehashed
5. **linkedin** - Search by LinkedIn URL
   - APIs: Snov (Add URL, Get Emails)
6. **company** - Search by company name
   - APIs: Snov (Company Domain), Tavily
7. **username** - Search by username
   - APIs: Tavily, Dehashed

## Response Structure

```json
{
  "success": true,
  "query": "example@email.com",
  "type": "email",
  "timestamp": "2025-10-13T12:34:56.789Z",
  "summary": {
    "totalAPICalls": 2,
    "successfulCalls": 2,
    "failedCalls": 0,
    "totalRecordsFound": 15
  },
  "results": {
    "dehashed": [
      {
        "method": "searchByEmail",
        "data": {
          "entries": [...],
          "total": 10,
          "count": 10
        },
        "timestamp": "2025-10-13T12:34:56.789Z"
      }
    ],
    "snov": [
      {
        "method": "getProfileByEmail",
        "data": {
          "email": "example@email.com",
          "name": "John Doe",
          "company": "Example Corp"
        },
        "timestamp": "2025-10-13T12:34:57.123Z"
      }
    ],
    "tavily": null
  },
  "aggregated": {
    "emails": ["example@email.com", "john@company.com"],
    "names": ["John Doe", "Jane Smith"],
    "phones": ["+1234567890"],
    "addresses": ["123 Main St"],
    "companies": ["Example Corp"],
    "domains": ["example.com", "company.com"],
    "socialProfiles": []
  }
}
```

## API Methods

### Dehashed API Methods

- `searchByEmail(email)` - Search by email address
- `searchByDomain(domain)` - Search by domain
- `searchByName(name)` - Search by person name
- `searchByPhone(phone)` - Search by phone number
- `searchByUsername(username)` - Search by username

### Snov.io API Methods

- `getProfileByEmail(email)` - Get profile by email
- `getDomainEmailsCount(domain)` - Get email count for domain
- `getCompanyDomain(companyName)` - Get domain for company name
- `addUrlForSearch(url)` - Add LinkedIn URL for search
- `getEmailsFromUrl(url)` - Get emails from LinkedIn URL

### Tavily API Methods

- `webSearch(query)` - Web search with advanced depth

## Examples

### Example 1: Email Search

```javascript
const results = await osintSearch('john@example.com', 'email');

console.log(results.summary.totalRecordsFound);
console.log(results.aggregated.emails);
console.log(results.results.dehashed[0].data.entries);
```

### Example 2: Domain Search

```javascript
const results = await osintSearch('example.com', 'domain');

console.log(results.aggregated.emails);
console.log(results.aggregated.domains);
console.log(results.results.tavily[0].data.answer);
```

### Example 3: Company Search

```javascript
const results = await osintSearch('Acme Corporation', 'company');

console.log(results.aggregated.domains);
console.log(results.results.snov[0].data);
```

### Example 4: LinkedIn Search

```javascript
const results = await osintSearch('https://linkedin.com/in/johndoe', 'linkedin');

console.log(results.aggregated.emails);
console.log(results.results.snov);
```

## Error Handling

All errors are gracefully handled and returned in the response:

```json
{
  "success": false,
  "query": "invalid@query",
  "type": "email",
  "error": "API rate limit exceeded",
  "timestamp": "2025-10-13T12:34:56.789Z"
}
```

Individual API failures don't stop the entire search:

```json
{
  "success": true,
  "summary": {
    "successfulCalls": 1,
    "failedCalls": 1
  },
  "results": {
    "dehashed": [{ "method": "...", "data": {...} }],
    "snov": null  // Failed but didn't stop other APIs
  }
}
```

## Performance

- **Parallel Execution**: All APIs are called simultaneously using `Promise.allSettled`
- **Timeout**: Each API call has a 30-second timeout
- **No Blocking**: Failed APIs don't block successful ones
- **Fast Response**: Typical response time: 2-5 seconds

## Configuration

Required environment variables:

```env
DEHASHED_API_KEY=your_dehashed_key
SNOV_USER_ID=your_snov_user_id
SNOV_SECRET_KEY=your_snov_secret_key
TAVILY_API_KEY=your_tavily_key
```

## Migration from Old OSINT.js

### Old Way (Workflow-based):

```javascript
const osint = new OSINT({
  sessionId: 'session123',
  prompt: 'Search for email',
  socket: socketInstance,
  osintNamespace: 'namespace123',
});

await osint.init();
await osint.createNewOsintVectorStore();
const workflowId = await osint.createWorkflow('email', 'john@example.com');
const results = await osint.executeWorkflow(workflowId);
// Results stored in vector store and database
```

### New Way (Direct):

```javascript
const results = await osintSearch('john@example.com', 'email');
// Results returned immediately, no storage
console.log(results);
```

## Benefits

1. **Simplicity**: No workflow management, no database operations
2. **Speed**: Parallel execution, immediate results
3. **Flexibility**: Easy to add new APIs or modify existing ones
4. **Maintainability**: Clean code structure, easy to understand
5. **Testability**: Pure functions, easy to test
6. **Transparency**: All results returned, nothing hidden in DB
7. **Reliability**: Failed APIs don't affect others

## Limitations

1. **No Persistence**: Results are not stored (by design)
2. **No Background Jobs**: Synchronous execution only
3. **No Vector Search**: Raw data only, no similarity search
4. **Memory**: All results held in memory

## When to Use

**Use OSINTNew when:**

- You need immediate results
- You want to process data yourself
- You don't need historical tracking
- You want simple, transparent operations

**Use Old OSINT.js when:**

- You need workflow tracking
- You need vector similarity search
- You need to store historical data
- You need background job processing

## Testing

```javascript
// Test supported types
console.log(OSINTNew.getSupportedTypes());
// ['email', 'domain', 'person', 'phone', 'linkedin', 'company', 'username']

// Validate type
console.log(OSINTNew.isValidType('email')); // true
console.log(OSINTNew.isValidType('invalid')); // false

// Test search
const results = await osintSearch('test@example.com', 'email');
console.log(results.success); // true
console.log(results.summary.totalAPICalls); // 2
```

## Future Enhancements

Potential improvements:

1. Add more API providers (Hunter.io, Clearbit, etc.)
2. Add rate limiting and retry logic
3. Add caching layer for repeated queries
4. Add batch search capabilities
5. Add export to CSV/JSON file
6. Add search history tracking (optional)
7. Add data enrichment and normalization
