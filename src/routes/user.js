const express = require("express");
const router = express.Router();
const { getUser, updateUser } = require("../controllers/userController");

// Obtener usuario por ID
router.get("/:id", getUser);

// Actualizar solo empresa y cargo
router.put("/:id", updateUser);

module.exports = router;
