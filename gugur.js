/* Kelopak bunga gugur, cahaya halus dan rama-rama di belakang tulisan; pentas bergerak di kiri kanan skrin lebar. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rawak = (a, b) => a + Math.random()*(b - a), TAU = Math.PI*2;
  const warna = [['#fbe3e8','#e7a9b9'], ['#f8d5dd','#d98fa6'], ['#fdf0ee','#ecc3c9'], ['#f3cfd6','#cf8b9f']];
  // kelopak dilukis sekali sahaja, kemudian disalin
  const setem = warna.map(([a, b]) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createLinearGradient(12, 6, 50, 60); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g;
    x.beginPath(); x.moveTo(32, 60); x.bezierCurveTo(4, 44, 6, 12, 26, 5); x.quadraticCurveTo(31, 11, 34, 5); x.bezierCurveTo(58, 12, 60, 44, 32, 60); x.fill();
    x.strokeStyle = 'rgba(160,80,105,.20)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(32, 57); x.quadraticCurveTo(29, 34, 31, 15); x.stroke(); return c;
  });
  const cahaya = (() => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'), g = x.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0, 'rgba(255,238,205,1)'); g.addColorStop(.25, 'rgba(246,205,170,.55)'); g.addColorStop(1, 'rgba(246,205,190,0)'); x.fillStyle = g; x.fillRect(0,0,48,48); return c; })();

  function rama(x, m, t, a) {                                     // rama-rama kecil
    const k = .30 + .70*Math.abs(Math.sin(t*m.kepak + m.f)); x.save(); x.translate(m.x, m.y); x.rotate(m.arah*.32 + .12*Math.sin(t*1.3 + m.f)); x.scale(m.s, m.s); x.globalAlpha = .9*a;
    for (const d of [-1, 1]) { x.save(); x.scale(d*k, 1);
      const g = x.createRadialGradient(3, -2, 1, 8, -4, 15); g.addColorStop(0, '#fff3f2'); g.addColorStop(.55, m.w[0]); g.addColorStop(1, m.w[1]); x.fillStyle = g; x.strokeStyle = 'rgba(122,63,92,.38)'; x.lineWidth = .7;
      x.beginPath(); x.moveTo(.6, -1); x.bezierCurveTo(4, -13, 16, -14, 15, -6); x.bezierCurveTo(14.5, -1, 7, 1.5, .6, .8); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(.6, .8); x.bezierCurveTo(8, 1, 12, 5, 9, 9.5); x.bezierCurveTo(6, 12.5, 2, 8, .6, 2.5); x.fill(); x.stroke(); x.restore(); }
    x.fillStyle = '#7a3f5c'; x.beginPath(); x.ellipse(0, .8, .9, 4.6, 0, 0, TAU); x.fill(); x.restore();
  }

  function pentas(kanvas, padat, had, ramaBil, tengah = 1) {
    // tengah < 1: pudar di belakang tulisan, jelas di tepi
    const jelas = u => { const d = Math.min(1, Math.max(0, (Math.abs(u/W - .5) - .24)/.16)); return tengah + (1 - tengah)*d; };
    const x = kanvas.getContext('2d'); let W = 0, H = 0, K = 1, P = [], C = [], R = [], ysk = scrollY;
    const baharu = (p, atas) => Object.assign(p, { x: rawak(0, W), y: atas ? rawak(-60, -14) : rawak(0, H), s: rawak(.15, .30), v: rawak(15, 31), g: rawak(10, 26), f: rawak(0, TAU), w: rawak(.35, .8), p: rawak(-.9, .9), b: rawak(.7, 1.7), c: setem[Math.random()*4|0], a: rawak(.55, .92) });
    const saiz = () => { const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || (w === W && Math.abs(h - H) < 90 && P.length)) return !!w;
      W = w; H = h; K = Math.min(2, devicePixelRatio || 1); kanvas.width = W*K; kanvas.height = H*K;
      const n = Math.min(had, Math.max(9, Math.round(W*H/padat)));
      P = Array.from({ length: n }, () => baharu({}, false));
      C = Array.from({ length: Math.round(n*.5) }, () => ({ x: rawak(0, W), y: rawak(0, H), r: rawak(3, 8), f: rawak(0, TAU), v: rawak(3, 8) }));
      R = Array.from({ length: ramaBil }, (_, i) => ({ s: rawak(.62, .82), f: i*2.4, kepak: rawak(6, 7.5), w: i % 2 ? ['#ecc4d0','#c98aa2'] : ['#f6d9cf','#dba59b'], x: 0, y: 0, arah: 0 })); return true; };
    return (t, dt) => {
      if (!saiz()) return;
      const dy = Math.max(-60, Math.min(60, scrollY - ysk)); ysk = scrollY;
      x.setTransform(K, 0, 0, K, 0, 0); x.clearRect(0, 0, W, H);
      for (const c of C) { c.y -= c.v*dt + dy*.12; if (c.y < -10) c.y = H + 8; if (c.y > H + 10) c.y = -8; x.globalAlpha = .12 + .55*Math.pow(.5 + .5*Math.sin(t*1.1 + c.f), 2); x.drawImage(cahaya, c.x - c.r + 7*Math.sin(t*.4 + c.f), c.y - c.r, c.r*2, c.r*2); }
      for (const p of P) {
        p.y += p.v*dt - dy*.28; p.x += p.g*Math.cos(t*p.w + p.f)*dt + 4*dt;
        if (p.y > H + 20 || p.x > W + 24) baharu(p, true); else if (p.y < -70) p.y = H + 10;
        x.save(); x.translate(p.x, p.y); x.rotate(p.f + t*p.p*.8); x.scale(p.s, p.s*(.35 + .65*Math.abs(Math.sin(t*p.b + p.f)))); x.globalAlpha = p.a*jelas(p.x); x.drawImage(p.c, -32, -32); x.restore();
      }
      for (const m of R) {                                      // terbang berkeliling, lebih kerap di tepi
        const u = t*.16 + m.f, nx = W*(.5 + .43*Math.sin(u) + .04*Math.sin(u*3.7)), ny = H*(.46 + .30*Math.sin(u*1.43 + m.f) + .035*Math.sin(u*6.1));
        m.arah += (Math.max(-1, Math.min(1, (nx - m.x)*.9)) - m.arah)*.05; m.x = nx; m.y = ny; rama(x, m, t, Math.max(.4, jelas(m.x)));
      }
      x.globalAlpha = 1;
    };
  }

  const senarai = [], tambah = (induk, kelas, ...a) => { const k = document.createElement('canvas'); k.className = kelas; k.setAttribute('aria-hidden', 'true'); induk.append(k); senarai.push([k, pentas(k, ...a)]); };
  const dalam = document.getElementById('gugur'), sisi = document.getElementById('sisi');
  if (dalam) tambah(dalam, 'gugur', 17000, 22, 2, .26);
  if (sisi) tambah(sisi, 'gugur', 30000, 46, 4);
  if (dalam && 'IntersectionObserver' in window) { senarai[0][2] = false; new IntersectionObserver(e => senarai[0][2] = e[0].isIntersecting).observe(dalam); }
  let lepas = 0;
  const pusing = n => { requestAnimationFrame(pusing); if (document.hidden || n - lepas < 15) return; const dt = Math.min(.05, (n - lepas)/1000); lepas = n; for (const s of senarai) if (s[2] !== false) s[1](n/1000, dt); };
  requestAnimationFrame(pusing);
})();
