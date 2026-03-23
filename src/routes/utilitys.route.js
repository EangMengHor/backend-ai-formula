import { Router } from "express";
import { ttsStream } from "../controllers/utils/tts.js";
import { getDataVisualizationController } from "../controllers/utils/getDataVisualizationController.js";
import { autonameGen } from "../controllers/utils/autonameGen.js";

const utility = Router()

utility.route("/tts").post(ttsStream)
utility.route("/getDataVisualizationData").post(getDataVisualizationController)
utility.route("/autoName").post(autonameGen)
export default utility;