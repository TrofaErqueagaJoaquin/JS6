/**
 * app.js
 * Controlador principal: conecta la API de palabras, la clase Ahorcado,
 * los backends de MySQL (escritor/lector) y la generación del PDF.
 */

// ---- Config de endpoints ----
const API_ESCRITOR = 'http://localhost:4000/api/scores'; // guarda (POST)
const API_LECTOR = 'http://localhost:4001/api/scores';   // lee (GET)

// Las APIs públicas de "palabra aleatoria en español" suelen ser proyectos
// de hobby en hosting gratuito (Heroku/Railway) y se caen con frecuencia.
// Por eso probamos varias, en orden, antes de usar la lista local de respaldo.
const FUENTES_PALABRA = [
  {
    nombre: 'random-word-api (es)',
    url: 'https://random-word-api.herokuapp.com/word?lang=es&number=1',
    parsear: (datos) => (Array.isArray(datos) ? datos[0] : null),
  },
  {
    nombre: 'palabras-aleatorias-public-api',
    url: 'https://palabras-aleatorias-public-api.herokuapp.com/random',
    parsear: (datos) => datos?.body?.Word || datos?.body?.palabra || datos?.word,
  },
];

// Solo se usa si TODAS las APIs externas fallan (sin conexión, caídas, CORS, etc.)
const PALABRAS_RESPALDO = [
  'javascript', 'programacion', 'computadora', 'ahorcado', 'basededatos',
  'servidor', 'internet', 'teclado', 'algoritmo', 'universidad',
  'murcielago', 'biblioteca', 'elefante', 'guitarra', 'montania'
];

// ---- Estado global ----
let juego = null;
let cronometroInterval = null;
let segundosTranscurridos = 0;
let ultimoResultado = null; // guarda { nombre, puntos, tiempo, fecha } tras terminar

// ---- Referencias al DOM ----
const elPalabraOculta = document.getElementById('palabraOculta');
const elIntentos = document.getElementById('intentos');
const elCronometro = document.getElementById('cronometro');
const elPuntosActuales = document.getElementById('puntosActuales');
const elTeclado = document.getElementById('teclado');
const elMensajeJuego = document.getElementById('mensajeJuego');
const elPanelGuardar = document.getElementById('panelGuardar');
const elNombreJugador = document.getElementById('nombreJugador');
const elMensajeGuardar = document.getElementById('mensajeGuardar');
const elCuerpoRanking = document.getElementById('cuerpoRanking');

const PARTES_CUERPO = ['parte-cabeza', 'parte-torso', 'parte-brazoIzq', 'parte-brazoDer', 'parte-piernaIzq', 'parte-piernaDer'];

// =========================================================
// 1. Obtener una palabra nueva (fetch a una API externa)
// =========================================================
async function obtenerPalabra() {
  for (const fuente of FUENTES_PALABRA) {
    try {
      const respuesta = await fetch(fuente.url);
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

      const datos = await respuesta.json();
      const palabra = fuente.parsear(datos);

      if (!palabra || typeof palabra !== 'string' || palabra.length < 2) {
        throw new Error('Formato inesperado o palabra vacía');
      }

      console.info(`✅ Palabra obtenida desde: ${fuente.nombre}`);
      return palabra.toLowerCase().normalize('NFC');
    } catch (error) {
      console.warn(`⚠️ Falló la fuente "${fuente.nombre}":`, error.message);
      // Seguimos al próximo intento
    }
  }

  console.warn('Todas las APIs externas fallaron. Se usa la lista local de respaldo.');
  const indice = Math.floor(Math.random() * PALABRAS_RESPALDO.length);
  return PALABRAS_RESPALDO[indice];
}

// =========================================================
// 2. Iniciar / reiniciar el juego
// =========================================================
async function iniciarJuego() {
  detenerCronometro();
  elMensajeJuego.textContent = 'Cargando palabra...';
  elPanelGuardar.classList.add('oculto');
  elMensajeGuardar.textContent = '';
  ultimoResultado = null;

  const palabra = await obtenerPalabra();
  juego = new Ahorcado(palabra, 6);

  segundosTranscurridos = 0;
  actualizarCronometroTexto();
  iniciarCronometro();

  PARTES_CUERPO.forEach((id) => document.getElementById(id).classList.add('oculto'));

  renderizarTeclado();
  actualizarUIJuego();
  elMensajeJuego.textContent = '';
}

