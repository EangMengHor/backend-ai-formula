import { Router } from "express";
import { searchChatThread } from "../controller/search/searchChatThread.js";
import { cognitiveSearch } from "../controller/search/cognitiveSearch.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { getPromptById } from "../controller/search/getPromptById.js";
const search = Router();
// search.route("/searchChats").post(searchChatThread)
search.route("/cognitive-search").post(
    jwtMiddleware,
    cognitiveSearch
);

search.route("/get-prompt-by-id").post(
    jwtMiddleware,
    getPromptById
)
export default search;