# OSINTNew Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CLIENT APPLICATION                         │
│                                                                      │
│  const results = await osintSearch('query', 'type')                 │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                          OSINTNew.search()                          │
│                                                                      │
│  1. Validate input (query + type)                                   │
│  2. Determine APIs to call                                          │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                       determineAPIs(type)                           │
│                                                                      │
│  Maps type to API methods:                                          │
│  - email    → [dehashed, snov]                                      │
│  - domain   → [dehashed, tavily, snov]                              │
│  - person   → [dehashed]                                            │
│  - phone    → [dehashed]                                            │
│  - linkedin → [snov, snov]                                          │
│  - company  → [snov, tavily]                                        │
│  - username → [tavily, dehashed]                                    │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                     executeAPIs(apisToCall)                         │
│                                                                      │
│  Promise.allSettled([                                               │
│    callDehashedAPI(),                                               │
│    callSnovAPI(),                                                   │
│    callTavilyAPI()                                                  │
│  ])                                                                 │
└──────────────┬──────────────────────┬────────────────────┬───────────┘
               │                      │                    │
      ┌────────▼────────┐    ┌────────▼────────┐  ┌───────▼────────┐
      │   Dehashed API  │    │    Snov.io API  │  │   Tavily API   │
      │                 │    │                 │  │                │
      │  - Email search │    │  - Get profile  │  │  - Web search  │
      │  - Domain       │    │  - Domain count │  │  - Advanced    │
      │  - Name search  │    │  - Company      │  │  - AI answer   │
      │  - Phone search │    │  - LinkedIn     │  │                │
      └────────┬────────┘    └────────┬────────┘  └───────┬────────┘
               │                      │                    │
               └──────────┬───────────┴────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      structureResults()                             │
│                                                                      │
│  1. Process each API result                                         │
│  2. Aggregate common fields                                         │
│  3. Remove duplicates                                               │
│  4. Calculate summary stats                                         │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      STRUCTURED JSON RESPONSE                       │
│                                                                      │
│  {                                                                  │
│    success: true,                                                   │
│    query: "...",                                                    │
│    type: "...",                                                     │
│    summary: { totalAPICalls, successfulCalls, ... },                │
│    results: { dehashed: [...], snov: [...], tavily: [...] },       │
│    aggregated: { emails: [...], names: [...], ... }                │
│  }                                                                  │
└─────────────────────────────────────────────────────────────────────┘
```

## Flow Diagram

```
START
  ↓
┌───────────────┐
│ osintSearch() │
│ (query, type) │
└───────┬───────┘
        │
        ↓
┌───────────────┐      NO      ┌──────────────┐
│ Valid type?   │─────────────→│ Return error │
└───────┬───────┘              └──────────────┘
        │ YES
        ↓
┌────────────────────┐
│ Determine APIs     │
│ based on type      │
└─────────┬──────────┘
          │
          ↓
┌────────────────────┐
│ Execute all APIs   │
│ in parallel        │
│ (Promise.all)      │
└─────────┬──────────┘
          │
          ├─────────────┐
          │             │
    ┌─────▼─────┐  ┌────▼────┐  ┌─────▼─────┐
    │ Dehashed  │  │  Snov   │  │  Tavily   │
    │ API call  │  │ API call│  │ API call  │
    └─────┬─────┘  └────┬────┘  └─────┬─────┘
          │             │             │
          └─────────┬───┴─────────────┘
                    │
                    ↓
          ┌─────────────────┐
          │ All results     │
          │ returned        │
          └────────┬────────┘
                   │
                   ↓
          ┌─────────────────┐
          │ Aggregate data  │
          │ - emails        │
          │ - names         │
          │ - phones        │
          │ - domains       │
          └────────┬────────┘
                   │
                   ↓
          ┌─────────────────┐
          │ Remove          │
          │ duplicates      │
          └────────┬────────┘
                   │
                   ↓
          ┌─────────────────┐
          │ Build response  │
          │ JSON structure  │
          └────────┬────────┘
                   │
                   ↓
          ┌─────────────────┐
          │ Return to       │
          │ caller          │
          └─────────────────┘
                   │
                   ↓
                 END
```

## Data Flow: Email Search Example

```
Input: osintSearch('john@example.com', 'email')
  │
  ↓
Determine APIs:
  ├─→ Dehashed: searchByEmail
  └─→ Snov: getProfileByEmail
  │
  ↓
Execute Parallel (0.1s):
  ├─→ Dehashed API ──→ [Returns 10 breach records] (2.3s)
  └─→ Snov API ────→ [Returns profile data] (1.8s)
  │
  ↓
