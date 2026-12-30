'use strict';
/* GPU path: one LineSegments + one Points buffer. Without WebGL: Canvas 2D. */
class Fireworks {
  constructor(scene, ctx) {
    this.ctx = ctx; this.parts = []; this.rockets = []; this.next = 1; this.type = 'special';
    this.low = (navigator.hardwareConcurrency || 4) <= 4;
    this.max = this.low ? 700 : 1600;
    if (!scene) return;
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    const g = dot.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'transparent');
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    const make = n => {
      const geo = new THREE.BufferGeometry();
      for (const key of ['position', 'color']) geo.setAttribute(key, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setDrawRange(0, 0); return geo;
    };
    const opt = { vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };
    this.lines = new THREE.LineSegments(make(this.max * 2), new THREE.LineBasicMaterial(opt));
    this.heads = new THREE.Points(make(this.max), new THREE.PointsMaterial({ ...opt, size: .55, map: new THREE.CanvasTexture(dot) }));
    this.lines.frustumCulled = this.heads.frustumCulled = false;
    scene.add(this.lines, this.heads);
  }
  colors() {
    if (this.type === 'love') return [[.83,.69,.22], [.9,.15,.2], [1,.55,.5]];
    if (this.type === 'bff') return [[1,.84,.45], [1,.96,.88]];
    return [[.83,.69,.22], [.96,.84,.48], [1,.9,.65]];
  }
  launch() {
    this.rockets.push({ x: (Math.random() - .5) * 26, y: -22, z: -8 - Math.random() * 22, top: 2 + Math.random() * 16 });
  }
  volley() { for (let i = 0; i < 6; i++) setTimeout(() => this.launch(), i * 260); }
  burst(x, y, z) {
    const shapes = this.type === 'love' ? ['heart', 'sphere', 'heart'] : ['sphere', 'ring', 'willow'];
    const shape = shapes[Math.random() * shapes.length | 0], cols = this.colors();
    const col = cols[Math.random() * cols.length | 0], size = .18 + Math.random() * .16, n = this.low ? 80 : 150;
    for (let i = 0; i < n && this.parts.length < this.max; i++) {
      const a = i / n * Math.PI * 2;
      let vx, vy, vz = 0;
      if (shape === 'heart') {
        vx = Math.sin(a) ** 3;
        vy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
      } else if (shape === 'ring') { vx = Math.cos(a); vy = Math.sin(a) * .5; vz = Math.sin(a) * .8; }
      else {
        const u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u);
        vx = q * Math.cos(a * 13); vy = u; vz = q * Math.sin(a * 13);
      }
      const s = size * (shape === 'sphere' || shape === 'willow' ? .5 + Math.random() * .6 : 1);
      this.parts.push({ x, y, z, vx: vx * s, vy: vy * s, vz: vz * s, life: 1, fade: shape === 'willow' ? .006 : .011, g: shape === 'willow' ? .005 : .0025, col });
    }
    if (this.onBoom) this.onBoom();
  }
  update(k, t) {
    if (t > this.next) { this.launch(); this.next = t + .7 + Math.random() * 1.3; }
    this.rockets = this.rockets.filter(r => {
      r.y += .55 * k;
      this.parts.length < this.max && this.parts.push({ x: r.x, y: r.y, z: r.z, vx: (Math.random() - .5) * .04, vy: -.05, vz: 0, life: .5, fade: .03, g: .001, col: [1,.8,.4] });
      if (r.y < r.top) return true;
      this.burst(r.x, r.y, r.z); return false;
    });
    const drag = Math.pow(.972, k);
    this.parts = this.parts.filter(p => {
      p.x += p.vx * k; p.y += p.vy * k; p.z += p.vz * k;
      p.vx *= drag; p.vz *= drag; p.vy = p.vy * drag - p.g * k; p.life -= p.fade * k;
      return p.life > 0;
    });
    this.lines ? this.drawGL() : this.draw2D();
  }
  drawGL() {
    const lp = this.lines.geometry.attributes.position, lc = this.lines.geometry.attributes.color;
    const hp = this.heads.geometry.attributes.position, hc = this.heads.geometry.attributes.color;
    this.parts.forEach((p, i) => {
      const [r, g, b] = p.col, f = p.life * (p.life < .35 && Math.random() < .3 ? .2 : 1); // twinkle
      hp.setXYZ(i, p.x, p.y, p.z); hc.setXYZ(i, r * f, g * f, b * f);
      lp.setXYZ(i * 2, p.x, p.y, p.z); lc.setXYZ(i * 2, r * f, g * f, b * f);
      lp.setXYZ(i * 2 + 1, p.x - p.vx * 9, p.y - p.vy * 9, p.z - p.vz * 9); lc.setXYZ(i * 2 + 1, 0, 0, 0);
    });
    [lp, lc, hp, hc].forEach(a => a.needsUpdate = true);
    this.lines.geometry.setDrawRange(0, this.parts.length * 2);
    this.heads.geometry.setDrawRange(0, this.parts.length);
  }
  draw2D() {
    const c = this.ctx; if (!c) return;
    const W = c.canvas.width, H = c.canvas.height;
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    const project = (x, y, z) => { const s = H * .87 / (30 - z); return [W / 2 + x * s, H / 2 - y * s]; };
    for (const p of this.parts) {
      c.strokeStyle = `rgba(${p.col.map(v => v * 255 | 0)},${p.life})`; c.lineWidth = 2;
      c.beginPath(); c.moveTo(...project(p.x, p.y, p.z)); c.lineTo(...project(p.x - p.vx * 9, p.y - p.vy * 9, p.z - p.vz * 9)); c.stroke();
    }
  }
}
