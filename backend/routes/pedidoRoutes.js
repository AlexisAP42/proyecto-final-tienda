const express = require('express')
const router = express.Router()
const {
    crearPedido,
    obtenerMisPedidos,
    obtenerTodosPedidos,
    actualizarEstadoPedido
} = require('../controllers/pedidoController')
const { verificarToken, verificarAdmin } = require('../middlewares/auth')

// Rutas de cliente (solo necesitan estar logueados)
router.post('/', verificarToken, crearPedido)
router.get('/mis-pedidos', verificarToken, obtenerMisPedidos)

// Rutas de administrador
router.get('/', verificarToken, verificarAdmin, obtenerTodosPedidos)
router.put('/:id/estado', verificarToken, verificarAdmin, actualizarEstadoPedido)

module.exports = router