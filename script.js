/* ====================================================================
   "Dos caminos que nunca dejaron de buscarse"
   script.js — lógica de toda la experiencia, en vainilla JS.

   Índice:
   1. Utilidades
   2. Lienzo global (estrellas / partículas / parallax de mouse)
   3. Intro (máquina de escribir + botón "Entrar")
   4. Barra de progreso + Latido compartido (sincronización con scroll)
   5. Revelado narrativo por escena (IntersectionObserver)
   6. Modal de fragmentos (reutilizable)
   7. Escena 3 — Red neuronal (15 fragmentos)
   8. Escena 4 — Fotografías Polaroid
   9. Escena 5 — Árbol de decisiones
   10. Escena 6 — Terminal / IDE
   11. Escena 7 — Guitarra (Web Audio API)
   12. Escena 8 — Constelaciones
   13. Escena 9 — Videos (placeholders)
   14. Escena 10 — Caja de recuerdos
   15. Escena final + cierre
==================================================================== */

'use strict';

/* ------------------------------------------------------------------
   1. UTILIDADES
------------------------------------------------------------------ */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------
   2. LIENZO GLOBAL — estrellas, partículas doradas, parallax de mouse
   Un único canvas de fondo animado con requestAnimationFrame.
------------------------------------------------------------------ */
const bgCanvas = qs('#bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;
let stars = [];
let goldParticles = [];

function resizeCanvas() {
  bgCanvas.width = window.innerWidth * devicePixelRatio;
  bgCanvas.height = window.innerHeight * devicePixelRatio;
  bgCanvas.style.width = window.innerWidth + 'px';
  bgCanvas.style.height = window.innerHeight + 'px';
  bgCtx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}

function initField() {
  const starCount = window.innerWidth < 700 ? 70 : 150;
  stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.3 + 0.2,
    depth: Math.random() * 0.6 + 0.2,
    twinkle: Math.random() * Math.PI * 2
  }));
  goldParticles = Array.from({ length: 22 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.6 + 0.6,
    speed: Math.random() * 0.25 + 0.05,
    depth: Math.random() * 0.5 + 0.3
  }));
}

