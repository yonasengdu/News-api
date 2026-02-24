import request from "supertest";
import prismaMock from "../helpers/prisma.mock";
import app from "../../src/app";
import * as passwordUtil from "../../src/common/utils/password.util";

jest.mock("../../src/infrastructure/redis", () => ({
  __esModule: true,
  default: { incr: jest.fn().mockResolvedValue(1), expire: jest.fn().mockResolvedValue(1) },
}));

describe("Auth Module", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/auth/signup", () => {
    const validSignup = {
      name: "John Doe",
      email: "john@example.com",
      password: "Test@1234",
      role: "author",
    };

    it("should register a new user successfully", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({
        id: "uuid-1",
        name: "John Doe",
        email: "john@example.com",
        password: "hashed",
        role: "author",
      });

      const res = await request(app).post("/api/auth/signup").send(validSignup);

      expect(res.status).toBe(201);
      expect(res.body.Success).toBe(true);
      expect(res.body.Object.user.email).toBe("john@example.com");
      expect(res.body.Object.token).toBeDefined();
    });

    it("should return 409 for duplicate email", async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: "uuid-1",
        name: "John Doe",
        email: "john@example.com",
        password: "hashed",
        role: "author",
      });

      const res = await request(app).post("/api/auth/signup").send(validSignup);

      expect(res.status).toBe(409);
      expect(res.body.Success).toBe(false);
    });

    it("should return 400 for invalid password", async () => {
      const res = await request(app)
        .post("/api/auth/signup")
        .send({ ...validSignup, password: "weak" });

      expect(res.status).toBe(400);
      expect(res.body.Success).toBe(false);
    });

    it("should return 400 for invalid name with numbers", async () => {
      const res = await request(app)
        .post("/api/auth/signup")
        .send({ ...validSignup, name: "John123" });

      expect(res.status).toBe(400);
      expect(res.body.Success).toBe(false);
    });

    it("should return 400 for invalid role", async () => {
      const res = await request(app)
        .post("/api/auth/signup")
        .send({ ...validSignup, role: "admin" });

      expect(res.status).toBe(400);
      expect(res.body.Success).toBe(false);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login successfully with valid credentials", async () => {
      const hashedPassword = await passwordUtil.hashPassword("Test@1234");
      prismaMock.user.findUnique.mockResolvedValue({
        id: "uuid-1",
        name: "John Doe",
        email: "john@example.com",
        password: hashedPassword,
        role: "author",
      });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "john@example.com", password: "Test@1234" });

      expect(res.status).toBe(200);
      expect(res.body.Success).toBe(true);
      expect(res.body.Object.token).toBeDefined();
    });

    it("should return 401 for wrong password", async () => {
      const hashedPassword = await passwordUtil.hashPassword("Test@1234");
      prismaMock.user.findUnique.mockResolvedValue({
        id: "uuid-1",
        name: "John Doe",
        email: "john@example.com",
        password: hashedPassword,
        role: "author",
      });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "john@example.com", password: "Wrong@1234" });

      expect(res.status).toBe(401);
      expect(res.body.Success).toBe(false);
    });

    it("should return 401 for non-existent email", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "nonexistent@example.com", password: "Test@1234" });

      expect(res.status).toBe(401);
      expect(res.body.Success).toBe(false);
    });
  });
});
