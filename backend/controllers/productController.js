const Producto = require('../models/Producto')

// Obtener todos los productos (con búsqueda y filtro)
const obtenerProductos = async (req, res) => {
    try {
        const { buscar, categoria } = req.query
        let filtro = {}

        if (buscar) {
            filtro.nombre = { $regex: buscar, $options: 'i' }
        }

        if (categoria) {
            filtro.categoria = categoria
        }

        const productos = await Producto.find(filtro)
        res.json(productos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los productos', error: error.message })
    }
}

// Obtener la lista de categorías únicas para el filtro
const obtenerCategorias = async (req, res) => {
    try {
        // .distinct() busca todos los valores únicos de un campo en la colección
        const categorias = await Producto.distinct('categoria')
        res.json(categorias)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener las categorías', error: error.message })
    }
}

// Obtener el detalle de un solo producto
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }
        res.json(producto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Id no valido' })
    }
}

// Crear un nuevo producto (Solo Admin)
const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, stock, imagen } = req.body

        if (!nombre || !descripcion || precio === undefined || !categoria || stock === undefined || !imagen) {
            return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' })
        }

        if (precio <= 0) {
            return res.status(400).json({ mensaje: 'El precio debe ser mayor a 0' })
        }
        if (stock < 0) {
            return res.status(400).json({ mensaje: 'El stock no puede ser negativo' })
        }

        const nuevoProducto = await Producto.create({
            nombre, descripcion, precio, categoria, stock, imagen
        })

        res.status(201).json(nuevoProducto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al crear el producto', error: error.message })
    }
}

// Actualizar un producto (Solo Admin)
const actualizarProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, stock, imagen } = req.body

        if (!nombre || !descripcion || precio === undefined || !categoria || stock === undefined || !imagen) {
            return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' })
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio, categoria, stock, imagen },
            { new: true, runValidators: true }
        )

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(productoActualizado)
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al actualizar el producto', error: error.message })
    }
}

// Eliminar un producto (Solo Admin)
const eliminarProducto = async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json({
            mensaje: 'Producto eliminado correctamente',
            producto: productoEliminado
        })
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al eliminar el producto', error: error.message })
    }
}

module.exports = {
    obtenerProductos,
    obtenerCategorias,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}