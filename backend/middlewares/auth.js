const jwt = require('jsonwebtoken')

// Middleware para verificar que el usuario esté autenticado (tenga un token válido)
const verificarToken = (req, res, next) => {
    const encabezado = req.headers.authorization

    // Verificamos que el encabezado exista y empiece con 'Bearer '
    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Acceso denegado. Token no proporcionado o formato invalido.' })
    }

    // Extraemos solo el token
    const token = encabezado.split(' ')[1]

    try {
        // Verificamos que el token sea válido
        const datosDecodificados = jwt.verify(token, process.env.JWT_SECRET)
        req.usuario = datosDecodificados
        next() // Si es válido, continúa al controlador
    } catch (error) {
        return res.status(401).json({ mensaje: 'Token invalido o expirado' })
    }
}

// Middleware para verificar que el usuario sea administrador
const verificarAdmin = (req, res, next) => {
    // Asumimos que verificarToken ya se ejecutó y req.usuario tiene los datos
    if (req.usuario && req.usuario.rol === 'admin') {
        next() // Si es admin, continúa
    } else {
        return res.status(403).json({ mensaje: 'Acceso denegado. Se requieren permisos de administrador.' })
    }
}

module.exports = { verificarToken, verificarAdmin }