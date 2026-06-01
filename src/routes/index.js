import express from "express";
import authRoutes from "./auth.routes.js";
import taskRoutes from "./task.routes.js";
import { userRouter, projectRouter } from "./user.routes.js";

const router = express.Router();
router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);
router.use("/users", userRouter);
router.use("/projects", projectRouter);

// Health check
router.get("/health", (req, res) => {
  res.json({ status: 200, message: "OK", timestamp: new Date().toISOString() });
});

export default router;