function iniciarCronometro() {
  cronometroInterval = setInterval(() => {
    segundosTranscurridos++;
    actualizarCronometroTexto();
  }, 1000);
}

function detenerCronometro() {
  clearInterval(cronometroInterval);
}

function actualizarCronometroTexto() {
  elCronometro.textContent = `${segundosTranscurridos}s`;
}

// =========================================================
// 3. Teclado e interacción
// =========================================================
function renderizarTeclado() {
  elTeclado.innerHTML = '';
  const letras = 'abcdefghijklmnopqrstuvwxyzñ'.split('');
  letras.forEach((letra) => {
    const boton = document.createElement('button');
    boton.textContent = letra;
    boton.addEventListener('click', () => manejarIntento(letra, boton));
    elTeclado.appendChild(boton);
  });
}

function manejarIntento(letra, boton) {
  if (!juego || juego.haTerminado()) return;

  const { repetida, acierto } = juego.intentarLetra(letra);
  if (repetida) return;

  boton.disabled = true;
  boton.classList.add(acierto ? 'correcta' : 'incorrecta');

  if (!acierto) {
    const parte = PARTES_CUERPO[juego.errores - 1];
    if (parte) document.getElementById(parte).classList.remove('oculto');
  }

  actualizarUIJuego();

  if (juego.haTerminado()) {
    finalizarJuego();
  }
}

function renderizarPalabra(mostrada) {
  elPalabraOculta.innerHTML = '';
  mostrada.split(' ').forEach((caracter) => {
    const ficha = document.createElement('span');
    const esVacia = caracter === '_';
    ficha.className = `ficha-letra ${esVacia ? 'ficha-letra--vacia' : 'ficha-letra--revelada'}`;
    ficha.textContent = esVacia ? '' : caracter;
    elPalabraOculta.appendChild(ficha);
  });
}

function actualizarUIJuego() {
  renderizarPalabra(juego.obtenerPalabraMostrada());
  elIntentos.textContent = juego.intentosRestantes();

  const puntosParciales = Puntaje.calcular({
    errores: juego.errores,
    intentosMaximos: juego.intentosMaximos,
    tiempoSegundos: segundosTranscurridos,
    gano: true,
  });
  elPuntosActuales.textContent = puntosParciales;
}

// =========================================================
// 4. Fin del juego (gana o pierde)
// =========================================================
function finalizarJuego() {
  detenerCronometro();

  const gano = juego.haGanado();
  const puntos = Puntaje.calcular({
    errores: juego.errores,
    intentosMaximos: juego.intentosMaximos,
    tiempoSegundos: segundosTranscurridos,
    gano,
  });

  if (gano) {
    elMensajeJuego.textContent = `🎉 ¡Ganaste! La palabra era "${juego.palabra}". Puntos: ${puntos}`;
  } else {
    elMensajeJuego.textContent = `💀 Perdiste. La palabra era "${juego.palabra}".`;
    PARTES_CUERPO.forEach((id) => document.getElementById(id).classList.remove('oculto'));
  }

  ultimoResultado = {
    puntos,
    tiempo: segundosTranscurridos,
    fecha: new Date().toISOString(),
  };

  // Siempre ofrecemos guardar el score (gane o pierda, puntos puede ser 0)
  elPanelGuardar.classList.remove('oculto');
}

// =========================================================
// 5. Guardar score (POST al backend ESCRITOR) con Axios
// =========================================================
async function guardarScore() {
  const nombre = elNombreJugador.value.trim();
  if (!nombre) {
    elMensajeGuardar.textContent = 'Ingresá tu nombre para guardar el puntaje.';
    return;
  }
  if (!ultimoResultado) return;

  try {
    await axios.post(API_ESCRITOR, {
      nombre,
      puntos: ultimoResultado.puntos,
      tiempo: ultimoResultado.tiempo,
      fecha: ultimoResultado.fecha,
    });
    elMensajeGuardar.textContent = '✅ Score guardado con éxito.';
    elNombreJugador.value = '';
    cargarRanking();
  } catch (error) {
    console.error(error);
    elMensajeGuardar.textContent = '❌ No se pudo guardar el score (¿está corriendo el backend en :4000?).';
  }
}

