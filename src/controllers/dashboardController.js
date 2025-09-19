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
        saldoDisponible: 0,
        transactions: [],
        months: ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
        monthlyExpenses: Array(12).fill(0),
        totals: { ingresos: 0, gastos: 0 }
      });
    }

    // Variables iniciales
    let transactions = [];
    let monthlyExpenses = Array(12).fill(0);
    let ingresos = 0;
    let gastos = 0;

    const months = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

    // Traer transacciones
    try {
      const [txs] = await db.query(
        "SELECT type, amount, MONTH(date) as month FROM transactions WHERE user_id = ?",
        [id]
      );
      transactions = txs;

      // Calcular ingresos, gastos y gastos mensuales
      transactions.forEach((t) => {
        const amt = Number(t.amount);
        if (t.type === "gasto") {
          gastos += amt;
          monthlyExpenses[t.month - 1] += amt;
        } else if (t.type === "ingreso") {
          ingresos += amt;
        }
      });
    } catch (e) {
      console.warn("⚠️ No se pudo traer transactions:", e.message);
    }

    // Calcular saldo disponible
    const budget = Number(rows[0].budget) || 0;
    const fixed_expenses = Number(rows[0].fixed_expenses) || 0;
    const saldoDisponible = budget + ingresos - (gastos + fixed_expenses);

    // Respuesta
    res.json({
      budget,
      fixed_expenses,
      saldoDisponible,
      transactions,
      months,
      monthlyExpenses,
      totals: { ingresos, gastos }
    });
  } catch (error) {
    console.error("❌ Error getDashboard:", error);
    res.status(500).json({
      message: "Error al obtener dashboard",
      error: error.message,
    });
  }
};