function drawField() {
  bgCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  // Parallax suave hacia la posición del mouse
  mouseX = lerp(mouseX, targetMouseX, 0.04);
  mouseY = lerp(mouseY, targetMouseY, 0.04);

  stars.forEach(s => {
    s.twinkle += 0.02;
    const alpha = 0.35 + Math.sin(s.twinkle) * 0.35;
    const px = s.x + mouseX * s.depth * 18;
    const py = s.y + mouseY * s.depth * 18;
    bgCtx.beginPath();
    bgCtx.arc(px, py, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(246,244,249,${clamp(alpha, 0, 1)})`;
    bgCtx.fill();
  });

  goldParticles.forEach(p => {
    p.y -= p.speed;
    if (p.y < -10) { p.y = window.innerHeight + 10; p.x = Math.random() * window.innerWidth; }
    const px = p.x + mouseX * p.depth * 26;
    bgCtx.beginPath();
    bgCtx.arc(px, p.y, p.r, 0, Math.PI * 2);
    bgCtx.fillStyle = 'rgba(227,200,138,0.55)';
    bgCtx.shadowColor = 'rgba(227,200,138,0.8)';
    bgCtx.shadowBlur = 6;
    bgCtx.fill();
    bgCtx.shadowBlur = 0;
  });

  requestAnimationFrame(drawField);
}

window.addEventListener('mousemove', (e) => {
  targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});
window.addEventListener('resize', () => { resizeCanvas(); initField(); }, { passive: true });

resizeCanvas();
initField();
if (!prefersReducedMotion) requestAnimationFrame(drawField); else drawField();

/* ------------------------------------------------------------------
   3. INTRO — máquina de escribir + botón "Entrar"
------------------------------------------------------------------ */
(function introSequence() {
  const lines = qsa('.typewriter-line');
  const enterBtn = qs('#enterBtn');
  let lineIndex = 0;

  function typeLine(el) {
    return new Promise(resolve => {
      const full = el.textContent;
      el.textContent = '';
      el.classList.add('is-active');
      let i = 0;
      const speed = 42;
      const tick = () => {
        el.textContent = full.slice(0, i);
        i++;
        if (i <= full.length) {
          setTimeout(tick, speed);
        } else {
          setTimeout(resolve, 900); // pausa para leer
        }
      };
      tick();
    });
  }

  async function playIntro() {
    for (const line of lines) {
      await typeLine(line);
      line.classList.remove('is-active');
      line.classList.add('is-done');
      await new Promise(r => setTimeout(r, 350));
    }
    enterBtn.classList.add('is-visible');
  }

  if (prefersReducedMotion) {
    lines.forEach(l => l.classList.add('is-done'));
    enterBtn.classList.add('is-visible');
  } else {
    playIntro();
  }

  enterBtn.addEventListener('click', () => {
    qs('#scene1').scrollIntoView({ behavior: 'smooth' });
    // Intento de reproducir la música de fondo tras el primer gesto del usuario
    // (los navegadores bloquean el autoplay con sonido sin interacción previa)
    const audio = qs('#bgAudio');
    audio.volume = 0.35;
    audio.play().then(() => {
      qs('#audioToggle').setAttribute('aria-pressed', 'true');
    }).catch(() => { /* el usuario deberá usar el botón de música manualmente */ });
  });

  // partículas sutiles solo en la intro
  const introStars = qs('#introStars');
  for (let i = 0; i < 40; i++) {
    const dot = document.createElement('span');
    dot.style.position = 'absolute';
    dot.style.width = dot.style.height = Math.random() * 2 + 1 + 'px';
    dot.style.borderRadius = '50%';
    dot.style.background = '#f6f4f9';
    dot.style.left = Math.random() * 100 + '%';
    dot.style.top = Math.random() * 100 + '%';
    dot.style.opacity = String(Math.random() * 0.6 + 0.2);
    introStars.appendChild(dot);
  }
})();

/* ------------------------------------------------------------------
   4. BARRA DE PROGRESO + LATIDO COMPARTIDO
   El corazón (psicología) y el circuito (informática) laten distinto
   al inicio. Conforme el usuario avanza en el scroll global, sus
   ritmos convergen. Al llegar casi al final, laten exactamente igual
   y el widget se ilumina.
------------------------------------------------------------------ */
(function buildAudioToggle() {
  const btn = qs('#audioToggle');
  const audio = qs('#bgAudio');
  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.volume = 0.35;
      audio.play().then(() => btn.setAttribute('aria-pressed', 'true')).catch(() => {});
    } else {
      audio.pause();
      btn.setAttribute('aria-pressed', 'false');
    }
  });
})();

const progressFill = qs('#progressFill');
const hbHeart = qs('#hbHeart');
const hbCircuit = qs('#hbCircuit');
const heartbeatWidget = qs('#heartbeatWidget');

const HB_HEART_START = 1.35, HB_CIRCUIT_START = 0.62, HB_SYNCED = 0.9;

function updateScrollProgress() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;

  progressFill.style.width = (progress * 100) + '%';

  const heartDur = lerp(HB_HEART_START, HB_SYNCED, progress);
  const circuitDur = lerp(HB_CIRCUIT_START, HB_SYNCED, progress);
  hbHeart.style.animationDuration = heartDur.toFixed(2) + 's';
  hbCircuit.style.animationDuration = circuitDur.toFixed(2) + 's';

  heartbeatWidget.classList.toggle('is-merged', progress > 0.94);
  document.documentElement.style.setProperty('--sync', progress.toFixed(3));
}

let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(() => { updateScrollProgress(); scrollTicking = false; });
    scrollTicking = true;
  }
}, { passive: true });
updateScrollProgress();

/* ------------------------------------------------------------------
   5. REVELADO NARRATIVO POR ESCENA (IntersectionObserver)
------------------------------------------------------------------ */
const sceneObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold: 0.28 });

qsa('.scene').forEach(scene => sceneObserver.observe(scene));

/* ------------------------------------------------------------------
   6. MODAL DE FRAGMENTOS (reutilizable)
------------------------------------------------------------------ */
const fragmentModal = qs('#fragmentModal');
const fragmentText = qs('#fragmentText');
const fragmentIndexEl = qs('#fragmentIndex');

function openFragment(label, text) {
  fragmentIndexEl.textContent = label;
  fragmentText.textContent = text;
  fragmentModal.classList.add('is-open');
  fragmentModal.setAttribute('aria-hidden', 'false');
}
function closeFragment() {
  fragmentModal.classList.remove('is-open');
  fragmentModal.setAttribute('aria-hidden', 'true');
}
qs('#fragmentClose').addEventListener('click', closeFragment);
fragmentModal.addEventListener('click', (e) => { if (e.target === fragmentModal) closeFragment(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFragment(); });

/* ------------------------------------------------------------------
   7. ESCENA 3 — RED NEURONAL (la carta, en 15 fragmentos)
   Cada neurona guarda un fragmento real de la carta. Ninguna
   cuenta la historia completa: hay que tocarlas todas.
   ------------------------------------------------------------------ */
const cartaFragmentos = [
  'No sé si esta carta llegue en el momento correcto, o si simplemente llegue. Pero hay algo que aprendí después de todo este tiempo: hay palabras que no deberían quedarse guardadas por orgullo ni por miedo.',
  'Leí otra vez el correo que me escribiste hace tiempo. Ese donde me decías que era una persona especial para ti, que siempre estarías orgullosa de mí. Lo sigo conservando. Nunca fui capaz de borrarlo, porque cada vez que lo leo recuerdo a la chica que veía algo bueno en mí incluso cuando yo no era capaz de verlo.',
  'Y después volví a escuchar tu audio. Por primera vez sentí que no solo lo escuchaba… sino que realmente lo entendía.',
  'Entendí que no buscabas un culpable, sino alguien que caminara contigo. Entendí tu miedo a hacer daño, tu miedo a que te lo hicieran a ti. Entendí cuando dijiste que, si algún día empezábamos de nuevo, tenía que ser desde la confianza.',
  'Y por eso quiero pedirte perdón. Perdón por mis errores, por las cosas que callé, por las veces que el orgullo habló más fuerte que mi corazón.',
  'A veces me sorprendo recordando nuestras tonterías. Como cuando decía alguna obviedad y yo respondía: "Nooo, para nada, eso es completamente inusual", solo para hacerte renegar un ratito.',
  'O aquel día en que un pájaro decidió que tu hombro era el lugar perfecto… todavía me río acordándome de tu cara. Son recuerdos pequeños, pero para mí significan muchísimo.',
  'También recuerdo cuando me imaginabas sentado en un parque escuchándote hablar de tus prácticas, de tus pacientes, de tus logros. Yo también imaginé muchas veces un futuro donde seguíamos contándonos todo.',
  'No sé si Dios todavía tenga escrito un camino para nosotros. Solo sé que sigo pidiéndole que cuide de ti, estés donde estés.',
  'No quiero escribirte para obligarte a volver. El amor no funciona así. Solo quería que supieras que todavía te llevo en mi corazón.',
  'Si algún día la vida nos da otra oportunidad, me gustaría que esta vez fuera como tú lo dijiste: desde cero, con paciencia, con confianza y con la madurez que antes nos faltó.',
  'Y si esa oportunidad nunca llega, quiero que sepas algo que quizá nunca te dije lo suficiente. Gracias.',
  'Gracias por creer en mí cuando yo no lo hacía. Gracias por impulsarme a seguir mi meta. Gracias por hacerme reír, por hacerme sentir amado.',
  'Tu último mensaje para mí fue: "Dios te bendiga." Hoy solo puedo responderte de la misma manera: que Dios te bendiga siempre.',
  'Y si algún día vuelves a encontrar este corazón tan bromista, tan sarcástico y tan enamorado de ti… prometo que esta vez lo cuidaré mejor. Con mucho cariño, Isai.'
];

(function buildNetwork() {
  const svg = qs('#networkSvg');
  const W = 1000, H = 600;
  const nodes = cartaFragmentos.map((_, i) => {
    const angle = (i / cartaFragmentos.length) * Math.PI * 2;
    const radiusX = 380 + Math.sin(i * 1.7) * 60;
    const radiusY = 220 + Math.cos(i * 2.1) * 50;
    return {
      x: W / 2 + Math.cos(angle) * radiusX * (0.5 + (i % 3) * 0.18),
      y: H / 2 + Math.sin(angle) * radiusY * (0.5 + (i % 2) * 0.22)
    };
  });

  // Conexiones entre nodos cercanos (aspecto de red neuronal)
  const linksGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  nodes.forEach((n, i) => {
    const next = nodes[(i + 1) % nodes.length];
    const other = nodes[(i + 5) % nodes.length];
    [next, other].forEach(target => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'net-link');
      line.setAttribute('x1', n.x); line.setAttribute('y1', n.y);
      line.setAttribute('x2', target.x); line.setAttribute('y2', target.y);
      linksGroup.appendChild(line);
    });
  });
  svg.appendChild(linksGroup);

  nodes.forEach((n, i) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'net-node');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Fragmento ${i + 1} de la carta`);

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', n.x); circle.setAttribute('cy', n.y); circle.setAttribute('r', 10);
    g.appendChild(circle);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', n.x); text.setAttribute('y', n.y + 24);
    text.setAttribute('text-anchor', 'middle');
    text.textContent = String(i + 1).padStart(2, '0');
    g.appendChild(text);

    const activate = () => {
      g.classList.add('is-visited');
      openFragment(`Fragmento ${i + 1} / 15`, cartaFragmentos[i]);
    };
    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });

    svg.appendChild(g);
  });
})();

