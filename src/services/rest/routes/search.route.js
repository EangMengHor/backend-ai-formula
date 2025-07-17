import { Router } from "express";
import { searchChatThread } from "../controller/search/searchChatThread.js";

const search = Router();

search.route("/searchChats").post(searchChatThread)

export default search;