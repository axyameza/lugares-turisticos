// =============================================================
// tarjetas.js: funciones para dibujar tarjetas de lugares.
// Lo usan las DOS páginas (index.html y compartir.html), así
// el código vive en un solo lugar: si cambias cómo se ve una
// tarjeta, cambia en las dos páginas a la vez.
// =============================================================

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
function crearTarjeta(lugar, conAcciones = false) {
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

    contenido.append(nombre, ubicacion, crearEstrellas(lugar.calificacion), descripcion, autor);

    // Los botones solo se agregan en la página de compartir (conAcciones = true).
    // En la landing las tarjetas son solo para ver.
    if (conAcciones) {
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
        contenido.appendChild(acciones);
    }

    tarjeta.append(imagen, contenido);

    return tarjeta;
}
