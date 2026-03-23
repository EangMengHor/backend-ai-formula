import { Router } from "express";
import { genDocStatus } from "../controllers/genDoc/genDoc.controller.js";

const genDocRouter = Router();

genDocRouter.get("/status/:id", genDocStatus);

export default genDocRouter;