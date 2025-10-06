import { Router } from "express";
import { newPrompt } from "../controller/promptBuilder/newPromptAi.js";
import { savePrompt } from "../controller/promptBuilder/savePrompt.js";
import { getPrompts } from "../controller/promptBuilder/getPrompts.js";
import { deletePrompt } from "../controller/promptBuilder/deletePrompt.js";
import { renamePrompt } from "../controller/promptBuilder/renamePrompt.js";

const promptBuilderRouter = Router()

promptBuilderRouter.post("/new-prompt", newPrompt)
promptBuilderRouter.post("/save-prompt", savePrompt)
promptBuilderRouter.post("/get-prompt", getPrompts)
promptBuilderRouter.post("/delete-prompt", deletePrompt)
promptBuilderRouter.post("/rename-prompt", renamePrompt)
export { promptBuilderRouter }