import { createClient } from "@supabase/supabase-js";
import envVariables from "../../config/envConfig.js";

const SUPABASE_URL = envVariables.SUPABASE_URL;
const SUPABASE_KEY = envVariables.SUPABASE_ANON_KEY;
const SUPABASE_ACCESS_TOKEN = process.env.SUPABASE_ACCESS_TOKEN

let supabaseClient = null;

export async function getSupabaseClient() {
    if (supabaseClient) {
        return supabaseClient;
    }
    const meta = SUPABASE_ACCESS_TOKEN ? {
        db: {
            schema: "public",
        },
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
        global: {
            headers: {
                Authorization: `Bearer ${SUPABASE_ACCESS_TOKEN}`,
            }
        }
    } : {
        db: {
            schema: "public",
        },
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        }
    }

    console.log(meta);
    const client = createClient(SUPABASE_URL, SUPABASE_KEY, meta);
    if (SUPABASE_ACCESS_TOKEN) {
        await client.auth.setSession({
            access_token: SUPABASE_ACCESS_TOKEN,
            refresh_token: null,
        });
    }

    supabaseClient = client;
    return supabaseClient;
}