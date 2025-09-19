const db = require("../config/db");
const util = require("util");

// Promisificar db.query para usar async/await
const query = util.promisify(db.query).bind(db);

// --- Obtener dashboard ---
const getDashboard = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar registro del dashboard
    const rows = await query(
      "SELECT budget, fixed_expenses FROM dashboard WHERE user_id = ?",
      [id]
    );

    // Si no existe, devolver vacíos
    if (rows.length === 0) {
      return res.json({
        budget: 0,
        fixed_expenses: 0,
        transactions: [],
        months: ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
        monthlyExpenses: Array(12).fill(0)
      });
    }

    // Variables iniciales
    let transactions = [];
    let monthlyExpenses = Array(12).fill(0);
    const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

    try {
      transactions = await query(
        "SELECT id, type, amount, description, DATE(date) as date, MONTH(date) as month FROM transactions WHERE user_id = ? ORDER BY date DESC",
        [id]
      );

      // Calcular gastos mensuales
      transactions.forEach(t => {
        if (t.type === "gasto") {
          monthlyExpenses[t.month - 1] += Number(t.amount);
        }
      });
    } catch (e) {
      console.warn("⚠️ No se pudo traer transactions:", e.message);
    }

    res.json({
      budget: Number(rows[0].budget) || 0,
      fixed_expenses: Number(rows[0].fixed_expenses) || 0,
      transactions,
      months,
      monthlyExpenses
    });

  } catch (error) {
    console.error("❌ Error getDashboard:", error);
    res.status(500).json({ message: "Error al obtener dashboard", error: error.message });
  }
};

// --- Actualizar dashboard ---
const updateDashboard = async (req, res) => {
  try {
    const { id } = req.params;
    let { budget = 0, fixed_expenses = 0 } = req.body;

    budget = Number(budget) || 0;
    fixed_expenses = Number(fixed_expenses) || 0;

    const result = await query(
      "UPDATE dashboard SET budget = ?, fixed_expenses = ? WHERE user_id = ?",
      [budget, fixed_expenses, id]
    );

    if (result.affectedRows === 0) {
      await query(
        "INSERT INTO dashboard (user_id, budget, fixed_expenses) VALUES (?, ?, ?)",
        [id, budget, fixed_expenses]
      );
    }

    res.json({ message: "✅ Datos del Dashboard actualizados correctamente" });
  } catch (error) {
    console.error("❌ Error updateDashboard:", error);
    res.status(500).json({ message: "Error al actualizar dashboard", error: error.message });
  }
};

// --- Obtener transacciones ---
const getTransactions = async (req, res) => {
  try {
    const { id } = req.params;

    const transactions = await query(
      "SELECT id, type, amount, description, DATE(date) as date FROM transactions WHERE user_id = ? ORDER BY date DESC",
      [id]
    );

    res.json(transactions);
  } catch (error) {
    console.error("❌ Error getTransactions:", error);
    res.status(500).json({ message: "Error al obtener transacciones", error: error.message });
  }
};

// --- Agregar transacción ---
const addTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    let { type, amount, description, date } = req.body;

    if (!["gasto", "ingreso"].includes(type)) {
      return res.status(400).json({ message: "Tipo inválido (debe ser 'gasto' o 'ingreso')" });
    }

    amount = Number(amount) || 0;
    if (!date) date = new Date();

    const result = await query(
      "INSERT INTO transactions (user_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?)",
      [id, type, amount, description || "", date]
    );

    res.json({ message: "✅ Transacción agregada correctamente", transactionId: result.insertId });
  } catch (error) {
    console.error("❌ Error addTransaction:", error);
    res.status(500).json({ message: "Error al agregar transacción", error: error.message });
  }
};

// --- Eliminar transacción ---
const deleteTransaction = async (req, res) => {
  try {
    const { transactionId } = req.params;

    const result = await query("DELETE FROM transactions WHERE id = ?", [transactionId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Transacción no encontrada" });
    }

    res.json({ message: "✅ Transacción eliminada correctamente" });
  } catch (error) {
    console.error("❌ Error deleteTransaction:", error);
    res.status(500).json({ message: "Error al eliminar transacción", error: error.message });
  }
};

module.exports = {
  getDashboard,
  updateDashboard,
  getTransactions,
  addTransaction,
  deleteTransaction
};
