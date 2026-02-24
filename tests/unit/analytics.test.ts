import request from "supertest";
import prismaMock from "../helpers/prisma.mock";
import app from "../../src/app";
import { signToken } from "../../src/common/utils/jwt.util";

jest.mock("../../src/infrastructure/redis", () => ({
  __esModule: true,
  default: { incr: jest.fn().mockResolvedValue(1), expire: jest.fn().mockResolvedValue(1) },
}));

const authorToken = signToken({
  id: "author-1",
  email: "author@test.com",
  role: "author",
});

const readerToken = signToken({
  id: "reader-1",
  email: "reader@test.com",
  role: "reader",
});

describe("Analytics Module (Dashboard)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/author/dashboard", () => {
    it("should return dashboard data for an author", async () => {
      prismaMock.article.findMany.mockResolvedValue([
        {
          id: "article-1",
          title: "My Article",
          createdAt: new Date(),
          status: "Published",
          dailyAnalytics: [{ viewCount: 10 }, { viewCount: 5 }],
        },
      ] as any);
      prismaMock.article.count.mockResolvedValue(1);

      const res = await request(app)
        .get("/api/author/dashboard")
        .set("Authorization", `Bearer ${authorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.Success).toBe(true);
      expect(res.body.Object[0].TotalViews).toBe(15);
      expect(res.body.PageNumber).toBe(1);
    });

    it("should return empty dashboard for author with no articles", async () => {
      prismaMock.article.findMany.mockResolvedValue([]);
      prismaMock.article.count.mockResolvedValue(0);

      const res = await request(app)
        .get("/api/author/dashboard")
        .set("Authorization", `Bearer ${authorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.Object).toEqual([]);
      expect(res.body.TotalSize).toBe(0);
    });

    it("should reject dashboard access for readers", async () => {
      const res = await request(app)
        .get("/api/author/dashboard")
        .set("Authorization", `Bearer ${readerToken}`);

      expect(res.status).toBe(403);
    });

    it("should reject unauthenticated access", async () => {
      const res = await request(app).get("/api/author/dashboard");

      expect(res.status).toBe(401);
    });

    it("should support pagination", async () => {
      prismaMock.article.findMany.mockResolvedValue([]);
      prismaMock.article.count.mockResolvedValue(0);

      const res = await request(app)
        .get("/api/author/dashboard?page=2&size=5")
        .set("Authorization", `Bearer ${authorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.PageNumber).toBe(2);
      expect(res.body.PageSize).toBe(5);
    });
  });
});
