import axios from "axios";
import crypto from "crypto";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { saveDeployedWebsite, getDeployedWebsiteByIndex } from "../../db/services/manus/deployedWebsite.js";

// Vercel API configuration
const VERCEL_API_BASE = "https://api.vercel.com";
const VERCEL_TOKEN = process.env.VERCEL_TOKEN || "rlJDhuByKh23MQ8jTgo38kao";

/**
 * Calculate SHA1 hash of file content
 */
function calculateSHA1(buffer) {
    return crypto.createHash("sha1").update(buffer).digest("hex");
}

/**
 * Parse ZIP file and extract entries
 * Production-grade ZIP parser supporting:
 * - Multiple compression methods (Store, Deflate)
 * - Data descriptors (streaming ZIPs)
 * - Large files
 */
async function parseZipFromBuffer(buffer) {
    const files = [];
    const zlib = await import("zlib");
    let offset = 0;

    while (offset < buffer.length - 4) {
        const signature = buffer.readUInt32LE(offset);

        // Local file header signature
        if (signature !== 0x04034b50) {
            offset++;
            continue;
        }

        const generalPurposeFlag = buffer.readUInt16LE(offset + 6);
        const compressionMethod = buffer.readUInt16LE(offset + 8);
        let compressedSize = buffer.readUInt32LE(offset + 18);
        let uncompressedSize = buffer.readUInt32LE(offset + 22);
        const fileNameLength = buffer.readUInt16LE(offset + 26);
        const extraFieldLength = buffer.readUInt16LE(offset + 28);

        const fileNameStart = offset + 30;
        const fileName = buffer.toString("utf8", fileNameStart, fileNameStart + fileNameLength);

        const dataStart = fileNameStart + fileNameLength + extraFieldLength;

        // Check for data descriptor flag (bit 3)
        const hasDataDescriptor = (generalPurposeFlag & 0x08) !== 0;

        // If data descriptor is used, sizes in header are 0 - need to find actual size
        if (hasDataDescriptor && compressedSize === 0) {
            // Search for data descriptor signature or next local header
            let searchOffset = dataStart;
            while (searchOffset < buffer.length - 4) {
                const nextSig = buffer.readUInt32LE(searchOffset);
                // Data descriptor signature (optional) or next local file header
                if (nextSig === 0x08074b50) {
                    // Data descriptor with signature
                    compressedSize = buffer.readUInt32LE(searchOffset + 8);
                    break;
                } else if (nextSig === 0x04034b50 || nextSig === 0x02014b50) {
                    // Next local header or central directory - calculate size
                    compressedSize = searchOffset - dataStart;
                    break;
                }
                searchOffset++;
            }
            if (compressedSize === 0) {
                compressedSize = buffer.length - dataStart;
            }
        }

        const dataEnd = dataStart + compressedSize;

        // Skip directories and empty files
        if (!fileName.endsWith("/") && !fileName.endsWith("\\")) {
            let content = buffer.slice(dataStart, dataEnd);

            if (compressionMethod === 8) {
                // Deflate compression
                try {
                    content = zlib.inflateRawSync(content);
                } catch (e) {
                    console.warn(`[ZIP] Failed to decompress ${fileName}:`, e.message);
                    offset = dataEnd;
                    continue;
                }
            } else if (compressionMethod !== 0) {
                console.warn(`[ZIP] Unsupported compression method ${compressionMethod} for ${fileName}`);
                offset = dataEnd;
                continue;
            }

            // Only add non-empty files
            if (content.length > 0) {
                files.push({
                    path: fileName,
                    content: content,
                    size: content.length
                });
            }
        }

        offset = dataEnd;

        // Skip data descriptor if present
        if (hasDataDescriptor && offset < buffer.length - 4) {
            const possibleSig = buffer.readUInt32LE(offset);
            if (possibleSig === 0x08074b50) {
                offset += 16; // Skip data descriptor with signature
            }
        }
    }

    return files;
}

/**
 * Download zip file from URL with retry logic
 */
async function downloadZipFile(zipUrl, maxRetries = 3) {
    console.log("Downloading zip file from:", zipUrl.substring(0, 100) + "...");

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios({
                method: "GET",
                url: zipUrl,
                responseType: "arraybuffer",
                timeout: 180000,
                maxContentLength: 500 * 1024 * 1024,
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
                }
            });
            return Buffer.from(response.data);
        } catch (error) {
            if (attempt === maxRetries) throw error;
            console.log(`Download attempt ${attempt} failed, retrying...`);
            await new Promise(r => setTimeout(r, 2000 * attempt));
        }
    }
}

/**
 * Upload a single file to Vercel with retry
 */
