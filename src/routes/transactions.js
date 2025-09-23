const express = require("express");
const router = express.Router();
const {
  getTransactions,
  addTransaction,
  deleteTransaction
} = require("../controllers/transactionsController");

// ==============================
// 🔹 Rutas de Transacciones
// ==============================

// Obtener todas las transacciones de un usuario
router.get("/:userId", getTransactions);

// Crear nueva transacción
router.post("/:userId", addTransaction);

// Eliminar transacción por ID
router.delete("/:id", deleteTransaction);

module.exports = router;
