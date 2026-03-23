import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// Load from env (use SECRET_KEY for table insert)
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvaHNzZXd6YWlnZXp5b3VjcnN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzU4MjQ5MTIsImV4cCI6MjA1MTQwMDkxMn0.u8YgE6veLav3fenprWm4ummay3ZHyzDA_Kn5rfdJqm4";

const SUPABASE_URL = "https://wohssewzaigezyoucrsu.supabase.co"



// Inputs
const email = 'eang@js.com';
const password = 'eang@js.com@123';

// Step 3: Sign in to get access token
const anonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const { data: sessionData, error: signInError } = await anonClient.auth.signInWithPassword({
    email,
    password,
});

if (signInError || !sessionData?.session) {
    console.error("❌ Failed to get access token:", signInError?.message || "No session returned");
} else {
    const accessToken = sessionData.session.access_token;
    console.log("✅ Access Token:\n", accessToken);
}
