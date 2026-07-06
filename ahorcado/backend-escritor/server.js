/**
 * BACKEND ESCRITOR
 * -----------------
 * Este proyecto es el encargado de ESCRIBIR / GUARDAR en la base de datos.
 * Expone un único endpoint principal: POST /api/scores
 * Guarda: nombre, puntos, tiempo y fecha en la tabla `score` de la BD `Score`.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

// Pool de conexiones a MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Score',
  waitForConnections: true,
  connectionLimit: 10,
});

// Chequeo de salud del servicio
app.get('/health', (req, res) => {
  res.json({ ok: true, servicio: 'escritor' });
});

// Guardar un nuevo puntaje
app.post('/api/scores', async (req, res) => {
  try {
    const { nombre, puntos, tiempo, fecha } = req.body;

    if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'El campo "nombre" es obligatorio.' });
    }
    if (puntos === undefined || tiempo === undefined) {
      return res.status(400).json({ error: 'Los campos "puntos" y "tiempo" son obligatorios.' });
    }

    const fechaFinal = fecha ? new Date(fecha) : new Date();

    const [result] = await pool.query(
      'INSERT INTO score (nombre, puntos, tiempo, fecha) VALUES (?, ?, ?, ?)',
      [nombre.trim().substring(0, 100), Number(puntos), Number(tiempo), fechaFinal]
    );

    res.status(201).json({
      ok: true,
      id: result.insertId,
      nombre,
      puntos,
      tiempo,
      fecha: fechaFinal,
    });
  } catch (error) {
    console.error('Error al guardar score:', error);
    res.status(500).json({ error: 'Error interno al guardar el puntaje.' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Backend ESCRITOR corriendo en http://localhost:${PORT}`);
});
