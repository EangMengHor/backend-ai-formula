import { Router } from "express";
import { ttsStream } from "../controller/utils/tts.js";
import { getDataVisualizationController } from "../controller/utils/getDataVisualizationController.js";

const utlity = Router()

utlity.route("/tts").post(ttsStream)
utlity.route("/getDataVisualizationData").post(getDataVisualizationController)

export default utlity;