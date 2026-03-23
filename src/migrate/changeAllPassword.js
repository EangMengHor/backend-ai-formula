import { getSupabaseClient } from "../db/connections/connectdb.db.js";
import { hashPassword } from "../db/services/auth/becrypt.js";
import { user } from "../db/tables.js";

const supabaseClient = await getSupabaseClient();

async function updateUserPassword(userId, newHashedPassword) {
  try {
    const { error } = await supabaseClient
      .from(user)
      .update({ password: newHashedPassword })
      .eq("id", userId);

    if (error) {
      console.error(`❌ Failed to update user ${userId}:`, error.message);
    } else {
      console.log(`✅ Updated password for user ${userId}`);
    }
  } catch (err) {
    console.error(
      `🔥 Exception while updating password for ${userId}:`,
      err.message
    );
  }
}

export async function changeAllPassword() {
  try {
    const { data: allUsers, error } = await supabaseClient
      .from(user)
      .select("id, password");

    if (error) {
      throw new Error("❌ Failed to fetch users: " + error.message);
    }

    for (const u of allUsers) {
      const currentPassword = u.password || "";
      const isAlreadyHashed = currentPassword.startsWith("$2b$");

      if (isAlreadyHashed) {
        console.log(`⏭️ Skipping already-hashed password for user ${u.id}`);
        continue;
      }

      try {
        const hashedPassword = await hashPassword(currentPassword);
        console.log(`🔐 USER ${u.id} OLD: ${currentPassword} → NEW HASHED`);
        await updateUserPassword(u.id, hashedPassword);
      } catch (innerErr) {
        console.error(
          `⚠️ Error hashing/updating password for user ${u.id}:`,
          innerErr.message
        );
      }
    }
  } catch (err) {
    console.error("🚨 Error in changeAllPassword:", err.message);
  }
}

// Execute the update
changeAllPassword();
