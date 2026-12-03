// Toque navideño de CIAN Robotics: copos de nieve, renos pequeños y la pestaña "Regalos sorpresa".
// Todo se apaga solo al terminar el 25 de diciembre de 2026 (hora de la Ciudad de México):
// después de esa fecha la pestaña se oculta y ya no caen copos, sin tener que tocar el código.
const CIAN_NAVIDAD = {
  fin: '2026-12-26T06:00:00Z',   // 26 dic 00:00 en CDMX
  copos: 14
};

(function () {
  const activa = Date.now() < Date.parse(CIAN_NAVIDAD.fin);

  document.addEventListener('DOMContentLoaded', () => {
    if (!activa) {
      document.querySelectorAll('.nav-regalos').forEach(a => { a.hidden = true; });
      return;
    }
    document.body.classList.add('navidad');

    // Reno pequeño en el encabezado y una fila de renos que cruza el pie de página
    const header = document.querySelector('header');
    if (header) {
      const reno = document.createElement('span');
      reno.className = 'reno-encabezado';
      reno.textContent = '🦌';
      reno.setAttribute('aria-hidden', 'true');
      header.appendChild(reno);
    }
    const footer = document.querySelector('footer');
    if (footer) {
      const renos = document.createElement('span');
      renos.className = 'renos-pie';
      renos.textContent = '🦌🦌🦌🛷';
      renos.setAttribute('aria-hidden', 'true');
      footer.appendChild(renos);
    }

    // Copos de nieve: pocos, pequeños y translúcidos. Nada si el sistema pide menos movimiento.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < CIAN_NAVIDAD.copos; i++) {
      const c = document.createElement('span');
      c.className = 'copo';
      c.textContent = '❄';
      c.setAttribute('aria-hidden', 'true');
      c.style.left = (Math.random() * 100) + 'vw';
      c.style.fontSize = (8 + Math.random() * 8) + 'px';
      c.style.opacity = (0.35 + Math.random() * 0.4).toFixed(2);
      c.style.animationDuration = (10 + Math.random() * 12) + 's';
      c.style.animationDelay = (-Math.random() * 20) + 's';
      document.body.appendChild(c);
    }
  });
})();
