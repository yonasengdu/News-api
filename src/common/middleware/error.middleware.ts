import { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/response.builder";

export function globalErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("Unhandled error:", err.message);

  if (process.env.NODE_ENV === "development") {
    return errorResponse(res, 500, "Internal server error", [err.message]);
  }

  return errorResponse(res, 500, "Internal server error");
}
