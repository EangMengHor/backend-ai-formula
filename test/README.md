# OSINT API Testing

This directory contains comprehensive tests for all OSINT APIs implemented in the system.

## Available Tests

### 1. Comprehensive API Test (`osint.t.js`)
Tests all OSINT APIs in workflows and saves detailed results for analysis.

```bash
npm run test:osint
```

**Features:**
- Tests all Snov.io APIs (domain search, prospects, emails, profiles, etc.)
- Tests People Data Labs APIs (person search by email/phone)
- Tests Dehashed APIs (domain, email, phone searches)
- Tests Tavily web search API
- Tests Firecrawl scraping API
- Includes polling for async tasks
- Saves all results to `test-results/` directory
- Generates comprehensive summary report

### 2. Individual API Test (`individual-api-test.js`)
Tests individual API methods one by one with detailed timing and error handling.

```bash
npm run test:osint-individual
```

**Features:**
- Tests specific API methods individually
- Measures response time for each API call
- Detailed error handling and reporting
- Saves results to `api-test-results/` directory
- Generates test summary with success/failure rates

### 3. Run All Tests
```bash
npm run test:osint-all
```

## Test Results

All test results are saved in JSON format for easy analysis:

- **Comprehensive Test Results**: `test-results/` directory
- **Individual Test Results**: `api-test-results/` directory

Each result file contains:
- API response data
- Execution time
- Success/failure status
- Error details (if any)
- Timestamp information

## API Coverage

### Snov.io APIs ✅
- Domain Search
- Domain Prospects Search  
- Domain Emails Search
- Generic Contacts Search
- Get Profile by Email
- Company Domain by Name
- LinkedIn Profiles by URLs
- Add URL for Search
- Get Emails from URL
- Get Domain Emails Count

### People Data Labs APIs ✅
- Person Search by Email
- Person Search by Phone
- General Person Search

### Dehashed APIs ✅
- Domain Search
- Email Search
- Phone Search

### Tavily APIs ✅
- Web Search
- Domain-specific Search

### Firecrawl APIs ✅
- Web Scraping
- Content Extraction

## Environment Variables Required

Make sure these environment variables are set:

```env
PEOPLES_DATA_LAB_API_KEY=your_pdl_key
DEHASHED_API_KEY=your_dehashed_key
SNOV_USER_ID=your_snov_user_id
SNOV_SECRET_KEY=your_snov_secret_key
TAVILY_API_KEY=your_tavily_key
FIRECRAWL_API_KEY=your_firecrawl_key
OPENAI_API_KEY=your_openai_key
PINECONE_API_KEY=your_pinecone_key
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_key
```

## Notes

- Tests include automatic delays between API calls to respect rate limits
- All API responses are stored in vector databases for future analysis
- Tests handle both successful responses and error cases
- Results are timestamped for tracking test runs over time
- Individual APIs can be tested in isolation for debugging

## Real API Calls

⚠️ **Important**: These tests make real API calls to external services and may consume API credits/quotas. Use test data that won't cause issues if processed by third-party services.
