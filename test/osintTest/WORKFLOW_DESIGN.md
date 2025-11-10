# OSINT Mesh Workflow Design

## 🎯 Concept: Single Input → Knowledge Graph

User provides **ONE** of these inputs:

1. Phone Number
2. Name (Person)
3. Email
4. Username

The system creates a "mesh" of API calls, where each discovery leads to new searches.

---

## 📊 Phase-based Workflow Architecture

```
INPUT (Phone/Name/Email/Username)
    ↓
PHASE 1: Direct Search
    ↓
PHASE 2: Enrichment (using Phase 1 discoveries)
    ↓
PHASE 3: Deep Dive (using Phase 2 discoveries)
    ↓
KNOWLEDGE CARDS: Organized, deduplicated results
```

---

## 🔍 Workflow by Input Type

### 1️⃣ PHONE NUMBER Input

#### Phase 1: Direct Search

```
APIs to call:
- ✅ Dehashed (phone search)
  Returns: emails, names, addresses, usernames
```

#### Phase 2: Enrichment

```
For each EMAIL found in Phase 1:
- ✅ Dehashed (email search)
- ✅ Snov (get profile by email) - only if not empty
  Returns: More names, domains, social profiles

For each USERNAME found in Phase 1:
- ✅ Dehashed (username search)
- ✅ Tavily (web search for username)
  Returns: social profiles, websites
```

#### Phase 3: Deep Dive

```
For each DOMAIN found in Phase 2:
- ✅ Tavily (web search for domain)
- ✅ Snov (domain emails count)
  Returns: Company info, web presence

For each NAME found (if full name):
- ✅ Dehashed (name search)
  Returns: Additional emails, phones
```

---

### 2️⃣ NAME Input (Person)

#### Phase 1: Direct Search

```
APIs to call:
- ✅ Dehashed (name search)
  Returns: emails, phones, addresses, usernames
- ✅ Tavily (web search for "Name email contact")
  Returns: web mentions, social profiles
```

#### Phase 2: Enrichment

```
For each EMAIL found in Phase 1:
- ✅ Snov (get profile by email)
- ✅ Dehashed (email search)
  Returns: LinkedIn, company, position

For each PHONE found in Phase 1:
- ✅ Dehashed (phone search)
  Returns: Additional data, validation

For each USERNAME found in Phase 1:
- ✅ Tavily (web search)
  Returns: Social profiles, online presence
```

#### Phase 3: Deep Dive

```
For each DOMAIN found in Phase 2:
- ✅ Tavily (web search)
- ✅ Snov (domain emails count)
  Returns: Company relationships

For each LINKEDIN URL found:
- ✅ Snov (add url for search)
- ✅ Snov (get emails from url)
  Returns: Professional network
```

---

### 3️⃣ EMAIL Input

#### Phase 1: Direct Search

```
APIs to call:
- ✅ Dehashed (email search)
  Returns: names, phones, addresses, usernames
- ✅ Snov (get profile by email)
  Returns: LinkedIn, company, position, social
- ✅ Tavily (web search for email)
  Returns: web mentions
```

#### Phase 2: Enrichment

```
Extract DOMAIN from email:
- ✅ Tavily (web search for domain)
- ✅ Snov (domain emails count)
  Returns: Company info, other employees

For each PHONE found in Phase 1:
- ✅ Dehashed (phone search)
  Returns: Validation, additional data

For each USERNAME found in Phase 1:
- ✅ Dehashed (username search)
- ✅ Tavily (web search)
  Returns: Social profiles

For NAME found in Phase 1:
- ✅ Dehashed (name search)
  Returns: Additional contacts
```

#### Phase 3: Deep Dive

```
For each LINKEDIN URL found:
- ✅ Snov (add url for search)
- ✅ Snov (get emails from url)
  Returns: Professional details

For other EMAILS found (colleagues):
- ✅ Snov (get profile by email)
  Returns: Professional network
```

---

### 4️⃣ USERNAME Input

#### Phase 1: Direct Search

