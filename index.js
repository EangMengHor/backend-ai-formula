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
import utlity from "./src/services/rest/routes/utilitys.route.js";

// Initialize Express application
const app = express();
const PORT = parseInt(process.env.PORT, 10) || 8080;

// Define allowed origins in a single variable
const ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://ai.jamesscott.tech",
    "https://tech.arxsociety.ai",
    "https://backend.jamesscott.tech",
    "https://family-office-dashboard-tqzuh.ondigitalocean.app",
    "http://localhost:3000",
    "https://tax-project-react-8abt4.ondigitalocean.app",
    "https://tax-project-react-ibsst.ondigitalocean.app",
];

// Middleware: Enable CORS for all origins and HTTP methods
app.use(
    cors({
        origin: ALLOWED_ORIGINS,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        credentials: true,
    })
);

// Explicitly set CORS headers for all routes
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (ALLOWED_ORIGINS.includes(origin)) {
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
        console.log("adsmin", isAdminRoute);

        if (!req.body.adminPassword) {
            return res.status(401).json({
                error: "Unauthorized",
                message: "Nice Try !! Admin password is required for this route.",
            });
        }
        // check the admin password
        console.log(
            await comparePassword(
                req.body.adminPassword + process.env.PRIVATE_PERRER,
                process.env.ADMIN_HASH
            )
        );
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
    console.log(
        `Request received for ${req.path} with method ${req.isAdminRoute}`
    );
    next();
});

// core modules routes
app.use("/api/core", core);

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

app.use("/api/utils",utlity)

app.get("/test-cors", (req, res) => {
    console.log(req.headers);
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
// Create an HTTP server using Express
const server = http.createServer(app);
server.keepAliveTimeout = 65000; // 65 seconds
server.headersTimeout = 66000; // 66 seconds
// Initialize Socket.IO server with CORS configuration
const io = new SocketIOServer(server, {
    // ------------- transport -----------------
    transports: ["polling", "websocket"], // keep polling for CSR handshake

    // ------------- CORS ----------------------
    cors: {
        origin: ALLOWED_ORIGINS,
        credentials: true,
        methods: ["GET", "POST", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    },
    // ------------- CSR -----------------------
    connectionStateRecovery: {
        maxDisconnectionDuration: 60 * 60 * 1_000, // 1 h buffer window
        skipMiddlewares: false, // re-run auth on resume
    },

    // ------------- heartbeat -----------------
    pingInterval: 5_000, // send ping every 5 s
    pingTimeout: 10_000, // tear down after 10 s of silence
    // ------------- Socket.IO v3 compatibility -----------------
    allowEIO3: false, // Allow compatibility with older Socket.IO clients

    maxHttpBufferSize: 1e7, // 10 MB — default is 1 MB
});

// Handle Socket.IO connections
io.on("connection", (socket) => {
    console.log(
        `[socket] connected: ${socket.id}, recovered: ${socket.recovered}`
    );
});

// Start the server and listen on the specified port
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
