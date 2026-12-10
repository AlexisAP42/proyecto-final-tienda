require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

const productos = [
    // Carnes y Aves
    { nombre: 'Libra de carne de res', descripcion: 'Carne de res fresca', precio: 250, categoria: 'Carnes y Aves', stock: 30, imagen: 'https://supercolonial.com/cdn/shop/files/Items_2f2051930000000_1024x1024.jpg?v=1771281626' },
    { nombre: 'Libra de carne de cerdo', descripcion: 'Carne de cerdo fresca', precio: 200, categoria: 'Carnes y Aves', stock: 25, imagen: 'https://img08.weeecdn.net/product/image/247/127/7C4A244E9F39AF0F.png!c768x0_q80.auto' },
    { nombre: 'Libra de carne de pollo', descripcion: 'Muslo de pollo fresco', precio: 150, categoria: 'Carnes y Aves', stock: 40, imagen: 'https://supercompra.signex.hn/wp-content/uploads/2020/06/muslo-de-pollo-con-pierna.jpg' },

    // Lácteos
    { nombre: 'Queso danés', descripcion: 'Queso danés de 1 libra', precio: 350, categoria: 'Lácteos', stock: 15, imagen: 'https://cdn.almacen.do/2020/12/Queso-DaneCC81s-MuCC88hlehnof_-1-lb-Front-600x600.jpg' },
    { nombre: 'Mantequilla', descripcion: 'Mantequilla Bonella', precio: 180, categoria: 'Lácteos', stock: 20, imagen: 'https://ecuafolk.us/cdn/shop/files/Bonella_Mantequilla.png?v=1744337119&width=600' },
    { nombre: 'Queso mozarella', descripcion: 'Queso mozarella para derretir', precio: 300, categoria: 'Lácteos', stock: 18, imagen: 'https://m.media-amazon.com/images/I/61x-hz-Qd+L._AC_SL1080_.jpg' },
    { nombre: 'Leche de vaca', descripcion: 'Leche entera de vaca', precio: 120, categoria: 'Lácteos', stock: 50, imagen: 'https://tiendas3b.com/wp-content/uploads/2025/05/12515-leche-entera-vaca-blanca-01.jpg' },
    { nombre: 'Yogurt', descripcion: 'Yogurt natural', precio: 90, categoria: 'Lácteos', stock: 35, imagen: 'https://images.cdn.shoprite.com/detail/00894700010137_1' },

    // Pescados
    { nombre: 'Libra de tilapia', descripcion: 'Filete de tilapia fresco', precio: 220, categoria: 'Pescados', stock: 20, imagen: 'https://bk.brooklynfare.com/cdn/shop/products/20889400000.jpg?v=1675820107' },
    { nombre: 'Libra de camarón', descripcion: 'Camarón grande', precio: 450, categoria: 'Pescados', stock: 10, imagen: 'https://tienda.omarsa.com.ec/images/thumbs/0000919_camaron-grande-1libra-economico_600.jpeg' },
    { nombre: 'Libra de bacalao', descripcion: 'Bacalao deshidratado', precio: 500, categoria: 'Pescados', stock: 12, imagen: 'https://img08.weeecdn.net/product/image/497/059/6BDAE4B963F73FAF.png!c768x0_q80.auto' },

    // Embutidos
    { nombre: 'Salami', descripcion: 'Salami de res y cerdo', precio: 160, categoria: 'Embutidos', stock: 22, imagen: 'https://m.media-amazon.com/images/W/BW_MEDIAX_AVIF_MEASUREMENT_1306696-T4/images/I/71SsQKoNTpL._SL1500_.jpg' },
    { nombre: 'Jamón', descripcion: 'Jamón ahumado', precio: 210, categoria: 'Embutidos', stock: 18, imagen: 'https://as2.ftcdn.net/v2/jpg/00/57/09/29/1000_F_57092969_3x9nAT6AFrVZF9jWHGog64zXdHOex9Tq.jpg' },
    { nombre: 'Bacon', descripcion: 'Tocino en tiras', precio: 240, categoria: 'Embutidos', stock: 14, imagen: 'https://www.kroger.com/product/images/xlarge/front/0004350005090' },

    // Bebidas
    { nombre: 'Agua', descripcion: 'Botella de agua purificada', precio: 25, categoria: 'Bebidas', stock: 100, imagen: 'https://m.media-amazon.com/images/I/41BLx6Ee8kL._SY300_SX300_QL70_FMwebp_AIweblab1392912,T1_.jpg' },
    { nombre: 'Jugo natural', descripcion: 'Jugo de frutas natural', precio: 110, categoria: 'Bebidas', stock: 30, imagen: 'https://jumbo.com.do/media/catalog/product/2/0/2017896-1.jpg' },
    { nombre: 'Soda', descripcion: 'Refresco de cola', precio: 60, categoria: 'Bebidas', stock: 60, imagen: 'https://gruporamos.vteximg.com.br/arquivos/ids/160447/1-und-7468973200293.jpg?v=639090408698400000' }
]

const sembrarDatos = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Conectado para sembrar datos...')

        // Borrar datos anteriores
        await Producto.deleteMany({})
        await Usuario.deleteMany({})
        await Pedido.deleteMany({})
        console.log('Datos anteriores eliminados.')

        // Insertar productos
        await Producto.insertMany(productos)
        console.log('Productos insertados exitosamente.')

        // Encriptar contraseñas
        const salt = await bcrypt.genSalt(10)
        const passwordEncriptada = await bcrypt.hash('123456', salt)

        // Crear Administrador
        await Usuario.create({
            nombre: 'Administrador',
            email: 'admin@tienda.com',
            password: passwordEncriptada,
            rol: 'admin'
        })

        // Crear Cliente
        await Usuario.create({
            nombre: 'Cliente Prueba',
            email: 'cliente@tienda.com',
            password: passwordEncriptada,
            rol: 'cliente'
        })

        console.log('Usuarios creados (admin@tienda.com / cliente@tienda.com | pass: 123456)')
        console.log('¡Base de datos sembrada con éxito!')

    } catch (error) {
        console.error('Error al sembrar los datos:', error)
    } finally {
        await mongoose.disconnect()
        console.log('Desconectado de MongoDB.')
    }
}

sembrarDatos()