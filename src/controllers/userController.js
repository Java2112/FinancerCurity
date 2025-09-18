const db = require("../config/db"); // conexión con mysql normal

// 🔹 Obtener usuario por ID
const getUser = (req, res) => {
  const { id } = req.params;

  const query = "SELECT id, name, email, company, position FROM users WHERE id = ?";
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("❌ Error en query getUser:", err.sqlMessage); // 👈 log más claro
      return res.status(500).json({ message: "Error en la BD", error: err.sqlMessage });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json(results[0]);
  });
};


// 🔹 Actualizar solo empresa y cargo
const updateUser = (req, res) => {
  const { id } = req.params;
  const { company, position } = req.body;

  const query = "UPDATE users SET company = ?, position = ? WHERE id = ?";
  db.query(query, [company, position, id], (err, result) => {
    if (err) {
      console.error("❌ Error updateUser:", err);
      return res.status(500).json({ message: "Error en el servidor" });
    }

    res.json({ message: "Datos actualizados correctamente" });
  });
};

module.exports = { getUser, updateUser };
