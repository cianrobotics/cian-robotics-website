// Calendario de "Regalos sorpresa": 24 cajas, una por día del 1 al 24 de diciembre de 2026.
// Los regalos abiertos vienen de regalos/publicados.js (window.CIAN_REGALOS), que se actualiza
// un día a la vez: los archivos de los días que faltan todavía no están en el sitio.
(function () {
  const ANIO = 2026;
  const DIAS = 24;
  const t = (clave, valores) => CianIdioma.t(clave, valores);
  const idioma = () => CianIdioma.actual;

  // Medianoche de la Ciudad de México (UTC-6) del día indicado de diciembre
  const apertura = dia => Date.UTC(ANIO, 11, dia, 6);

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

  function tarjetaAbierta(r, esNuevo) {
    const txt = r[idioma()] || r.es;
    const art = crearEl('article', 'dia dia-abierto');
    art.appendChild(crearEl('span', 'dia-num', t('regalos.dia', { n: r.dia })));
    if (esNuevo) art.appendChild(crearEl('span', 'dia-nuevo', t('regalos.nuevo')));
    const img = crearEl('img', 'dia-imagen');
    img.src = r.imagen;
    img.alt = txt.titulo;
    img.loading = 'lazy';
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

  function tarjetaCerrada(dia, esHoy) {
    const art = crearEl('article', 'dia dia-cerrado' + (esHoy ? ' dia-hoy' : ''));
    art.appendChild(crearEl('span', 'dia-num', t('regalos.dia', { n: dia })));
    const caja = crearEl('div', 'caja');
    caja.setAttribute('aria-hidden', 'true');
    art.appendChild(caja);
    art.appendChild(crearEl('p', 'dia-fecha', fecha(dia)));
    // Ya pasó su hora pero aún no se publica (se sube unos minutos después de medianoche)
    art.appendChild(crearEl('p', 'dia-nota', t(esHoy ? 'regalos.envolviendo' : 'regalos.cerrado')));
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

  function dibujar() {
    const cal = document.getElementById('calendario');
    if (!cal) return;
    const publicados = {};
    (window.CIAN_REGALOS || []).forEach(r => { publicados[r.dia] = r; });
    const hoy = diaDeHoy();
    cal.textContent = '';
    for (let d = 1; d <= DIAS; d++) {
      if (publicados[d] && apertura(d) <= Date.now()) cal.appendChild(tarjetaAbierta(publicados[d], d === hoy));
      else cal.appendChild(tarjetaCerrada(d, d <= hoy));
    }
    proximo();
  }

  document.addEventListener('cian:idioma', dibujar);
  document.addEventListener('DOMContentLoaded', () => {
    dibujar();
    setInterval(proximo, 60000);
  });
})();
