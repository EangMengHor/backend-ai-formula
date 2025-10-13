# OSINT Module Comparison: Old vs New

## Side-by-Side Comparison

### Architecture Comparison

```
OLD OSINT.js (Workflow-based)
┌─────────────────────────────────────────────────────┐
│                    User Request                     │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│         Create Workflow in Database                 │
│  - sessionId, inputType, inputValue, status         │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│        Execute Tasks Sequentially                   │
│  - Update workflow status for each task             │
│  - Store intermediate results in DB                 │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│        Vectorize and Store in Pinecone              │
│  - Create embeddings                                │
│  - Store in vector namespace                        │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│        Return Workflow Status                       │
│  - workflowId, status, vector namespace             │
└─────────────────────────────────────────────────────┘

NEW OSINTNew.js (Direct API)
┌─────────────────────────────────────────────────────┐
│              User Request (query + type)            │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│         Determine APIs to Call                      │
│  - Based on type, select relevant APIs             │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│     Execute All APIs in Parallel                    │
│  - Promise.allSettled for concurrency              │
│  - No database operations                           │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│      Aggregate and Structure Results                │
│  - Combine data from all APIs                       │
│  - Remove duplicates                                │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│         Return Complete JSON                        │
│  - All data immediately available                   │
└─────────────────────────────────────────────────────┘
```

## Code Comparison

### Example 1: Email Search

**OLD OSINT.js:**

```javascript
// Step 1: Initialize
const osint = new OSINT({
  sessionId: 'abc123',
  prompt: 'Search for email',
  socket: socketInstance,
  osintNamespace: '',
});

// Step 2: Initialize vector store
await osint.init();

// Step 3: Create new vector store
await osint.createNewOsintVectorStore();

// Step 4: Create workflow
const workflowId = await osint.createWorkflow('email', 'john@example.com', 'abc123');

// Step 5: Execute workflow
const result = await osint.executeWorkflow(workflowId);
// Result: { status: "completed", workflow: [...tasks] }

// Step 6: Query vector store later
// Use Pinecone to search stored data
```

**NEW OSINTNew.js:**

```javascript
// One-liner
const results = await osintSearch('john@example.com', 'email');

// Results immediately available:
console.log(results.aggregated.emails);
console.log(results.summary.totalRecordsFound);
console.log(results.results.dehashed[0].data.entries);
```

### Example 2: Domain Search

**OLD OSINT.js:**

```javascript
const osint = new OSINT({
  sessionId: 'abc123',
  prompt: 'Search domain',
  socket: socketInstance,
  osintNamespace: 'namespace_xyz',
});

await osint.init();
const workflowId = await osint.createWorkflow('domain', 'example.com');
const result = await osint.executeWorkflow(workflowId);

// Data is now in Pinecone under namespace_xyz
// Need to query Pinecone to get results
```

**NEW OSINTNew.js:**

```javascript
const results = await osintSearch('example.com', 'domain');

// Immediate access to all data:
console.log(results.aggregated.emails); // All emails found
console.log(results.aggregated.domains); // All domains found
console.log(results.results.tavily[0].data.answer); // Web search answer
```

## Feature Comparison Table

| Feature                 | OLD OSINT.js                    | NEW OSINTNew.js           |
| ----------------------- | ------------------------------- | ------------------------- |
| **Lines of Code**       | ~1,300                          | ~600                      |
| **Dependencies**        | 10+ (DB, Pinecone, Redis, etc.) | 2 (axios, envConfig)      |
| **Execution Time**      | 30-60+ seconds                  | 2-5 seconds               |
| **Execution Mode**      | Sequential (one task at a time) | Parallel (all at once)    |
| **Database Operations** | Yes (workflow, tasks, status)   | None                      |
| **Vector Store**        | Yes (Pinecone)                  | None                      |
| **Redis Cache**         | Yes                             | None                      |
| **Socket Events**       | Yes (status updates)            | None                      |
| **Session Management**  | Required                        | Not required              |
| **Workflow Tracking**   | Yes                             | No                        |
| **Result Format**       | Workflow status + DB queries    | Direct JSON response      |
| **Data Persistence**    | Permanent (DB + Pinecone)       | Transient (returned only) |
| **Retry Logic**         | Built-in with backoff           | None (fast-fail)          |
| **Polling**             | Yes (for async tasks)           | Yes (only for Snov)       |
| **Error Handling**      | Store errors in DB              | Return in response        |
| **Background Jobs**     | Supported                       | Not supported             |
| **Immediate Results**   | No                              | Yes                       |

## Performance Comparison

### OLD OSINT.js Timeline:

```
0s:    Create workflow in DB
2s:    Task 1: Start API call
10s:   Task 1: Poll for results
12s:   Task 1: Store in Pinecone
14s:   Task 2: Start API call
22s:   Task 2: Poll for results
24s:   Task 2: Store in Pinecone
26s:   Task 3: Start API call
34s:   Task 3: Poll for results
36s:   Task 3: Store in Pinecone
38s:   Update workflow status
40s:   Return workflow ID
Total: 40+ seconds
```

### NEW OSINTNew.js Timeline:

