const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");

dotenv.config();
const app = express();

// ==============================
// 🔹 Configuración de CORS
// ==============================
// (Live Server en VSCode corre en 127.0.0.1:5500)
app.use(cors({
  origin: "http://127.0.0.1:5500",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ==============================
// 🔹 Middlewares
// ==============================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==============================
// 🔹 Servir archivos estáticos (frontend)
// ==============================
app.use(express.static(path.join(__dirname, "../frontend")));

// Ruta raíz -> login
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Ruta al home (⚠️ la protección real debe hacerse en backend con JWT/sesiones)
app.get("/home", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/home.html"));
});

// ==============================
// 🔹 Rutas API
// ==============================
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const userRoutes = require("./routes/user");
app.use("/api/user", userRoutes);

const dashboardRoutes = require("./routes/dashboard");
app.use("/api/dashboard", dashboardRoutes);

const transactionsRoutes = require("./routes/transactions");
app.use("/api/transactions", transactionsRoutes);

// ==============================
// 🔹 Inicializar Servidor
// ==============================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
