import prisma from "../../infrastructure/database";
import { ArticleStatus } from "@prisma/client";

export class ArticleRepository {
  async create(data: {
    title: string;
    content: string;
    category: string;
    status: ArticleStatus;
    authorId: string;
  }) {
    return prisma.article.create({
      data,
      include: { author: { select: { id: true, name: true, email: true } } },
    });
  }

  async findByAuthor(
    authorId: string,
    skip: number,
    take: number
  ) {
    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where: { authorId },
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, name: true, email: true } } },
      }),
      prisma.article.count({ where: { authorId } }),
    ]);
    return { articles, total };
  }

  async findById(id: string) {
    return prisma.article.findFirst({
      where: { id },
      include: { author: { select: { id: true, name: true, email: true } } },
    });
  }

  async update(
    id: string,
    data: Partial<{
      title: string;
      content: string;
      category: string;
      status: ArticleStatus;
    }>
  ) {
    return prisma.article.update({
      where: { id },
      data,
      include: { author: { select: { id: true, name: true, email: true } } },
    });
  }

  async delete(id: string) {
    return prisma.article.delete({ where: { id } });
  }
}

export const articleRepository = new ArticleRepository();
