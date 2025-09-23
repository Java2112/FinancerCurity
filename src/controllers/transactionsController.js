const db = require("../config/db");

// --- Obtener dashboard ---
const getDashboard = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar registro del dashboard
    const [rows] = await db.query(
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

    let transactions = [];
    let monthlyExpenses = Array(12).fill(0);
    const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

    try {
      const [tx] = await db.query(
        "SELECT id, type, amount, description, DATE_FORMAT(date, '%Y-%m-%d') as date, MONTH(date) as month FROM transactions WHERE user_id = ? ORDER BY date DESC",
        [id]
      );

      transactions = tx;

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

    const [result] = await db.query(
      "UPDATE dashboard SET budget = ?, fixed_expenses = ? WHERE user_id = ?",
      [budget, fixed_expenses, id]
    );

    if (result.affectedRows === 0) {
      await db.query(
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
    const { userId } = req.params;

    const [transactions] = await db.query(
      "SELECT id, type, amount, description, DATE_FORMAT(date, '%Y-%m-%d') as date FROM transactions WHERE user_id = ? ORDER BY date DESC",
      [userId]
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
    const { userId } = req.params;
    let { type, amount, description, date } = req.body;

    if (!["gasto", "ingreso"].includes(type)) {
      return res.status(400).json({ message: "Tipo inválido (debe ser 'gasto' o 'ingreso')" });
    }

    amount = Number(amount);
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: "Monto inválido" });
    }

    const d = date ? new Date(date) : new Date();
    if (isNaN(d.getTime())) {
      return res.status(400).json({ message: "Fecha inválida" });
    }
    const mysqlDate = d.toISOString().slice(0, 19).replace("T", " ");

    const [result] = await db.query(
      "INSERT INTO transactions (user_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?)",
      [userId, type, amount, description || "", mysqlDate]
    );

    res.json({
      message: "✅ Transacción agregada correctamente",
      transaction: {
        id: result.insertId,
        user_id: userId,
        type,
        amount,
        description: description || "",
        date: mysqlDate
      }
    });
  } catch (error) {
    console.error("❌ Error addTransaction:", error);
    res.status(500).json({ message: "Error al agregar transacción", error: error.message });
  }
};

// --- Eliminar transacción ---
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params; // 👈 aquí usamos "id", no transactionId

    const [rows] = await db.query("SELECT id FROM transactions WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Transacción no encontrada" });
    }

    await db.query("DELETE FROM transactions WHERE id = ?", [id]);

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
