// Эко-сумка «Зелёная ферма» на 3D-движке (three.js) — крутится мышью/пальцем, увеличивается колёсиком/двумя пальцами.
// Управление то же, что у прежней упаковки сока (pack3d.js).
// Двумя пальцами на упаковке — увеличить до всего экрана / уменьшить обратно.
// Если 3D не запускается (старый телефон) — Pack3D.init вернёт null и останется простая картинка.
window.Bag3D = {
  init(img, { front, back, onOpen }) {
    if (!window.THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;

    const cv = renderer.domElement; cv.className = 'pack3d-cv';
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.body.appendChild(cv);

    const scene = new THREE.Scene(), FOV = 30;
    const cam = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
    // отражения «светлой комнаты», как у мотоцикла — глянец пакета выглядит настоящим
    if (THREE.RoomEnvironment) scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(), .04).texture;
    scene.add(new THREE.AmbientLight(0xffffff, scene.environment ? .12 : .35));
    const key = new THREE.DirectionalLight(0xffffff, scene.environment ? .55 : .75); key.position.set(-.6, .5, .8); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, .2); rim.position.set(.7, -.1, .5); scene.add(rim);


    // ===== Эко-сумка «Зелёная ферма»: зелёный спанбонд, белые ручки-стропы, внутри серебристая фольга =====
    const maxT = renderer.capabilities.maxTextureSize >= 4096 ? 2048 : 1024;
    const mkTex = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
    const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(h); return c; };
    const GREEN = '#17734a', GREEN_D = '#0f5a38';
    // ткань (спанбонд): мелкие волокна и точки
    const fabric = (x, w, h, base) => {
      x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 90; i++) {
        x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)';
        const a = Math.random() * Math.PI, l = 2 + Math.random() * 7;
        x.save(); x.translate(Math.random() * w, Math.random() * h); x.rotate(a); x.fillRect(-l / 2, -.6, l, 1.2); x.restore();
      }
    };
    // строчка (пунктир) по краю
    const stitch = (x, x1, y1, x2, y2, s, col) => { x.save(); x.strokeStyle = col; x.lineWidth = s * .35; x.setLineDash([s * 1.6, s * 1.1]); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.restore(); };
    // логотип: кольцо, стаканчик с ростком, «Зелёная» и «ФЕРМА»
    const logo = (x, cx, cy, r) => {
      x.save(); x.strokeStyle = x.fillStyle = 'rgba(255,255,255,.96)';
      x.lineWidth = r * .028; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
      x.lineWidth = r * .012; x.beginPath(); x.arc(cx, cy, r * .93, 0, 7); x.stroke();
      // стаканчик с соком и росток
      const gx = cx, gy = cy - r * .5, gw = r * .2, gh = r * .26;
      x.lineWidth = r * .022; x.beginPath(); x.moveTo(gx - gw / 2, gy); x.lineTo(gx - gw * .38, gy + gh); x.lineTo(gx + gw * .38, gy + gh); x.lineTo(gx + gw / 2, gy); x.stroke();
      x.beginPath(); x.moveTo(gx - gw * .45, gy + gh * .35); x.lineTo(gx - gw * .38, gy + gh); x.lineTo(gx + gw * .38, gy + gh); x.lineTo(gx + gw * .45, gy + gh * .35); x.closePath(); x.globalAlpha = .55; x.fill(); x.globalAlpha = 1;
      x.lineWidth = r * .016; x.beginPath(); x.moveTo(gx, gy + gh * .3); x.quadraticCurveTo(gx + r * .01, gy - r * .08, gx - r * .02, gy - r * .17); x.stroke();
      for (const [dx, dy, s] of [[-1, -.1, 1], [1, -.15, .85], [-1, -.2, .7]]) {
        x.beginPath(); const lx = gx - r * .01, ly = gy + r * dy;
        x.ellipse(lx + dx * r * .05, ly - r * .015, r * .055 * s, r * .02 * s, dx * -.5, 0, 7); x.fill();
      }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `italic 700 ${r * .44}px "Playfair Display", Georgia, serif`;
      x.fillText('Зелёная', cx, cy + r * .02, r * 1.66);
      x.font = `700 ${r * .3}px "Playfair Display", Georgia, serif`;
      if (x.letterSpacing !== undefined) x.letterSpacing = r * .05 + 'px';
      x.fillText('ФЕРМА', cx, cy + r * .42, r * 1.4);
      x.lineWidth = r * .014; x.beginPath(); x.moveTo(cx - r * .62, cy + r * .66); x.quadraticCurveTo(cx, cy + r * .58, cx + r * .62, cy + r * .66); x.stroke();
      x.restore();
    };
    const RB = 1.09;                                   // высота корпуса / ширина
    const faceCanvas = cnv(maxT, maxT * RB), sideCanvas = cnv(maxT * .45, maxT * RB);
    const drawFace = () => {
      const c = faceCanvas, x = c.getContext('2d'), w = c.width, h = c.height, s = w / 300;
      fabric(x, w, h, GREEN);
      const gv = x.createLinearGradient(0, 0, 0, h); gv.addColorStop(0, 'rgba(255,255,255,.05)'); gv.addColorStop(.6, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,.16)');
      x.fillStyle = gv; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, h * .045, w, s * .8);                 // подгиб верхнего края
      stitch(x, 0, h * .03, w, h * .03, s, 'rgba(255,255,255,.18)');
      for (const xx of [s * 2.5, w - s * 2.5]) stitch(x, xx, h * .06, xx, h, s, 'rgba(0,0,0,.22)');   // боковые швы
      logo(x, w / 2, h * .56, w * .34);
    };
    const drawSide = () => {
      const c = sideCanvas, x = c.getContext('2d'), w = c.width, h = c.height, s = faceCanvas.width / 300;
      fabric(x, w, h, GREEN);
      const g = x.createLinearGradient(0, 0, w, 0);   // складка-«гармошка» посередине боковины
      g.addColorStop(0, 'rgba(0,0,0,.05)'); g.addColorStop(.46, 'rgba(0,0,0,.22)'); g.addColorStop(.5, 'rgba(0,0,0,.34)'); g.addColorStop(.54, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.05)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      stitch(x, 0, h * .03, w, h * .03, s, 'rgba(255,255,255,.18)');
    };
    const strapCanvas = (() => {
      const c = cnv(64, 512), x = c.getContext('2d');
      x.fillStyle = '#ecebe3'; x.fillRect(0, 0, 64, 512);
      for (let i = 0; i < 64; i += 3) { x.fillStyle = i % 6 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.5)'; x.fillRect(i, 0, 1.3, 512); }   // плетение строп
      for (let j = 0; j < 512; j += 4) { x.fillStyle = 'rgba(0,0,0,.035)'; x.fillRect(0, j, 64, 1); }
      x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 0, 3, 512); x.fillRect(61, 0, 3, 512);
      return c;
    })();
    const tabCanvas = (() => {
      const c = cnv(256, 256), x = c.getContext('2d');
      x.fillStyle = '#ecebe3'; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 256; i += 6) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(i, 0, 2, 256); }
      x.strokeStyle = 'rgba(70,80,70,.55)'; x.lineWidth = 5; x.setLineDash([12, 8]);
      x.strokeRect(26, 26, 204, 204); x.beginPath(); x.moveTo(26, 26); x.lineTo(230, 230); x.moveTo(230, 26); x.lineTo(26, 230); x.stroke();
      return c;
    })();
    const foilCanvas = (() => {   // мятая фольга
      const c = cnv(512, 512), x = c.getContext('2d');
      x.fillStyle = '#b9c0c6'; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 260; i++) {
        const px = Math.random() * 512, py = Math.random() * 512, r = 10 + Math.random() * 46, gr = x.createRadialGradient(px, py, 0, px, py, r);
        const l = Math.random() < .5; gr.addColorStop(0, l ? 'rgba(255,255,255,.28)' : 'rgba(60,70,80,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gr; x.fillRect(px - r, py - r, r * 2, r * 2);
      }
      return c;
    })();
    drawFace(); drawSide();
    const tFace = mkTex(faceCanvas), tSide = mkTex(sideCanvas), tStrap = mkTex(strapCanvas), tTab = mkTex(tabCanvas), tFoil = mkTex(foilCanvas);
    tFoil.wrapS = tFoil.wrapT = THREE.RepeatWrapping;
    // шрифт логотипа догрузился — перерисовать
    if (document.fonts && document.fonts.load) document.fonts.load('italic 700 40px "Playfair Display"').then(() => { drawFace(); tFace.needsUpdate = true; draw = true; }, () => {});
    const cloth = map => new THREE.MeshStandardMaterial({ map, roughness: .86, metalness: 0, envMapIntensity: .7, bumpMap: map, bumpScale: .6 });
    const mFace = cloth(tFace), mSide = cloth(tSide);
    const mBottom = new THREE.MeshStandardMaterial({ color: GREEN_D, roughness: .9, envMapIntensity: .5 });
    const mFoil = new THREE.MeshStandardMaterial({ map: tFoil, bumpMap: tFoil, bumpScale: 1.4, metalness: .85, roughness: .32, envMapIntensity: 1.1, side: THREE.DoubleSide });
    const mStrap = new THREE.MeshStandardMaterial({ map: tStrap, roughness: .8, envMapIntensity: .7, side: THREE.DoubleSide });
    const mTab = new THREE.MeshStandardMaterial({ map: tTab, roughness: .8, envMapIntensity: .7 });
    const MATS = [mFace, mSide, mBottom, mFoil, mStrap, mTab];
    const loadHD = () => {};

    let W = 0, H = 0;
    const group = new THREE.Group(), pouch = new THREE.Group(); group.add(pouch); scene.add(group);
    const BASE_X = .2, BASE_Y = -.5;                    // в покое сумка стоит чуть боком — видно, что она объёмная
    // ручка-стропа: лента вдоль кривой, плоской стороной наружу
    const ribbon = (pts, ww) => {
      const curve = new THREE.CatmullRomCurve3(pts), N = 80, pos = [], uv = [], idx = [];
      const Z = new THREE.Vector3(0, 0, 1);
      for (let i = 0; i <= N; i++) {
        const t = i / N, p = curve.getPoint(t), T = curve.getTangent(t), sd = new THREE.Vector3().crossVectors(T, Z).normalize().multiplyScalar(ww / 2);
        pos.push(p.x - sd.x, p.y - sd.y, p.z, p.x + sd.x, p.y + sd.y, p.z); uv.push(0, t * 6, 1, t * 6);
        if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    tStrap.wrapT = THREE.RepeatWrapping;
    const mkGeo = () => {
      pouch.traverse(o => o.geometry && o.geometry.dispose()); pouch.clear();
      const BW = W, BH = W * RB, D = W * .45, HH = H - BH - H * .01, yb = -H / 2, yt = yb + BH, ym = (yb + yt) / 2;
      // перед и зад — чуть выпуклые, как ткань на полной сумке
      const face = () => {
        const g = new THREE.PlaneGeometry(BW, BH, 24, 24), p = g.attributes.position.array;
        for (let i = 0; i < p.length; i += 3) { const u = p[i] / (BW / 2), v = p[i + 1] / (BH / 2); p[i + 2] = D * .07 * (1 - u * u) * (1 - .6 * v * v) - D * .015 * Math.max(0, v - .85) * 6; }
        g.computeVertexNormals(); return g;
      };
      const add = (geo, mat, x, y, z, rx, ry) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); pouch.add(m); return m; };
      add(face(), mFace, 0, ym, D / 2); add(face(), mFace, 0, ym, -D / 2, 0, Math.PI);
      add(new THREE.PlaneGeometry(D, BH), mSide, BW / 2, ym, 0, 0, Math.PI / 2); add(new THREE.PlaneGeometry(D, BH), mSide, -BW / 2, ym, 0, 0, -Math.PI / 2);
      add(new THREE.PlaneGeometry(BW, D), mBottom, 0, yb, 0, Math.PI / 2);
      // фольга изнутри (видна сверху, когда сумку наклоняют)
      const e = .9;
      add(new THREE.PlaneGeometry(BW - 2 * e, BH), mFoil, 0, ym, D / 2 - e); add(new THREE.PlaneGeometry(BW - 2 * e, BH), mFoil, 0, ym, -D / 2 + e);
      add(new THREE.PlaneGeometry(D - 2 * e, BH), mFoil, BW / 2 - e, ym, 0, 0, Math.PI / 2); add(new THREE.PlaneGeometry(D - 2 * e, BH), mFoil, -BW / 2 + e, ym, 0, 0, Math.PI / 2);
      add(new THREE.PlaneGeometry(BW - 2 * e, D - 2 * e), mFoil, 0, yb + e, 0, -Math.PI / 2);
      // две ручки (спереди и сзади) с квадратными нашивками
      const a = BW * .2, ww = BW * .075, tab = BW * .11, ty = yt - BH * .1;
      for (const sgn of [1, -1]) {
        const z0 = sgn * (D / 2 + D * .036 + 1), lean = -sgn * D * .16;
        const pts = [[-a, ty - tab * .3, 0], [-a, yt, 0], [-a * 1.02, yt + HH * .5, .5], [-a * .7, yt + HH * .9, .85], [0, yt + HH, 1], [a * .7, yt + HH * .9, .85], [a * 1.02, yt + HH * .5, .5], [a, yt, 0], [a, ty - tab * .3, 0]]
          .map(([x, y, l]) => new THREE.Vector3(x, y, z0 + lean * l));
        const h = add(ribbon(pts, ww), mStrap, 0, 0, 0);
        for (const xx of [-a, a]) add(new THREE.PlaneGeometry(tab, tab), mTab, xx, ty, z0 + sgn * .6, 0, sgn > 0 ? 0 : Math.PI);
      }
    };

    // состояние
    let k = 0, rot = 0, lift = 0, tilt = 0, zoom = 1, fade = 1, side = 0, busy = false, anim = null, draw = true;
    // кручение пальцем: ux/uy — повороты от пальца, vx/vy — инерция, kd — надутость от кручения
    let ux = 0, uy = 0, vx = 0, vy = 0, kd = 0, kdT = 0, spinning = false;
    const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, cl = x => Math.max(0, Math.min(1, x));

    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight;
      cam.position.set(0, 0, innerHeight / 2 / Math.tan(FOV * Math.PI / 360)); cam.updateProjectionMatrix(); draw = true; };
    addEventListener('resize', resize); resize();

    let rect = null, panX = 0, panY = 0;
    const zFit = () => rect ? Math.max(innerWidth / rect.width, innerHeight / rect.height) * 1.15 : 1;   // во весь экран
    const zMax = () => zFit() * 3;                                                                       // ещё в 3 раза — читается мелкий текст
    const screenRect = () => {
      const s = zoom, f = cl((s - 1) / Math.max(.01, zFit() - 1));
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      const X = cx + (innerWidth / 2 - cx) * f, Y = cy + (innerHeight / 2 - cy) * f;
      return { x: X + panX, y: Y + panY, w: rect.width * s, h: rect.height * s, bx: X, by: Y };
    };

    const frame = now => {
      requestAnimationFrame(frame);
      if (anim) anim(now);
      const r = img.getBoundingClientRect();
      if (!r.width) return;
      if (!rect || Math.abs(r.width - W) > .5 || Math.abs(r.height - H) > .5) { W = r.width; H = r.height; mkGeo(); }
      if (!rect || r.top !== rect.top || r.left !== rect.left) draw = true;
      rect = r;
      if (!spinning && (Math.abs(vx) > .0005 || Math.abs(vy) > .0005)) { ux += vx; uy += vy; vx *= .94; vy *= .94; draw = true; }
      if (Math.abs(kd - kdT) > .002) { kd += (kdT - kd) * .08; draw = true; }
      if (!draw && !anim) return;
      draw = false;
      const kz = side === 0 ? cl((zoom - 1) / .6) : 0;   // при увеличении пальцами тоже надувается
      const sr = screenRect();
      group.position.set(sr.x - innerWidth / 2, -(sr.y - innerHeight / 2), lift);
      group.scale.setScalar(zoom);
      pouch.rotation.set(BASE_X + tilt - .1 * kz + ux, BASE_Y + rot + .2 * kz + uy, 0);
      MATS.forEach(m => { m.opacity = fade; m.transparent = fade < 1; });
      cv.style.opacity = document.body.classList.contains('mix-on') ? 0 : 1;
      renderer.render(scene, cam);
    };
    img.style.opacity = '0';               // картинка остаётся невидимой — для размеров и нажатий
    requestAnimationFrame(frame);
    new MutationObserver(() => draw = true).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // 1) надувается 1,6 с  2) переворачивается 2,8 с и останавливается пухлым
    const flip = () => {
      const t0 = performance.now(), T1 = 1600, T2 = 2800, ux0 = ux, uy0 = uy; vx = vy = 0;
      anim = now => {
        const t = now - t0, a = ease(cl(t / T1)), p = ease(cl((t - T1) / T2));
        ux = ux0 * (1 - a); uy = uy0 * (1 - a);   // сначала плавно встаёт ровно, потом переворот
        k = a; rot = (-18 * a * (1 - p) + 164 * p) * Math.PI / 180;   // останавливается чуть боком — видно толщину
        lift = 40 * a + 70 * Math.sin(Math.PI * p); tilt = -.14 * a - .3 * Math.sin(Math.PI * p);
        if (t >= T1 + T2) { anim = null; side = 1; busy = false; lift = 40; tilt = -.14; draw = true; }
      };
    };
    const tap = () => {
      if (busy || document.body.classList.contains('mix-on')) return; busy = true;
      if (side === 0) return flip();
      const t0 = performance.now(), z0 = zoom;
      anim = now => {
        const p = cl((now - t0) / 750); fade = 1 - p; zoom = z0 * (1 + .08 * p);
        if (p >= 1) { anim = null; onOpen(); busy = false; draw = true; }
      };
    };
    // закрыли «Состав» или «Купить»: пакет появляется таким, каким его оставили,
    // и медленно (1,8 с) поворачивается лицом и уменьшается до начального вида — без прыжков
    const settle = () => {
      const T = 1800, t0 = performance.now(), PI2 = Math.PI * 2;
      const s0 = { ux: ux - PI2 * Math.round(ux / PI2), uy: uy - PI2 * Math.round(uy / PI2), zoom, kd, k, rot, tilt, lift, fade, px: panX, py: panY };
      vx = vy = 0; kdT = 0; busy = true; side = 0;
      anim = now => {
        const p = ease(cl((now - t0) / T)), q = 1 - p;
        ux = s0.ux * q; uy = s0.uy * q; zoom = 1 + (s0.zoom - 1) * q; kd = s0.kd * q; panX = s0.px * q; panY = s0.py * q;
        k = s0.k * q; rot = s0.rot * q; tilt = s0.tilt * q; lift = s0.lift * q; fade = s0.fade + (1 - s0.fade) * p;
        if (p >= 1) { anim = null; busy = false; ux = uy = kd = k = rot = tilt = lift = panX = panY = 0; zoom = fade = 1; cv.classList.remove('big'); draw = true; }
      };
    };
    let wasOn = false;
    new MutationObserver(() => {
      const on = document.body.classList.contains('mix-on');
      if (wasOn && !on) setTimeout(settle, 250);   // сначала пакет проявляется, потом поворачивается
      wasOn = on;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const reset = () => {};   // возврат делает settle (выше)

    // нажатие: по невидимой картинке, а когда упаковка увеличена — по ней на холсте
    let moved = false;
    // без onOpen пакет не переворачивается по нажатию — его только крутят пальцем
    img.addEventListener('click', () => { if (!moved && onOpen) tap(); });
    cv.addEventListener('click', e => { if (moved || !onOpen) return; const s = screenRect(); if (Math.abs(e.clientX - s.x) < s.w / 2 && Math.abs(e.clientY - s.y) < s.h / 2) tap(); });

    // одним пальцем (или мышью) — крутить упаковку как угодно, с инерцией
    img.style.touchAction = 'none';
    img.draggable = false;                                  // мышью на компьютере: браузер не тащит картинку, пакет крутится
    img.addEventListener('dragstart', e => e.preventDefault());
    const pts = new Map(); let drag = null;
    const down = e => {
      if (document.body.classList.contains('mix-on')) return;
      if (!rect || (e.target.closest && e.target.closest('button, a, input, #mixWrap'))) return;   // кнопки «Состав»/«Купить» работают всегда
      const s = screenRect(); if (Math.abs(e.clientX - s.x) > s.w / 2 || Math.abs(e.clientY - s.y) > s.h / 2) return;
      pts.set(e.pointerId, 1); moved = false;
      if (pts.size === 1 && !anim) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; vx = vy = 0; }
      else drag = null;                                  // второй палец — это уже увеличение
    };
    const move = e => {
      if (!drag || e.pointerId !== drag.id || anim) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; spinning = true; kdT = 1; }
      const now = performance.now(), dt = Math.max(8, now - drag.t);
      const ry = dx * .011, rx = dy * .011;
      uy += ry; ux += rx; vy = ry * 16 / dt; vx = rx * 16 / dt;
      drag.x = e.clientX; drag.y = e.clientY; drag.t = now; draw = true;
    };
    const up = e => {
      pts.delete(e.pointerId);
      if (drag && e.pointerId === drag.id) { if (performance.now() - drag.t > 80) vx = vy = 0; drag = null; spinning = false; }
      if (moved) setTimeout(() => moved = false, 50);
    };
    addEventListener('pointerdown', down);   // холст пропускает нажатия насквозь — ловим палец над пакетом сами
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);

    // двумя пальцами — увеличить / уменьшить и двигать (как фото в галерее); место под пальцами остаётся под пальцами
    const zoomAt = (z, a, mx, my) => {
      zoom = Math.max(1, Math.min(zMax(), z));
      const k = zoom / a.z, s = (panX = panY = 0, screenRect());
      let X = mx + (a.cx - a.mx) * k, Y = my + (a.cy - a.my) * k;
      // пакет не уезжает за край целиком
      const lx = Math.max(0, s.w / 2 - innerWidth * .25), ly = Math.max(0, s.h / 2 - innerHeight * .25);
      X = Math.max(innerWidth / 2 - lx, Math.min(innerWidth / 2 + lx, X)); Y = Math.max(innerHeight / 2 - ly, Math.min(innerHeight / 2 + ly, Y));
      const f = cl((zoom - 1) / .3);                     // у начального размера сдвига нет
      panX = (X - s.bx) * f; panY = (Y - s.by) * f;
      cv.classList.toggle('big', zoom > 1.02); draw = true;
    };
    let pinch = null;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    addEventListener('touchstart', e => {
      if (e.touches.length !== 2 || !rect || document.body.classList.contains('mix-on')) return;
      const s = screenRect(), mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const pad = 40;
      if (Math.abs(mx - s.x) < s.w / 2 + pad && Math.abs(my - s.y) < s.h / 2 + pad) { pinch = { d: dist(e.touches), z: zoom, mx, my, cx: s.x, cy: s.y }; loadHD(); }
    }, { passive: true });
    addEventListener('touchmove', e => {
      if (!pinch || e.touches.length !== 2) return; e.preventDefault();
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      zoomAt(pinch.z * dist(e.touches) / pinch.d, pinch, mx, my);
    }, { passive: false });
    addEventListener('touchend', e => {
      if (!pinch || e.touches.length >= 2) return; pinch = null;
      if (zoom < 1.12) { const t0 = performance.now(), z0 = zoom, p0x = panX, p0y = panY; const prev = anim;   // почти собрали — доводим до места
        if (!prev) anim = now => { const p = cl((now - t0) / 250); zoom = z0 + (1 - z0) * p; panX = p0x * (1 - p); panY = p0y * (1 - p); if (p >= 1) { anim = null; cv.classList.remove('big'); draw = true; } }; }
    });
    // на компьютере — колёсиком мыши над упаковкой
    addEventListener('wheel', e => {
      if (!rect || document.body.classList.contains('mix-on')) return;
      const s = screenRect(); if (Math.abs(e.clientX - s.x) > s.w / 2 || Math.abs(e.clientY - s.y) > s.h / 2) return;
      e.preventDefault(); loadHD(); zoomAt(zoom * (e.deltaY < 0 ? 1.15 : .87), { z: zoom, mx: e.clientX, my: e.clientY, cx: s.x, cy: s.y }, e.clientX, e.clientY);
    }, { passive: false });

    // для фото: preview.html?shot=ux,uy,zoom
    const shot = /[?&]shot=([^&]+)/.exec(location.search);
    if (shot) { const [a, b, z] = shot[1].split(',').map(Number); setTimeout(() => { ux = a; uy = b; kd = kdT = 1; zoom = z || 1; if (zoom > 1.02) cv.classList.add('big'); draw = true; }, 1200); }
    return { reset, st: () => ({ ux: +ux.toFixed(2), uy: +uy.toFixed(2), zoom: +zoom.toFixed(2), anim: !!anim }), view(x, y) { ux = x; uy = y; vx = vy = 0; kd = kdT = 1; draw = true; } };
  }
};
