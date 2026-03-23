# RESTRUCTURE.md

Documents every folder and file movement made during the `src/` restructure, including what was created, deleted, and moved. 

---

## Folders Created

| New Folder | Purpose |
|---|---|
| `src/config/` | App-level config and constants (moved from `src/` root) |
| `src/utils/` | General utilities (merged from `src/libs/` + `src/` root helpers) |
| `src/middleware/mtr/` | MTR-specific middleware (sub-grouped within `src/middleware/`) |
| `src/db/connections/` | Database connection files (sub-grouped within `src/db/`) |
| `src/controllers/` | REST API controllers (moved from `src/services/rest/controller/`) |
| `src/routes/` | Express route definitions (moved from `src/services/rest/routes/`) |

---

## Folders Deleted

| Deleted Folder | Reason |
|---|---|
| `src/libs/` | Merged into `src/utils/` |
| `src/services/rest/controller/` | Moved to `src/controllers/` |
| `src/services/rest/controller/rapidApiNews/` | Deleted — RapidAPI integration removed |
| `src/services/rest/routes/` | Moved to `src/routes/` |

> **Note:** `src/services/rest/` still exists and retains `polygon/` and `response/` subdirectories that were not moved.

---

## Files Moved

### `src/` root → `src/config/`

| From | To |
|---|---|
| `src/IRSConstants.js` | `src/config/IRSConstants.js` |
| `src/Schema.js` | `src/config/Schema.js` |
| `src/constants.js` | `src/config/constants.js` |
| `src/envConfig.js` | `src/config/envConfig.js` |

### `src/` root → `src/utils/`

| From | To |
|---|---|
| `src/chatHistoryTokenLimiter.js` | `src/utils/chatHistoryTokenLimiter.js` |
| `src/getMetadataOfUrl.js` | `src/utils/getMetadataOfUrl.js` |

### `src/libs/` → `src/utils/`

| From | To |
|---|---|
| `src/libs/fun.js` | `src/utils/fun.js` |
| `src/libs/sanitizer.js` | `src/utils/sanitizer.js` |
| `src/libs/utils.js` | `src/utils/utils.js` |

### `src/middleware/` → `src/middleware/mtr/`

| From | To |
|---|---|
| `src/middleware/mtrApiKey.js` | `src/middleware/mtr/mtrApiKey.js` |
| `src/middleware/mtrDevApiKey.js` | `src/middleware/mtr/mtrDevApiKey.js` |
| `src/middleware/mtrDevApiKeyMiddleware.js` | `src/middleware/mtr/mtrDevApiKeyMiddleware.js` |
| `src/middleware/mtrMiddleware.js` | `src/middleware/mtr/mtrMiddleware.js` |

> `src/middleware/jwt.middleware.js` and `src/middleware/rateLimiter.js` were not moved — they remain at the `middleware/` root.

### `src/db/` → `src/db/connections/`

| From | To |
|---|---|
| `src/db/connectdb.db.js` | `src/db/connections/connectdb.db.js` |
| `src/db/connectFamiltOffice.db.js` | `src/db/connections/connectFamiltOffice.db.js` |
| `src/db/connectKnowledgeBase.db.js` | `src/db/connections/connectKnowledgeBase.db.js` |
| `src/db/neo4j.db.js` | `src/db/connections/neo4j.db.js` |
| `src/db/neo4jFileUploadInstance.db.js` | `src/db/connections/neo4jFileUploadInstance.db.js` |
| `src/db/redis.js` | `src/db/connections/redis.js` |

> `src/db/tables.js` was not moved — it remains at `src/db/tables.js`.

### `src/services/rest/routes/` → `src/routes/`

All route files were moved directly (flat, no subdirectory changes):

| From | To |
|---|---|
| `src/services/rest/routes/agenticAutomation.route.js` | `src/routes/agenticAutomation.route.js` |
| `src/services/rest/routes/auth.route.js` | `src/routes/auth.route.js` |
| `src/services/rest/routes/chatSessionHistory.route.js` | `src/routes/chatSessionHistory.route.js` |
| `src/services/rest/routes/core.routes.js` | `src/routes/core.routes.js` |
| `src/services/rest/routes/emailOutreach.js` | `src/routes/emailOutreach.js` |
| `src/services/rest/routes/familyOffice.routes.js` | `src/routes/familyOffice.routes.js` |
| `src/services/rest/routes/genDoc.route.js` | `src/routes/genDoc.route.js` |
| `src/services/rest/routes/manus.route.js` | `src/routes/manus.route.js` |
| `src/services/rest/routes/mppt.route.js` | `src/routes/mppt.route.js` |
| `src/services/rest/routes/mtr.route.js` | `src/routes/mtr.route.js` |
| `src/services/rest/routes/mtrDevDashboard.route.js` | `src/routes/mtrDevDashboard.route.js` |
| `src/services/rest/routes/mtrPersonaService.route.js` | `src/routes/mtrPersonaService.route.js` |
| `src/services/rest/routes/osint.route.js` | `src/routes/osint.route.js` |
| `src/services/rest/routes/personalKnowledge.route.js` | `src/routes/personalKnowledge.route.js` |
| `src/services/rest/routes/personalProfile.route.js` | `src/routes/personalProfile.route.js` |
| `src/services/rest/routes/personalProfileOn.route.js` | `src/routes/personalProfileOn.route.js` |
| `src/services/rest/routes/promptBuilder.route.js` | `src/routes/promptBuilder.route.js` |
| `src/services/rest/routes/realtimeFinanceFeed.js` | `src/routes/realtimeFinanceFeed.js` |
| `src/services/rest/routes/search.route.js` | `src/routes/search.route.js` |
| `src/services/rest/routes/sidebar.route.js` | `src/routes/sidebar.route.js` |
| `src/services/rest/routes/taxfilling.route.js` | `src/routes/taxfilling.route.js` |
| `src/services/rest/routes/triggers.route.js` | `src/routes/triggers.route.js` |
| `src/services/rest/routes/urlScraper.route.js` | `src/routes/urlScraper.route.js` |
| `src/services/rest/routes/userSavedWorkflow.route.js` | `src/routes/userSavedWorkflow.route.js` |
| `src/services/rest/routes/utilitys.route.js` | `src/routes/utilitys.route.js` |
| `src/services/rest/routes/verify,.router.js` | `src/routes/verify,.router.js` |
| `src/services/rest/routes/voiceToVoice.routes.js` | `src/routes/voiceToVoice.routes.js` |
| `src/services/rest/routes/workflowDashboard.js` | `src/routes/workflowDashboard.js` |

