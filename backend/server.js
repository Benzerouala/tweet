import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import routes from "./src/routes/indexRoute.js";
import errorHandler from "./src/middlewares/errorHandler.js";
import connectDB from "./src/config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ============= MIDDLEWARES =============

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Configure helmet to allow cross-origin resource sharing for images and videos
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use("/uploads", express.static(path.join(__dirname, "src/uploads")));

// ============= ROUTES =============

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "✅ API Réseau Social - Bienvenue!",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      threads: "/api/threads",
    },
  });
});

app.use("/api", routes);

// ============= GESTION DES ERREURS =============

app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Route non trouvée",
    path: req.originalUrl,
  });
});

app.use(errorHandler);

// ============= CONNEXION DB & DÉMARRAGE =============

// Connexion à MongoDB
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("");
  console.log("=".repeat(50));
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`📝 Environnement: ${process.env.NODE_ENV || "development"}`);
  console.log("=".repeat(50));
  console.log("");
});

// Gestion arrêt gracieux
process.on("SIGINT", () => {
  console.log("\n⚠️ Arrêt du serveur...");
  process.exit(0);
});

process.on("unhandledRejection", (err) => {
  console.error("❌ Erreur non gérée:", err);
  process.exit(1);
});
