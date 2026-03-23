import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { validateCollectionOwnership } from "./validateCollectionOwnership.db.js";

/**
 * Create a new vector store scraper job record
 */
export async function createVectorStoreScraperJob({
    jobName,
    prompt,
    reasoning,
    userId,
    collectionId,
    originalQuery,
    expandedQuery,
    jobId // Redis job ID for cross-reference
}) {
    try {
        const supabase = await getSupabaseClient();
        
        // Validate that the collection exists and belongs to the user
        if (!collectionId) {
            return { success: false, error: "Collection ID is required" };
        }
        
        try {
            const isValidCollection = await validateCollectionOwnership(collectionId, userId);
            if (!isValidCollection) {
                return { success: false, error: `Collection ${collectionId} not found or does not belong to user ${userId}` };
            }
        } catch (validationError) {
            console.error("Collection validation failed:", validationError);
            return { success: false, error: `Invalid collection: ${validationError.message}` };
        }
        
        // Store metadata as JSON in the reasoning field temporarily
        const metadataObj = {
            userId,
            collectionId,
            redisJobId: jobId,
            originalQuery,
            expandedQuery: expandedQuery || reasoning,
            status: 'initiated',
            processingData: expandedQuery || reasoning
        };

        const { data, error } = await supabase
            .from("vectorStoreScraperJob")
            .insert({
                jobName: jobName || `Knowledge Processing - ${new Date().toISOString()}`,
                prompt: originalQuery,
                reasoning: JSON.stringify(metadataObj), // Store as JSON for now
                userId: userId, // Store userId in separate column
                vectorStoreId: collectionId, // Store collectionId in vectorStoreId column
                lastUpdated: new Date().toISOString(),
                numOfTimesDailyUpdated: 1
            })
            .select()
            .single();

        if (error) {
            console.error("Error creating vector store scraper job:", error);
            return { success: false, error: error.message };
        }

        console.log(`Successfully created vectorStoreScraperJob with userId: ${userId}, vectorStoreId: ${collectionId}, jobId: ${data.id}`);
        return { success: true, data };
    } catch (error) {
        console.error("Error in createVectorStoreScraperJob:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Update job status and completion data
 */
export async function updateVectorStoreScraperJob(jobId, updates) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperJob")
            .update({
                lastUpdated: new Date().toISOString(),
                ...updates
            })
            .eq("id", jobId)
            .select()
            .single();

        if (error) {
            console.error("Error updating vector store scraper job:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error in updateVectorStoreScraperJob:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get job by ID
 */
export async function getVectorStoreScraperJobById(jobId) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperJob")
            .select("*")
            .eq("id", jobId)
            .single();

        if (error) {
            console.error("Error getting vector store scraper job:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error in getVectorStoreScraperJobById:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get user's processing history
 */
export async function getUserVectorStoreScraperJobs(userId, limit = 20) {
    try {
        const supabase = await getSupabaseClient();
        
        const { data, error } = await supabase
            .from("vectorStoreScraperJob")
            .select(`
                *,
                vectorStoreScraperCitations!jobId (
                    citationUrl,
                    isCompleted
                )
            `)
            .contains("reasoning", `"userId":"${userId}"`)
            .order("created_at", { ascending: false })
            .limit(limit);

        if (error) {
            console.error("Error getting user vector store scraper jobs:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error in getUserVectorStoreScraperJobs:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get processing analytics
 */
export async function getVectorStoreScraperAnalytics(userId = null, days = 30) {
    try {
        const supabase = await getSupabaseClient();
        
        let query = supabase
            .from("vectorStoreScraperJob")
            .select(`
                id,
                created_at,
                reasoning,
                vectorStoreScraperCitations!jobId (
                    id,
                    isCompleted
                )
            `)
            .gte("created_at", new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());

        if (userId) {
            query = query.contains("reasoning", `"userId":"${userId}"`);
        }

        const { data, error } = await query;

        if (error) {
            console.error("Error getting vector store scraper analytics:", error);
            return { success: false, error: error.message };
        }

        // Process analytics
        const analytics = {
            totalJobs: data.length,
            successfulJobs: data.filter(job => {
                try {
                    const metadata = JSON.parse(job.reasoning || '{}');
                    return metadata.status === 'completed';
                } catch {
                    return false;
                }
            }).length,
            totalCitations: data.reduce((sum, job) => sum + (job.vectorStoreScraperCitations?.length || 0), 0),
            successfulCitations: data.reduce((sum, job) => 
                sum + (job.vectorStoreScraperCitations?.filter(c => c.isCompleted)?.length || 0), 0
            ),
            averageCitationsPerJob: data.length > 0 ? 
                data.reduce((sum, job) => sum + (job.vectorStoreScraperCitations?.length || 0), 0) / data.length : 0
        };

        return { success: true, data: analytics };
    } catch (error) {
        console.error("Error in getVectorStoreScraperAnalytics:", error);
        return { success: false, error: error.message };
    }
} 