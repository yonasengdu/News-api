import { analyticsRepository } from "./analytics.repository";

export class AnalyticsService {
  async getDashboard(authorId: string, skip: number, take: number) {
    return analyticsRepository.getArticlesWithViews(authorId, skip, take);
  }
}

export const analyticsService = new AnalyticsService();
