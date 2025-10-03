import { Router } from "express";
import { newPrompt } from "../controller/promptBuilder/newPromptAi.js";
import { savePrompt } from "../controller/promptBuilder/savePrompt.js";
import { getPrompts } from "../controller/promptBuilder/getPrompts.js";

const promptBuilderRouter = Router()

promptBuilderRouter.post("/new-prompt", newPrompt)
promptBuilderRouter.post("/save-prompt", savePrompt)
promptBuilderRouter.post("/get-prompt", getPrompts)

export { promptBuilderRouter }