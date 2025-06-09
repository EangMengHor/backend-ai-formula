import { Router } from "express";
import { ttsStream } from "../controller/utils/tts.js";

const utlity = Router()

utlity.route("/tts").post(ttsStream)

export default utlity;