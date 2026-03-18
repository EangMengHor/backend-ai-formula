import Bottleneck from "bottleneck";

// Read operations: max 30 requests per second.
export const blockchainReadLimiter = new Bottleneck({
    reservoir: 30,
    reservoirRefreshAmount: 30,
    reservoirRefreshInterval: 1000,
    maxConcurrent: 30,
});

// Write operations: max 10 requests per second.
export const blockchainWriteLimiter = new Bottleneck({
    reservoir: 10,
    reservoirRefreshAmount: 10,
    reservoirRefreshInterval: 1000,
    maxConcurrent: 10,
});
