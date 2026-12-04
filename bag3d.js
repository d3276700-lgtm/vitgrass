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
    // мягкий «студийный» свет: тёплый основной сбоку-сверху (даёт тени), холодный контровой, небо/пол
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.add(new THREE.HemisphereLight(0xf4fff6, 0x1d2a22, scene.environment ? .35 : .7));
    const key = new THREE.DirectionalLight(0xfff3e2, scene.environment ? 1.5 : 1.9); scene.add(key, key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4;
    const KEY_DIR = new THREE.Vector3(-.55, .75, .7).normalize();
    const rim = new THREE.DirectionalLight(0xd8ecff, .45); rim.position.set(.8, .2, -.6); scene.add(rim);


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
    const cloth = map => new THREE.MeshStandardMaterial({ map, roughness: .9, metalness: 0, envMapIntensity: .55, bumpMap: map, bumpScale: .5 });
    const mFace = cloth(tFace), mSide = cloth(tSide);
    const mBottom = new THREE.MeshStandardMaterial({ color: '#0b3f27', roughness: .95, envMapIntensity: .25 });
    // фольга — изнанка тех же стенок (видна, когда смотришь внутрь)
    const mFoil = new THREE.MeshStandardMaterial({ map: tSide, color: '#10241a', roughness: 1, metalness: 0, envMapIntensity: 0, side: THREE.BackSide });   // изнанка — та же зелёная ткань, без белой фольги (04.12, владелец)
    const mFill = new THREE.MeshStandardMaterial({ color: '#0d1f14', roughness: 1, metalness: 0 });
    const mStrap = new THREE.MeshStandardMaterial({ map: tStrap, roughness: .8, envMapIntensity: .6, side: THREE.DoubleSide });
    const mTab = new THREE.MeshStandardMaterial({ map: tTab, roughness: .8, envMapIntensity: .6 });

    // ===== упаковки с замороженными кубиками сока: витграсс (зелёные) и имбирь (жёлтые) =====
    // иней на кубиках: светлые крапинки и мелкие неровности
    const frostCanvas = (() => {
      const c = cnv(256, 256), x = c.getContext('2d');
      x.fillStyle = '#d4d4d4'; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 700; i++) {
        const r = .6 + Math.random() * 2.4; x.fillStyle = Math.random() < .55 ? `rgba(255,255,255,${.25 + Math.random() * .5})` : `rgba(90,90,90,${.06 + Math.random() * .12})`;
        x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); x.fill();
      }
      return c;
    })();
    // плёнка вакуумной упаковки: мятые блики
    const crinkleCanvas = (() => {
      const c = cnv(512, 512), x = c.getContext('2d');
      x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 160; i++) {
        x.strokeStyle = Math.random() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)'; x.lineWidth = 1 + Math.random() * 3;
        x.beginPath(); let px = Math.random() * 512, py = Math.random() * 512; x.moveTo(px, py);
        for (let j = 0; j < 4; j++) { px += (Math.random() - .5) * 120; py += (Math.random() - .5) * 120; x.lineTo(px, py); }
        x.stroke();
      }
      return c;
    })();
    // запаянный шов сверху упаковки: рифлёная полоса и надпись
    const sealCanvas = (txt, col) => {
      const c = cnv(512, 128), x = c.getContext('2d');
      x.fillStyle = 'rgba(245,248,246,.92)'; x.fillRect(0, 0, 512, 128);
      for (let i = 0; i < 512; i += 7) { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(i, 0, 2.5, 30); x.fillRect(i, 98, 2.5, 30); }
      x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `italic 700 46px "Playfair Display", Georgia, serif`; x.fillText(txt, 256, 64, 470);
      return c;
    };
    const tFrost = mkTex(frostCanvas), tCrinkle = mkTex(crinkleCanvas);
    // иней для шариков: почти белый фон с редкими тёмными точками, чтобы цвет шарика не тускнел
    const tFrostB = mkTex((() => { const c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = '#ededed'; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 500; i++) { x.fillStyle = Math.random() < .6 ? `rgba(255,255,255,${.3 + Math.random() * .5})` : `rgba(80,80,80,${.05 + Math.random() * .1})`;
        x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, .6 + Math.random() * 2, 0, 7); x.fill(); } return c; })());
    tFrost.encoding = tCrinkle.encoding = THREE.LinearEncoding;
    // прозрачный пакет для льда (как на фото «Зелёной фермы»): плёнка облегает шарики, между ними — сварные перемычки
    const mFilm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .05, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .1,
      envMapIntensity: .8, bumpMap: tCrinkle, bumpScale: .9, depthWrite: false, side: THREE.DoubleSide });
    // цвета шариков взяты с фото: витграсс — тёмно-зелёный, имбирь — бледно-жёлтый
    const PACKS = [
      { col: '#1d4a10', name: 'Витграсс', ink: '#2c6a1a' },
      { col: '#e8c447', name: 'Имбирь', ink: '#a8730c' },
    ];
    const seals = PACKS.map(p => { const t = mkTex(sealCanvas(p.name, p.ink)); return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .35, envMapIntensity: 1, side: THREE.DoubleSide }); });
    // кубик сока: немного разный оттенок у каждого, как у настоящих замороженных кубиков
    const cubeMats = PACKS.map(p => [0, 1, 2, 3].map(() => {
      const c = new THREE.Color(p.col), hsl = {}; c.getHSL(hsl);
      c.setHSL(hsl.h + (Math.random() - .5) * .02, Math.min(1, hsl.s * (1 + Math.random() * .1)), hsl.l * (.85 + Math.random() * .2));
      // замороженный шарик: матовый иней + лёгкое «свечение изнутри», как у льда на свету
      return new THREE.MeshPhysicalMaterial({ color: c, map: tFrostB, bumpScale: .6, roughness: .62, clearcoat: .25, clearcoatRoughness: .5,
        envMapIntensity: .55, emissive: c.clone().multiplyScalar(.05), bumpMap: tFrost });
    }));
    // фото упаковок с прозрачным фоном; кубики объёмные — рельеф по карте высот (zf-*-h.png), свет даёт тени между кубиками
    const litPhoto = (f, opts) => { const t = new THREE.TextureLoader().load(f + '?v=1', () => { draw = true; });
      t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return new THREE.MeshStandardMaterial(Object.assign({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .5,
        color: 0xa0a0a0, roughness: .45, metalness: 0, envMapIntensity: .5, toneMapped: false }, opts)); };
    const mPhoto = ['zf-green-flat', 'zf-ginger-flat'].map((f, i) => {
      const m = litPhoto(f + '-trim.webp', { transparent: true, alphaTest: .3, side: THREE.DoubleSide, depthWrite: true });
      m.userData.keepT = true;
      const img = new Image(); img.onload = () => {
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data;
        const v = new Float32Array(c.width * c.height); for (let k = 0; k < v.length; k++) v[k] = d[k * 4] / 255;
        m.userData.hm = { w: c.width, h: c.height, v }; if (W > 1) mkGeo(); draw = true;
      };
      img.src = ['zf-green-h.png', 'zf-ginger-h.png'][i] + '?v=2'; return m; });
    // баночки с капсулами: этикетка — настоящее фото (zf-jar1/2.webp), объёмные — со светом и бликом
    const mJar = ['zf-jar1.webp', 'zf-jar2.webp'].map(f => litPhoto(f, { roughness: .3, emissiveIntensity: .45, color: 0xb8b8b8 }));
    const mCap = new THREE.MeshStandardMaterial({ color: '#f2f2ef', roughness: .35, envMapIntensity: .6 });
    // пачка кубиков (витграсс g / имбирь j) — объёмная коробочка: широкие грани, боковые, торцы
    // пачка как в жизни: круглые кубики в прозрачной плёнке, перевязана верёвкой, зелёная бирка (фото владельца 04.12)
    const mCube = ['g', 'j'].map(k => { const t = new THREE.TextureLoader().load('zf-cube-' + k + '.webp?v=2', () => { draw = true; });
      t.encoding = THREE.sRGBEncoding; return new THREE.MeshStandardMaterial({ map: t, roughness: .6, metalness: 0, envMapIntensity: .3 }); });
    const mWrap = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .13, roughness: .1, metalness: 0, envMapIntensity: 2, depthWrite: false, side: THREE.DoubleSide });
    const mTwine = new THREE.MeshStandardMaterial({ color: '#b08d5a', roughness: .9, metalness: 0 });
    const mTag = ['ВИТГРАСС', 'ИМБИРЬ'].map(txt => { const c = cnv(256, 150), x = c.getContext('2d');
      x.fillStyle = '#2f8f3a'; x.beginPath(); x.ellipse(128, 75, 124, 72, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 78);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, roughness: .6, side: THREE.DoubleSide }); });
    const mPack = [...mCube, mWrap, mTwine, ...mTag];
    const MATS = [...mPack, mFace, mSide, mBottom, mFoil, mFill, mStrap, mTab, mFilm, ...seals, ...cubeMats.flat(), ...mPhoto, ...mJar, mCap];
    MATS.forEach(m => m.userData.op = m.opacity);
    const loadHD = () => {};
    // кубик со скруглёнными рёбрами
    const roundBox = (w, h, d, r, s = 5) => {
      const g = new THREE.BoxGeometry(w, h, d, s, s, s), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3();
      const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        q.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z)));
        v.sub(q).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
      }
      return g;
    };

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
    // случайные «фазы» складок — одинаковые при каждой перестройке
    const PH = Array.from({ length: 8 }, () => Math.random() * 6.28);
    const mkGeo = () => {
      if (!(W > 1 && H > 1)) return;
      pouch.traverse(o => o.geometry && o.geometry.dispose()); pouch.clear();
      const BW = W, BH = W * RB, D = W * .45, HH = H - BH - H * .01, yb = -H / 2, yt = yb + BH, ym = (yb + yt) / 2;
      const a = BW * .2, ty = yt - BH * .1;              // где пришиты ручки
      const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); pouch.add(m); return m; };
      // стенка снаружи — ткань, изнутри — фольга; стенки отбрасывают тень внутрь сумки
      const wall = (geo, mat, x, y, z, rx, ry) => {
        const o = add(geo, mat, x, y, z, rx, ry); o.castShadow = true;
        const f = add(geo, mFoil, x, y, z, rx, ry); f.receiveShadow = true;
      };
      // перед/зад: ткань выпирает от содержимого, у верха провисает, от ручек идут складки
      const ridge = (px, py, x1, y1, x2, y2, w) => {
        const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
        const d = Math.hypot(px - x1 - t * dx, py - y1 - t * dy); return Math.exp(-((d / w) ** 2)) * (1 - t);
      };
      const face = flip => {
        const g = new THREE.PlaneGeometry(BW, BH, 60, 60), p = g.attributes.position.array, ph = flip ? 4 : 0;
        for (let i = 0; i < p.length; i += 3) {
          const X = p[i], Y = p[i + 1], u = X / (BW / 2), v = Y / (BH / 2), top = Math.max(0, (v - .55) / .45);
          let z = D * .24 * (1 - u * u) * (1 - .35 * v * v);                                    // выпуклость
          z -= D * .01 * top * top * (1 - Math.abs(u) ** 1.5);                                // провис между ручками
          for (const s of [-1, 1]) {                                                         // складки от нашивок ручек вниз-наружу
            const hx = s * a, hy = ty - ym;
            z += D * .045 * ridge(X, Y, hx, hy, hx + s * BW * .2, hy - BH * .45, BW * .035);
            z -= D * .03 * ridge(X, Y, hx + s * BW * .05, hy, hx + s * BW * .32, hy - BH * .32, BW * .03);
          }
          z += D * .012 * Math.sin(u * 3.1 + PH[ph]) * Math.sin(v * 2.4 + PH[ph + 1]) + D * .006 * Math.sin(u * 7.3 + v * 3 + PH[ph + 2]);
          p[i + 2] = z * (1 - Math.abs(u) ** 6) * Math.min(1, (v + 1) / .25);   // к швам и дну — ровно, без щели                                              // к боковым швам — ровно
        }
        g.computeVertexNormals(); return g;
      };
      wall(face(false), mFace, 0, ym, D / 2); wall(face(true), mFace, 0, ym, -D / 2, 0, Math.PI);
      // боковины-«гармошки»: посередине складка уходит внутрь, сильнее к верху
      const sideGeo = () => {
        const g = new THREE.PlaneGeometry(D, BH, 20, 40), p = g.attributes.position.array;
        for (let i = 0; i < p.length; i += 3) {
          const u = p[i] / (D / 2), v = (p[i + 1] / (BH / 2) + 1) / 2;
          p[i + 2] = BW * .055 * (1 - u * u) * Math.sin(Math.min(1, v * 1.6) * Math.PI / 2);   // боковина распирается наружу
        }
        g.computeVertexNormals(); return g;
      };
      wall(sideGeo(), mSide, BW / 2, ym, 0, 0, Math.PI / 2); wall(sideGeo(), mSide, -BW / 2, ym, 0, 0, -Math.PI / 2);
      add(new THREE.BoxGeometry(BW - 1, BW * .02, D - 1), mBottom, 0, yb + BW * .014, 0);
      // дно как у настоящей сумки (04.12, владелец): ткань со сгибами — шов посередине и косые складки к углам
      const btm = (() => {
        const g = new THREE.PlaneGeometry(BW, D, 90, 36), p = g.attributes.position.array, hx = BW / 2 - D / 2;
        const ln = (px, py, x1, y1, x2, y2, w) => {
          const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
          return Math.exp(-((Math.hypot(px - x1 - t * dx, py - y1 - t * dy) / w) ** 2));
        };
        for (let i = 0; i < p.length; i += 3) {
          const X = p[i], Y = p[i + 1], ex = 1 - (Math.abs(X) / (BW / 2)) ** 8, ey = 1 - (Math.abs(Y) / (D / 2)) ** 8;
          let z = -D * .025 * ln(X, Y, -hx, 0, hx, 0, D * .025);                                  // шов посередине — вдавлен
          for (const sx of [-1, 1]) for (const sy of [-1, 1])
            z += D * .018 * ln(X, Y, sx * BW / 2, sy * D / 2, sx * hx, 0, D * .03);                 // косые складки к углам
          z += D * .006 * Math.sin(X / BW * 9 + 1.3) * Math.sin(Y / D * 5 + .4);                  // лёгкая мятость
          p[i + 2] = z * ex * ey;
        }
        g.computeVertexNormals(); return g;
      })();
      add(btm, mSide, 0, yb - BW * .002, 0, Math.PI / 2);   // плотное дно (закрывает нижние кромки)
      add(new THREE.PlaneGeometry(BW - 2, D - 2), mFoil, 0, yb + BW * .022, 0, Math.PI / 2).receiveShadow = true;   // дно изнутри
      // упаковки — НАСТОЯЩИЕ фото «Зелёной фермы» (вырезаны от фона, 04.12): горкой лежат в сумке и выглядывают сверху
      const photo = (mat, asp, w, x, y, z, rx, rz) => {
        const hm = mat.userData.hm, nx = hm ? 200 : 1, ny = hm ? Math.round(200 * asp) : 1, g = new THREE.PlaneGeometry(w, w * asp, nx, ny);
        if (hm) {                                              // рельеф: кубики выпирают из плёнки
          const p = g.attributes.position, uv = g.attributes.uv;
          for (let i = 0; i < p.count; i++) {
            const px = Math.min(hm.w - 1, Math.round(uv.getX(i) * (hm.w - 1))), py = Math.min(hm.h - 1, Math.round((1 - uv.getY(i)) * (hm.h - 1)));
            p.setZ(i, hm.v[py * hm.w + px] * w * .08);
          }
          g.computeVertexNormals();
        }
        const m = new THREE.Mesh(g, mat); m.receiveShadow = !!hm;
        m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.renderOrder = 1; pouch.add(m); return m;
      };
      // сумка набита в три слоя, как на фото-образце (04.12, владелец): внизу два слоя упаковок горизонтально,
      // вдоль стенок вплотную стоят упаковки боком (часть — стоймя), в середину насыпаны баночки; стенки распирает
      const lay = (mat, asp, w, x, y, z, t, rz) => photo(mat, asp, w, x, y, z, -Math.PI / 2 + t, rz);
      // упаковка у стенки: ry — куда смотрит (0 — у задней, PI — у передней, ±PI/2 — у боковин); rz≈PI/2 — стоймя
      const edge = (mat, asp, w, cx, cz, bot, ry, lean, rz) => {
        const h = w * asp, vh = Math.abs(Math.cos(rz)) * h + Math.abs(Math.sin(rz)) * w, m = photo(mat, asp, w, 0, 0, 0, 0, 0);
        m.rotation.order = 'YXZ'; m.rotation.set(-lean, ry, rz);
        const o = vh / 2 * Math.sin(lean);
        m.position.set(cx - Math.sin(ry) * o, bot + vh / 2 * Math.cos(lean), cz - Math.cos(ry) * o);
      };
      // как в жизни (фото владельца 04.12): упаковка — толстая пачка кубиков ~28×10×7 см; в сумке 6 пачек стоймя
      // вплотную, в два ряда по 3 (витграсс и имбирь вперемешку), сверху насыпаны баночки (банка ~ треть пачки)
      const PL = BW * .8, PW = BW * .3, PT = BW * .2;
      const cubeGeo = new THREE.SphereGeometry(1, 20, 14), twGeo = new THREE.TorusGeometry(1, .03, 6, 48);
      const pack = (k, x, z, top, ry, lean, roll) => {
        const grp = new THREE.Group(), c = PW / 3, im = new THREE.InstancedMesh(cubeGeo, mCube[k], 48), o = new THREE.Object3D();
        let q = 0;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) for (let l = 0; l < 2; l++) {   // 3×8 кубиков, 2 слоя
          const rr = c * (.56 + .04 * Math.sin(i * 7.1 + j * 3.3 + l * 5.7 + k * 2.3 + x));
          o.position.set((i - 1) * c, (j - 3.5) * c, (l - .5) * c); o.scale.set(rr, rr * .96, rr * .86);
          o.rotation.set(i + j * .7, j * 1.7 + l, l * 2.1 + i); o.updateMatrix(); im.setMatrixAt(q++, o.matrix);
        }
        im.castShadow = im.receiveShadow = true; grp.add(im);
        const film = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mWrap); film.scale.set(PW * .62, PL * .54, PT * .66); grp.add(film);
        [.44, .1].forEach(f => { const tw = new THREE.Mesh(twGeo, mTwine); tw.rotation.x = Math.PI / 2;      // верёвка
          tw.scale.set(PW * .53, PT * .6, BW * .12); tw.position.y = PL * f; grp.add(tw); });
        const tag = new THREE.Mesh(new THREE.PlaneGeometry(PW * .62, PW * .36), mTag[k]);                    // бирка
        tag.position.set(PW * .1, PL * .5 + c * .45, 0); tag.rotation.set(-1.35, 0, .5 - k); grp.add(tag);
        grp.rotation.set(lean, ry, roll); grp.position.set(x, top - PL / 2, z); pouch.add(grp);
      };
      pack(0, -BW * .31, -BW * .11, yt + BW * 0.07, .04, -.04, .03);   // задний ряд
      pack(1, 0, -BW * .115, yt + BW * 0.11, -.03, -.03, -.02);
      pack(0, BW * .31, -BW * .11, yt + BW * 0.05, .05, -.05, -.04);
      pack(1, -BW * .31, BW * .11, yt + BW * 0.04, -.05, .05, -.03);    // передний ряд
      pack(0, 0, BW * .115, yt + BW * 0.08, .03, .04, .02);
      pack(1, BW * .31, BW * .11, yt + BW * 0.06, -.04, .05, .04);
      const r = BW * .09, floorY = yt - BW * .5;
      const jar = (mat, asp, x, y, z, ry, rz) => {
        const h = r * 2 * asp, g = new THREE.CylinderGeometry(r, r, h, 40, 1, true), uv = g.attributes.uv, n = 40;
        for (let i = 0; i < uv.count; i++) {                   // фото — на переднюю половину, сзади — край этикетки (белый)
          const th = (i % (n + 1)) / n * Math.PI * 2, sn = Math.sin(th);
          uv.setX(i, Math.cos(th) > 0 ? .5 + .49 * sn : (sn > 0 ? .985 : .015));
        }
        if (Math.abs(rz) > 1) g.rotateY(Math.PI / 2);                     // лёжа — этикеткой вверх
        const j = new THREE.Group(); pouch.add(j);
        const body = new THREE.Mesh(g, mat); body.position.y = h / 2; j.add(body);
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(r * .86, r, r * .16, 40), mCap); sh.position.y = h + r * .08; j.add(sh);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * .88, r * .88, r * .5, 40), mCap); cap.position.y = h + r * .41; j.add(cap);
        const bot = new THREE.Mesh(new THREE.CircleGeometry(r, 40), mCap); bot.rotation.x = Math.PI / 2; j.add(bot);
        body.castShadow = cap.castShadow = true;
        j.position.set(x, y, z); j.rotation.set(0, ry, rz);
      };
      // горка баночек лёжа между упаковками (x, y, z — центр банки в долях ширины сумки)
      const heap = (k, cx, cy, cz, ry, tilt) => {
        const asp = k ? 1.139 : 1.264, h = r * 2 * asp, x = BW * cx, z = BW * cz, y = yt + BW * cy;
        jar(mJar[k], asp, x + Math.cos(ry) * h / 2, y, z - Math.sin(ry) * h / 2, ry, Math.PI / 2 + tilt);
      };
      heap(0, -.3, .17, -.06, .25, .05); heap(1, -.1, .16, .07, -.3, -.04); heap(0, .1, .17, -.07, .4, .06); heap(1, .3, .16, .06, -.2, -.05);
      heap(1, -.2, .29, .01, -.5, .08); heap(0, .02, .3, -.02, .15, -.06); heap(1, .22, .28, .03, .6, .04);
      const fill = add(new THREE.BoxGeometry(BW * .9, floorY - yb - BW * .03, D * .9), mFill, 0, (floorY + yb + BW * .03) / 2, 0);
      fill.receiveShadow = true;
      // две ручки (спереди и сзади) с квадратными нашивками
      const ww = BW * .075, tab = BW * .11;
      for (const sgn of [1, -1]) {
        const z0 = sgn * (D / 2 + D * .02), lean = -sgn * D * .16;
        const pts = [[-a, ty - tab * .3, 0], [-a, yt, 0], [-a * 1.02, yt + HH * .5, .5], [-a * .7, yt + HH * .9, .85], [0, yt + HH, 1], [a * .7, yt + HH * .9, .85], [a * 1.02, yt + HH * .5, .5], [a, yt, 0], [a, ty - tab * .3, 0]]
          .map(([x, y, l]) => new THREE.Vector3(x, y, z0 + lean * l));
        add(ribbon(pts, ww), mStrap, 0, 0, 0).castShadow = true;
        for (const xx of [-a, a]) add(new THREE.PlaneGeometry(tab, tab), mTab, xx, ty, z0 + sgn * .6, 0, sgn > 0 ? 0 : Math.PI);
      }
      // тени: свет «смотрит» на сумку, область теней — по её размеру
      const sc = key.shadow.camera, R = Math.max(BW, H) * .9;
      sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = R * 8; sc.updateProjectionMatrix();
      key.userData.z = 0; key.shadow.bias = -.0004; key.shadow.normalBias = BW * .004;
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
      MATS.forEach(m => { const o = m.userData.op; m.opacity = o * fade; m.transparent = o < 1 || fade < 1 || m === seals[0] || m === seals[1] || !!m.userData.keepT; });
      // основной свет и его тени идут за сумкой по экрану
      key.target.position.copy(group.position); key.position.copy(group.position).addScaledVector(KEY_DIR, Math.max(W, H) * 3 * zoom);
      if (key.userData.z !== zoom) { key.userData.z = zoom; const sc = key.shadow.camera, R = Math.max(W, H) * .9 * zoom; sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.far = R * 8; sc.updateProjectionMatrix(); }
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
