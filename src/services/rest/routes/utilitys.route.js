import { Router } from "express";
import { ttsStream } from "../controller/utils/tts.js";
import { getDataVisualizationController } from "../controller/utils/getDataVisualizationController.js";

const utility = Router()

utility.route("/tts").post(ttsStream)
utility.route("/getDataVisualizationData").post(getDataVisualizationController)

export default utility;