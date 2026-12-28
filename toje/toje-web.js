// TOJE dans le navigateur : boucle, image, son et entrées autour du wasm (WebMain).
//
// Pacing : le son est l'horloge maître, comme sur le pilote desktop. Tant que
// moins de AUDIO_LEAD secondes d'audio sont programmées, on exécute une trame
// (20 ms émulées, 882 échantillons). Sans son — le navigateur exige un geste
// de l'utilisateur pour ouvrir l'AudioContext — on se cale sur performance.now().
import { createTouchPad } from './touch-pad.js';
import { buildKeyboard } from './to8-keyboard.js';
import { createKeyboardZoom } from './keyboard-zoom.js';
import { createMenu } from './menu.js';
import { createLibrary, formatOf } from './library.js';
import { BUILD } from './build-info.js';
import { createCrtScreen } from './crt-screen.js';
import { openSaveStore } from './save-store.js';
import { createGameSaves } from './game-saves.js';
import { createTouchKeys, keyChoices } from './touch-keys.js';
import { titleOf, baseName } from './titles.js';
import { createMyDisks, originOf, SD_CARD } from './my-disks.js';
import { createSdCards } from './sd-cards.js';
import { createRecentMedia } from './recent-media.js';
import { createMousePointer } from './mouse-pointer.js';
import { createPhoneKeyboard } from './phone-keyboard.js';
import { saveScreenshot } from './screenshot.js';
import { createScreenScaler } from './screen-scaler.js';
import { createBindings, keyboardPlays } from './input-bindings.js';
import { connectedPads, padName, readPad } from './gamepads.js';
import { createBindingsPanel } from './bindings-panel.js';
import { createVolumeControl } from './volume-control.js';
import { createMt32Extension } from './mt32-extension.js';
import { createMediaLoading } from './media-loading.js';
import { t, locale, lang, setLang, translateDom } from './i18n.js';
import { lockedGame, mediaAt, openFiles, scopedStore, fetchMedia, renderGameDisks, isDisk, relaysOf, siteRelays, PUBLIC_RELAYS } from './locked-game.js';

const FRAME_SECONDS = 0.02;
const AUDIO_LEAD = 0.08;          // ~4 trames d'avance : assez pour absorber un rAF en retard
const MAX_FRAMES_PER_TICK = 8;    // onglet revenu au premier plan : on ne rattrape pas tout
const NOTICE_MS = 10000;          // un message d'erreur reste lisible
const JOY = { left: 1, right: 2, up: 4, down: 8 };   // IoHandler.JOYSTICK_*

const $ = id => document.getElementById(id);

// Langue (i18n.js) : le balisage statique est traduit avant tout le reste, puis
// la page masquée par index.html est montrée. Les textes posés ensuite par le
// code passent par t().
translateDom();
document.documentElement.classList.remove('i18n-pending');
for (const b of document.querySelectorAll('.lang-btn')) {
  b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  b.addEventListener('click', () => setLang(b.dataset.lang));
}
const canvas = $('screen');
const status = $('status');
// Page verrouillée sur un jeu (?media=…), cf. locked-game.js ; sinon null.
const locked = lockedGame(location.search, location.href);
// Chargement d'un média : l'écran le dit et le TO8 attend (media-loading.js).
const loading = createMediaLoading({
  overlay: $('media-loading'), title: $('media-loading-title'),
  size: $('media-loading-size'), banner: $('media-banner'),
});
if (locked) loading.start(locked.title);   // dès l'ouverture, avant même l'émulateur
const coarsePointer = matchMedia('(pointer: coarse)').matches;
// Phone header (toje-web.css, same media list): the port 1 button shows both halves.
const PHONE_HEADER = '(pointer: coarse) and (max-width: 560px), (pointer: coarse) and (orientation: landscape) and (max-height: 540px)';

// Réglages de confort du visiteur, dans son navigateur seulement.
const prefs = {
  get(key, fallback) {
    try { const v = localStorage.getItem(`toje.${key}`); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`toje.${key}`, JSON.stringify(value)); } catch { /* stockage indisponible */ }
  },
};

async function loadEmulator() {
  try {
    const teavm = await TeaVM.wasmGC.load(`toje.wasm?v=${BUILD.commit}`);   // même génération que la page
    teavm.exports.main([]);
    return teavm.exports;
  } catch (e) {
    // Deux causes courantes, à distinguer : fichiers absents (page ouverte en
    // file://, wasm non construit) ou navigateur trop ancien pour Wasm GC.
    const noGc = typeof WebAssembly === 'undefined' || e instanceof WebAssembly.CompileError;
    status.textContent = noGc
      ? t('navigateur sans WebAssembly GC (Chrome 119+, Firefox 120+, Safari 18.2+)')
      : t('échec du chargement : {error}', { error: e.message || e });
    if (locked) loading.failed(status.textContent);
    console.error(e);
    return null;
  }
}

// Version horodatée en tête de page : savoir quel build tourne, au téléphone
// comme au bureau. L'heure est rendue dans le fuseau du visiteur.
function showBuild() {
  const at = new Date(BUILD.time);
  const when = Number.isNaN(at.getTime()) ? BUILD.time
    : at.toLocaleString(locale, { day: '2-digit', month: '2-digit', year: 'numeric',
                                   hour: '2-digit', minute: '2-digit' });
  const commit = BUILD.commit && !BUILD.commit.startsWith('$') ? ` · ${BUILD.commit}${BUILD.dirty ? '+' : ''}` : '';
  $('build').textContent = `v${BUILD.version} · ${when}${commit}`;
  $('build-menu').textContent = $('build').textContent;   // the phone header leaves it to the options
}
showBuild();

const toje = await loadEmulator();
// Parties et disquettes modifiées : le magasin du navigateur (IndexedDB).
const store = toje ? await openSaveStore() : null;
if (toje) start(toje, store);
registerOffline();

// Hors ligne : le service worker garde ce qui a été chargé (sw.js). Ce que la
// première visite a chargé avant qu'il ne contrôle la page lui est signalé.
function registerOffline() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
    const urls = performance.getEntriesByType('resource').map(e => e.name)
      .filter(u => u.startsWith(location.origin));
    reg.active.postMessage({ cache: [location.href.split('#')[0], ...urls] });
  }).catch(e => console.warn('hors ligne indisponible', e));
}

