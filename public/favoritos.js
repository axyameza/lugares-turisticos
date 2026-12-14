// =============================================================
// favoritos.js: muestra solo los lugares marcados como favoritos.
// Pide todos los lugares a la API y filtra por los ids guardados
// en el navegador (obtenerFavoritos viene de tarjetas.js).
// =============================================================

const listaFavoritos = document.getElementById('lista-favoritos');

async function mostrarFavoritos() {
    try {
        const respuesta = await fetch('/api/lugares');
        if (!respuesta.ok) throw new Error('No se pudieron cargar los lugares');

        const lugares = await respuesta.json();
        const ids = obtenerFavoritos();
        const favoritos = lugares.filter(lugar => ids.includes(lugar.id));

        listaFavoritos.innerHTML = '';

        if (favoritos.length === 0) {
            listaFavoritos.innerHTML =
                '<p class="sin-lugares">Aún no tienes favoritos. Toca el corazón de un lugar para guardarlo. ' +
                '<a href="index.html">Explorar lugares</a></p>';
            return;
        }

        favoritos.forEach(lugar => {
            // El tercer parámetro se ejecuta al tocar el corazón:
            // volvemos a dibujar la lista para que desaparezca el que se quitó.
            listaFavoritos.appendChild(crearTarjeta(lugar, false, mostrarFavoritos));
        });
    } catch (error) {
        listaFavoritos.innerHTML = '<p class="sin-lugares">Error al conectar con el servidor.</p>';
    }
}

mostrarFavoritos();