# Lugares Turísticos

API REST con Express para registrar lugares turísticos.

## Cómo correrlo

```bash
npm install
npm run dev   # o: npm start
```

El servidor queda en `http://localhost:3000`.

## Rutas

| Método | Ruta                | Descripción                    |
|--------|---------------------|--------------------------------|
| GET    | `/api/saludo`       | Prueba de que el servidor vive |
| GET    | `/api/info`         | Información del autor          |
| GET    | `/api/lugares`      | Lista todos los lugares        |
| GET    | `/api/lugares/:id`  | Un lugar por id                |
| POST   | `/api/lugares`      | Crea un lugar                  |
| PUT    | `/api/lugares/:id`  | Reemplaza un lugar             |
| DELETE | `/api/lugares/:id`  | Elimina un lugar               |

Campos de un lugar: `nombre`, `ubicacion`, `descripcion`, `calificacion` (entero 1–5), `imagen` y `autor` (opcional).

## Cómo colaborar

1. `git pull` antes de empezar a trabajar.
2. Crea una rama para tu avance: `git checkout -b mi-avance`.
3. Haz commit y sube la rama: `git push -u origin mi-avance`.
4. Abre un Pull Request en GitHub para unirlo a `main`.