```
APIs to call:
- ✅ Dehashed (username search)
  Returns: emails, names, phones, addresses
- ✅ Tavily (web search for username)
  Returns: social profiles, websites, mentions
```

#### Phase 2: Enrichment

```
For each EMAIL found in Phase 1:
- ✅ Dehashed (email search)
- ✅ Snov (get profile by email)
  Returns: Full profile, company

For each PHONE found in Phase 1:
- ✅ Dehashed (phone search)
  Returns: Additional data

For each NAME found in Phase 1:
- ✅ Dehashed (name search)
  Returns: More contacts
```

#### Phase 3: Deep Dive

```
For each DOMAIN found in Phase 2:
- ✅ Tavily (web search)
- ✅ Snov (domain emails count)
  Returns: Company connections

For each LINKEDIN URL found:
- ✅ Snov (add url for search)
- ✅ Snov (get emails from url)
  Returns: Professional profile
```

---

## 📋 API Output Formats (for Phase Processing)

### Dehashed Output Structure

```javascript
{
  entries: [
    {
      id: "string",
      email: "string",           // → Use in Phase 2
      username: "string",        // → Use in Phase 2
      password: "string",
      name: "string",            // → Use in Phase 2
      phone: "string",           // → Use in Phase 2
      address: "string",
      database_name: "string"
    }
  ],
  total: number,
  count: number
}

EXTRACT FOR NEXT PHASE:
- emails → Phase 2 email search
- usernames → Phase 2 username search
- names → Phase 2 name search
- phones → Phase 2 phone search
```

### Snov Get Profile Output

```javascript
{
  id: "string",
  name: "string",              // → Use in Phase 2
  firstName: "string",
  lastName: "string",
  emails: ["string"],          // → Use in Phase 2
  company: "string",           // → Extract domain
  position: "string",
  linkedinUrl: "string",       // → Use in Phase 3
  locality: "string",
  country: "string",
  socialLinks: {
    twitter: "string",
    facebook: "string"
  }
}

EXTRACT FOR NEXT PHASE:
- emails → Phase 2 email search
- company domain → Phase 2 domain search
- linkedinUrl → Phase 3 LinkedIn scrape
- name → Phase 2 name search
```

### Snov Domain Emails Count Output

```javascript
{
  success: true,
  result: number,              // Just count, no emails
  companyName: "string"        // → Can use for Tavily
}

EXTRACT FOR NEXT PHASE:
- companyName → Tavily web search
```

### Snov Add URL / Get Emails from URL Output

```javascript
{
  success: true,
  firstName: "string",
  lastName: "string",
  companyName: "string",
  emails: ["string"],          // → Use in Phase 3
  phones: ["string"],          // → Use in Phase 3
  position: "string",
  locality: "string",
  linkedinUrl: "string"
}

EXTRACT FOR NEXT PHASE:
- emails → Phase 3 email search
- phones → Phase 3 phone search
```

### Tavily Web Search Output

```javascript
{
  results: [
    {
      title: "string",
      url: "string",           // → Extract domains
      content: "string",       // → Parse for emails, phones, etc.
      score: number
    }
  ],
  answer: "string",            // AI summary (useful for knowledge card)
  count: number
}

EXTRACT FOR NEXT PHASE:
- Parse URLs for domains → Phase 2/3 domain search
- Parse content for emails → Phase 2/3 email search
- Use answer for knowledge card context
```

---

## 🎴 Knowledge Card Structure

### Card Types:

#### 1. Person Card

```javascript
{
  type: "person",
  confidence: "high|medium|low",
  data: {
    names: ["string"],              // Deduplicated
    emails: ["string"],             // Deduplicated
    phones: ["string"],             // Deduplicated
    usernames: ["string"],          // Deduplicated
    addresses: ["string"],          // Deduplicated
    socialProfiles: {
      linkedin: "url",
      twitter: "url",
      facebook: "url"
    },
    employment: [
      {
        company: "string",
        position: "string",
        domain: "string"
      }
    ],
    dataBreaches: [
      {
        source: "string",
        date: "string",
        exposedData: ["email", "password", "phone"]
      }
    ]
  },
  sources: ["dehashed", "snov", "tavily"],
  lastUpdated: "timestamp"
}
```

