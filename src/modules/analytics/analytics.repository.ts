import prisma from "../../infrastructure/database";

export class AnalyticsRepository {
  async getArticlesWithViews(authorId: string, skip: number, take: number) {
    const articles = await prisma.article.findMany({
      where: { authorId },
      skip,
      take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        createdAt: true,
        status: true,
        dailyAnalytics: {
          select: { viewCount: true },
        },
      },
    });

    const mapped = articles.map((article) => ({
      id: article.id,
      title: article.title,
      createdAt: article.createdAt,
      status: article.status,
      TotalViews: article.dailyAnalytics.reduce(
        (sum, da) => sum + da.viewCount,
        0
      ),
    }));

    const total = await prisma.article.count({ where: { authorId } });

    return { articles: mapped, total };
  }
}

export const analyticsRepository = new AnalyticsRepository();
