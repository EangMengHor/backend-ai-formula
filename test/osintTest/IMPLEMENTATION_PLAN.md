# OSINT Mesh Workflow - Implementation Plan

**Based on actual API output analysis - November 6, 2025**

---

## 🎯 Goal

Create a "mesh" workflow that takes ONE input (phone/name/email/username) and intelligently chains API calls to build a complete intelligence profile.

---

## 📊 API Output Understanding

### Dehashed API Structure
```javascript
{
  entries: [  // Array of breach records
    {
      id: "string",
      email: ["email@example.com"],      // Array!
      username: ["username123"],         // Array!
      password: ["plaintext"],           // Array!
      hashed_password: ["hash:||TYPE"],  // Array!
      name: ["Full Name"],               // Array!
      phone: ["+1234567890"],            // Array!
      address: ["123 Main St"],          // Array!
      url: ["website.com"],              // Array!
      database_name: "Breach Source"     // String
    }
  ],
  total: 500,  // Total matches
  count: 500,  // Returned count
  page: 1
}
```

**Key Insight**: All fields are ARRAYS (even single values)! Must handle with `field[0]` or iterate.

### Snov.io Profile Structure
```javascript
{
  success: true/false,
  name: "Full Name",
  firstName: "First",
  lastName: "Last",
  emails: ["email@example.com"],
  company: "Company Name",
  position: "Job Title",
  linkedinUrl: "https://linkedin.com/in/profile",
  locality: "City, State",
  country: "Country",
  socialLinks: {
    twitter: "url",
    facebook: "url"
  }
}
```

**Key Insight**: Returns professional info. Good for LinkedIn/company context.

### Snov.io Domain Count Structure
```javascript
{
  success: true,
  domain: "example.com",
  webmail: true,  // If it's a webmail domain
  result: 0       // Email count (0 if webmail)
}
```

**Key Insight**: Only gives count, not actual emails. Webmail domains return 0.

### Tavily Search Structure
```javascript
{
  results: [
    {
      url: "https://...",
      title: "Page Title",
      content: "Snippet text...",  // Can parse for emails/phones!
      score: 0.95,
      raw_content: null
    }
  ],
  answer: "AI-generated summary...",  // Useful for knowledge cards!
  count: 5
}
```

**Key Insight**: The `content` field contains text we can parse for emails/phones. The `answer` provides context.

---

## 🔄 Workflow Design by Input Type

### INPUT 1️⃣: EMAIL

```
email@example.com
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 1: Direct Search                              │
├─────────────────────────────────────────────────────┤
│ 1. Dehashed email search                            │
│    Extract: names[], phones[], usernames[],         │
│             addresses[], database_name              │
│                                                      │
│ 2. Snov get profile by email                        │
│    Extract: company, position, linkedinUrl,         │
│             socialLinks                              │
│                                                      │
│ 3. Extract domain from email → "example.com"        │
│    Tavily search: "example.com company info"        │
│    Extract: AI answer, domains from URLs            │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 2: Enrich top 3-5 discoveries                 │
├─────────────────────────────────────────────────────┤
│ For each PHONE found (limit 3):                     │
│   → Dehashed phone search                           │
│   → Extract more emails, names, usernames           │
│                                                      │
│ For each USERNAME found (limit 3):                  │
│   → Dehashed username search                        │
│   → Tavily search for social profiles               │
│                                                      │
│ For each NAME found (limit 3):                      │
│   → Dehashed name search                            │
│   → Extract more emails, phones                     │
│                                                      │
│ For LINKEDIN URL (if found):                        │
│   → Snov add URL (then get emails from URL)         │
│   → Extract professional emails/phones              │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│ KNOWLEDGE CARDS                                      │
├─────────────────────────────────────────────────────┤
│ • Person Profile                                     │
│ • Contact Information                                │
│ • Professional/Employment                            │
│ • Digital Footprint                                  │
│ • Data Breaches                                      │
└─────────────────────────────────────────────────────┘
```

### INPUT 2️⃣: PHONE

```
+1234567890
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 1: Direct Search                              │
├─────────────────────────────────────────────────────┤
│ 1. Dehashed phone search                            │
│    Extract: emails[], names[], usernames[],         │
│             addresses[]                              │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 2: Enrich discoveries                         │
├─────────────────────────────────────────────────────┤
│ For each EMAIL found (limit 5):                     │
│   → Dehashed email search                           │
│   → Snov get profile                                │
│   → Extract company, LinkedIn, social               │
│                                                      │
│ For each USERNAME found (limit 3):                  │
│   → Dehashed username search                        │
│   → Tavily web search                               │
│                                                      │
│ For each NAME found (limit 3):                      │
│   → Dehashed name search                            │
│   → Get more contact info                           │
└─────────────────────────────────────────────────────┘
```

### INPUT 3️⃣: NAME

```
John Doe
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 1: Direct Search                              │
├─────────────────────────────────────────────────────┤
│ 1. Dehashed name search                             │
│    Extract: emails[], phones[], usernames[],        │
│             addresses[]                              │
│                                                      │
│ 2. Tavily search: "John Doe email contact"          │
│    Extract: Web mentions, parse content for         │
│             emails/phones                            │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 2: Enrich discoveries                         │
├─────────────────────────────────────────────────────┤
│ Same as phone workflow                               │
└─────────────────────────────────────────────────────┘
```

### INPUT 4️⃣: USERNAME

```
johndoe123
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 1: Direct Search                              │
├─────────────────────────────────────────────────────┤
│ 1. Dehashed username search                         │
│    Extract: emails[], names[], phones[]             │
│                                                      │
│ 2. Tavily search: "johndoe123 profile"              │
│    Extract: Social profiles, websites               │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│ PHASE 2: Enrich discoveries                         │
├─────────────────────────────────────────────────────┤
│ Same as phone workflow                               │
└─────────────────────────────────────────────────────┘
```

