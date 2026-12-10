const express = require('express')
const router = express.Router()
const { registro, login } = require('../controllers/authController')

// Rutas públicas para el registro y login
router.post('/registro', registro)
router.post('/login', login)

module.exports = router