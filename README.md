# SIRSA - App Inventario

Aplicación de control de inventario de herramientas y equipo: registro de altas, préstamos (salidas) y devoluciones (entradas). Backend en Node.js/Express con MongoDB y frontend en React (Vite).

## Estructura del proyecto

```
.
├── backend/   # API REST (Express + MongoDB)
└── frontend/  # Interfaz web (React + Vite)
```

## Requisitos previos

- [Node.js](https://nodejs.org/) 18 o superior
- Una base de datos MongoDB (local o en [MongoDB Atlas](https://www.mongodb.com/atlas))

## Instalación

### 1. Clonar el repositorio

```bash
git clone git@github.com:LuasDB/sirsa-app-inventario.git
cd sirsa-app-inventario
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env` con tus datos de conexión:

```
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/inventario?retryWrites=true&w=majority
DB_NAME=inventario
PORT=4000
```

### 3. Frontend

```bash
cd ../frontend
npm install
```

## Uso en desarrollo

Se necesitan dos terminales (backend y frontend corriendo en paralelo).

**Terminal 1 — Backend** (http://localhost:4000)

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend** (http://localhost:5173)

```bash
cd frontend
npm run dev
```

Abre `http://localhost:5173` en el navegador. El frontend hace proxy de `/api`, `/uploads` y `/static` hacia el backend (puerto 4000), configurado en `frontend/vite.config.js`.

### Datos de ejemplo (opcional)

Para poblar la base de datos con herramientas y equipo de prueba:

```bash
cd backend
node scripts/seed.js
```

El script omite los artículos que ya existan, por lo que se puede ejecutar varias veces sin duplicar datos.

## Scripts disponibles

**Backend** (`backend/package.json`)

| Comando        | Descripción                                 |
| -------------- | -------------------------------------------- |
| `npm start`     | Inicia el servidor en modo producción         |
| `npm run dev`   | Inicia el servidor con recarga automática (`--watch`) |

**Frontend** (`frontend/package.json`)

| Comando          | Descripción                              |
| ---------------- | ----------------------------------------- |
| `npm run dev`     | Servidor de desarrollo con recarga en caliente |
| `npm run build`   | Genera el build de producción en `dist/`  |
| `npm run preview` | Sirve el build de producción generado     |

## Build de producción

```bash
cd frontend
npm run build
```

Esto genera los archivos estáticos en `frontend/dist/`. El backend se despliega de forma independiente; asegúrate de configurar las variables de entorno (`MONGODB_URI`, `DB_NAME`, `PORT`) en el entorno de destino.

## API — endpoints principales

Todas las rutas cuelgan de `/api`.

| Método | Ruta                  | Descripción                                   |
| ------ | ---------------------- | ---------------------------------------------- |
| GET    | `/tools`                | Catálogo paginado de herramientas (`search`, `page`, `limit`) |
| GET    | `/tools/search?q=`      | Sugerencias para autocompletado                |
| PUT    | `/tools/:id`             | Edita nombre, existencia, especificaciones e imagen |
| GET    | `/entries`               | Historial de altas/registros                   |
| POST   | `/entries`               | Registra una entrada (crea la herramienta si no existe) |
| GET    | `/loans?status=`         | Lista préstamos (`prestado`, `devuelto`, `todos`) |
| POST   | `/loans`                 | Registra una salida/préstamo                   |
| PUT    | `/loans/:id/return`       | Registra la devolución de un préstamo          |
| GET    | `/health`                | Verificación de estado del servidor            |

## Notas

- Las imágenes subidas se guardan en `backend/uploads/` y se sirven en `/uploads`.
- El archivo `backend/.env` contiene credenciales y **no debe subirse al repositorio** (ya está en `.gitignore`).
