import express from "express";
import userController from "../controllers/userController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// Routes publiques
router.get("/search", userController.searchUsers);
router.get("/:id", userController.getUserProfile);
router.get("/:id/stats", userController.getUserStats);
router.get("/username/:username", userController.getUserByUsername);

// Routes protégées
router.put("/me", authMiddleware, userController.updateProfile);
router.put(
  "/me/profile-picture",
  authMiddleware,
  userController.updateProfilePicture
);
router.put("/me/cover-image", authMiddleware, userController.updateCoverImage);
router.put("/me/password", authMiddleware, userController.changePassword);
router.get(
  "/suggestions/users",
  authMiddleware,
  userController.getSuggestedUsers
);
router.delete("/me", authMiddleware, userController.deleteAccount);

export default router;
