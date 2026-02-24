import { Request, Response, NextFunction } from "express";
import { articleService } from "./article.service";
import {
  successResponse,
  errorResponse,
  paginatedResponse,
} from "../../common/utils/response.builder";
import { parsePagination } from "../../common/utils/pagination.util";

export class ArticleController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const article = await articleService.create(req.body, req.user!.id);
      return successResponse(res, 201, "Article created successfully", article);
    } catch (err: any) {
      if (err.status) return errorResponse(res, err.status, err.message);
      next(err);
    }
  }

  async getMyArticles(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, size, skip } = parsePagination(req.query as any);
      const { articles, total } = await articleService.getMyArticles(
        req.user!.id,
        skip,
        size
      );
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

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const article = await articleService.update(
        req.params.id as string,
        req.body,
        req.user!.id
      );
      return successResponse(res, 200, "Article updated successfully", article);
    } catch (err: any) {
      if (err.status) return errorResponse(res, err.status, err.message);
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await articleService.delete(req.params.id as string, req.user!.id);
      return successResponse(res, 200, "Article deleted successfully");
    } catch (err: any) {
      if (err.status) return errorResponse(res, err.status, err.message);
      next(err);
    }
  }
}

export const articleController = new ArticleController();
