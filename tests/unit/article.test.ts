import request from "supertest";
import prismaMock from "../helpers/prisma.mock";
import app from "../../src/app";
import { signToken } from "../../src/common/utils/jwt.util";

jest.mock("../../src/infrastructure/redis", () => ({
  __esModule: true,
  default: { incr: jest.fn().mockResolvedValue(1), expire: jest.fn().mockResolvedValue(1) },
}));

const authorToken = signToken({ id: "author-1", email: "author@test.com", role: "author" });
const readerToken = signToken({ id: "reader-1", email: "reader@test.com", role: "reader" });

const mockArticle = {
  id: "article-1",
  title: "Test Article",
  content: "Test content",
  category: "tech",
  status: "Draft" as const,
  authorId: "author-1",
  createdAt: new Date(),
  deletedAt: null,
  author: { id: "author-1", name: "Author", email: "author@test.com" },
};

describe("Article Module", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/articles", () => {
    it("should create an article as an author", async () => {
      prismaMock.article.create.mockResolvedValue(mockArticle as any);

      const res = await request(app)
        .post("/api/articles")
        .set("Authorization", `Bearer ${authorToken}`)
        .send({
          title: "Test Article",
          content: "Test content",
          category: "tech",
        });

      expect(res.status).toBe(201);
      expect(res.body.Success).toBe(true);
      expect(res.body.Object.title).toBe("Test Article");
    });

    it("should reject article creation for readers", async () => {
      const res = await request(app)
        .post("/api/articles")
        .set("Authorization", `Bearer ${readerToken}`)
        .send({
          title: "Test Article",
          content: "Test content",
          category: "tech",
        });

      expect(res.status).toBe(403);
    });

    it("should reject without auth token", async () => {
      const res = await request(app)
        .post("/api/articles")
        .send({
          title: "Test Article",
          content: "Test content",
          category: "tech",
        });

      expect(res.status).toBe(401);
    });

    it("should reject with missing title", async () => {
      const res = await request(app)
        .post("/api/articles")
        .set("Authorization", `Bearer ${authorToken}`)
        .send({ content: "Test content", category: "tech" });

      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/articles/me", () => {
    it("should return paginated list of author articles", async () => {
      prismaMock.article.findMany.mockResolvedValue([mockArticle] as any);
      prismaMock.article.count.mockResolvedValue(1);

      const res = await request(app)
        .get("/api/articles/me")
        .set("Authorization", `Bearer ${authorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.Success).toBe(true);
      expect(res.body.PageNumber).toBe(1);
      expect(res.body.TotalSize).toBe(1);
    });
  });

  describe("PUT /api/articles/:id", () => {
    it("should update own article", async () => {
      prismaMock.article.findFirst.mockResolvedValue(mockArticle as any);
      prismaMock.article.update.mockResolvedValue({
        ...mockArticle,
        title: "Updated Title",
      } as any);

      const res = await request(app)
        .put("/api/articles/article-1")
        .set("Authorization", `Bearer ${authorToken}`)
        .send({ title: "Updated Title" });

      expect(res.status).toBe(200);
      expect(res.body.Object.title).toBe("Updated Title");
    });

    it("should reject updating another author's article", async () => {
      prismaMock.article.findFirst.mockResolvedValue({
        ...mockArticle,
        authorId: "other-author",
      } as any);

      const res = await request(app)
        .put("/api/articles/article-1")
        .set("Authorization", `Bearer ${authorToken}`)
        .send({ title: "Hacked Title" });

      expect(res.status).toBe(403);
    });
  });

  describe("DELETE /api/articles/:id", () => {
    it("should soft-delete own article", async () => {
      prismaMock.article.findFirst.mockResolvedValue(mockArticle as any);
      prismaMock.article.delete.mockResolvedValue(mockArticle as any);

      const res = await request(app)
        .delete("/api/articles/article-1")
        .set("Authorization", `Bearer ${authorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.Success).toBe(true);
    });

    it("should return 404 for non-existent article", async () => {
      prismaMock.article.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .delete("/api/articles/non-existent")
        .set("Authorization", `Bearer ${authorToken}`);

      expect(res.status).toBe(404);
    });
  });
});
