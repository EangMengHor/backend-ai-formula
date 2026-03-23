import { Router } from "express";
import { newSession } from "../controllers/voiceToVoice/newSession.js";
import { getSessionContext } from "../controllers/voiceToVoice/getSessionContext.js";
import { storeMessages } from "../controllers/voiceToVoice/storeMessages.js";
import { getVectorStoreData } from "../controllers/voiceToVoice/getVectorStoreData.js";
import { searchInternet } from "../controllers/voiceToVoice/searchInternet.js";
import { createVisualization } from "../controllers/voiceToVoice/createVisualization.js";
import { readFiles } from "../controllers/voiceToVoice/readFile.js";

const voiceToVoiceRouter = Router();

voiceToVoiceRouter.route("/realtime/session").get(newSession)
voiceToVoiceRouter.route("/getSessionContext").post(getSessionContext)
voiceToVoiceRouter.route("/storeMessageChunks").post(storeMessages)
voiceToVoiceRouter.route("/getVectorStoreData").post(getVectorStoreData);
voiceToVoiceRouter.route("/searchInternet").post(searchInternet);
voiceToVoiceRouter.route("/createVisualization").post(createVisualization);
voiceToVoiceRouter.route("/readFile").post(readFiles);
export default voiceToVoiceRouter;