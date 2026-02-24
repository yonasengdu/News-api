import { Router } from "express";
import { articleController } from "./article.controller";
import { requireAuth } from "../../common/middleware/auth.middleware";
import { requireRole } from "../../common/middleware/rbac.middleware";
import { validate } from "../../common/middleware/validate.middleware";
import { createArticleSchema, updateArticleSchema } from "./article.schema";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("author"),
  validate(createArticleSchema),
  (req, res, next) => articleController.create(req, res, next)
);

router.get(
  "/me",
  requireAuth,
  requireRole("author"),
  (req, res, next) => articleController.getMyArticles(req, res, next)
);

router.put(
  "/:id",
  requireAuth,
  requireRole("author"),
  validate(updateArticleSchema),
  (req, res, next) => articleController.update(req, res, next)
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("author"),
  (req, res, next) => articleController.delete(req, res, next)
);

export default router;
