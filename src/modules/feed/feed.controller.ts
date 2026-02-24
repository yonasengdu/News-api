import { Request, Response, NextFunction } from "express";
import { feedService } from "./feed.service";
import { readLogService } from "../readlog/readlog.service";
import {
  successResponse,
  errorResponse,
  paginatedResponse,
} from "../../common/utils/response.builder";
import { parsePagination } from "../../common/utils/pagination.util";

export class FeedController {
  async getPublicFeed(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, size, skip } = parsePagination(req.query as any);
      const { category, author, keyword } = req.query as Record<string, string>;

      const { articles, total } = await feedService.getPublicFeed({
        category,
        author,
        keyword,
        skip,
        take: size,
      });

      return paginatedResponse(
        res,
        200,
        "Articles retrieved successfully",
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

  async getArticleById(req: Request, res: Response, next: NextFunction) {
    try {
      const article = await feedService.getArticleById(req.params.id as string);
      if (!article) {
        return errorResponse(res, 404, "Article not found");
      }

      if (!(req as any).skipReadLog) {
        readLogService.trackRead(article.id, req.user?.id);
      }

      return successResponse(res, 200, "Article retrieved successfully", article);
    } catch (err: any) {
      if (err.status) return errorResponse(res, err.status, err.message);
      next(err);
    }
  }
}

export const feedController = new FeedController();
