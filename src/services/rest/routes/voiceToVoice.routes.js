import { Router } from "express";
import { newSession } from "../controller/voiceToVoice/newSession.js";
import { getSessionContext } from "../controller/voiceToVoice/getSessionContext.js";
import { storeMessages } from "../controller/voiceToVoice/storeMessages.js";
import { getVectorStoreData } from "../controller/voiceToVoice/getVectorStoreData.js";
import { searchInternet } from "../controller/voiceToVoice/searchInternet.js";
import { createVisualization } from "../controller/voiceToVoice/createVisualization.js";
import { readFiles } from "../controller/voiceToVoice/readFile.js";

const voiceToVoiceRouter = Router();

voiceToVoiceRouter.route("/realtime/session").get(newSession)
voiceToVoiceRouter.route("/getSessionContext").post(getSessionContext)
voiceToVoiceRouter.route("/storeMessageChunks").post(storeMessages)
voiceToVoiceRouter.route("/getVectorStoreData").post(getVectorStoreData);
voiceToVoiceRouter.route("/searchInternet").post(searchInternet);
voiceToVoiceRouter.route("/createVisualization").post(createVisualization);
voiceToVoiceRouter.route("/readFile").post(readFiles);
export default voiceToVoiceRouter;