/* ------------------------------------------------------------------
   8. ESCENA 4 — EL NOMBRE (decodificador mente/máquina)
   Cada letra empieza como un carácter aleatorio (parte "informática":
   binario, símbolos de código) y se va fijando en la letra correcta,
   una a una, hasta formar el nombre completo — como si la máquina y
   el corazón (Ψ, ♥) tuvieran que ponerse de acuerdo letra por letra.
------------------------------------------------------------------ */
const nombreCompleto = 'KATHERINE ABIGAIL MUCHA APONTE';
const SCRAMBLE_CHARS = '01#{}<>*ΨΦ♥/=+~';

(function buildNameDecoder() {
  const container = qs('#nameDecoder');
  const words = nombreCompleto.split(' ');
  const letterEls = [];

  words.forEach(word => {
    const wordEl = document.createElement('span');
    wordEl.className = 'name-word';
    word.split('').forEach(ch => {
      const cell = document.createElement('span');
      cell.className = 'name-letter';
      cell.textContent = ch;
      cell.dataset.final = ch;
      wordEl.appendChild(cell);
      letterEls.push(cell);
    });
    container.appendChild(wordEl);
  });

  let played = false;
  function decodeLetter(cell, delay) {
    const finalChar = cell.dataset.final;
    setTimeout(() => {
      let ticks = 0;
      const maxTicks = 9;
      const interval = setInterval(() => {
        cell.textContent = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        ticks++;
        if (ticks >= maxTicks) {
          clearInterval(interval);
          cell.textContent = finalChar;
          cell.classList.add('is-locked');
        }
      }, 45);
    }, delay);
  }

  function playDecoder() {
    if (played) return;
    played = true;
    letterEls.forEach((cell, i) => decodeLetter(cell, i * 60));
  }

  if (prefersReducedMotion) {
    letterEls.forEach(cell => cell.classList.add('is-locked'));
  } else {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) playDecoder(); });
    }, { threshold: 0.5 });
    obs.observe(qs('#scene4'));
  }
})();

