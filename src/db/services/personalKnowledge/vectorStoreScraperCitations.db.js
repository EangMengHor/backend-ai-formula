import { getSupabaseClient } from "../../connectdb.db.js";

/**
 * Create citations for a scraper job with optional citation metadata
 */
export async function createVectorStoreScraperCitations(jobId, citationData) {
    try {
        const supabase = await getSupabaseClient();
        
        // Handle both simple URL arrays and citation objects with metadata
        const citations = citationData.map(citation => {
            if (typeof citation === 'string') {
                // Simple URL string
                return {
                    jobId,
                    citationUrl: citation,
                    isCompleted: false,
                    date: null // Will be filled when we get actual citation date from Perplexity
                };
            } else {
                // Citation object with metadata from Perplexity
                return {
                    jobId,
                    citationUrl: citation.url || citation.citationUrl,
                    isCompleted: false,
                    date: citation.date || citation.publishDate || null // Use date from Perplexity citations
                };
            }
        });

        const { data, error } = await supabase
            .from("vectorStoreScraperCitations")
            .insert(citations)
            .select();

        if (error) {
            console.error("Error creating vector store scraper citations:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error in createVectorStoreScraperCitations:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Update citation completion status
 */
export async function updateCitationCompletion(citationId, isCompleted = true, citationDate = null) {
    try {
        const supabase = await getSupabaseClient();
        
        const updateData = { isCompleted };
        
        // Only update date if it's provided and we don't already have one
        if (citationDate) {
            updateData.date = citationDate;
        }
        
        const { data, error } = await supabase
            .from("vectorStoreScraperCitations")
            .update(updateData)
            .eq("id", citationId)
            .select()
            .single();

        if (error) {
            console.error("Error updating citation completion:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error in updateCitationCompletion:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Bulk update citation completions by URL
 */
export async function updateCitationsByUrls(jobId, completedUrls, failedUrls = []) {
    try {
        const supabase = await getSupabaseClient();
        const updates = [];

        // Mark completed URLs (don't overwrite existing dates from Perplexity)
        if (completedUrls.length > 0) {
            const { data: completedData, error: completedError } = await supabase
                .from("vectorStoreScraperCitations")
                .update({ 
                    isCompleted: true
                    // Don't update date here - preserve the original date from Perplexity citations
                })
                .eq("jobId", jobId)
                .in("citationUrl", completedUrls)
                .select();

            if (completedError) {
                console.error("Error updating completed citations:", completedError);
            } else {
                updates.push(...(completedData || []));
            }
        }

        // Mark failed URLs (keep isCompleted as false, don't update date)
        if (failedUrls.length > 0) {
            const { data: failedData, error: failedError } = await supabase
                .from("vectorStoreScraperCitations")
                .update({ 
                    isCompleted: false
                    // Don't update date here - preserve the original date from Perplexity citations
                })
                .eq("jobId", jobId)
                .in("citationUrl", failedUrls)
                .select();

            if (failedError) {
                console.error("Error updating failed citations:", failedError);
            } else {
                updates.push(...(failedData || []));
            }
        }

        return { success: true, data: updates };
    } catch (error) {
        console.error("Error in updateCitationsByUrls:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get citations for a job
 */
export async function getCitationsForJob(jobId) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperCitations")
            .select("*")
            .eq("jobId", jobId)
            .order("created_at", { ascending: true });

        if (error) {
            console.error("Error getting citations for job:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error in getCitationsForJob:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get citation statistics for a job
 */
export async function getCitationStatsForJob(jobId) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperCitations")
            .select("isCompleted")
            .eq("jobId", jobId);

        if (error) {
            console.error("Error getting citation stats:", error);
            return { success: false, error: error.message };
        }

        const stats = {
            total: data.length,
            completed: data.filter(c => c.isCompleted).length,
            failed: data.filter(c => !c.isCompleted).length,
            successRate: data.length > 0 ? (data.filter(c => c.isCompleted).length / data.length) * 100 : 0
        };

        return { success: true, data: stats };
    } catch (error) {
        console.error("Error in getCitationStatsForJob:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Check if URL has been recently processed to avoid duplicates
 */
export async function checkUrlRecentlyProcessed(citationUrl, hoursSince = 24) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperCitations")
            .select("id, created_at, isCompleted")
            .eq("citationUrl", citationUrl)
            .gte("created_at", new Date(Date.now() - hoursSince * 60 * 60 * 1000).toISOString())
            .order("created_at", { ascending: false })
            .limit(1);

        if (error) {
            console.error("Error checking recently processed URL:", error);
            return { success: false, error: error.message };
        }

        return { 
            success: true, 
            data: { 
                recentlyProcessed: data.length > 0,
                lastProcessed: data[0] || null 
            }
        };
    } catch (error) {
        console.error("Error in checkUrlRecentlyProcessed:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get most successful citation sources for analytics
 */
export async function getTopPerformingCitations(limit = 50, days = 30) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperCitations")
            .select("citationUrl, isCompleted")
            .eq("isCompleted", true)
            .gte("created_at", new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());

        if (error) {
            console.error("Error getting top performing citations:", error);
            return { success: false, error: error.message };
        }

        // Group by domain and count successes
        const domainStats = {};
        data.forEach(citation => {
            try {
                const domain = new URL(citation.citationUrl).hostname;
                domainStats[domain] = (domainStats[domain] || 0) + 1;
            } catch (e) {
                // Skip invalid URLs
            }
        });

        // Sort by success count
        const topDomains = Object.entries(domainStats)
            .sort(([,a], [,b]) => b - a)
            .slice(0, limit)
            .map(([domain, count]) => ({ domain, successCount: count }));

        return { success: true, data: topDomains };
    } catch (error) {
        console.error("Error in getTopPerformingCitations:", error);
        return { success: false, error: error.message };
    }
} 