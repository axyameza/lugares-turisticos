// =============================================================
// landing.js: JavaScript de la página de inicio.
// Solo LEE lugares (GET). Crear, editar y eliminar se hace
// en compartir.html con app.js.
// =============================================================

const galeria = document.getElementById('galeria-lugares');

async function mostrarGaleria() {
    try {
        const respuesta = await fetch('/api/lugares');
        if (!respuesta.ok) throw new Error('No se pudieron cargar los lugares');

        const lugares = await respuesta.json();
        galeria.innerHTML = '';

        if (lugares.length === 0) {
            galeria.innerHTML = '<p class="sin-lugares">Todavía no hay lugares. ¡Sé el primero en compartir uno!</p>';
            return;
        }

        // Ordenamos de mayor a menor calificación para mostrar primero los mejores.
        // [...lugares] hace una copia para no modificar el arreglo original.
        const ordenados = [...lugares].sort((a, b) => b.calificacion - a.calificacion);

        ordenados.forEach(lugar => {
            // crearTarjeta viene de tarjetas.js. Sin segundo parámetro = sin botones.
            galeria.appendChild(crearTarjeta(lugar));
        });
    } catch (error) {
        galeria.innerHTML = '<p class="sin-lugares">Error al conectar con el servidor.</p>';
    }
}

mostrarGaleria();
