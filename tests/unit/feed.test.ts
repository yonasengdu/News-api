import request from "supertest";
import prismaMock from "../helpers/prisma.mock";
import app from "../../src/app";
import { signToken } from "../../src/common/utils/jwt.util";

jest.mock("../../src/infrastructure/redis", () => ({
  __esModule: true,
  default: { incr: jest.fn().mockResolvedValue(1), expire: jest.fn().mockResolvedValue(1) },
}));

const publishedArticle = {
  id: "article-1",
  title: "Published Article",
  content: "Full content here",
  category: "tech",
  status: "Published" as const,
  authorId: "author-1",
  createdAt: new Date(),
  deletedAt: null,
  author: { id: "author-1", name: "Author", email: "author@test.com" },
};

describe("Feed Module", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/articles (public feed)", () => {
    it("should return paginated published articles", async () => {
      prismaMock.article.findMany.mockResolvedValue([publishedArticle] as any);
      prismaMock.article.count.mockResolvedValue(1);

      const res = await request(app).get("/api/articles");

      expect(res.status).toBe(200);
      expect(res.body.Success).toBe(true);
      expect(res.body.PageNumber).toBe(1);
      expect(Array.isArray(res.body.Object)).toBe(true);
    });

    it("should filter by category", async () => {
      prismaMock.article.findMany.mockResolvedValue([publishedArticle] as any);
      prismaMock.article.count.mockResolvedValue(1);

      const res = await request(app).get("/api/articles?category=tech");

      expect(res.status).toBe(200);
      expect(prismaMock.article.findMany).toHaveBeenCalled();
    });

    it("should filter by keyword", async () => {
      prismaMock.article.findMany.mockResolvedValue([publishedArticle] as any);
      prismaMock.article.count.mockResolvedValue(1);

      const res = await request(app).get("/api/articles?keyword=Published");

      expect(res.status).toBe(200);
    });

    it("should support pagination params", async () => {
      prismaMock.article.findMany.mockResolvedValue([]);
      prismaMock.article.count.mockResolvedValue(0);

      const res = await request(app).get("/api/articles?page=2&size=5");

      expect(res.status).toBe(200);
      expect(res.body.PageNumber).toBe(2);
      expect(res.body.PageSize).toBe(5);
    });
  });

  describe("GET /api/articles/:id (single article)", () => {
    it("should return a published article and track the read", async () => {
      prismaMock.article.findFirst.mockResolvedValue(publishedArticle as any);
      prismaMock.readLog.create.mockResolvedValue({
        id: "log-1",
        articleId: "article-1",
        readerId: null,
        readAt: new Date(),
      });

      const res = await request(app).get("/api/articles/article-1");

      expect(res.status).toBe(200);
      expect(res.body.Object.title).toBe("Published Article");
    });

    it("should return 404 for non-existent article", async () => {
      prismaMock.article.findFirst.mockResolvedValue(null);

      const res = await request(app).get("/api/articles/non-existent");

      expect(res.status).toBe(404);
    });

    it("should track read with authenticated user ID", async () => {
      const readerToken = signToken({
        id: "reader-1",
        email: "reader@test.com",
        role: "reader",
      });
      prismaMock.article.findFirst.mockResolvedValue(publishedArticle as any);
      prismaMock.readLog.create.mockResolvedValue({
        id: "log-1",
        articleId: "article-1",
        readerId: "reader-1",
        readAt: new Date(),
      });

      const res = await request(app)
        .get("/api/articles/article-1")
        .set("Authorization", `Bearer ${readerToken}`);

      expect(res.status).toBe(200);
    });
  });
});
