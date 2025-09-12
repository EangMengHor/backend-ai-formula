import { Router } from "express";
import { savePrompt } from "../controller/promptBuilder/savePrompt.js";
import { deletePrompt } from "../controller/promptBuilder/deletePrompt.js";
import { getUserPrompt } from "../controller/promptBuilder/getUserPrompt.js";

const promptBuilderRoute = Router()

promptBuilderRoute.route("/savePrompt").post(savePrompt);
promptBuilderRoute.route("/getPrompts/:userId").get(getUserPrompt);
promptBuilderRoute.route("/deletePrompt/:id/:userId").delete(deletePrompt);

export default promptBuilderRoute;