/* =========================================================
   PIZZA LAMPO – pagina Foto: il giro della pizzeria con Lampino
   - Lampino commenta la foto che stai guardando
   - col mouse le foto si inclinano in 3D e riflettono la luce
   - browser senza animazioni guidate dallo scorrimento: entrata con IntersectionObserver
   - in fondo le foto caricate dall'area riservata (/api/foto, dal nostro indirizzo)
   ========================================================= */
(function () {
  "use strict";
  var piano = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var carte = Array.prototype.slice.call(document.querySelectorAll("[data-f3d]"));
  var fumetto = document.querySelector("[data-giro-fumetto]"), guida = document.querySelector("[data-giro-lampino]");
  var punti = document.querySelector("[data-giro-punti]");

  /* entrata per i browser che non hanno animation-timeline */
  if (!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"))) {
    document.documentElement.classList.add("no-sda");
    var io0 = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io0.unobserve(e.target); } }); }, { threshold: .2 });
    carte.forEach(function (c) { io0.observe(c); });
  }

  /* Lampino parla della foto al centro dello schermo */
  if (punti) carte.forEach(function () { punti.appendChild(document.createElement("i")); });
  var attiva = -1;
  function parla(i) {
    if (i === attiva || !fumetto) return;
    attiva = i;
    fumetto.textContent = carte[i].getAttribute("data-lampino");
    fumetto.classList.remove("parla"); void fumetto.offsetWidth; fumetto.classList.add("parla");
    if (guida) guida.setAttribute("data-lato", i % 2 ? "destra" : "sinistra");
    if (punti) Array.prototype.forEach.call(punti.children, function (p, k) { p.classList.toggle("on", k === i); });
  }
  if (carte.length) {
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (e.isIntersecting) parla(carte.indexOf(e.target)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    carte.forEach(function (c) { io.observe(c); });
  }

  /* inclinazione 3D col mouse (solo con mouse o penna, non col dito) */
  function inclina(el) {
    if (piano) return;
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", ((x - .5) * 16).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((.5 - y) * 12).toFixed(2) + "deg");
      el.style.setProperty("--lx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--ly", (y * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", function () { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  }
  document.querySelectorAll("[data-tilt]").forEach(inclina);

  /* ---------- FOTO 3D: profondità vera con WebGL ----------
     Ogni foto ha una «mappa di profondità» (chiaro = vicino). Muovendo il mouse,
     scorrendo o inclinando il telefono, le parti vicine si spostano più di quelle
     lontane: la foto sembra avere spessore. Senza WebGL resta la foto normale. */
  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
  var FS = "precision mediump float;varying vec2 v;uniform sampler2D f,d;uniform vec2 m;" +
    "void main(){vec2 c=(v-.5)/1.06+.5;float z=texture2D(d,c).r;vec2 o=m*(z-.45)*.045;" +
    "vec4 col=texture2D(f,clamp(c+o,.002,.998));col.rgb*=1.+.06*(z-.5);gl_FragColor=col;}";
  function foto3d(img) {
    var src = img.getAttribute("data-prof"); if (!src || piano) return;
    var cv = document.createElement("canvas"), gl = cv.getContext("webgl", { premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    cv.className = "f3d__canvas"; cv.setAttribute("aria-hidden", "true");
    function sh(t, x) { var o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    function tex(unit, im) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); }
    var prof = new Image(); prof.src = src;
    Promise.all([img.decode ? img.decode() : Promise.resolve(), prof.decode ? prof.decode() : Promise.resolve()]).then(function () {
      try { tex(0, img); tex(1, prof); } catch (e) { return; }
      gl.uniform1i(gl.getUniformLocation(pr, "f"), 0); gl.uniform1i(gl.getUniformLocation(pr, "d"), 1);
      var um = gl.getUniformLocation(pr, "m"), box = img.parentNode, mx = 0, my = 0, tx = 0, ty = 0, vivo = false, sopra = false;
      box.insertBefore(cv, img.nextSibling); box.classList.add("ha-3d");
      function misura() { var r = box.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); gl.viewport(0, 0, cv.width, cv.height); }
      misura(); window.addEventListener("resize", misura);
      box.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var r = box.getBoundingClientRect(); sopra = true; tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; });
      box.addEventListener("pointerleave", function () { sopra = false; });
      function giro(t) {
        if (!vivo) return;
        if (!sopra) { /* senza mouse: si muove piano da sola e con lo scorrimento */
          var r = box.getBoundingClientRect(), sc = ((r.top + r.height / 2) / innerHeight - .5) * 2;
          tx = Math.sin(t / 1900) * .55; ty = Math.max(-1, Math.min(1, -sc * .9)); }
        mx += (tx - mx) * .08; my += (ty - my) * .08;
        gl.uniform2f(um, mx, my); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        requestAnimationFrame(giro);
      }
      new IntersectionObserver(function (l) { var era = vivo; vivo = l[0].isIntersecting; if (vivo && !era) requestAnimationFrame(giro); }).observe(box);
    }).catch(function () {});
  }
  document.querySelectorAll("img[data-prof]").forEach(foto3d);

  /* foto caricate dalla pizzeria */
  var box = document.querySelector("[data-galleria]"), wrap = document.querySelector("[data-bacheca-wrap]");
  if (!box) return;
  fetch("/api/foto").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (l) {
    if (!Array.isArray(l) || !l.length) return;
    l.forEach(function (f) {
      var fig = document.createElement("figure"), t = document.createElement("div"), img = document.createElement("img"), luce = document.createElement("span");
      t.className = "f3d__tilt"; luce.className = "f3d__luce";
      img.loading = "lazy"; img.decoding = "async"; img.alt = f.cap || "Foto di Pizza Lampo";
      img.src = "/api/foto/" + encodeURIComponent(f.id) + "/img?v=" + (f.at || 0);
      if (f.w && f.h) { img.width = f.w; img.height = f.h; }
      t.appendChild(img); t.appendChild(luce); fig.appendChild(t);
      if (f.cap) { var c = document.createElement("figcaption"); c.textContent = f.cap; fig.appendChild(c); }
      box.appendChild(fig); inclina(t);
    });
    wrap.hidden = false;
  });
})();
