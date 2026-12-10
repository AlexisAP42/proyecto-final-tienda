const Usuario = require('../models/Usuario')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Lógica para registrar un nuevo usuario (cliente)
const registro = async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        // Validamos que vengan todos los campos
        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: 'Los campos nombre, email y password son obligatorios' })
        }

        // Verificamos si el correo ya está en uso
        const usuarioExistente = await Usuario.findOne({ email })
        if (usuarioExistente) {
            return res.status(409).json({ mensaje: 'El correo ya está registrado' })
        }

        // Encriptamos la contraseña antes de guardarla
        const salt = await bcrypt.genSalt(10)
        const passwordEncriptada = await bcrypt.hash(password, salt)

        // Creamos el usuario. Nota: por defecto el rol será 'cliente'
        const nuevoUsuario = await Usuario.create({
            nombre,
            email,
            password: passwordEncriptada
        })

        // Respondemos sin incluir la contraseña
        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            usuario: {
                _id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol
            }
        })

    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar el usuario', error: error.message })
    }
}

// Lógica para iniciar sesión y generar el token
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Los campos email y password son obligatorios' })
        }

        // Buscamos al usuario por su correo
        const usuario = await Usuario.findOne({ email })

        // Si no existe, lanzamos el mismo error que si la contraseña está mal (por seguridad)
        if (!usuario) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Comparamos la contraseña enviada con la encriptada en la base de datos
        const passwordCorrecta = await bcrypt.compare(password, usuario.password)
        if (!passwordCorrecta) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Generamos el token incluyendo el ID y el ROL del usuario
        const token = jwt.sign(
            { id: usuario._id, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        )

        // Respondemos con el token y los datos básicos
        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: {
                _id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        })

    } catch (error) {
        res.status(500).json({ mensaje: 'Error al iniciar sesión', error: error.message })
    }
}

module.exports = {
    registro,
    login
}