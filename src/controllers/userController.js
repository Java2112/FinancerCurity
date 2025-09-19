const db = require("../config/db");

// 🔹 Obtener usuario por ID
const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const [results] = await db.query(
      "SELECT id, name, email, company, position FROM users WHERE id = ?",
      [id]
    );

    if (results.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json(results[0]);
  } catch (error) {
    console.error("❌ Error getUser:", error.message);
    res.status(500).json({ message: "Error en la BD", error: error.message });
  }
};

// 🔹 Actualizar solo empresa y cargo
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { company, position } = req.body;

    await db.query(
      "UPDATE users SET company = ?, position = ? WHERE id = ?",
      [company, position, id]
    );

    res.json({ message: "Datos actualizados correctamente" });
  } catch (error) {
    console.error("❌ Error updateUser:", error.message);
    res.status(500).json({ message: "Error en el servidor", error: error.message });
  }
};

module.exports = { getUser, updateUser };
