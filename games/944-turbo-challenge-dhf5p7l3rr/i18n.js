// Language of the page around the game (the game itself is in English). French is written
// in index.html; English replaces the elements marked data-i18n. Choice: ?lang=fr|en
// (remembered), else the saved choice, else the browser language (French if it starts with
// "fr", English otherwise). Loaded as a plain script at the end of the body, so the text is
// switched before the first paint.
(function () {
  const EN = {
    keys: '<b>Enter</b>: select · <b>P1</b>: arrow keys · <b>P2</b>: W A S D · <b>P</b>: pause · <b>Esc</b>: back · gamepads supported',
    sound: 'sound',
    music: 'music (M)',
    install: 'install the game',
    credits: `Car: 3D model “1991 Porsche 944 Turbo” by RBLXSupercars
    (<a href="https://sketchfab.com/3d-models/1991-porsche-944-turbo-ea247e5fd2ce41999d342e3e8bfc6e9d" style="color:inherit">Sketchfab</a>),
    licence <a href="https://creativecommons.org/licenses/by/4.0/" style="color:inherit">CC BY 4.0</a>, rendered as pixel art ·
    opponents: “1990 Alpine GTA V6 Turbo Le Mans” by tonielpro520
    (<a href="https://sketchfab.com/3d-models/1990-alpine-gta-v6-turbo-le-mans-b9195efd97a34c6c8a1cb365340f75d2" style="color:inherit">Sketchfab</a>),
    “Ferrari F40 | www.vecarz.com” by Nic Cheung
    (<a href="https://sketchfab.com/3d-models/ferrari-f40-wwwvecarzcom-ee082e412b0a4b2090e8492117841e95" style="color:inherit">Sketchfab</a>)
    and “Renault 5 Turbo Low Poly” by Cosmo
    (<a href="https://sketchfab.com/3d-models/renault-5-turbo-low-poly-145b026b63194f0d9a729857a5a402ce" style="color:inherit">Sketchfab</a>),
    CC BY 4.0 ·
    music “Neon Sign Circuit” by MintoDog (CC0)`,
    brake: 'BRAKE',
    gas: 'GAS',
    installShort: 'INSTALL',
    rotate: '↻ Turn your phone to landscape',
    audiohint: '🔇 Press a key or click to turn the sound on',
    loadError: 'Could not load game.wasm ({err}). Serve the web/ folder over HTTP, e.g. python3 -m http.server -d web',
  };
  const FR = {
    loadError: 'Impossible de charger game.wasm ({err}). Servez le dossier web/ via HTTP, ex. : python3 -m http.server -d web',
  };
  const KEY = '944-turbo-lang';
  const store = (v) => { try { if (v) localStorage.setItem(KEY, v); return localStorage.getItem(KEY); } catch (_) { return null; } };
  const ok = (v) => (v === 'fr' || v === 'en' ? v : null);

  const asked = ok(new URLSearchParams(location.search).get('lang'));
  const saved = ok(store(asked));
  const lang = asked || saved || ((navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en');

  // the French text as written in the page, to switch back without reloading
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  const fr = nodes.map((n) => n.innerHTML);

  function apply(l) {
    document.documentElement.lang = l;
    nodes.forEach((n, i) => { n.innerHTML = l === 'en' ? EN[n.dataset.i18n] ?? fr[i] : fr[i]; });
    document.querySelectorAll('#langs a').forEach((a) => a.classList.toggle('on', a.dataset.lang === l));
    window.LANG = l;
  }
  apply(lang);

  document.querySelectorAll('#langs a').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    store(a.dataset.lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', a.dataset.lang);
    history.replaceState(null, '', url);
    apply(a.dataset.lang);
  }));

  /** Text that main.js builds itself: t('loadError', { err }). */
  window.t = (key, vars = {}) => (((window.LANG === 'en' ? EN : FR)[key]) || key)
    .replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
})();
