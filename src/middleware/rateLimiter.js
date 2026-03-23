import rateLimit from 'express-rate-limit';
import Redis from 'ioredis';
import envVariables from '../config/envConfig.js';
import { RedisStore } from 'rate-limit-redis'
import RedisClient from 'ioredis'

// Create a `ioredis` client
const client = new RedisClient(envVariables.REDIS_CONNECTION_STRING)


export const testRateLimit = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 5,
    message: {
        error: 'Too many requests',
        message: 'You have exceeded the 5 requests in 1 minute limit!',
        retryAfter: 'Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
})

/**
 * General API rate limiter
 * Limits all API requests to 200 per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,
    message: {
        error: 'Too many requests',
        message: 'You have exceeded the 100 requests in 15 minutes limit!',
        retryAfter: 'Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 1. AUTHENTICATION AND ACCOUNT ROUTES
// ============================================

/**
 * Account Registration Rate Limiter
 * 20 req/min/IP - Stop automated signup loops
 */
export const registerAccountLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60,
    message: {
        error: 'Too many registration attempts',
        message: 'Account registration limit exceeded. Please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Sign-In Rate Limiter
 * 30 req/min/IP - Login throttle
 */
export const signInLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30,
    message: {
        error: 'Too many login attempts',
        message: 'Login rate limit exceeded. Please try again in a minute.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * OTP Verification Rate Limiter
 * 5 req/min/IP - Prevent OTP/SMS hammering
 */
export const otpVerifyLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 5,
    message: {
        error: 'Too many OTP verification attempts',
        message: 'OTP verification limit exceeded. Please wait before trying again.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Token Refresh Rate Limiter
 * 60 req/min/IP - Token refresh allowed to be higher
 */
export const refreshTokenLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60,
    message: {
        error: 'Too many token refresh requests',
        message: 'Token refresh rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 2. API KEY VALIDATION
// ============================================

/**
 * API Key Validation Rate Limiter
 * 60 req/min/IP - Cheap, harmless
 */
export const apiKeyValidationLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60,
    message: {
        error: 'Too many API key validation requests',
        message: 'API key validation rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 3. HIGH-COST COMPUTE-HEAVY (LLM/AMENDMENT)
// ============================================

/**
 * Amendment Job Rate Limiter
 * 10 req/min/IP - Amendment pipeline cost
 */
export const amendmentJobLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: {
        error: 'Too many amendment job requests',
        message: 'Amendment job rate limit exceeded. These operations are compute-intensive.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Activate Amendment Rate Limiter
 * 5 req/min/IP - Transaction-level workflow trigger
 */
export const activateAmendmentLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 50,
    message: {
        error: 'Too many amendment activation requests',
        message: 'Amendment activation rate limit exceeded. Please wait before activating more amendments.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Chatbot Rate Limiter
 * 15 req/min/IP - Prevent token-cost spikes (credit-based system also applies)
 */
export const chatbotLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: {
        error: 'Too many chatbot requests',
        message: 'Chatbot rate limit exceeded. Please slow down your requests.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 4. PROJECTION AND STATE TAX LOGIC
// ============================================

/**
 * State Projection Data Rate Limiter
 * 10 req/min/IP - Rule + dynamic fetch compute
 */
export const stateProjectionLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: {
        error: 'Too many state projection requests',
        message: 'State projection data rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Store Projection Rate Limiter
 * 60 req/min/IP - Write/store event, safe enough
 */
export const storeProjectionLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60,
    message: {
        error: 'Too many store projection requests',
        message: 'Store projection rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Get Projection Rate Limiter
 * 100 req/min/IP - Simple DB retrieval
 */
export const getProjectionLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: {
        error: 'Too many projection retrieval requests',
        message: 'Projection retrieval rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 5. SUBSCRIPTION AND BILLING
// ============================================

/**
 * Checkout Rate Limiter
 * 20 req/min/IP
 */
export const checkoutLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20,
    message: {
        error: 'Too many checkout requests',
        message: 'Checkout rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Cancel Subscription Rate Limiter
 * 10 req/min/IP
 */
export const cancelSubscriptionLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: {
        error: 'Too many subscription cancellation requests',
        message: 'Subscription cancellation rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

/**
 * Subscription Data Retrieval Rate Limiter
 * 100 req/min/IP - Low compute, DB reads
 */
export const subscriptionDataLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: {
        error: 'Too many subscription data requests',
        message: 'Subscription data rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 6. SUPPORT AND ADMIN COMMUNICATION
// ============================================

/**
 * Support Ticket Rate Limiter
 * 5 requests per IP per 24 hours - Avoid spam and abuse
 */
export const supportTicketLimiter = rateLimit({
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
    max: 5,
    message: {
        error: 'Too many support ticket requests',
        message: 'You have reached the daily limit for support tickets (5 per day).',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 7. FILE OPERATIONS
// ============================================

/**
 * Delete File Rate Limiter
 * 5 req/min/IP - Can be abused for cleanup manipulation
 */
export const deleteFileLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: {
        error: 'Too many file deletion requests',
        message: 'File deletion rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// 8. GENERAL CONVENIENCE / DASHBOARD POLLING
// ============================================

/**
 * User History Rate Limiter
 * 100 req/min/IP - Non-costly metadata calls
 */
export const userHistoryLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100,
    message: {
        error: 'Too many user history requests',
        message: 'User history rate limit exceeded.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});

// ============================================
// LEGACY LIMITERS (for compatibility)
// ============================================

export const authLimiter = signInLimiter;
export const createAccountLimiter = registerAccountLimiter;
export const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 50,
    message: {
        error: 'Too many API requests',
        message: 'Rate limit exceeded. Please slow down your requests.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});
export const paymentLimiter = checkoutLimiter;
export const fileUploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: {
        error: 'Too many file uploads',
        message: 'File upload limit exceeded. Please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (command, ...args) =>
            client.call(command, ...args),
    }),
});
