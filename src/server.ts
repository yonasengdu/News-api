import app from "./app";
import { scheduleAnalyticsJob } from "./infrastructure/queue/analytics.queue";
import { createAnalyticsWorker } from "./infrastructure/queue/analytics.worker";

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    await scheduleAnalyticsJob();
    createAnalyticsWorker();
    console.log("Analytics worker started");
  } catch (err) {
    console.warn("Redis/BullMQ unavailable — analytics worker not started:", (err as Error).message);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

bootstrap();
