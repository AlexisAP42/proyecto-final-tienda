const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

// Crear un pedido desde el carrito (Solo Cliente)
const crearPedido = async (req, res) => {
    try {
        const { items } = req.body
        const usuarioId = req.usuario.id

        // Validar que el carrito no venga vacío
        if (!items || items.length === 0) {
            return res.status(400).json({ mensaje: 'El carrito está vacío' })
        }

        let totalCalculado = 0
        const itemsParaGuardar = []

        // Primera pasada: Verificar stock y calcular el total real
        for (const item of items) {
            const productoDB = await Producto.findById(item.producto)

            if (!productoDB) {
                return res.status(404).json({ mensaje: `Producto no encontrado: ${item.producto}` })
            }

            // Verificar si hay stock suficiente
            if (productoDB.stock < item.cantidad) {
                return res.status(400).json({ mensaje: `Stock insuficiente para: ${productoDB.nombre}. Solo quedan ${productoDB.stock}.` })
            }

            // Sumar al total usando el precio de la base de datos, no el que envía el navegador
            totalCalculado += productoDB.precio * item.cantidad

            // Guardamos una copia de los datos del producto para el historial
            itemsParaGuardar.push({
                producto: productoDB._id,
                nombre: productoDB.nombre,
                precio: productoDB.precio,
                cantidad: item.cantidad
            })
        }

        // Segunda pasada: Descontar el stock de la base de datos
        for (const item of items) {
            const productoDB = await Producto.findById(item.producto)
            productoDB.stock -= item.cantidad
            await productoDB.save()
        }

        // Crear el pedido en la base de datos
        const nuevoPedido = await Pedido.create({
            usuario: usuarioId,
            items: itemsParaGuardar,
            total: totalCalculado
        })

        res.status(201).json({
            mensaje: 'Pedido creado exitosamente',
            pedido: nuevoPedido
        })

    } catch (error) {
        res.status(500).json({ mensaje: 'Error al crear el pedido', error: error.message })
    }
}

// Obtener los pedidos del usuario logueado (Solo Cliente)
const obtenerMisPedidos = async (req, res) => {
    try {
        const usuarioId = req.usuario.id
        const pedidos = await Pedido.find({ usuario: usuarioId }).sort({ fecha: -1 })
        res.json(pedidos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener tus pedidos', error: error.message })
    }
}

// Obtener todos los pedidos de la tienda (Solo Admin)
const obtenerTodosPedidos = async (req, res) => {
    try {
        // Usamos populate para traer los datos del usuario asociado
        const pedidos = await Pedido.find().populate('usuario', 'nombre email').sort({ fecha: -1 })
        res.json(pedidos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los pedidos', error: error.message })
    }
}

// Cambiar el estado de un pedido (Solo Admin)
const actualizarEstadoPedido = async (req, res) => {
    try {
        const { estado } = req.body

        // Validar que el estado sea uno de los permitidos
        if (!['pendiente', 'enviado', 'entregado'].includes(estado)) {
            return res.status(400).json({ mensaje: 'Estado no válido' })
        }

        const pedidoActualizado = await Pedido.findByIdAndUpdate(
            req.params.id,
            { estado },
            { new: true, runValidators: true }
        )

        if (!pedidoActualizado) {
            return res.status(404).json({ mensaje: 'Pedido no encontrado' })
        }

        res.status(200).json({
            mensaje: 'Estado del pedido actualizado',
            pedido: pedidoActualizado
        })
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al actualizar el pedido', error: error.message })
    }
}

module.exports = {
    crearPedido,
    obtenerMisPedidos,
    obtenerTodosPedidos,
    actualizarEstadoPedido
}