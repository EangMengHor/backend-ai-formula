import { parse } from "tldts";

/**
 * Parse author name into firstName and lastName
 * Handles various cases:
 * - 1 word: firstName = word, lastName = null
 * - 2 words: firstName = first, lastName = second
 * - 3+ words: firstName = first, lastName = last word, middle names ignored
 */
export function parseAuthorName(authorName) {
    if (!authorName || typeof authorName !== 'string') {
        return { firstName: null, lastName: null };
    }

    // Clean and normalize the name
    const cleanName = authorName
        .trim()
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/[^\w\s\-'\.]/g, '') // Keep only letters, spaces, hyphens, apostrophes, and dots
        .trim();

    if (!cleanName) {
        return { firstName: null, lastName: null };
    }

    const nameParts = cleanName.split(' ').filter(part => part.length > 0);

    if (nameParts.length === 0) {
        return { firstName: null, lastName: null };
    } else if (nameParts.length === 1) {
        // Single word name
        return {
            firstName: nameParts[0],
            lastName: null
        };
    } else if (nameParts.length === 2) {
        // Two word name - standard first and last
        return {
            firstName: nameParts[0],
            lastName: nameParts[1]
        };
    } else {
        // 3+ words - take first as firstName, last as lastName
        return {
            firstName: nameParts[0],
            lastName: nameParts[nameParts.length - 1]
        };
    }
}

/**
 * Extract domain from URL using tldts
 */
export function extractDomainFromUrl(url) {
    if (!url || typeof url !== 'string') {
        return null;
    }

    try {
        const result = parse(url);
        return result.domain || null;
    } catch (error) {
        console.error('Error extracting domain from URL:', url, error.message);
        return null;
    }
}

/**
 * Sanitize author data object
 * Remove entries where all essential fields are null/empty
 */
export function sanitizeAuthorData(authorDataArray) {
    if (!Array.isArray(authorDataArray)) {
        return [];
    }

    return authorDataArray.filter(author => {
        // Keep entry if at least one of these essential fields has a value
        const hasEssentialData =
            (author.authorName && author.authorName.trim()) ||
            (author.authorEmail && author.authorEmail.trim()) ||
            (author.authorFirstName && author.authorFirstName.trim()) ||
            (author.authorLastName && author.authorLastName.trim());

        return hasEssentialData;
    });
}

/**
 * Filter author data to keep only entries with email, LinkedIn, or Twitter
 */
export function filterContactableAuthors(authorDataArray) {
    if (!Array.isArray(authorDataArray)) {
        return [];
    }

    return authorDataArray.filter(author => {
        const hasEmail = author.authorEmail && author.authorEmail.trim();
        const hasLinkedIn = author.authorLinkedin && author.authorLinkedin.trim();
        const hasTwitter = author.authorTwitter && author.authorTwitter.trim();

        return hasEmail || hasLinkedIn || hasTwitter;
    });
}

/**
 * Remove duplicate authors based on email or name+domain combination
 */
export function deduplicateAuthors(authorDataArray) {
    if (!Array.isArray(authorDataArray)) {
        return [];
    }

    const seen = new Set();
    const unique = [];

    for (const author of authorDataArray) {
        // Create unique key based on email (preferred) or name+domain
        let key;
        if (author.authorEmail) {
            key = `email:${author.authorEmail}`;
        } else {
            const domain = extractDomainFromUrl(author.url);
            key = `name:${author.authorName || ''}:${domain || ''}`;
        }

        if (!seen.has(key)) {
            seen.add(key);
            unique.push(author);
        }
    }

    return unique;
}

/**
 * Calculate comprehensive statistics for the outreach results
 */
export function calculateOutreachStatistics(allResults, contactableResults, deduplicatedResults) {
    const stats = {
        totalArticles: 0,
        articlesWithAuthors: 0,
        totalAuthors: allResults.length,
        authorsWithEmail: 0,
        authorsWithLinkedIn: 0,
        authorsWithTwitter: 0,
        authorsWithAnyContact: contactableResults.length,
        finalUniqueAuthors: deduplicatedResults.length,
        duplicatesRemoved: contactableResults.length - deduplicatedResults.length,
        emailSuccessRate: 0,
        linkedinSuccessRate: 0,
        twitterSuccessRate: 0,
        overallContactRate: 0
    };

    // Count articles and contact methods
    const articleSet = new Set();
    const articleWithAuthorSet = new Set();

    for (const author of allResults) {
        articleSet.add(author.url);
        if (author.authorName) {
            articleWithAuthorSet.add(author.url);
        }

        if (author.authorEmail) stats.authorsWithEmail++;
        if (author.authorLinkedin) stats.authorsWithLinkedIn++;
        if (author.authorTwitter) stats.authorsWithTwitter++;
    }

    stats.totalArticles = articleSet.size;
    stats.articlesWithAuthors = articleWithAuthorSet.size;

    // Calculate rates
    if (stats.totalAuthors > 0) {
        stats.emailSuccessRate = ((stats.authorsWithEmail / stats.totalAuthors) * 100).toFixed(1);
        stats.linkedinSuccessRate = ((stats.authorsWithLinkedIn / stats.totalAuthors) * 100).toFixed(1);
        stats.twitterSuccessRate = ((stats.authorsWithTwitter / stats.totalAuthors) * 100).toFixed(1);
        stats.overallContactRate = ((stats.authorsWithAnyContact / stats.totalAuthors) * 100).toFixed(1);
    }

    return stats;
}

/**
 * Create author data object with proper structure
 */
export function createAuthorDataObject({
    url = null,
    authorName = null,
    authorEmail = null,
    authorEmailMatchConfidence = null,
    authorPosition = null,
    authorPhoneNumber = null,
    authorFirstName = null,
    authorLastName = null,
    authorLinkedin = null,
    authorTwitter = null,
    authorVerificationDate = new Date().toISOString(),
    authorVerificationStatus = 'pending',
    authorSources = []
} = {}) {
    return {
        url,
        authorName,
        authorEmail,
        authorEmailMatchConfidence,
        authorPosition,
        authorPhoneNumber,
        authorFirstName,
        authorLastName,
        authorLinkedin,
        authorTwitter,
        authorVerificationDate,
        authorVerificationStatus,
        authorSources
    };
}