/* ------------------------------------------------------------------
   9. ESCENA 5 — ÁRBOL DE DECISIONES
------------------------------------------------------------------ */
const valoresArbol = ['Confianza', 'Comunicación', 'Perdón', 'Paciencia', 'Tiempo', 'Esperanza', 'Dios'];
const fragmentosArbol = [
  'La confianza no se declara: se construye caminando despacio, un paso sincero después del otro.',
  'Hay silencios que pesan más que cualquier grito. Aprendamos a nombrar lo que sentimos antes de que se convierta en distancia.',
  'Perdonar no es olvidar lo que dolió: es decidir que ya no gobierne lo que viene.',
  'Dicen las escrituras que el amor es paciente. El mío aprendió a esperarte sin dejar de creer.',
  'El tiempo no cura solo: acompaña a quien decide sanar.',
  'Mientras exista un "quizá", hay una puerta que el corazón todavía no ha cerrado.',
  'Confío en que Su plan sabe unir lo que nosotros, a veces, no supimos cuidar.'
];

(function buildTree() {
  const svg = qs('#treeSvg');
  const cx = 350, topY = 230;
  const positions = [
    { x: 200, y: 150 }, { x: 500, y: 150 },
    { x: 150, y: 260 }, { x: 550, y: 260 },
    { x: 260, y: 90 },  { x: 440, y: 90 },
    { x: 350, y: 60 }
  ];

  positions.forEach((p, i) => {
    const branch = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    branch.setAttribute('class', 'tree-branch');
    branch.setAttribute('d', `M${cx},${topY} Q${(cx + p.x) / 2},${(topY + p.y) / 2 - 20} ${p.x},${p.y}`);
    svg.appendChild(branch);

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'tree-leaf');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Rama: ${valoresArbol[i]}`);

    const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    ellipse.setAttribute('cx', p.x); ellipse.setAttribute('cy', p.y);
    ellipse.setAttribute('rx', 34); ellipse.setAttribute('ry', 22);
    g.appendChild(ellipse);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', p.x); text.setAttribute('y', p.y + 3);
    text.textContent = valoresArbol[i];
    g.appendChild(text);

    const activate = () => {
      g.classList.add('is-visited');
      openFragment(valoresArbol[i], fragmentosArbol[i]);
    };
    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });

    svg.appendChild(g);
  });
})();

/* ------------------------------------------------------------------
   10. ESCENA 6 — TERMINAL / IDE
------------------------------------------------------------------ */
(function buildTerminal() {
  const body = qs('#terminalBody');
  const asciiHeart = qs('#asciiHeart');
  const lines = [
    { text: '> Inicializando recuerdos...', cls: '' },
    { text: '> Buscando conexión...', cls: '' },
    { text: '> Estado emocional: [inestable]', cls: '' },
    { text: '> Reconstruyendo confianza...', cls: '' },
    { text: '> Error: conexión interrumpida.', cls: 'err' },
    { text: '> Intentando nuevamente...', cls: '' },
    { text: '> Conexión encontrada.', cls: 'ok' }
  ];
  const heartArt =
`   ***       ***
 *******   *******
*********************
 *******************
   ***************
      ***********
         *****
           *`;

  let started = false;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !started) {
        started = true;
        typeTerminal();
      }
    });
  }, { threshold: 0.5 });
  obs.observe(qs('#scene6'));

  async function typeTerminal() {
    for (const line of lines) {
      await typeChars(line.text, line.cls);
      await new Promise(r => setTimeout(r, 450));
    }
    asciiHeart.textContent = heartArt;
    asciiHeart.classList.add('is-visible');
  }

  function typeChars(full, cls) {
    return new Promise(resolve => {
      const span = document.createElement('div');
      if (cls) span.className = cls;
      body.appendChild(span);
      let i = 0;
      const speed = prefersReducedMotion ? 0 : 22;
      const tick = () => {
        span.textContent = full.slice(0, i);
        i++;
        if (i <= full.length) requestAnimationFrame(() => setTimeout(tick, speed));
        else resolve();
      };
      tick();
    });
  }
})();

/* ------------------------------------------------------------------
   11. ESCENA 7 — GUITARRA (Web Audio API)
   Sintetizador simple. Para usar audio real, ver comentario en
   index.html (sección guitar-scene) y reemplazar playTone().
------------------------------------------------------------------ */
(function buildGuitar() {
  let audioCtx;
  function playTone(freq) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, audioCtx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.4);
  }

  const strings = qsa('.guitar-string');
  strings.forEach(string => {
    string.setAttribute('tabindex', '0');
    string.setAttribute('role', 'button');
    string.setAttribute('aria-label', 'Cuerda de guitarra');
  });

  function pluck(string) {
    const freq = parseFloat(string.dataset.note);
    playTone(freq);
    string.classList.remove('is-plucked');
    requestAnimationFrame(() => string.classList.add('is-plucked'));
  }

  strings.forEach(string => {
    // El click/tap normal queda cubierto por el simulador de rasgueo
    // (pointerdown más abajo); aquí solo cubrimos el teclado.
    string.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pluck(string); } });
    string.addEventListener('animationend', () => string.classList.remove('is-plucked'));
  });

  /* --------------------------------------------------------------
     SIMULADOR DE RASGUEO
     Al arrastrar el dedo o el mouse por encima del set de cuerdas,
     cada una que el cursor atraviesa suena una sola vez por pasada.
     Funciona con mouse y con touch (Pointer Events cubre ambos),
     por eso es apto para celular, tablet y laptop/PC.
  -------------------------------------------------------------- */
  const guitar = qs('#guitar');
  let strumming = false;
  let alreadyHit = new Set();

  function stringsUnderPoint(x, y) {
    strings.forEach((string, i) => {
      const rect = string.getBoundingClientRect();
      const withinY = y >= rect.top - 10 && y <= rect.bottom + 10;
      const withinX = x >= rect.left && x <= rect.right;
      if (withinY && withinX && !alreadyHit.has(i)) {
        alreadyHit.add(i);
        pluck(string);
      }
    });
  }

  guitar.style.touchAction = 'none';
  guitar.addEventListener('pointerdown', (e) => {
    strumming = true;
    alreadyHit = new Set();
    stringsUnderPoint(e.clientX, e.clientY);
  });
  guitar.addEventListener('pointermove', (e) => {
    if (!strumming) return;
    stringsUnderPoint(e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', () => { strumming = false; alreadyHit = new Set(); });
  guitar.addEventListener('pointerleave', () => { alreadyHit = new Set(); });
})();

/* ------------------------------------------------------------------
   12. ESCENA 8 — CONSTELACIONES
   Cada figura es un pequeño set de puntos conectados. Al hacer
   click sobre una figura se abre otro fragmento de la carta.
------------------------------------------------------------------ */
const constelaciones = [
  {
    nombre: 'La guitarra',
    fragmento: 'Prometiste que algún día tocarías para mí, o que yo cantaría mientras tú tocabas. Las estrellas se acomodaron esa noche, por si acaso decidíamos cumplirlo.',
    puntos: [[120,100],[140,180],[160,260],[110,320],[170,320],[90,150]]
  },
  {
    nombre: 'El corazón',
    fragmento: 'Dos corazones laten distinto cuando están lejos. Y el cielo, terco, sigue dibujando el mismo corazón cada noche, como si insistiera en recordarnos algo.',
    puntos: [[380,120],[350,90],[320,120],[320,170],[380,230],[440,170],[440,120],[410,90],[380,120]]
  },
  {
    nombre: 'La neurona',
    fragmento: 'Ella entiende la mente; él entiende las máquinas. Ambos aprendieron, cada uno a su manera, que las conexiones más importantes no siempre son lógicas... y está bien.',
    puntos: [[600,180],[640,150],[680,180],[660,220],[620,220],[600,180],[560,160],[560,210]]
  },
  {
    nombre: 'El computador',
    fragmento: 'Ningún algoritmo predijo esto. Ninguna línea de código explica por qué, a esta hora, sigo pensando en ti.',
    puntos: [[800,120],[880,120],[880,190],[800,190],[800,120],[790,210],[890,210]]
  },
  {
    nombre: 'La mariposa',
    fragmento: 'Dicen que una mariposa altera el clima al otro lado del mundo. Tú alteraste el mío con una sola frase, sin siquiera darte cuenta.',
    puntos: [[500,380],[470,340],[430,350],[440,400],[500,420],[560,400],[570,350],[530,340],[500,380]]
  }
];

(function buildConstellations() {
  const svg = qs('#constellationSvg');
  constelaciones.forEach(c => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'const-group');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Constelación: ${c.nombre}`);

    for (let i = 0; i < c.puntos.length - 1; i++) {
      const [x1, y1] = c.puntos[i];
      const [x2, y2] = c.puntos[i + 1];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'const-line');
      line.setAttribute('x1', x1); line.setAttribute('y1', y1);
      line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      g.appendChild(line);
    }
    c.puntos.forEach(([x, y]) => {
      const star = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      star.setAttribute('class', 'const-star');
      star.setAttribute('cx', x); star.setAttribute('cy', y); star.setAttribute('r', 2.6);
      g.appendChild(star);
    });
    const [lx, ly] = c.puntos[c.puntos.length - 1];
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('class', 'const-label');
    label.setAttribute('x', lx); label.setAttribute('y', ly + 26);
    label.textContent = c.nombre;
    g.appendChild(label);

    const activate = () => openFragment(c.nombre, c.fragmento);
    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });

    svg.appendChild(g);
  });
})();

