
//Importamos el modulo express
const express = require('express');
const path = require('path');
//Creacion de app que representa el servidor
const app = express();
//Puerto: el que asigne el entorno o 3000 en local
const PUERTO = process.env.PORT || 3000;

//Middleware que le dice a Express que vamos a recibir datos en formato JSON
app.use(express.json());
//Ruta absoluta a public para que funcione sin importar desde donde se ejecute
app.use(express.static(path.join(__dirname, 'public')));

let lugares = [
    {
        id: 1,
        nombre: 'Malecon de Mazatlan',
        ubicacion: 'Mazatlan, Sinaloa',
        descripcion: 'Uno de los malecones mas largos del mundo, ideal para caminar al atardecer',
        calificacion: 5,
        imagen: 'https://blog.vivaaerobus.com/wp-content/uploads/2020/02/Malecon-de-Mazatlan.jpg',
        autor: 'Axel Meza'
    },
    {
        id: 2,
        nombre: 'Barrancas del Cobre',
        ubicacion: 'Creel, Chihuahua',
        descripcion: 'Cañones enormes con vistas increibles y un tren panoramico.',
        calificacion: 4,
        imagen: 'https://escapadas.mexicodesconocido.com.mx/wp-content/uploads/2025/01/Chepe-05.jpg',
        autor: 'Axel Meza'
    }

];

//Creamos el contador para cargar el siguiente id y que sean unicos
let siguienteId = 3;

//Funcion para revisar que los datos del lugar esan validos, regresa un texto con el error,
//o null si todo esta bien
function validarLugar(datos) {
    const { nombre, ubicacion, descripcion, calificacion, imagen } = datos;

    if (!nombre || !ubicacion || !descripcion || calificacion === undefined || !imagen) {
        return 'Faltan campos. Se requiere: nombre, ubicacion, descripcion, calificacion y imagen';
    }

    if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
        return 'La calificacion debe ser un numero entero del 1 al 5';
    }

    return null;
}

//Primera ruta GET de saludo
app.get('/api/saludo', (req, res) => {
    res.json({ mensaje: 'Hola, servidor de lugares turisticos funcionando!' });
});

//RUTA PRUEBA CON INFORMACION
app.get('/api/info', (req, res) => {
    res.json({ mensaje: 'Axel Yael Meza Luna \n Materia: Programacion Web' })
});

//RUTA GET PARA LUGARES
app.get('/api/lugares', (req, res) => {
    res.json(lugares);
});

//RUTA GET PARA RETORNAR LUGARES POR ID
app.get('/api/lugares/:id', (req, res) => {
    const id = Number(req.params.id); // req.params trae texto, es necesario pasarlo a numero
    const lugar = lugares.find(l => l.id === id);

    if (!lugar) {
        return res.status(404).json({ error: `No existe un lugar con id ${id}` });
    }

    res.json(lugar);
});

//RUTA POST PARA CREAR UN LUGAR NUEVO CON LOS DATOS DEL BODY
app.post('/api/lugares', (req, res) => {
    const error = validarLugar(req.body);
    if (error) {
        return res.status(400).json({ error }); //400 indica datos incorrectos
    }

    const { nombre, ubicacion, descripcion, calificacion, imagen, autor } = req.body;
    const nuevoLugar = {
        id: siguienteId++,
        nombre,
        ubicacion,
        descripcion,
        calificacion,
        imagen,
        autor: autor || 'Anonimo'
    };

    lugares.push(nuevoLugar);
    res.status(201).json(nuevoLugar); //201 indica que se creo el lugar
});

//RUTA PUT PARA REEMPLAZAR LOS DATOS DE UN LUGAR EXISTENTE
app.put('/api/lugares/:id', (req, res) => {
    const id = Number(req.params.id);
    const indice = lugares.findIndex(l => l.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: `No existe un lugar con id ${id}` });
    }

    const error = validarLugar(req.body);
    if (error) {
        return res.status(400).json({ error });
    }

    const { nombre, ubicacion, descripcion, calificacion, imagen, autor } = req.body;
    lugares[indice] = {
        id,
        nombre,
        ubicacion,
        descripcion,
        calificacion,
        imagen,
        autor: autor || lugares[indice].autor
    };

    res.json(lugares[indice]);
});

//RUTA DELETE PARA ELIMINAR UN LUGAR
app.delete('/api/lugares/:id', (req, res) => {
    const id = Number(req.params.id);
    const indice = lugares.findIndex(l => l.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: `No existe un lugar con id ${id}` });
    }

    const [eliminado] = lugares.splice(indice, 1); //splice quita o agrega elementos en un arreglo en una posicion especifica, modificando el arreglo original
    res.json({ mensaje: 'Lugar eliminado', lugar: eliminado });

});


//ENCENDER EL SERVIDOR SOLO EN LOCAL (node index.js)
//En Vercel no se llama a listen: Vercel importa la app y la ejecuta como funcion serverless
if (require.main === module) {
    app.listen(PUERTO, () => {
        console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
    });
}

//Exportamos la app para que Vercel la use como funcion serverless
module.exports = app;