/**
 * SERVIDOR DEL FRONTEND
 * ----------------------
 * Sirve el juego (HTML/CSS/JS) como archivos estáticos.
 * No toca la base de datos: solo entrega la interfaz al navegador.
 * El propio navegador es quien luego llama, con fetch/axios, a:
 *   - backend-escritor (POST scores)  → http://localhost:4000
 *   - backend-lector   (GET scores)   → http://localhost:4001
 */

const express = require('express');
const path = require('path');

const app = express();

// Sirve todo lo que está en esta misma carpeta (index.html, style.css, app.js, hangman.js)
app.use(express.static(path.join(__dirname)));

// Cualquier ruta no encontrada devuelve el index (útil si en el futuro se agregan más rutas)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Frontend del Ahorcado corriendo en http://localhost:${PORT}`);
});
