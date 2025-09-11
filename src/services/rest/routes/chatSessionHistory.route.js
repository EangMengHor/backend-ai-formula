import { Router } from "express";
import { getChatSessionHistory } from "../controller/chatSessionData/getChatSessionHistory.js";

const chatSessionHistoryRouter = Router();

chatSessionHistoryRouter
  .route("/getChatSessionHistory")
  .post(getChatSessionHistory);

export { chatSessionHistoryRouter };
