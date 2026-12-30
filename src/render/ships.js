import { SHIP_DEFS, CELL } from '../constants.js';

export const shipCanvases={h:[],v:[],h_sunk:[],v_sunk:[]};

function px(cx,x,y,w,h,color){cx.fillStyle=color;cx.fillRect(x,y,w,h);}
function drawCarrier(cx,W,H){const m=H/2;px(cx,8,m-8,W-16,16,'#303040');px(cx,6,m-7,W-12,14,'#484860');px(cx,8,m-7,W-16,3,'#585870');px(cx,4,m-6,W-8,12,'#505868');px(cx,6,m-5,W-12,10,'#606878');for(let i=10;i<W-10;i+=8)px(cx,i,m-1,4,2,'#788090');px(cx,10,m,W-20,1,'#888898');const ix=W*0.65;px(cx,ix,m-10,10,8,'#404858');px(cx,ix+1,m-12,8,4,'#506070');px(cx,ix+2,m-14,4,3,'#607080');px(cx,ix+3,m-15,2,2,'#90a0a8');px(cx,ix+2,m-9,2,2,'#e8e020');px(cx,ix+5,m-9,2,2,'#e8e020');px(cx,2,m-4,4,8,'#586070');px(cx,0,m-2,3,4,'#687080');px(cx,W-4,m-4,4,8,'#485060');for(let a=0;a<3;a++){const ax=16+a*28;px(cx,ax,m-4,6,2,'#708090');px(cx,ax+2,m-5,2,1,'#8090a0');}px(cx,6,m+6,W-12,2,'#283040');}
function drawBattleship(cx,W,H){const m=H/2;px(cx,6,m-6,W-12,12,'#384858');px(cx,4,m-5,W-8,10,'#486070');px(cx,6,m-5,W-12,3,'#587080');px(cx,8,m-4,W-16,8,'#506878');const sx=W*0.4;px(cx,sx,m-9,16,6,'#405868');px(cx,sx+2,m-12,12,4,'#506878');px(cx,sx+4,m-14,6,3,'#607888');px(cx,sx+6,m-16,2,3,'#8898a0');px(cx,sx+14,m-11,6,5,'#404050');px(cx,sx+15,m-13,4,3,'#383848');px(cx,10,m-7,10,4,'#405060');px(cx,12,m-8,6,2,'#506878');px(cx,8,m-6,4,2,'#607080');px(cx,24,m-7,10,4,'#405060');px(cx,26,m-8,6,2,'#506878');px(cx,22,m-6,4,2,'#607080');const at=W-24;px(cx,at,m-7,10,4,'#405060');px(cx,at+2,m-8,6,2,'#506878');px(cx,at+6,m-6,4,2,'#607080');px(cx,2,m-3,5,6,'#587080');px(cx,0,m-1,3,2,'#688090');px(cx,W-4,m-3,4,6,'#485868');px(cx,sx+4,m-10,2,2,'#e0d020');px(cx,sx+8,m-10,2,2,'#e0d020');px(cx,4,m+4,W-8,2,'#283848');}
function drawCruiser(cx,W,H){const m=H/2;px(cx,4,m-5,W-8,10,'#486878');px(cx,6,m-5,W-12,2,'#588090');px(cx,6,m-3,W-12,6,'#507080');const bx=W*0.35;px(cx,bx,m-8,12,5,'#406070');px(cx,bx+2,m-11,8,4,'#507888');px(cx,bx+3,m-13,4,3,'#6090a0');px(cx,bx+4,m-15,2,3,'#8098a0');px(cx,8,m-6,8,3,'#406070');px(cx,6,m-5,4,2,'#5080a0');px(cx,W-16,m-6,8,3,'#406070');px(cx,W-10,m-5,4,2,'#5080a0');px(cx,bx+14,m-9,5,5,'#384858');px(cx,1,m-2,4,4,'#5888a0');px(cx,0,m-1,2,2,'#68a0b0');px(cx,W-3,m-2,3,4,'#486878');px(cx,bx+3,m-9,2,2,'#f0e830');px(cx,bx+7,m-9,2,2,'#f0e830');px(cx,4,m+4,W-8,2,'#284050');}
function drawSubmarine(cx,W,H){const m=H/2;px(cx,6,m-4,W-12,8,'#1a5030');px(cx,4,m-3,W-8,6,'#206838');px(cx,8,m-4,W-16,2,'#288040');px(cx,2,m-2,4,4,'#288840');px(cx,0,m-1,3,2,'#309848');px(cx,W-4,m-2,4,4,'#1a5030');px(cx,W-2,m-1,2,2,'#184828');const tx=W*0.38;px(cx,tx,m-8,10,5,'#185838');px(cx,tx+1,m-10,8,3,'#207040');px(cx,tx+4,m-14,2,5,'#607060');px(cx,tx+3,m-15,4,2,'#708070');px(cx,14,m-1,2,2,'#e0d020');px(cx,W-16,m-1,2,2,'#e0d020');px(cx,0,m,4,1,'#103018');px(cx,W-2,m-2,2,1,'#486850');px(cx,W-2,m+1,2,1,'#486850');px(cx,8,m+2,W-16,1,'#184828');px(cx,4,m+3,W-8,1,'#103018');}
function drawDestroyer(cx,W,H){const m=H/2;px(cx,4,m-4,W-8,8,'#203858');px(cx,6,m-4,W-12,2,'#284870');px(cx,6,m-2,W-12,4,'#285068');const bx=W*0.35;px(cx,bx,m-7,8,4,'#2a4060');px(cx,bx+1,m-9,6,3,'#305878');px(cx,bx+2,m-11,3,3,'#507888');px(cx,bx+3,m-13,1,3,'#6080a0');px(cx,6,m-5,6,2,'#304868');px(cx,4,m-4,4,1,'#4070a0');px(cx,W-12,m-5,6,2,'#304868');px(cx,1,m-2,4,4,'#3060a0');px(cx,0,m-1,2,2,'#4070b0');px(cx,W-3,m-2,3,4,'#203050');px(cx,bx+2,m-7,2,2,'#e0d020');px(cx,4,m+3,W-8,1,'#182840');}

