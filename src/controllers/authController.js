const db = require("../config/db");
const bcrypt = require("bcrypt");

// Registro de usuario
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }

    // Verificar si el correo ya existe
    const checkQuery = "SELECT * FROM users WHERE email = ?";
    db.query(checkQuery, [email], async (err, results) => {
      if (err) {
        console.error("❌ Error al verificar usuario:", err);
        return res.status(500).json({ message: "Error en el servidor" });
      }

      if (results.length > 0) {
        return res.status(400).json({ message: "El correo ya está registrado" });
      }

      // Encriptar la contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      const insertQuery = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
      db.query(insertQuery, [name, email, hashedPassword], (err, result) => {
        if (err) {
          console.error("❌ Error al registrar usuario:", err);
          return res.status(500).json({ message: "Error al registrar usuario" });
        }

        return res.status(201).json({
          message: "✅ Usuario registrado correctamente",
          user: { id: result.insertId, name, email }
        });
      });
    });
  } catch (error) {
    console.error("❌ Error en registro:", error);
    res.status(500).json({ message: "Error en el registro" });
  }
};

// Login de usuario
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Correo y contraseña son obligatorios" });
  }

  const query = "SELECT * FROM users WHERE email = ?";
  db.query(query, [email], async (err, results) => {
    if (err) {
      console.error("❌ Error al buscar usuario:", err);
      return res.status(500).json({ message: "Error al iniciar sesión" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // ⚠️ Token simulado por ahora (luego implementamos JWT real)
    const fakeToken = "fake-jwt-token-" + Date.now();

    return res.json({
      message: `✅ Bienvenido ${user.name}`,
      user: { id: user.id, name: user.name, email: user.email },
      token: fakeToken
    });
  });
};

module.exports = { register, login };
