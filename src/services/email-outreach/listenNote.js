// listenNotesSearch.js
// Lightweight wrapper over the official Listen Notes JS SDK.
// Uses the official SDK with your API key.

import { extractDomainFromUrl, parseAuthorName } from "./authorUtils.js";
import envVariables from "../../config/envConfig.js";
import { storePodcastEntry } from "../../db/services/emailOutreach/storePodcastEntry.js";

const BATCH_SIZE = 10;

/** Map freshness keyword -> milliseconds window */
const FRESHNESS_MS = {
    hour: 1 * 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000, // simple 30-day month
};

/** Normalize & validate freshness */
function normalizeFreshness(freshness = "week") {
    const key = String(freshness).trim().toLowerCase();
    if (!FRESHNESS_MS[key]) {
        throw new Error(
            `freshness must be one of "hour" | "day" | "week" | "month" (got "${freshness}")`
        );
    }
    return key;
}

/**
 * Build a Listen Notes API client
 */
function getClient() {
    // const apiKey = envVariables.LISTEN_NOTE_API;
    const apiKey = "bb98ea86efeb4718acf5d8cfdfa2bcaf";
    if (!apiKey) {
        throw new Error("Missing LISTEN_NOTE_API in environment");
    }
    const BASE_URL = "https://listen-api.listennotes.com/api/v2";
    return {
        async search(params = {}) {
            const {
                q = "",
                type = "episode",
                published_after,
                only_in,
                safe_mode,
                sort_by_date,
                offset,
                limit,
            } = params;

            const url = new URL(`${BASE_URL}/search`);
            url.searchParams.set("q", q);
            url.searchParams.set("type", type);
            if (published_after != null) url.searchParams.set("published_after", String(published_after));
            if (only_in) url.searchParams.set("only_in", only_in);
            if (safe_mode != null) url.searchParams.set("safe_mode", String(safe_mode));
            if (sort_by_date != null) url.searchParams.set("sort_by_date", String(sort_by_date));
            if (offset != null) url.searchParams.set("offset", String(offset));
            if (limit != null) url.searchParams.set("page_size", String(limit));

            const res = await fetch(url.toString(), {
                method: "GET",
                headers: {
                    "X-ListenAPI-Key": apiKey,
                },
            });
            if (!res.ok) {
                const body = await res.text().catch(() => "");
                throw new Error(`Listen Notes API ${res.status} ${res.statusText} - ${body}`);
            }
            const data = await res.json();
            console.log("Listen Notes search response:", JSON.stringify(data, null, 2));
            return { data };
        },
        async fetchPodcastById({ id }) {
            const url = `${BASE_URL}/podcasts/${encodeURIComponent(id)}`;
            const res = await fetch(url, {
                method: "GET",
                headers: {
                    "X-ListenAPI-Key": apiKey,
                },
            });
            if (!res.ok) {
                const body = await res.text().catch(() => "");
                throw new Error(`Listen Notes API ${res.status} ${res.statusText} - ${body}`);
            }
            const data = await res.json();
            return { data };
        },
    };
}

/**
 * Search podcasts and enrich with email using Hunter API.
 * @param {Object} opts
 * @param {string} opts.query - Full-text search query.
 * @param {"hour"|"day"|"week"|"month"} [opts.freshness="week"] - Recency window.
 * @param {number} [opts.limit=25] - Total number of podcasts to return with email enrichment.
 * @param {number} opts.jobId - Job ID for database storage.
 * @returns {Promise<Array<{
 *   id: string,
 *   title: string,
 *   host: string|null,
 *   website: string|null,
 *   rss: string|null,
 *   listennotes_url: string,
 *   pub_date_ms: number,
 *   latest_episode_pub_date_ms?: number,
 *   earliest_episode_pub_date_ms?: number,
 *   episode_data: object,
 *   podcast_enrichment: object,
 *   dbId: number,
 *   tldomain: string|null,
 *   name: {firstName: string, lastName: string}|null,
 *   email: string|null,
 *   confidenceScore: number|null,
 *   emailFirstName: string|null,
 *   emailLastName: string|null,
 *   emailDomain: string|null
 * }>>}
 */
