import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

const app = express();
const allowedOrigins = new Set([
  "http://localhost:5173",
  ...(process.env.CLIENT_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
]);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      connectSrc: ["'self'", "https://*.razorpay.com"],
      fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
      formAction: ["'self'", "https://*.razorpay.com"],
      frameAncestors: ["'none'"],
      frameSrc: ["'self'", "https://*.razorpay.com"],
      imgSrc: ["'self'", "data:", "https:"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'", "https://checkout.razorpay.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      upgradeInsecureRequests: null
    }
  },
  crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }
}));

app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  }
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/api/health", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    message: databaseReady ? "FestFlow API is ready" : "Database is not ready"
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found" });
});

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDirectory = path.resolve(serverDirectory, "../client/dist");
if (existsSync(clientDirectory)) {
  app.use(express.static(clientDirectory));
  app.use((req, res, next) => {
    if (!["GET", "HEAD"].includes(req.method) || req.path.startsWith("/api")) {
      return next();
    }

    res.sendFile(path.join(clientDirectory, "index.html"), (error) => {
      if (error) next(error);
    });
  });
}

app.use((error, req, res, next) => {
  console.error("Request error:", error.message);
  if (res.headersSent) return next(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

const port = Number(process.env.PORT) || 5000;
let httpServer;

const shutdown = (signal) => {
  console.log(`${signal} received; shutting down`);
  const timeout = setTimeout(() => process.exit(1), 10000);
  timeout.unref();

  const disconnect = () => {
    mongoose.disconnect()
      .then(() => {
        clearTimeout(timeout);
        process.exit(0);
      })
      .catch((error) => {
        console.error("Database shutdown error:", error.message);
        process.exit(1);
      });
  };

  if (httpServer) {
    httpServer.close(disconnect);
  } else {
    disconnect();
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

const startServer = async () => {
  await connectDB();
  httpServer = app.listen(port, "0.0.0.0", () => {
    console.log(`FestFlow server running on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
