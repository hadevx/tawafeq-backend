require("dotenv").config();

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");

const apiRoutes = require("./routes/apiRoutes");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();
const port = Number(process.env.PORT || 3000);

// CORS configuration
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : "*";

// MongoDB connection cache
let connectionPromise = null;

const dbConnect = async () => {
  // Reuse an existing connection
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Check environment variable
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from environment variables");
  }

  // Reuse an ongoing connection attempt
  if (!connectionPromise) {
    console.log("⏳ Connecting to MongoDB...");

    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 15000,
        maxPoolSize: 10,
        bufferCommands: false,
      })
      .then(() => {
        console.log("================================");
        console.log("✅ Connected to MongoDB Successfully!");
        console.log(`📦 Database: ${mongoose.connection.name}`);
        console.log(`🌐 Host: ${mongoose.connection.host}`);
        console.log("================================");

        return mongoose.connection;
      })
      .catch((error) => {
        connectionPromise = null;

        console.error("❌ MongoDB Connection Failed!");
        console.error(error.message);

        throw error;
      });
  }

  return connectionPromise;
};

// Middleware
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));

// Database middleware
// Always connect before executing API queries
app.use(async (req, res, next) => {
  try {
    await dbConnect();
    next();
  } catch (error) {
    console.error("Database middleware error:", error.message);
    next(error);
  }
});

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Tawafeq API initialized",
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
  });
});

// API routes
app.use("/api", apiRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server (Local development only)
async function start() {
  try {
    await dbConnect();

    const server = app.listen(port, () => {
      console.log(`🚀 Tawafeq API listening on port ${port}`);
    });

    // Graceful shutdown
    for (const signal of ["SIGINT", "SIGTERM"]) {
      process.on(signal, async () => {
        console.log(`Received ${signal}. Closing server...`);

        server.close(async () => {
          await mongoose.disconnect();
          console.log("MongoDB disconnected");
          process.exit(0);
        });
      });
    }
  } catch (error) {
    console.error("❌ Failed to start Tawafeq API:", error.message);
    process.exit(1);
  }
}

// Run locally only.
// Vercel imports and handles the Express app directly.
if (require.main === module) {
  start();
}

module.exports = app;
