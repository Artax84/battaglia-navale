import { settings, saveSettings } from './storage.js';

let audioCtx=null;
let busMaster=null,busMusic=null,busSfx=null,busSend=null,busReverb=null;
let padNodes=null; // {oscs:[], filter, lfo, gain}

export function initAudio(){
  if(audioCtx)return;
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
    audioCtx=new Ctx();
    busMaster=audioCtx.createGain();busMaster.gain.value=settings.muted?0:settings.master;busMaster.connect(audioCtx.destination);
    busMusic=audioCtx.createGain();busMusic.gain.value=settings.music;busMusic.connect(busMaster);
    busSfx=audioCtx.createGain();busSfx.gain.value=settings.sfx;busSfx.connect(busMaster);
    // Reverb send (low CPU procedural impulse)
    try{
      busReverb=audioCtx.createConvolver();
      const len=Math.floor(audioCtx.sampleRate*1.2);
      const ir=audioCtx.createBuffer(2,len,audioCtx.sampleRate);
      for(let ch=0;ch<2;ch++){const data=ir.getChannelData(ch);for(let i=0;i<len;i++){const t=i/len;data[i]=(Math.random()*2-1)*Math.pow(1-t,2.4);}}
      busReverb.buffer=ir;
      const wet=audioCtx.createGain();wet.gain.value=0.35;busReverb.connect(wet);wet.connect(busMaster);
      busSend=audioCtx.createGain();busSend.gain.value=0.18;busSend.connect(busReverb);
    }catch(e){busReverb=null;busSend=null;}
  }catch(e){console.warn('Audio non disponibile:',e);audioCtx=null;}
}

export function audioResume(){if(audioCtx&&audioCtx.state==='suspended'){try{audioCtx.resume();}catch(e){}}}

function playTone(f,d,t='square',v=0.06,opts){
  if(!audioCtx||settings.muted)return;
  try{
    opts=opts||{};const target=opts.bus==='music'?busMusic:busSfx;
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=t;o.frequency.value=f;
    const now=audioCtx.currentTime;
    g.gain.setValueAtTime(0.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(0.0001,v),now+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001,now+d);
    o.connect(g);g.connect(target||busMaster||audioCtx.destination);
    if(busSend&&opts.send!==false){const sg=audioCtx.createGain();sg.gain.value=opts.send||0.25;g.connect(sg);sg.connect(busSend);}
    o.start(now);o.stop(now+d+0.05);
  }catch(e){}
}

function startPad(){
  if(!audioCtx||padNodes||settings.muted)return;
  try{
    const now=audioCtx.currentTime;
    const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=600;filter.Q.value=2.5;
    const lfo=audioCtx.createOscillator();lfo.type='sine';lfo.frequency.value=0.18;
    const lfoGain=audioCtx.createGain();lfoGain.gain.value=240;lfo.connect(lfoGain);lfoGain.connect(filter.frequency);
    const padGain=audioCtx.createGain();padGain.gain.value=0;padGain.gain.linearRampToValueAtTime(0.18,now+2.0);
    filter.connect(padGain);padGain.connect(busMusic||busMaster);
    if(busSend){const sendG=audioCtx.createGain();sendG.gain.value=0.4;padGain.connect(sendG);sendG.connect(busSend);}
    // A minor 7 chord: A1, C2, E2, G2 + slight detune
    const freqs=[55,65.41,82.41,98.00];const oscs=[];
    freqs.forEach((f,i)=>{
      const o1=audioCtx.createOscillator();o1.type='sawtooth';o1.frequency.value=f;o1.detune.value=(i%2?-7:7);
      const o2=audioCtx.createOscillator();o2.type='triangle';o2.frequency.value=f*2;o2.detune.value=(i%2?5:-5);
      const og=audioCtx.createGain();og.gain.value=0.22;
      o1.connect(og);o2.connect(og);og.connect(filter);
      o1.start(now);o2.start(now);oscs.push(o1,o2,og);
    });
    lfo.start(now);
    padNodes={oscs,filter,lfo,gain:padGain};
  }catch(e){padNodes=null;}
}

function stopPad(){
  if(!audioCtx||!padNodes)return;
  const pad=padNodes,now=audioCtx.currentTime;padNodes=null;
  try{
    pad.gain.gain.cancelScheduledValues(now);pad.gain.gain.linearRampToValueAtTime(0.0001,now+0.8);
    setTimeout(()=>{try{pad.oscs.forEach(n=>{if(n.stop)n.stop();n.disconnect();});pad.lfo.stop();}catch(e){}},900);
  }catch(e){}
}
export function setPad(on){if(on&&!settings.muted)startPad();else stopPad();}

export function applyVolumes(){
  if(!busMaster)return;
  busMaster.gain.value=settings.muted?0:settings.master;busMusic.gain.value=settings.music;busSfx.gain.value=settings.sfx;
}
export function toggleMute(){settings.muted=!settings.muted;applyVolumes();saveSettings();return settings.muted;}

export function sfxClick(){playTone(880,0.04,'square',0.05);}
export function sfxPlace(){playTone(660,0.06,'square',0.05);setTimeout(()=>playTone(990,0.08,'square',0.04),40);}
export function sfxSplash(){playTone(180,0.3,'triangle',0.06,{send:0.35});playTone(120,0.4,'sine',0.04,{send:0.35});}
export function sfxHit(){playTone(90,0.12,'sawtooth',0.1,{send:0.3});setTimeout(()=>playTone(70,0.18,'square',0.07,{send:0.3}),40);}
export function sfxSunk(){playTone(50,0.4,'sawtooth',0.1,{send:0.5});setTimeout(()=>playTone(35,0.5,'triangle',0.08,{send:0.5}),80);setTimeout(()=>playTone(25,0.6,'sine',0.06,{send:0.5}),200);}
export function sfxVictory(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>playTone(f,0.3,'square',0.05,{send:0.4}),i*120));}
export function sfxDefeat(){[380,330,280,180].forEach((f,i)=>setTimeout(()=>playTone(f,0.4,'triangle',0.04,{send:0.4}),i*180));}
export function sfxError(){playTone(120,0.12,'square',0.05);}

export function sfxKey(){playTone(1320,0.03,'square',0.04);}
export function sfxRadio(){playTone(1900,0.03,'square',0.02);setTimeout(()=>playTone(1500,0.03,'square',0.02),50);}
export function sfxJet(){[70,95,130,180,140,90].forEach((f,i)=>setTimeout(()=>playTone(f,0.35,'sawtooth',0.05,{send:0.6}),i*110));}
