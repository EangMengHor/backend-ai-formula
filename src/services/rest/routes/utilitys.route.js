import { Router } from "express";
import { ttsStream } from "../controller/utils/tts.js";
import { getDataVisualizationController } from "../controller/utils/getDataVisualizationController.js";
import { autonameGen } from "../controller/utils/autonameGen.js";

const utility = Router()

utility.route("/tts").post(ttsStream)
utility.route("/getDataVisualizationData").post(getDataVisualizationController)
utility.route("/autoName").post(autonameGen)
export default utility;