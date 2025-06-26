import { Router } from "express";
import { newSession } from "../controller/voiceToVoice/newSession.js";

const voiceToVoiceRouter = Router();

voiceToVoiceRouter.route("/realtime/session").post(newSession)

export default voiceToVoiceRouter;