Aggregate (2.5s):
  ├─→ Emails: ['john@example.com', 'john@company.com', ...]
  ├─→ Names: ['John Doe', 'J. Doe']
  ├─→ Phones: ['+1234567890']
  ├─→ Domains: ['example.com', 'company.com']
  └─→ Companies: ['Example Corp']
  │
  ↓
Structure Response (2.6s):
  {
    success: true,
    query: 'john@example.com',
    type: 'email',
    summary: {
      totalAPICalls: 2,
      successfulCalls: 2,
      totalRecordsFound: 15
    },
    results: {
      dehashed: [{...10 records}],
      snov: [{...profile}]
    },
    aggregated: {
      emails: [...5 unique],
      names: [...2 unique],
      ...
    }
  }
  │
  ↓
Return to Caller (2.7s)
```

## Component Diagram

```
┌────────────────────────────────────────────────────────────────┐
│                         OSINTNew Class                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Properties:                                                   │
│  - snovAccessToken: string | null                              │
│  - snovTokenExpiry: number | null                              │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Core Methods:                                                 │
│  + search(query, type) → Promise<Result>                       │
│  + determineAPIs(type) → Array<API>                            │
│  + executeAPIs(apis, query, type) → Promise<Results>           │
│  + structureResults(query, type, results) → StructuredResult   │
│  + aggregateData(aggregated, apiResult) → void                 │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Dehashed Methods:                                             │
│  + callDehashedAPI(method, query) → Promise<Result>            │
│  + dehashedSearch(query, page) → Promise<Result>               │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Snov.io Methods:                                              │
│  + getSnovAccessToken() → Promise<string>                      │
│  + makeAuthenticatedSnovRequest(url, method, data) → Promise   │
│  + callSnovAPI(method, query) → Promise<Result>                │
│  + snovGetProfileByEmail(email) → Promise<Result>              │
│  + snovGetDomainEmailsCount(domain) → Promise<Result>          │
│  + snovGetCompanyDomain(company) → Promise<Result>             │
│  + snovAddUrlForSearch(url) → Promise<Result>                  │
│  + snovGetEmailsFromUrl(url) → Promise<Result>                 │
│  + pollSnovTask(taskHash, type) → Promise<Result>              │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Tavily Methods:                                               │
│  + callTavilyAPI(method, query, type) → Promise<Result>        │
│  + tavilyWebSearch(query) → Promise<Result>                    │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Utility Methods:                                              │
│  + extractDomain(url) → string | null                          │
│  + static getSupportedTypes() → Array<string>                  │
│  + static isValidType(type) → boolean                          │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

## API Integration Map

```
                    ┌──────────────┐
                    │  OSINTNew    │
                    └──────┬───────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
    ┌────▼────┐      ┌─────▼─────┐    ┌─────▼─────┐
    │Dehashed │      │  Snov.io  │    │  Tavily   │
    └────┬────┘      └─────┬─────┘    └─────┬─────┘
         │                 │                 │
    ┌────┴────────┐   ┌────┴────────┐  ┌────┴────────┐
    │ Methods:    │   │ Methods:    │  │ Methods:    │
    │ - Email     │   │ - Profile   │  │ - Search    │
    │ - Domain    │   │ - Domain    │  │             │
    │ - Name      │   │ - Company   │  │             │
    │ - Phone     │   │ - LinkedIn  │  │             │
    │ - Username  │   │ - URLs      │  │             │
    └─────────────┘   └─────────────┘  └─────────────┘
```

## Comparison: Sequential vs Parallel Execution

### OLD (Sequential):

```
Time →
0s ────────────────────────────────────────────────── 40s
│
├─ Task 1: Dehashed ────────────────┤ (10s)
│                                    │
│                                    ├─ Task 2: Snov ────────────┤ (10s)
│                                    │                            │
│                                    │                            ├─ Task 3: Tavily ──────┤ (10s)
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
Total: 30-40 seconds
```

### NEW (Parallel):

```
Time →
0s ─────────── 3s
│
├─ Dehashed ───┤ (2.5s)
├─ Snov ───────┤ (2.3s)
├─ Tavily ─────┤ (2.0s)
│
└──────────────┘
Total: 2-3 seconds
```

## Error Handling Flow

```
API Call
  │
  ├─ Success ────────────────→ Add to results
  │
  └─ Failure ────┬
                 │
                 ├─ Network Error ──→ Catch & Log
                 ├─ Timeout ────────→ Catch & Log
                 ├─ API Error ──────→ Catch & Log
                 └─ Auth Error ─────→ Catch & Log
                 │
                 └──→ Return { error: message }
                      Continue with other APIs
```

---

**Legend:**

- `→` : Data flow
- `├─` : Branch/Split
- `└─` : End of branch
- `▼` : Downward flow
- `┌─┐` : Container/Component
