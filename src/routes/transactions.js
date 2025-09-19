const express = require("express");
const router = express.Router();
const { getTransactions, addTransaction, updateTransaction, deleteTransaction } = require("../controllers/transactionsController");

// Obtener todas las transacciones de un usuario
router.get("/:userId", getTransactions);

// Crear nueva transacción
router.post("/:userId", addTransaction);

// Actualizar transacción
router.put("/:id", updateTransaction);

// Eliminar transacción
router.delete("/:id", deleteTransaction);

module.exports = router;
