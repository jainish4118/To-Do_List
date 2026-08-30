import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/authRoutes.js";
import taskRoutes from "./src/routes/taskRoutes.js";
import analyticsRoutes from "./src/routes/analyticsRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) =>
  res.json({ success: true, message: "Todo API is running" })
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Todo Command Center API is running 🚀"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Todo API running on http://localhost:${PORT}`));
});