#### 2. Company Card

```javascript
{
  type: "company",
  confidence: "high|medium|low",
  data: {
    name: "string",
    domain: "string",
    employeeCount: number,
    knownEmployees: [
      {
        name: "string",
        email: "string",
        position: "string"
      }
    ],
    webPresence: {
      website: "url",
      description: "string",
      industry: "string"
    }
  },
  sources: ["snov", "tavily"],
  lastUpdated: "timestamp"
}
```

#### 3. Digital Footprint Card

```javascript
{
  type: "digital_footprint",
  confidence: "high|medium|low",
  data: {
    usernames: ["string"],
    platforms: [
      {
        platform: "string",
        url: "string",
        username: "string"
      }
    ],
    webMentions: [
      {
        url: "string",
        title: "string",
        snippet: "string"
      }
    ]
  },
  sources: ["dehashed", "tavily"],
  lastUpdated: "timestamp"
}
```

#### 4. Contact Information Card

```javascript
{
  type: "contact_info",
  confidence: "high|medium|low",
  data: {
    emails: [
      {
        email: "string",
        type: "personal|work",
        verified: boolean,
        sources: ["string"]
      }
    ],
    phones: [
      {
        phone: "string",
        type: "mobile|landline",
        verified: boolean,
        sources: ["string"]
      }
    ],
    addresses: ["string"]
  },
  sources: ["dehashed", "snov"],
  lastUpdated: "timestamp"
}
```

---

## 🚀 Implementation Strategy

### Phase Execution Rules:

1. **Phase 1**: Always execute, use direct APIs for input type
2. **Phase 2**: Only execute if Phase 1 found useful data
3. **Phase 3**: Only execute if Phase 2 found useful data
4. **Deduplication**: Track what's been searched to avoid duplicates
5. **Rate Limiting**: Add delays between API calls
6. **Parallel Execution**: Run same-phase calls in parallel

### Data Quality Scoring:

```javascript
confidence_score = number_of_sources * 0.4 + data_freshness * 0.3 + data_consistency * 0.3;
```

### Stop Conditions:

- Max depth: 3 phases
- Max API calls: 50 per search
- Max time: 2 minutes
- No new data found in phase

---

## 🛡️ APIs to AVOID (Based on Test Results)

❌ **DO NOT USE:**

- Snov Company Domain by Name (404 errors during polling)
- Any Snov endpoint requiring task polling (unreliable)

✅ **SAFE TO USE:**

- Dehashed (all endpoints)
- Snov (direct endpoints: get profile, domain count, url search)
- Tavily (all endpoints)

---

## 💡 Smart Extraction Logic

### Email Extraction from Domain:

```javascript
domain = email.split('@')[1];
```

### Name Parsing:

```javascript
// "John Doe" → firstName: "John", lastName: "Doe"
[firstName, ...rest] = name.split(' ');
lastName = rest.join(' ');
```

### Phone Normalization:

```javascript
// +1-234-567-8900 → +12345678900
phone = phone.replace(/[^0-9+]/g, '');
```

### Username from Email:

```javascript
// john.doe@example.com → johndoe
username = email.split('@')[0].replace(/[^a-z0-9]/gi, '');
```

---

## 📊 Output Priority for Knowledge Cards

**Priority 1 (Always show):**

- Primary emails
- Primary phones
- Full names
- LinkedIn profiles

**Priority 2 (Show if available):**

- Company/employment info
- Additional emails
- Usernames
- Addresses

**Priority 3 (Supplementary):**

- Data breaches
- Web mentions
- Social profiles
- Associates

---

This design ensures:

1. ✅ No polling APIs (all direct response)
2. ✅ Progressive data enrichment
3. ✅ Organized knowledge cards
4. ✅ Deduplication at each phase
5. ✅ Smart decision-making about next phase
