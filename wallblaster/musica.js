// ============================================================
// WALL BLASTER — musica: tutto suonato dal gioco, nessun file audio
// Onde quadre e arpeggi come una volta; sotto, basso, batteria, accordi ed eco di oggi.
// ============================================================

// ---------- BRANI ----------
// p = parti: c accordi (uno per battuta, 'F/G' = metà e metà), m melodia, a seconda voce, b basso, k/s/h/t batteria.
// Melodia: nota/durata in sedicesimi, r = pausa. Basso: o fondamentale, O ottava sopra, 5 quinta, 3 terza.
// ord = ordine delle parti; le lettere dopo i due punti tolgono strumenti (m melodia, d batteria, b basso, a arpeggio)
// o aggiungono la seconda voce (+). BRANI senza una voce: suona la melodia breve di SONGS.
const BRANI={
  titolo:{bpm:118,lead:'quadra',arp:1,pad:1,vol:1,ord:'I A A:+ B A:+ B:+ C',p:{
    I:{c:'C D Em D',m:'r/64',b:'o.......o.......',k:'x...............',s:'................',h:'x.x.x.x.x.x.x.x.'},
    A:{c:'C D Bm Em C D G G',
      m:'e5/3 g5/3 e5/2 d5/4 c5/2 d5/2 | d5/3 f#5/3 d5/2 a4/6 b4/2 | d5/6 b4/2 f#5/4 e5/2 d5/2 | e5/8 r/2 g4/2 a4/2 b4/2 | c5/3 e5/3 c5/2 g5/4 f#5/2 e5/2 | f#5/3 d5/3 a4/2 a5/6 g5/2 | g5/10 d5/2 b4/2 d5/2 | g5/4 r/4 d5/2 b4/2 g4/2 b4/2',
      a:'c5/3 e5/3 c5/2 b4/4 a4/2 b4/2 | a4/3 d5/3 a4/2 f#4/6 g4/2 | b4/6 f#4/2 d5/4 c5/2 b4/2 | b4/8 r/8 | g4/3 c5/3 g4/2 e5/4 d5/2 c5/2 | d5/3 a4/3 f#4/2 f#5/6 e5/2 | d5/10 b4/2 g4/2 b4/2 | b4/4 r/12',
      b:'o..o..O.o..o..5.',k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},
    B:{c:'Em D C G Am Bm C D',
      m:'b4/6 e5/2 g5/6 f#5/2 | f#5/4 e5/4 d5/6 a4/2 | g4/6 c5/2 e5/6 d5/2 | d5/12 r/2 b4/2 | c5/6 e5/2 a5/6 g5/2 | f#5/4 d5/4 b4/6 d5/2 | e5/3 g5/3 e5/2 c5/3 e5/3 g5/2 | a5/8 f#5/4 d5/4',
      a:'g4/8 b4/8 | a4/8 f#4/8 | e4/8 g4/8 | b4/12 r/4 | e4/8 c5/8 | d5/8 f#4/8 | g4/8 e4/8 | f#4/8 a4/8',
      b:'o...o.o.O...o.5.',k:'x.........x.....',s:'........x.......',h:'..x...x...x...x.'},
    C:{c:'C D Em D',m:'r/16 | r/8 a4/2 b4/2 d5/4 | e5/6 d5/2 b4/8 | a4/8 d5/4 f#5/4',b:'o..o..O.o..o..5.',k:'x...x...x...x...',s:'............x.x.',h:'x.x.x.x.x.x.x.x.'}}},
  androne:{bpm:126,swing:.5,lead:'fischio',arp:2,pad:1,vol:1,ord:'I A B A:+ C B:+',p:{
    I:{c:'C G7',m:'r/32',b:'o...5...o...5...',k:'x.......x.......',s:'....x.......x...',h:'..x...x...x...x.'},
    A:{c:'C Am Dm G7 C E7 Am F/G',
      m:'g4/2 c5/2 e5/2 c5/2 d5/3 e5/1 c5/2 r/2 | a4/2 c5/2 e5/2 c5/2 a4/4 r/4 | f5/2 e5/2 d5/2 c5/2 a4/2 d5/2 f5/2 r/2 | g5/2 f5/2 d5/2 b4/2 g4/4 r/4 | g4/2 c5/2 e5/2 g5/2 a5/3 g5/1 e5/2 r/2 | g#5/2 e5/2 b4/2 e5/2 d5/4 r/4 | c5/2 e5/2 a5/2 e5/2 g5/2 e5/2 d5/2 c5/2 | a4/2 c5/2 f5/2 a5/2 g5/4 b4/2 d5/2',
      a:'e4/8 g4/6 r/2 | c4/8 e4/4 r/4 | a4/8 f4/6 r/2 | d5/8 b4/4 r/4 | e4/8 c5/6 r/2 | b4/8 g#4/4 r/4 | a4/8 c5/8 | f4/8 d5/4 g4/4',
      b:'o...5...o...5...',k:'x.......x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},
    B:{c:'F C Dm G7 Em Am D7 G7',
      m:'a5/6 g5/2 f5/4 c5/4 | g5/6 e5/2 c5/4 r/4 | f5/6 e5/2 d5/4 a4/4 | b4/2 d5/2 g5/2 d5/2 b4/4 r/4 | e5/6 g5/2 b5/4 g5/4 | a5/6 e5/2 c5/4 r/4 | f#5/3 a5/3 f#5/2 d5/3 f#5/3 a5/2 | g5/4 f5/4 d5/4 b4/4',
      a:'c5/8 a4/8 | e5/8 g4/4 r/4 | d5/8 f4/8 | g4/8 d5/4 r/4 | g4/8 e5/8 | c5/8 e4/4 r/4 | a4/8 c5/8 | b4/8 f4/8',
      b:'o.o.5.o.O.o.5.3.',k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.xx'},
    C:{c:'Am Em F C Dm Am D7 G7',
      m:'e5/2 r/2 e5/2 r/2 c5/2 b4/2 a4/4 | g4/2 r/2 b4/2 r/2 e5/8 | f5/2 r/2 f5/2 r/2 a5/2 g5/2 f5/4 | e5/2 g5/2 c5/2 e5/2 g4/8 | a4/2 d5/2 f5/2 a5/2 g5/2 f5/2 d5/4 | e5/2 c5/2 a4/2 c5/2 e5/8 | f#5/2 d5/2 a4/2 d5/2 f#5/2 a5/2 c6/4 | b5/4 g5/4 f5/4 d5/4',
      b:'o.......5.......',k:'x...............',s:'............x...',h:'..x...x...x...x.'}}},
  boss:{bpm:150,lead:'sega',arp:1,pad:1,vol:1,ord:'I A A:+ B A:+ B:+',p:{
    I:{c:'Em Em',m:'r/32',b:'o.oOo.oOo.oOo.3.',k:'x...x...x...x...',s:'................',h:'..x...x...x...x.',t:'............xxxx'},
    A:{c:'Em Em C B7 Em G F B7',
      m:'e5/3 r/1 e5/2 g5/2 f#5/2 e5/2 d#5/2 e5/2 | b4/6 r/2 b4/2 d5/2 d#5/2 e5/2 | g5/3 r/1 g5/2 e5/2 c5/2 e5/2 g5/2 a5/2 | b5/6 a5/2 f#5/4 d#5/4 | e5/3 r/1 e5/2 g5/2 f#5/2 e5/2 d#5/2 e5/2 | d5/6 r/2 d5/2 f#5/2 g5/2 b5/2 | c6/4 a5/4 f5/4 a5/4 | b5/8 r/4 b4/2 d#5/2',
      a:'b4/4 e4/4 b4/4 g4/4 | g4/8 g4/4 b4/4 | e5/4 c5/4 g4/4 c5/4 | f#5/8 d#5/4 b4/4 | b4/4 e4/4 b4/4 g4/4 | b4/8 b4/4 d5/4 | a5/4 f5/4 c5/4 f5/4 | f#5/8 r/8',
      b:'o.oOo.oOo.oOo.5O',k:'x...x...x...x...',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'},
    B:{c:'Am Em F C Am Em F B7',
      m:'a4/8 c5/4 e5/4 | g5/6 f#5/2 e5/8 | f5/8 a5/4 c6/4 | g5/6 e5/2 c5/8 | a5/4 g5/4 e5/4 c5/4 | b4/4 e5/4 g5/8 | a5/3 f5/3 c5/2 a5/3 f5/3 c5/2 | b5/3 f#5/3 d#5/2 b5/8',
      a:'e4/8 a4/8 | b4/8 g4/8 | c5/8 f5/8 | e5/8 g4/8 | c5/8 a4/8 | g4/8 b4/8 | f4/8 a4/8 | d#5/8 f#5/8',
      b:'o...o.o.O...o.5.',k:'x.....x...x.....',s:'........x.......',h:'x...x...x...x...'}}}};

// ---------- SPARTITO -> EVENTI ----------
const NOTE={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const midi=n=>12*(+n.slice(-1)+1)+NOTE[n[0]]+(n[1]==='#'?1:n.length>2&&n[1]==='b'?-1:0),hz=m=>440*2**((m-69)/12);
const ACCORDI={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],M7:[0,4,7,11],s4:[0,5,7],o:[0,3,6],'+':[0,4,8],6:[0,4,7,9]};
function accordo(s){const k=s[1]==='#'||s[1]==='b'?2:1,r=(NOTE[s[0].toLowerCase()]+(s[1]==='#'?1:s[1]==='b'?-1:0)+12)%12;return{r,i:ACCORDI[s.slice(k)]}}
function frase(t){let p=0;const out=[];for(const w of t.split(/[\s|]+/)){if(!w)continue;const[n,d]=w.split('/');if(n!=='r')out.push([p,midi(n),+d]);p+=+d}out.len=p;return out}
const spartiti={};
// Eventi in ordine: [passo, strumento, nota, durata, forza]. Vale per tutto il brano, che poi si ripete
function spartito(id){if(spartiti[id])return spartiti[id];const B=BRANI[id],ev=[];let p0=0;
  if(!B){const[mel,ms]=SONGS[id];mel.forEach((f,i)=>{if(f){const m=69+12*Math.log2(f/440);ev.push([i*2,'corta',m,2,1],[i*2,'cortaB',m-12,2,1])}});return spartiti[id]={ev,len:mel.length*2,step:ms/2000,swing:0,vol:1}}
  for(const w of B.ord.split(' ')){const[k,mod='']=w.split(':'),S=B.p[k],bars=S.c.split(' '),n=bars.length*16,has=c=>!mod.includes(c);
    if(has('m'))for(const[p,m,d]of frase(S.m))ev.push([p0+p,B.lead,m,d,1]);
    if(mod.includes('+')&&S.a)for(const[p,m,d]of frase(S.a))ev.push([p0+p,'seconda',m,d,1]);
    bars.forEach((bar,b)=>{const half=bar.split('/').map(accordo),last=b===bars.length-1;
      for(let i=0;i<16;i++){const q=p0+b*16+i,ch=half[Math.floor(i/16*half.length)],br=ch.r+(ch.r>7?24:36),c=S.b[i];
        if(has('b')&&c!=='.'){let d=1;while(i+d<16&&S.b[i+d]==='.'&&d<4)d++;ev.push([q,'basso',br+(c==='O'?12:c==='5'?7:c==='3'?ch.i[1]:0),d,1])}
        if(has('a')&&B.arp&&i%B.arp===0&&(B.arp===1||i%4===2)){const cy=ch.i.length,j=i/B.arp|0,u=B.arp===1?ch.i[[0,1,2,1][j%4]%cy]+(j%8>3?12:0):null;if(B.arp===1)ev.push([q,'arpa',60+(ch.r>6?ch.r-12:ch.r)+u,1,i%4?.6:1]);else for(const x of ch.i)ev.push([q,'colpetto',60+(ch.r>6?ch.r-12:ch.r)+x,2,.8])}
        if(B.pad&&i%(16/half.length)===0)for(const x of ch.i)ev.push([q,'velo',48+(ch.r>6?ch.r-12:ch.r)+x+(x<4?12:0),16/half.length,1]);
        if(has('d')){if(S.k[i]==='x')ev.push([q,'cassa',0,1,1]);if(S.h[i]==='x')ev.push([q,'piatto',0,1,i%4===2?1:.55]);if(S.t&&S.t[i]==='x')ev.push([q,'tom',50-i%4*3,1,1]);
          if(last&&i>=12&&n>32)ev.push([q,'tom',52-(i-12)*4,1,.8]);if(S.s[i]==='x')ev.push([q,'rullante',0,1,1]);if(b===0&&i===0&&n>32)ev.push([q,'crash',0,8,1])}}});
    p0+=n}
  ev.sort((a,b)=>a[0]-b[0]);return spartiti[id]={ev,len:p0,step:15/B.bpm,swing:B.swing||0,vol:B.vol||1}}

// ---------- STRUMENTI ----------
// Il banco vale anche per un audio reso a parte: così le prove possono ascoltare i brani
function banco(x){const N=()=>x.createGain(),R={x},lim=x.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=3;lim.ratio.value=14;lim.attack.value=.003;lim.release.value=.12;
  R.out=N();R.out.gain.value=.9;R.out.connect(lim);lim.connect(x.destination);R.mus=N();R.duck=N();R.sfx=N();R.mus.connect(R.duck);R.duck.connect(R.out);R.sfx.connect(R.out);
  const impulso=d=>{const n=40,a=new Float32Array(n),b=new Float32Array(n);for(let i=1;i<n;i++){a[i]=Math.sin(2*Math.PI*i*d)/(i*Math.PI);b[i]=(1-Math.cos(2*Math.PI*i*d))/(i*Math.PI)}return x.createPeriodicWave(a,b)};
  R.w25=impulso(.25);R.w12=impulso(.125);const nb=x.createBuffer(1,x.sampleRate,x.sampleRate),nd=nb.getChannelData(0);let s=1234567;for(let i=0;i<nd.length;i++){s=(s*16807)%2147483647;nd[i]=s/1073741823.5-1}R.rumore=nb;return R}
const lato=(x,v)=>{if(!x.createStereoPanner)return x.createGain();const p=x.createStereoPanner();p.pan.value=v;return p};
// Un'esecuzione: il suo volume, il velo che respira con la cassa, l'eco a tempo
function leggio(R,sp){const x=R.x,L={R,sp,g:x.createGain(),pad:x.createGain(),eco:x.createGain()};L.g.gain.value=sp.vol;L.g.connect(R.mus);L.pad.connect(L.g);
  const d1=x.createDelay(1.5),d2=x.createDelay(1.5),f=x.createBiquadFilter(),fb=x.createGain(),l=lato(x,-.7),r=lato(x,.7),t=Math.min(1.4,sp.step*3);d1.delayTime.value=d2.delayTime.value=t;f.type='lowpass';f.frequency.value=2600;fb.gain.value=.32;
  L.eco.connect(f);f.connect(d1);d1.connect(l);l.connect(L.g);d1.connect(d2);d2.connect(r);r.connect(L.g);d2.connect(fb);fb.connect(d1);return L}
function osc(x,t,d,f,wave,out,det=0){const o=x.createOscillator();if(typeof wave==='string')o.type=wave;else o.setPeriodicWave(wave);o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(out);o.start(t);o.stop(t+d);return o}
function busta(x,t,a,v,d,rel,out){const g=x.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(v*.62,t+a,.09);g.gain.setTargetAtTime(.0001,t+Math.max(a,d),rel/3);g.connect(out);return g}
function soffio(R,t,d,v,type,f,out,q=.7){const x=R.x,n=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();n.buffer=R.rumore;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(b);b.connect(g);g.connect(out);n.start(t,(t*7.3)%.5);n.stop(t+d+.02)}
const filtro=(x,f,out,q=.6)=>{const b=x.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=q;b.connect(out);return b};
function vibra(x,t,d,o,amp){if(d<.3)return;const l=x.createOscillator(),g=x.createGain();l.frequency.value=5.6;g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,t+.18);g.gain.linearRampToValueAtTime(amp,t+.36);l.connect(g);for(const q of o)g.connect(q.detune);l.start(t);l.stop(t+d+.2)}
const STRUM={
  quadra(L,t,m,d,v){const x=L.R.x,f=hz(m),g=busta(x,t,.006,.21*v,d*.9,.14,L.g);g.connect(L.eco);const q=filtro(x,5200,g);vibra(x,t,d,[osc(x,t,d+.3,f,L.R.w25,q,-5),osc(x,t,d+.3,f,L.R.w25,q,6)],12)},
  sega(L,t,m,d,v){const x=L.R.x,f=hz(m),g=busta(x,t,.004,.2*v,d*.88,.1,L.g);g.connect(L.eco);const q=filtro(x,4200,g,1.2);vibra(x,t,d,[osc(x,t,d+.25,f,'sawtooth',q,-9),osc(x,t,d+.25,f,L.R.w25,q,7)],16)},
  fischio(L,t,m,d,v){const x=L.R.x,f=hz(m),g=busta(x,t,.018,.3*v,d*.85,.12,L.g);g.connect(L.eco);const a=osc(x,t,d+.3,f,'triangle',g),b=x.createGain();b.gain.value=.3;b.connect(g);const c=osc(x,t,d+.3,f,L.R.w12,b,4);a.frequency.setValueAtTime(f*.97,t);a.frequency.linearRampToValueAtTime(f,t+.03);vibra(x,t,d,[a,c],15)},
  seconda(L,t,m,d,v){const x=L.R.x,p=lato(x,.35);p.connect(L.g);const g=busta(x,t,.012,.1*v,d*.9,.12,p);osc(x,t,d+.25,hz(m),L.R.w12,g,3)},
  arpa(L,t,m,d,v){const x=L.R.x,p=lato(x,-.4);p.connect(L.g);const g=busta(x,t,.003,.12*v,d*.6,.06,p);osc(x,t,d+.12,hz(m),L.R.w12,g)},
  colpetto(L,t,m,d,v){const x=L.R.x,p=lato(x,-.35);p.connect(L.g);const g=busta(x,t,.004,.1*v,d*.35,.07,p);osc(x,t,d+.12,hz(m),L.R.w25,g)},
  velo(L,t,m,d){const x=L.R.x,g=x.createGain(),q=filtro(x,1100,g,.4),a=Math.min(.12,d/4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.042,t+a);g.gain.setValueAtTime(.042,t+d-.04);g.gain.linearRampToValueAtTime(0,t+d+.12);g.connect(L.pad);osc(x,t,d+.15,hz(m),'sawtooth',q,-8);osc(x,t,d+.15,hz(m),'sawtooth',q,8)},
  basso(L,t,m,d,v){const x=L.R.x,f=hz(m),g=busta(x,t,.004,.2*v,d*.8,.06,L.g),q=x.createBiquadFilter();q.type='lowpass';q.Q.value=2;q.frequency.setValueAtTime(1500,t);q.frequency.exponentialRampToValueAtTime(320,t+.16);q.connect(g);osc(x,t,d+.15,f,'triangle',g);const s=x.createGain();s.gain.value=.9;s.connect(q);osc(x,t,d+.15,f,'sawtooth',s)},
  cassa(L,t){const x=L.R.x,g=x.createGain();g.gain.setValueAtTime(.66,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);g.connect(L.g);const o=osc(x,t,.26,150,'sine',g);o.frequency.exponentialRampToValueAtTime(46,t+.09);soffio(L.R,t,.012,.2,'highpass',2500,L.g);L.pad.gain.cancelScheduledValues(t);L.pad.gain.setValueAtTime(.45,t);L.pad.gain.linearRampToValueAtTime(1,t+.22)},
  rullante(L,t){const x=L.R.x,g=x.createGain();g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);g.connect(L.g);osc(x,t,.12,205,'triangle',g).frequency.exponentialRampToValueAtTime(150,t+.08);soffio(L.R,t,.17,.5,'highpass',1500,L.g);soffio(L.R,t+.006,.09,.28,'bandpass',2100,L.g,1.2)},
  piatto(L,t,m,d,v){soffio(L.R,t,v>.9?.06:.035,.26*v,'highpass',8000,L.g)},
  crash(L,t){soffio(L.R,t,.9,.2,'highpass',5200,L.g)},
  tom(L,t,m,d,v){const x=L.R.x,f=hz(m),g=x.createGain();g.gain.setValueAtTime(.3*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);g.connect(L.g);osc(x,t,.21,f*1.5,'sine',g).frequency.exponentialRampToValueAtTime(f*.8,t+.12)},
  // le melodie brevi di prima, per i luoghi che non hanno ancora il loro brano
  corta(L,t,m){const x=L.R.x,g=x.createGain();g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);g.connect(L.g);osc(x,t,.12,hz(m),'square',g)},
  cortaB(L,t,m){const x=L.R.x,g=x.createGain();g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);g.connect(L.g);osc(x,t,.12,hz(m),'triangle',g)}};
