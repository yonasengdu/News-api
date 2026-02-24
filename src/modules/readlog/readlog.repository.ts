import prisma from "../../infrastructure/database";

export class ReadLogRepository {
  async create(articleId: string, readerId?: string) {
    return prisma.readLog.create({
      data: {
        articleId,
        readerId: readerId || null,
      },
    });
  }

  async getReadCountsByDate(startDate: Date, endDate: Date) {
    return prisma.readLog.groupBy({
      by: ["articleId"],
      where: {
        readAt: { gte: startDate, lt: endDate },
      },
      _count: { id: true },
    });
  }
}

export const readLogRepository = new ReadLogRepository();
