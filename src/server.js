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

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));
app.use("/api", apiRoutes);
app.use(notFound);
app.use(errorHandler);
app.get("/", (req, res) => {
  res.send("API intialized");
});
async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be set");
  }

  await mongoose.connect(process.env.MONGODB_URI);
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
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Failed to start Tawafeq API:", error);
    process.exitCode = 1;
  });
}

module.exports = app;