// swing: la seconda metà di ogni quarto arriva un po' tardi, come chi fischietta camminando
const molla=(p,s)=>{const q=p%4;return q<2?q*s/2:s-(q-2)*s/2};
const suona=(L,e,t,st)=>STRUM[e[1]](L,t+molla(e[0],L.sp.swing)*st,e[2],e[3]*st,e[4]);

// ---------- ESECUZIONE ----------
// Un giro ogni 60 ms scrive in anticipo le note dei prossimi 250: il tempo lo tiene l'orologio dell'audio,
// quindi un fotogramma lento non fa zoppicare la musica.
const LIVELLI=[0,.35,1],MUS_G=.5,MU={R:null,id:null,rate:1,L:null,i:0,t:0,giri:0};
function musicaVia(){if(!MU.R||!MU.id)return;const sp=spartito(MU.id);MU.L=leggio(MU.R,sp);MU.i=0;MU.t=MU.R.x.currentTime+.06}
function musicaTaci(){const L=MU.L;MU.L=null;if(!L)return;const x=L.R.x,t=x.currentTime;L.g.gain.cancelScheduledValues(t);L.g.gain.setValueAtTime(L.g.gain.value,t);L.g.gain.linearRampToValueAtTime(0,t+.07);setTimeout(()=>L.g.disconnect(),300)}
function musicaGiro(){const L=MU.L;if(!L||MU.R.x.state!=='running')return;const now=MU.R.x.currentTime,{ev,len}=L.sp,st=L.sp.step/MU.rate;
  MU.R.duck.gain.setTargetAtTime((state==='pause'?.3:1)*(now<(MU.giu||0)?.45:1),now,.05);
  if(MU.t<now-.3)MU.t=now-ev[MU.i][0]*st; // rimasta indietro: riprende da qui
  for(let k=0;k<200;k++){const e=ev[MU.i],t=MU.t+e[0]*st;if(t>now+.25)break;suona(L,e,Math.max(t,now),st);if(++MU.i>=ev.length){MU.i=0;MU.giri++;MU.t+=len*st}}}
