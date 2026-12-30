import { G } from '../state.js';
import { ctx, L } from '../layout.js';
import { N } from './palette.js';

const _starField=[];(function(){for(let i=0;i<90;i++)_starField.push({x:Math.random(),y:Math.random()*0.4,s:Math.random()*1.6+0.4,p:Math.random()*Math.PI*2});})();
export function reducedMotion(){try{return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
export function neonGlow(color,blur){if(reducedMotion()){ctx.shadowBlur=0;ctx.shadowColor='transparent';return;}ctx.shadowColor=color;ctx.shadowBlur=blur;}
export function clearGlow(){ctx.shadowBlur=0;ctx.shadowColor='transparent';}

function drawSunsetSky(){
  const g=ctx.createLinearGradient(0,0,0,L.H*0.62);
  g.addColorStop(0,N.sun6);g.addColorStop(0.25,N.sun5);g.addColorStop(0.55,N.sun4);g.addColorStop(0.85,N.sun3);g.addColorStop(1,N.sun2);
  ctx.fillStyle=g;ctx.fillRect(0,0,L.W,L.H*0.62);
  // ground
  const g2=ctx.createLinearGradient(0,L.H*0.62,0,L.H);
  g2.addColorStop(0,'#1a0033');g2.addColorStop(0.5,'#0a0420');g2.addColorStop(1,N.bgDeep);
  ctx.fillStyle=g2;ctx.fillRect(0,L.H*0.62,L.W,L.H*0.38);
}
function drawStars(){
  if(reducedMotion()){ctx.fillStyle='#fff';for(const s of _starField){ctx.fillRect(s.x*L.W,s.y*L.H,s.s,s.s);}return;}
  for(const s of _starField){const tw=0.55+0.45*Math.sin(G.frame*0.05+s.p);ctx.globalAlpha=tw;ctx.fillStyle=Math.random()<0.02?N.cyan:'#fff';ctx.fillRect(s.x*L.W,s.y*L.H,s.s,s.s);}ctx.globalAlpha=1;
}
function drawSun(){
  const cx=L.W/2,cy=L.H*0.5,r=78;
  const g=ctx.createRadialGradient(cx,cy-10,4,cx,cy,r);
  g.addColorStop(0,'#fff7c0');g.addColorStop(0.25,N.sun1);g.addColorStop(0.6,N.sun2);g.addColorStop(0.9,N.sun3);g.addColorStop(1,'rgba(255,31,107,0)');
  neonGlow(N.sun3,reducedMotion()?0:30);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
  clearGlow();
  // horizontal slits (silhouette stripes)
  for(let i=0;i<7;i++){const sy=cy+8+i*5,sh=Math.max(1,3-i*0.3);ctx.fillStyle=N.bgDeep;ctx.fillRect(cx-r-2,sy,r*2+4,sh);}
}
function drawMountains(){
  const baseY=L.H*0.6;ctx.strokeStyle=N.cyan;ctx.lineWidth=1;neonGlow(N.cyan,6);
  ctx.beginPath();let x=0;ctx.moveTo(0,baseY);
  while(x<L.W){const peakH=20+Math.sin(x*0.013)*12+Math.sin(x*0.04+G.frame*0.01)*4+Math.random()*2;ctx.lineTo(x,baseY-peakH);x+=18+Math.random()*8;ctx.lineTo(x,baseY-Math.max(2,peakH*0.4));}
  ctx.lineTo(L.W,baseY);ctx.stroke();clearGlow();
}
function drawSynthwaveGrid(){
  const horizonY=L.H*0.62;const bottomY=L.H+10;
  ctx.strokeStyle=N.gridLine;ctx.lineWidth=1;neonGlow(N.pink,reducedMotion()?0:8);
  // horizontal pulse-spaced lines (perspective)
  const scroll=reducedMotion()?0:(G.frame*0.6)%32;
  for(let i=0;i<22;i++){const t=(i*32+scroll)/700;if(t<=0||t>=1)continue;const y=horizonY+(bottomY-horizonY)*Math.pow(t,1.6);ctx.globalAlpha=Math.min(1,t*1.4);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(L.W,y);ctx.stroke();}
  // vertical fan-out
  const cx=L.W/2;
  for(let i=-10;i<=10;i++){const xTop=cx+i*38;const xBottom=cx+i*240;ctx.globalAlpha=0.55;ctx.beginPath();ctx.moveTo(xTop,horizonY);ctx.lineTo(xBottom,bottomY);ctx.stroke();}
  ctx.globalAlpha=1;clearGlow();
}
export function drawRetroBg(){drawSunsetSky();drawStars();drawSun();drawMountains();drawSynthwaveGrid();}
export function drawCopperBarsRetro(y,h){
  const cols=[N.copperA,N.copperB,N.copperC,N.copperB,N.copperA,N.copperD];const seg=Math.ceil(h/cols.length);const offset=reducedMotion()?0:(G.frame*0.2)%seg;
  for(let i=0;i<cols.length;i++){ctx.fillStyle=cols[i];ctx.fillRect(0,y+i*seg-offset,L.W,seg);}
  // top + bottom neon lines
  ctx.fillStyle=N.cyan;ctx.fillRect(0,y-1,L.W,1);ctx.fillRect(0,y+h,L.W,1);
}
export function drawJetCrosshair(cx,cy,color){
  ctx.strokeStyle=color;ctx.lineWidth=1.5;neonGlow(color,8);
  ctx.beginPath();ctx.arc(cx,cy,9,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx-13,cy);ctx.lineTo(cx-5,cy);ctx.moveTo(cx+5,cy);ctx.lineTo(cx+13,cy);ctx.moveTo(cx,cy-13);ctx.lineTo(cx,cy-5);ctx.moveTo(cx,cy+5);ctx.lineTo(cx,cy+13);ctx.stroke();
  // tick marks
  ctx.beginPath();ctx.moveTo(cx-9,cy-9);ctx.lineTo(cx-12,cy-12);ctx.moveTo(cx+9,cy-9);ctx.lineTo(cx+12,cy-12);ctx.moveTo(cx-9,cy+9);ctx.lineTo(cx-12,cy+12);ctx.moveTo(cx+9,cy+9);ctx.lineTo(cx+12,cy+12);ctx.stroke();clearGlow();
}
