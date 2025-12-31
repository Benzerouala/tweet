import express from "express";
import authRoutes from "./authRoute.js";
import userRoutes from "./userRoute.js";
import threadRoutes from "./threadRoute.js";

const router = express.Router();

// Monter les routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/threads", threadRoutes);

// Route de santé (health check)
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  });
});

export default router;
