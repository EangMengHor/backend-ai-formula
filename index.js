import { Server as SocketIOServer } from "socket.io";
import express from "express";
import http from "http";
// import https from "https";
import cors from "cors";
import { getSupabaseClient } from "./src/db/connectdb.db.js";
import { initializeRedis } from "./src/db/redis.js";
import { testConnection } from "./src/db/neo4j.db.js";
import { familyOfficeRoutes } from "./src/services/rest/routes/familyOffice.routes.js";
import { core } from "./src/services/rest/routes/core.routes.js";
import { testFileConnection } from "./src/db/neo4jFileUploadInstance.db.js";
import cookieParser from "cookie-parser";
import { workflowDashboardRouter } from "./src/services/rest/routes/workflowDashboard.js";
import { personalKnowledgeRoute } from "./src/services/rest/routes/personalKnowledge.route.js";
import { personalProfileRouter } from "./src/services/rest/routes/personalProfile.route.js";
import { userSavedWorkflowRouter } from "./src/services/rest/routes/userSavedWorkflow.route.js";
import { personalProfileOnRoute } from "./src/services/rest/routes/personalProfileOn.route.js";
import { chatSessionHistoryRouter } from "./src/services/rest/routes/chatSessionHistory.route.js";
import { rapidApiNewsRouter } from "./src/services/rest/routes/rapidApiNews.route.js";
import { auth } from "./src/services/rest/routes/auth.route.js";
import { comparePassword } from "./src/db/services/auth/becrypt.js";
import { agenticAutomationRouter } from "./src/services/rest/routes/agenticAutomation.route.js";
import voiceToVoiceRouter from "./src/services/rest/routes/voiceToVoice.routes.js";
import utility from "./src/services/rest/routes/utilitys.route.js";
import sidebar from "./src/services/rest/routes/sidebar.route.js";
import urlScraper from "./src/services/rest/routes/urlScraper.route.js";
import osintRoute from "./src/services/rest/routes/osint.route.js";
import verifyRouter from "./src/services/rest/routes/verify,.router.js";
import search from "./src/services/rest/routes/search.route.js";
import genDocRouter from "./src/services/rest/routes/genDoc.route.js";
import realtimeFinanceFeed from "./src/services/rest/routes/realtimeFinanceFeed.js";
import triggers from "./src/services/rest/routes/triggers.route.js";
import { changeAllTriggerStatus } from "./src/db/services/trigger/changeAllTriggerStatus.js";
import mtrRouter from "./src/services/rest/routes/mtr.route.js";
import emailOutreachRouter from "./src/services/rest/routes/emailOutreach.js";
import { promptBuilderRouter } from "./src/services/rest/routes/promptBuilder.route.js";
import proxy from "express-http-proxy";
import mtrDevDashboard from "./src/services/rest/routes/mtrDevDashboard.route.js";
import taxFillingRouter from "./src/services/rest/routes/taxfilling.route.js";
import mtrPersonaService from "./src/services/rest/routes/mtrPersonaService.route.js";
import manusRoute from "./src/services/rest/routes/manus.route.js";
import mpptRouter from "./src/services/rest/routes/mppt.route.js";
// import fs from "fs";
// Initialize Express application
const app = express();
const PORT = parseInt(process.env.PORT, 10) || 8080;

// Trust proxy for proper IP forwarding
app.set('trust proxy', 1);


