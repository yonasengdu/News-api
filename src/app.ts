import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

import authRoutes from "./modules/auth/auth.routes";
import articleRoutes from "./modules/article/article.routes";
import feedRoutes from "./modules/feed/feed.routes";
import analyticsRoutes from "./modules/analytics/analytics.routes";
import { globalErrorHandler } from "./common/middleware/error.middleware";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/articles", feedRoutes);
app.use("/api/author", analyticsRoutes);

app.use(globalErrorHandler);

export default app;