async function uploadFileToVercel(fileContent, sha1Hash, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios({
                method: "POST",
                url: `${VERCEL_API_BASE}/v2/files`,
                headers: {
                    Authorization: `Bearer ${VERCEL_TOKEN}`,
                    "Content-Type": "application/octet-stream",
                    "Content-Length": fileContent.length,
                    "x-vercel-digest": sha1Hash
                },
                data: fileContent,
                timeout: 60000,
                validateStatus: (status) => status === 200 || status === 201
            });
            return { success: true, data: response.data };
        } catch (error) {
            if (error.response?.status === 200 || error.response?.status === 201) {
                return { success: true, data: error.response.data };
            }
            if (attempt === maxRetries) throw error;
            await new Promise(r => setTimeout(r, 1000 * attempt));
        }
    }
}

/**
 * Intelligent Project Analyzer
 * Analyzes project structure to determine type, framework, and configuration
 */
class ProjectAnalyzer {
    constructor(files) {
        this.files = files;
        this.fileMap = new Map(files.map(f => [f.path, f]));
        this.filePaths = files.map(f => f.path);
    }

    hasFile(fileName) {
        return this.filePaths.some(p => p === fileName || p.endsWith(`/${fileName}`));
    }

    getFile(fileName) {
        const file = this.files.find(f => f.path === fileName || f.path.endsWith(`/${fileName}`));
        return file ? file.content.toString("utf8") : null;
    }

    hasDirectory(dirName) {
        return this.filePaths.some(p => p.startsWith(`${dirName}/`) || p.includes(`/${dirName}/`));
    }

    /**
     * Detect package manager from lock files
     * Priority: pnpm > yarn > bun > npm (based on lock file presence)
     */
    detectPackageManager() {
        // pnpm uses pnpm-lock.yaml
        if (this.hasFile("pnpm-lock.yaml")) {
            return "pnpm";
        }
        // Also check for pnpm-workspace.yaml as indicator
        if (this.hasFile("pnpm-workspace.yaml")) {
            return "pnpm";
        }
        if (this.hasFile("yarn.lock")) {
            return "yarn";
        }
        if (this.hasFile("bun.lockb") || this.hasFile("bun.lock")) {
            return "bun";
        }
        if (this.hasFile("package-lock.json")) {
            return "npm";
        }
        // Default to npm if package.json exists (Vercel's default)
        if (this.hasFile("package.json")) {
            return "npm";
        }
        return null;
    }

    /**
     * Parse package.json to extract dependencies and scripts
     */
    parsePackageJson() {
        const content = this.getFile("package.json");
        if (!content) return null;

        try {
            return JSON.parse(content);
        } catch {
            return null;
        }
    }

    /**
     * Helper to check for any vite config file
     */
    hasViteConfig() {
        return this.hasFile("vite.config.ts") ||
            this.hasFile("vite.config.js") ||
            this.hasFile("vite.config.mjs") ||
            this.hasFile("vite.config.cjs");
    }

    /**
     * Helper to check for any next config file
     */
    hasNextConfig() {
        return this.hasFile("next.config.js") ||
            this.hasFile("next.config.mjs") ||
            this.hasFile("next.config.ts");
    }

