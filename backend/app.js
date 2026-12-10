require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const path = require('path')

const app = express()

// Middlewares base
app.use(cors()) // Permite peticiones desde el frontend
app.use(express.json()) // Permite recibir datos en formato JSON

// Servir los archivos estáticos del frontend (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'frontend')))

// Conexión a la base de datos
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(error => console.error('Error al conectar a MongoDB:', error))

// Montar las rutas de la API
app.use('/auth', require('./routes/authRoutes'))
app.use('/productos', require('./routes/productRoutes'))
app.use('/pedidos', require('./routes/pedidoRoutes'))

// Iniciar el servidor
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})