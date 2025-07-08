 Checking environment...
VM96 osint.t.js:295 ✅ All required environment variables are set
VM96 osint.t.js:303 
🚀 Starting comprehensive OSINT testing...
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 OSINT MODULE COMPREHENSIVE TESTING
VM96 osint.t.js:47 ============================================================
VM96 osint.t.js:72 🚀 Initializing OSINT module...
VM97 OSINT.js:41 [OSINT] Constructor called with: Object
VM97 OSINT.js:47 [OSINT] Initializing OSINT...
node:internal/process/warning:56  (node:28052) [DEP0040] DeprecationWarning: The `punycode` module is deprecated. Please use a userland alternative instead.
(Use `node --trace-deprecation ...` to show where the warning was created)
writeOut @ node:internal/process/warning:56
VM97 OSINT.js:49 [OSINT] Session data fetched: Object
VM97 OSINT.js:704 [OSINT] Status Update: Object
VM97 OSINT.js:60 [OSINT] osintNamespaces: osint-d35d3ee3-c7fd-4234-be7b-24619bcb4326
VM96 osint.t.js:51 ✅ OSINT initialized successfully
VM96 osint.t.js:53 📊 Result: {
  "sessionId": "c1d2153b-c639-481c-b7f6-cd67559f3fbe",
  "namespace": "osint-d35d3ee3-c7fd-4234-be7b-24619bcb4326"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Token Management Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:251 [SNOV] Refreshing access token...
VM97 OSINT.js:261 [SNOV] New access token obtained, expires at: Fri Jul 04 2025 17:50:02 GMT+0530 (India Standard Time)
VM96 osint.t.js:51 ✅ Snov.io token obtained
VM96 osint.t.js:53 📊 Result: {
  "tokenLength": 1033,
  "expiresAt": "2025-07-04T12:20:02.493Z"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Domain Search Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:289 [SNOV] Starting domain search for: twitter.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Domain search started', taskHash: '21349665ab8e0c5b290b803579974b0f', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Domain search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "21349665ab8e0c5b290b803579974b0f",
  "task_type": "domain-search"
}
VM97 OSINT.js:550 [SNOV] Starting to poll task: 21349665ab8e0c5b290b803579974b0f type: domain-search
VM97 OSINT.js:575 [SNOV] Polling attempt 1/100 for task: 21349665ab8e0c5b290b803579974b0f (domain-search)
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:581 [SNOV] Task completed successfully: 21349665ab8e0c5b290b803579974b0f
VM97 OSINT.js:678 [SNOV] Stored 1 documents in vector store for task: 21349665ab8e0c5b290b803579974b0f
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '21349665ab8e0c5b290b803579974b0f', taskType: 'domain-search', result: {…}}
VM96 osint.t.js:51 ✅ Domain search completed
VM96 osint.t.js:53 📊 Result: {
  "data": {
    "company_name": "Twitter",
    "city": "San Francisco",
    "founded": "2006",
    "website": "twitter.com",
    "hq_phone": "",
    "industry": "Computer Software",
    "size": "5001-10000",
    "related_domains": [
      "twitter.de",
      "twitter.example.com",
      "twitter.org",
      "twitter.kz",
      "twitter.gov",
      "twitter.it",
      "twitter.info",
      "twitter.zendesk.com"
    ]
  },
  "meta": {
    "domain": "twitter.com",
    "task_hash": "21349665ab8e0c5b290b803579974b0f",
    "prospects_count": 5205,
    "emails_count": 211752,
    "generic_contacts_count": 41
  },
  "links": {
    "prospects": "https://api.snov.io/v2/domain-search/prospects/start?domain=twitter.com",
    "domain_emails": "https://api.snov.io/v2/domain-search/domain-emails/start?domain=twitter.com",
    "generic_contacts": "https://api.snov.io/v2/domain-search/generic-contacts/start?domain=twitter.com"
  },
  "status": "completed"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Domain Prospects Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:311 [SNOV] Starting domain prospects search for: twitter.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Domain prospects search started', taskHash: '1ebf43be29700293bce20d8e72741e44', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Domain prospects search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "1ebf43be29700293bce20d8e72741e44",
  "task_type": "domain-prospects"
}
VM97 OSINT.js:550 [SNOV] Starting to poll task: 1ebf43be29700293bce20d8e72741e44 type: domain-prospects
VM97 OSINT.js:575 [SNOV] Polling attempt 1/100 for task: 1ebf43be29700293bce20d8e72741e44 (domain-prospects)
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:581 [SNOV] Task completed successfully: 1ebf43be29700293bce20d8e72741e44
VM97 OSINT.js:678 [SNOV] Stored 20 documents in vector store for task: 1ebf43be29700293bce20d8e72741e44
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '1ebf43be29700293bce20d8e72741e44', taskType: 'domain-prospects', result: {…}}result: data: (20) [{…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}]0: {first_name: 'Keith', last_name: 'Coleman', position: 'VP Product', source_page: 'https://www.linkedin.com/in/keith-coleman-19b12b46/', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…8da044ab125d882d808d7282dd17ff0d4302b951dde245727'}1: {first_name: 'Derek', last_name: 'Handova', position: 'Twitter User', source_page: 'https://www.linkedin.com/in/derek-handova-13408aa8', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…51999950dcedff1a808caf7efd7f2bcbed519a2edd45fdcc0'}2: {first_name: 'Surabhi', last_name: 'Sharma', position: 'Sr. IT Product, Finance systems', source_page: 'https://www.linkedin.com/in/surabhi-sharma-bb3501118', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…5e9d2f7f123a7702453c551b0655c89411cd4598c076e0bc8'}3: {first_name: 'Charly', last_name: 'Nelson', position: 'Sr. Product Specialist', source_page: 'https://www.linkedin.com/in/charlynelson', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…7ba979452b282c25d876f85b6a08dbfac99f5e43b288a34c0'}4: {first_name: 'Del', last_name: 'Harvey', position: 'VP, Trust & Safety', source_page: 'https://www.linkedin.com/in/delharvey', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…7a7e444e76b6344210a9ff06872640c74c5d03a926d29428d'}5: {first_name: 'Rob', last_name: 'Bishop', position: 'Director of Product, Media Infrastructure & Machine Learning', source_page: 'https://www.linkedin.com/in/robertdavidbishop', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…d7cf637fb06c1c0420f2b7f4d612d47be0374f30ac3d44292'}6: {first_name: 'Yingjia', last_name: 'K.', position: 'Lead Program Manager', source_page: 'https://www.linkedin.com/in/yingjiayuan', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…ea00df9d3e69b283f0960f6618ac3ed95192e4e97e3d97d9a'}7: {first_name: 'Devoy', last_name: 'Peters', position: 'Freelance Journalist', source_page: 'https://www.linkedin.com/in/devoy-peters-a4b84131', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…a5f4dc287f76ee78dec4405695ead7fc1360b81580eb2d927'}8: {first_name: 'Beauty', last_name: 'Blogger', position: 'Freelancer', source_page: 'https://www.linkedin.com/in/beautyboxandbubbles', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…b164e19beca901c8acb4bf8c69b34a7256fbb0e30fe90a87d'}9: {first_name: 'Siri', last_name: 'Nybakk', position: 'Ads Policy Domain Specialist', source_page: 'https://www.linkedin.com/in/sirinybakk', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…f175af95f1bf834e0a2bf128d84fa1623a1279f84bf5ac683'}10: {first_name: 'Tyree', last_name: 'Stevenson', position: 'Associate Product Manager On Ads Prediction', source_page: 'https://www.linkedin.com/in/tyree-stevenson-0290b6100', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…b0e63f2cf66df0bf4ffc4b9d44fbf4d7c403bdba4324e5ce7'}11: {first_name: 'Jesse', last_name: 'Cohn', position: 'Board Member', source_page: 'https://www.linkedin.com/in/jesse-cohn-52300950', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…87cd1f4930d32520435a925b06ff10816e153f5fb65c5147d'}12: {first_name: 'Robert', last_name: 'Johnson', position: 'Engineer', source_page: 'https://www.linkedin.com/in/robertjohnson11/', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…26a3bbe6b63e9587a6c505df142d7d51dcbf07c8cc5b66e4d'}13: {first_name: 'Ian', last_name: 'Downes', position: 'Director of Engineering, Compute Platform', source_page: 'https://www.linkedin.com/in/ndwns', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…b13b520bfcdd81e8d226a976b496e028378a7384cb2cc1f23'}14: {first_name: 'Melissa', last_name: 'Barnes', position: 'VP of Canada and Latin America', source_page: 'https://www.linkedin.com/in/melissabarnes123/', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…c42e0799716731f41a5dcc2224a2887a7d6016b8eabc932b2'}15: {first_name: 'Janeen', last_name: 'Ling', position: 'Sr. Director, People Systems & Services', source_page: 'https://www.linkedin.com/in/janeenling', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…9ed5d8c4ea70eb9163ae01505825d64564f15d230148e1579'}16: {first_name: 'Erick', last_name: 'D. McAfee', position: 'Senior Industry Manager', source_page: 'https://www.linkedin.com/in/erickdmcafee/', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…5cc41ce72d8ee930fca375961473d4933cabf062600625ffc'}17: {first_name: 'Lynne', last_name: 'Taylor', position: 'Content Strategist', source_page: 'https://www.linkedin.com/in/lynnevtaylor', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…77ee34c79632d315c83350de0f6cbc520da2cb3a82d1139ab'}18: {first_name: 'Yuki', last_name: 'H.', position: 'Public Policy Manager, Japan', source_page: 'https://www.linkedin.com/in/yuki-h-a4592926', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…034c09b6971fb4b6da6beb8ef4b462ec24abcb3ea1b52da96'}19: {first_name: 'Oshiden,', last_name: 'Katz', position: 'Senior Director of Sales', source_page: 'https://www.linkedin.com/in/oshiden-katz-945b004', search_emails_start: 'https://api.snov.io/v2/domain-search/prospects/sea…b6318a3aa6a7ae00371f0521e2cb94bd79c4bdcc2c6c9aca7'}length: 20[[Prototype]]: Array(0)links: {next: 'https://api.snov.io/v2/domain-search/prospects/start?domain=twitter.com&page=2'}meta: {domain: 'twitter.com', tab: 'prospects', task_hash: '1ebf43be29700293bce20d8e72741e44', page: 1, positions: Array(0), …}status: "completed"[[Prototype]]: Objectstatus: "Snov task completed"taskHash: "1ebf43be29700293bce20d8e72741e44"taskType: "domain-prospects"[[Prototype]]: Object
VM96 osint.t.js:51 ✅ Domain prospects search completed
VM96 osint.t.js:53 📊 Result: {
  "data": [
    {
      "first_name": "Keith",
      "last_name": "Coleman",
      "position": "VP Product",
      "source_page": "https://www.linkedin.com/in/keith-coleman-19b12b46/",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/196a5af5000b517ffe2637e7879ac88bd1b30e5695cc08da044ab125d882d808d7282dd17ff0d4302b951dde245727"
    },
    {
      "first_name": "Derek",
      "last_name": "Handova",
      "position": "Twitter User",
      "source_page": "https://www.linkedin.com/in/derek-handova-13408aa8",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/d391c98bbfd632287f933c7a6e81376552f4d05a081e251999950dcedff1a808caf7efd7f2bcbed519a2edd45fdcc0"
    },
    {
      "first_name": "Surabhi",
      "last_name": "Sharma",
      "position": "Sr. IT Product, Finance systems",
      "source_page": "https://www.linkedin.com/in/surabhi-sharma-bb3501118",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/0dcacc615ad825024ca5028ca246ee2ebd2622459d0dc5e9d2f7f123a7702453c551b0655c89411cd4598c076e0bc8"
    },
    {
      "first_name": "Charly",
      "last_name": "Nelson",
      "position": "Sr. Product Specialist",
      "source_page": "https://www.linkedin.com/in/charlynelson",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/53133505029d477b61b65a904462901e9177909be14507ba979452b282c25d876f85b6a08dbfac99f5e43b288a34c0"
    },
    {
      "first_name": "Del",
      "last_name": "Harvey",
      "position": "VP, Trust & Safety",
      "source_page": "https://www.linkedin.com/in/delharvey",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/f26ffb9a16bd662d71dc5add1504e060691270e4c42107a7e444e76b6344210a9ff06872640c74c5d03a926d29428d"
    },
    {
      "first_name": "Rob",
      "last_name": "Bishop",
      "position": "Director of Product, Media Infrastructure & Machine Learning",
      "source_page": "https://www.linkedin.com/in/robertdavidbishop",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/738a49e0139877eda98924332118fe94fbb15ab6880d717d7cf637fb06c1c0420f2b7f4d612d47be0374f30ac3d44292"
    },
    {
      "first_name": "Yingjia",
      "last_name": "K.",
      "position": "Lead Program Manager",
      "source_page": "https://www.linkedin.com/in/yingjiayuan",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/30335b30da8a3bb486adb65c003d072777b47f3b3434bdeea00df9d3e69b283f0960f6618ac3ed95192e4e97e3d97d9a"
    },
    {
      "first_name": "Devoy",
      "last_name": "Peters",
      "position": "Freelance Journalist",
      "source_page": "https://www.linkedin.com/in/devoy-peters-a4b84131",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/937a0b75300c12cd0e32d095a948bcaf0c9256e3e13e57fa5f4dc287f76ee78dec4405695ead7fc1360b81580eb2d927"
    },
    {
      "first_name": "Beauty",
      "last_name": "Blogger",
      "position": "Freelancer",
      "source_page": "https://www.linkedin.com/in/beautyboxandbubbles",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/0b0ba4a484353c3f7789d9dc1c8d54e1d2c0a99653e409eb164e19beca901c8acb4bf8c69b34a7256fbb0e30fe90a87d"
    },
    {
      "first_name": "Siri",
      "last_name": "Nybakk",
      "position": "Ads Policy Domain Specialist",
      "source_page": "https://www.linkedin.com/in/sirinybakk",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/08cddfc88e19d4df646ca314cbd01f161a283973abf54d1f175af95f1bf834e0a2bf128d84fa1623a1279f84bf5ac683"
    },
    {
      "first_name": "Tyree",
      "last_name": "Stevenson",
      "position": "Associate Product Manager On Ads Prediction",
      "source_page": "https://www.linkedin.com/in/tyree-stevenson-0290b6100",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/5e36064035eba66a5d2d20cbfe04413e0a20269e58795ccb0e63f2cf66df0bf4ffc4b9d44fbf4d7c403bdba4324e5ce7"
    },
    {
      "first_name": "Jesse",
      "last_name": "Cohn",
      "position": "Board Member",
      "source_page": "https://www.linkedin.com/in/jesse-cohn-52300950",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/e32ea3a260041d7321af9b16054595df830550d98363e1687cd1f4930d32520435a925b06ff10816e153f5fb65c5147d"
    },
    {
      "first_name": "Robert",
      "last_name": "Johnson",
      "position": "Engineer",
      "source_page": "https://www.linkedin.com/in/robertjohnson11/",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/89a64cdb2a54fa8ba64d7a232dcb87b7531833dd4f0980726a3bbe6b63e9587a6c505df142d7d51dcbf07c8cc5b66e4d"
    },
    {
      "first_name": "Ian",
      "last_name": "Downes",
      "position": "Director of Engineering, Compute Platform",
      "source_page": "https://www.linkedin.com/in/ndwns",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/158d371b3c38e0994ecc6968b04c1b5a574c0d12bbe8fa1b13b520bfcdd81e8d226a976b496e028378a7384cb2cc1f23"
    },
    {
      "first_name": "Melissa",
      "last_name": "Barnes",
      "position": "VP of Canada and Latin America",
      "source_page": "https://www.linkedin.com/in/melissabarnes123/",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/97d944facac6d317efdc6542296afe8a8e6e5576b32e473c42e0799716731f41a5dcc2224a2887a7d6016b8eabc932b2"
    },
    {
      "first_name": "Janeen",
      "last_name": "Ling",
      "position": "Sr. Director, People Systems & Services",
      "source_page": "https://www.linkedin.com/in/janeenling",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/8d5e5667692753e2b3021626f467a1739c6ef1b04f185ee9ed5d8c4ea70eb9163ae01505825d64564f15d230148e1579"
    },
    {
      "first_name": "Erick",
      "last_name": "D. McAfee",
      "position": "Senior Industry Manager",
      "source_page": "https://www.linkedin.com/in/erickdmcafee/",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/0e4720d8252de0186dc4cc1bcd5cce03192083fdb5c8d195cc41ce72d8ee930fca375961473d4933cabf062600625ffc"
    },
    {
      "first_name": "Lynne",
      "last_name": "Taylor",
      "position": "Content Strategist",
      "source_page": "https://www.linkedin.com/in/lynnevtaylor",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/2465e00229ea246ac9c807c67d2b66f3bd5e8d3ce35ea5877ee34c79632d315c83350de0f6cbc520da2cb3a82d1139ab"
    },
    {
      "first_name": "Yuki",
      "last_name": "H.",
      "position": "Public Policy Manager, Japan",
      "source_page": "https://www.linkedin.com/in/yuki-h-a4592926",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/8ecd51f4e43d6623f779e4cffe663273f9813cf8e9d6ec4034c09b6971fb4b6da6beb8ef4b462ec24abcb3ea1b52da96"
    },
    {
      "first_name": "Oshiden,",
      "last_name": "Katz",
      "position": "Senior Director of Sales",
      "source_page": "https://www.linkedin.com/in/oshiden-katz-945b004",
      "search_emails_start": "https://api.snov.io/v2/domain-search/prospects/search-emails/start/d2cb9f011c11f0d4d897fdc967b491d99f006146f816789b6318a3aa6a7ae00371f0521e2cb94bd79c4bdcc2c6c9aca7"
    }
  ],
  "meta": {
    "domain": "twitter.com",
    "tab": "prospects",
    "task_hash": "1ebf43be29700293bce20d8e72741e44",
    "page": 1,
    "positions": [],
    "total_count": 5205
  },
  "links": {
    "next": "https://api.snov.io/v2/domain-search/prospects/start?domain=twitter.com&page=2"
  },
  "status": "completed"
}
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Domain Emails Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:335 [SNOV] Starting domain emails search for: twitter.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Domain emails search started', taskHash: '795979a46fe2137d48f91bc9584ecfdb', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Domain emails search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "795979a46fe2137d48f91bc9584ecfdb",
  "task_type": "domain-emails"
}
VM97 OSINT.js:550 [SNOV] Starting to poll task: 795979a46fe2137d48f91bc9584ecfdb type: domain-emails
VM97 OSINT.js:575 [SNOV] Polling attempt 1/100 for task: 795979a46fe2137d48f91bc9584ecfdb (domain-emails)
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:581 [SNOV] Task completed successfully: 795979a46fe2137d48f91bc9584ecfdb
VM97 OSINT.js:678 [SNOV] Stored 50 documents in vector store for task: 795979a46fe2137d48f91bc9584ecfdb
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Snov task completed', taskHash: '795979a46fe2137d48f91bc9584ecfdb', taskType: 'domain-emails', result: {…}}result: data: (50) [{…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}, {…}]links: {next: 'https://api.snov.io/v2/domain-search/domain-emails…0e9e3d68ea7a6d0682bebc3df1678f8b95b3b789a0988225d'}meta: {domain: 'twitter.com', tab: 'emails', task_hash: '795979a46fe2137d48f91bc9584ecfdb', next: '254a0694460621f2b3a43ddfbde2f182995ceaf7de81e4149b…0e9e3d68ea7a6d0682bebc3df1678f8b95b3b789a0988225d', total_count: 211752}status: "completed"[[Prototype]]: Objectstatus: "Snov task completed"taskHash: "795979a46fe2137d48f91bc9584ecfdb"taskType: "domain-emails"[[Prototype]]: Object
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
VM97 OSINT.js:359 [SNOV] Starting generic contacts search for: twitter.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Generic contacts search started', taskHash: 'ecc91ef74c36a778a966b5453e62a958', domain: 'twitter.com'}
VM96 osint.t.js:51 ✅ Generic contacts search started
VM96 osint.t.js:53 📊 Result: {
  "task_hash": "ecc91ef74c36a778a966b5453e62a958",
  "task_type": "generic-contacts"
}
VM97 OSINT.js:550 [SNOV] Starting to poll task: ecc91ef74c36a778a966b5453e62a958 type: generic-contacts
VM97 OSINT.js:575 [SNOV] Polling attempt 1/100 for task: ecc91ef74c36a778a966b5453e62a958 (generic-contacts)
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:581 [SNOV] Task completed successfully: ecc91ef74c36a778a966b5453e62a958
VM97 OSINT.js:678 [SNOV] Stored 41 documents in vector store for task: ecc91ef74c36a778a966b5453e62a958
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Snov task completed', taskHash: 'ecc91ef74c36a778a966b5453e62a958', taskType: 'generic-contacts', result: {…}}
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
VM97 OSINT.js:383 [SNOV] Starting emails by domain by name search for: (2) [{…}, {…}]
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:399  [SNOV] Emails by domain by name search failed: {errors: Array(1)}
startEmailsByDomainByName @ VM97 OSINT.js:399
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
VM97 OSINT.js:498 [SNOV] Starting company domain by name search for: (3) ['Google', 'Microsoft', 'Apple']
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:517  [SNOV] Company domain by name search failed: {errors: Array(1)}
startCompanyDomainByName @ VM97 OSINT.js:517
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
runOSINTTests @ VM96 osint.t.js:189
await in runOSINTTests
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:58 ❌ Company domain by name search failed
VM96 osint.t.js:59  🚨 Error: Request failed with status code 422
logError @ VM96 osint.t.js:59
runOSINTTests @ VM96 osint.t.js:198
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io LinkedIn Profiles Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:525 [SNOV] Starting LinkedIn profiles by URLs search for: (2) ['https://www.linkedin.com/in/sundarpichai/', 'https://www.linkedin.com/in/satyanadella/']
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:544  [SNOV] LinkedIn profiles by URLs search failed: {errors: Array(1)}
startLinkedInProfilesByUrls @ VM97 OSINT.js:544
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
runOSINTTests @ VM96 osint.t.js:206
await in runOSINTTests
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:58 ❌ LinkedIn profiles search failed
VM96 osint.t.js:59  🚨 Error: Request failed with status code 422
logError @ VM96 osint.t.js:59
runOSINTTests @ VM96 osint.t.js:215
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
processTicksAndRejections @ node:internal/process/task_queues:105
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 Snov.io Direct API Testing
VM96 osint.t.js:47 ============================================================
VM97 OSINT.js:476 [SNOV] Getting domain emails count for: twitter.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Domain emails count retrieved', domain: 'twitter.com', count: 211752}
VM96 osint.t.js:51 ✅ Domain emails count retrieved
VM96 osint.t.js:53 📊 Result: {
  "success": true,
  "domain": "twitter.com",
  "webmail": false,
  "result": 211752
}
VM97 OSINT.js:453 [SNOV] Getting profile by email: john.doe@google.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Profile retrieved by email', email: 'john.doe@google.com', result: {…}}
VM96 osint.t.js:51 ✅ Profile by email retrieved
VM96 osint.t.js:53 📊 Result: {
  "success": false,
  "result": "We couldn't find profile with this email"
}
VM97 OSINT.js:407 [SNOV] Adding URL for search: https://www.linkedin.com/in/sundarpichai/
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'URL added for search', url: 'https://www.linkedin.com/in/sundarpichai/', result: {…}}
VM96 osint.t.js:51 ✅ URL added for search
VM96 osint.t.js:53 📊 Result: {
  "success": true
}
VM97 OSINT.js:430 [SNOV] Getting emails from URL: https://www.linkedin.com/in/sundarpichai/
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:704 [OSINT] Status Update: {status: 'Emails retrieved from URL', url: 'https://www.linkedin.com/in/sundarpichai/', result: {…}}
VM96 osint.t.js:51 ✅ Emails from URL retrieved
VM96 osint.t.js:53 📊 Result: {
  "success": true,
  "data": {
    "id": "c7710ac1237b18888c2793d8e41ced37c9ff907075ad3908a8868cbd7b8fa03717a0a6042a82",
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
VM97 OSINT.js:289 [SNOV] Starting domain search for: example.com
VM97 OSINT.js:247 [SNOV] Using existing valid token
VM97 OSINT.js:305  [SNOV] Domain search failed: {errors: Array(1)}
startDomainSearch @ VM97 OSINT.js:305
processTicksAndRejections @ node:internal/process/task_queues:105
await in processTicksAndRejections
runSnovTaskWithPolling @ VM97 OSINT.js:690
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
VM97 OSINT.js:696  [SNOV] Task with polling failed: Request failed with status code 422
runSnovTaskWithPolling @ VM97 OSINT.js:696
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
VM96 osint.t.js:45 
============================================================
VM96 osint.t.js:46 🔍 TEST SUMMARY
VM96 osint.t.js:47 ============================================================
VM96 osint.t.js:270 🎉 OSINT testing completed!
VM96 osint.t.js:271 📊 Namespace used: osint-d35d3ee3-c7fd-4234-be7b-24619bcb4326
VM96 osint.t.js:272 ⏰ Test duration: Complete
VM96 osint.t.js:273 💾 All data stored in vector store and OSINT dump