    /**
     * Detect project type and framework
     * Returns framework info but we let Vercel auto-detect - this is for logging only
     */
    detectProjectType() {
        const pkg = this.parsePackageJson();
        const deps = pkg ? { ...pkg.dependencies, ...pkg.devDependencies } : {};

        // Check for specific frameworks in dependencies
        // Order matters - more specific checks first
        const frameworkDetection = [
            // Next.js - check dependency OR config file
            { check: () => deps["next"] || this.hasNextConfig(), framework: "nextjs", name: "Next.js" },
            // Remix
            { check: () => deps["@remix-run/react"] || deps["remix"], framework: "remix", name: "Remix" },
            // Nuxt - check for nuxt config files too
            { check: () => deps["nuxt"] || deps["nuxt3"] || this.hasFile("nuxt.config.ts") || this.hasFile("nuxt.config.js"), framework: "nuxtjs", name: "Nuxt.js" },
            { check: () => deps["gatsby"], framework: "gatsby", name: "Gatsby" },
            // Astro - check config file too
            { check: () => deps["astro"] || this.hasFile("astro.config.mjs") || this.hasFile("astro.config.js"), framework: "astro", name: "Astro" },
            { check: () => deps["svelte"] && deps["@sveltejs/kit"], framework: "sveltekit", name: "SvelteKit" },
            { check: () => deps["svelte"], framework: "svelte", name: "Svelte" },
            { check: () => deps["solid-js"] && deps["solid-start"], framework: "solidstart", name: "SolidStart" },
            { check: () => deps["@angular/core"], framework: "angular", name: "Angular" },
            // Vue + Vite
            { check: () => deps["vue"] && this.hasViteConfig(), framework: "vite", name: "Vue + Vite" },
            { check: () => deps["vue"], framework: "vue", name: "Vue.js" },
            // CRA
            { check: () => deps["react-scripts"], framework: "create-react-app", name: "Create React App" },
            // React + Vite (check all vite config extensions)
            { check: () => deps["react"] && this.hasViteConfig(), framework: "vite", name: "React + Vite" },
            // Plain Vite (without React/Vue)
            { check: () => this.hasViteConfig(), framework: "vite", name: "Vite" },
            // Plain React - let Vercel detect the build system
            { check: () => deps["react"], framework: null, name: "React" },
            // Node.js backends
            { check: () => deps["express"] || deps["fastify"] || deps["hono"] || deps["koa"], framework: null, name: "Node.js Server" },
            // Static site generators
            { check: () => deps["@11ty/eleventy"], framework: "eleventy", name: "Eleventy" },
            { check: () => this.hasFile("hugo.toml") || this.hasFile("config.toml"), framework: "hugo", name: "Hugo" },
            { check: () => this.hasFile("_config.yml"), framework: "jekyll", name: "Jekyll" },
        ];

        for (const { check, framework, name } of frameworkDetection) {
            if (check()) {
                return { framework, name, hasPackageJson: !!pkg };
            }
        }

        // Check for static site (no package.json AND no build config files AND has index.html)
        const hasBuildConfig = this.hasViteConfig() ||
            this.hasNextConfig() ||
            this.hasFile("webpack.config.js") ||
            this.hasFile("rollup.config.js");

        if (!pkg && !hasBuildConfig && this.hasFile("index.html")) {
            return { framework: null, name: "Static HTML", isStatic: true };
        }

        // Check for pre-built site (has dist/build folder with deployable files)
        const prebuiltDirs = ["dist", "build", "out", ".next", "public"];
        for (const dir of prebuiltDirs) {
            if (this.hasDirectory(dir)) {
                const hasDeployableFiles = this.filePaths.some(p =>
                    p.startsWith(`${dir}/`) &&
                    (p.endsWith(".html") || p.endsWith(".js") || p.includes("/server"))
                );
                // Only mark as pre-built if there's NO package.json (already built)
                if (hasDeployableFiles && !pkg) {
                    return { framework: null, name: "Pre-built Site", isPrebuilt: true };
                }
            }
        }

        return { framework: null, name: "Unknown", hasPackageJson: !!pkg };
    }

