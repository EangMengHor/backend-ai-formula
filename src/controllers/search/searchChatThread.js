import { chatThreadChatName } from "../../db/services/search/chatThreadChatNames.js";
import { chatThreadChats } from "../../db/services/search/chatThreadChats.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

// Relative time formatter
function formatRelativeTime(date) {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now - then) / 1000); // in seconds

    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

    const ranges = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60,
        second: 1,
    };

    for (let [unit, secondsInUnit] of Object.entries(ranges)) {
        const delta = Math.floor(diff / secondsInUnit);
        if (Math.abs(delta) >= 1) {
            return rtf.format(-delta, unit);
        }
    }

    return "just now";
}

export async function searchChatThread(req, res) {
    try {
        const { userId, searchQuery } = req.body;

        if (!userId) {
            throw new apiError(400, "User ID is required");
        }

        if (searchQuery && typeof searchQuery !== 'string' && searchQuery.trim() !== "") {
            throw new apiError(400, "Search query must be a string");
        }

        const [chatNames, chats] = await Promise.allSettled([
            chatThreadChatName(userId, searchQuery),
            chatThreadChats(userId, searchQuery)
        ]);

        if (chatNames.status === 'rejected') {
            console.error("Error fetching chat names:", chatNames.reason);
            throw new Error(`Failed to fetch chat names`);
        }

        if (chats.status === 'rejected') {
            console.error("Error fetching chats:", chats.reason);
            throw new Error(`Failed to fetch chats`);
        }

        const sanitizeMarkdown = (text) => {
            if (!text || typeof text !== "string") return "";

            return text
                // Remove markdown headings like #, ##, ### at the beginning
                .replace(/^#+\s*/gm, '')

                // Remove stray ** unless it's part of **{...}**
                .replace(/(?<!\*)\*\*(?!\{)/g, '')
                .replace(/(?<!\})\*\*(?!\*)/g, '')

                // Remove all newline characters
                .replaceAll('\n', '')

                .trim();
        };


        const merged = [
            ...(chatNames.value.map(item => {
                let chatname = item.chatname || "";

                if (searchQuery && typeof chatname === "string") {
                    const regex = new RegExp(`(${searchQuery})`, "gi");
                    chatname = sanitizeMarkdown(chatname).replace(regex, "**$1**");
                }

                return {
                    chatname,
                    sessionid: item.sessionid,
                    created_at: item.created_at,
                    content: "",
                    isChatThread: true,
                    isChatElement: false,
                    type: "Chat Thread"
                };
            }) || []),

            ...(chats.value.map(item => {
                let chatname = item.chatname || "";
                let content = item.content || "";

                if (searchQuery && typeof chatname === "string") {
                    const regex = new RegExp(`(${searchQuery})`, "gi");
                    chatname = sanitizeMarkdown(chatname).replace(regex, "**$1**");
                }

                if (searchQuery && typeof content === "string") {
                    const lower = content.toLowerCase();
                    const index = lower.indexOf(searchQuery.toLowerCase());

                    if (index !== -1) {
                        const start = Math.max(index - 30, 0);
                        let snippet = content.substring(start, start + 150);
                        const regex = new RegExp(`(${searchQuery})`, "gi");
                        snippet = sanitizeMarkdown(snippet).replace(regex, " **$1** ");
                        content = (start > 0 ? "..." : "") + snippet.trim() + (snippet.length + start < content.length ? "..." : "");
                    } else {
                        content = sanitizeMarkdown(content.slice(0, 150).trim()) + (content.length > 150 ? "..." : "");
                    }
                } else {
                    content = sanitizeMarkdown(content.slice(0, 150).trim()) + (content.length > 150 ? "..." : "");
                }

                return {
                    sessionid: item.sessionid,
                    chatname,
                    content,
                    created_at: item.lastActive || null,
                    isChatThread: false,
                    isChatElement: true,
                    type: `${item.role === "human" ? "User's" : item.role === "ai" ? "ARX's" : "Unknown"} Message`
                };
            }) || [])
        ];

        const sortedWithRelativeTime = merged
            .map(item => ({
                ...item,
                relativeTime: item.created_at ? formatRelativeTime(item.created_at) : "unknown"
            }))
            .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

        return res.status(200).json(
            new apiResponse(
                200,
                sortedWithRelativeTime,
                "Chat threads fetched successfully",
            )
        );

    } catch (error) {
        console.error("Error in chatThreadChatName:", error);
        res.status(500).json(
            new apiError(500, "Failed to search chat threads", [error.message])
        );
    }
}