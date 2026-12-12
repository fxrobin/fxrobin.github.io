// Extension MIDI : derrière la carte EF5860 (toujours branchée), un Roland
// MT-32 émulé (Munt porté, cf. docs/agents/audio-cna.md), mixé dans le son de
// la page.
//
// Les ROM du MT-32 (576 Ko) ne sont pas dans le wasm : elles sont servies à côté
// de la page (rom/mt32/, versionnées comme le reste) et téléchargées au premier
// branchement seulement. Le service worker les garde ensuite pour le hors-ligne.
import { t } from './i18n.js';

const ROMS = ['MT32_CONTROL.ROM', 'MT32_PCM.ROM'];

export function createMt32Extension({ toje, button, state, commit, prefs, onChange = () => {} }) {
  let on = false;
  let romsReady = false;
  let loading = null;
  let displayTimer = 0;

  function show(text, kind = '') {
    state.textContent = text;
    state.dataset.state = kind;
  }

  function romUrls() {
    return ROMS.map(name => new URL(`rom/mt32/${name}?v=${commit}`, location.href).href);
  }

  // Première visite : le service worker ne contrôle pas encore la page, il ne voit
  // pas ces téléchargements. On les lui signale, comme le reste de la page.
  function keepOffline(urls) {
    if (!('serviceWorker' in navigator) || navigator.serviceWorker.controller) return;
    navigator.serviceWorker.ready.then(reg => reg.active && reg.active.postMessage({ cache: urls }))
      .catch(() => { /* hors ligne indisponible : rien à garder */ });
  }

  async function loadRoms() {
    show(t('chargement des ROM du MT-32…'), 'loading');
    const urls = romUrls();
    const bytes = await Promise.all(urls.map(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(t('{status} sur {file}', { status: response.status, file: url.split('/').pop().split('?')[0] }));
      return new Int8Array(await response.arrayBuffer());
    }));
    const answer = toje.setMt32Roms(bytes[0], bytes[1]);
    if (answer.startsWith('!')) throw new Error(answer.slice(1));
    keepOffline(urls);
    romsReady = true;
    return answer;
  }

  // L'afficheur du MT-32 dit ce que le logiciel du TO8 lui envoie (timbres, volume).
  function watchDisplay() {
    clearInterval(displayTimer);
    if (!on || !romsReady) return;
    displayTimer = setInterval(() => show(`MT-32 : ${toje.getMt32Display().trim()}`, 'ready'), 500);
  }

  async function set(wanted) {
    on = wanted;
    button.setAttribute('aria-pressed', String(on));
    prefs.set('midiMt32', on);
    toje.setMidiMt32(on);
    onChange(on);
    if (!on) {
      clearInterval(displayTimer);
      show(romsReady ? t('débranchée') : '');
      return;
    }
    if (romsReady) { watchDisplay(); return; }
    try {
      loading = loading || loadRoms();
      const version = await loading;
      show(t('prêt : {version}', { version }), 'ready');
      setTimeout(watchDisplay, 1500);
    } catch (e) {
      loading = null;
      console.error('ROM du MT-32', e);
      show(t('ROM du MT-32 indisponibles ({error}) : extension débranchée', { error: e.message || e }), 'error');
      on = false;
      button.setAttribute('aria-pressed', 'false');
      prefs.set('midiMt32', false);
      toje.setMidiMt32(false);
      onChange(false);
    }
  }

  button.addEventListener('click', () => set(!on));
  return {
    set,
    isOn: () => on,
    ready: () => romsReady,
  };
}