    /**
     * Detect root directory (for monorepos)
     * Intelligently identifies the frontend app directory in monorepo structures
     * Returns { rootDirectory, isWorkspaceMonorepo, frontendDir }
     */
    detectRootDirectory() {
        const pkg = this.parsePackageJson();

        // Comprehensive list of frontend directory names in monorepos
        const frontendDirs = [
            // Common single names
            "client", "frontend", "web", "app", "site", "www", "ui", "dashboard", "admin", "portal",
            // Packages structure
            "packages/web", "packages/app", "packages/client", "packages/frontend", "packages/ui", "packages/site",
            // Apps structure (Turborepo, Nx)
            "apps/web", "apps/frontend", "apps/client", "apps/app", "apps/site", "apps/dashboard", "apps/ui"
        ];
        // Common backend directory names (to detect monorepo pattern)
        const backendDirs = [
            "server", "backend", "api", "services",
            "packages/api", "packages/server", "packages/backend", "packages/services",
            "apps/api", "apps/server", "apps/backend", "apps/services"
        ];

        // Check if this is a monorepo with both frontend and backend
        const hasBackend = backendDirs.some(dir => this.hasDirectory(dir));
        const hasFrontend = frontendDirs.some(dir => this.hasDirectory(dir));

        // Find the frontend directory with comprehensive detection
        let frontendDir = null;
        if (hasFrontend) {
            for (const dir of frontendDirs) {
                if (this.hasDirectory(dir)) {
                    // Check for common frontend indicators
                    const hasFrontendFiles = this.filePaths.some(p => {
                        if (!p.startsWith(`${dir}/`)) return false;
                        const relativePath = p.substring(dir.length + 1);
                        return (
                            // Config files
                            relativePath.startsWith("vite.config") ||
                            relativePath.startsWith("next.config") ||
                            relativePath.startsWith("nuxt.config") ||
                            relativePath.startsWith("astro.config") ||
                            relativePath === "package.json" ||
                            relativePath === "tsconfig.json" ||
                            // Common directories
                            relativePath.startsWith("src/") ||
                            relativePath.startsWith("public/") ||
                            relativePath.startsWith("pages/") ||      // Next.js pages router
                            relativePath.startsWith("app/") ||        // Next.js app router
                            relativePath.startsWith("components/") ||
                            relativePath.startsWith("styles/") ||
                            // Root files
                            relativePath === "index.html" ||
                            relativePath === "index.tsx" ||
                            relativePath === "index.ts"
                        );
                    });
                    if (hasFrontendFiles) {
                        frontendDir = dir;
                        break;
                    }
                }
            }
        }

        // Check if the frontend directory has its own package.json
        const frontendHasPackageJson = frontendDir && this.filePaths.some(p =>
            p === `${frontendDir}/package.json`
        );

        // If we have both client and server directories, it's definitely a monorepo
        if (hasBackend && hasFrontend && frontendDir) {
            console.log("[Project Analysis] Detected monorepo structure with client/server split");
            console.log(`[Project Analysis] Frontend directory: ${frontendDir}`);
            console.log(`[Project Analysis] Frontend has own package.json: ${frontendHasPackageJson}`);

            // If frontend has its own package.json, we can use it as root directory
            if (frontendHasPackageJson) {
                return {
                    rootDirectory: frontendDir,
                    isWorkspaceMonorepo: false,
                    frontendDir
                };
            }

            // This is a workspace monorepo - frontend dir exists but has no package.json
            // Build must run from root, but we need to know the output will be in frontendDir
            return {
                rootDirectory: null, // Build from root
                isWorkspaceMonorepo: true,
                frontendDir
            };
        }

        // Check for nested package.json in frontend dirs (traditional monorepo)
        for (const root of frontendDirs) {
            if (this.filePaths.some(p => p === `${root}/package.json`)) {
                return { rootDirectory: root, isWorkspaceMonorepo: false, frontendDir: root };
            }
        }

        // Check for workspace configuration (pnpm/yarn/npm workspaces)
        const hasPnpmWorkspace = this.hasFile("pnpm-workspace.yaml");
        const hasWorkspacesField = pkg?.workspaces;

        if (hasPnpmWorkspace || hasWorkspacesField) {
            console.log("[Project Analysis] Detected workspace-based monorepo");
            console.log(`[Project Analysis] pnpm-workspace.yaml: ${hasPnpmWorkspace}, workspaces field: ${!!hasWorkspacesField}`);
            if (frontendDir) {
                // Workspace monorepo
                return {
                    rootDirectory: null,
                    isWorkspaceMonorepo: true,
                    frontendDir
                };
            }
        }

        // Check for Turborepo or Nx patterns
        if (this.hasFile("turbo.json") || this.hasFile("nx.json")) {
            if (frontendDir && frontendHasPackageJson) {
                return { rootDirectory: frontendDir, isWorkspaceMonorepo: false, frontendDir };
            }
        }

        return { rootDirectory: null, isWorkspaceMonorepo: false, frontendDir: null };
    }

    /**
     * Generate complete project analysis
     */
    analyze() {
        const packageManager = this.detectPackageManager();
        const projectType = this.detectProjectType();
        const rootDirInfo = this.detectRootDirectory();
        const pkg = this.parsePackageJson();

        console.log("[Project Analysis] Package Manager:", packageManager || "none");
        console.log("[Project Analysis] Project Type:", projectType.name);
        console.log("[Project Analysis] Framework:", projectType.framework || "auto-detect");
        console.log("[Project Analysis] Root Directory:", rootDirInfo.rootDirectory || "/");
        console.log("[Project Analysis] Is Workspace Monorepo:", rootDirInfo.isWorkspaceMonorepo);
        console.log("[Project Analysis] Frontend Directory:", rootDirInfo.frontendDir || "N/A");
        console.log("[Project Analysis] Is Static:", projectType.isStatic || false);
        console.log("[Project Analysis] Is Pre-built:", projectType.isPrebuilt || false);

        return {
            packageManager,
            projectType,
            rootDirectory: rootDirInfo.rootDirectory,
            isWorkspaceMonorepo: rootDirInfo.isWorkspaceMonorepo,
            frontendDir: rootDirInfo.frontendDir,
            packageJson: pkg,
            isStatic: projectType.isStatic || false,
            isPrebuilt: projectType.isPrebuilt || false
        };
    }
}

/**
 * Build deployment configuration based on project analysis
 * 
 * VERCEL BEST PRACTICE: Set as little as possible, let Vercel auto-detect!
 * Only override when absolutely necessary (e.g., non-npm package managers)
 * 
 * What Vercel auto-detects:
 * - Framework (Next.js, Vite, etc.)
 * - Build command (next build, vite build, etc.)
 * - Output directory (.next/, dist/, etc.)
 * - Node.js version
 * 
 * What we SHOULD set:
 * - installCommand: Only for pnpm/yarn/bun (Vercel defaults to npm)
 * - rootDirectory: Only for traditional monorepos where frontend has own package.json
 * 
 * What we should NEVER set (unless absolutely certain):
 * - framework: Vercel's detection is better
 * - buildCommand: Vercel knows framework-specific commands
 * - outputDirectory: Vercel knows framework output paths
 */
