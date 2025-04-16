
import { createClient } from '@supabase/supabase-js';
import envVariables from '../envConfig.js';

const SUPABASE_URL = envVariables.KNWOWLEDGEBASE_SUPABASE_URL;
const SUPABASE_KEY = envVariables.KNOWLEDGEBASE_SUPABASE_ANON_KEY;

let supabaseClient = null

export async function getKnowledgeBaseSupabaseClient() {
    console.log(supabaseClient)
    if (supabaseClient) {
        return supabaseClient
    }
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
        db: {
            schema: "public",
        },
        auth: {
            persistSession: true,
        },
    });
    return supabaseClient
}
