import { Router } from "express";
import { feedController } from "./feed.controller";
import { optionalAuth } from "../../common/middleware/auth.middleware";
import { readRateLimiter } from "../../common/middleware/rateLimiter.middleware";

const router = Router();

router.get("/", optionalAuth, (req, res, next) =>
  feedController.getPublicFeed(req, res, next)
);

router.get("/:id", optionalAuth, readRateLimiter, (req, res, next) =>
  feedController.getArticleById(req, res, next)
);

export default router;