function volumi(){if(!MU.R)return;const t=MU.R.x.currentTime;MU.R.mus.gain.setTargetAtTime(LIVELLI[musVol]*MUS_G,t,.03);MU.R.sfx.gain.setTargetAtTime(LIVELLI[sfxVol]*.34,t,.03)}
Object.assign(AU,{
  init(){if(this.x){if(this.x.state!=='running'&&this.x.resume)this.x.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.x=new C();MU.R=banco(this.x);volumi();if(this.x.state!=='running'&&this.x.resume)this.x.resume();setInterval(musicaGiro,60);musicaVia()},
  sn(f,d,t='square'){if(!MU.R)return;const x=MU.R.x,g=x.createGain(),n=x.currentTime;g.gain.setValueAtTime(.25,n);g.gain.exponentialRampToValueAtTime(.001,n+d);g.connect(MU.R.sfx);osc(x,n,d,f,t,g)},
  // Lo stesso brano già in corso continua: cambia solo la velocità
  play(id,rate=1){if(MU.id===id&&(MU.L||!MU.R)){if(MU.L&&rate!==MU.rate){const p=(MU.R.x.currentTime-MU.t)/(MU.L.sp.step/MU.rate);MU.t=MU.R.x.currentTime-p*MU.L.sp.step/rate}MU.rate=rate;return}musicaTaci();MU.id=id;MU.rate=rate;musicaVia()},
  stop(){musicaTaci();MU.id=null},
  titleM(){this.play('titolo')},gameM(){this.play('facciata')},urgM(){this.play('urgenza')}});
// Schermo spento o altra scheda: si ferma tutto l'audio e al ritorno riparte dallo stesso punto
document.addEventListener('visibilitychange',()=>{if(!AU.x)return;if(document.hidden)AU.x.suspend&&AU.x.suspend();else AU.init()});

// ---------- VOLUME ----------
const VOL_Y=284,VOL_N=[['SPENTA','BASSA','ALTA'],['SPENTI','BASSI','ALTI']];
function cambiaVol(k){if(k)sfxVol=(sfxVol+2)%3;else musVol=(musVol+2)%3;volumi();saveSet();AU.sel()}
function clickVol(x,y){if(state!=='pause')return false;for(const k of[0,1])if(hitRect(x,y,4+k*98,VOL_Y-5,94,28)){cambiaVol(k);return true}return false}
function volKeys(){if(jp.KeyM)cambiaVol(0);if(jp.KeyN)cambiaVol(1)}
function drawVol(){button((isMobile?'MUSICA ':'M MUSICA ')+VOL_N[0][musVol],4,VOL_Y,94,musVol?'#187048':'#584868');button((isMobile?'SUONI ':'N SUONI ')+VOL_N[1][sfxVol],102,VOL_Y,94,sfxVol?'#187048':'#584868')}
