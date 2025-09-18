const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

// Registro
router.post("/register", async (req, res) => {
  try {
    await register(req, res);
  } catch (error) {
    console.error("❌ Error en /register:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    await login(req, res);
  } catch (error) {
    console.error("❌ Error en /login:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

module.exports = router;
