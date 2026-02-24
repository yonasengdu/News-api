import { Router } from "express";
import { authController } from "./auth.controller";
import { validate } from "../../common/middleware/validate.middleware";
import { signupSchema, loginSchema } from "./auth.schema";

const router = Router();

router.post("/signup", validate(signupSchema), (req, res, next) =>
  authController.signup(req, res, next)
);

router.post("/login", validate(loginSchema), (req, res, next) =>
  authController.login(req, res, next)
);

export default router;
