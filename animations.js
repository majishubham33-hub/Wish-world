'use strict';
/* 3D scene: metallic 2027, gift box, dust, camera moves */
function createStage(canvas) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer, scene, camera, fx, number, gift, lid, glow, dust, frame = 0, last = 0, mode = 'intro', since = 0, opened = 0;
  const now = () => performance.now() / 1000;
  try {
    if (!window.THREE) throw new Error('no three');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  } catch (e) {
    document.body.classList.add('no3d');
    const ctx = canvas.getContext('2d');
    fx = new Fireworks(null, ctx);
  }
  if (renderer) {
    renderer.setClearColor(0x030305);
    scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x030305, .009);
    camera = new THREE.PerspectiveCamera(60, 1, .1, 200);
    fx = new Fireworks(scene);
    // Studio environment painted on canvas, so the gold has something to reflect
    const faces = Array.from({ length: 6 }, (_, i) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, i % 2 ? 64 : 20, 64);
      [[0,'#fff6d0'],[.3,'#80662a'],[.55,'#0b0906'],[.75,'#d9b45a'],[1,'#1a140a']].forEach(s => l.addColorStop(...s));
      g.fillStyle = l; g.fillRect(0, 0, 64, 64); return c;
    });
    const env = new THREE.CubeTexture(faces); env.needsUpdate = true;
    const metal = (color, rough) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, envMap: env });
    const gold = metal(0xd4af37, .22), champ = metal(0xf5d77a, .15), dark = metal(0x30303a, .35);
    const key = new THREE.DirectionalLight(0xfff1c4, 1.4); key.position.set(5, 8, 10);
    glow = new THREE.PointLight(0xf5d77a, 1.5, 60); glow.position.set(0, 2, 6);
    scene.add(key, glow, new THREE.AmbientLight(0x403520));

    number = new THREE.Group(); scene.add(number);
    new THREE.FontLoader().load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/fonts/gentilis_bold.typeface.json', font => {
      const geo = new THREE.TextGeometry('2027', { font, size: 6, height: 1.6, curveSegments: 8, bevelEnabled: true, bevelThickness: .25, bevelSize: .12, bevelSegments: 4 });
      geo.center(); number.add(new THREE.Mesh(geo, [champ, gold])); resize();
    }, undefined, () => document.body.classList.add('no3d'));

    gift = new THREE.Group(); lid = new THREE.Group(); scene.add(gift);
    const box = (w, h, d, m, y, parent) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); mesh.position.y = y; parent.add(mesh); };
    box(5, 3.6, 5, dark, 0, gift); box(.7, 3.65, 5.05, gold, 0, gift); box(5.05, 3.65, .7, gold, 0, gift);
    box(5.4, .9, 5.4, dark, 0, lid); box(.75, .95, 5.45, gold, 0, lid); box(5.45, .95, .75, gold, 0, lid);
    for (const side of [-1, 1]) {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(.8, .22, 12, 32), champ);
      bow.position.set(side * .75, 1, 0); bow.rotation.z = side * -.5; lid.add(bow);
    }
    lid.position.y = 2.2; gift.add(lid); gift.visible = false;

    const n = fx.low ? 220 : 500, pos = new Float32Array(n * 3).map((_, i) => (Math.random() - .5) * (i % 3 === 2 ? 70 : 50));
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xf5d77a, size: .12, transparent: true, opacity: .6, depthWrite: false }));
    scene.add(dust);
  }
  function resize() {
    const w = innerWidth, h = innerHeight;
    if (!renderer) { canvas.width = w; canvas.height = h; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, fx.low ? 1.25 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    number.scale.setScalar(Math.min(1.2, 34.6 * camera.aspect / 22));
  }
  function loop(ms) {
    const t = ms / 1000, k = Math.min((t - last) * 60, 3) || 1; last = t;
    const age = now() - since, ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
    fx.update(calm ? k * .5 : k, t);
    if (renderer) {
      number.visible = mode === 'intro';
      const rise = calm ? 1 : ease((age - 1) / 3.5);
      number.position.set(0, 4, -55 * (1 - rise));
      number.rotation.y = calm ? 0 : Math.sin(t * .5) * .22;
      gift.visible = mode === 'gift' || (mode === 'reveal' && now() - opened < 2);
      const o = opened ? ease((now() - opened) / 1.6) : 0;
      gift.position.y = 2.5 + (calm ? 0 : Math.sin(t * 1.5) * .25);
      gift.rotation.set(.3, calm ? .6 : t * .4, 0);
      lid.position.set(o * 4, 2.2 + o * 8, 0); lid.rotation.z = -o * 1.8;
      glow.intensity = 1.5 + (opened ? Math.max(0, 1 - (now() - opened) / 2.5) * 8 : 0);
      camera.position.set(calm ? 0 : Math.sin(t * .2), 0, (mode === 'intro' && !calm ? 42 - 12 * ease(age / 6) : 30) - (mode === 'gift' ? o * 9 : 0));
      camera.lookAt(0, 0, 0);
      if (!calm) { dust.rotation.y = t * .015; dust.position.y = Math.sin(t * .3); }
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(loop);
  }
  const start = () => { if (!frame) frame = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  since = now(); resize(); start();
  return {
    fx,
    show(name) { if (name !== mode) { mode = name; since = now(); if (name !== 'reveal') opened = 0; } },
    open() { opened = now(); fx.volley(); }
  };
}
