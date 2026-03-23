import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { chatSession } from "../../tables.js";

// Helper function to group by relative date
function groupChatsByRelativeDate(data) {
  const result = {};
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  data.forEach((entry) => {
    const createdAt = new Date(entry.created_at);
    const createdDate = new Date(
      createdAt.getFullYear(),
      createdAt.getMonth(),
      createdAt.getDate()
    );

    let category;

    if (createdDate.getTime() === today.getTime()) {
      category = "today";
    } else if (createdDate.getTime() === yesterday.getTime()) {
      category = "yesterday";
    } else {
      const diffInDays = Math.floor(
        (today - createdDate) / (1000 * 60 * 60 * 24)
      );

      if (diffInDays < 30) {
        category = `${diffInDays} days ago`;
      } else {
        const diffInMonths = Math.floor(diffInDays / 30);
        const diffInYears = Math.floor(diffInDays / 365);

        if (diffInMonths < 12) {
          category = `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`;
        } else {
          category = `${diffInYears} year${diffInYears > 1 ? "s" : ""} ago`;
        }
      }
    }

    if (!result[category]) {
      result[category] = [];
    }
    result[category].push(entry);
  });

  // Sort entries within each category
  for (const category in result) {
    result[category].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }

  return result;
}

export async function getChatSessionHistoryDb(page = 1, limit = 20, userId) {
  const offset = (page - 1) * limit;
  const supabase = await getSupabaseClient();

  const { data, error, count } = await supabase
    .from(chatSession)
    .select("*", { count: "exact" })
    .eq("userid", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error("Error fetching chat session history:", error);
    return null;
  }

  const grouped = groupChatsByRelativeDate(data);

  return {
    grouped,
    pagination: {
      page,
      limit,
      total: count ?? data.length,
    },
  };
}
