import jwt, { SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";

export interface JwtPayload {
  id: string;
  email: string;
  role: Role;
}

const SECRET = process.env.JWT_SECRET || "fallback-secret";
const EXPIRATION = process.env.JWT_EXPIRATION || "24h";

export function signToken(payload: JwtPayload): string {
  const options: SignOptions = { expiresIn: EXPIRATION as any };
  return jwt.sign(payload as object, SECRET, options);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}
