import { readLogRepository } from "./readlog.repository";

export class ReadLogService {
  trackRead(articleId: string, readerId?: string) {
    readLogRepository.create(articleId, readerId).catch((err) => {
      console.error("Failed to track read:", err.message);
    });
  }
}

export const readLogService = new ReadLogService();
