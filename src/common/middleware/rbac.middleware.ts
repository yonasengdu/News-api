import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { errorResponse } from "../utils/response.builder";

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return errorResponse(res, 401, "Authentication required");
    }
    if (!roles.includes(req.user.role)) {
      return errorResponse(res, 403, "Insufficient permissions");
    }
    next();
  };
}
