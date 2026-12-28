// Où en est le média : « Chargement… » pendant le téléchargement, puis « chargé »
// jusqu'à ce que TOJE ait pressé la touche du menu, ou la raison de l'échec.
//
// Sans cela, le menu du TO8 s'affichait pendant le téléchargement et avait l'air
// prêt : B y répondait « No Disk ». Tant que active() est vrai, la page met la
// machine en pause et ne lui transmet aucune touche (toje-web.js).

import { t } from './i18n.js';

/**
 * Trames émulées entre le démarrage et la touche de menu pressée par TOJE :
 * MenuAutoBoot.PRESS_FRAME + HOLD_FRAMES. Le bandeau « chargé » dure autant.
 */
const BOOT_FRAMES = 155;
const SWAP_FRAMES = 125;         // disquette glissée au lecteur : 2,5 s, le temps de lire
const FAILURE_MS = 10000;
const PAINT_MS = 50;             // ouvrir une archive occupe le fil : l'afficher d'abord

/** Taille lisible d'un téléchargement en cours. */
export function sizeText(bytes) {
  return bytes < 1024 * 1024
    ? t('{n} Ko', { n: Math.round(bytes / 1024) })
    : t('{n} Mo', { n: (bytes / 1024 / 1024).toFixed(1) });
}

/** ui = { overlay, title, size, banner } : éléments de la page. */
export function createMediaLoading(ui) {
  let active = false;
  let framesLeft = 0;            // du bandeau « chargé », en trames émulées
  let failureTimer = 0;

  function hideBanner() {
    clearTimeout(failureTimer);
    framesLeft = 0;
    ui.banner.hidden = true;
  }

  function showBanner(text, state) {
    hideBanner();
    ui.banner.textContent = text;
    ui.banner.dataset.state = state;
    ui.banner.hidden = false;
  }

  function end() {
    active = false;
    ui.overlay.hidden = true;
  }

  return {
    active: () => active,
    /** Un média arrive ; la promesse rendue est tenue une fois l'écran peint. */
    start(title) {
      hideBanner();
      active = true;
      ui.title.textContent = title;
      ui.size.textContent = '';
      ui.overlay.hidden = false;
      return new Promise(resolve => { setTimeout(resolve, PAINT_MS); });
    },
    /** Au joueur d'agir (média à ouvrir à la main) : son dialogue remplace l'écran, le TO8 attend. */
    askUser() { ui.overlay.hidden = true; },
    progress(bytes) { ui.size.textContent = sizeText(bytes); },
    /** Média monté : TOJE presse lui-même la touche du menu. */
    booting(title) {
      end();
      showBanner(t('{title} : chargé, démarrage automatique…', { title }), 'ready');
      framesLeft = BOOT_FRAMES;
    },
    /** Disquette glissée dans un lecteur, sans redémarrer. */
    inserted(text) {
      end();
      showBanner(text, 'ready');
      framesLeft = SWAP_FRAMES;
    },
    failed(text) {
      end();
      showBanner(text, 'failed');
      failureTimer = setTimeout(hideBanner, FAILURE_MS);
    },
    /** Plus rien à dire : une partie reprise, par exemple. */
    clear() { end(); hideBanner(); },
    /** À chaque trame émulée. */
    onFrame() {
      if (framesLeft > 0 && --framesLeft === 0) hideBanner();
    },
  };
}
