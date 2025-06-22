import { createClient } from '@supabase/supabase-js';
import envVariables from '../src/envConfig.js';
// const SUPABASE_URL = envVariables.SUPABASE_URL;
// const SUPABASE_KEY = envVariables.SUPABASE_ANON_KEY;
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// First - time signup(run only once)
// const { data: signupData, error: signupErr } = await supabase.auth.signUp({
//     email: 'dev1@example.com',
//     password: 'securepassword123'
// });

// const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({
//     email: 'dev1@example.com',
//     password: 'securepassword123'
// });

// if (loginErr) {
//     console.error('Login error:', loginErr);
// } else {
//     console.log('✅ Logged in! Access token:', loginData.session.access_token);
//     console.log('UID:', loginData.user.id);
// }
// import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

const uid = "2a8cccb0-ec17-43b6-bda3-e23fb0430d9a"; // Developer's UID
const email = "dev1@example.com";

const { data, error } = await supabaseAdmin.from("developers").insert([
    { id: uid, email, has_access: true }
]);

if (error) {
    console.error("❌ Failed to insert developer:", error);
} else {
    console.log("✅ Developer added to allowlist:", data);
}
