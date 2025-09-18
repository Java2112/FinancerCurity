const express = require("express");
const router = express.Router();
const { getDashboard, updateDashboard } = require("../controllers/dashboardController");

// Obtener dashboard por usuario
router.get("/:id", getDashboard);

// Actualizar dashboard
router.put("/:id", updateDashboard);

module.exports = router;
