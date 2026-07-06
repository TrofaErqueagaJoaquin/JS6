/**
 * BACKEND LECTOR
 * ---------------
 * Este proyecto es el encargado de LEER la base de datos.
 * Expone GET /api/scores para mostrar la tabla de posiciones (ranking).
 * El front lo consume con fetch/axios.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Score',
  waitForConnections: true,
  connectionLimit: 10,
});

app.get('/health', (req, res) => {
  res.json({ ok: true, servicio: 'lector' });
});

// Obtener el ranking (top puntajes, ordenado por puntos desc y tiempo asc)
app.get('/api/scores', async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 20;

    const [rows] = await pool.query(
      'SELECT id, nombre, puntos, tiempo, fecha FROM score ORDER BY puntos DESC, tiempo ASC LIMIT ?',
      [limit]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error al leer scores:', error);
    res.status(500).json({ error: 'Error interno al leer los puntajes.' });
  }
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`✅ Backend LECTOR corriendo en http://localhost:${PORT}`);
});
