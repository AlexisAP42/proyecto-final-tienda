// ==========================================
// VARIABLES GLOBALES Y ESTADO
// ==========================================
const API_URL = 'http://localhost:3000';
let token = localStorage.getItem('token') || null;
let usuarioRol = localStorage.getItem('rol') || null;
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// Elementos del DOM
const secciones = document.querySelectorAll('main section');
const btnCatalogo = document.getElementById('btn-catalogo');
const btnCarrito = document.getElementById('btn-carrito');
const btnMisPedidos = document.getElementById('btn-mis-pedidos');
const btnAdmin = document.getElementById('btn-admin');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const cartCount = document.getElementById('cart-count');

// ==========================================
// INICIALIZACIÓN Y NAVEGACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    cargarCategorias(); // Nueva función para llenar el select
    cargarProductos();
    actualizarCarritoUI();
});

function mostrarSeccion(id) {
    secciones.forEach(sec => sec.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

btnCatalogo.addEventListener('click', () => mostrarSeccion('catalog-section'));
btnCarrito.addEventListener('click', () => {
    mostrarSeccion('cart-section');
    renderizarCarrito();
});
btnLogin.addEventListener('click', () => mostrarSeccion('auth-section'));
btnLogout.addEventListener('click', cerrarSesion);

// ==========================================
// AUTENTICACIÓN (LOGIN Y REGISTRO)
// ==========================================
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const toggleRegister = document.getElementById('toggle-register');
const authTitle = document.getElementById('auth-title');

toggleRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.toggle('hidden');
    registerForm.classList.toggle('hidden');
    authTitle.textContent = loginForm.classList.contains('hidden') ? 'Registrarse' : 'Iniciar Sesión';
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('rol', data.usuario.rol);
            localStorage.setItem('nombre', data.usuario.nombre);
            token = data.token;
            usuarioRol = data.usuario.rol;

            alert('Bienvenido ' + data.usuario.nombre);
            verificarSesion();
            cargarProductos();
            mostrarSeccion('catalog-section');
        } else {
            alert(data.mensaje);
        }
    } catch (error) {
        console.error(error);
        alert('Error al conectar con el servidor');
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('reg-nombre').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/registro`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email, password })
        });
        const data = await res.json();

        if (res.ok) {
            alert('Registro exitoso. Ahora puedes iniciar sesión.');
            registerForm.reset();
            toggleRegister.click();
        } else {
            alert(data.mensaje);
        }
    } catch (error) {
        alert('Error al conectar con el servidor');
    }
});

function verificarSesion() {
    if (token && usuarioRol) {
        btnLogin.classList.add('hidden');
        btnLogout.classList.remove('hidden');
        if (usuarioRol === 'admin') {
            btnAdmin.classList.remove('hidden');
            btnMisPedidos.classList.add('hidden');
        } else {
            btnMisPedidos.classList.remove('hidden');
            btnAdmin.classList.add('hidden');
        }
    } else {
        btnLogin.classList.remove('hidden');
        btnLogout.classList.add('hidden');
        btnAdmin.classList.add('hidden');
        btnMisPedidos.classList.add('hidden');
        mostrarSeccion('catalog-section');
    }
}

function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('nombre');
    token = null;
    usuarioRol = null;
    verificarSesion();
    cargarProductos();
}

// ==========================================
// CATÁLOGO DE PRODUCTOS Y CATEGORÍAS
// ==========================================
const productList = document.getElementById('product-list');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');

// Nueva función para llenar el select dinámicamente
async function cargarCategorias() {
    try {
        const res = await fetch(`${API_URL}/productos/categorias`);
        const categorias = await res.json();

        // Limpiamos el select y dejamos la opción por defecto
        categoryFilter.innerHTML = '<option value="">Todas las categorías</option>';

        // Agregamos cada categoría que venga de la base de datos
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar categorías', error);
    }
}

async function cargarProductos() {
    let url = `${API_URL}/productos`;
    const buscar = searchInput.value;
    const categoria = categoryFilter.value;

    const params = new URLSearchParams();
    if (buscar) params.append('buscar', buscar);
    if (categoria) params.append('categoria', categoria);

    if (params.toString()) url += `?${params.toString()}`;

    try {
        const res = await fetch(url);
        const productos = await res.json();
        renderizarProductos(productos);
    } catch (error) {
        console.error('Error al cargar productos', error);
    }
}

searchInput.addEventListener('input', cargarProductos);
categoryFilter.addEventListener('change', cargarProductos);

function renderizarProductos(productos) {
    productList.innerHTML = '';
    productos.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'producto-card';
        card.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}" style="cursor:pointer" onclick="verDetalle('${prod._id}', '${prod.nombre}', '${prod.descripcion}', ${prod.precio}, '${prod.categoria}', ${prod.stock}, '${prod.imagen}')">
            <div class="producto-info">
                <span class="categoria">${prod.categoria}</span>
                <h3>${prod.nombre}</h3>
                <p class="precio">$${prod.precio}</p>
                <p class="stock">Disponibles: ${prod.stock}</p>
                <button class="btn-agregar" onclick="agregarAlCarrito('${prod._id}', '${prod.nombre}', ${prod.precio}, ${prod.stock})" ${prod.stock === 0 ? 'disabled' : ''}>
                    ${prod.stock === 0 ? 'Agotado' : 'Agregar al Carrito'}
                </button>
            </div>
        `;
        productList.appendChild(card);
    });
}

