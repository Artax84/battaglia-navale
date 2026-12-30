import { C } from './palette.js';

export const waterFrames=[];
(function(){for(let f=0;f<8;f++){const c=document.createElement('canvas');c.width=64;c.height=64;const cx=c.getContext('2d');for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2){const w=Math.sin((x+f*6)*0.1)*Math.cos((y+f*4)*0.08)+Math.sin((x+y+f*3)*0.06)*0.4;cx.fillStyle=w>0.5?C.brightBlue:w>0.2?C.blue:w>-0.1?C.medBlue:w>-0.4?C.darkBlue:C.navy;cx.fillRect(x,y,2,2);}waterFrames.push(c);}})();
