import { Router } from "express";
import { analyticsController } from "./analytics.controller";
import { requireAuth } from "../../common/middleware/auth.middleware";
import { requireRole } from "../../common/middleware/rbac.middleware";

const router = Router();

router.get(
  "/dashboard",
  requireAuth,
  requireRole("author"),
  (req, res, next) => analyticsController.getDashboard(req, res, next)
);

export default router;