// Dynamic origin checker for jamesscott.tech and localhost
const allowedPatterns = [
    /^https?:\/\/([a-zA-Z0-9-]+\.)*jamesscott\.tech$/,
    /^https:\/\/tech\.arxsociety\.ai$/,
    /^https:\/\/family-office-dashboard-tqzuh\.ondigitalocean\.app$/,
    /^https:\/\/tax-project-react-[a-z0-9]+\.ondigitalocean\.app$/,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*taxlens\.ai$/,
    /^http?:\/\/localhost(:\d{1,5})?$/,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*base44\.app$/,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*manus\.computer$/,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*manus\.space$/,
    /^https?:\/\/[a-zA-Z0-9-]+\.ondigitalocean\.app$/,
    /^https?:\/\/relayapr\.com$/,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*axiomos\.tech$/,
    /^https?:\/\/openfoia\.ai$/,
    /^https?:\/\/arcsscientific\.ai$/,
    /^https?:\/\/iaet\.tech$/,
    /^https?:\/\/taxlens\.org$/,
    /^https?:\/\/jamesscottclc\.org$/,
    /^https?:\/\/cides\.ai$/,
    /^https?:\/\/khmerproject\.art$/,
    /^https?:\/\/jamesscottphilanthropy\.global$/,
    /^https?:\/\/instituteforcriticalinfrastructurecybersecurity\.com$/,
    /^https?:\/\/instituteforcriticalinfrastructurecybersecurity\.org$/,
    /^https?:\/\/macroeconomics\.institute$/,
    /^https?:\/\/gothamandoz\.org$/,
    /^https?:\/\/vlawfirm\.ai\/?$/,
    /^https?:\/\/jamesscottcybersecurity\.info\/?$/,
    /^https?:\/\/embassyrowproject\.net\/?$/,
    /^https?:\/\/fdafasttrack\.com$/,
    /^https?:\/\/qirlab\.ai\/?$/,
    /^https?:\/\/aseaninstitute\.ai$/,
    /^https?:\/\/mentalistlabs\.ai\/?$/,
    /^https?:\/\/whoisjamesscott\.com\/?$/,
    /^https?:\/\/AdaptiveRegulatoryComplianceSystem\.com$/,
    /^https?:\/\/jamesscottphilanthropy\.org$/,
    /^https?:\/\/medtechcoalition\.org$/,
    /^https?:\/\/taxlensai\.com$/,
    /^https?:\/\/genomicsentinel\.com$/,
    /^https?:\/\/catalystresearchinstitute\.org$/,
    /^https?:\/\/jamesscottbrownfoundation\.com$/,
    /^https?:\/\/jamesscotticit\.expert$/,
    /^https?:\/\/aepri\.ai$/,
    /^https?:\/\/aseaninstitute\.institute$/,
    /^https?:\/\/criticalinfrastructurecybersecurity\.info$/,
    /^https?:\/\/criticalinfrastructurecybersecurity\.org$/,
    /^https?:\/\/embassyrowproject\.ai$/,
    /^https?:\/\/tribunaliq\.org$/,
    /^https?:\/\/peacemakeros\.org$/,
    /^https?:\/\/embassyrowproject\.com$/,
    /^https?:\/\/kryosdynamics\.com$/,
    /^https?:\/\/HeliosAdaptiveIntelligence\.com$/,
    /^https?:\/\/relayaleads\.com$/,
    /^https?:\/\/dcenergy\.tech$/,
    /^https?:\/\/optimaperformancescience\.com$/,
    /^https?:\/\/killswitch\.studio$/,
    /^https?:\/\/relayatraining\.com$/,
    /^https?:\/\/synergyiq\.io$/,
    /^https?:\/\/artofthehak\.org$/,
    /^https?:\/\/embassyrowproject\.org$/,
    /^https?:\/\/jamesscottphilanthropy\.com$/,
    // The following are ignored as requested
    // /^https?:\/\/resilienceprojects\.org$/,
    // /^https?:\/\/cardiacscience\.ai$/,
    // /^https?:\/\/childdefenseinstitute\.ai$/,
    // /^https?:\/\/blackboxanalytix\.io$/,
];
// core logic
function isAllowedDomain(origin) {
    if (!origin) return true; // server-to-server or curl
    return allowedPatterns.some((pattern) => pattern.test(origin));
}

// dynamic CORS handler
const corsOptionsDelegate = (req, callback) => {
    const origin = req.headers.origin;
    console.log("CORS check for origin:", origin);
    // 1) allow all domains for /api/mtr
    if (req.path.startsWith("/api/mtr")) {
        req.isMTRAccess = true;
        console.log("MTR access - allow all origins");
        return callback(null, { origin: true, credentials: true });
    }

    // 2) for all other endpoints allow only allowedPatterns
    if (isAllowedDomain(origin)) {
        return callback(null, { origin: true, credentials: true });
    }

    return callback(new Error("CORS: Origin not allowed"), { origin: false });
};

// Apply middleware
app.use(
    cors(corsOptionsDelegate)
);


// Explicitly set CORS headers for all routes
app.use((_, res, next) => {
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    );
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    next();
});

app.use(cookieParser());

app.use(
    express.urlencoded({
        extended: true,
        limit: "50mb", // Increased payload size limit
    })
);

app.use(
    express.json({
        limit: "50mb", // Increased payload size limit
    })
);
app.use((_, res, next) => {
    res.setHeader("ngrok-skip-browser-warning", "true");
    next();
});

// ----------------------------------------------------
// 1. OPTIONAL: raw body for very large / binary uploads
// ----------------------------------------------------
app.use('/webhook', express.raw({ type: '*/*', limit: '100mb' }));

// ----------------------------------------------------
// 2. THE PROXY – this is the only thing you need
// ----------------------------------------------------
app.use(
    '/webhook',
    proxy('https://backend.jamesscott.tech', {
        // ----- a) Build the *exact* path that the backend expects -----
        proxyReqPathResolver: req => `/webhook${req.url}`, // keeps querystring & sub-paths

        // ----- b) Clean request headers (host + content-length) -----
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            delete proxyReqOpts.headers['host'];          // use backend host
            delete proxyReqOpts.headers['content-length']; // let node recalc
            return proxyReqOpts;
        },

        // ----- c) **Never** let the upstream send a redirect to the client -----
        //     If the backend returns 301/302/303/307/308 we *follow* it internally
        //     and return the final body with the original status.
        userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
            // If backend gave us a redirect, follow it **inside the proxy**
            if ([301, 302, 303, 307, 308].includes(proxyRes.statusCode)) {
                // `proxy` library already follows redirects by default when
                // `https` is false and `memoizeHost` is false.  The line below
                // forces the library to *not* copy the Location header to the client.
                delete proxyRes.headers['location'];
            }
            return proxyResData; // stream / buffer – untouched
        },

        // ----- d) Timeout & error handling -----
        timeout: 30_000 * 10, // 5 minutes

        proxyErrorHandler: (err, res, next) => {
            console.error('Proxy error:', err);
            if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
                res.status(502).json({ error: 'Backend unavailable' });
            } else {
                res.status(502).json({ error: 'Proxy failure' });
            }
        },
    })
);
// Fallback error handler
app.use((err, req, res, next) => {
    res.status(500).json({ error: 'Internal server error' });
});

