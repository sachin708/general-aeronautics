import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";
import productRoutes from "./modules/products/product.routes.js";
import userRoutes from "./modules/users/user.routes.js";

const app = express();

// Behind a proxy (Render, Railway...) so rate limiting sees real client IPs.
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: env.clientUrl }));
app.use(express.json());
if (env.nodeEnv !== "test") app.use(morgan("dev"));

// Slow down password guessing on the login / register endpoints.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: { success: false, message: "Too many attempts, please try again later" },
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "General Aeronautics API is running" });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