/* ------------------------------------------------------------------
   13. ESCENA 9 — VIDEOS, UNIDOS POR UN LAZO
   Cinco videos reales de YouTube, mostrados con su miniatura oficial
   y conectados entre sí por un hilo dorado dibujado dinámicamente
   (según la posición real de cada tarjeta en pantalla).
------------------------------------------------------------------ */
const videosReales = [
  'https://www.youtube.com/watch?v=Geqmpq0tjNU',
  'https://www.youtube.com/watch?v=_kxz7WX4mLU',
  'https://www.youtube.com/watch?v=0yr75-gxVtM',
  'https://www.youtube.com/watch?v=6b5zSAZKBB8',
  'https://www.youtube.com/watch?v=cpN78ZjnCZY'
];

function extraerIdYoutube(url) {
  const match = url.match(/[?&]v=([^&]+)/);
  return match ? match[1] : '';
}

(function buildVideoLace() {
  const lace = qs('#videoLace');
  const svg = qs('#laceSvg');

  videosReales.forEach(url => {
    const id = extraerIdYoutube(url);
    const card = document.createElement('a');
    card.className = 'video-card';
    card.href = url;
    card.target = '_blank';
    card.rel = 'noopener';
    card.innerHTML = `
      <span class="card-pin" aria-hidden="true"></span>
      <span class="card-thumb">
        <img src="https://img.youtube.com/vi/${id}/hqdefault.jpg" alt="Miniatura del video" loading="lazy">
        <span class="card-play"><i class="fa-solid fa-play"></i></span>
      </span>
    `;
    lace.appendChild(card);
  });

  function drawLace() {
    const rect = lace.getBoundingClientRect();
    const pins = qsa('.card-pin', lace);
    if (!pins.length) return;
    svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);

    const points = pins.map(pin => {
      const p = pin.getBoundingClientRect();
      return [p.left - rect.left + p.width / 2, p.top - rect.top + p.height / 2];
    });

    let d = `M${points[0][0]},${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [px, py] = points[i - 1];
      const [x, y] = points[i];
      const midX = (px + x) / 2;
      d += ` Q${midX},${py - 40} ${x},${y}`;
    }

    svg.innerHTML = `<path class="lace-path" d="${d}"></path>`;
  }

  window.addEventListener('resize', drawLace, { passive: true });
  window.addEventListener('load', drawLace);
  setTimeout(drawLace, 300); // tras el renderizado de imágenes/fuentes
  const laceObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) drawLace(); });
  }, { threshold: 0.3 });
  laceObserver.observe(lace);
})();

/* ------------------------------------------------------------------
   14. ESCENA 10 — LA CAJA (solo la carta)
   Dentro de la caja hay una sola cosa: la carta completa,
   guardada como una hoja que brilla.
------------------------------------------------------------------ */
const cartaCompleta = `No sé si esta carta llegue en el momento correcto, o si simplemente llegue. Pero hay algo que aprendí después de todo este tiempo: hay palabras que no deberían quedarse guardadas por orgullo ni por miedo.

Leí otra vez el correo que me escribiste hace tiempo. Ese donde me decías que era una persona especial para ti, que siempre estarías orgullosa de mí, que querías apoyarme en cada paso y terminabas con un "I LOVE YOU MAN". Lo sigo conservando. Nunca fui capaz de borrarlo, porque cada vez que lo leo recuerdo a la chica que veía algo bueno en mí incluso cuando yo no era capaz de verlo.

Y después volví a escuchar tu audio.
Por primera vez sentí que no solo lo escuchaba... sino que realmente lo entendía.

Entendí que no buscabas un culpable, sino alguien que caminara contigo. Entendí tu miedo a hacer daño, tu miedo a que te lo hicieran a ti. Entendí cuando dijiste que, si algún día empezábamos de nuevo, tenía que ser desde la confianza. Creo que en ese momento yo estaba tan ocupado intentando defenderme que no fui capaz de comprender lo que realmente querías decirme.

Y por eso quiero pedirte perdón.
Perdón por mis errores, por las cosas que callé, por las veces que el orgullo habló más fuerte que mi corazón. No puedo cambiar lo que pasó, pero sí puedo decirte que aprendí de ello.

A veces me sorprendo recordando nuestras tonterías. Como cuando decía alguna obviedad y yo respondía: "Nooo, para nada, eso es completamente inusual", solo para hacerte renegar un ratito. O aquel día en que un pájaro decidió que tu hombro era el lugar perfecto... todavía me río acordándome de tu cara. O aquellos besos rápidos, escondiéndonos para que nadie nos viera, incluso en la iglesia, como si estuviéramos planeando el crimen más grande del siglo. Son recuerdos pequeños, pero para mí significan muchísimo.

También recuerdo cuando me imaginabas sentado en un parque escuchándote hablar de tus prácticas, de tus pacientes, de tus logros. La verdad... yo también imaginé muchas veces un futuro donde seguíamos contándonos todo, celebrando nuestras victorias y sosteniéndonos en los días difíciles.

No sé si Dios todavía tenga escrito un camino para nosotros. No puedo responder eso. Solo sé que sigo pidiéndole que cuide de ti, estés donde estés.

No quiero escribirte para obligarte a volver. El amor no funciona así. Solo quería que supieras que todavía te llevo en mi corazón y que, si algún día la vida nos da otra oportunidad, me gustaría que esta vez fuera como tú lo dijiste: desde cero, con paciencia, con confianza y con la madurez que antes nos faltó.

Y si esa oportunidad nunca llega, quiero que sepas algo que quizá nunca te dije lo suficiente.
Gracias.

Gracias por creer en mí cuando yo no lo hacía. Gracias por impulsarme a seguir mi meta. Gracias por hacerme reír, por hacerme sentir amado y por enseñarme una parte del amor que nunca voy a olvidar.

Tu último mensaje para mí fue: "Dios te bendiga."
Hoy solo puedo responderte de la misma manera.

Que Dios te bendiga siempre, cuide cada paso que des y te permita alcanzar todos los sueños por los que tanto luchas.

Y si algún día, por esas casualidades que solo Dios entiende, vuelves a encontrar este corazón tan bromista, tan sarcástico y tan enamorado de ti... prometo que esta vez lo cuidaré mejor.`;

(function buildMemoryBox() {
  const box = qs('#memoryBox');
  const hint = qs('#boxHint');
  const star = qs('#letterStar');
  const overlay = qs('#letterOverlay');
  const letterBody = qs('#letterBody');
  const closeBtn = qs('#letterClose');

  letterBody.textContent = cartaCompleta;

  function openLetter() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }
  function closeLetter() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }
  closeBtn.addEventListener('click', closeLetter);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeLetter(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLetter(); });

  star.addEventListener('click', openLetter);

  let opened = false;
  box.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    box.classList.add('is-open');
    hint.textContent = 'Dentro solo había una cosa. Tócala.';
    star.hidden = false;
    requestAnimationFrame(() => star.classList.add('is-shown'));
  });
})();

/* ------------------------------------------------------------------
   15. ESCENA FINAL + CIERRE
------------------------------------------------------------------ */
qs('#noRushBtn').addEventListener('click', () => {
  qs('#closing').scrollIntoView({ behavior: 'smooth' });
});

(function buildClosing() {
  const closing = qs('#closing');
  const lines = qsa('.closing-line');
  let started = false;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !started) {
        started = true;
        revealClosing();
      }
    });
  }, { threshold: 0.6 });
  obs.observe(closing);

  async function revealClosing() {
    for (const line of lines) {
      await new Promise(r => setTimeout(r, 900));
      line.classList.add('is-visible');
    }
    await new Promise(r => setTimeout(r, 2200));
    closing.classList.add('is-fading');
  }
})();
