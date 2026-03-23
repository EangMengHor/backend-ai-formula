import { Router } from "express";
import { newPrompt } from "../controllers/promptBuilder/newPromptAi.js";
import { savePrompt } from "../controllers/promptBuilder/savePrompt.js";
import { getPrompts } from "../controllers/promptBuilder/getPrompts.js";
import { deletePrompt } from "../controllers/promptBuilder/deletePrompt.js";
import { renamePrompt } from "../controllers/promptBuilder/renamePrompt.js";

const promptBuilderRouter = Router()

promptBuilderRouter.post("/new-prompt", newPrompt)
promptBuilderRouter.post("/save-prompt", savePrompt)
promptBuilderRouter.post("/get-prompt", getPrompts)
promptBuilderRouter.post("/delete-prompt", deletePrompt)
promptBuilderRouter.post("/rename-prompt", renamePrompt)
export { promptBuilderRouter }