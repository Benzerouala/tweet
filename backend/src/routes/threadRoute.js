import express from "express";
import threadController from "../controllers/threadController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import optionalAuthMiddleware from "../middlewares/optionalAuthMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.get("/", optionalAuthMiddleware, threadController.getAllThreads);
router.get("/:id", optionalAuthMiddleware, threadController.getThreadById);
router.get(
  "/user/:userId",
  optionalAuthMiddleware,
  threadController.getUserThreads
);

// Routes protégées
router.post(
  "/",
  authMiddleware,
  upload.single("media"),
  threadController.createThread
);
router.put(
  "/:id",
  authMiddleware,
  upload.single("media"),
  threadController.updateThread
);
router.delete("/:id", authMiddleware, threadController.deleteThread);
router.post("/:id/like", authMiddleware, threadController.likeThread);
router.delete("/:id/unlike", authMiddleware, threadController.unlikeThread);

export default router;
