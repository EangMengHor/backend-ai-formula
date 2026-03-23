import { Router } from "express";
import { pollPriceData } from "../controllers/realtimeFiananceFeed/pollPriceDataModular.js";
import { getImage } from "../controllers/realtimeFiananceFeed/getImage.js";
import { jwtMiddleware } from "../middleware/jwt.middleware.js";
const realtimeFinanceFeed = Router();
realtimeFinanceFeed.route('/poll').post(pollPriceData);
realtimeFinanceFeed.route('/icon/:key').get(
    jwtMiddleware,
    getImage
)


export default realtimeFinanceFeed;