function buildDeploymentConfig(analysis, files, projectName) {
    const deploymentFiles = files.map(file => ({
        file: file.path,
        sha: file.sha,
        size: file.size
    }));

    // Base deployment payload - let Vercel auto-detect as much as possible
    const payload = {
        name: projectName,
        files: deploymentFiles,
        target: "production"
    };

    // For static sites - no configuration needed at all
    if (analysis.isStatic) {
        console.log("[Deploy Config] Static site - using pure Vercel auto-detection");
        return payload;
    }

    // For pre-built sites - let Vercel detect the output directory
    if (analysis.isPrebuilt) {
        console.log("[Deploy Config] Pre-built site - letting Vercel auto-detect output directory");
        return payload;
    }

    // Build minimal project settings
    const projectSettings = {};

    // ONLY set installCommand for non-npm package managers
    // This is the ONE thing Vercel can't auto-detect from files alone
    if (analysis.packageManager === "pnpm") {
        projectSettings.installCommand = "pnpm install";
        console.log("[Deploy Config] Setting pnpm install command");
    } else if (analysis.packageManager === "yarn") {
        projectSettings.installCommand = "yarn install";
        console.log("[Deploy Config] Setting yarn install command");
    } else if (analysis.packageManager === "bun") {
        projectSettings.installCommand = "bun install";
        console.log("[Deploy Config] Setting bun install command");
    }
    // npm is Vercel's default - don't set anything

    // ONLY set rootDirectory for traditional monorepos 
    // (where frontend has its own independent package.json)
    if (analysis.rootDirectory && !analysis.isWorkspaceMonorepo) {
        projectSettings.rootDirectory = analysis.rootDirectory;
        console.log(`[Deploy Config] Setting root directory to: ${analysis.rootDirectory}`);
    }

    // DO NOT SET:
    // - framework: Vercel detects from package.json dependencies
    // - buildCommand: Vercel uses framework-specific commands (next build, vite build, etc.)
    // - outputDirectory: Vercel knows framework output paths (.next/, dist/, etc.)

    // Log what we're letting Vercel handle
    console.log("[Deploy Config] Letting Vercel auto-detect: framework, buildCommand, outputDirectory");

    // Only add projectSettings if we have something to set
    if (Object.keys(projectSettings).length > 0) {
        payload.projectSettings = projectSettings;
        console.log("[Deploy Config] Final Project Settings:", JSON.stringify(projectSettings, null, 2));
    } else {
        console.log("[Deploy Config] No overrides needed - using 100% Vercel auto-detection");
    }

    return payload;
}

/**
 * Create deployment on Vercel with intelligent configuration
 */
async function createVercelDeployment(payload) {
    // Use skipAutoDetectionConfirmation to let Vercel handle framework detection
    const response = await axios({
        method: "POST",
        url: `${VERCEL_API_BASE}/v13/deployments?forceNew=1&skipAutoDetectionConfirmation=1`,
        headers: {
            Authorization: `Bearer ${VERCEL_TOKEN}`,
            "Content-Type": "application/json"
        },
        data: payload,
        timeout: 120000
    });

    return response.data;
}

/**
 * Get deployment status and details
 */
async function getDeploymentDetails(deploymentId) {
    const response = await axios({
        method: "GET",
        url: `${VERCEL_API_BASE}/v13/deployments/${deploymentId}`,
        headers: {
            Authorization: `Bearer ${VERCEL_TOKEN}`
        },
        timeout: 30000
    });

    return response.data;
}

/**
 * Get deployment build logs for debugging
 */
async function getDeploymentEvents(deploymentId) {
    try {
        const response = await axios({
            method: "GET",
            url: `${VERCEL_API_BASE}/v2/deployments/${deploymentId}/events`,
            headers: {
                Authorization: `Bearer ${VERCEL_TOKEN}`
            },
            timeout: 30000
        });
        return response.data;
    } catch {
        return null;
    }
}

/**
 * Poll for deployment to be ready with detailed logging
 */
