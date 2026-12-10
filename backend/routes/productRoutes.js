const express = require('express')
const router = express.Router()
const {
    obtenerProductos,
    obtenerCategorias,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productController')
const { verificarToken, verificarAdmin } = require('../middlewares/auth')

// Rutas públicas (cualquiera puede ver el catálogo)
router.get('/', obtenerProductos)
// OJO: /categorias debe ir antes que /:id
router.get('/categorias', obtenerCategorias)
router.get('/:id', obtenerProducto)

// Rutas protegidas (solo administradores pueden crear, editar o borrar)
router.post('/', verificarToken, verificarAdmin, crearProducto)
router.put('/:id', verificarToken, verificarAdmin, actualizarProducto)
router.delete('/:id', verificarToken, verificarAdmin, eliminarProducto)

module.exports = router