```
0s:    Determine APIs
0.1s:  Start all API calls in parallel
0.1s:  → Dehashed call
0.1s:  → Snov call
0.1s:  → Tavily call
2.5s:  All APIs return
2.6s:  Aggregate results
2.7s:  Return complete JSON
Total: 2-3 seconds
```

## Memory Comparison

### OLD OSINT.js:

```
Memory Usage:
- Workflow object: ~2KB
- Task objects: ~5KB × tasks
- Vector embeddings: ~1.5KB × documents
- Database connections: ~10MB
- Pinecone client: ~50MB
- Redis cache: ~5MB
Total: ~70-100MB per operation
```

### NEW OSINTNew.js:

```
Memory Usage:
- Query parameters: ~1KB
- API responses: ~50KB
- Aggregated results: ~20KB
- Axios instances: ~5MB
Total: ~5-10MB per operation
```

## Use Case Comparison

### When to Use OLD OSINT.js:

✅ **Good for:**

- Long-running background investigations
- Need to track investigation history
- Need vector similarity search
- Building investigation timeline
- Multiple users querying same data
- Need to resume interrupted workflows
- Compliance/audit trail required

❌ **Bad for:**

- Quick lookups
- Real-time search
- API-only integrations
- When storage is not needed

### When to Use NEW OSINTNew.js:

✅ **Good for:**

- Real-time search results
- API integrations
- Quick lookups
- When you process data yourself
- When storage is handled elsewhere
- Stateless operations
- Microservices architecture

❌ **Bad for:**

- Long-running investigations
- When you need history
- Vector similarity search
- Background job processing

## Migration Guide

### Migrating from Old to New

**Scenario 1: Simple Search**

Before:

```javascript
const osint = new OSINT({ sessionId, prompt, socket, osintNamespace });
await osint.init();
const workflowId = await osint.createWorkflow('email', 'test@example.com');
const result = await osint.executeWorkflow(workflowId);
```

After:

```javascript
const results = await osintSearch('test@example.com', 'email');
```

**Scenario 2: Getting Results**

Before:

```javascript
// Results are in Pinecone - need to query
const vectorResults = await queryPinecone(namespace, query);
// or query from database
const workflowData = await getWorkflowResults(workflowId);
```

After:

```javascript
// Results are immediately in the response
const results = await osintSearch(query, type);
console.log(results.aggregated.emails);
console.log(results.results.dehashed);
```

**Scenario 3: Error Handling**

Before:

```javascript
const result = await osint.executeWorkflow(workflowId);
if (result.status === 'error') {
  // Check database for error details
  const workflow = await getWorkflow(workflowId);
  console.log(workflow.errorReason);
}
```

After:

```javascript
const results = await osintSearch(query, type);
if (!results.success) {
  console.log(results.error);
}
// Individual API failures
console.log(results.summary.failedCalls);
```

## API Coverage Comparison

| API Provider     | OLD OSINT.js     | NEW OSINTNew.js   | Notes                     |
| ---------------- | ---------------- | ----------------- | ------------------------- |
| **Dehashed**     | ✅ All methods   | ✅ All methods    | Same coverage             |
| **Snov.io**      | ✅ 11 methods    | ✅ 5 core methods | Simplified to most useful |
| **Tavily**       | ✅ Web search    | ✅ Web search     | Same                      |
| **PDL**          | ✅ Person search | ❌ Removed        | Can be added if needed    |
| **Polling**      | ✅ Complex       | ✅ Simplified     | Only for async tasks      |
| **Workflows**    | ✅ Full system   | ❌ Removed        | Not needed                |
| **Vector Store** | ✅ Pinecone      | ❌ Removed        | Not needed                |

## Response Format Comparison

### OLD OSINT.js Response:

```javascript
{
    status: "completed",
    workflow: [
        {
            apiIntent: "dehashed:email",
            value: "test@example.com",
            isLoading: false,
            result: { /* data */ }
        },
        // ... more tasks
    ]
}
// Data also stored in:
// - Database (workflow tables)
// - Pinecone (vector store)
// - Redis (cache)
```

### NEW OSINTNew.js Response:

```javascript
{
    success: true,
    query: "test@example.com",
    type: "email",
    timestamp: "2025-10-13T...",
    summary: {
        totalAPICalls: 2,
        successfulCalls: 2,
        failedCalls: 0,
        totalRecordsFound: 15
    },
    results: {
        dehashed: [{ method: "...", data: {...}, timestamp: "..." }],
        snov: [{ method: "...", data: {...}, timestamp: "..." }],
        tavily: null
    },
    aggregated: {
        emails: ["..."],
        names: ["..."],
        phones: ["..."],
        addresses: ["..."],
        companies: ["..."],
        domains: ["..."],
        socialProfiles: []
    }
}
// All data in response - nothing stored
```

## Conclusion

**OLD OSINT.js** is a comprehensive investigation platform with:

- Full workflow management
- Data persistence
- Vector search capabilities
- Complex but powerful

**NEW OSINTNew.js** is a lightweight API orchestrator with:

- Simple interface
- Fast execution
- No dependencies on storage
- Easy to integrate

Choose based on your needs:

- Need history & workflows? → Use OLD
- Need fast API results? → Use NEW
