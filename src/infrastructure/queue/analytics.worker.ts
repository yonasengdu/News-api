import { Worker, Job } from "bullmq";
import redis from "../redis";
import prisma from "../database";

async function processAnalyticsAggregation(_job: Job) {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  yesterday.setUTCHours(0, 0, 0, 0);

  const endOfYesterday = new Date(yesterday);
  endOfYesterday.setUTCDate(endOfYesterday.getUTCDate() + 1);

  console.log(
    `Aggregating reads from ${yesterday.toISOString()} to ${endOfYesterday.toISOString()}`
  );

  const readCounts = await prisma.readLog.groupBy({
    by: ["articleId"],
    where: {
      readAt: { gte: yesterday, lt: endOfYesterday },
    },
    _count: { id: true },
  });

  for (const entry of readCounts) {
    await prisma.dailyAnalytics.upsert({
      where: {
        articleId_date: {
          articleId: entry.articleId,
          date: yesterday,
        },
      },
      update: {
        viewCount: entry._count.id,
      },
      create: {
        articleId: entry.articleId,
        viewCount: entry._count.id,
        date: yesterday,
      },
    });
  }

  console.log(`Aggregated ${readCounts.length} articles' read counts`);
}

export function createAnalyticsWorker() {
  const worker = new Worker("analytics-aggregation", processAnalyticsAggregation, {
    connection: redis,
  });

  worker.on("completed", (job) => {
    console.log(`Analytics job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`Analytics job ${job?.id} failed:`, err.message);
  });

  return worker;
}
