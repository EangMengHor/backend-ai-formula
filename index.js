import { Server as SocketIOServer } from "socket.io";
import express from "express";
import http from "http";
import handleSocketService from "./src/services/socket/main.js";
import cors from "cors";
import { getSupabaseClient } from "./src/db/connectdb.db.js";
import { initializeRedis } from "./src/db/redis.js";
import { testConnection } from "./src/db/neo4j.db.js";
import { familyOfficeRoutes } from "./src/services/rest/routes/familyOffice.routes.js";
import { core } from "./src/services/rest/routes/core.routes.js";
import { testFileConnection } from "./src/db/neo4jFileUploadInstance.db.js";
import cookieParser from "cookie-parser";
import { workflowDashboardRouter } from "./src/services/rest/routes/workflowDashboard.js";
import envVariables from "./src/envConfig.js";
import { personalKnowledgeRoute } from "./src/services/rest/routes/personalKnowledge.route.js";
import { personalProfileRouter } from "./src/services/rest/routes/personalProfile.route.js";
import { userSavedWorkflowRouter } from "./src/services/rest/routes/userSavedWorkflow.route.js";
import { personalProfileOnRoute } from "./src/services/rest/routes/personalProfileOn.route.js";
import { chatSessionHistoryRouter } from "./src/services/rest/routes/chatSessionHistory.route.js";
import { rapidApiNewsRouter } from "./src/services/rest/routes/rapidApiNews.route.js";
import { auth } from "./src/services/rest/routes/auth.route.js";
import { comparePassword } from "./src/db/services/auth/becrypt.js";
import { decodeAccessToken } from "./src/auth/token.js";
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
import { Readable } from "stream";
import proxy from "express-http-proxy";

// Initialize Express application
const app = express();
const PORT = parseInt(process.env.PORT, 10) || 8080;


// Dynamic origin checker for jamesscott.tech and localhost
const allowedPatterns = [
    /^https?:\/\/([a-zA-Z0-9-]+\.)*jamesscott\.tech$/, // any subdomain of jamesscott.tech
    /^https:\/\/tech\.arxsociety\.ai$/,                // additional specific domain
    /^https:\/\/family-office-dashboard-tqzuh\.ondigitalocean\.app$/,
    /^https:\/\/tax-project-react-[a-z0-9]+\.ondigitalocean\.app$/,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*taxlens\.ai$/,      // any subdomain of taxlens.ai
    /^http:\/\/localhost(:\d{1,5})?$/,
    // localhost
];


const allowedOrigin = (origin, callback) => {
    if (!origin) return callback(null, true); // Allow server-to-server / curl

    const isAllowed = allowedPatterns.some((pattern) => pattern.test(origin));
    if (isAllowed) {
        callback(null, true);
    } else {
        callback(new Error("CORS: Origin not allowed"));
    }
};

// Apply middleware
app.use(
    cors({
        origin: allowedOrigin,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        credentials: true,
    })
);


// Explicitly set CORS headers for all routes
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (allowedPatterns.some((pattern) => pattern.test(origin))) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }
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

// Optional: Raw body handling for binary/streamed requests (place before proxy)
app.use('/webhook', express.raw({ type: '*/*', limit: '50mb' })); // Adjust limit as needed

// Proxy all requests under /webhook to the backend webhook endpoint
app.use('/webhook', proxy('http://backend.jamesscott.tech', {
    proxyReqPathResolver: (req) => {
        // Reconstruct full path including query string (e.g., /webhook/foo?bar -> /webhook/foo?bar)
        return `/webhook${req.url}`;
    },
    // Forward headers, excluding host and content-length (library handles recalculation)
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers['content-length'] = undefined; // Avoid mismatches
        return proxyReqOpts;
    },
    // Handle errors (e.g., upstream down)
    proxyErrorHandler: (err, res, next) => {
        console.error('Proxy error:', err);
        if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
            res.status(502).json({ error: 'Upstream unavailable' });
        } else {
            next(err); // Pass to Express error handler
        }
    },
    // Timeout for upstream requests (30s example)
    timeout: 30000,
    // Preserve original host if needed (usually not for internal proxies)
    preserveHostHdr: false,
}));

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

// email out reach
app.use("/api/email-outreach", emailOutreachRouter);


// prompt builder
app.use("/api/prompt-builder", promptBuilderRouter)

app.get("/test-cors", (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.json({ message: "CORS working" });
});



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
const server = http.createServer(app);
server.keepAliveTimeout = 65000; // 65 seconds
server.headersTimeout = 66000; // 66 seconds
// Initialize Socket.IO server with CORS configuration


// Start the server and listen on the specified port
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});