async function waitForDeployment(deploymentId, maxAttempts = 120, intervalMs = 3000) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const details = await getDeploymentDetails(deploymentId);

        console.log(`Deployment status (attempt ${attempt + 1}): ${details.readyState}`);

        if (details.readyState === "READY") {
            return details;
        }

        if (details.readyState === "ERROR" || details.readyState === "CANCELED") {
            // Try to get more details about the error
            let errorDetails = details.errorMessage || "Unknown error";

            // Fetch build events for more context
            const events = await getDeploymentEvents(deploymentId);
            if (events && Array.isArray(events)) {
                const errorEvents = events.filter(e => e.type === "error" || e.payload?.text?.includes("error"));
                if (errorEvents.length > 0) {
                    errorDetails += "\n\nBuild Logs:\n" + errorEvents.map(e => e.payload?.text || JSON.stringify(e.payload)).join("\n");
                }
            }

            throw new Error(`Deployment failed: ${errorDetails}`);
        }

        await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error("Deployment timed out after 6 minutes");
}

/**
 * Normalize file paths - remove leading directory if all files share the same root
 * This handles ZIP files that have a wrapper folder (e.g., project-main/...)
 */
function normalizeFilePaths(files) {
    if (files.length === 0) return files;

    const paths = files.map(f => f.path);
    const firstDir = paths[0].split("/")[0];

    // Check if all files share the same root directory
    const allShareRoot = paths.every(p => p.startsWith(firstDir + "/"));

    if (!allShareRoot || !firstDir) {
        return files;
    }

    // Don't strip if the directory is a standard project structure directory
    // These indicate the ZIP contains the project directly without a wrapper
    const projectStructureDirs = [
        "src", "public", "pages", "app", "components", "lib", "utils",
        "styles", "assets", "static", "dist", "build", "out",
        "node_modules", ".next", ".nuxt", ".svelte-kit"
    ];

    if (projectStructureDirs.includes(firstDir)) {
        return files;
    }

    // Also check if there's a package.json directly under this directory
    // This confirms it's likely a wrapper folder from GitHub/archive
    const hasPackageJsonInRoot = paths.some(p => p === `${firstDir}/package.json`);
    const hasIndexHtmlInRoot = paths.some(p => p === `${firstDir}/index.html`);

    if (hasPackageJsonInRoot || hasIndexHtmlInRoot) {
        console.log(`[Normalize] Stripping wrapper directory: ${firstDir}/`);
        return files.map(file => ({
            ...file,
            path: file.path.substring(firstDir.length + 1)
        })).filter(f => f.path.length > 0);
    }

    return files;
}

/**
 * Filter out unnecessary files that shouldn't be deployed
 * Note: We keep lock files (pnpm-lock.yaml, yarn.lock, etc.) as Vercel needs them!
 */
function filterFiles(files) {
    const excludePatterns = [
        // Version control
        /^\.git\//,
        /^\.git$/,
        /^\.gitignore$/,
        /^\.gitattributes$/,

        // Dependencies (Vercel installs fresh)
        /^node_modules\//,
        /\/node_modules\//,

        // OS files
        /^\.DS_Store$/,
        /\/\.DS_Store$/,
        /^Thumbs\.db$/,
        /^__MACOSX\//,

        // IDE/Editor
        /^\.vscode\//,
        /^\.idea\//,
        /^\.vs\//,

        // Build caches (source should rebuild)
        /^\.turbo\//,
        /^\.cache\//,
        /^\.parcel-cache\//,

        // Test/Coverage
        /^coverage\//,
        /\/coverage\//,

        // Logs
        /\.log$/,
        /^npm-debug\.log/,
        /^yarn-debug\.log/,
        /^yarn-error\.log/,

        // Environment files (sensitive)
        /^\.env$/,
        /^\.env\.local$/,
        /^\.env\.development$/,
        /^\.env\.production$/,
        /^\.env\..+$/
    ];

    return files.filter(file => {
        const shouldExclude = excludePatterns.some(pattern => pattern.test(file.path));
        if (shouldExclude) {
            // Don't log every excluded file, too noisy
        }
        return !shouldExclude;
    });
}

/**
 * Generate project name from zip URL
 * Uses timestamp + random suffix to prevent collisions
 */
