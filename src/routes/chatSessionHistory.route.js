import { Router } from "express";
import { getChatSessionHistory } from "../controllers/chatSessionData/getChatSessionHistory.js";

const chatSessionHistoryRouter = Router();

chatSessionHistoryRouter
  .route("/getChatSessionHistory")
  .post(getChatSessionHistory);

export { chatSessionHistoryRouter };
