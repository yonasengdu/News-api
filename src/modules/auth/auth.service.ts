import { authRepository } from "./auth.repository";
import { hashPassword, verifyPassword } from "../../common/utils/password.util";
import { signToken } from "../../common/utils/jwt.util";
import { SignupInput, LoginInput } from "./auth.schema";

export class AuthService {
  async signup(input: SignupInput) {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw { status: 409, message: "Email already exists" };
    }

    const hashedPassword = await hashPassword(input.password);
    const user = await authRepository.create({
      ...input,
      password: hashedPassword,
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    };
  }

  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(input.email);
    if (!user) {
      throw { status: 401, message: "Invalid email or password" };
    }

    const valid = await verifyPassword(user.password, input.password);
    if (!valid) {
      throw { status: 401, message: "Invalid email or password" };
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    };
  }
}

export const authService = new AuthService();
