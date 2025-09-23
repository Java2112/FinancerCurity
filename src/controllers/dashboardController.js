const db = require("../config/db");

const MONTHS = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

/**
 * Helper: construye el payload del dashboard para un userId
 */
async function buildDashboardPayload(userId) {
  const [dashRows] = await db.query(
    "SELECT budget, fixed_expenses FROM dashboard WHERE user_id = ?",
    [userId]
  );

  const budget = dashRows.length ? Number(dashRows[0].budget) || 0 : 0;
  const fixed_expenses = dashRows.length ? Number(dashRows[0].fixed_expenses) || 0 : 0;

  let transactions = [];
  try {
    const [txs] = await db.query(
      `SELECT id, type, amount, description, DATE_FORMAT(date, '%Y-%m-%d') AS date, MONTH(date) AS month
       FROM transactions
       WHERE user_id = ?
       ORDER BY date DESC`,
      [userId]
    );
    transactions = txs || [];
  } catch (e) {
    console.warn("⚠️ No se pudo traer transactions:", e.message);
    transactions = [];
  }

  const monthlyExpenses = Array(12).fill(0);
  let ingresos = 0;
  let gastos = 0;

  transactions.forEach((t) => {
    const amt = Number(t.amount) || 0;
    if (t.type === "gasto") {
      gastos += amt;
      if (t.month >= 1 && t.month <= 12) monthlyExpenses[t.month - 1] += amt;
    } else if (t.type === "ingreso") {
      ingresos += amt;
    }
  });

  const saldoDisponible = budget + ingresos - (gastos + fixed_expenses);

  return {
    budget,
    fixed_expenses,
    saldoDisponible,
    transactions,
    months: MONTHS,
    monthlyExpenses,
    totals: { ingresos, gastos }
  };
}

// --- Obtener dashboard ---
const getDashboard = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = await buildDashboardPayload(id);
    res.json(payload);
  } catch (error) {
    console.error("❌ Error getDashboard:", error);
    res.status(500).json({
      message: "Error al obtener dashboard",
      error: error.message,
    });
  }
};

// --- Actualizar dashboard ---
const updateDashboard = async (req, res) => {
  try {
    const { id } = req.params;
    const budget = req.body.budget !== undefined ? Number(req.body.budget) || 0 : 0;
    const fixed_expenses = req.body.fixed_expenses !== undefined ? Number(req.body.fixed_expenses) || 0 : 0;

    const [updateResult] = await db.query(
      "UPDATE dashboard SET budget = ?, fixed_expenses = ? WHERE user_id = ?",
      [budget, fixed_expenses, id]
    );

    if (updateResult.affectedRows === 0) {
      await db.query(
        "INSERT INTO dashboard (user_id, budget, fixed_expenses) VALUES (?, ?, ?)",
        [id, budget, fixed_expenses]
      );
    }

    const payload = await buildDashboardPayload(id);
    res.json({
      message: "Dashboard actualizado correctamente",
      dashboard: payload
    });
  } catch (error) {
    console.error("❌ Error updateDashboard:", error);
    res.status(500).json({
      message: "Error al actualizar dashboard",
      error: error.message,
    });
  }
};

// --- Obtener transacciones ---
const getTransactions = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      "SELECT id, type, amount, description, DATE_FORMAT(date, '%Y-%m-%d') AS date FROM transactions WHERE user_id = ? ORDER BY date DESC",
      [id]
    );
    res.json(rows);
  } catch (error) {
    console.error("❌ Error getTransactions:", error);
    res.status(500).json({ message: "Error al obtener transacciones", error: error.message });
  }
};

// --- Agregar transacción ---
const addTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, amount, description, date } = req.body;
    await db.query(
      "INSERT INTO transactions (user_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?)",
      [id, type, amount, description, date]
    );
    res.json({ message: "Transacción agregada correctamente" });
  } catch (error) {
    console.error("❌ Error addTransaction:", error);
    res.status(500).json({ message: "Error al agregar transacción", error: error.message });
  }
};

// --- Eliminar transacción ---
const deleteTransaction = async (req, res) => {
  try {
    const { id, txId } = req.params;
    await db.query("DELETE FROM transactions WHERE user_id = ? AND id = ?", [id, txId]);
    res.json({ message: "Transacción eliminada correctamente" });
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
  deleteTransaction,
};
