/* =========================================
   AYGS SPORT & OTO SHOES — JAVASCRIPT
   Catálogo por secciones (Deportivos / Casuales) con carruseles
   ========================================= */

// ===== 1. CONFIGURACIÓN (edita aquí) =====
const WHATSAPP = "584120741409"; // código de país + número, sin + ni espacios

/* Zapatos de cada sección. Para agregar uno nuevo, copia un bloque { ... }
   y pégalo dentro de la sección que quieras (deportivos o casuales).
   - foto: nombre del archivo de la imagen (si no existe se muestra una silueta) */
const PRODUCTOS = {
  deportivos: [
    {
      nombre: "Deportivo Runner", etiqueta: "Nuevo", foto: "zapato-3.jpg",
      descripcion: "Ligero y cómodo, perfecto para correr o para el día a día.",
      caracteristicas: ["Suela amortiguada", "Malla transpirable", "Tallas 35 – 44"],
      precio: "$45"
    },
    {
      nombre: "Bota Montañera", etiqueta: "Aventura", foto: "montanera.jpg",
      descripcion: "Resistente y con gran agarre para cualquier terreno.",
      caracteristicas: ["Impermeable", "Suela antideslizante", "Tallas 36 – 45"],
      precio: "$85"
    }
  ],
  casuales: [
    {
      nombre: "Air Force Blanco", etiqueta: "Clásico", foto: "nike.jfif",
      descripcion: "Blanco total que combina con todo: un básico para el día a día.",
      caracteristicas: ["Diseño clásico", "Combina con todo", "Consulta tu talla"],
      precio: "Consultar"
    },
    {
      nombre: "Samba", etiqueta: "Urbano", foto: "samba.jfif",
      descripcion: "Estilo retro con suela de goma, cómodo para usar todos los días.",
      caracteristicas: ["Diseño retro", "Suela de goma", "Consulta tu talla"],
      precio: "Consultar"
    },
    {
      nombre: "Mocasín de Cuero", etiqueta: "Formal", foto: "mocasin.jpg",
      descripcion: "Cuero genuino, ideal para la oficina y eventos formales.",
      caracteristicas: ["Cuero genuino", "Cosido a mano", "Tallas 38 – 45"],
      precio: "$70"
    },
    {
      nombre: "Sandalia Playera", etiqueta: "Verano", foto: "playera.jpg",
      descripcion: "Fresca y cómoda para la playa y los días de calor.",
      caracteristicas: ["Secado rápido", "Ultraligera", "Tallas 34 – 44"],
      precio: "$20"
    }
  ]
};

// ===== 2. ELEMENTOS =====
const raiz = document.documentElement;
const cabecera = document.getElementById('cabecera');
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ===== 3. CARRUSELES =====
const carruseles = [];

function crearCarrusel(seccion) {
  const lista = PRODUCTOS[seccion.dataset.categoria] || [];
  const pista = seccion.querySelector('.carrusel-pista');
  const puntosCont = seccion.querySelector('.puntos');
  const actualEl = seccion.querySelector('.actual');
  const total = lista.length;
  const dos = (n) => String(n).padStart(2, '0');

  seccion.querySelector('.total').textContent = dos(total);

  pista.innerHTML = lista.map((p, i) => `
    <article class="diapositiva" aria-label="${esc(p.nombre)}">
      <div class="foto">
        <img src="${esc(p.foto)}" alt="${esc(p.nombre)}" draggable="false" onerror="this.parentElement.classList.add('sin-foto')">
        <svg class="silueta" aria-hidden="true"><use href="#zapato"/></svg>
        <span class="foto-num">${dos(i + 1)}</span>
      </div>
      <div class="ficha">
        <span class="etiqueta">${esc(p.etiqueta)}</span>
        <h3>${esc(p.nombre)}</h3>
        <p>${esc(p.descripcion)}</p>
        <ul class="caracteristicas">${p.caracteristicas.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <div class="ficha-pie">
          <span class="precio">${esc(p.precio)}</span>
          <a class="boton boton-chico" data-whatsapp="Hola, me interesa: ${esc(p.nombre)}" target="_blank" rel="noopener">Pedir</a>
        </div>
      </div>
    </article>`).join('');

  puntosCont.innerHTML = lista.map((p) => `<button class="punto" type="button" aria-label="${esc(p.nombre)}"></button>`).join('');

  const diapositivas = [...pista.children];
  const puntos = [...puntosCont.children];
  let idx = 0;

  function ir(n) {
    idx = ((n % total) + total) % total;
    pista.style.transform = `translateX(${-idx * 100}%)`;
    diapositivas.forEach((d, i) => {
      d.classList.toggle('activa', i === idx);
      d.setAttribute('aria-hidden', i === idx ? 'false' : 'true');
    });
    puntos.forEach((p, i) => p.classList.toggle('activo', i === idx));
    actualEl.textContent = dos(idx + 1);
  }

  seccion.querySelector('.flecha-izq').addEventListener('click', () => ir(idx - 1));
  seccion.querySelector('.flecha-der').addEventListener('click', () => ir(idx + 1));
  puntos.forEach((p, i) => p.addEventListener('click', () => ir(i)));

  // Deslizar con el dedo o arrastrar con el mouse
  const ventana = seccion.querySelector('.carrusel');
  let x0 = null;
  ventana.addEventListener('pointerdown', (e) => { if (!e.target.closest('.flecha, .punto, a')) x0 = e.clientX; });
  window.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) ir(dx < 0 ? idx + 1 : idx - 1);
  });
  window.addEventListener('pointercancel', () => { x0 = null; });

  ir(0);
  const obj = { seccion, ir: (d) => ir(idx + d), visible: 0 };
  carruseles.push(obj);
  return obj;
}

