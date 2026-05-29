require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const cluster = require("cluster");
const os = require("os");

const connectDB = require("./config/db");
const { initRedis } = require("./config/redis");
const { initBot } = require("./telegram/bot");
const errorHandler = require("./middleware/errorHandler");
const { apiLimiter } = require("./middleware/rateLimiter");

const authRoutes = require("./routes/auth");
const paymentRoutes = require("./routes/payment");
const downloadRoutes = require("./routes/download");
const adminRoutes = require("./routes/admin");
const couponRoutes = require("./routes/coupon");
const { initBackupCron } = require("./utils/backup");

const PORT = process.env.PORT || 5000;

if (cluster.isPrimary && process.env.NODE_ENV === "production") {
  const numCPUs = os.cpus().length;
  console.log(`[Cluster] Primary ${process.pid} is running. Setting up ${numCPUs} workers.`);

  // Only the primary node handles background tasks to avoid duplication
  connectDB().then(() => {
    initBot(true);
    initBackupCron();
  }).catch(err => {
    console.error("[Cluster] Primary node DB connection failed:", err);
  });

  // Fork workers for handling HTTP requests
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker, code, signal) => {
    console.log(`[Cluster] Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });

} else {
  // ── Worker Process (or Dev Mode) ──
  const app = express();
  app.set("trust proxy", 1);

  connectDB();
  initRedis();

  // If we are in dev mode, we need to initialize the bot and cron here 
  // since the primary block above is only for production.
  if (process.env.NODE_ENV !== "production") {
    initBot(true);
    initBackupCron();
  } else {
    // In production, workers just need the bot initialized for sending messages (no polling)
    initBot(false);
  }

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

  const allowedOrigins = [
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL, process.env.FRONTEND_URL.replace('https://', 'https://www.')] : []),
    "https://devopsinterview.online",
    "https://www.devopsinterview.online",
    "http://localhost:3000",
    "http://localhost:8080",
    "http://localhost:8081",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8081",
  ];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        console.warn(`[CORS] Blocked origin: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
  app.use(cookieParser());

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
  }

  app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString(), uptime: process.uptime() }));
  app.get("/ready",  (req, res) => res.json({ status: "ready" }));
  app.get("/live",   (req, res) => res.json({ status: "live" }));

  app.use("/api", apiLimiter);
  app.use("/api/auth",     authRoutes);
  app.use("/api/payment",  paymentRoutes);
  app.use("/api/download", downloadRoutes);
  app.use("/api/admin",    adminRoutes);
  app.use("/api/coupons",  couponRoutes);

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`[Server] Worker ${process.pid} running on port ${PORT}`);
  });

  module.exports = app;
}