function generateProjectName(zipUrl) {
    try {
        const urlParts = zipUrl.split("/");
        const fileName = urlParts[urlParts.length - 1].split("?")[0];
        // Clean up the name: remove .zip, replace invalid chars with hyphens, collapse multiple hyphens
        const baseName = fileName
            .replace(/\.zip$/i, "")
            .replace(/[^a-zA-Z0-9-]/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "");
        const shortName = baseName.substring(0, 25) || "project";
        // Add timestamp (base36) + random string for uniqueness
        const uniqueSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
        return `${shortName}-${uniqueSuffix}`.toLowerCase();
    } catch {
        return `deploy-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    }
}

/**
 * Batch upload files with concurrency control
 */
async function uploadFilesInBatches(files, batchSize = 10) {
    const uploadedFiles = [];
    let uploadedCount = 0;

    for (let i = 0; i < files.length; i += batchSize) {
        const batch = files.slice(i, i + batchSize);

        const results = await Promise.allSettled(
            batch.map(async (file) => {
                const sha1 = calculateSHA1(file.content);
                await uploadFileToVercel(file.content, sha1);
                return { path: file.path, sha: sha1, size: file.size };
            })
        );

        for (const result of results) {
            if (result.status === "fulfilled") {
                uploadedFiles.push(result.value);
                uploadedCount++;
            } else {
                console.warn(`Failed to upload file:`, result.reason?.message);
            }
        }

        console.log(`[Vercel Deploy] Uploaded ${uploadedCount}/${files.length} files`);
    }

    return uploadedFiles;
}

/**
 * Main controller for deploying zip to Vercel
 * Production-grade intelligent deployment system
 */
export async function deployZipToVercel(req, res) {
    try {
        const { zipUrl, projectName: customProjectName, sessionId, chatIndex, websiteLink } = req.body;
        const userId = req.user?.id;

        if (!zipUrl) {
            return res.status(400).json(
                new apiError(400, "zipUrl is required.")
            );
        }

        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, "sessionId is required.")
            );
        }

        if (chatIndex === undefined || chatIndex === null) {
            return res.status(400).json(
                new apiError(400, "chatIndex is required.")
            );
        }

        // Check if website is already deployed for this session and chatIndex
        const existingDeployment = await getDeployedWebsiteByIndex(sessionId, chatIndex);
        if (existingDeployment) {
            console.log(`[Vercel Deploy] Website already deployed for session ${sessionId}, chatIndex ${chatIndex}`);
            return res.status(200).json(
                new apiResponse(200, {
                    success: true,
                    alreadyDeployed: true,
                    deployment: {
                        vercelLink: existingDeployment.vercel_link,
                        websiteLink: existingDeployment.website_link,
                        chatIndex: existingDeployment.chatIndex
                    }
                }, "Website already deployed!")
            );
        }

        console.log(`\n${"=".repeat(60)}`);
        console.log(`[Vercel Deploy] Starting intelligent deployment`);
        console.log(`[Vercel Deploy] User: ${userId || "anonymous"}`);
        console.log(`[Vercel Deploy] Session: ${sessionId}`);
        console.log(`[Vercel Deploy] Chat Index: ${chatIndex}`);
        console.log(`[Vercel Deploy] Zip URL: ${zipUrl.substring(0, 100)}...`);
        console.log(`${"=".repeat(60)}\n`);

        // Step 1: Download the zip file
        console.log("[Vercel Deploy] Step 1: Downloading zip file...");
        const zipBuffer = await downloadZipFile(zipUrl);
        console.log(`[Vercel Deploy] Downloaded ${(zipBuffer.length / 1024 / 1024).toFixed(2)} MB`);

        // Step 2: Parse and extract files from zip
        console.log("\n[Vercel Deploy] Step 2: Extracting files from zip...");
        let files = await parseZipFromBuffer(zipBuffer);
        console.log(`[Vercel Deploy] Found ${files.length} files in zip`);

        if (files.length === 0) {
            return res.status(400).json(
                new apiError(400, "No valid files found in the zip archive.")
            );
        }

        // Step 3: Normalize and filter files
        console.log("\n[Vercel Deploy] Step 3: Normalizing file paths...");
        files = normalizeFilePaths(files);
        files = filterFiles(files);
        console.log(`[Vercel Deploy] ${files.length} files after filtering`);

        // Step 4: Analyze project structure
        console.log("\n[Vercel Deploy] Step 4: Analyzing project structure...");
        const analyzer = new ProjectAnalyzer(files);
        const analysis = analyzer.analyze();

        // Step 5: Upload files to Vercel
        console.log("\n[Vercel Deploy] Step 5: Uploading files to Vercel...");
        const uploadedFiles = await uploadFilesInBatches(files);
        console.log(`[Vercel Deploy] Successfully uploaded ${uploadedFiles.length} files`);

        if (uploadedFiles.length === 0) {
            return res.status(500).json(
                new apiError(500, "Failed to upload any files to Vercel.")
            );
        }

        // Step 6: Build deployment configuration
        console.log("\n[Vercel Deploy] Step 6: Building deployment configuration...");
        const projectName = customProjectName || generateProjectName(zipUrl);
        const deploymentPayload = buildDeploymentConfig(analysis, uploadedFiles, projectName);

        // Step 7: Create deployment
        console.log("\n[Vercel Deploy] Step 7: Creating deployment...");
        console.log(`[Vercel Deploy] Project Name: ${projectName}`);
        const deployment = await createVercelDeployment(deploymentPayload);
        console.log(`[Vercel Deploy] Deployment created: ${deployment.id}`);

        // Step 8: Wait for deployment to be ready
        console.log("\n[Vercel Deploy] Step 8: Waiting for deployment to be ready...");
        const finalDeployment = await waitForDeployment(deployment.id);

        // Use alias[0] as the actual public URL, fallback to deployment.url
        const aliasArray = finalDeployment.alias || finalDeployment.automaticAliases || [];
        const vercelLink = aliasArray.length > 0
            ? `https://${aliasArray[0]}`
            : `https://${finalDeployment.url}`;

        console.log(`\n[Vercel Deploy] ✅ Deployment successful!`);
        console.log(`[Vercel Deploy] URL: ${vercelLink}`);
        console.log(`[Vercel Deploy] Alias Array: ${JSON.stringify(aliasArray)}`);

        // Step 9: Save deployment to database
        console.log("\n[Vercel Deploy] Step 9: Saving deployment to database...");
        try {
            await saveDeployedWebsite(sessionId, websiteLink || null, vercelLink, chatIndex);
            console.log(`[Vercel Deploy] Saved to database: sessionId=${sessionId}, chatIndex=${chatIndex}`);
        } catch (dbError) {
            console.error("[Vercel Deploy] Failed to save to database:", dbError.message);
            // Don't fail the request, deployment was successful
        }

        // Prepare comprehensive response
        const responseData = {
            success: true,
            deployment: {
                id: finalDeployment.id,
                url: vercelLink,
                vercelLink: vercelLink,
                readyState: finalDeployment.readyState,
                createdAt: finalDeployment.createdAt,
                name: finalDeployment.name,
                projectId: finalDeployment.projectId,
                alias: aliasArray,
                automaticAliases: finalDeployment.automaticAliases || [],
                inspectorUrl: finalDeployment.inspectorUrl,
                buildingAt: finalDeployment.buildingAt,
                ready: finalDeployment.ready,
                target: finalDeployment.target,
                projectSettings: finalDeployment.projectSettings,
                meta: finalDeployment.meta,
                regions: finalDeployment.regions,
                version: finalDeployment.version,
                chatIndex: chatIndex
            },
            analysis: {
                detectedFramework: analysis.projectType.name,
                packageManager: analysis.packageManager,
                rootDirectory: analysis.rootDirectory,
                isWorkspaceMonorepo: analysis.isWorkspaceMonorepo,
                frontendDir: analysis.frontendDir,
                isStatic: analysis.isStatic,
                isPrebuilt: analysis.isPrebuilt
            },
            stats: {
                totalFiles: files.length,
                uploadedFiles: uploadedFiles.length,
                zipSizeMB: (zipBuffer.length / 1024 / 1024).toFixed(2)
            }
        };

        return res.status(200).json(
            new apiResponse(200, responseData, "Deployment successful!")
        );

    } catch (error) {
        console.error("\n[Vercel Deploy] ❌ Error:", error.message);

        let errorMessage = "Failed to deploy to Vercel.";
        let statusCode = 500;

        if (error.response) {
            errorMessage = error.response.data?.error?.message ||
                error.response.data?.message ||
                error.message;
            statusCode = error.response.status || 500;

            // Log full error response for debugging
            console.error("[Vercel Deploy] API Error Response:", JSON.stringify(error.response.data, null, 2));
        } else if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
            errorMessage = "Connection to Vercel API failed. Please try again.";
        } else {
            errorMessage = error.message || errorMessage;
        }

        return res.status(statusCode).json(
            new apiError(statusCode, errorMessage)
        );
    }
}

/**
 * Get deployment status by ID
 */
export async function getVercelDeploymentStatus(req, res) {
    try {
        const { deploymentId } = req.body;

        if (!deploymentId) {
            return res.status(400).json(
                new apiError(400, "deploymentId is required.")
            );
        }

        const deployment = await getDeploymentDetails(deploymentId);

        return res.status(200).json(
            new apiResponse(200, {
                id: deployment.id,
                url: deployment.url ? `https://${deployment.url}` : null,
                readyState: deployment.readyState,
                createdAt: deployment.createdAt,
                name: deployment.name,
                alias: deployment.alias || [],
                inspectorUrl: deployment.inspectorUrl,
                errorMessage: deployment.errorMessage,
                target: deployment.target,
                projectSettings: deployment.projectSettings
            }, "Deployment status retrieved successfully.")
        );

    } catch (error) {
        console.error("[Vercel Deploy] Error getting status:", error);

        return res.status(error.response?.status || 500).json(
            new apiError(
                error.response?.status || 500,
                error.response?.data?.error?.message || error.message || "Failed to get deployment status."
            )
        );
    }
}