function generateShipSprites(){
  const fns=[drawCarrier,drawBattleship,drawCruiser,drawSubmarine,drawDestroyer];
  for(let si=0;si<5;si++){
    const w=SHIP_DEFS[si].size*CELL,h=CELL;
    // Horizontal
    let c=document.createElement('canvas');c.width=w;c.height=h;let cx=c.getContext('2d');cx.imageSmoothingEnabled=false;fns[si](cx,w,h);shipCanvases.h[si]=c;
    // Vertical
    let vc=document.createElement('canvas');vc.width=h;vc.height=w;let vcx=vc.getContext('2d');vcx.imageSmoothingEnabled=false;vcx.translate(h,0);vcx.rotate(Math.PI/2);vcx.drawImage(shipCanvases.h[si],0,0);shipCanvases.v[si]=vc;
    // Sunk h
    c=document.createElement('canvas');c.width=w;c.height=h;cx=c.getContext('2d');cx.imageSmoothingEnabled=false;fns[si](cx,w,h);cx.globalCompositeOperation='source-atop';cx.fillStyle='#40202080';cx.fillRect(0,0,w,h);shipCanvases.h_sunk[si]=c;
    // Sunk v
    vc=document.createElement('canvas');vc.width=h;vc.height=w;vcx=vc.getContext('2d');vcx.imageSmoothingEnabled=false;vcx.translate(h,0);vcx.rotate(Math.PI/2);vcx.drawImage(shipCanvases.h_sunk[si],0,0);shipCanvases.v_sunk[si]=vc;
  }
}
generateShipSprites();
