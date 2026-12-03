// Calendario de "Regalos sorpresa": 24 cajas, una por día del 1 al 24 de diciembre de 2026.
// Los regalos vienen de regalos/publicados.js (window.CIAN_REGALOS).
// - Días que no han llegado: caja quieta y desaturada.
// - Días que ya llegaron: caja que se mueve; al pasar el mouse aparece "Abrir regalo" y,
//   al abrirla, la caja tiembla, se le vuela la tapa, explota en confeti y sale el regalo.
// - Los regalos ya abiertos se recuerdan en este navegador (localStorage).
(function () {
  const ANIO = 2026;
  const DIAS = 24;
  const CLAVE_ABIERTOS = 'cian-regalos-abiertos';
  const DURACION_ABRIR = 1500;   // ms que dura la animación antes de mostrar el regalo
  const t = (clave, valores) => CianIdioma.t(clave, valores);
  const idioma = () => CianIdioma.actual;
  const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Medianoche de la Ciudad de México (UTC-6) del día indicado de diciembre
  const apertura = dia => Date.UTC(ANIO, 11, dia, 6);

  function leerAbiertos() {
    try { return new Set(JSON.parse(window.localStorage.getItem(CLAVE_ABIERTOS) || '[]')); }
    catch (e) { return new Set(); }
  }
  const abiertos = leerAbiertos();
  function guardarAbierto(dia) {
    abiertos.add(dia);
    try { window.localStorage.setItem(CLAVE_ABIERTOS, JSON.stringify([...abiertos])); } catch (e) { /* sin almacenamiento */ }
  }

  function crearEl(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function fecha(dia) {
    return new Intl.DateTimeFormat(idioma() === 'en' ? 'en-US' : 'es-MX',
      { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(ANIO, 11, dia)));
  }

  function tamano(bytes) {
    return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1e3)) + ' KB';
  }

  function diaDeHoy() {
    const ahora = Date.now();
    let hoy = 0;
    for (let d = 1; d <= DIAS; d++) if (ahora >= apertura(d)) hoy = d;
    return hoy;
  }

  function caja() {
    const c = crearEl('div', 'caja');
    c.setAttribute('aria-hidden', 'true');
    return c;
  }

  // Regalo ya abierto: imagen, descripción y botón de descarga
  function llenarAbierta(art, r, esNuevo, recienAbierto) {
    const txt = r[idioma()] || r.es;
    art.className = 'dia dia-abierto' + (recienAbierto ? ' revelado' : '');
    art.textContent = '';
    art.appendChild(crearEl('span', 'dia-num', t('regalos.dia', { n: r.dia })));
    if (esNuevo) art.appendChild(crearEl('span', 'dia-nuevo', t('regalos.nuevo')));
    const img = crearEl('img', 'dia-imagen');
    img.src = r.imagen;
    img.alt = txt.titulo;
    art.appendChild(img);
    const info = crearEl('div', 'dia-info');
    info.appendChild(crearEl('span', 'dia-tipo', txt.tipo));
    info.appendChild(crearEl('h3', 'dia-titulo', txt.titulo));
    info.appendChild(crearEl('p', 'dia-desc', txt.desc));
    if (txt.credito) info.appendChild(crearEl('p', 'dia-credito', txt.credito));
    const a = crearEl('a', 'btn-descargar', t('regalos.descargar', { tam: tamano(r.bytes) }));
    a.href = r.archivo;
    a.setAttribute('download', '');
    info.appendChild(a);
    art.appendChild(info);
    return art;
  }

  // Explosión de confeti desde el centro de la caja
  function confeti(contenedor) {
    const colores = ['#c8102e', '#f2c14e', '#008080', '#00b1b1', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const p = crearEl('span', 'confeti');
      const ang = (Math.PI * 2 * i) / 26 + Math.random() * 0.4;
      const dist = 70 + Math.random() * 90;
      p.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      p.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 30) + 'px');
      p.style.setProperty('--giro', Math.round(Math.random() * 720 - 360) + 'deg');
      p.style.background = colores[i % colores.length];
      p.setAttribute('aria-hidden', 'true');
      contenedor.appendChild(p);
    }
  }

  // Regalo disponible pero sin abrir: caja que se mueve + botón "Abrir regalo"
  function tarjetaDisponible(r, esNuevo) {
    const art = crearEl('article', 'dia dia-disponible');
    art.appendChild(crearEl('span', 'dia-num', t('regalos.dia', { n: r.dia })));
    if (esNuevo) art.appendChild(crearEl('span', 'dia-nuevo', t('regalos.nuevo')));
    const escena = crearEl('div', 'escena');
    escena.appendChild(caja());
    art.appendChild(escena);
    art.appendChild(crearEl('p', 'dia-fecha', fecha(r.dia)));
    art.appendChild(crearEl('p', 'dia-nota', t('regalos.listo')));
    const btn = crearEl('button', 'btn-abrir', t('regalos.abrir'));
    btn.type = 'button';
    art.appendChild(btn);

    const abrir = () => {
      if (art.classList.contains('abriendo')) return;
      guardarAbierto(r.dia);
      if (sinMovimiento()) { llenarAbierta(art, r, esNuevo, false); return; }
      art.classList.add('abriendo');
      btn.disabled = true;
      setTimeout(() => confeti(escena), 850);
      setTimeout(() => {
        llenarAbierta(art, r, esNuevo, true);
        const boton = art.querySelector('.btn-descargar');
        if (boton) boton.focus({ preventScroll: true });
      }, DURACION_ABRIR);
    };
    btn.addEventListener('click', abrir);
    escena.addEventListener('click', abrir);
    return art;
  }

  // Día que todavía no llega: caja quieta y desaturada
  function tarjetaCerrada(dia, nota) {
    const art = crearEl('article', 'dia dia-cerrado');
    art.appendChild(crearEl('span', 'dia-num', t('regalos.dia', { n: dia })));
    const escena = crearEl('div', 'escena');
    escena.appendChild(caja());
    art.appendChild(escena);
    art.appendChild(crearEl('p', 'dia-fecha', fecha(dia)));
    art.appendChild(crearEl('p', 'dia-nota', t(nota)));
    return art;
  }

  function proximo() {
    const el = document.getElementById('regalos-proximo');
    if (!el) return;
    const ahora = Date.now();
    if (ahora < apertura(1) - 30 * 86400000) { el.hidden = true; return; }
    let siguiente = 0;
    for (let d = 1; d <= DIAS; d++) if (apertura(d) > ahora) { siguiente = d; break; }
    el.hidden = false;
    if (!siguiente) { el.textContent = t('regalos.fin'); return; }
    const min = Math.max(1, Math.ceil((apertura(siguiente) - ahora) / 60000));
    const h = Math.floor(min / 60), m = min % 60;
    el.textContent = t('regalos.proximo', { n: siguiente, h: h, m: m });
  }

  let diaDibujado = -1;
  function dibujar() {
    const cal = document.getElementById('calendario');
    if (!cal) return;
    const publicados = {};
    (window.CIAN_REGALOS || []).forEach(r => { publicados[r.dia] = r; });
    const hoy = diaDeHoy();
    diaDibujado = hoy;
    cal.textContent = '';
    for (let d = 1; d <= DIAS; d++) {
      const r = publicados[d];
      if (r && d <= hoy) {
        cal.appendChild(abiertos.has(d)
          ? llenarAbierta(crearEl('article'), r, d === hoy, false)
          : tarjetaDisponible(r, d === hoy));
      } else {
        cal.appendChild(tarjetaCerrada(d, d <= hoy ? 'regalos.envolviendo' : 'regalos.cerrado'));
      }
    }
    proximo();
  }

  // Al dar la medianoche con la página abierta, la caja del nuevo día se activa sola
  function revisar() {
    if (diaDeHoy() !== diaDibujado) dibujar(); else proximo();
  }

  document.addEventListener('cian:idioma', dibujar);
  document.addEventListener('DOMContentLoaded', () => {
    dibujar();
    setInterval(revisar, 30000);
  });
})();
