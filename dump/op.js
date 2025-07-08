🔧 Checking environment...
VM96 osint.t.js:295 ✅ All required environment variables are set
VM96 osint.t.js:303 
🚀 Starting comprehensive OSINT testing...
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 OSINT MODULE COMPREHENSIVE TESTING
VM96 osint.t.js:47 ============================================================
VM96 osint.t.js:72 🚀 Initializing OSINT module...
VM97 OSINT.js:45 [OSINT] Constructor called with: Object
VM97 OSINT.js:51 [OSINT] Initializing OSINT...
node:internal/process/warning:56  (node:15416) [DEP0040] DeprecationWarning: The `punycode` module is deprecated. Please use a userland alternative instead.
(Use `node --trace-deprecation ...` to show where the warning was created)
writeOut @ node:internal/process/warning:56
VM97 OSINT.js:53 [OSINT] Session data fetched: Object
VM97 OSINT.js:748 [OSINT] Status Update: Object
VM97 OSINT.js:64 [OSINT] osintNamespaces: osint-d35d3ee3-c7fd-4234-be7b-24619bcb4326
VM96 osint.t.js:51 ✅ OSINT initialized successfully
VM96 osint.t.js:53 📊 Result: {
  "sessionId": "c1d2153b-c639-481c-b7f6-cd67559f3fbe",
  "namespace": "osint-d35d3ee3-c7fd-4234-be7b-24619bcb4326"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Token Management Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:255 [SNOV] Refreshing access token...
VM97 OSINT.js:265 [SNOV] New access token obtained, expires at: Fri Jul 04 2025 18:23:48 GMT+0530 (India Standard Time)
VM96 osint.t.js:51 ✅ Snov.io token obtained
VM96 osint.t.js:53 📊 Result: {
  "tokenLength": 1033,
  "expiresAt": "2025-07-04T12:53:48.066Z"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Domain Search Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:298 [SNOV] Starting domain search for: twitter.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:307 {data: Array(0), meta: {…}, links: {…}} '----'
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Domain search started', taskHash: '21349665ab8e0c5b290b803579974b0f', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Domain search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "21349665ab8e0c5b290b803579974b0f",
  "task_type": "domain-search"
}
VM97 OSINT.js:589 [SNOV] Starting to poll task: 21349665ab8e0c5b290b803579974b0f type: domain-search
VM97 OSINT.js:614 [SNOV] Polling attempt 1/100 for task: 21349665ab8e0c5b290b803579974b0f (domain-search)
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:620 [SNOV] Task completed successfully: 21349665ab8e0c5b290b803579974b0f
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '21349665ab8e0c5b290b803579974b0f', taskType: 'domain-search', result: {…}}
VM96 osint.t.js:51 ✅ Domain search completed
VM96 osint.t.js:53 📊 Result: {
  "data": [],
  "meta": {
    "domain": "twitter.com",
    "task_hash": "21349665ab8e0c5b290b803579974b0f"
  },
  "links": {
    "result": "https://api.snov.io/v2/domain-search/result/21349665ab8e0c5b290b803579974b0f"
  },
  "status": "in_progress"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Domain Prospects Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:323 [SNOV] Starting domain prospects search for: twitter.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:332 {data: Array(0), meta: {…}, links: {…}} '----'
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Domain prospects search started', taskHash: '1ebf43be29700293bce20d8e72741e44', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Domain prospects search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "1ebf43be29700293bce20d8e72741e44",
  "task_type": "domain-prospects"
}
VM97 OSINT.js:589 [SNOV] Starting to poll task: 1ebf43be29700293bce20d8e72741e44 type: domain-prospects
VM97 OSINT.js:614 [SNOV] Polling attempt 1/100 for task: 1ebf43be29700293bce20d8e72741e44 (domain-prospects)
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:620 [SNOV] Task completed successfully: 1ebf43be29700293bce20d8e72741e44
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '1ebf43be29700293bce20d8e72741e44', taskType: 'domain-prospects', result: {…}}result: data: []links: []meta: {domain: 'twitter.com', tab: 'prospects', task_hash: '1ebf43be29700293bce20d8e72741e44', page: 1, positions: Array(0)}status: "in_progress"[[Prototype]]: Objectstatus: "Snov task completed"taskHash: "1ebf43be29700293bce20d8e72741e44"taskType: "domain-prospects"[[Prototype]]: Object
VM96 osint.t.js:51 ✅ Domain prospects search completed
VM96 osint.t.js:53 📊 Result: {
  "data": [],
  "meta": {
    "domain": "twitter.com",
    "tab": "prospects",
    "task_hash": "1ebf43be29700293bce20d8e72741e44",
    "page": 1,
    "positions": []
  },
  "links": [],
  "status": "in_progress"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Domain Emails Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:350 [SNOV] Starting domain emails search for: twitter.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:359 {data: Array(0), meta: {…}, links: {…}} '----'
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Domain emails search started', taskHash: '795979a46fe2137d48f91bc9584ecfdb', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Domain emails search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "795979a46fe2137d48f91bc9584ecfdb",
  "task_type": "domain-emails"
}
VM97 OSINT.js:589 [SNOV] Starting to poll task: 795979a46fe2137d48f91bc9584ecfdb type: domain-emails
VM97 OSINT.js:614 [SNOV] Polling attempt 1/100 for task: 795979a46fe2137d48f91bc9584ecfdb (domain-emails)
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:620 [SNOV] Task completed successfully: 795979a46fe2137d48f91bc9584ecfdb
VM97 OSINT.js:717 [SNOV] Stored 50 documents in vector store for task: 795979a46fe2137d48f91bc9584ecfdb
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '795979a46fe2137d48f91bc9584ecfdb', taskType: 'domain-emails', result: {…}}
VM96 osint.t.js:51 ✅ Domain emails search completed
VM96 osint.t.js:53 📊 Result: {
  "data": [
    {
      "email": "us@twitter.com"
    },
    {
      "email": "copyright@twitter.com"
    },
    {
      "email": "press@twitter.com"
    },
    {
      "email": "info@twitter.com"
    },
    {
      "email": "domains@twitter.com"
    },
    {
      "email": "live@twitter.com"
    },
    {
      "email": "notify@twitter.com"
    },
    {
      "email": "domains-tech@twitter.com"
    },
    {
      "email": "trademarks@twitter.com"
    },
    {
      "email": "mytwitterstory@twitter.com"
    },
    {
      "email": "rarequest-recruiting@twitter.com"
    },
    {
      "email": "api@twitter.com"
    },
    {
      "email": "partner@twitter.com"
    },
    {
      "email": "mopubpaymentsupport@twitter.com"
    },
    {
      "email": "ar-adsexchange@twitter.com"
    },
    {
      "email": "search@twitter.com"
    },
    {
      "email": "share@twitter.com"
    },
    {
      "email": "peering@twitter.com"
    },
    {
      "email": "gary@twitter.com"
    },
    {
      "email": "ir@twitter.com"
    },
    {
      "email": "support@twitter.com"
    },
    {
      "email": "lawenforcement@twitter.com"
    },
    {
      "email": "mopub-datareports@twitter.com"
    },
    {
      "email": "mobilepartnerships@twitter.com"
    },
    {
      "email": "nonprofits@twitter.com"
    },
    {
      "email": "team@twitter.com"
    },
    {
      "email": "is@twitter.com"
    },
    {
      "email": "password@twitter.com"
    },
    {
      "email": "theodore@twitter.com"
    },
    {
      "email": "no-reply@twitter.com"
    },
    {
      "email": "bootstrap@twitter.com"
    },
    {
      "email": "opensource@twitter.com"
    },
    {
      "email": "company@twitter.com"
    },
    {
      "email": "confirm@twitter.com"
    },
    {
      "email": "politics@twitter.com"
    },
    {
      "email": "conversations@twitter.com"
    },
    {
      "email": "google-play-emails@twitter.com"
    },
    {
      "email": "news@twitter.com"
    },
    {
      "email": "verify@twitter.com"
    },
    {
      "email": "music@twitter.com"
    },
    {
      "email": "noc@twitter.com"
    },
    {
      "email": "contentpaymentsupport@twitter.com"
    },
    {
      "email": "windows@twitter.com"
    },
    {
      "email": "security@twitter.com"
    },
    {
      "email": "notification@twitter.com"
    },
    {
      "email": "amp@twitter.com"
    },
    {
      "email": "cortex-jobs@twitter.com"
    },
    {
      "email": "asavvides@twitter.com"
    },
    {
      "email": "ux@twitter.com"
    },
    {
      "email": "t@twitter.com"
    }
  ],
  "meta": {
    "domain": "twitter.com",
    "tab": "emails",
    "task_hash": "795979a46fe2137d48f91bc9584ecfdb",
    "next": "254a0694460621f2b3a43ddfbde2f182995ceaf7de81e4149b38d5838270e9e3d68ea7a6d0682bebc3df1678f8b95b3b789a0988225d",
    "total_count": 211752
  },
  "links": {
    "next": "https://api.snov.io/v2/domain-search/domain-emails/start?domain=twitter.com&next=254a0694460621f2b3a43ddfbde2f182995ceaf7de81e4149b38d5838270e9e3d68ea7a6d0682bebc3df1678f8b95b3b789a0988225d"
  },
  "status": "completed"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Generic Contacts Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:377 [SNOV] Starting generic contacts search for: twitter.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:386 {data: Array(0), meta: {…}, links: {…}} '----'
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Generic contacts search started', taskHash: 'ecc91ef74c36a778a966b5453e62a958', domain: 'twitter.com'}domain: "twitter.com"status: "Generic contacts search started"taskHash: "ecc91ef74c36a778a966b5453e62a958"[[Prototype]]: Object
VM96 osint.t.js:51 ✅ Generic contacts search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "ecc91ef74c36a778a966b5453e62a958",
  "task_type": "generic-contacts"
}
VM97 OSINT.js:589 [SNOV] Starting to poll task: ecc91ef74c36a778a966b5453e62a958 type: generic-contacts
VM97 OSINT.js:614 [SNOV] Polling attempt 1/100 for task: ecc91ef74c36a778a966b5453e62a958 (generic-contacts)
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:620 [SNOV] Task completed successfully: ecc91ef74c36a778a966b5453e62a958
VM97 OSINT.js:717 [SNOV] Stored 41 documents in vector store for task: ecc91ef74c36a778a966b5453e62a958
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Snov task completed', taskHash: 'ecc91ef74c36a778a966b5453e62a958', taskType: 'generic-contacts', result: {…}}
VM96 osint.t.js:51 ✅ Generic contacts search completed
VM96 osint.t.js:53 📊 Result: {
  "data": [
    {
      "email": "press@twitter.com"
    },
    {
      "email": "info@twitter.com"
    },
    {
      "email": "live@twitter.com"
    },
    {
      "email": "partner@twitter.com"
    },
    {
      "email": "support@twitter.com"
    },
    {
      "email": "team@twitter.com"
    },
    {
      "email": "company@twitter.com"
    },
    {
      "email": "news@twitter.com"
    },
    {
      "email": "music@twitter.com"
    },
    {
      "email": "security@twitter.com"
    },
    {
      "email": "staff@twitter.com"
    },
    {
      "email": "advertising@twitter.com"
    },
    {
      "email": "design@twitter.com"
    },
    {
      "email": "connect@twitter.com"
    },
    {
      "email": "helpdesk@twitter.com"
    },
    {
      "email": "story@twitter.com"
    },
    {
      "email": "research@twitter.com"
    },
    {
      "email": "help@twitter.com"
    },
    {
      "email": "contact@twitter.com"
    },
    {
      "email": "photos@twitter.com"
    },
    {
      "email": "coach@twitter.com"
    },
    {
      "email": "hr@twitter.com"
    },
    {
      "email": "event@twitter.com"
    },
    {
      "email": "london@twitter.com"
    },
    {
      "email": "newsletter@twitter.com"
    },
    {
      "email": "ads@twitter.com"
    },
    {
      "email": "agency@twitter.com"
    },
    {
      "email": "feedback@twitter.com"
    },
    {
      "email": "marketing@twitter.com"
    },
    {
      "email": "procurement@twitter.com"
    },
    {
      "email": "tech@twitter.com"
    },
    {
      "email": "pro@twitter.com"
    },
    {
      "email": "recruiting@twitter.com"
    },
    {
      "email": "compliance@twitter.com"
    },
    {
      "email": "employment@twitter.com"
    },
    {
      "email": "client@twitter.com"
    },
    {
      "email": "events@twitter.com"
    },
    {
      "email": "career@twitter.com"
    },
    {
      "email": "seo@twitter.com"
    },
    {
      "email": "community@twitter.com"
    },
    {
      "email": "director@twitter.com"
    }
  ],
  "meta": {
    "domain": "twitter.com",
    "tab": "service",
    "task_hash": "ecc91ef74c36a778a966b5453e62a958",
    "next": "",
    "total_count": 41
  },
  "links": {
    "next": ""
  },
  "status": "completed"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Emails by Domain by Name Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:402 [SNOV] Starting emails by domain by name search for: (2) [{…}, {…}]
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:435  [SNOV] Emails by domain by name search failed: {errors: Array(1)}errors: Array(1)0: {rows.0.domain: "This is free domain so the accurate search can't be done"}length: 1[[Prototype]]: Array(0)[[Prototype]]: Object
startEmailsByDomainByName @ VM97 OSINT.js:435
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
runOSINTTests @ VM96 osint.t.js:172
await in runOSINTTests
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:58 ❌ Emails by domain by name search failed
VM96 osint.t.js:59  🚨 Error: Request failed with status code 422
logError @ VM96 osint.t.js:59
runOSINTTests @ VM96 osint.t.js:181
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Company Domain by Name Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:533 [SNOV] Starting company domain by name search for: (3) ['Google', 'Microsoft', 'Apple']
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:545 {data: {…}, meta: {…}} '----'
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Company domain by name search started', taskHash: '269cfbd4330728b92a96f96792d51f88', names: Array(3)}
VM96 osint.t.js:51 ✅ Company domain by name search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "269cfbd4330728b92a96f96792d51f88",
  "task_type": "company-domain-by-name"
}
VM97 OSINT.js:589 [SNOV] Starting to poll task: 269cfbd4330728b92a96f96792d51f88 type: company-domain-by-name
VM97 OSINT.js:614 [SNOV] Polling attempt 1/100 for task: 269cfbd4330728b92a96f96792d51f88 (company-domain-by-name)
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:620 [SNOV] Task completed successfully: 269cfbd4330728b92a96f96792d51f88
VM97 OSINT.js:717 [SNOV] Stored 3 documents in vector store for task: 269cfbd4330728b92a96f96792d51f88
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '269cfbd4330728b92a96f96792d51f88', taskType: 'company-domain-by-name', result: {…}}
VM96 osint.t.js:51 ✅ Company domain by name search completed
VM96 osint.t.js:53 📊 Result: {
  "status": "completed",
  "data": [
    {
      "name": "Google",
      "result": {
        "domain": "goo.gle"
      }
    },
    {
      "name": "Microsoft",
      "result": {
        "domain": "microsoft.com"
      }
    },
    {
      "name": "Apple",
      "result": {
        "domain": "apple.com"
      }
    }
  ],
  "meta": {
    "names": [
      "Google",
      "Microsoft",
      "Apple"
    ],
    "task_hash": "269cfbd4330728b92a96f96792d51f88"
  }
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io LinkedIn Profiles Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:561 [SNOV] Starting LinkedIn profiles by URLs search for: (2) ['https://www.linkedin.com/in/sundarpichai/', 'https://www.linkedin.com/in/satyanadella/']
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:573 {data: {…}, meta: {…}} '----'
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'LinkedIn profiles by URLs search started', taskHash: '4f2a70cf04f29814a6786652b33537c6', urls: Array(2)}
VM96 osint.t.js:51 ✅ LinkedIn profiles search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "4f2a70cf04f29814a6786652b33537c6",
  "task_type": "li-profiles-by-urls"
}
VM97 OSINT.js:589 [SNOV] Starting to poll task: 4f2a70cf04f29814a6786652b33537c6 type: li-profiles-by-urls
VM97 OSINT.js:614 [SNOV] Polling attempt 1/100 for task: 4f2a70cf04f29814a6786652b33537c6 (li-profiles-by-urls)
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:620 [SNOV] Task completed successfully: 4f2a70cf04f29814a6786652b33537c6
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '4f2a70cf04f29814a6786652b33537c6', taskType: 'li-profiles-by-urls', result: {…}}
VM96 osint.t.js:51 ✅ LinkedIn profiles search completed
VM96 osint.t.js:53 📊 Result: {
  "status": "in_progress",
  "data": [],
  "meta": {
    "urls": [
      "https://www.linkedin.com/in/sundarpichai/",
      "https://www.linkedin.com/in/satyanadella/"
    ],
    "task_hash": "4f2a70cf04f29814a6786652b33537c6"
  }
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Direct API Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:512 [SNOV] Getting domain emails count for: twitter.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Domain emails count retrieved', domain: 'twitter.com', count: 211752}
VM96 osint.t.js:51 ✅ Domain emails count retrieved
VM96 osint.t.js:53 📊 Result: {
  "success": true,
  "domain": "twitter.com",
  "webmail": false,
  "result": 211752
}
VM97 OSINT.js:489 [SNOV] Getting profile by email: john.doe@google.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Profile retrieved by email', email: 'john.doe@google.com', result: {…}}
VM96 osint.t.js:51 ✅ Profile by email retrieved
VM96 osint.t.js:53 📊 Result: {
  "success": false,
  "result": "We couldn't find profile with this email"
}
VM97 OSINT.js:443 [SNOV] Adding URL for search: https://www.linkedin.com/in/sundarpichai/
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'URL added for search', url: 'https://www.linkedin.com/in/sundarpichai/', result: {…}}
VM96 osint.t.js:51 ✅ URL added for search
VM96 osint.t.js:53 📊 Result: {
  "success": true
}
VM97 OSINT.js:466 [SNOV] Getting emails from URL: https://www.linkedin.com/in/sundarpichai/
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:748 [OSINT] Status Update: {status: 'Emails retrieved from URL', url: 'https://www.linkedin.com/in/sundarpichai/', result: {…}}
VM96 osint.t.js:51 ✅ Emails from URL retrieved
VM96 osint.t.js:53 📊 Result: {
  "success": true,
  "data": {
    "id": "b50018ce53af3816ce88d1e07ff1492635ee64e4f4bd7e06a62b371dffb19eaaf7bc8b333b34",
    "name": "Sundar  Pichai",
    "firstName": "Sundar",
    "lastName": "Pichai",
    "sourcePage": "https://www.linkedin.com/in/sundarpichai/",
    "source": "linkedIn",
    "industry": null,
    "country": "United States",
    "locality": "Mountain View, California, United States",
    "skills": [],
    "links": "https://www.linkedin.com/in/sundarpichai/:linkedIn",
    "currentJob": [
      {
        "companyName": "Google",
        "position": "CEO",
        "socialLink": "https://www.linkedin.com/company/1441",
        "site": "https://goo.gle/3DLEokh",
        "locality": "Mountain View, California, United States",
        "state": "CA",
        "city": "Mountain View",
        "street": "1600 Amphitheatre Parkway",
        "street2": null,
        "postal": "94043",
        "founded": "1998",
        "startDate": null,
        "endDate": null,
        "size": "10001+",
        "industry": "Computer Software",
        "companyType": "Public Company",
        "country": "United States"
      }
    ],
    "previousJob": [],
    "social": [
      {
        "link": "https://www.linkedin.com/in/sundarpichai/",
        "source": "linkedIn"
      }
    ],
    "emails": []
  }
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Convenience Method Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:298 [SNOV] Starting domain search for: example.com
VM97 OSINT.js:251 [SNOV] Using existing valid token
VM97 OSINT.js:317  [SNOV] Domain search failed: {errors: Array(1)}
startDomainSearch @ VM97 OSINT.js:317
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
runSnovTaskWithPolling @ VM97 OSINT.js:729
runOSINTTests @ VM96 osint.t.js:259
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM97 OSINT.js:740  [SNOV] Task with polling failed: Request failed with status code 422
runSnovTaskWithPolling @ VM97 OSINT.js:740
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
runOSINTTests @ VM96 osint.t.js:259
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:58 ❌ Convenience method failed
VM96 osint.t.js:59  🚨 Error: Request failed with status code 422
logError @ VM96 osint.t.js:59
runOSINTTests @ VM96 osint.t.js:265
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 TEST SUMMARY
VM96 osint.t.js:47 ============================================================
VM96 osint.t.js:270 🎉 OSINT testing completed!
VM96 osint.t.js:271 📊 Namespace used: osint-d35d3ee3-c7fd-4234-be7b-24619bcb4326
VM96 osint.t.js:272 ⏰ Test duration: Complete
VM96 osint.t.js:273 💾 All data stored in vector store and OSINT dump