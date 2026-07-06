-- =========================================================
-- Base de datos: Score
-- Tabla: score
-- Proyecto: Ahorcado - JS6
-- =========================================================

CREATE DATABASE IF NOT EXISTS Score
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE Score;

CREATE TABLE IF NOT EXISTS score (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  nombre  VARCHAR(100)    NOT NULL,
  puntos  INT             NOT NULL DEFAULT 0,
  tiempo  INT             NOT NULL DEFAULT 0,   -- tiempo jugado, en segundos
  fecha   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Datos de ejemplo (opcional, se puede borrar)
INSERT INTO score (nombre, puntos, tiempo, fecha) VALUES
  ('Ana',  120, 45, '2026-06-01 10:15:00'),
  ('Luis',  80, 60, '2026-06-02 18:30:00'),
  ('Sofi', 150, 30, '2026-06-03 09:05:00');
