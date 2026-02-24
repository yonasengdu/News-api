import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import { successResponse, errorResponse } from "../../common/utils/response.builder";

export class AuthController {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.signup(req.body);
      return successResponse(res, 201, "User registered successfully", result);
    } catch (err: any) {
      if (err.status) {
        return errorResponse(res, err.status, err.message);
      }
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      return successResponse(res, 200, "Login successful", result);
    } catch (err: any) {
      if (err.status) {
        return errorResponse(res, err.status, err.message);
      }
      next(err);
    }
  }
}

export const authController = new AuthController();
