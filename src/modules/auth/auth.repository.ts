import prisma from "../../infrastructure/database";
import { Role } from "@prisma/client";

export class AuthRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
    role: Role;
  }) {
    return prisma.user.create({ data });
  }
}

export const authRepository = new AuthRepository();
