require("dotenv").config();

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");

const apiRoutes = require("./routes/apiRoutes");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();
const port = Number(process.env.PORT || 3000);

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : "*";

const dbConnect = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.log(`Data Base Error: ${error.message}`);
    process.exit(1);
  }
};

// Middleware
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));

// Routes
app.get("/", (req, res) => {
  res.send("API initialized");
});

app.use("/api", apiRoutes);

// Error handlers (must be last)
app.use(notFound);
app.use(errorHandler);

// Start server
async function start() {
  try {
    await dbConnect();

    const server = app.listen(port, () => {
      console.log(`Tawafeq API listening on port ${port}`);
    });

    for (const signal of ["SIGINT", "SIGTERM"]) {
      process.on(signal, async () => {
        server.close();
        await mongoose.disconnect();
        process.exit(0);
      });
    }
  } catch (error) {
    console.error("Failed to start Tawafeq API:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = app;
