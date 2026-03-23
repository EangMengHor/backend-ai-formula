import getGenreByIDs from "../../../services/email-outreach/listOfGenreConstant.js"
import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { emailPodTable } from "../../tables.js";

export async function storePodcastEntry(data, jobId) {
    try {
        const supabaseClient = await getSupabaseClient();

        // Convert genre IDs to names
        const genreObjects = data.podcast_enrichment?.genre_ids ? getGenreByIDs(data.podcast_enrichment.genre_ids) : [];
        const genreNames = genreObjects.map(g => g.name);

        const podcastData = {
            podcastId: data.podcast_id,
            rss: data.rss,
            website: data.website,
            listenNoteUrl: data.listennotes_url,
            jobId: jobId,
            iTuneId: data.podcast_enrichment?.itunes_id || null,
            country: data.podcast_enrichment?.country || null,
            language: data.podcast_enrichment?.language || null,
            email: data.podcast_enrichment?.email || null,
            title: data.title,
            publisher: data.host,
            lookingForGuest: data.podcast_enrichment?.looking_for?.guests || null,
            lookingForSponsor: data.podcast_enrichment?.looking_for?.sponsors || null,
            lookingForCoHost: data.podcast_enrichment?.looking_for?.cohosts || null,
            lookingforCrossPromotion: data.podcast_enrichment?.looking_for?.cross_promotion || null,
            podcastImage: data.podcast_enrichment?.image || null,
            publishDate: data.pub_date_ms ? new Date(data.pub_date_ms).toISOString() : null,
            audioUrl: data.episode_data?.audio || null,
            content: data.episode_data?.description_original || null,
            twitterHandle: data.podcast_enrichment?.extra?.twitter_handle || null,
            facebookHandle: data.podcast_enrichment?.extra?.facebook_handle || null,
            instagramHandle: data.podcast_enrichment?.extra?.instagram_handle || null,
            wechatHandle: data.podcast_enrichment?.extra?.wechat_handle || null,
            patreonHandle: data.podcast_enrichment?.extra?.patreon_handle || null,
            ytHandle: data.podcast_enrichment?.extra?.youtube_url || null,
            linkedHandle: data.podcast_enrichment?.extra?.linkedin_url || null,
            spotifyHandle: data.podcast_enrichment?.extra?.spotify_url || null,
            amamzonMusicHandle: data.podcast_enrichment?.extra?.amazon_music_url || null,
            genres: genreNames.length > 0 ? genreNames : null,
        };

        const { data: inserted, error } = await supabaseClient
            .from(emailPodTable)
            .insert([podcastData])
            .select('id');

        if (error) {
            throw new Error(`Supabase insert error: ${error.message}`);
        }

        return inserted[0].id;
    } catch (error) {
        console.error("storePodcastEntry error:", error.message);
        throw error;
    }
}