/* Ribelle Proyectos · script.js
   Todo en JS nativo, sin librerías externas.
   El contenido es visible por defecto; aquí solo se añaden mejoras. */

// Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos).
const WHATSAPP_NUMERO = "528121931831";

(function () {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const html = document.documentElement;
  const body = document.body;
  const safe = fn => { try { fn(); } catch (e) { /* una mejora nunca debe romper la página */ } };

  /* ---------- WhatsApp ---------- */
  const waURL = msg => 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(msg);
  function initWA() {
    if (!WHATSAPP_NUMERO) { html.classList.add('sin-wa'); return; }
    $$('[data-wa]').forEach(a => {
      a.href = waURL(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }

  /* ---------- Cargador ---------- */
  let heroListo = false;
  function heroGo() {
    if (heroListo) return;
    heroListo = true;
    html.classList.add('hero-go');
    $$('[data-hero]').forEach(e => e.classList.add('is-in'));
    startRain();
  }
  function cargador() {
    const el = $('#cargador'), num = $('#cargaNum');
    if (!el) { heroGo(); return; }
    body.classList.add('js-cargando');
    const D = reduce ? 500 : 1800;
    const t0 = performance.now();
    let fin = false;
    function end() {
      if (fin) return;
      fin = true;
      el.classList.add('fuera');
      body.classList.remove('js-cargando');
      setTimeout(heroGo, 350);
    }
    function paso(now) {
      const t = clamp((now - t0) / D);
      const v = 1 - Math.pow(1 - t, 3);
      if (num) num.textContent = String(Math.round(v * 100)).padStart(3, '0') + '%';
      if (t < 1) requestAnimationFrame(paso);
      else setTimeout(end, 120);
    }
    requestAnimationFrame(paso);
    setTimeout(end, 2100);          // respaldo duro
    setTimeout(heroGo, 3200);       // respaldo del hero
  }

  /* ---------- Revelado (IntersectionObserver + geometría) ---------- */
  const pend = new Set();
  function show(el) { el.classList.add('is-in'); pend.delete(el); }

  function splitWords(root) {
    let i = 0;
    (function walk(n, extra) {
      Array.from(n.childNodes).forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi' + (extra ? ' ' + extra : '');
            wi.style.setProperty('--i', i++);
            wi.textContent = p; w.appendChild(wi); frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) {
          if (c.hasAttribute('data-whole')) {
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi';
            wi.style.setProperty('--i', i++);
            c.replaceWith(w); wi.appendChild(c); w.appendChild(wi);
          } else if (c.classList.contains('grad') || c.classList.contains('grad-b')) {
            const cls = c.classList.contains('grad') ? 'grad' : 'grad-b';
            c.classList.remove(cls);
            walk(c, cls);
          } else if (c.tagName !== 'BR') walk(c, extra);
        }
      });
    })(root, '');
  }

  function revelado() {
    $$('[data-reveal="words"]').forEach(h => safe(() => splitWords(h)));
    const els = $$('[data-reveal]').filter(e => !e.hasAttribute('data-hero'));
    els.forEach(e => pend.add(e));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
      }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
      els.forEach(e => io.observe(e));
    }
    const geo = () => {
      const vh = innerHeight;
      pend.forEach(e => {
        const r = e.getBoundingClientRect();
        if (r.top < vh * .92 && r.bottom > 0) show(e);
      });
    };
    let t = false;
    const req = () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; geo(); }); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    setTimeout(geo, 2000);
    setTimeout(geo, 3000);
    setTimeout(() => { pend.forEach(show); }, 4000);
    geo();
  }

  /* ---------- Menú móvil ---------- */
  function menu() {
    const b = $('#btnMenu'); if (!b) return;
    const set = o => {
      body.classList.toggle('menu-abierto', o);
      b.setAttribute('aria-expanded', o);
      b.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú');
    };
    b.addEventListener('click', () => set(!body.classList.contains('menu-abierto')));
    $$('#menu a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* ---------- Línea rotatoria ---------- */
  function rotar() {
    const ws = $$('.rot-slot b'); if (ws.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      const a = ws[i]; i = (i + 1) % ws.length; const b = ws[i];
      a.classList.remove('on'); a.classList.add('out');
      b.classList.remove('out'); b.classList.add('on');
      setTimeout(() => a.classList.remove('out'), 700);
    }, 2600);
  }

  /* ---------- Tarjeta 3D del hero ---------- */
  function tilt() {
    const card = $('#heroCard'), t = $('#tilt');
    if (!card || !t || !fine || reduce) return;
    t.classList.add('tilt-js');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (tx - cx) * .1; cy += (ty - cy) * .1;
      t.style.transform = 'rotateY(' + (cx * 20).toFixed(2) + 'deg) rotateX(' + (-cy * 16).toFixed(2) + 'deg)';
      if (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) raf = requestAnimationFrame(loop); else raf = 0;
    };
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5;
      ty = (e.clientY - r.top) / r.height - .5;
      t.style.setProperty('--gx', ((tx + .5) * 100) + '%');
      t.style.setProperty('--gy', ((ty + .5) * 100) + '%');
      const g = $('.glare', t); if (g) { g.style.setProperty('--gx', ((tx + .5) * 100) + '%'); g.style.setProperty('--gy', ((ty + .5) * 100) + '%'); }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    card.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  /* ---------- Lluvia con escudo (canvas) ---------- */
  let rainStart = () => {};
  function startRain() { rainStart(); }
  function lluvia() {
    const cv = $('#lluvia'), hero = $('#inicio'), card = $('#heroCard');
    if (!cv || !hero || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const ANG = 12 * Math.PI / 180, SA = Math.sin(ANG), CA = Math.cos(ANG);
    let W = 0, H = 0, dpr = 1, drops = [], parts = [], glows = [];
    let sh = { cx: 0, cy: 0, rx: 1, ry: 1 };
    let running = false, visible = true, last = 0, started = false, t0 = 0;

    function geom() {
      const hr = hero.getBoundingClientRect(), r = card.getBoundingClientRect();
      sh.cx = r.left - hr.left + r.width / 2;
      sh.cy = r.top - hr.top + r.height * .78;
      sh.rx = Math.max(60, r.width * .6);
      sh.ry = Math.max(60, r.height * .82);
    }
    function mk(initial) {
      const sp = 600 + Math.random() * 500;
      return {
        x: Math.random() * (W + 240) - 120, y: initial ? Math.random() * H : -Math.random() * 80,
        len: 10 + Math.random() * 12, vx: SA * sp, vy: CA * sp, a: .15 + Math.random() * .35, f: null
      };
    }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W > 900 ? 150 : 70;
      while (drops.length < n) drops.push(mk(true));
      drops.length = n;
      geom();
      if (!running) drawStatic();
    }
    function burst(d, x, y) {
      const dx = x - sh.cx, dy = y - sh.cy;
      let nx = dx / (sh.rx * sh.rx), ny = dy / (sh.ry * sh.ry);
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      let tx = -ny, ty = nx;
      if ((dx >= 0 ? 1 : -1) * tx < 0) { tx = -tx; ty = -ty; }
      const n = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const s = 60 + Math.random() * 140, o = 30 + Math.random() * 90;
        parts.push({ x, y, vx: tx * s + nx * o + (Math.random() - .5) * 40, vy: ty * s + ny * o + (Math.random() - .5) * 40, life: 0 });
      }
      if (glows.length < 60) glows.push({ ang: Math.atan2(dy / sh.ry, dx / sh.rx), life: 0 });
    }
    function arc(a0, a1, w, color, blur) {
      ctx.beginPath();
      ctx.ellipse(sh.cx, sh.cy, sh.rx, sh.ry, 0, a0, a1);
      ctx.lineWidth = w; ctx.strokeStyle = color;
      ctx.shadowColor = '#2F8FE8'; ctx.shadowBlur = blur || 0;
      ctx.stroke(); ctx.shadowBlur = 0;
    }
    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      arc(Math.PI, Math.PI * 2, 2, 'rgba(47,143,232,.55)', 12);
    }
    function frame(ts) {
      if (!running) return;
      const dt = Math.min((ts - last) / 1000, .05); last = ts;
      ctx.clearRect(0, 0, W, H);
      // base tenue del escudo
      arc(Math.PI, Math.PI * 2, 1.5, 'rgba(47,143,232,.10)', 0);
      // pulso que recorre el arco cada 5 s
      const ph = ((ts - t0) % 5000) / 1300;
      if (ph < 1) {
        const c = Math.PI + ph * Math.PI;
        arc(Math.max(Math.PI, c - .3), Math.min(Math.PI * 2, c + .3), 3, 'rgba(160,215,255,' + (.9 * Math.sin(ph * Math.PI)).toFixed(2) + ')', 14);
      }
      // gotas
      ctx.lineCap = 'round'; ctx.lineWidth = 1.2;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.x += d.vx * dt; d.y += d.vy * dt;
        const f = Math.pow((d.x - sh.cx) / sh.rx, 2) + Math.pow((d.y - sh.cy) / sh.ry, 2);
        const inside = f < 1 && d.y < sh.cy;
        if (inside) {
          if (d.f !== null && d.f >= 1) burst(d, d.x, d.y);
          drops[i] = mk(false); continue;
        }
        d.f = f;
        if (d.y > H + 30 || d.x > W + 140) { drops[i] = mk(false); continue; }
        ctx.strokeStyle = 'rgba(124,196,255,' + d.a.toFixed(2) + ')';
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - SA * d.len, d.y - CA * d.len); ctx.stroke();
      }
      // partículas
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life += dt;
        if (p.life > .5) { parts.splice(i, 1); continue; }
        p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.fillStyle = 'rgba(160,215,255,' + (.8 * (1 - p.life / .5)).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill();
      }
      // destellos del arco
      for (let i = glows.length - 1; i >= 0; i--) {
        const g = glows[i]; g.life += dt;
        if (g.life > .6) { glows.splice(i, 1); continue; }
        const a = Math.sin(Math.PI * g.life / .6) * .9;
        arc(g.ang - .2, g.ang + .2, 3, 'rgba(47,143,232,' + a.toFixed(2) + ')', 16);
      }
      requestAnimationFrame(frame);
    }
    function run() {
      const want = started && visible && !document.hidden && !reduce;
      if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      else if (!want && running) { running = false; }
      if (!want && !running) safe(drawStatic);
    }
    rainStart = () => { started = true; t0 = performance.now(); geom(); run(); };
    resize();
    addEventListener('resize', resize);
    setTimeout(geom, 1200);
    document.addEventListener('visibilitychange', run);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; run(); }, { threshold: 0 }).observe(hero);
    }
    if (reduce) { started = true; drawStatic(); }
  }

  /* ---------- Bento: foco que sigue al puntero ---------- */
  function bento() {
    $$('.card').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Cursor y botones magnéticos ---------- */
  function punteroFino() {
    if (!fine || reduce) return;
    const cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    body.appendChild(cur);
    let x = 0, y = 0, cx = 0, cy = 0, on = false;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!on) { on = true; cx = x; cy = y; cur.classList.add('vis'); requestAnimationFrame(mover); }
      cur.classList.toggle('hov', !!e.target.closest('a,button,summary,.mue'));
    }, { passive: true });
    document.addEventListener('pointerleave', () => { cur.classList.remove('vis'); on = false; });
    function mover() {
      if (!on) return;
      cx += (x - cx) * .2; cy += (y - cy) * .2;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(mover);
    }
    $$('.magn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.setProperty('--tx', clamp(dx, -1, 1) * 8 + 'px');
        b.style.setProperty('--ty', clamp(dy, -1, 1) * 8 + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ---------- Colores de la casa ---------- */
  function colores() {
    const casa = $('#casa'), barr = $('#barrido'), nom = $('#casaNombre'), cta = $('#colorCta');
    const btns = $$('.mue'); if (!casa || !barr || !btns.length) return;
    let t = 0;
    btns.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      btns.forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      const hex = b.dataset.hex, name = b.dataset.nombre;
      nom.textContent = name;
      if (cta) {
        cta.dataset.wa = 'Hola, quiero cotizar la pintura de mi casa en color ' + name + '.';
        if (WHATSAPP_NUMERO) cta.href = waURL(cta.dataset.wa);
      }
      clearTimeout(t);
      if (reduce) { casa.style.setProperty('--muro', hex); return; }
      barr.classList.remove('va'); barr.style.transition = 'none';
      barr.setAttribute('fill', hex);
      void barr.getBoundingClientRect();
      barr.style.transition = '';
      barr.classList.add('va');
      t = setTimeout(() => {
        casa.style.setProperty('--muro', hex);
        barr.style.transition = 'none'; barr.classList.remove('va');
        void barr.getBoundingClientRect(); barr.style.transition = '';
      }, 580);
    }));
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function formulario() {
    const f = $('#form-contacto'); if (!f) return;
    const ok = $('#formOk');
    const nombre = $('#f-nombre'), tel = $('#f-tel');
    const err = (inp, id, msg) => {
      $('#' + id).textContent = msg;
      inp.closest('.campo').classList.toggle('campo-err', !!msg);
      inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    nombre.addEventListener('input', () => err(nombre, 'e-nombre', ''));
    tel.addEventListener('input', () => err(tel, 'e-tel', ''));
    f.addEventListener('submit', e => {
      e.preventDefault();
      let bien = true;
      if (nombre.value.trim().length < 2) { err(nombre, 'e-nombre', 'Escribe tu nombre para poder atenderte.'); bien = false; }
      const digs = tel.value.replace(/\D/g, '');
      if (tel.value.trim() && digs.length < 8) { err(tel, 'e-tel', 'Revisa tu teléfono: parece incompleto.'); bien = false; }
      if (!bien) { (nombre.value.trim().length < 2 ? nombre : tel).focus(); return; }
      if (!WHATSAPP_NUMERO) return;
      const serv = $('#f-serv').value, msg = $('#f-msg').value.trim();
      let txt = 'Hola, soy ' + nombre.value.trim() + '. Me interesa: ' + serv + '.';
      if (msg) txt += ' ' + msg;
      if (tel.value.trim()) txt += ' Mi teléfono: ' + tel.value.trim() + '.';
      window.open(waURL(txt), '_blank', 'noopener');
      ok.textContent = '¡Listo! Se abrió WhatsApp para enviar tu mensaje.';
    });
  }

  /* ---------- Botón flotante ---------- */
  function flotante() {
    const w = $('#waFlot'); if (!w) return;
    setTimeout(() => w.classList.add('on'), 1500);
    setTimeout(() => w.classList.add('etq'), 4000);
    setTimeout(() => w.classList.remove('etq'), 10000);
  }

  /* ---------- Módulos ligados al scroll ---------- */
  const M = {};

  // Galería horizontal anclada
  M.serv = {
    init() {
      this.pin = $('#servPin'); this.tr = $('#servTrack');
      this.num = $('#servNum'); this.fill = $('#servFill');
      this.pans = $$('.pan', this.tr); this.dist = 0;
      this.layout();
    },
    layout() {
      if (!this.pin) return;
      const on = !reduce && innerWidth >= 900;
      this.pin.classList.toggle('anclado', on);
      this.on = on;
      if (!on) { this.pin.style.height = ''; this.tr.style.transform = ''; this.pans.forEach(p => { const i = $('img', p); if (i) i.style.transform = ''; }); return; }
      this.dist = Math.max(0, this.tr.offsetWidth - innerWidth);
      this.pin.style.height = (this.dist + innerHeight) + 'px';
    },
    update() {
      if (!this.on) return;
      const r = this.pin.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      this.tr.style.transform = 'translate3d(' + (-p * this.dist).toFixed(1) + 'px,0,0)';
      this.pans.forEach(pn => {
        const img = $('img', pn); if (!img) return;
        const b = pn.getBoundingClientRect();
        const off = clamp(((b.left + b.width / 2) - innerWidth / 2) / innerWidth, -1, 1);
        img.style.transform = 'translate3d(' + (off * -6).toFixed(2) + '%,0,0)';
      });
      const n = this.pans.length;
      if (this.num) this.num.textContent = String(Math.min(n, Math.round(p * (n - 1)) + 1)).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      if (this.fill) this.fill.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    }
  };

  // Antes y después
  M.ba = {
    init() {
      this.sec = $('#resultados'); this.st = $('#baStage');
      this.a = $('#baAntes'); this.d = $('#baDespues');
      this.num = $('#baNum'); this.pie = $('#baPie');
      this.layout();
    },
    layout() {
      if (!this.sec) return;
      this.on = !reduce && innerWidth >= 900;
      this.sec.classList.toggle('anclado', this.on);
      if (!this.on) { this.a.style.flexGrow = ''; this.d.style.flexGrow = ''; this.st.style.removeProperty('--a'); this.st.style.removeProperty('--pie'); }
    },
    update() {
      if (!this.on) return;
      const r = this.sec.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const a = easeIO(clamp((p - .3) / .55));
      this.st.style.setProperty('--a', a.toFixed(3));
      this.a.style.flexGrow = (1 - a).toFixed(3);
      this.d.style.flexGrow = (1 + a * 10).toFixed(3);
      const pie = clamp((p - .85) / .12);
      this.st.style.setProperty('--pie', pie.toFixed(3));
      this.pie.classList.toggle('act', pie > .5);
      if (this.num) this.num.textContent = String(Math.round(p * 100)).padStart(3, '0') + '%';
    }
  };

  // Problema: mancha de humedad ligada al scroll
  M.prob = {
    init() {
      this.wrap = $('#probWrap'); this.sec = $('#problema'); this.esc = $('#probEscena');
      this.items = $$('[data-at]', this.sec);
      if (!this.wrap) return;
      if (!reduce) { this.live = true; this.layout(); }
    },
    layout() {
      if (!this.live) return;
      this.wrap.classList.toggle('anclado', innerWidth >= 900);
    },
    update() {
      if (!this.live) return;
      const vh = innerHeight, r = this.wrap.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      let p;
      if (this.wrap.classList.contains('anclado')) p = clamp(-r.top / Math.max(1, r.height - vh));
      else { const e = this.esc.getBoundingClientRect(); p = clamp((vh - e.top) / (vh * .75)); }
      this.wrap.style.setProperty('--p', p.toFixed(3));
      this.items.forEach(it => {
        const at = parseFloat(it.dataset.at);
        it.style.setProperty('--t', clamp((p - at + .05) / .15).toFixed(3));
      });
    }
  };

  // Proceso: línea de tiempo con gota que se vuelve sol
  M.tl = {
    init() {
      this.ol = $('#tl'); if (!this.ol) return;
      this.steps = $$('.tl-step', this.ol);
      this.build();
    },
    build() {
      if (!this.ol || reduce) return;
      const old = $('.tl-svg', this.ol); if (old) old.remove();
      const ns = 'http://www.w3.org/2000/svg';
      const w = this.ol.offsetWidth, h = this.ol.offsetHeight;
      const axis = innerWidth >= 900 ? w / 2 : 21;
      this.ys = this.steps.map(s => s.offsetTop + 30);
      let d = 'M' + axis + ' 0', py = 0, flip = 1;
      this.ys.forEach(y => {
        const s = 14 * flip; flip = -flip;
        d += ' C' + (axis + s) + ' ' + (py + (y - py) / 3) + ' ' + (axis - s) + ' ' + (py + 2 * (y - py) / 3) + ' ' + axis + ' ' + y;
        py = y;
      });
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'tl-svg'); svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = '<defs><linearGradient id="gTl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + h + '"><stop offset="0" stop-color="#2F8FE8"/><stop offset=".6" stop-color="#7CC4FF"/><stop offset="1" stop-color="#F2A93B"/></linearGradient></defs>' +
        '<path class="base" d="' + d + '"/><path class="vivo" d="' + d + '"/>' +
        '<circle class="halo" r="16" fill="#2F8FE8" opacity=".25"/><circle class="gota" r="7" fill="#2F8FE8" stroke="#fff" stroke-width="2"/>';
      this.ol.insertBefore(svg, this.ol.firstChild);
      this.vivo = $('.vivo', svg); this.gota = $('.gota', svg); this.halo = $('.halo', svg);
      this.L = this.vivo.getTotalLength();
      this.vivo.style.strokeDasharray = this.L; this.vivo.style.strokeDashoffset = this.L;
      this.ol.classList.add('tl-on');
      this.update(true);
    },
    update() {
      if (!this.vivo) return;
      const vh = innerHeight, r = this.ol.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = clamp((vh * .65 - r.top) / r.height);
      const len = p * this.L;
      this.vivo.style.strokeDashoffset = (this.L - len).toFixed(1);
      const pt = this.vivo.getPointAtLength(len);
      this.gota.setAttribute('cx', pt.x); this.gota.setAttribute('cy', pt.y);
      this.halo.setAttribute('cx', pt.x); this.halo.setAttribute('cy', pt.y);
      const sol = p > .985;
      this.gota.setAttribute('fill', sol ? '#F2A93B' : '#2F8FE8');
      this.gota.setAttribute('r', sol ? 12 : 7);
      this.halo.setAttribute('fill', sol ? '#F2A93B' : '#2F8FE8');
      this.halo.setAttribute('r', sol ? 28 : 16);
      this.steps.forEach((s, i) => { if (pt.y >= this.ys[i] - 4) s.classList.add('activo'); else s.classList.remove('activo'); });
    }
  };

  // Manifiesto palabra por palabra
  M.man = {
    init() {
      this.el = $('#manifTxt'); if (!this.el || reduce) return;
      this.words = [];
      const self = this;
      (function walk(n, k) {
        Array.from(n.childNodes).forEach(c => {
          if (c.nodeType === 3) {
            const frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(p => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
              const s = document.createElement('span'); s.className = 'mw' + (k ? ' k' : ''); s.textContent = p;
              s.style.opacity = '.15'; self.words.push(s); frag.appendChild(s);
            });
            c.replaceWith(frag);
          } else if (c.nodeType === 1) walk(c, k || c.tagName === 'MARK');
        });
      })(this.el, false);
      this.live = true;
    },
    update() {
      if (!this.live) return;
      const vh = innerHeight, r = this.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .4));
      const N = this.words.length;
      this.words.forEach((w, i) => {
        const t = clamp(p * (N + 6) - i);
        w.style.opacity = (.15 + .85 * t).toFixed(2);
        if (w.classList.contains('k')) w.classList.toggle('on', t > .6);
      });
    }
  };

  // Amanecer: el sol sube con el scroll
  M.sol = {
    init() { this.sec = $('#cotiza'); this.sol = $('#sol'); },
    update() {
      if (!this.sec || reduce) return;
      const vh = innerHeight, r = this.sec.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const s = clamp((vh - r.top) / (r.height * .9));
      this.sec.style.setProperty('--s', s.toFixed(3));
    }
  };

  /* ---------- Bucle principal de scroll ---------- */
  function scrollMaestro() {
    const hdr = $('#hdr'), bar = $('#progreso');
    const secs = $$('[data-tema]');
    let lastY = scrollY, ticking = false;

    function update() {
      ticking = false;
      const y = scrollY, vh = innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      bar.style.transform = 'scaleX(' + clamp(y / max).toFixed(4) + ')';
      // header: ocultar al bajar, mostrar al subir
      if (!body.classList.contains('menu-abierto')) {
        if (y > lastY + 6 && y > 240) hdr.classList.add('oculto');
        else if (y < lastY - 4 || y < 100) hdr.classList.remove('oculto');
      }
      lastY = y;
      // tema del header según la sección que queda debajo
      let tema = 'osc';
      for (const s of secs) {
        const r = s.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) { tema = s.dataset.tema; break; }
      }
      hdr.classList.toggle('claro', tema === 'claro' || tema === 'crema');
      Object.keys(M).forEach(k => safe(() => M[k].update && M[k].update()));
    }
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    let rt;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        safe(() => M.serv.layout()); safe(() => M.ba.layout()); safe(() => M.prob.layout()); safe(() => M.tl.build());
        req();
      }, 120);
    });
    addEventListener('load', () => {
      safe(() => M.serv.layout()); safe(() => M.tl.build());
      req();
      setTimeout(() => { safe(() => M.serv.layout()); safe(() => M.tl.build()); req(); }, 1500);
    });
    update();
  }

  function arriba() {
    const b = $('#btnArriba'); if (!b) return;
    b.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  /* ---------- Arranque ---------- */
  function init() {
    safe(initWA);
    safe(cargador);
    safe(revelado);
    safe(menu);
    safe(rotar);
    safe(tilt);
    safe(lluvia);
    safe(bento);
    safe(punteroFino);
    safe(colores);
    safe(formulario);
    safe(flotante);
    safe(arriba);
    Object.keys(M).forEach(k => safe(() => M[k].init && M[k].init()));
    safe(scrollMaestro);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