document.querySelectorAll('.cat').forEach(crearCarrusel);

// Cantidad de modelos en las tarjetas del catálogo
document.querySelectorAll('[data-cuenta]').forEach((el) => {
  el.textContent = (PRODUCTOS[el.dataset.cuenta] || []).length;
});

// Teclado: flechas izquierda / derecha en la sección que está a la vista
const vista = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    const c = carruseles.find((k) => k.seccion === e.target);
    if (c) c.visible = e.isIntersecting ? e.intersectionRatio : 0;
  });
}, { threshold: [0, 0.25, 0.5, 0.75, 1] });
carruseles.forEach((c) => vista.observe(c.seccion));

window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const activo = carruseles.reduce((a, b) => (b.visible > (a ? a.visible : 0.3) ? b : a), null);
  if (!activo) return;
  activo.ir(e.key === 'ArrowRight' ? 1 : -1);
  e.preventDefault();
});

// ===== 4. CABECERA =====
function leerScroll() {
  cabecera.classList.toggle('compacta', window.scrollY > 40);
}
window.addEventListener('scroll', leerScroll, { passive: true });

// ===== 4b. MENÚ HAMBURGUESA (celular) =====
const botonMenu = document.getElementById('botonMenu');
const menu = document.getElementById('menu');

function menuAbierto(abrir) {
  menu.classList.toggle('abierto', abrir);
  cabecera.classList.toggle('menu-abierto', abrir);
  botonMenu.setAttribute('aria-expanded', abrir);
  botonMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
}
botonMenu.addEventListener('click', () => menuAbierto(!menu.classList.contains('abierto')));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menuAbierto(false)));
document.addEventListener('click', (e) => { if (!cabecera.contains(e.target)) menuAbierto(false); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') menuAbierto(false); });
window.matchMedia('(min-width: 769px)').addEventListener('change', () => menuAbierto(false));

// ===== 5. MODO CLARO / OSCURO =====
const botonTema = document.getElementById('botonTema');

function aplicarTema(tema) {
  raiz.dataset.tema = tema;
  botonTema.setAttribute('aria-pressed', tema === 'dark');
  botonTema.setAttribute('aria-label', tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  try { localStorage.setItem('tema', tema); } catch (e) {}
}
botonTema.setAttribute('aria-pressed', raiz.dataset.tema === 'dark');
if (raiz.dataset.tema === 'dark') botonTema.setAttribute('aria-label', 'Cambiar a modo claro');
botonTema.addEventListener('click', () => aplicarTema(raiz.dataset.tema === 'dark' ? 'light' : 'dark'));

// ===== 6. ENLACES DE WHATSAPP =====
document.querySelectorAll('[data-whatsapp]').forEach((enlace) => {
  const mensaje = enlace.dataset.whatsapp;
  enlace.href = `https://wa.me/${WHATSAPP}` + (mensaje ? `?text=${encodeURIComponent(mensaje)}` : '');
});

// ===== 7. ANIMACIONES DE APARICIÓN =====
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.revelar').forEach((el) => observador.observe(el));

document.getElementById('anio').textContent = new Date().getFullYear();

// ===== 8. INICIO =====
leerScroll();