import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { errorResponse } from "../utils/response.builder";

type ValidationTarget = "body" | "query" | "params";

export function validate(schema: ZodSchema, target: ValidationTarget = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req[target]);
      req[target] = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const messages = err.issues.map(
          (e) => `${(e.path as (string | number)[]).join(".")}: ${e.message}`
        );
        return errorResponse(res, 400, "Validation failed", messages);
      }
      next(err);
    }
  };
}
