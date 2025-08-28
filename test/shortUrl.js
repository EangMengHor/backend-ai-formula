import fetch from "node-fetch";

const longUrl =
  "https://wohssewzaigezyoucrsu.supabase.co/storage/v1/object/public/generated-document/Stock-Market-Outlook-and-Trends-for-2025-220f2451-988c-4043-87f7-9dbd2f4cfec7.pdf";

(async () => {
  try {
    const res = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`
    );
    const shortUrl = await res.text();
    console.log("Original URL:", longUrl);
    console.log("Shortened URL:", shortUrl);
  } catch (err) {
    console.error("Error:", err);
  }
})();
