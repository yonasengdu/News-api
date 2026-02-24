import { Request, Response, NextFunction } from "express";
import { analyticsService } from "./analytics.service";
import { errorResponse, paginatedResponse } from "../../common/utils/response.builder";
import { parsePagination } from "../../common/utils/pagination.util";

export class AnalyticsController {
  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, size, skip } = parsePagination(req.query as any);
      const { articles, total } = await analyticsService.getDashboard(
        req.user!.id,
        skip,
        size
      );
      return paginatedResponse(
        res,
        200,
        "Dashboard data retrieved successfully",
        articles,
        page,
        size,
        total
      );
    } catch (err: any) {
      if (err.status) return errorResponse(res, err.status, err.message);
      next(err);
    }
  }
}

export const analyticsController = new AnalyticsController();
