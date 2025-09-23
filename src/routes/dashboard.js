const express = require("express");
const router = express.Router();
const {
  getDashboard,
  updateDashboard,
  getTransactions,
  addTransaction,
  deleteTransaction
} = require("../controllers/dashboardController");

// --- Dashboard ---
// Obtener dashboard por usuario
router.get("/:id", getDashboard);

// Actualizar dashboard (crear si no existe)
router.put("/:id", updateDashboard);

// --- Transacciones ---
// Obtener transacciones de un usuario
router.get("/:id/transactions", getTransactions);

// Agregar nueva transacción
router.post("/:id/transactions", addTransaction);

// Eliminar transacción
router.delete("/:id/transactions/:txId", deleteTransaction);

module.exports = router;
