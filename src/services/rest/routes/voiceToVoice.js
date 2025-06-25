import { Router } from "express";
import { newSession } from "../controller/voiceToVoice/newSession.js";

const voiceToVoice = Router()

voiceToVoice.route("/realtime/session").post(newSession)

export default voiceToVoice;