> `src/services/rest/routes/rapidApiNews.route.js` was **deleted** (not moved) as part of the RapidAPI removal.

### `src/services/rest/controller/` → `src/controllers/`

All controller subdirectories were moved. The internal file structure within each subdirectory is unchanged.

| From | To |
|---|---|
| `src/services/rest/controller/agenticAutomation/` | `src/controllers/agenticAutomation/` |
| `src/services/rest/controller/auth/` | `src/controllers/auth/` |
| `src/services/rest/controller/chatSessionData/` | `src/controllers/chatSessionData/` |
| `src/services/rest/controller/core/` | `src/controllers/core/` |
| `src/services/rest/controller/emailOutreach/` | `src/controllers/emailOutreach/` |
| `src/services/rest/controller/familyOfficeDashboard/` | `src/controllers/familyOfficeDashboard/` |
| `src/services/rest/controller/genDoc/` | `src/controllers/genDoc/` |
| `src/services/rest/controller/manus/` | `src/controllers/manus/` |
| `src/services/rest/controller/mppt/` | `src/controllers/mppt/` |
| `src/services/rest/controller/mtr/` | `src/controllers/mtr/` |
| `src/services/rest/controller/mtrDevDash/` | `src/controllers/mtrDevDash/` |
| `src/services/rest/controller/mtrPersona/` | `src/controllers/mtrPersona/` |
| `src/services/rest/controller/osint/` | `src/controllers/osint/` |
| `src/services/rest/controller/personalKnowledge/` | `src/controllers/personalKnowledge/` |
| `src/services/rest/controller/personalProfile/` | `src/controllers/personalProfile/` |
| `src/services/rest/controller/promptBuilder/` | `src/controllers/promptBuilder/` |
| `src/services/rest/controller/realtimeFiananceFeed/` | `src/controllers/realtimeFiananceFeed/` |
| `src/services/rest/controller/search/` | `src/controllers/search/` |
| `src/services/rest/controller/sidebar/` | `src/controllers/sidebar/` |
| `src/services/rest/controller/taxFilling/` | `src/controllers/taxFilling/` |
| `src/services/rest/controller/triggers/` | `src/controllers/triggers/` |
| `src/services/rest/controller/urlScraper/` | `src/controllers/urlScraper/` |
| `src/services/rest/controller/userSavedWorkflow/` | `src/controllers/userSavedWorkflow/` |
| `src/services/rest/controller/utils/` | `src/controllers/utils/` |
| `src/services/rest/controller/verify/` | `src/controllers/verify/` |
| `src/services/rest/controller/voiceToVoice/` | `src/controllers/voiceToVoice/` |
| `src/services/rest/controller/workflowDashboard/` | `src/controllers/workflowDashboard/` |

> `src/services/rest/controller/rapidApiNews/` was **deleted** (not moved) as part of the RapidAPI removal.

---

## Files Not Moved (Unchanged Location)

These files and folders were left in place:

- `src/auth/` — token utilities
- `src/content/` — error content
- `src/db/tables.js` — table name constants
- `src/db/services/` — all database query services (entire tree unchanged)
- `src/middleware/jwt.middleware.js`
- `src/middleware/rateLimiter.js`
- `src/migrate/` — migration scripts
- `src/scripts/` — one-time scripts
- `src/services/` — all business logic services (`lang/`, `mtr/`, `amendments/`, etc.)
- `src/services/rest/polygon/` — Polygon.io utilities
- `src/services/rest/response/` — API response helpers

---

## Import Path Changes

All import paths across ~300 files were updated automatically to reflect the new locations. Key patterns:

| Old import prefix | New import prefix (from same depth) |
|---|---|
| `../../envConfig.js` | `../../config/envConfig.js` |
| `../../constants.js` | `../../config/constants.js` |
| `../libs/fun.js` | `../utils/fun.js` |
| `../db/connectdb.db.js` | `../db/connections/connectdb.db.js` |
| `../services/rest/middleware/jwt.middleware.js` | `../middleware/jwt.middleware.js` |
| `../services/rest/controller/auth/...` | `../controllers/auth/...` |
| `../../services/rest/routes/...` | *(deleted — route files are now top-level)* |
