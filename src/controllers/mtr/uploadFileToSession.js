import Busboy from "busboy";
import proxy from "express-http-proxy";
import envVariables from "../../config/envConfig.js";
import { Readable } from "stream";
import { apiError } from "../../services/rest/response/apiError.response.js";

// Validation middleware - validates multipart data before proxying
async function validateMultipartData(req, res, next) {
    const contentType = req.headers["content-type"];
    if (!contentType || !contentType.includes("multipart")) {
        return res.status(400).json({ error: "Expected multipart/form-data" });
    }

    let sessionId = null;
    let type = null;
    let fileFieldSeen = false;
    let validationError = null;
    const chunks = [];

    // Collect the raw request body
    for await (const chunk of req) {
        chunks.push(chunk);
    }

    const rawBody = Buffer.concat(chunks);

    // Create a readable stream from the buffer for Busboy validation
    const validationStream = Readable.from([rawBody]);

    const bb = Busboy({ headers: req.headers });

    bb.on("field", (fieldname, val) => {
        console.log(`[DEBUG] Field received: ${fieldname} = ${val}`);
        if (fieldname === "sessionId") sessionId = val;
        if (fieldname === "type") type = val;
    });

    bb.on("file", (fieldname, fileStream, info) => {
        if (fieldname === "data") {
            fileFieldSeen = true;
            fileStream.resume();
        }
    });

    bb.on("error", (err) => {
        validationError = err;
    });

    validationStream.pipe(bb);

    // Wait for Busboy to finish parsing
    await new Promise((resolve, reject) => {
        bb.on("finish", resolve);
        bb.on("error", reject);
    });

    // Validate
    if (validationError) {
        return res.status(400).json({ error: "Validation error: " + validationError.message });
    }
    console.log(`[DEBUG] Validation - sessionId: "${sessionId}", type: "${type}", fileFieldSeen: ${fileFieldSeen}`);
    if (typeof sessionId !== "string" || !sessionId.trim()) {
        return res.status(400).json(
            new apiError(400, "Bad Request", "Invalid sessionId")
        );
    }
    // Type is optional - if provided, it must be "chat"
    if (type && type !== "chat") {
        return res.status(400).json(
            new apiError(400, "Bad Request", `Invalid type. Expected "chat", got "${type}"`)
        );
    }
    if (!fileFieldSeen) {
        return res.status(400).json(
            new apiError(400, "Bad Request", "Missing data binary")
        );
    }

    // Rewind the request to make it readable again for the proxy
    req.rawBody = rawBody;
    req.rawBodyStream = Readable.from([rawBody]);

    next();
}

// Create proxy that forwards validated requests to backend
export const uploadFileToSessionProxy = proxy("https://backend.jamesscott.tech", {
    // ----- a) Build the correct path for the backend -----
    proxyReqPathResolver: (req) => `/webhook/vectorize-documents`,

    // ----- b) Use the buffered raw body -----
    proxyReqBodyDecorator: (bodyContent, srcReq) => {
        return srcReq.rawBody || bodyContent;
    },

    // ----- c) Clean request headers -----
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        delete proxyReqOpts.headers["host"];
        delete proxyReqOpts.headers["content-length"];
        return proxyReqOpts;
    },

    // ----- d) Error handling -----
    proxyErrorHandler: (err, res, next) => {
        console.error("Proxy error:", err);
        if (err.code === "ECONNREFUSED" || err.code === "ETIMEDOUT") {
            res.status(502).json({ error: "Backend unavailable" });
        } else {
            res.status(502).json({ error: "Proxy failure: " + err.message });
        }
    },

    timeout: 30000 * 10, // 5 minutes
});

// Combined export for middleware chain
export async function uploadFileToSession(req, res, next) {
    await validateMultipartData(req, res, () => {
        uploadFileToSessionProxy(req, res, next);
    });
}