function start(toje, store) {
  const [width, height, aspect, scanLines, sampleRate, ...windowRect] = toje.displayInfo();
  canvas.width = width;
  canvas.height = height;
  // Proportions d'affichage du domaine (pixel TO8 59:64) : la feuille de style
  // n'en porte aucune copie.
  document.documentElement.style.setProperty('--screen-aspect', String(aspect));
  // Agrandissement net et régulier : points égaux quelle que soit l'échelle.
  const screen = createScreenScaler(canvas, width, height, aspect);
  canvas.classList.toggle('gl', screen.webgl);
  // L'image du TO8 telle quelle (704 × 464) : un canvas WebGL ne se relit pas en 2D.
  window.tojeScreen = screen.source;

  // ── Son ────────────────────────────────────────────────────────────────
  let audio = null;      // { ctx, gain, next }
  let soundOn = true;

  function openAudio() {
    if (audio || !soundOn) return;
    // Le contexte tourne au taux du TO8 émulé (44,1 kHz) : sans cela, un
    // téléphone à 48 kHz doit rééchantillonner chaque tampon, et un navigateur
    // qui s'en dispense jouerait la musique 9 % trop aiguë et trop vite.
    let ctx;
    try { ctx = new AudioContext({ sampleRate, latencyHint: 'interactive' }); }
    catch { ctx = new AudioContext(); }   // navigateur qui refuse ce taux : il rééchantillonne
    const gain = ctx.createGain();
    gain.gain.value = 0.8;
    gain.connect(ctx.destination);
    audio = { ctx, gain, next: 0 };
    ctx.resume();
  }

  function audioRunning() {
    return audio !== null && audio.ctx.state === 'running' && soundOn;
  }

  function queueAudio(samples) {
    const { ctx, gain } = audio;
    const buffer = ctx.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(gain);
    // Sous-alimentation (onglet masqué, machine lente) : on repart un peu devant,
    // plutôt que de programmer dans le passé.
    if (audio.next < ctx.currentTime) {
      audio.next = ctx.currentTime + 0.03;
      stats.underruns++;
    }
    src.start(audio.next);
    audio.next += buffer.duration;
  }

  // ── Boucle ─────────────────────────────────────────────────────────────
  let wallDue = 0;
  let wallLast = performance.now();
  let framesThisSecond = 0;
  let fpsStamp = performance.now();
  let noticeUntil = 0;             // cf. notice()

  // Diagnostic de cadence, lisible depuis la console ou une recette Playwright :
  // trames émulées, coupures du son (file audio vidée), plus grosse rafale.
  // joy : dernier état envoyé à chaque port ; lastRemap : dernière touche TO8 redirigée ; mouse : x,y,boutons.
  const stats = { frames: 0, underruns: 0, maxBurst: 0, start: performance.now(), joy: ['', ''], lastRemap: null, mouse: null };
  window.tojeStats = stats;

  function step(withSound = true) {
    toje.runFrame();
    trackDrive();
    loading.onFrame();
    if (withSound && audioRunning()) queueAudio(toje.audio());
    framesThisSecond++;
    stats.frames++;
  }

  function framesDue(now) {
    if (audioRunning()) {
      const ahead = audio.next - audio.ctx.currentTime;
      return Math.max(0, Math.ceil((AUDIO_LEAD - ahead) / FRAME_SECONDS));
    }
    wallDue = Math.min(wallDue + (now - wallLast) / 1000 / FRAME_SECONDS, MAX_FRAMES_PER_TICK);
    return Math.floor(wallDue);
  }

  function present() {
    screen.draw(new Uint8ClampedArray(toje.pixels().buffer));
    updateCapsLed();
    updateDriveLed();
  }

  // Voyant du lecteur : un accès ne dure que quelques trames ; le voyant reste
  // allumé DRIVE_HOLD trames après le dernier (~240 ms, comme le pilote desktop),
  // sans quoi il clignoterait trop vite pour l'œil. Rangs de THMFC1.DriveActivity.
  const DRIVE_STATES = ['', 'seek', 'read', 'write'];
  const DRIVE_HOLD = 12;
  const driveLed = $('drive-led');
  let driveHeld = 0;
  let driveHold = 0;
  function trackDrive() {
    const activity = toje.diskActivity();
    if (activity !== 0) {
      driveHeld = activity;
      driveHold = DRIVE_HOLD;
    } else if (driveHold > 0 && --driveHold === 0) {
      driveHeld = 0;
    }
  }
  function updateDriveLed() {
    const state = DRIVE_STATES[driveHeld];
    if (driveLed.dataset.state !== state) driveLed.dataset.state = state;
  }

  // Voyant CAPS LOCK du clavier à l'écran : l'état du 6804, pas celui du clavier du PC.
  function updateCapsLed() {
    if (!keyboardOn) return;
    const on = toje.capsLock();
    if (on === capsShown) return;
    capsShown = on;
    keyboard.setCapsLock(on);
  }

  // Vitesse moyennée sur 5 s : compter une seule seconde tombe sur 49 ou 51
  // trames selon la phase, et l'affichage oscillait entre 98 et 102 % pour
  // une cadence exacte.
  const SPEED_WINDOW = 5;
  const perSecond = [];
  function updateStatus(now) {
    if (now - fpsStamp < 1000) return;
    perSecond.push({ frames: framesThisSecond, ms: now - fpsStamp });
    if (perSecond.length > SPEED_WINDOW) perSecond.shift();
    const frames = perSecond.reduce((sum, s) => sum + s.frames, 0);
    const seconds = perSecond.reduce((sum, s) => sum + s.ms, 0) / 1000;
    const speed = Math.round(frames / seconds * 2);   // 50 trames/s = 100 %
    if (now > noticeUntil) status.textContent = `${speed} %${audioRunning() ? '' : ` · ${t('muet')}`}`;
    framesThisSecond = 0;
    fpsStamp = now;
  }

  // ── Accélération ───────────────────────────────────────────────────────
  // Maintenue (bouton » ou F7, comme le pilote desktop), ou d'elle-même avec
  // « Chargements rapides » : tant que le voyant disque est allumé et que le
  // joueur ne touche à rien depuis IDLE_MS — un jeu qui charge, pas un jeu
  // qu'on joue. Son coupé : accéléré, il ne serait que du bruit. La vitesse
  // atteinte s'affiche en %, mesurée comme d'habitude.
  const TURBO_MAX = 10;            // ×10 au plus, plafond du pilote desktop
  const TURBO_BUDGET_MS = 12;      // de calcul par rafraîchissement : la page reste fluide
  const IDLE_MS = 2000;
  let turboHeld = false;
  let fastLoad = true;
  let turboOn = false;
  let lastInput = 0;
  function noteInput() { lastInput = performance.now(); }

  function turboWanted(now) {
    return turboHeld || (fastLoad && driveHeld !== 0 && now - lastInput > IDLE_MS);
  }

  function setTurbo(on) {
    turboOn = on;
    $('ff').classList.toggle('on', on);
    // En sortant, le son repart juste devant : la file s'est vidée pendant l'accélération.
    if (!on && audio) audio.next = audio.ctx.currentTime + 0.03;
    wallDue = 0;
  }

  function runTurbo(now) {
    const due = Math.min((now - wallLast) / 1000 / FRAME_SECONDS, MAX_FRAMES_PER_TICK) * TURBO_MAX;
    const start = performance.now();
    let n = 0;
    while (n < due && performance.now() - start < TURBO_BUDGET_MS) {
      step(false);
      n++;
    }
    return n;
  }

  function runNormal(now) {
    const n = Math.min(framesDue(now), MAX_FRAMES_PER_TICK);
    for (let i = 0; i < n; i++) {
      step();
      wallDue = Math.max(0, wallDue - 1);
    }
    return n;
  }

  // Une exception dans une trame ne doit jamais arrêter la boucle : sans le
  // finally, le rafraîchissement suivant n'est pas demandé et l'émulateur se fige.
  // ── Pause ──────────────────────────────────────────────────────────────
  // À la demande (bouton, touche Pause), onglet caché, ou tiroir des options
  // ouvert au téléphone : on choisit un jeu, la partie ne file pas pendant ce
  // temps. Pendant le chargement d'un média aussi : le menu du TO8, déjà affiché,
  // répondrait « No Disk ». Le son est suspendu avec la machine.
  let userPaused = false;
  let pausedShown = false;
  function isPaused() {
    return userPaused || loading.active() || document.hidden || document.body.classList.contains('menu-open');
  }
  function syncPause(now) {
    const paused = isPaused();
    if (paused === pausedShown) return paused;
    pausedShown = paused;
    if (audio && soundOn) {
      if (paused) audio.ctx.suspend();
      else audio.ctx.resume().then(() => { audio.next = audio.ctx.currentTime + 0.03; });
    }
    wallDue = 0;
    wallLast = now;
    if (paused && !loading.active()) status.textContent = 'pause';
    return paused;
  }
  function setUserPaused(on) {
    userPaused = on;
    setPressed($('pause'), on);
    $('pause').textContent = on ? t('Reprendre') : t('Pause');
    $('pause-bar').hidden = !on;
  }

  // Image suivante : met en pause, puis avance jusqu'à ce que le programme
  // affiche une autre page vidéo (une trame s'il n'en change pas). Le son de ces
  // trames n'est pas joué : elles sont calculées d'un coup.
  function nextImage() {
    if (loading.active()) return;
    if (!userPaused) setUserPaused(true);
    pollJoystick();
    const frames = toje.stepImage();
    for (let i = 0; i < frames; i++) loading.onFrame();
    trackDrive();
    stats.frames += frames;
    present();
  }

  function tick(now) {
    try {
      if (syncPause(now)) return;
      pollJoystick();
      const turbo = turboWanted(now);
      if (turbo !== turboOn) setTurbo(turbo);
      const n = turbo ? runTurbo(now) : runNormal(now);
      wallLast = now;
      stats.maxBurst = Math.max(stats.maxBurst, n);
      if (n > 0) present();
      updateStatus(now);
    } catch (e) {
      stats.errors = (stats.errors || 0) + 1;
      console.error(e);
      status.textContent = t('erreur d\'émulation : {error}', { error: e.message || e });
    } finally {
      requestAnimationFrame(tick);
    }
  }

  // Toute touche du TO8 passe par ici. Un média se charge : rien n'est enfoncé
  // (la machine en pause garderait la touche pour la suite), un relâché passe.
  function pressKey(code, down) {
    if (!(down && loading.active())) toje.pressKey(code, down);
  }
  function pressNamedKey(name, down) {
    return down && loading.active() ? true : toje.key(name, down);
  }

  // Le navigateur n'ouvre le son qu'après un geste : n'importe lequel suffit.
  const startHint = $('start');
  startHint.hidden = false;
  function firstGesture() {
    startHint.hidden = true;
    openAudio();
    // Contexte créé sans geste (jeu lancé par l'adresse) : le navigateur l'a
    // laissé suspendu, ce premier geste le réveille.
    if (audio && soundOn && !isPaused() && audio.ctx.state === 'suspended') {
      audio.ctx.resume().then(() => { audio.next = audio.ctx.currentTime + 0.03; });
    }
    keepScreenAwake();
  }
  document.addEventListener('pointerdown', firstGesture, { capture: true });
  startHint.addEventListener('click', () => canvas.focus());

  // Un téléphone qui se met en veille au milieu d'une partie : on l'en empêche.
  let wakeLock = null;
  async function keepScreenAwake() {
    if (wakeLock || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch { /* refusé (batterie faible, réglage) : sans conséquence */ }
  }
  document.addEventListener('visibilitychange', () => { if (audio) keepScreenAwake(); });

  // ── Médias ─────────────────────────────────────────────────────────────
  // Un média, d'où qu'il vienne (bibliothèque, fichier, glisser-déposer),
  // part vers le bon connecteur selon son extension ; .sap reste une disquette.
  // La page garde les octets de chacun : une partie sauvegardée les remonte.
  let media = { disks: [null, null], cart: null, sd: null };   // { name, bytes }

  // Médias récents : les derniers chargés, octets compris (un fichier ouvert n'a pas d'adresse).
  const recentMedia = !locked && store ? createRecentMedia(store) : null;

  // « Disquette choisie » : Démarrer (redémarre dessus) ou un lecteur, où elle
  // entre sans redémarrer — un jeu qui demande sa disquette 2. Revient à
  // Démarrer après chaque insertion, pour ne pas surprendre au média suivant.
  let target = 'boot';
  function setTarget(value) {
    target = value;
    for (const b of document.querySelectorAll('.target-btn')) setPressed(b, b.dataset.target === value);
  }
  for (const b of document.querySelectorAll('.target-btn')) {
    b.addEventListener('click', () => setTarget(b.dataset.target));
  }

  function showMedia() {
    const parts = [];
    media.disks.forEach((d, i) => {
      if (d) parts.push(t('lecteur {n} : {title}', { n: i + 1, title: d.label || titleOf(d.name) }) + (d.myDisk ? t(' (inscriptible)') : ''));
    });
    if (media.cart) parts.push(t('cartouche : {title}', { title: titleOf(media.cart.name) }));
    if (media.sd) parts.push(t('carte SD : {title}', { title: titleOf(media.sd.name) }));
    $('disk-name').textContent = parts.length ? parts.join(' · ') : t('aucun');
    const first = media.disks[0];
    $('copy-link').hidden = !gameMedia.link();
    $('disk-download').hidden = !first;
    // Copie de travail : du premier lecteur qui porte un original .fd.
    copyDrive = media.disks.findIndex(d => d && !d.myDisk && formatOf(d.name) === 'fd');
    $('disk-copy').hidden = copyDrive < 0;
    $('disk-copy').textContent = t('Copie de travail (lecteur {n})', { n: copyDrive + 1 });
  }
  let copyDrive = -1;

  // Les réglages d'un jeu (touches tactiles et du clavier) suivent le jeu
  // démarré ; une disquette glissée dans un lecteur en fait partie.
  function gameChanged() {
    touchKeys.forGame(gameMedia.key());
    bindings.forGame(gameMedia.key());
    bindingsPanel.render();
    myDisks.apply();
    setMouseMode(prefs.get(`mouse.${gameMedia.key()}`, false));
    setTwoPlayers(prefs.get(`two.${gameMedia.key()}`, false));
    showMedia();
    renderMyDisks();
    saves.renderSlots();
  }

  // myDisk / label : une disquette de « Mes disquettes » (my-disks.js), la seule
  // inscriptible ; un original reste languette posée.
  async function mount(name, bytes, { fromLibrary = false, link = null, myDisk = null, label = null, drive = null, gesture = true, announce = true } = {}) {
    const format = formatOf(name) || 'fd';
    const isDisk = format !== 'rom' && format !== 'sd';
    const swap = isDisk && (drive !== null || target !== 'boot');
    const entry = { name, bytes, fromLibrary, link, myDisk, label };
    if (media.sd) await myDisks.keep(true);   // la carte remplacée garde ses dernières écritures
    if (format === 'sd') await withSaves(entry);
    $('fetch-blocked').hidden = true;   // un autre média répond à la question
    noticeUntil = 0;
    // Une disquette « à moi » a déjà sa liste ; une page verrouillée n'a pas d'historique.
    if (recentMedia && !myDisk) recentMedia.remember(name, bytes).then(renderRecent, e => console.error(e));
    if (swap) {
      if (drive === null) drive = Number(target);
      toje.swapDisk(drive, entry.bytes, name);
      media.disks[drive] = entry;
      status.textContent = t('{label} → lecteur {n}', { label: label || titleOf(name), n: drive + 1 });
      if (announce) loading.inserted(status.textContent);
      setTarget('boot');
    } else {
      // Souris retenue pour ce jeu : branchée avant le démarrage, le moniteur la détecte.
      toje.setMouse(prefs.get(`mouse.${baseName(name)}`, false));
      let ok = true;
      if (format === 'rom') toje.insertCartridge(bytes);
      else if (format === 'sd') ok = toje.insertSdCard(entry.bytes, name);
      else toje.insertDisk(entry.bytes, name);
      media = { disks: [isDisk ? entry : null, null],
                cart: format === 'rom' ? entry : null,
                sd: format === 'sd' && ok ? entry : null };
      status.textContent = ok ? entry.label || titleOf(name) : t('carte SDDrive non activée');
      if (ok) loading.booting(entry.label || titleOf(name));
      else loading.failed(status.textContent);
      if (fromLibrary) prefs.set('lastGame', name);
      if (!locked) $('game-disks').hidden = true;   // les disquettes du jeu d'avant
    }
    gameChanged();
    menu.close();
    if (gesture) firstGesture();   // sans geste (adresse), l'invite au son reste affichée
    canvas.focus();
  }

  /** Une carte SDDrive reprend les sauvegardes déjà faites sur ce même original. */
  async function withSaves(entry) {
    if (entry.myDisk) {
      const mine = await myDisks.load(entry.myDisk);
      entry.origin = mine && mine.origin;
      return;
    }
    entry.origin = originOf(entry.bytes);
    const mine = await myDisks.cardFrom(entry.name, entry.origin);
    if (mine) Object.assign(entry, { bytes: mine.bytes, myDisk: mine.id, label: mine.label });
  }

  // Ce qu'une partie sauvegardée retient des médias, et comment les remonter
  // sans redémarrer : la carte d'abord (elle réinitialise la machine), puis le
  // reste. Une disquette est prise telle que le TO8 l'a laissée.
  const gameMedia = {
    list() {
      const list = [];
      media.disks.forEach((d, drive) => {
        if (d) list.push({ kind: 'disk', drive, ...d, bytes: toje.diskBytes(drive) || d.bytes });
      });
      if (media.cart) list.push({ kind: 'cart', ...media.cart });
      if (media.sd) list.push({ kind: 'sd', ...media.sd, bytes: toje.diskBytes(SD_CARD) || media.sd.bytes });
      return list;
    },
    /** Clé stable des réglages du jeu : le fichier démarré. */
    key() {
      if (locked) return locked.key;   // une disquette 2 au lecteur 1 reste le même jeu
      const first = this.list()[0];
      return first ? baseName(first.name) : 'TO8';
    },
    title() {
      if (locked) return locked.title;
      const first = this.list()[0];
      return first ? first.label || titleOf(first.name) : 'TO8';
    },
    /** Lien qui relance ce jeu : bibliothèque ou média d'un autre site ; sinon null. */
    link() {
      const first = this.list()[0];
      if (!first || !(first.fromLibrary || first.link)) return null;
      const query = first.link ? [first.link].flat().map(url => `media=${encodeURIComponent(url)}`).join('&') : `jeu=${encodeURIComponent(first.name)}`;
      return `${location.origin}${location.pathname}?${query}`;
    },
    remount(list) {
      myDisks.keep(true);
      loading.clear();
      toje.ejectAll();
      media = { disks: [null, null], cart: null, sd: null };
      for (const m of list.filter(m => m.kind === 'sd')) { toje.restoreSdCard(m.bytes, m.name); media.sd = m; }
      for (const m of list.filter(m => m.kind === 'cart')) { toje.restoreCartridge(m.bytes); media.cart = m; }
      for (const m of list.filter(m => m.kind === 'disk')) { toje.swapDisk(m.drive, m.bytes, m.name); media.disks[m.drive] = m; }
      gameChanged();
      startHint.hidden = true;
      menu.close();
      canvas.focus();
    },
  };

  // Touches du TO8 à côté de A et B, réglées pour chaque jeu.
  const choices = keyChoices(toje);
  const touchKeys = createTouchKeys($('touch-keys'), $('touch-keys-settings'), choices,
    pressKey, prefs, noteInput);

  // Touches de jeu et redirections vers le TO8, au clavier comme à la manette.
  const bindings = createBindings(prefs);
  const bindingsPanel = createBindingsPanel($('bindings'), bindings, choices);

  // Mes disquettes : vierges et copies de travail, inscriptibles, dans le navigateur.
  const myDisks = createMyDisks({
    toje, store,
    drives: () => media.disks,
    card: () => media.sd,
    busy: () => driveHeld !== 0,
    onStatus: text => { status.textContent = text; },
    onChange: () => renderMyDisks(),
  });

  async function renderMyDisks() {
    const list = $('my-disks');
    const disks = await myDisks.list();
    list.replaceChildren(...disks.map(d => {
      const row = document.createElement('div');
      row.className = 'my-disk';
      const mountedIn = media.disks.findIndex(m => m && m.myDisk === d.id);
      const name = document.createElement('span');
      name.className = 'my-disk-name';
      name.textContent = d.label;
      const when = document.createElement('small');
      const isCard = d.format === 'sd';
      const inserted = isCard && media.sd && media.sd.myDisk === d.id;
      when.textContent = (inserted ? t('carte insérée · ') : '') + (mountedIn >= 0 ? t('au lecteur {n} · ', { n: mountedIn + 1 }) : '')
        + new Date(d.updated).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      name.append(when);
      const button = (text, title, action) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'keycap small';
        b.textContent = text;
        b.title = title;
        b.addEventListener('click', action);
        return b;
      };
      row.append(name,
        button(t('Insérer'), isCard ? t('Redémarre le TO8 sur cette carte SDDrive') : t('Suit « Disquette choisie » : redémarre dessus, ou entre dans le lecteur choisi'), async () => {
          const r = await myDisks.load(d.id);
          if (r) await mount(r.source, r.bytes, { myDisk: d.id, label: r.label });
        }),
        button('⤓', isCard ? t('Télécharger en .sd') : t('Télécharger en .fd'), () => myDisks.download({ id: d.id })),
        button('✎', t('Renommer'), async () => {
          const label = prompt(t('Nom de la disquette :'), d.label);
          if (!label || !label.trim()) return;
          await myDisks.rename(d.id, label.trim());
          for (const m of [...media.disks, media.sd]) if (m && m.myDisk === d.id) m.label = label.trim();
          showMedia();
        }),
        button('×', t('Supprimer'), async () => {
          if (!confirm(t('Supprimer « {label} » de ce navigateur ?', { label: d.label }))) return;
          // Restée au lecteur, elle n'est plus rangée nulle part : on la protège.
          for (const m of [...media.disks, media.sd]) if (m && m.myDisk === d.id) m.myDisk = null;
          myDisks.apply();
          await myDisks.remove(d.id);
          showMedia();
        }));
      return row;
    }));
    $('my-disks-empty').hidden = disks.length > 0;
  }

  // Fabrique de cartes SDDrive (.sdi), listes gardées dans le navigateur.
  if (!locked) {
    createSdCards({ toje, store, list: $('sd-cards'), create: $('sd-card-new'), input: $('sd-card-input'),
      onStatus: text => { noticeUntil = performance.now() + NOTICE_MS; status.textContent = text; },
      onFailed: notice });
  }

  async function renderRecent() {
    if (!recentMedia) return;
    const entries = await recentMedia.list();
    $('recent-box').hidden = entries.length === 0;
    $('recent-list').replaceChildren(...entries.map(e => {
      const row = document.createElement('div');
      row.className = 'recent-item';
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'lib-item';
      item.title = t('Charger {name} (suit « Disquette choisie »)', { name: e.name });
      const format = formatOf(e.name) || 'fd';
      const badge = document.createElement('span');
      badge.className = `badge badge-${format}`;
      badge.textContent = format.toUpperCase();
      const name = document.createElement('span');
      name.className = 'lib-name';
      name.textContent = titleOf(e.name);
      const when = document.createElement('small');
      when.textContent = new Date(e.used).toLocaleString(locale,
        { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      name.append(when);
      item.append(badge, name);
      item.addEventListener('click', async () => {
        const bytes = await recentMedia.load(e.name);
        if (bytes) await mount(e.name, bytes);
        else renderRecent();
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'keycap small';
      remove.textContent = '×';
      remove.title = t('Retirer de la liste');
      remove.addEventListener('click', async () => { await recentMedia.remove(e.name); renderRecent(); });
      row.append(item, remove);
      return row;
    }));
  }
  $('recent-clear').addEventListener('click', async () => {
    if (!recentMedia) return;
    await recentMedia.clear();
    renderRecent();
  });
  renderRecent();

  // Fichiers du visiteur : médias, archives, ou volumes d'une archive découpée.
  async function openAll(files) {
    if (files.length === 0) return;
    try {
      await startLoading(titleOf(files[0].name));
      const read = [...files].map(async f => ({ name: f.name, bytes: new Int8Array(await f.arrayBuffer()) }));
      await launch(await openFiles(await Promise.all(read)));
    } catch (e) { loadFailed(e); }
  }

  // Un média hébergé ailleurs, zippé ou non, dont le visiteur donne l'adresse.
  // Plusieurs adresses, séparées par des espaces : les disquettes d'un jeu, ou les
  // volumes d'une archive découpée.
  $('open-url').addEventListener('submit', async e => {
    e.preventDefault();
    const wanted = $('open-url-input').value.trim().split(/\s+/).map(link => mediaAt(link));
    if (wanted.includes(null)) {
      notice(t('adresse à donner : un lien direct vers un .fd, .sap, .sd, .rom, .zip ou .7z'));
      return;
    }
    const [first] = wanted;
    const title = first.unnamed ? new URL(first.url).host : titleOf(first.name);
    try {
      await launch(await download({ title, untitled: first.unnamed, media: wanted }), { link: wanted.map(m => m.url) });
      $('open-url-input').value = '';
    } catch (error) { loadFailed(error); }
  });

  const menu = createMenu($('menu-toggle'), $('menu'), $('menu-backdrop'), $('menu-close'));
  // Jeu verrouillé : ni bibliothèque ni fichier à ouvrir, seulement ses médias.
  const library = locked ? null : createLibrary($('library'), [...document.querySelectorAll('.lib-chips .chip')],
    $('lib-search'), BUILD.commit, mount,
    { onLoading: startLoading, onFailed: notice });
  if (locked) {
    showLockedTitle();
    $('brand-sub').classList.add('game-name');   // shown beside the logo on phones too
    for (const id of ['open-file', 'open-url', 'library-box', 'help', 'sd-cards-box']) $(id).hidden = true;
  }

  function showLockedTitle() {
    document.title = `${locked.title} — TOJE`;
    $('brand-sub').textContent = locked.title;
  }

  $('disk-input').addEventListener('change', e => {
    openAll([...e.target.files]);     // copie : vider le champ vide aussi sa liste
    e.target.value = '';
  });

  const frame = $('screen-frame');
  const hint = $('drop-hint');
  frame.addEventListener('dragover', e => { e.preventDefault(); hint.hidden = Boolean(locked); });
  frame.addEventListener('dragleave', () => { hint.hidden = true; });
  frame.addEventListener('drop', e => {
    e.preventDefault();
    hint.hidden = true;
    if (locked) return;
    openAll(e.dataTransfer.files);
  });

  // ── Boutons ────────────────────────────────────────────────────────────
  function setPressed(button, on) {
    button.setAttribute('aria-pressed', String(on));
  }

  $('reset').addEventListener('click', () => { toje.reset(); menu.close(); canvas.focus(); });

  $('pause').addEventListener('click', () => { setUserPaused(!userPaused); canvas.focus(); });
  $('pause-resume').addEventListener('click', () => { setUserPaused(false); canvas.focus(); });
  $('next-image').addEventListener('click', () => { nextImage(); canvas.focus(); });
  $('capture').addEventListener('click', () => saveScreenshot(screen.source, aspect, gameMedia.title()));

  // Un lien qui lance ce jeu (bibliothèque ou autre site), à partager.
  $('copy-link').addEventListener('click', async () => {
    const url = gameMedia.link();
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = t('lien copié');
    } catch {
      prompt(t('Lien vers ce jeu :'), url);   // presse-papiers refusé : on le montre
    }
  });

  // Mes disquettes (my-disks.js). La copie de travail prend la place de
  // l'original dans son lecteur, sans redémarrer : le jeu a déjà passé son
  // contrôle anti-copie sur l'original, il écrit désormais sur la copie.
  $('disk-download').addEventListener('click', () => myDisks.download({ drive: 0 }));
  $('disk-copy').addEventListener('click', async () => {
    const drive = copyDrive;
    const original = media.disks[drive];
    const id = await myDisks.copyOf(drive);
    if (!id) return;
    const r = await myDisks.load(id);
    await mount(r.source, r.bytes, { myDisk: id, label: r.label, drive, fromLibrary: original.fromLibrary, link: original.link });
    status.textContent = t('copie de travail au lecteur {n} — l’original est intact', { n: drive + 1 });
  });
  $('disk-new').addEventListener('click', async () => {
    const label = prompt(t('Nom de la nouvelle disquette :'), t('Disquette vierge'));
    if (!label || !label.trim()) return;
    const id = await myDisks.blank(label.trim());
    const r = await myDisks.load(id);
    // Dans le lecteur choisi ; sinon le premier libre, le 2 si le 1 porte le jeu.
    const drive = target !== 'boot' ? Number(target) : media.disks[0] ? 1 : 0;
    await mount(r.source, r.bytes, { myDisk: id, label: r.label, drive });
    setTarget('boot');
    status.textContent = t('{label} : vierge, au lecteur {n}', { label: r.label, n: drive + 1 });
  });

  // Dernier jeu de la bibliothèque, proposé au retour quand aucune partie n'est en cours.
  function offerRelaunch(file, load) {
    $('resume-verb').textContent = t('Relancer');
    $('resume-title').textContent = titleOf(file);
    $('resume-when').textContent = t('dernier jeu lancé');
    $('resume-thumb').hidden = true;
    $('resume').hidden = false;
    startHint.hidden = true;
    $('resume-yes').onclick = () => { $('resume').hidden = true; load(file); };
    $('resume-no').onclick = () => { $('resume').hidden = true; prefs.set('lastGame', null); };
  }

  const volume = createVolumeControl(toje, prefs, {
    quick: $('vol-quick'), quickLabel: $('vol-quick-label'),
    slider: $('vol-slider'), level: $('vol-level'), down: $('vol-down'), up: $('vol-up'),
  }, text => { status.textContent = text; });
  window.tojeVolume = volume;      // recettes Playwright

  $('sound').addEventListener('click', e => {
    soundOn = !soundOn;
    setPressed(e.currentTarget, soundOn);
    if (soundOn) openAudio();
    if (audio) soundOn ? audio.ctx.resume() : audio.ctx.suspend();
  });

  // Plein écran : l'écran seul au bureau ; toute la page (manette, clavier)
  // dès que les commandes tactiles sont affichées, en paysage si possible.
  $('fullscreen').addEventListener('click', async () => {
    menu.close();
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    const target = touchOn || keyboardOn ? document.documentElement : frame;
    try {
      await target.requestFullscreen({ navigationUI: 'hide' });
      if (touchOn && screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch { /* iPhone : pas d'API plein écran hors vidéo — « Sur l'écran d'accueil » à la place */ }
    canvas.focus();
  });

  // ── Manette tactile et clavier à l'écran ──────────────────────────────
  const touchPad = createTouchPad($('stick'), $('fire'), JOY);
  let touchOn = false;
  function setTouch(on) {
    touchOn = on;
    $('fire').hidden = !on;
    showPointerMode();
    document.body.classList.toggle('touch', on);
    setPressed($('touch-mode'), on);
    if (!on) touchPad.reset();
    prefs.set('touch', on);
  }
  $('touch-mode').addEventListener('click', () => setTouch(!touchOn));

  // Two players on one phone: a second touch pad at the top, upside down for
  // the player facing the first one, plays on the other port. Phone only, with
  // the touch pad; it needs the joystick on port 1, so it unplugs the mouse
  // (no reboot needed for that). Kept per game.
  const touchPad2 = createTouchPad($('stick2'), $('fire2'), JOY, { upsideDown: true });
  let twoOn = false;
  function setTwoPlayers(on) {
    twoOn = on && touchOn && !mouseOn;
    if (twoOn && keyboardOn) setKeyboard(false);
    if (twoOn && document.body.classList.contains('menu-open')) menu.close();
    document.body.classList.toggle('two', twoOn);
    $('stick2').hidden = !twoOn;
    $('fire2').hidden = !twoOn;
    $('one-player').hidden = !twoOn;
    setPressed($('two-players'), twoOn);
    if (!twoOn) touchPad2.reset();
  }
  function chooseTwoPlayers(on) {
    if (on && mouseOn) {
      prefs.set(`mouse.${gameMedia.key()}`, false);
      setMouseMode(false);
    }
    setTwoPlayers(on);
    prefs.set(`two.${gameMedia.key()}`, twoOn);
    canvas.focus({ preventScroll: true });
  }
  $('two-players').addEventListener('click', () => { firstGesture(); chooseTwoPlayers(true); });
  $('one-player').addEventListener('click', () => chooseTwoPlayers(false));

  let keyboardOn = false;
  let keyboard = null;     // { setCapsLock } une fois dessiné
  let capsShown = null;
  function setKeyboard(on) {
    if (on && !keyboard) {
      const zoom = createKeyboardZoom($('keyboard'), prefs.get('kbZoom', 1), z => prefs.set('kbZoom', z));
      keyboard = buildKeyboard(zoom.inner, toje, (sc, down) => { noteInput(); pressKey(sc, down); });
      requestAnimationFrame(zoom.refresh);   // une fois les touches mesurables
      capsShown = null;
    }
    keyboardOn = on;
    $('keyboard').hidden = !on;
    document.body.classList.toggle('kb', on);
    setPressed($('kb-mode'), on);
    setPressed($('kb-quick'), on);
    prefs.set('keyboard', on);
  }
  $('kb-mode').addEventListener('click', () => setKeyboard(!keyboardOn));
  // Bouton rapide de l'en-tête : déplie le clavier et l'amène à l'écran.
  $('kb-quick').addEventListener('click', () => {
    setKeyboard(!keyboardOn);
    if (keyboardOn) $('keyboard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    canvas.focus({ preventScroll: true });
  });

  // Clavier du téléphone (phone-keyboard.js) : sur les écrans tactiles seulement.
  $('phone-kb').hidden = !coarsePointer;
  const phoneKeyboard = createPhoneKeyboard({
    toje, input: $('phone-kb-input'), button: $('phone-kb'),
    press: pressKey,
    key: pressNamedKey,
    onInput: () => { firstGesture(); noteInput(); },
  });
  stats.phoneTyped = () => phoneKeyboard.typed();

  // « Turbo disque » du pilote desktop : délais moteur du lecteur supprimés.
  function setDiskTurbo(on) {
    toje.setDiskTurbo(on);
    setPressed($('disk-turbo'), on);
    prefs.set('diskTurbo', on);
  }
  $('disk-turbo').addEventListener('click', e => {
    setDiskTurbo(e.currentTarget.getAttribute('aria-pressed') !== 'true');
    canvas.focus();
  });

  // Extension MIDI : carte EF5860 et MT-32 émulé, débranchés par défaut ; ROM
  // téléchargées au premier branchement (mt32-extension.js).
  const mt32 = createMt32Extension({
    toje, button: $('midi-mt32'), state: $('midi-mt32-state'), commit: BUILD.commit, prefs,
    onChange: () => canvas.focus({ preventScroll: true }),
  });
  stats.mt32 = () => ({ on: mt32.isOn(), ready: mt32.ready(), state: $('midi-mt32-state').textContent });

  // Écran cathodique : cosmétique, éteint par défaut — l'image brute reste la référence.
  const crt = createCrtScreen(canvas, $('crt'), scanLines);
  function setCrt(on) {
    crt.set(on);
    setPressed($('crt-mode'), on);
    prefs.set('crt', on);
  }
  // Pixels nets : points sur un nombre entier de pixels réels, sans lissage.
  function setPixelPerfect(on) {
    screen.setPixelPerfect(on);
    setPressed($('pixel-mode'), on);
    prefs.set('pixelPerfect', on);
  }
  $('pixel-mode').addEventListener('click', e => {
    setPixelPerfect(e.currentTarget.getAttribute('aria-pressed') !== 'true');
    canvas.focus();
  });
  setPixelPerfect(prefs.get('pixelPerfect', false));

  $('crt-mode').addEventListener('click', e => {
    setCrt(e.currentTarget.getAttribute('aria-pressed') !== 'true');
    canvas.focus();
  });

  // Accélérer tant qu'on appuie.
  const ff = $('ff');
  ff.addEventListener('pointerdown', e => { ff.setPointerCapture(e.pointerId); turboHeld = true; e.preventDefault(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    ff.addEventListener(type, () => { turboHeld = false; });
  }

  function setFastLoad(on) {
    fastLoad = on;
    setPressed($('fast-load'), on);
    prefs.set('fastLoad', on);
  }
  $('fast-load').addEventListener('click', e => {
    setFastLoad(e.currentTarget.getAttribute('aria-pressed') !== 'true');
    canvas.focus();
  });

  // ── Port 1 : manette ou souris Thomson (mouse-pointer.js) ─────────────
  // Retenu pour chaque jeu. Brancher la souris demande un redémarrage la
  // première fois (le moniteur ne la détecte qu'au démarrage) ; la débrancher,
  // non : la manette est rendue à l'instant.
  const mouse = createMousePointer({ toje, canvas, pad: $('mouse-pad'), windowRect, onInput: noteInput });
  let mouseOn = false;
  function showPointerMode() {
    $('stick').hidden = !touchOn || mouseOn;
    $('mouse-pad').hidden = !touchOn || !mouseOn;
    $('two-players').hidden = !touchOn || !coarsePointer;
    if (twoOn && (!touchOn || mouseOn)) setTwoPlayers(false);
    setPressed($('pointer-mode'), mouseOn);
    for (const half of $('pointer-mode').querySelectorAll('.half')) half.classList.toggle('on', String(mouseOn) === half.dataset.mouse);
    $('pointer-mode').querySelector('.mode-label').textContent = mouseOn ? t('Souris') : t('Manette');
    for (const b of document.querySelectorAll('.ptr-btn')) setPressed(b, String(mouseOn) === b.dataset.mouse);
    for (const b of document.querySelectorAll('#fire .fire-btn')) b.textContent = mouseOn ? b.dataset.mouse : b.dataset.joy;
  }
  /** Mode du port 1, sans redémarrer ; rend vrai si le moniteur doit encore détecter la souris. */
  function setMouseMode(on) {
    const reboot = toje.setMouse(on);
    mouseOn = on;
    mouse.setActive(on);
    showPointerMode();
    return reboot;
  }
  async function chooseMouse(on) {
    if (on === mouseOn) return;
    const first = gameMedia.list()[0];
    if (on && first && !confirm(t('Brancher la souris redémarre le TO8 (le moniteur ne la détecte qu’au démarrage). Redémarrer {title} ?', { title: gameMedia.title() }))) return;
    prefs.set(`mouse.${gameMedia.key()}`, on);
    if (!setMouseMode(on)) { status.textContent = on ? t('souris au port 1') : t('manette au port 1'); return; }
    // Redémarrage sur le même média : mount rebranche la souris avant le reset.
    if (first) {
      setTarget('boot');
      await mount(first.name, first.bytes, { fromLibrary: first.fromLibrary, link: first.link, myDisk: first.myDisk, label: first.label });
    } else {
      toje.reset();
    }
    status.textContent = t('souris branchée : le TO8 redémarre');
  }
  // On a phone a half chooses its mode; elsewhere, and from the keyboard, the button toggles.
  $('pointer-mode').addEventListener('click', e => {
    firstGesture();
    const half = matchMedia(PHONE_HEADER).matches && e.target.closest('.half');
    chooseMouse(half ? half.dataset.mouse === 'true' : !mouseOn);
    canvas.focus();
  });
  for (const b of document.querySelectorAll('.ptr-btn')) {
    b.addEventListener('click', () => chooseMouse(b.dataset.mouse === 'true'));
  }

  // ── Clavier du PC et manettes ─────────────────────────────────────────
  // input-bindings.js dit ce que fait chaque touche et chaque bouton ;
  // bindings-panel.js les fait régler. Ordre de lecture d'une touche du PC :
  // case du panneau en attente, touche du TO8 redirigée pour ce jeu, touche de
  // jeu (si « Clavier = manette »), enfin la touche TO8 à la même position.
  let keyboardJoystick;
  const keyJoy = { dirs: 0, a: false, b: false };
  function setKeyboardJoystick(on) {
    keyboardJoystick = on;
    setPressed($('joy-mode'), on);
    keyJoy.dirs = 0; keyJoy.a = false; keyJoy.b = false;
  }
  setKeyboardJoystick(keyboardPlays(location.search));
  $('joy-mode').addEventListener('click', () => {
    setKeyboardJoystick(!keyboardJoystick);
    canvas.focus();
  });

  let joyPort = 0;
  let lastJoy = ['', ''];          // dernier état envoyé à chaque port
  function setPort(port) {
    toje.joystick(0, 0, false, false);         // relâche les deux ports
    toje.joystick(1, 0, false, false);
    lastJoy = ['', ''];
    joyPort = port;
    for (const o of document.querySelectorAll('.seg-btn')) setPressed(o, Number(o.dataset.port) === port);
    prefs.set('port', port);
  }
  for (const b of document.querySelectorAll('.seg-btn')) {
    b.addEventListener('click', () => { setPort(Number(b.dataset.port)); canvas.focus(); });
  }

  // Touche du TO8 frappée par une source redirigée, et tenue jusqu'au relâché.
  const remapHeld = new Map();     // source (+ manette) → code TO8
  function remapPress(held, source, down) {
    if (!down) {
      if (!remapHeld.has(held)) return false;
      toje.pressKey(remapHeld.get(held), false);
      stats.lastRemap = { code: remapHeld.get(held), down: false };
      remapHeld.delete(held);
      return true;
    }
    const code = bindings.remapOf(source);
    if (code === null) return false;
    remapHeld.set(held, code);
    pressKey(code, true);
    stats.lastRemap = { code, down: true };
    return true;
  }

  function joystickKey(source, down) {
    if (!keyboardJoystick) return false;
    const action = bindings.joyOf(source);
    if (!action) return false;
    if (action.id === 'a' || action.id === 'b') keyJoy[action.id] = down;
    else keyJoy.dirs = down ? keyJoy.dirs | JOY[action.id] : keyJoy.dirs & ~JOY[action.id];
    return true;
  }

  const swallowed = new Set();     // touches prises par le panneau : leur relâché aussi
  function onKey(e, down) {
    if (e.ctrlKey && e.code === 'KeyR') return;     // laisse recharger la page
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    const source = `key:${e.code}`;
    if (down && !e.repeat && bindingsPanel.offer(source, e.key)) {
      swallowed.add(e.code);
      e.preventDefault();
      return;
    }
    if (!down && swallowed.delete(e.code)) { e.preventDefault(); return; }
    firstGesture();
    if (e.code === 'F7') { turboHeld = down; e.preventDefault(); return; }
    if (e.code === 'F8' || e.code === 'F9') {      // répétition permise : maintenir fait glisser
      if (down) volume.step(e.code === 'F9' ? 1 : -1);
      e.preventDefault();
      return;
    }
    if (e.code === 'Pause' || e.code === 'F6') {
      if (down && !e.repeat) setUserPaused(!userPaused);
      e.preventDefault();
      return;
    }
    if (e.code === 'F10') { if (down) nextImage(); e.preventDefault(); return; }   // maintenue : les images défilent
    if (e.repeat) { e.preventDefault(); return; }    // le 6804 répète lui-même
    noteInput();
    if (remapPress(source, source, down) || joystickKey(source, down) || pressNamedKey(e.code, down)) e.preventDefault();
  }
  window.addEventListener('keydown', e => onKey(e, true));
  window.addEventListener('keyup', e => onKey(e, false));
  window.addEventListener('blur', () => {
    keyJoy.dirs = 0; keyJoy.a = false; keyJoy.b = false;
    for (const held of [...remapHeld.keys()]) remapPress(held, null, false);
    touchPad.reset();
    touchPad2.reset();
  });

  // Manettes réelles : la première sur le port choisi, la seconde sur l'autre.
  const padPressed = new Map();    // index de manette → boutons enfoncés à la lecture précédente
  let padsShown = null;
  function showPads(pads, active) {
    const names = pads.map((p, i) => `${padName(p.id)} → port ${(i === 0 ? joyPort : 1 - joyPort) + 1}`);
    const text = names.join(' · ');
    const led = pads.length === 0 ? 'off' : active ? 'seek' : 'read';
    if ($('pad-led').dataset.state !== led) {
      for (const id of ['pad-led', 'pad-led-menu']) $(id).dataset.state = led;
    }
    if (text === padsShown) return;
    if (padsShown !== null && pads.length > 0 && text !== padsShown) status.textContent = t('manette : {name}', { name: padName(pads[pads.length - 1].id) });
    padsShown = text;
    $('pad-list').textContent = text || t('aucune — en brancher une, puis appuyer sur un de ses boutons');
    $('pad-indicator').title = text || t('Aucune manette : en brancher une, puis appuyer sur un de ses boutons');
    $('pad-indicator').classList.toggle('on', pads.length > 0);
  }

  function readPads() {
    const pads = connectedPads().slice(0, 2);
    const seen = new Set();
    const states = pads.map(pad => {
      seen.add(pad.index);
      const state = readPad(pad, source => bindings.joyOf(source), JOY);
      const before = padPressed.get(pad.index) || [];
      for (const i of state.pressed) {
        if (before.includes(i)) continue;
        firstGesture();
        noteInput();
        if (!bindingsPanel.offer(`pad:${i}`)) remapPress(`${pad.index}:${i}`, `pad:${i}`, true);
      }
      for (const i of before) if (!state.pressed.includes(i)) remapPress(`${pad.index}:${i}`, null, false);
      padPressed.set(pad.index, state.pressed);
      return state;
    });
    // Manette débranchée : ses touches redirigées sont relâchées.
    for (const [index, pressed] of padPressed) {
      if (seen.has(index)) continue;
      for (const i of pressed) remapPress(`${index}:${i}`, null, false);
      padPressed.delete(index);
    }
    showPads(pads, states.some(s => s.pressed.length > 0 || s.dirs !== 0));
    return states;
  }

  // Trois sources pour la manette du port choisi : clavier du PC, manette réelle,
  // écran tactile. La seconde manette réelle joue seule sur l'autre port.
  const NO_PAD = { dirs: 0, a: false, b: false };
  function sendJoy(port, dirs, a, b) {
    const state = `${dirs},${a},${b}`;
    if (state === lastJoy[port]) return;
    if (lastJoy[port] !== '') noteInput();
    lastJoy[port] = state;
    stats.joy[port] = state;
    toje.joystick(port, dirs, a, b);
  }
  function pollJoystick() {
    const [first = NO_PAD, second = NO_PAD] = readPads();
    const pad = touchPad.state();
    // Souris : les boutons tactiles deviennent ses boutons (B gauche, A droit).
    stats.mouse = mouse.poll(mouseOn ? (pad.b ? 1 : 0) | (pad.a ? 2 : 0) : 0);
    const touch = mouseOn ? { dirs: pad.dirs, a: false, b: false } : pad;
    sendJoy(joyPort, keyJoy.dirs | first.dirs | touch.dirs, keyJoy.a || first.a || touch.a, keyJoy.b || first.b || touch.b);
    // Two-player mode: the second touch pad joins it on the other port.
    const pad2 = twoOn ? touchPad2.state() : NO_PAD;
    sendJoy(1 - joyPort, second.dirs | pad2.dirs, second.a || pad2.a, second.b || pad2.b);
  }

  setTouch(prefs.get('touch', coarsePointer));
  setKeyboard(prefs.get('keyboard', false));
  setPort(prefs.get('port', 0));
  setDiskTurbo(prefs.get('diskTurbo', false));
  if (prefs.get('midiMt32', false)) mt32.set(true);
  setCrt(prefs.get('crt', false));
  setFastLoad(prefs.get('fastLoad', true));

  // Parties sauvegardées.
  const saves = createGameSaves({
    toje, store: locked ? scopedStore(store, `jeu:${locked.key}:`) : store,
    media: gameMedia, canvas: screen.source,
    ui: { slots: $('saves'), resume: $('resume'), resumeTitle: $('resume-title'),
          resumeWhen: $('resume-when'), resumeThumb: $('resume-thumb'),
          resumeYes: $('resume-yes'), resumeNo: $('resume-no') },
    onDone: text => { status.textContent = text; },
    // État illisible (autre version de TOJE) : on redémarre sur son premier média.
    onFailedResume: save => {
      const first = save.media.find(m => m.kind !== 'disk' || m.drive === 0) || save.media[0];
      setTarget('boot');
      if (first) mount(first.name, first.bytes);
      status.textContent = t('sauvegarde d\'une autre version : partie redémarrée');
    },
  });
  gameChanged();
  myDisks.migrate().then(renderMyDisks);

  // Au démarrage, dans l'ordre : un lien direct (?jeu=…) lance son jeu ; sinon
  // la partie en cours est proposée ; sinon le dernier jeu de la bibliothèque.
  (async () => {
    if (locked) { await startLocked(); return; }
    const wanted = new URLSearchParams(location.search).get('jeu');
    const { files, load } = await library;
    // La build web n'embarque plus de médias : sans liste, pas de bibliothèque.
    if (files.length === 0) $('library-box').hidden = true;
    if (wanted && files.includes(wanted)) { await load(wanted); return; }
    if (await saves.offerResume()) { startHint.hidden = true; return; }
    const last = prefs.get('lastGame', null);
    if (last && files.includes(last)) offerRelaunch(last, load);
  })();
  if (!loading.active()) status.textContent = t('prêt');
  canvas.focus();
  requestAnimationFrame(tick);

  // Jeu verrouillé : ses médias téléchargés, le premier démarre, la disquette 2
  // attend au lecteur 2 ; puis sa partie en cours, s'il en a une, est proposée.
  async function startLocked() {
    try {
      await launch(await download(locked), { gesture: false });
    } catch (e) {
      loadFailed(e);
      return;
    }
    showLockedTitle();             // une pièce jointe de forum n'est nommée qu'à son arrivée
    status.textContent = locked.title;
    if (await saves.offerResume()) startHint.hidden = true;
  }

  function loadFailed(e) {
    notice(t('échec du chargement : {error}', { error: e.message }));
    console.error(e);
  }

  /** Échec à lire, sur l'écran et en tête : la vitesse, réécrite chaque seconde, l'attend. */
  function notice(text) {
    loading.failed(text);
    status.textContent = text;
    noticeUntil = performance.now() + NOTICE_MS;
  }

  /** Dit qu'un média arrive, là où le joueur regarde : l'écran du TO8. */
  function startLoading(title) {
    status.textContent = t('chargement de {title}…', { title });
    menu.close();
    frame.scrollIntoView({ block: 'nearest' });
    return loading.start(title);
  }

  /** Médias d'un jeu { title, media }, en direct ou par un relais. */
  async function download(game) {
    startLoading(game.title);
    return fetchMedia(game, media => askForBlockedMedia(media, game.title),
      [...relaysOf(location.search), ...await siteRelays(location.href), ...PUBLIC_RELAYS],
      (m, via) => { console.info(`${m.name} : servi par le relais ${via}`); },
      loading.progress);
  }

  // Le premier média démarre (ou suit « Disquette choisie »), une deuxième
  // disquette attend au lecteur 2, et chacune reste à portée de main.
  async function launch(entries, options = {}) {
    const boots = target === 'boot';
    const [first, ...rest] = entries;
    await mount(first.name, first.bytes, { ...options, label: first.label });
    const second = rest.find(e => isDisk(e.name));
    if (boots && isDisk(first.name) && second) {
      await mount(second.name, second.bytes, { ...options, label: second.label, drive: 1, announce: false });
    }
    renderGameDisks($('game-disks'), entries,
      (e, drive) => mount(e.name, e.bytes, { link: options.link, label: e.label, drive }));
  }

  // Média que son site refuse de servir à la page : le visiteur le télécharge
  // (un lien de téléchargement ordinaire n'a pas besoin de CORS) puis l'ouvre.
  function askForBlockedMedia(media, title) {
    const box = $('fetch-blocked');
    const input = $('fetch-blocked-input');
    $('fetch-blocked-host').textContent = new URL(media.url).host;
    $('fetch-blocked-name').textContent = media.name;
    $('fetch-blocked-link').href = media.url;
    status.textContent = t('{name} : à télécharger puis ouvrir', { name: media.name });
    startHint.hidden = true;
    loading.askUser();
    box.hidden = false;
    $('fetch-blocked-cancel').hidden = Boolean(locked);   // rien d'autre à jouer
    menu.close();
    return new Promise((resolve, reject) => {
      $('fetch-blocked-cancel').onclick = () => {
        box.hidden = true;
        reject(new Error(t('annulé')));
      };
      input.value = '';
      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        box.hidden = true;
        startHint.hidden = !locked;
        await startLoading(title);
        resolve({ name: file.name, bytes: new Int8Array(await file.arrayBuffer()) });
      };
    });
  }
}
