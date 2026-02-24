import { Queue } from "bullmq";
import redis from "../redis";

export const analyticsQueue = new Queue("analytics-aggregation", {
  connection: redis,
});

export async function scheduleAnalyticsJob() {
  const existingJobs = await analyticsQueue.getRepeatableJobs();
  const alreadyScheduled = existingJobs.some(
    (j) => j.name === "daily-aggregation"
  );

  if (!alreadyScheduled) {
    await analyticsQueue.add(
      "daily-aggregation",
      {},
      {
        repeat: { pattern: "0 0 * * *" },
      }
    );
    console.log("Scheduled daily analytics aggregation job");
  }
}
