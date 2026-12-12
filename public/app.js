/*ESTE ES EL JAVASCRIPT POR PARTE DEL CLIENTE
CONECTA LA PAGINA CON LA API. TODO EL FLUJO ES:
EL USUARIO HACE ALGO -> FETCH A LA API -> LA API
RESPONDE -> VOLVEMOS A DIBUJAR LA LISTA.*/

/*URL BASE DE LA API*/
const API_URL = '/api/lugares';

/*1. REFERENCIAS A ELEMENTOS DEL HTML*/
const formulario = document.getElementById('formulario-lugar');
const campoId = document.getElementById('lugar-id');
const tituloFormulario = document.getElementById('titulo-formulario');
const botonGuardar = document.getElementById('boton-guardar');
const botonCancelar = document.getElementById('boton-cancelar');
const listaLugares = document.getElementById('lista-lugares');
const cajaMensaje = document.getElementById('mensaje');

/*EN UN ARREGLO GUARDAMOS LOS LUGARES QUE LLEGARON POR LA
API, ASI AL PRESIONAR "EDITAR" NO TENEMOS QUE VOLVER A PEDIRLOS*/
let lugarActuales = [];

/*2. MENSAJES PARA EL USUARIO*/
let temporizadorMensaje;

function mostrarMensaje(texto, tipo = 'exito') {
    cajaMensaje.textContent = texto;
    cajaMensaje.className = tipo;
    cajaMensaje.hidden = false;

    //ocultamos despues de 3s
    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => {
        cajaMensaje.hidden = true;
    }, 3000);
}

// ---------- 3. Estrellas SVG ----------
// Una estrella dibujada con un "path" (una figura de puntos).
// Creamos 5 estrellas: las primeras "calificacion" van llenas y el resto vacías.
function crearEstrellas(calificacion) {
    const contenedor = document.createElement('div');
    contenedor.className = 'calificacion';
    contenedor.setAttribute('aria-label', `Calificación: ${calificacion} de 5`);

    for (let i = 1; i <= 5; i++) {
        // Los SVG necesitan createElementNS (namespace de SVG), no createElement
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', i <= calificacion ? 'estrella llena' : 'estrella vacia');

        const figura = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        figura.setAttribute('d', 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z');

        svg.appendChild(figura);
        contenedor.appendChild(svg);
    }

    return contenedor;
}

// ---------- 4. Dibujar una tarjeta ----------
// Usamos createElement + textContent en lugar de innerHTML.
// ¿Por qué? Si un usuario escribe <script> en su reseña, con innerHTML
// el navegador lo EJECUTARÍA (ataque XSS). textContent lo muestra como texto.
function crearTarjeta(lugar) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-lugar';

    const imagen = document.createElement('img');
    imagen.src = lugar.imagen;
    imagen.alt = `Foto de ${lugar.nombre}`;
    imagen.loading = 'lazy'; // la carga solo cuando está por aparecer en pantalla

    const contenido = document.createElement('div');
    contenido.className = 'tarjeta-contenido';

    const nombre = document.createElement('h3');
    nombre.textContent = lugar.nombre;

    const ubicacion = document.createElement('p');
    ubicacion.className = 'ubicacion';
    ubicacion.textContent = lugar.ubicacion;

    const descripcion = document.createElement('p');
    descripcion.className = 'descripcion';
    descripcion.textContent = lugar.descripcion;

    const autor = document.createElement('p');
    autor.className = 'autor';
    autor.textContent = `Compartido por ${lugar.autor}`;

    const acciones = document.createElement('div');
    acciones.className = 'tarjeta-acciones';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'boton-editar';
    botonEditar.textContent = 'Editar';
    botonEditar.dataset.id = lugar.id;   // crea el atributo data-id="..." en el HTML

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'boton-eliminar';
    botonEliminar.textContent = 'Eliminar';
    botonEliminar.dataset.id = lugar.id;

    acciones.append(botonEditar, botonEliminar);
    contenido.append(nombre, ubicacion, crearEstrellas(lugar.calificacion), descripcion, autor, acciones);
    tarjeta.append(imagen, contenido);

    return tarjeta;
}

// ---------- 5. GET: pedir y mostrar todos los lugares ----------
// async/await: fetch tarda (va al servidor y regresa), "await" espera la respuesta
// sin congelar la página.
async function cargarLugares() {
    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) throw new Error('No se pudieron cargar los lugares');

        lugaresActuales = await respuesta.json(); // convierte el JSON a arreglo
        listaLugares.innerHTML = '';              // borra lo anterior (aquí no hay datos del usuario, es seguro)

        if (lugaresActuales.length === 0) {
            listaLugares.innerHTML = '<p class="sin-lugares">Todavía no hay lugares. ¡Agrega el primero!</p>';
            return;
        }

        lugaresActuales.forEach(lugar => {
            listaLugares.appendChild(crearTarjeta(lugar));
        });
    } catch (error) {
        listaLugares.innerHTML = '<p class="sin-lugares">Error al conectar con el servidor.</p>';
        mostrarMensaje(error.message, 'error');
    }
}