async function searchPodcastsWithFreshness({ query, freshness = "week", limit = 25, jobId }) {
    try {
        console.log("Starting searchPodcastsWithFreshness with query:", query, "freshness:", freshness, "limit:", limit);
        if (!query || typeof query !== "string") {
            throw new Error("query is required (string)");
        }
        const freshnessKey = normalizeFreshness(freshness);
        const published_after = Date.now() - FRESHNESS_MS[freshnessKey]; // ms epoch
        console.log("Freshness key:", freshnessKey, "published_after:", published_after);

        const client = getClient();

        const enriched = [];
        let offset = 0;
        const podcastCache = new Map(); // cache podcast details by id

        // Collect episodes and enrich with emails until we have enough
        while (enriched.length < limit) {
            console.log("Enriched so far:", enriched.length, "offset:", offset);
            const searchParams = {
                q: query,
                type: "episode",
                published_after,
                only_in: "title,description,author",
                safe_mode: 0,
                sort_by_date: 0,
                offset,
                limit: BATCH_SIZE,
            };
            console.log("Search params:", searchParams);
            const resp = await client.search(searchParams);

            const data = resp && resp.data ? resp.data : null;
            const results = data?.results || [];
            console.log("Search returned", results.length, "results");
            console.log("Search response data:", data);
            if (!results.length) break;

            // Process each episode
            for (const p of results) {
                if (enriched.length >= limit) break;
                const base = p.podcast || {};
                const normalized = {
                    id: p.id,
                    podcast_id: base.id,
                    title: p.title_original || p.title || null,
                    host: base.publisher_original || base.publisher || null,
                    website: base.website || null,
                    rss: base.rss || null,
                    listennotes_url: p.listennotes_url,
                    pub_date_ms: p.pub_date_ms,
                    latest_episode_pub_date_ms: base.latest_pub_date_ms || null,
                    earliest_episode_pub_date_ms: base.earliest_pub_date_ms || null,
                    episode_data: p,
                };

                // Fetch podcast detail if not cached
                let pd;
                if (podcastCache.has(base.id)) {
                    pd = podcastCache.get(base.id);
                    console.log("Using cached podcast detail for", base.id);
                } else {
                    try {
                        console.log("Fetching detail for podcast", base.id);
                        const detail = await getClient().fetchPodcastById({ id: base.id });
                        pd = detail?.data || {};
                        console.log("Podcast detail response:", pd);
                        podcastCache.set(base.id, pd);
                    } catch (e) {
                        console.log("Detail fetch error for", base.id, ":", e.message);
                        pd = {};
                    }
                }

                // Enrich with podcast data
                normalized.website = normalized.website || pd.website || null;
                normalized.rss = normalized.rss || pd.rss || null;
                normalized.host = normalized.host || pd.publisher || pd.itunes_author || null;
                normalized.podcast_enrichment = pd;

                // If podcast has email, add to enriched
                if (pd.email) {
                    normalized.email = pd.email;
                    normalized.confidenceScore = 100;
                    normalized.emailFirstName = null;
                    normalized.emailLastName = null;
                    normalized.emailDomain = extractDomainFromUrl(pd.website) || null;
                    normalized.tldomain = normalized.emailDomain;
                    normalized.name = parseAuthorName(pd.publisher || "") || null;
                    enriched.push(normalized);
                    normalized.dbId = await storePodcastEntry(normalized, jobId);
                    console.log("Added enriched result, total enriched:", enriched.length);
                } else {
                    console.log("No email for podcast", base.id);
                }
            }

            // Update offset
            if (typeof data.next_offset === "number" && data.next_offset !== offset) {
                offset = data.next_offset;
            } else {
                offset += results.length;
            }
        }

        console.log("Finished, total enriched:", enriched.length);
        return enriched.slice(0, limit);
    } catch (error) {
        console.error("searchPodcastsWithFreshness error:", error.message);
        throw error; // Re-throw to propagate error properly
    }
}

// // quick manual smoke test
// (async () => {
//     const results = await searchPodcastsWithFreshness({
//         query: "Star Wars",
//         freshness: "week",
//         limit: 50,
//         jobId: 23,
//     });
//     console.dir(results, { depth: 2 });
//     console.log("Total results:", results.length);
//     // wait
//     await new Promise((resolve) => setTimeout(resolve, 1000 * 121121));
// })();

export { searchPodcastsWithFreshness };