import { Router } from "express";
import { getUrlScraper } from "../controller/urlScraper/getUrlScraper.js";

const urlScraper = Router()


urlScraper.route("/getUrlScraper/:jobId").get(getUrlScraper)

export default urlScraper;