function verDetalle(id, nombre, desc, precio, cat, stock, imagen) {
    const modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '0'; modal.style.left = '0'; modal.style.width = '100%'; modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0,0,0,0.7)'; modal.style.display = 'flex';
    modal.style.justifyContent = 'center'; modal.style.alignItems = 'center'; modal.style.zIndex = '1000';

    modal.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; max-width: 500px; width: 90%; position: relative;">
            <span style="position: absolute; top: 10px; right: 15px; cursor: pointer; font-size: 24px; font-weight: bold;" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <img src="${imagen}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 8px; margin-bottom: 15px;">
            <h2>${nombre}</h2>
            <p style="color: #7f8c8d; margin-bottom: 10px;">Categoría: ${cat}</p>
            <p style="margin-bottom: 15px;"><b>Descripción:</b> ${desc}</p>
            <p style="font-size: 1.5rem; color: #27ae60; font-weight: bold; margin-bottom: 10px;">$${precio}</p>
            <p style="margin-bottom: 15px;">Stock: ${stock} unidades</p>
            <button class="btn-primary" style="width: 100%;" onclick="agregarAlCarrito('${id}', '${nombre}', ${precio}, ${stock}); this.parentElement.parentElement.remove();">Agregar al Carrito</button>
        </div>
    `;
    document.body.appendChild(modal);
}

// ==========================================
// CARRITO DE COMPRAS (LocalStorage)
// ==========================================
function agregarAlCarrito(id, nombre, precio, stock) {
    const itemIndex = carrito.findIndex(item => item.producto === id);

    if (itemIndex > -1) {
        if (carrito[itemIndex].cantidad < stock) {
            carrito[itemIndex].cantidad++;
        } else {
            alert('No hay más stock disponible');
        }
    } else {
        carrito.push({ producto: id, nombre, precio, cantidad: 1, stock });
    }

    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarCarritoUI();
    alert('Producto agregado');
}

function actualizarCarritoUI() {
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    cartCount.textContent = totalItems;
}

function renderizarCarrito() {
    const cartItems = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');
    cartItems.innerHTML = '';
    let total = 0;

    if (carrito.length === 0) {
        cartItems.innerHTML = '<p>Tu carrito está vacío.</p>';
        cartTotalPrice.textContent = '0.00';
        return;
    }

    carrito.forEach((item, index) => {
        total += item.precio * item.cantidad;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div>
                <h4>${item.nombre}</h4>
                <p>$${item.precio} c/u</p>
            </div>
            <div>
                <input type="number" min="1" max="${item.stock}" value="${item.cantidad}" onchange="cambiarCantidad(${index}, this.value)">
                <button class="btn-remover" onclick="removerDelCarrito(${index})">X</button>
            </div>
        `;
        cartItems.appendChild(div);
    });

    cartTotalPrice.textContent = total.toFixed(2);
}

