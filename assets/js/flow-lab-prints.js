/* Flow Lab motion prints. Cache the fine linework once per size. Only the
   luminous tips and short trails move, on a single clock for visible cards. */
(() => {
  'use strict';
  const {PI, sin, cos, min, round, abs} = Math;
  const tau = 2 * PI;
  const inks = {
    axis:     ['#22b6cc','#a9fff1','#ffca80'],
    digits:   ['#8b84ff','#72ffef','#ff9db1'],
    orbit:    ['#ffc47c','#d6fbec','#38dddc'],
    spectrum: ['#41ffdf','#9c8bff','#ff72b8'],
    fan:      ['#f6af64','#fdf6c6','#46d5ce'],
    ember:    ['#ef4564','#ff982d','#fff1a9'],
    links:    ['#48a6fd','#92fff1','#64cbc1'],
    weft:     ['#48c7c3','#bdf7e3','#c1a6ff']
  };
  const width = 400, height = 236;
  function dot(ctx,x,y,r,color,opacity) {
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }
  function paint(ctx, code) {
    const ink = inks[code];
    const light = ctx.createRadialGradient(0,0,8,0,0,210);
    light.addColorStop(0,ink[0]+'32');
    light.addColorStop(1,ink[0]+'00');
    ctx.fillStyle = '#11242e';
    ctx.fillRect(-200,-118,width,height);
    ctx.fillStyle = light;
    ctx.fillRect(-200,-118,width,height);
    for (let i=-180;i<=180;i+=20) {
      for (let j=-100;j<=100;j+=20) dot(ctx,i,j,.87,'#acddde',.14);
    }
    const tint = ctx.createLinearGradient(-132,46,130,-56);
    ink.forEach((color,index)=>tint.addColorStop(index/2,color));
    const trails = [];
    function trace(path, opacity, stroke=1, color=tint, count=140) {
      ctx.strokeStyle=color;
      ctx.lineWidth=stroke;
      ctx.globalAlpha=opacity;
      ctx.beginPath();
      for (let i=0;i<=count;i++) ctx.lineTo(...path(i/count));
      ctx.stroke();
    }
    function trail(path, color, rate, shift=0) {
      trails.push({path,color,rate,shift});
    }
    function layers(n,fn) {
      for (let i=0;i<n;i++) fn(2*i/(n-1)-1,i);
    }
    switch (code) {
      case 'axis': {
        // Opposite tips of the same moving axis.
        const ring = k => u => {
          const a=tau*u, r=1+.11*k;
          return [142*r*cos(a)+9*k*sin(a), (48+15*k)*sin(a)-48*cos(a)+14*k*cos(2*a)];
        };
        layers(24,k=>trace(ring(k),.32-.14*k,.9));
        layers(31,k=>{
          const x=124*cos(k*.95), y=-38*cos(k*.95)+51*sin(k*.95);
          trace(u=>[x*(2*u-1),y*(2*u-1)],.15+.32*(1-abs(k)),1,tint,1);
        });
        trace(ring(0),.86,1.5);
        trail(ring(0),ink[2],.101,.95);
        trail(ring(0),ink[0],.101,.45);
        break;
      }
      case 'digits': {
        const colors = ['#6aafff','#a398ff','#83fff0','#ffc895','#ff91c2'];
        for (let i=0;i<5;i++) {
          const path=k=>u=>{
            const a=u*1.65*PI-1.25, b=i-2;
            return [-141+292*u+7*b+23*cos(a*1.62)+4*k,
              14*b+47*sin(a+b*.34)+14*cos(a*1.6)+k*(4+6*sin(a*2+b*.45))];
          };
          layers(10,k=>trace(path(k),.2,1,colors[i]));
          trace(path(0),.9,1.5,colors[i]);
          trail(path(0),colors[i],.063+.002*i,.86-.036*i);
        }
        break;
      }
      case 'orbit': {
        const loop=k=>u=>{
          const a=tau*u, x=(124+24*k)*cos(a);
          return [x+13*k*sin(2*a), (62+11*k)*sin(2*a+.27*k)-x*.16+14*k*sin(a)];
        };
        layers(38,k=>trace(loop(k),.38,.9));
        trace(loop(0),.9,1.5);
        trail(loop(0),ink[2],.098,.1);
        trail(loop(0),ink[0],.098,.6);
        break;
      }
      case 'spectrum': {
        const path=k=>u=>{
          const a=tau*u, r=1+.16*k;
          return [r*(82*cos(a)+47*cos(4*a+k*.4)),r*(58*sin(a)-32*sin(4*a+k*.4))];
        };
        layers(14,(k,i)=>{
          const curve=path(k);
          for (let j=0;j<135;j++) {
            const t=j/135;
            dot(ctx,...curve(t),1.12,'hsl('+(172+73*(1+cos(t*tau)) + k*17)+',96%,72%)',.54+.35*cos(5*t*tau));
          }
          if (i%4===0) trace(curve,.32,1);
        });
        [0,.4,.8].forEach((p,i)=>trail(path(0),ink[i],.043,p));
        break;
      }
      case 'fan': {
        // Folds of gold and turquoise paper.
        const folded=k=>u=>{
          const a=2*PI*u+.54;
          return [(104+30*k)*cos(a)+24*sin(a*2-.5),68*sin(a+.35*k)-36*cos(a)+14*k*cos(a*2)];
        };
        layers(38,k=>{
          const corners=Array.from({length:5},(_,j)=>folded(k)(j/4));
          trace(u=>corners[u*4],.35+.2*k,1,tint,4);
        });
        for (const k of [-1,1]) {
          const point=folded(k);
          const curve=u=>{
            const i=Math.floor(u*4), t=u*4-i;
            const a=point(i/4), b=point((i+1)/4);
            return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
          };
          trace(curve,.88,1.55,tint,4);
          trail(curve,k>0?ink[2]:ink[0],.088*k,k>0 ? .74 : .23);
        }
        break;
      }
      case 'ember': {
        const colors=['#f55362','#ff8f40','#ffcb61','#fff1bb'];
        for (let i=0;i<4;i++) {
          const plume=k=>u=>{
            const a=tau*u;
            return [(104-14*i+k*14)*sin(a)+34*sin(2*a+1.5*i+.23*k),
              (76-7*i+6*k)*cos(a)+21*sin(3*a+.45*i+.38*k)-11+6*i];
          };
          layers(14,k=>trace(plume(k),.14+i*.028,.86,colors[i]));
          trace(plume(0),.83,1.4,colors[i]);
          trail(plume(0),colors[i],.071+i*.01,.33+i*.17);
        }
        break;
      }
      case 'links': {
        const braid=k=>u=>{
          const a=tau*u;
          return [46*cos(3*a+.2*k)+88*cos(2*a)+12*k*cos(a),
            30*sin(3*a+.28*k)-58*sin(2*a)+12*k*sin(a)];
        };
        layers(24,k=>trace(braid(k),.36,.92));
        trace(braid(.8),.9,1.5);
        trail(braid(.8),ink[1],.055,.17);
        trail(braid(-1),ink[0],.055,.77);
        break;
      }
      case 'weft': {
        const mesh=(u,k)=>[
          298*(u-.5)+19*k+9*sin(6*u+2*k),
          39*k+36*sin(6.4*u+k*1.7)+15*cos(10*u+.6*k)-16*(u-.5)
        ];
        layers(41,k=>trace(u=>mesh(u,k),.39,1));
        layers(65,k=>trace(u=>mesh(k/2+.5,2*u-1),.23,.8,tint,45));
        for (const k of [-.9,.05,.9]) {
          const thread=u=>mesh(u,k);
          trace(thread,.84,1.5);
          trail(thread,ink[1],.066,.5+.29*k);
        }
        break;
      }
    }
    return trails;
  }

  const prints = new Map();
  const visible = new Set();
  let frame=0, last=0, time=0;
  function size(print) {
    const {canvas,ctx,base} = print;
    if (!canvas.clientWidth) return;
    const w = min(840,round(canvas.clientWidth * min(window.devicePixelRatio || 1,2)));
    if (base.width === w && print.trails) return;
    const scale = w/width;
    canvas.width = base.width = w;
    canvas.height = base.height = round(height*scale);
    const pen = base.getContext('2d');
    for (const c of [pen,ctx]) c.setTransform(scale,0,0,scale,w/2,canvas.height/2);
    pen.lineJoin='round';
    print.trails=paint(pen,canvas.dataset.print);
    draw(print);
  }
  function draw({canvas,base,ctx,trails}) {
    if (!trails) return;
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(base,0,0);
    ctx.restore();
    for (const {path,rate,shift,color} of trails) {
      const open=['digits','weft'].includes(canvas.dataset.print);
      const position=(shift+time*rate%1+1)%1;
      const weight=open ? min(1,position*14,(1-position)*14) : 1;
      const [x,y]=path(position);
      const glow=ctx.createRadialGradient(x,y,0,x,y,18);
      glow.addColorStop(0,'#ffffff');
      glow.addColorStop(.22,color+'d4');
      glow.addColorStop(1,color+'00');
      dot(ctx,x,y,18,glow,weight);
      ctx.beginPath();
      for (let i=0;i<=16;i++) {
        const t=position-Math.sign(rate)*i*.002;
        if (open && t<0) break;
        ctx.lineTo(...path((t+1)%1));
      }
      ctx.globalAlpha=weight*.83;
      ctx.lineWidth=1.9;
      ctx.strokeStyle=color;
      ctx.stroke();
      dot(ctx,x,y,3.3,'#ffffff',weight);
    }
    ctx.globalAlpha=1;
  }
  function tick(now) {
    if (now-last >= 1000/24-1) {
      if (last) time+=min(90,now-last)/1000;
      last=now;
      visible.forEach(draw);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if (!visible.size || document.hidden) return;
    visible.forEach(size);
    if (observer && !document.documentElement.classList.contains('rio-motion-off')) {
      frame=requestAnimationFrame(tick);
    }
  }
  const observer = window.IntersectionObserver && new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const print=prints.get(entry.target);
      if (entry.isIntersecting) visible.add(print);
      else visible.delete(print);
    }
    sync();
  }, {rootMargin:'-74px 0px 0px'});
  const resize = window.ResizeObserver && new ResizeObserver(entries=>{
    for (const entry of entries) {
      const print=prints.get(entry.target);
      if (!document.hidden && visible.has(print)) size(print);
    }
  });
  for (const canvas of document.querySelectorAll('#lab-grid canvas')) {
    const ctx=canvas.getContext('2d');
    if (!ctx) continue;
    if (!Object.prototype.hasOwnProperty.call(inks,canvas.dataset.print)) canvas.dataset.print='weft';
    const print={canvas,ctx,base:document.createElement('canvas')};
    prints.set(canvas,print);
    if (observer) observer.observe(canvas);
    else visible.add(print);
    resize?.observe(canvas);
  }
  if (!resize) window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('rio:motion',sync);
  sync();
})();
