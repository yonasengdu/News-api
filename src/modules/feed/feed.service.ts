import prisma from "../../infrastructure/database";
import { Prisma } from "@prisma/client";

export class FeedService {
  async getPublicFeed(filters: {
    category?: string;
    author?: string;
    keyword?: string;
    skip: number;
    take: number;
  }) {
    const where: Prisma.ArticleWhereInput = {
      status: "Published",
      deletedAt: null,
    };

    if (filters.category) {
      where.category = { equals: filters.category, mode: "insensitive" };
    }

    if (filters.author) {
      where.author = {
        name: { contains: filters.author, mode: "insensitive" },
      };
    }

    if (filters.keyword) {
      where.OR = [
        { title: { contains: filters.keyword, mode: "insensitive" } },
        { content: { contains: filters.keyword, mode: "insensitive" } },
      ];
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip: filters.skip,
        take: filters.take,
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.article.count({ where }),
    ]);

    return { articles, total };
  }

  async getArticleById(id: string) {
    return prisma.article.findFirst({
      where: { id, status: "Published" },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });
  }
}

export const feedService = new FeedService();
