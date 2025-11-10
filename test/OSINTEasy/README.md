# OSINTEasy - AI-Powered Intelligence System

**Clean, efficient, and intelligent OSINT investigations powered by AI**

## 🎯 Overview

OSINTEasy takes **one input** (email, phone, name, or username) and automatically:
1. Discovers all related information using multiple data sources
2. Intelligently chains API calls based on discoveries
3. Uses AI to organize, deduplicate, and enhance data
4. Returns clean, topic-organized JSON with no API metadata

## ✨ Key Features

- **🤖 AI-Powered**: Uses GPT-4.1 (500K context) for intelligent data organization
- **📊 RAG System**: Automatically vectorizes large datasets (>500K tokens) for efficient processing
- **⚡ Rate Limited**: 10 requests/second using Bottleneck (prevents API throttling)
- **🎯 Smart Workflows**: Conditionally chains APIs based on what's discovered
- **🧹 Clean Output**: Topic-based organization (not API-service based)
- **🔄 Efficient**: Only calls Snov.io when business emails/domains are found

## 🏗️ Architecture

### 3-Phase Investigation Workflow

```
Phase 1: Initial Discovery
├─ Dehashed API (primary source - works with all input types)
└─ Tavily Web Search (contextual intelligence)

Phase 2: Smart Enrichment (conditional)
├─ IF business emails found → Snov.io profile enrichment
├─ IF company domains found → Snov.io company data
└─ IF only personal emails → Skip Snov.io

Phase 3: AI Enhancement
├─ IF data < 500K tokens → Direct AI processing
├─ IF data > 500K tokens → RAG system (Pinecone)
└─ Organize into topic-based structure
```

### Output Structure (Topic-Based, Not API-Based)

```json
{
  "success": true,
  "investigation_time_ms": 5432,
  "api_calls_made": 8,
  "data_counts": {
    "emails": 15,
    "phones": 3,
    "names": 5,
    "usernames": 8,
    "domains": 6,
    "addresses": 2,
    "urls": 12
  },
  "intelligence": {
    "identity": {
      "summary": "Found 3 names associated with target",
      "names": [
        {
          "name": "John Smith",
          "confidence": "high",
          "sources": ["breach_database", "web_search"]
        }
      ],
      "aliases": []
    },
    "contacts": {
      "summary": "Found 15 email addresses and 3 phone numbers",
      "emails": [
        {
          "email": "john@company.com",
          "type": "business",
          "confidence": "high",
          "sources": ["breach_database"]
        }
      ],
      "phones": []
    },
    "professional": {
      "summary": "Works at Company Inc as Senior Developer",
      "companies": [],
      "positions": [],
      "skills": []
    },
    "digital_footprint": {
      "summary": "Active on 5 platforms",
      "usernames": [],
      "social_media": [],
      "websites": []
    },
    "breaches": {
      "summary": "Found in 12 data breaches",
      "entries": []
    },
    "locations": {
      "summary": "Found 2 addresses",
      "addresses": []
    },
    "relationships": {
      "summary": "No relationship data available",
      "connections": []
    }
  },
  "metadata": {
    "phase_timings": {
      "phase1": 2345,
      "phase2": 1234,
      "phase3": 1853
    },
    "ai_used": true,
    "rag_used": false
  }
}
```

## 🚀 Quick Start

### Basic Usage

```javascript
import { OSINTEasy } from './OSINTEasy.js';

// Create instance
const osint = new OSINTEasy({
    useAI: true,          // Enable AI enhancement
    useRAG: true,         // Enable RAG for large datasets
    maxApiCalls: 50,      // Max 50 API calls
    maxDuration: 120000,  // 2 minutes max
    enrichTopN: 5         // Enrich top 5 discoveries
});

// Run investigation
const result = await osint.investigate('john@example.com', 'email');

console.log(`Found ${result.data_counts.emails} emails`);
console.log(`Investigation took ${result.investigation_time_ms}ms`);
```

### Run Demo

```bash
node test/OSINTEasy/demo.js
```

### Run Full Test Suite

```bash
node test/OSINTEasy/test.js
```

## 📝 Supported Input Types

