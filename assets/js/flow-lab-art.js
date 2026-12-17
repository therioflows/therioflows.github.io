/* Flow Lab: translucent, twisting ribs swept around a continuous ring. */
(() => {
  'use strict';
  const canvas = document.getElementById('lab-sculpture');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {sin, cos, PI, min, max} = Math;
  const tau = PI * 2;
  const ribs = [];
  const samples = [];
  const count = canvas.clientWidth < 400 ? 108 : 148;
  for (let i = 0; i < count; i++) {
    const a = tau * i / count;
    ribs.push({a, u:cos(a), v:sin(a), z:0});
  }
  for (let j = 0; j < 52; j++) {
    const t = tau * j / 52;
    const lift = 1 + .116 * cos(3 * t);
    samples.push([.474 * lift * cos(t), .357 * lift * sin(t)]);
  }

  let scale, halo, glaze, specular, rim;
  let time = 0, last = 0, next = 0, frame = 0;
  let targetX = 0, targetY = 0, pointerX = 0, pointerY = 0;
  let visible = !window.IntersectionObserver;
  const still = () => document.documentElement.classList.contains('rio-motion-off');

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const density = min(devicePixelRatio || 1, 2, Math.sqrt(930000 / (w * h)));
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    scale = min(canvas.width / 3.55, canvas.height / 3.14);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height * .48);
    ctx.lineJoin = 'round';
    halo = ctx.createRadialGradient(0,0,.4,0,0,1.8);
    halo.addColorStop(0,'#00d9cd26');
    halo.addColorStop(1,'#00aca000');
    const line = (...colors) => {
      const gradient = ctx.createLinearGradient(-1.5,-.8,1.5,.8);
      colors.forEach((color,i) => gradient.addColorStop(i/(colors.length-1), color));
      return gradient;
    };
    rim = line('#5cb5bd','#72f7e3','#e1fff6','#1cdacb','#1989a7','#04b7d3','#ffd299','#ffeac8');
    glaze = line('#069886','#159391','#187d79','#043950','#073047','#0a667c','#a45d38','#e78b3e');
    specular = line('#74fff0','#dcfff0','#cefffc','#7ff9ff','#9bffff','#ffffff','#ffc089','#ffefc2');
    if (visible && !document.hidden) draw();
  }

  function draw() {
    if (!scale) return;
    ctx.clearRect(-canvas.width/scale, -canvas.height/scale, 2*canvas.width/scale, 2*canvas.height/scale);
    ctx.fillStyle = halo;
    ctx.fillRect(-1.8,-1.8,3.6,3.6);
    const pitch = .85 + .086 * cos(.27*time) + pointerY * .092;
    const roll = -.44 + .102 * sin(.21*time) + pointerX * .092;
    const cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
    for (const rib of ribs) {
      rib.height = .155 * cos(rib.a * 2 - .26 * time);
      rib.z = sp * rib.v + cp * rib.height;
    }
    // Back-to-front glazing hides the far edge without losing its glow.
    ribs.sort((a,b) => a.z-b.z);
    // The cross-section turns once per circuit so the first and last rib meet.
    for (const rib of ribs) {
      const {u,v,a,height} = rib;
      const twist = a + time * .19;
      const ct = cos(twist), st = sin(twist);
      ctx.beginPath();
      for (const sample of samples) {
        const p = sample[0], q = sample[1];
        const r = 1 + p * ct - q * st;
        const z = height + p * st + q * ct;
        const x = r*u, y = cp*r*v - sp*z;
        const perspective = 1 / (1 - .112 * (sp*r*v + cp*z));
        ctx.lineTo((cr*x - sr*y)*perspective, (sr*x + cr*y)*perspective);
      }
      ctx.closePath();
      ctx.fillStyle = glaze;
      ctx.globalAlpha = .205;
      ctx.fill();
      ctx.strokeStyle = rim;
      ctx.lineWidth = count < 120 ? .011 : .008;
      ctx.globalAlpha = .51 + rib.z * .29;
      ctx.stroke();
      ctx.strokeStyle = specular;
      ctx.lineWidth = .012;
      ctx.globalAlpha = .65;
      ctx.setLineDash([.155, 1.253]);
      ctx.lineDashOffset = (3 * 1.408 / tau) * a - .17 * time;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (now >= next - .5) {
      next = (next && now - next < 42 ? next : now) + 1000 / 24;
      const dt = last ? min(80, now - last) : 0;
      last = now;
      time += dt * .001;
      const ease = 1 - Math.exp(-dt / 230);
      pointerX += (targetX - pointerX) * ease;
      pointerY += (targetY - pointerY) * ease;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = next = 0;
    if (document.hidden || !visible) return;
    if (still() || !window.IntersectionObserver) draw();
    else frame = requestAnimationFrame(animate);
  }

  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || still()) return;
    targetX = 2 * e.offsetX / canvas.clientWidth - 1;
    targetY = 2 * e.offsetY / canvas.clientHeight - 1;
  }, {passive:true});
  canvas.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  window.addEventListener('rio:motion', sync);
  document.addEventListener('visibilitychange', sync);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  if (window.IntersectionObserver) new IntersectionObserver(([entry]) => {
    // The sticky navigation can cover the last sliver of the canvas.
    visible = entry.isIntersecting && entry.intersectionRatio >= .1;
    sync();
  }, {rootMargin:'-74px 0px 0px', threshold:.1}).observe(canvas);
  resize();
})();