// =========================================================
// 6. Leer ranking (GET al backend LECTOR) con fetch
// =========================================================
async function cargarRanking() {
  try {
    const respuesta = await fetch(API_LECTOR);
    if (!respuesta.ok) throw new Error('Error al obtener ranking');
    const scores = await respuesta.json();
    renderizarRanking(scores);
  } catch (error) {
    console.error(error);
    elCuerpoRanking.innerHTML = `<tr><td colspan="5">No se pudo cargar el ranking (¿está corriendo el backend en :4001?).</td></tr>`;
  }
}

function renderizarRanking(scores) {
  elCuerpoRanking.innerHTML = '';
  scores.forEach((s, i) => {
    const fila = document.createElement('tr');
    const fecha = new Date(s.fecha).toLocaleString('es-AR');
    fila.innerHTML = `
      <td>${i + 1}</td>
      <td>${s.nombre}</td>
      <td>${s.puntos}</td>
      <td>${s.tiempo}</td>
      <td>${fecha}</td>
    `;
    elCuerpoRanking.appendChild(fila);
  });
}

// =========================================================
// 7. Descargar PDF del ranking actual
// =========================================================
function descargarPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Tabla de posiciones - El Ahorcado', 14, 18);
  doc.setFontSize(11);
  doc.text(`Generado: ${new Date().toLocaleString('es-AR')}`, 14, 26);

  const filas = Array.from(elCuerpoRanking.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.children).map((td) => td.textContent)
  );

  let y = 38;
  doc.setFontSize(12);
  doc.text('#', 14, y);
  doc.text('Nombre', 28, y);
  doc.text('Puntos', 90, y);
  doc.text('Tiempo', 120, y);
  doc.text('Fecha', 150, y);
  y += 6;

  filas.forEach((fila) => {
    if (y > 280) { doc.addPage(); y = 20; }
    doc.text(String(fila[0]), 14, y);
    doc.text(String(fila[1]), 28, y);
    doc.text(String(fila[2]), 90, y);
    doc.text(String(fila[3]), 120, y);
    doc.text(String(fila[4]), 150, y);
    y += 7;
  });

  doc.save('ranking-ahorcado.pdf');
}

// =========================================================
// 8. Listeners e inicio
// =========================================================
document.getElementById('btnNuevaPalabra').addEventListener('click', iniciarJuego);
document.getElementById('btnGuardarScore').addEventListener('click', guardarScore);
document.getElementById('btnActualizarRanking').addEventListener('click', cargarRanking);
document.getElementById('btnDescargarPdf').addEventListener('click', descargarPdf);

iniciarJuego();
cargarRanking();

// =========================================================
// 9. Toggle claro / oscuro
// =========================================================
(function () {
  const html       = document.documentElement;
  const btnTema    = document.getElementById('btnTema');
  const iconoTema  = document.getElementById('iconoTema');
  const labelTema  = document.getElementById('labelTema');

  const TEMA_KEY   = 'ahorcado-tema';
  const OSCURO     = 'oscuro';
  const CLARO      = 'claro';

  function aplicarTema(tema) {
    if (tema === CLARO) {
      html.setAttribute('data-tema', CLARO);
      iconoTema.textContent = '☀️';
      labelTema.textContent = 'Oscuro';
    } else {
      html.removeAttribute('data-tema');
      iconoTema.textContent = '🌙';
      labelTema.textContent = 'Claro';
    }
    localStorage.setItem(TEMA_KEY, tema);
  }

  // Recuperar preferencia guardada (o respetar preferencia del SO)
  const guardado = localStorage.getItem(TEMA_KEY);
  if (guardado) {
    aplicarTema(guardado);
  } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
    aplicarTema(CLARO);
  }

  btnTema.addEventListener('click', () => {
    const actual = html.getAttribute('data-tema') === CLARO ? CLARO : OSCURO;
    aplicarTema(actual === CLARO ? OSCURO : CLARO);
  });
})();
