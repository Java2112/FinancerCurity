const db = require("../config/db"); // conexión MySQL

// Obtener dashboard por usuario
const getDashboard = async (req, res) => {
  try {
    const { id } = req.params;

    // 🔹 Busca datos en la tabla dashboard
    const [rows] = await db.query(
      "SELECT budget, fixed_expenses FROM dashboard WHERE user_id = ?",
      [id]
    );

    // Si no existe, crear un registro en blanco
    if (rows.length === 0) {
      await db.query(
        "INSERT INTO dashboard (user_id, budget, fixed_expenses) VALUES (?, 0, 0)",
        [id]
      );
      return res.json({ budget: 0, fixed_expenses: 0, transactions: [] });
    }

    res.json({
      budget: rows[0].budget,
      fixed_expenses: rows[0].fixed_expenses,
      transactions: [] // 🔹 más adelante puedes traer transacciones
    });
  } catch (error) {
    console.error("❌ Error getDashboard:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Actualizar dashboard
const updateDashboard = async (req, res) => {
  try {
    const { id } = req.params;
    const { budget, fixed_expenses } = req.body;

    await db.query(
      "UPDATE dashboard SET budget = ?, fixed_expenses = ? WHERE user_id = ?",
      [budget, fixed_expenses, id]
    );

    res.json({ message: "Datos del Dashboard actualizados correctamente" });
  } catch (error) {
    console.error("❌ Error updateDashboard:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

module.exports = { getDashboard, updateDashboard };