function cambiarCantidad(index, nuevaCantidad) {
    const qty = parseInt(nuevaCantidad);
    if (qty > 0 && qty <= carrito[index].stock) {
        carrito[index].cantidad = qty;
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderizarCarrito();
        actualizarCarritoUI();
    } else {
        alert('Cantidad no válida o excede el stock');
        renderizarCarrito();
    }
}

function removerDelCarrito(index) {
    carrito.splice(index, 1);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderizarCarrito();
    actualizarCarritoUI();
}

// ==========================================
// REALIZAR PEDIDO
// ==========================================
document.getElementById('btn-checkout').addEventListener('click', async () => {
    if (carrito.length === 0) return alert('El carrito está vacío');
    if (!token) return alert('Debes iniciar sesión para comprar');

    try {
        const res = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                items: carrito.map(i => ({ producto: i.producto, cantidad: i.cantidad }))
            })
        });

        const data = await res.json();

        if (res.ok) {
            alert('¡Pedido realizado con éxito!');
            carrito = [];
            localStorage.removeItem('carrito');
            actualizarCarritoUI();
            mostrarSeccion('catalog-section');
            cargarProductos();
        } else {
            alert(data.mensaje);
        }
    } catch (error) {
        alert('Error al procesar el pedido');
    }
});

// ==========================================
// MIS PEDIDOS (CLIENTE)
// ==========================================
btnMisPedidos.addEventListener('click', async () => {
    mostrarSeccion('orders-section');
    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = 'Cargando...';

    try {
        const res = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const pedidos = await res.json();

        ordersList.innerHTML = '';
        if (pedidos.length === 0) {
            ordersList.innerHTML = '<p>No tienes pedidos aún.</p>';
            return;
        }

        pedidos.forEach(p => {
            const productosTexto = p.items.map(i => `${i.cantidad}x ${i.nombre}`).join(', ');

            const div = document.createElement('div');
            div.className = 'cart-item';
            div.style.alignItems = 'flex-start';
            div.style.flexDirection = 'column';
            div.innerHTML = `
                <h4 style="margin-bottom: 5px;">Pedido del ${new Date(p.fecha).toLocaleDateString()}</h4>
                <p style="margin-bottom: 5px;"><b>Productos:</b> ${productosTexto}</p>
                <p>Total: $${p.total} | Estado: <b style="color: ${p.estado === 'pendiente' ? '#f39c12' : (p.estado === 'enviado' ? '#3498db' : '#27ae60')}">${p.estado}</b></p>
            `;
            ordersList.appendChild(div);
        });
    } catch (error) {
        ordersList.innerHTML = '<p>Error al cargar pedidos.</p>';
    }
});

// ==========================================
// PANEL DE ADMINISTRACIÓN
// ==========================================
btnAdmin.addEventListener('click', () => {
    mostrarSeccion('admin-section');
    cargarAdminProductos();
    cargarAdminPedidos();
});

const adminProductForm = document.getElementById('admin-product-form');
const adminProductList = document.getElementById('admin-product-list');
const adminOrdersList = document.getElementById('admin-orders-list');

