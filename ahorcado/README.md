# El Ahorcado — JS6 (Bases de Datos)

Proyecto con **3 partes independientes**:

```
ahorcado/
├── database/            → script SQL (BD "Score", tabla "score")
├── backend-escritor/     → API Node/Express que GUARDA los scores (POST) - puerto 4000
├── backend-lector/       → API Node/Express que LEE los scores (GET)   - puerto 4001
└── frontend/             → El juego (HTML + CSS + JS con clases, fetch/axios, PDF)
```

## 1. Base de datos (MySQL)

1. Abrí MySQL Workbench, la terminal de `mysql` o phpMyAdmin.
2. Ejecutá el script `database/score.sql`. Esto crea:
   - Base de datos: **Score**
   - Tabla: **score** con los campos `id, nombre, puntos, tiempo, fecha`

```bash
mysql -u root -p < database/score.sql
```

## 2. Backend escritor (guarda los puntajes)

```bash
cd backend-escritor
cp .env.example .env      # completá tu usuario/contraseña de MySQL
npm install
npm start                 # http://localhost:4000
```

Endpoint principal:
- `POST /api/scores` → body: `{ "nombre": "Ana", "puntos": 90, "tiempo": 40, "fecha": "2026-07-06T10:00:00" }`

## 3. Backend lector (lee el ranking)

```bash
cd backend-lector
cp .env.example .env      # completá tu usuario/contraseña de MySQL
npm install
npm start                 # http://localhost:4001
```

Endpoint principal:
- `GET /api/scores?limit=20` → devuelve el top de puntajes ordenado por puntos (desc) y tiempo (asc).

## 4. Frontend (el juego)

Ahora se sirve con su propio `server.js` (Express), en vez de abrir el
`index.html` directo con doble clic:

```bash
cd frontend
npm install
npm start                 # http://localhost:5000
```

Abrí `http://localhost:5000` en el navegador.

Qué hace:
- Pide una palabra aleatoria a una API pública mediante `fetch` (con lista de
  respaldo local por si la API externa falla).
- Ejecuta el juego del ahorcado usando la clase `Ahorcado` (POO) en `hangman.js`.
- Calcula el puntaje con la clase `Puntaje` según errores y tiempo.
- Al terminar la partida, permite ingresar un nombre y guardar el score
  mediante **Axios** contra el backend escritor (`:4000`).
- Muestra la tabla de posiciones (ranking) leyendo con **fetch** desde el
  backend lector (`:4001`).
- Permite **descargar un PDF** del ranking actual usando `jsPDF`.

### Requisitos importantes
- Los **tres servidores** deben estar corriendo al mismo tiempo, cada uno en
  su propia terminal:
  1. `backend-escritor` → `npm start` → `http://localhost:4000`
  2. `backend-lector` → `npm start` → `http://localhost:4001`
  3. `frontend` → `npm start` → `http://localhost:5000` (acá jugás)
- Si cambiás los puertos, actualizá las constantes `API_ESCRITOR` y
  `API_LECTOR` en `frontend/app.js`.

## Resumen de la tabla `score`

| Campo  | Tipo      | Descripción                          |
|--------|-----------|---------------------------------------|
| id     | INT PK AI | Identificador único                   |
| nombre | VARCHAR   | Nombre del jugador                    |
| puntos | INT       | Puntaje obtenido en la partida        |
| tiempo | INT       | Tiempo empleado, en segundos          |
| fecha  | DATETIME  | Fecha y hora en que se guardó el score|
