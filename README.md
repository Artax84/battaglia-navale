# 🚢 BATTAGLIA NAVALE

**© Girolamo Artale** — Retrowave Edition

Gioco della Battaglia Navale in stile anni 80 (synthwave + Top Gun + Amiga 600).
Giocatore Singolo contro CPU (3 livelli di difficoltà) + Multiplayer online.

## 🚀 GIOCA SUBITO (1 click)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Artax84/battaglia-navale)

Clicca il pulsante qui sopra → login con GitHub → **Apply** → attendi ~2 minuti
→ Render ti dà un URL pubblico tipo `https://battaglia-navale-xxxx.onrender.com`.
Quello è il tuo gioco: aprilo e gioca, condividilo per il multiplayer.

---

## 🎮 COME GIOCARE IN LOCALE

1. Installa Node.js da https://nodejs.org (scarica la versione LTS)
2. Apri il terminale nella cartella del gioco
3. Esegui:
   ```
   npm install
   npm start
   ```
4. Apri il browser su: **http://localhost:3000**

---

## 🌐 COME METTERE ONLINE (GRATIS) — Render.com

Il repo include un **Blueprint** (`render.yaml`) che configura tutto automaticamente.

1. Vai su https://render.com e accedi con GitHub
2. **New +** → **Blueprint**
3. Seleziona il repo `battaglia-navale` (o incolla l'URL)
4. Render legge `render.yaml` e crea il servizio (free tier, Node 20)
5. **Apply** → primo build ~2 min → ti dà un URL pubblico

Da quel momento ogni `git push` su `main` rideploya automaticamente.

> **Nota free tier**: il servizio dorme dopo ~15 min senza traffico. La prima richiesta dopo il sonno impiega ~30 s a svegliarlo.

### Passo 3: Gioca!
- Render ti darà un indirizzo tipo: `https://battaglia-navale-xxxx.onrender.com`
- Manda questo link al tuo amico
- Tu crei una partita → ricevi un codice (es. 0001)
- Il tuo amico entra e inserisce il codice
- Si gioca!

---

## 📁 STRUTTURA FILE

```
battaglia-navale/
├── server.js          ← Server Node.js + Socket.IO
├── package.json       ← Dipendenze
├── README.md          ← Questo file
├── index.html         ← Battaglia Navale (client)
├── wallblaster.html   ← WALL BLASTER (secondo gioco, arcade)
├── wallblaster/       ← codice di WALL BLASTER (sprite, mondo, livelli, facciata)
└── test-wallblaster.js ← test di WALL BLASTER (npm run test:wallblaster, richiede Playwright)
```

---

## 🔨 BONUS: WALL BLASTER

Nel progetto è incluso un secondo gioco arcade: **WALL BLASTER** — ristruttura
il palazzo prima che ti beccano! Platform in pixel art stile cabinato MAME
(effetti CRT, attract mode demo, hi-score salvato) per desktop e mobile.

- In locale: **http://localhost:3000/wallblaster.html**
- Online: aggiungi `/wallblaster.html` all'indirizzo del deploy

**Dentro il palazzo (v3.0):** la scala condominiale collega le porte dei livelli.
Si giocano l'androne, i due livelli del giardino, sei appartamenti, il tetto e la facciata; ogni zona si chiude
con un boss e, dopo l'Amministratore, c'è il finale. Gli avvisi condominiali sono nell'elenco `AVVISI` di
`wallblaster/facade-art.js`. Comandi: frecce o WASD
per muoversi, Spazio per saltare, X per riparare, salvare, aprire le porte e lanciare il martello.
Nella scala, M (o la bacheca) apre la mappa e la portineria è il negozio dove spendere le monete.
Prospetto e interno si sbloccano a vicenda: riparando un piano da fuori si aprono le sue porte, battendo il boss si apre
il piano dopo. Le regole sono nella tabella `NEED` di `wallblaster/unlocks.js`.
In due sulla stessa tastiera (tasto 2 nella scelta dei personaggi): G1 frecce, Spazio, X; G2 WASD, F salta, G agisce.
Le vite sono in comune, sia sul prospetto sia dentro.
Tre difficoltà: cambiano vite, nemici, bandiere e tempo; in Difficile le stelle sono rosse.

---

## 🎯 FUNZIONALITÀ

- **Giocatore Singolo** vs CPU con 3 livelli di difficoltà
- **Multiplayer** online via WebSocket
- Grafica pixel art stile **Amiga 500** con copper bars e scanlines
- Navi dettagliate renderizzate proceduralmente
- Effetti sonori chiptune
- Animazioni di esplosione, splash, fumo
- Statistiche a fine partita

---

*© Girolamo Artale — Tutti i diritti riservati*

### WALL BLASTER online in due

La voce è nascosta: appare aprendo `/wallblaster.html?online`. *Scegli operaio* → **Online**: chi crea la partita riceve un codice di 4 lettere, l'altro lo scrive. La partita è calcolata da chi crea
(`wallblaster/net.js`); `wallblaster-server.js` inoltra soltanto i messaggi sul canale Socket.IO `/wallblaster`.
Test: `node test-wallblaster.js rete`.

### WALL BLASTER sul telefono

Si gioca toccando la scena (`wallblaster/touch.js`): tocca una cosa per andarci e usarla, tieni premuto per seguire il dito,
dito in su per saltare, dito in giù per abbassarsi. Il joypad si riattiva dalla pausa. Test: `node test-wallblaster.js tocco`.