| Type | Example | Description |
|------|---------|-------------|
| `email` | `john@example.com` | Email address investigation |
| `phone` | `+1234567890` | Phone number lookup |
| `name` | `John Smith` | Person name search |
| `username` | `johndoe123` | Username/alias investigation |

## 🔧 Configuration Options

```javascript
{
    useAI: true,              // Use AI for enhancement (default: true)
    useRAG: true,             // Use RAG for large datasets (default: true)
    tokenThreshold: 500000,   // RAG threshold in tokens (default: 500K)
    maxApiCalls: 50,          // Max API calls per investigation (default: 50)
    maxDuration: 120000,      // Max duration in ms (default: 2min)
    enrichTopN: 5             // Number of top discoveries to enrich (default: 5)
}
```

## 📊 Internal Workflows

### Email Input Workflow

```
1. Dehashed email search → Find breaches, associated data
2. Tavily web search → Find web mentions, context
3. Extract business emails → If found, call Snov.io
4. AI organization → Clean, deduplicate, categorize
```

### Phone Input Workflow

```
1. Dehashed phone search → Find associated emails, names
2. Tavily web search → Find online mentions
3. Extract business emails from results → If found, enrich
4. AI organization → Build profile
```

### Name Input Workflow

```
1. Dehashed name search → Find breaches, contact info
2. Tavily web search → Find professional/social profiles
3. Extract business emails → If found, get company info
4. AI organization → Deduplicate similar names
```

### Username Input Workflow

```
1. Tavily web search → Find platform profiles
2. Dehashed username search → Find breaches
3. Extract contact info from results
4. AI organization → Map digital footprint
```

## 🎨 Why Topic-Based Organization?

**Before (API-based):**
```json
{
  "dehashed": [...],
  "snov": [...],
  "tavily": [...]
}
```
❌ Hard to consume
❌ Duplicates across APIs
❌ Need to understand each API structure

**After (Topic-based):**
```json
{
  "contacts": {...},
  "professional": {...},
  "breaches": {...}
}
```
✅ Easy to consume
✅ Deduplicated by AI
✅ Clean, consistent structure

## 🧠 AI Enhancement Features

1. **Deduplication**: Removes duplicate entries across data sources
2. **Confidence Scoring**: Assigns high/medium/low confidence to each entry
3. **Smart Categorization**: Automatically categorizes data into topics
4. **Summary Generation**: Creates human-readable summaries for each topic
5. **Relationship Detection**: Identifies connections between entities

## ⚡ Rate Limiting

Uses **Bottleneck** to prevent API throttling:
- 10 requests per second reservoir
- Max 5 concurrent requests
- 100ms minimum between requests
- Automatic queuing and retry

## 📈 Performance

**Average Investigation Times:**
- Simple (10 data points): ~2-5 seconds
- Moderate (50 data points): ~8-15 seconds
- Complex (200+ data points): ~30-60 seconds

**API Call Distribution:**
- Phase 1 (Discovery): 2 calls (Dehashed + Tavily)
- Phase 2 (Enrichment): 0-10 calls (conditional)
- Total: Typically 2-12 calls per investigation

## 🔒 Data Privacy

- No data is permanently stored
- RAG namespaces are temporary
- All API keys are environment-based
- Results are returned directly to caller

## 🧪 Testing

The test suite validates:
- ✅ All 4 input types (email, phone, name, username)
- ✅ 3 AI configurations (full AI, simple, RAG)
- ✅ Output structure validation
- ✅ Data quality assessment
- ✅ Performance benchmarking

**Test Results Location:** `test/OSINTEasy/test_results/`

## 📦 Dependencies

- `bottleneck` - Rate limiting
- `@langchain/openai` - AI models
- `@langchain/pinecone` - Vector store
- `@pinecone-database/pinecone` - Pinecone client

## 🔮 Future Enhancements

- [ ] Add more data sources (Clearbit, Hunter.io)
- [ ] Implement caching layer
- [ ] Add streaming responses
- [ ] Build web UI for visualizations
- [ ] Add export formats (PDF, CSV)
- [ ] Implement relationship graphs

## 📄 License

Internal use only - Confidential

## 🤝 Contributing

Created for backend-ai-formula project

---

**Built with ❤️ for intelligent OSINT investigations**
