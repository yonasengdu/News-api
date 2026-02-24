import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.util";
import { errorResponse } from "../utils/response.builder";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return errorResponse(res, 401, "Authentication required");
  }

  try {
    const token = header.split(" ")[1];
    req.user = verifyToken(token);
    next();
  } catch {
    return errorResponse(res, 401, "Invalid or expired token");
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    try {
      const token = header.split(" ")[1];
      req.user = verifyToken(token);
    } catch {
      // Token invalid — proceed as guest
    }
  }
  next();
}