app.options("/socket.io/*", (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.status(204).end();
});

app.get("/", (req, res) => {
    res.send("Welcome to the API!");
});

// Health-check route to verify server status
app.get("/health", (_, res) => {
    res.status(200).send("OK");
});
app.use(async (req, res, next) => {
    const adminRoutes = ["/api/auth/register"];

    const isAdminRoute = adminRoutes.some((route) => req.path.startsWith(route));
    if (isAdminRoute) {

        if (!req.body.adminPassword) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Nice Try !! Admin password is required for this route.",
            });
        }

        if (
            !(await comparePassword(req.body.adminPassword, process.env.ADMIN_HASH))
        ) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Admin password is incorrect ! Access To Admin Route Denied",
            });
        }
        req.isAdminRoute = true;
    } else {
        req.isAdminRoute = false; // attach to request object
    }
    console.log(req.isAdminRoute, " Admin route access attempt to:", req.path);
    next();
});

app.use("/api/genDoc", genDocRouter)

// core modules routes
app.use("/api/core", core);
// voice to voice

// sidebar routes
app.use("/api/sidebar", sidebar)

// url scraper routes
app.use("/api/urlScraper", urlScraper);

// family office router
app.use("/api/familyOffice", familyOfficeRoutes);

app.use("/api/workflowDashboard", workflowDashboardRouter);

app.use("/api/personalKnowledge", personalKnowledgeRoute);

app.use("/api/personalProfile", personalProfileRouter);

app.use("/api/userSavedWorkflow", userSavedWorkflowRouter);

app.use("/api/personalProfileOn", personalProfileOnRoute);

app.use("/api/chatSessionHistory", chatSessionHistoryRouter);

app.use("/api/rapidApiNews", rapidApiNewsRouter);

app.use("/api/automation", agenticAutomationRouter);

app.use("/api/auth", auth);

app.use("/api/voiceToVoice", voiceToVoiceRouter);

app.use("/api/utils", utility)

app.use("/api/osint", osintRoute)

app.use("/api/verify", verifyRouter)

app.use("/api/search", search)

app.use("/files", express.static("test"));

app.use("/finance", realtimeFinanceFeed);

app.use("/api/triggers", triggers);
// MTR
app.use("/api/mtr", mtrRouter);

app.use("/api/mtr/tax-filling", taxFillingRouter);
// MTR dashboard
app.use("/api/mtr/developer", mtrDevDashboard);

// MTR persona  
app.use("/api/mtr/persona", mtrPersonaService)
// email out reach
app.use("/api/email-outreach", emailOutreachRouter);


// prompt builder
app.use("/api/prompt-builder", promptBuilderRouter)

app.use("/api/content-ai", manusRoute)

app.get("/test-cors", (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.json({ message: "CORS working" });
});

app.use("/api/mppt", mpptRouter)

app.get("/");

// Initialize Supabase client (database connection)
getSupabaseClient();
// redis
initializeRedis();
// neo4j
testConnection();
// neo4j for files
testFileConnection();

changeAllTriggerStatus(false)
// Create an HTTP server using Express
let server = null;

// if (process.env.NODE_ENV !== 'production') {

//     // Load cert and key from environment variables
//     const cert = fs.readFileSync(process.env.SSL_CRT_FILE);
//     const key = fs.readFileSync(process.env.SSL_KEY_FILE);
//     console.log("Starting server in production mode with HTTPS");
//     server = https.createServer({ key: key, cert: cert }, app);
// }
// else {
server = http.createServer(app);

// }

server.keepAliveTimeout = 65000; // 65 seconds
server.headersTimeout = 66000; // 66 seconds
// Initialize Socket.IO server with CORS configuration

// (
//     async function () {
//         for (let i = 0; i < 100; i++) {
//             try {
//                 const a = await axios.post(`http://localhost:8080/api/mtr/validate-api-key`, {}, {
//                     headers: {
//                         'x-api-key': 'mtr_vn3DwcL8iszJGsN_i6qYwZpOFN8lHTsMyWu6oZrq4Sw_11'
//                     }
//                 });
//                 console.log(a.data);
//             } catch (error) {

//                 console.error("Error in test request:", error.message);

//             }
//         }
//     }
// )()

// // Start the server and listen on the specified port
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});