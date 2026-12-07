import express from "express";
import { router } from "./api/v1/routes/routes.js";
import errorHandler from "./api/v1/middleware/errorHandler.js";
import {
  accessLogger,
  consoleLogger,
  errorLogger,
} from "./api/v1/middleware/logger.js";

const app = express();

app.use(consoleLogger);
app.use(accessLogger);
app.use(errorLogger);
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({ 
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(), 
    version: "1.0.0"
  });
});

app.use("/api/v1", router);

app.use(errorHandler);

export default app;