---

## 💾 Data Extraction Functions

### From Dehashed Entry
```javascript
function extractFromDehashedEntry(entry) {
  return {
    emails: entry.email || [],          // Already array
    phones: entry.phone || [],          // Already array
    names: entry.name || [],            // Already array
    usernames: entry.username || [],    // Already array
    addresses: entry.address || [],     // Already array
    passwords: entry.password || [],    // Already array
    breach: entry.database_name || ''   // String
  };
}
```

### From Snov Profile
```javascript
function extractFromSnovProfile(profile) {
  if (!profile.success) return null;
  
  return {
    name: profile.name || `${profile.firstName} ${profile.lastName}`,
    emails: profile.emails || [],
    company: profile.company || null,
    position: profile.position || null,
    linkedin: profile.linkedinUrl || null,
    location: profile.locality ? `${profile.locality}, ${profile.country}` : null,
    socialLinks: profile.socialLinks || {}
  };
}
```

### From Tavily Results
```javascript
function extractFromTavily(results) {
  const extracted = {
    aiSummary: results.answer,
    domains: [],
    parsedEmails: [],
    parsedPhones: []
  };
  
  results.results.forEach(result => {
    // Extract domain from URL
    const domain = new URL(result.url).hostname;
    extracted.domains.push(domain);
    
    // Parse content for emails
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const emails = result.content?.match(emailRegex) || [];
    extracted.parsedEmails.push(...emails);
    
    // Parse content for phones (US format)
    const phoneRegex = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g;
    const phones = result.content?.match(phoneRegex) || [];
    extracted.parsedPhones.push(...phones);
  });
  
  return extracted;
}
```

---

## 🎴 Knowledge Card Structure

### Card 1: Person Profile
```javascript
{
  type: "person_profile",
  primaryName: "John Doe",  // Most common name
  alternateNames: ["J. Doe", "Johnny Doe"],
  confidence: "high",  // Based on source count
  sources: 12
}
```

### Card 2: Contact Information
```javascript
{
  type: "contact_info",
  emails: [
    {
      email: "john@example.com",
      sources: 5,
      verified: true,  // If found in multiple places
      type: "work"     // work/personal based on domain
    }
  ],
  phones: [
    {
      phone: "+1234567890",
      sources: 3,
      verified: true
    }
  ],
  addresses: ["123 Main St, City, State"]
}
```

### Card 3: Professional Profile
```javascript
{
  type: "professional",
  currentCompany: "Example Corp",
  position: "Software Engineer",
  linkedinUrl: "https://linkedin.com/in/johndoe",
  workEmails: ["john@company.com"],
  location: "San Francisco, CA"
}
```

### Card 4: Digital Footprint
```javascript
{
  type: "digital_footprint",
  usernames: ["johndoe123", "jdoe"],
  socialProfiles: {
    twitter: "url",
    facebook: "url"
  },
  websites: ["personal-site.com"],
  onlineMentions: 25  // From Tavily
}
```

### Card 5: Security/Breaches
```javascript
{
  type: "data_breaches",
  totalBreaches: 8,
  breaches: [
    {
      source: "Database Name",
      exposedData: ["email", "password", "phone"],
      hasPassword: true
    }
  ],
  riskLevel: "high"  // Based on breach count
}
```

---

## ⚙️ Implementation Guidelines

### 1. Deduplication Strategy
```javascript
// Use Sets for automatic deduplication
const allEmails = new Set();
const allPhones = new Set();
const allNames = new Set();

// Track what we've searched to avoid loops
const searched = new Set();
function markSearched(type, value) {
  searched.add(`${type}:${value}`);
}
function hasSearched(type, value) {
  return searched.has(`${type}:${value}`);
}
```

### 2. Rate Limiting
```javascript
// Add delay between API calls
async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Between different API calls
await sleep(500);  // 500ms delay
```

### 3. Error Handling
```javascript
async function safeAPICall(apiFunction, ...args) {
  try {
    return await apiFunction(...args);
  } catch (error) {
    console.error(`API call failed: ${error.message}`);
    return null;  // Continue workflow even if one API fails
  }
}
```

### 4. Limits
```javascript
const LIMITS = {
  MAX_API_CALLS: 50,
  MAX_PHASE_2_EMAILS: 5,
  MAX_PHASE_2_PHONES: 3,
  MAX_PHASE_2_NAMES: 3,
  MAX_PHASE_2_USERNAMES: 3,
  MAX_DURATION_MS: 120000  // 2 minutes
};
```

---

## 📝 Next Steps

1. ✅ **API outputs documented** - We now understand the structure
2. ⏭️ **Create simple extractor functions** - Parse each API response
3. ⏭️ **Build Phase 1 workflows** - One for each input type
4. ⏭️ **Build Phase 2 logic** - Smart enrichment based on discoveries
5. ⏭️ **Create knowledge card generator** - Transform raw data to cards
6. ⏭️ **Add UI/frontend** - Display knowledge cards beautifully

---

## 🎯 Key Takeaways from API Analysis

✅ **Dehashed is the workhorse** - Returns the most actionable data  
✅ **All Dehashed fields are arrays** - Must handle properly  
✅ **Snov works best for professional info** - LinkedIn, company data  
✅ **Tavily provides context** - AI summaries + parseable content  
✅ **Webmail domains return 0 from Snov** - example.com, gmail.com, etc.  
✅ **LinkedIn scraping works** - But requires two-step process (add URL → get emails)  

---

**Status**: Ready to implement! 🚀
