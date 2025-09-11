import { Router } from "express";
import getBbcNews from "../controller/rapidApiNews/getBbcNews.js";
import getCnbcTrending from "../controller/rapidApiNews/getCnbcTrending.js";
import getFeedPulse2 from "../controller/rapidApiNews/getFeedPulse2.js";
import getGoogleNews from "../controller/rapidApiNews/getGoogleNews.js";
import getNewsApi14Articles from "../controller/rapidApiNews/getNewsApi14Articles.js";
import getNewsHeadLine from "../controller/rapidApiNews/getNewsHeadLine.js";
import getNewsomaticNews from "../controller/rapidApiNews/getNewsomaticNews.js";
import getNewsXSearch from "../controller/rapidApiNews/getNewsXSearch.js";
import getNyTimesNews from "../controller/rapidApiNews/getNyTimesNews.js";
import getTechCrunchNews from "../controller/rapidApiNews/getTechCrunchNews.js";
import getWashingtonPostNews from "../controller/rapidApiNews/getWashingtonPostNews.js";
import getXTwitterNews from "../controller/rapidApiNews/getXTwitterNews.js";
import getTikTokTrending from "../controller/rapidApiNews/getTikTokTrending.js";
import getFacebookRealtimeEngagement from "../controller/rapidApiNews/getFacebookRealtimeEngagement.js";
import getInstagramScrapper from "../controller/rapidApiNews/getInstagramScrapper.js";
import getTikTokCreativeCenter from "../controller/rapidApiNews/getTikTokCreativeCenter.js";

const rapidApiNewsRouter = Router();

rapidApiNewsRouter.route("/bbc-news").get(getBbcNews);
rapidApiNewsRouter.route("/cnbc-news").get(getCnbcTrending);
rapidApiNewsRouter.route("/feedpulse2-news").get(getFeedPulse2);
rapidApiNewsRouter.route("/google-news").get(getGoogleNews);
rapidApiNewsRouter.route("/news-api-14-news").get(getNewsApi14Articles);
rapidApiNewsRouter.route("/news-headline-news").get(getNewsHeadLine);
rapidApiNewsRouter.route("/newsomantic-news").get(getNewsomaticNews);
rapidApiNewsRouter.route("/news-xsearch-news").get(getNewsXSearch);
rapidApiNewsRouter.route("/ny-times-news").get(getNyTimesNews);
rapidApiNewsRouter.route("/tech-crunch-news").get(getTechCrunchNews);
rapidApiNewsRouter.route("/washington-post-news").get(getWashingtonPostNews);
rapidApiNewsRouter.route("/xtwitter-news").get(getXTwitterNews);
rapidApiNewsRouter.route("/tiktok-trending").get(getTikTokTrending);
rapidApiNewsRouter
  .route("/facebook-realtimeapi")
  .get(getFacebookRealtimeEngagement);
rapidApiNewsRouter.route("/instagram-scrapper").get(getInstagramScrapper);
rapidApiNewsRouter
  .route("/tiktok-creative-center")
  .get(getTikTokCreativeCenter);

export { rapidApiNewsRouter };
