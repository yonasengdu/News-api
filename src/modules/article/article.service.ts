import { articleRepository } from "./article.repository";
import { CreateArticleInput, UpdateArticleInput } from "./article.schema";
import { ArticleStatus } from "@prisma/client";

export class ArticleService {
  async create(input: CreateArticleInput, authorId: string) {
    return articleRepository.create({
      ...input,
      status: (input.status as ArticleStatus) || "Draft",
      authorId,
    });
  }

  async getMyArticles(authorId: string, skip: number, take: number) {
    return articleRepository.findByAuthor(authorId, skip, take);
  }

  async update(id: string, input: UpdateArticleInput, authorId: string) {
    const article = await articleRepository.findById(id);
    if (!article) {
      throw { status: 404, message: "Article not found" };
    }
    if (article.authorId !== authorId) {
      throw { status: 403, message: "You can only update your own articles" };
    }
    return articleRepository.update(id, input as Partial<{
      title: string;
      content: string;
      category: string;
      status: ArticleStatus;
    }>);
  }

  async delete(id: string, authorId: string) {
    const article = await articleRepository.findById(id);
    if (!article) {
      throw { status: 404, message: "Article not found" };
    }
    if (article.authorId !== authorId) {
      throw { status: 403, message: "You can only delete your own articles" };
    }
    await articleRepository.delete(id);
  }
}

export const articleService = new ArticleService();