async function cargarAdminProductos() {
    const res = await fetch(`${API_URL}/productos`);
    const productos = await res.json();

    adminProductList.innerHTML = `
        <table>
            <tr><th>Foto</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr>
            ${productos.map(p => `
                <tr>
                    <td><img src="${p.imagen}" alt="${p.nombre}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                    <td>${p.nombre}</td>
                    <td>$${p.precio}</td>
                    <td>${p.stock}</td>
                    <td>
                        <button class="btn-edit" onclick="prepararEdicion('${p._id}', '${p.nombre}', '${p.descripcion}', ${p.precio}, '${p.categoria}', ${p.stock}, '${p.imagen}')">Editar</button>
                        <button class="btn-delete" onclick="eliminarProductoAdmin('${p._id}')">Eliminar</button>
                    </td>
                </tr>
            `).join('')}
        </table>
    `;
}

adminProductForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('admin-prod-id').value;
    const producto = {
        nombre: document.getElementById('admin-prod-nombre').value,
        descripcion: document.getElementById('admin-prod-desc').value,
        precio: parseFloat(document.getElementById('admin-prod-precio').value),
        categoria: document.getElementById('admin-prod-categoria').value,
        stock: parseInt(document.getElementById('admin-prod-stock').value),
        imagen: document.getElementById('admin-prod-imagen').value
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`;

    try {
        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(producto)
        });

        if (res.ok) {
            alert('Producto guardado');
            adminProductForm.reset();
            document.getElementById('admin-prod-id').value = '';
            cargarAdminProductos();
            cargarProductos();
            cargarCategorias(); // Actualizar categorías por si se agregó una nueva
        } else {
            const data = await res.json();
            alert(data.mensaje);
        }
    } catch (error) {
        alert('Error al guardar');
    }
});

function prepararEdicion(id, nombre, desc, precio, cat, stock, imagen) {
    document.getElementById('admin-prod-id').value = id;
    document.getElementById('admin-prod-nombre').value = nombre;
    document.getElementById('admin-prod-desc').value = desc;
    document.getElementById('admin-prod-precio').value = precio;
    document.getElementById('admin-prod-categoria').value = cat;
    document.getElementById('admin-prod-stock').value = stock;
    document.getElementById('admin-prod-imagen').value = imagen;
    window.scrollTo(0, 0);
}

async function eliminarProductoAdmin(id) {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return;

    const res = await fetch(`${API_URL}/productos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
        alert('Producto eliminado');
        cargarAdminProductos();
        cargarProductos();
        cargarCategorias(); // Actualizar categorías por si se eliminó la última de su tipo
    } else {
        alert('Error al eliminar');
    }
}

// ==========================================
// GESTIÓN DE PEDIDOS (ADMIN)
// ==========================================
async function cargarAdminPedidos() {
    const res = await fetch(`${API_URL}/pedidos`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const pedidos = await res.json();

    adminOrdersList.innerHTML = `
        <table>
            <tr><th>Cliente</th><th>Productos</th><th>Total</th><th>Estado</th><th>Acciones</th></tr>
            ${pedidos.map(p => `
                <tr>
                    <td>${p.usuario.nombre}</td>
                    <td style="font-size: 0.9em;">${p.items.map(i => `${i.cantidad}x ${i.nombre}`).join('<br>')}</td>
                    <td>$${p.total}</td>
                    <td><b>${p.estado}</b></td>
                    <td>
                        <select onchange="cambiarEstadoPedido('${p._id}', this.value)">
                            <option value="pendiente" ${p.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                            <option value="enviado" ${p.estado === 'enviado' ? 'selected' : ''}>Enviado</option>
                            <option value="entregado" ${p.estado === 'entregado' ? 'selected' : ''}>Entregado</option>
                        </select>
                    </td>
                </tr>
            `).join('')}
        </table>
    `;
}

async function cambiarEstadoPedido(id, nuevoEstado) {
    const res = await fetch(`${API_URL}/pedidos/${id}/estado`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
    });

    if (res.ok) {
        alert('Estado actualizado');
    } else {
        alert('Error al actualizar estado');
    }
}