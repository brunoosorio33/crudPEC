
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./src/config/db.js";

import productRoutes from "./src/routes/productRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";

import {
  notFound,
  errorHandler,
} from "./src/middlewares/errorMiddleware.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Conexión a MongoDB antes de atender las peticiones
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Ruta principal
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API RESTful operativa y conectada a MongoDB Atlas",
    endpoints: {
      products: "/api/products",
      users: "/api/users",
      auth: {
        register: "/api/auth/register",
        login: "/api/auth/login",
      },
    },
  });
});

// Rutas
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);

// Middlewares de errores
app.use(notFound);
app.use(errorHandler);

// Arranque local
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
  });
}

export default app;
