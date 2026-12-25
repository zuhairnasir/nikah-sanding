/* Gambar bergerak: tiga lapisan (langsir, pengantin, bunga depan) dilukis pada satu kanvas WebGL.
   Gambar biasa kekal di bawah, jadi pengantin tetap nampak jika kanvas gagal. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const kotak = document.getElementById('gambar'), pintu = document.getElementById('pintu');

  /* bahagian lain muncul perlahan bila ditatal */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('ada'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('#kad section:not(#muka)>*:not(.sulur):not(style):not(script)').forEach(e => { e.classList.add('muncul'); io.observe(e); });
  }
  if (!kotak) return;

  const kanvas = document.createElement('canvas');
  kanvas.setAttribute('aria-hidden', 'true');
  const gl = kanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return;
  const VS = `
    attribute vec2 p; varying vec2 uv; uniform float t, jenis;
    const vec2 px = vec2(1080., 928.);
    vec2 pusing(vec2 q, vec2 c, float a){ vec2 d=(q-c)*px; float s=sin(a), k=cos(a); return c+vec2(d.x*k-d.y*s, d.x*s+d.y*k)/px; }
    void main(){
      uv = p; vec2 q = p; float x = p.x, y = p.y;
      if (jenis < .5) {
        float tepi = smoothstep(0., .05, x) * smoothstep(1., .95, x);
        float kain = smoothstep(0., .16, y) * (1. - smoothstep(.36, .56, y));
        q.x += tepi * kain * (.0052*sin(t*.75 + x*9. - y*3.) + .0026*sin(t*1.35 - x*17.));
        float sisi = max(1. - smoothstep(.09, .20, x), smoothstep(.80, .91, x)) * smoothstep(.36, .50, y) * (1. - smoothstep(.84, .95, y));
        q.x += tepi * sisi * .0055*sin(t*1.05 + y*8. + x*14.);
        q.y += sisi * .0035*sin(t*1.35 + x*22.);
      } else if (jenis < 1.5) {
        float l = smoothstep(.485, .545, x);                              /* 0 perempuan, 1 lelaki */
        float h = clamp((.96 - y)/.92, 0., 1.);
        vec2 leher = mix(vec2(.423,.365), vec2(.643,.285), l);
        float kepala = 1. - smoothstep(leher.y - .045, leher.y + .045, y);
        float senget = mix(sin(t*.92), sin(t*.78 + 1.9), l);
        q = pusing(q, leher, radians(mix(2.7, 2.4, l)) * senget * kepala);
        q.x += mix(.0165*sin(t*.80), .0145*sin(t*.72 + .9), l) * h*h;     /* badan beralun */
        float dada = exp(-pow((y - mix(.50,.44,l))/.15, 2.));             /* nafas */
        float nafas = sin(t*1.55 + l*1.4);
        q.y -= .0042*nafas * smoothstep(.12, .72, h);
        q.x += (x - mix(.43,.655,l)) * .020*nafas * dada;
        float kain = (1. - smoothstep(.17, .30, x)) * smoothstep(.42, .72, y) * (1. - .55*smoothstep(.80,.93,y));
        q.x += kain * (.0115*sin(t*1.25 - y*7.) + .0045*sin(t*2.3 - y*13.));  /* selendang */
        vec2 b = (vec2(x,y) - vec2(.440,.600)) * vec2(1.16,1.);
        float jambak = exp(-dot(b,b)/.0068);
        q.x += jambak * .0050*sin(t*1.45 + .6); q.y += jambak * .0030*sin(t*1.9);
        vec2 r = (vec2(x,y) - vec2(.455,.835)) * vec2(1.,.8);
        q.x += exp(-dot(r,r)/.0026) * .0060*sin(t*1.8 + y*16.);              /* reben */
      } else {
        float a = 1. - smoothstep(.88, .985, y);
        q.x += a * .0052*sin(t*1.15 + x*24.);
        q.y += a * .0050*sin(t*1.55 + x*17.);
      }
      gl_Position = vec4(q.x*2. - 1., 1. - q.y*2., 0., 1.);
    }`;
  const FS = `
    precision highp float; varying vec2 uv; uniform sampler2D g; uniform float kelipA, kelipB;
    vec4 kelopak(vec4 c, vec2 e, vec2 r, float cerun, float b, vec3 kulit){
      vec2 d = uv*vec2(1080.,928.) - e; d.y -= d.x*cerun; vec2 n = d/r; float dlm = 1. - smoothstep(.82, 1.05, length(n));
      float garis = -1.05 + 1.65*b + .30*b*(1. - n.x*n.x);
      c.rgb = mix(c.rgb, kulit, dlm * (1. - smoothstep(garis-.06, garis+.06, n.y)) * step(.02, b));
      c.rgb = mix(c.rgb, vec3(.20,.12,.13), dlm * (1. - smoothstep(.10, .24, abs(n.y-garis))) * step(.02, b));
      return c;
    }
    void main(){
      vec4 c = texture2D(g, uv);
      if (kelipA > .02) { c = kelopak(c, vec2(432.1,247.8), vec2(21.5,15.2), .05, kelipA, vec3(1.000,0.933,0.871)); c = kelopak(c, vec2(485.1,256.2), vec2(17.8,14.6), .12, kelipA, vec3(1.000,0.933,0.871)); }
      if (kelipB > .02) { c = kelopak(c, vec2(641.8,164.4), vec2(14.8,9.6), -.15, kelipB, vec3(1.000,0.910,0.812)); c = kelopak(c, vec2(696.1,153.8), vec2(14.8,9.4), -.08, kelipB, vec3(1.000,0.910,0.812)); }
      gl_FragColor = c;
    }`;
  const buat = (j, k) => { const s = gl.createShader(j); gl.shaderSource(s, k); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, buat(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, buat(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr);
  const uT = gl.getUniformLocation(pr, 't'), uJ = gl.getUniformLocation(pr, 'jenis'), uA = gl.getUniformLocation(pr, 'kelipA'), uB = gl.getUniformLocation(pr, 'kelipB');
  const kelip = (t, tiap, mula) => Math.max(0, 1 - Math.max(0, Math.abs((t + mula) % tiap - .11) - .03)/.09);
  const NX = 54, NY = 60, v = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = i/NX, b = j/NY, c = (i+1)/NX, d = (j+1)/NY; v.push(a,b, c,b, a,d, a,d, c,b, c,d); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let lapis = [], raf = 0, nampak = true, lepas = 0, mula = 0;
  const saiz = () => {
    const k = Math.min(2, devicePixelRatio || 1), w = Math.min(1080, Math.round(kotak.clientWidth*k)), h = Math.round(w*928/1080);
    if (w && (kanvas.width !== w || kanvas.height !== h)) { kanvas.width = w; kanvas.height = h; gl.viewport(0, 0, w, h); }
  };
  const lukis = t => {
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uT, t);
    lapis.forEach((x, i) => { gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1f(uJ, i); gl.uniform1f(uA, i === 1 ? kelip(t, 3.9, 1.4) : 0); gl.uniform1f(uB, i === 1 ? kelip(t, 4.8, .5) : 0); gl.drawArrays(gl.TRIANGLES, 0, NX*NY*6); });
  };
  const elok = () => { const p = new Uint8Array(4); gl.readPixels(kanvas.width >> 1, kanvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return p[3] > 200; };
  const pusingan = n => {
    raf = 0; if (!nampak || document.hidden) return;
    if (n - lepas > 15) { lepas = n; if (!mula) mula = n; saiz(); lukis((n - mula)/1000); if (!kanvas.classList.contains('hidup') && elok()) kanvas.classList.add('hidup'); }
    raf = requestAnimationFrame(pusingan);
  };
  const bangun = () => { if (!raf) raf = requestAnimationFrame(pusingan); };
  const muat = u => new Promise((ok, tak) => { const i = new Image(); i.onload = () => ok(i); i.onerror = tak; i.src = u; });
  Promise.all(['latar-2.jpg', 'orang-2.webp', 'bunga-2.webp'].map(muat)).then(g => {
    lapis = g.map(i => {
      const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1])); return x;
    });
    kotak.append(kanvas);
    kanvas.addEventListener('webglcontextlost', () => { kanvas.remove(); nampak = false; });
    new IntersectionObserver(e => { nampak = e[0].isIntersecting; if (nampak) bangun(); }).observe(kotak);
    document.addEventListener('visibilitychange', bangun); addEventListener('pageshow', bangun);
    window.__gerak = t => { saiz(); lukis(t); };
    bangun();
  }).catch(e => console.warn('Gambar statik:', e));
})();
