/**
 * hangman.js
 * Lógica del juego con clases (POO), sin tocar el DOM directamente.
 */

class Ahorcado {
  constructor(palabra, intentosMaximos = 6) {
    this.palabra = palabra.toLowerCase().trim();
    this.letrasIntentadas = new Set();
    this.intentosMaximos = intentosMaximos;
    this.errores = 0;
  }

  intentarLetra(letra) {
    letra = letra.toLowerCase();
    if (this.letrasIntentadas.has(letra)) {
      return { repetida: true, acierto: false };
    }
    this.letrasIntentadas.add(letra);

    const acierto = this.palabra.includes(letra);
    if (!acierto) this.errores++;

    return { repetida: false, acierto };
  }

  obtenerPalabraMostrada() {
    return this.palabra
      .split('')
      .map((letra) => (this.letrasIntentadas.has(letra) ? letra : '_'))
      .join(' ');
  }

  intentosRestantes() {
    return this.intentosMaximos - this.errores;
  }

  haGanado() {
    return this.palabra
      .split('')
      .every((letra) => this.letrasIntentadas.has(letra));
  }

  haPerdido() {
    return this.errores >= this.intentosMaximos;
  }

  haTerminado() {
    return this.haGanado() || this.haPerdido();
  }
}

/**
 * Calcula el puntaje final según los errores cometidos y el tiempo tardado.
 * Se puede ajustar la fórmula libremente.
 */
class Puntaje {
  static calcular({ errores, intentosMaximos, tiempoSegundos, gano }) {
    if (!gano) return 0;
    const base = 100;
    const penalizacionErrores = errores * 10;
    const penalizacionTiempo = Math.floor(tiempoSegundos / 2);
    const puntos = base - penalizacionErrores - penalizacionTiempo;
    return Math.max(puntos, 10); // mínimo 10 puntos si ganó
  }
}

// Exponer para app.js (entorno de navegador, sin módulos ES para simplificar)
window.Ahorcado = Ahorcado;
window.Puntaje = Puntaje;