// ---------- 6. POST o PUT: guardar el formulario ----------
formulario.addEventListener('submit', async (evento) => {
    // Por defecto, un formulario RECARGA la página al enviarse.
    // preventDefault lo evita para hacerlo nosotros con fetch.
    evento.preventDefault();

    // Armamos el objeto con los mismos nombres que espera la API
    const datos = {
        nombre: formulario.nombre.value.trim(),
        ubicacion: formulario.ubicacion.value.trim(),
        descripcion: formulario.descripcion.value.trim(),
        calificacion: Number(formulario.calificacion.value), // el select da texto, la API pide número
        imagen: formulario.imagen.value.trim(),
        autor: formulario.autor.value.trim()
    };

    // Si el campo oculto tiene un id, estamos EDITANDO (PUT); si no, CREANDO (POST)
    const id = campoId.value;
    const url = id ? `${API_URL}/${id}` : API_URL;
    const metodo = id ? 'PUT' : 'POST';

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' }, // le avisamos a Express que mandamos JSON
            body: JSON.stringify(datos)                      // el objeto se manda como texto JSON
        });

        const resultado = await respuesta.json();

        // Si la API respondió 400 o 404, mostramos el error que ella misma mandó
        if (!respuesta.ok) {
            mostrarMensaje(resultado.error, 'error');
            return;
        }

        mostrarMensaje(id ? 'Lugar actualizado' : 'Lugar agregado');
        salirModoEdicion();
        cargarLugares();
    } catch (error) {
        mostrarMensaje('Error al conectar con el servidor', 'error');
    }
});

// ---------- 7. Modo edición ----------
function entrarModoEdicion(lugar) {
    campoId.value = lugar.id;
    formulario.nombre.value = lugar.nombre;
    formulario.ubicacion.value = lugar.ubicacion;
    formulario.descripcion.value = lugar.descripcion;
    formulario.calificacion.value = lugar.calificacion;
    formulario.imagen.value = lugar.imagen;
    formulario.autor.value = lugar.autor;

    tituloFormulario.textContent = `Editando: ${lugar.nombre}`;
    botonGuardar.textContent = 'Guardar cambios';
    botonCancelar.hidden = false;

    // Sube suavemente hasta el formulario (útil en celular)
    formulario.scrollIntoView({ behavior: 'smooth' });
}

function salirModoEdicion() {
    formulario.reset();      // limpia todos los campos
    campoId.value = '';      // reset() no limpia los campos ocultos
    tituloFormulario.textContent = 'Agregar un lugar';
    botonGuardar.textContent = 'Guardar lugar';
    botonCancelar.hidden = true;
}

botonCancelar.addEventListener('click', salirModoEdicion);

// ---------- 8. DELETE: eliminar un lugar ----------
async function eliminarLugar(id) {
    const lugar = lugaresActuales.find(l => l.id === id);
    // confirm muestra una ventanita de Aceptar/Cancelar; regresa true o false
    if (!confirm(`¿Seguro que quieres eliminar "${lugar.nombre}"?`)) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.error, 'error');
            return;
        }

        // Si estábamos editando justo ese lugar, salimos del modo edición
        if (Number(campoId.value) === id) salirModoEdicion();

        mostrarMensaje('Lugar eliminado');
        cargarLugares();
    } catch (error) {
        mostrarMensaje('Error al conectar con el servidor', 'error');
    }
}

// ---------- 9. Clics en Editar / Eliminar (delegación de eventos) ----------
// En lugar de poner un listener a CADA botón (y volver a ponerlos cada vez que
// redibujamos), ponemos UNO solo en la lista y revisamos qué botón se presionó.
listaLugares.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button'); // el botón presionado (o null)
    if (!boton) return;

    const id = Number(boton.dataset.id); // data-id viene como texto

    if (boton.classList.contains('boton-editar')) {
        const lugar = lugaresActuales.find(l => l.id === id);
        entrarModoEdicion(lugar);
    }

    if (boton.classList.contains('boton-eliminar')) {
        eliminarLugar(id);
    }
});

// ---------- 10. Arranque ----------
// Al abrir la página, pedimos los lugares a la API
cargarLugares();