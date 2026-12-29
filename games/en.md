---
layout: page
title: My games
subtitle: "The games I write for fun"
logo: games.png
permalink: /games/en/
lang: en
ref: games
---

<style>
.games { display: flex; flex-direction: column; gap: 2.5em; margin-top: 1.5em; }
.game { display: flex; flex-wrap: wrap; gap: 1.5em; align-items: flex-start; }
.game img { width: 100%; max-width: 480px; border: 3px solid #000; box-shadow: 0 0 20px rgba(0,0,0,.35); }
.game .desc { flex: 1; min-width: 260px; }
.game h2 { margin-top: 0; }
.game .play { display: inline-block; padding: .5em 1.2em; margin: .3em .5em .3em 0; background: #d0141e; color: #fff !important; font-weight: bold; text-decoration: none; border-radius: 3px; }
.game .dl { display: inline-block; padding: .4em 1em; margin: .3em .5em .3em 0; border: 2px solid #d0141e; text-decoration: none; border-radius: 3px; }
.game .small { font-size: .85em; opacity: .8; }
.game table.small { border-collapse: collapse; margin: .5em 0; }
.game table.small td { padding: .15em .6em .15em 0; vertical-align: top; }
</style>
{% include game-media.html %}

<div class="intro" markdown='1'>
This is where I keep the games I write for fun. 944 Turbo Challenge runs right in the browser, in WebAssembly:
click "Play" and off you go. Objet 17 is a download for Windows, Linux and macOS. A keyboard is recommended, and a mouse for Objet 17.
</div>

<div class="games">

<div class="game">
  <a href="/games/944-turbo-challenge-dhf5p7l3rr/"><img src="/images/games/944/desert.png" alt="944 Turbo Challenge: in the desert, among the rivals" style="image-rendering: pixelated" loading="lazy"></a>
  <div class="desc">
    <h2>944 Turbo Challenge</h2>
    <p>A pixel art racing game in the spirit of late 80s arcade games: a Porsche 944 Turbo, eleven rivals
    (a Ferrari F40, an Alpine GTA and an R5 Turbo among them) and a championship to win over five courses:
    the forest, the desert, the Alps, a night road and the Riviera. Rain, snow, and pit stops to refuel. Finish in the top 6 to qualify. One or two players on the same keyboard, gamepads supported.</p>
    <p class="small">Arrow keys or W A S D, P to pause. Also works on mobile with a virtual controller.</p>
    <a class="play" href="/games/944-turbo-challenge-dhf5p7l3rr/">Play</a>
  </div>
  <div class="media carousel">
    <h3>Screenshots</h3>
    <div class="shots pixel">
      <figure><a href="/images/games/944/foret-pluie.png"><img src="/images/games/944/foret-pluie.png" alt="Forest, in the rain" loading="lazy"></a><figcaption>Forest, in the rain</figcaption></figure>
      <figure><a href="/images/games/944/alpes.png"><img src="/images/games/944/alpes.png" alt="The Alps, between cliff and snow" loading="lazy"></a><figcaption>The Alps, between cliff and snow</figcaption></figure>
      <figure><a href="/images/games/944/nuit.png"><img src="/images/games/944/nuit.png" alt="At night, headlights on" loading="lazy"></a><figcaption>At night, headlights on</figcaption></figure>
      <figure><a href="/images/games/944/riviera.png"><img src="/images/games/944/riviera.png" alt="The Riviera, by the sea" loading="lazy"></a><figcaption>The Riviera, by the sea</figcaption></figure>
      <figure><a href="/images/games/944/stands.png"><img src="/images/games/944/stands.png" alt="Pit stop" loading="lazy"></a><figcaption>Pit stop</figcaption></figure>
      <figure><a href="/images/games/944/deux-joueurs.png"><img src="/images/games/944/deux-joueurs.png" alt="Two players, split screen" loading="lazy"></a><figcaption>Two players, split screen</figcaption></figure>
    </div>
  </div>
</div>

<div class="game">
  <img src="/images/games/objet17.jpg" alt="Objet 17: at night, pistol in hand, in a snowy military base" loading="lazy">
  <div class="desc">
    <h2>Objet 17</h2>
    <p>A 3D stealth FPS in the vein of early 2000s tactical shooters, now with a complete story in <b>six missions</b>.
    You are Superman, a French special forces operator. After a briefing in a secret camp in Norway, you jump at night from a Transall over a fictional Russian military base to grab a red file.
    The story then takes you to a mine in the Khibiny mountains, an icebound port, the taiga in a snowstorm, a prison in the middle of a frozen lake and a laboratory buried under the tundra.
    Guards patrol, chat and work together when they hunt you, cameras keep watch, searchlights sweep the snow: the dark is your friend. The game itself is in French.</p>
    <p>The missions: Black Frost, Polar Night, Pier No. 4, Radio Silence, The Island, Object 31.</p>
    <p class="small"><b>Version 2.0</b>, December 29, 2026</p>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-windows-x86_64.zip">Windows (1009 MB)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-linux-x86_64.tar.gz">Linux (1000 MB)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-macos-arm64.zip">macOS Apple Silicon (1050 MB)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-macos-x86_64.zip">macOS Intel (1003 MB)</a>
  </div>
  <div class="media">
    {% include game-videos.html %}
  </div>
  <div class="media carousel">
    <h3>Screenshots</h3>
    <div class="shots">
      <figure><a href="/images/games/objet17/titre.jpg"><img src="/images/games/objet17/titre.jpg" alt="The opening titles, above a Norwegian fjord" loading="lazy"></a><figcaption>The opening titles, above a Norwegian fjord</figcaption></figure>
      <figure><a href="/images/games/objet17/village-norvege.jpg"><img src="/images/games/objet17/village-norvege.jpg" alt="A Norwegian village seen during the opening titles" loading="lazy"></a><figcaption>A Norwegian village seen during the opening titles</figcaption></figure>
      <figure><a href="/images/games/objet17/camp-tigre.jpg"><img src="/images/games/objet17/camp-tigre.jpg" alt="The camp in Norway: the Tigre before departure" loading="lazy"></a><figcaption>The camp in Norway: the Tigre before departure</figcaption></figure>
      <figure><a href="/images/games/objet17/briefing.jpg"><img src="/images/games/objet17/briefing.jpg" alt="The 'Black Frost' mission file" loading="lazy"></a><figcaption>The 'Black Frost' mission file</figcaption></figure>
      <figure><a href="/images/games/objet17/intro-rafale.jpg"><img src="/images/games/objet17/intro-rafale.jpg" alt="Intro: an escort Rafale, up close" loading="lazy"></a><figcaption>Intro: an escort Rafale, up close</figcaption></figure>
      <figure><a href="/images/games/objet17/intro-postcombustion.jpg"><img src="/images/games/objet17/intro-postcombustion.jpg" alt="The Rafales break away, the Transall flies on to the base" loading="lazy"></a><figcaption>The Rafales break away, the Transall flies on to the base</figcaption></figure>
      <figure><a href="/images/games/objet17/soute-transall.jpg"><img src="/images/games/objet17/soute-transall.jpg" alt="In the Transall's hold, red light" loading="lazy"></a><figcaption>In the Transall's hold, red light</figcaption></figure>
      <figure><a href="/images/games/objet17/rampe-feu-vert.jpg"><img src="/images/games/objet17/rampe-feu-vert.jpg" alt="Ramp open, green light: jump!" loading="lazy"></a><figcaption>Ramp open, green light: jump!</figcaption></figure>
      <figure><a href="/images/games/objet17/sortie-avion.jpg"><img src="/images/games/objet17/sortie-avion.jpg" alt="Leaving the aircraft" loading="lazy"></a><figcaption>Leaving the aircraft</figcaption></figure>
      <figure><a href="/images/games/objet17/chute-libre.jpg"><img src="/images/games/objet17/chute-libre.jpg" alt="Free fall, altimeter on the wrist, the base below" loading="lazy"></a><figcaption>Free fall, altimeter on the wrist, the base below</figcaption></figure>
      <figure><a href="/images/games/objet17/parachute.jpg"><img src="/images/games/objet17/parachute.jpg" alt="Under canopy, the base below" loading="lazy"></a><figcaption>Under canopy, the base below</figcaption></figure>
      <figure><a href="/images/games/objet17/equipement-sol.jpg"><img src="/images/games/objet17/equipement-sol.jpg" alt="On the ground: pack on, HK416 strapped to it" loading="lazy"></a><figcaption>On the ground: pack on, HK416 strapped to it</figcaption></figure>
      <figure><a href="/images/games/objet17/vision-nocturne.jpg"><img src="/images/games/objet17/vision-nocturne.jpg" alt="Night vision: a patrol and his dog, below a watchtower" loading="lazy"></a><figcaption>Night vision: a patrol and his dog, below a watchtower</figcaption></figure>
      <figure><a href="/images/games/objet17/mirador.jpg"><img src="/images/games/objet17/mirador.jpg" alt="A watchtower caught in the FAMAS light" loading="lazy"></a><figcaption>A watchtower caught in the FAMAS light</figcaption></figure>
      <figure><a href="/images/games/objet17/entree-sud.jpg"><img src="/images/games/objet17/entree-sud.jpg" alt="The gatehouse, its booth and barrier" loading="lazy"></a><figcaption>The gatehouse, its booth and barrier</figcaption></figure>
      <figure><a href="/images/games/objet17/garde.jpg"><img src="/images/games/objet17/garde.jpg" alt="The north guard post, a guard by his fire" loading="lazy"></a><figcaption>The north guard post, a guard by his fire</figcaption></figure>
      <figure><a href="/images/games/objet17/qg.jpg"><img src="/images/games/objet17/qg.jpg" alt="The HQ, flags and northern lights" loading="lazy"></a><figcaption>The HQ, flags and northern lights</figcaption></figure>
      <figure><a href="/images/games/objet17/camion.jpg"><img src="/images/games/objet17/camion.jpg" alt="The ZIL-157 patrol truck, headlights on, by the HQ" loading="lazy"></a><figcaption>The ZIL-157 patrol truck, headlights on, by the HQ</figcaption></figure>
      <figure><a href="/images/games/objet17/mess.jpg"><img src="/images/games/objet17/mess.jpg" alt="The mess hall under its street lamp, a guard warming up" loading="lazy"></a><figcaption>The mess hall under its street lamp, a guard warming up</figcaption></figure>
      <figure><a href="/images/games/objet17/feu-baril.jpg"><img src="/images/games/objet17/feu-baril.jpg" alt="A barrel fire next to a guard, FAMAS in hand" loading="lazy"></a><figcaption>A barrel fire next to a guard, FAMAS in hand</figcaption></figure>
      <figure><a href="/images/games/objet17/bourrasque.jpg"><img src="/images/games/objet17/bourrasque.jpg" alt="A snow squall sweeps the base" loading="lazy"></a><figcaption>A snow squall sweeps the base</figcaption></figure>
      <figure><a href="/images/games/objet17/lunette.jpg"><img src="/images/games/objet17/lunette.jpg" alt="A guard in the HK416's 3-12× scope" loading="lazy"></a><figcaption>A guard in the HK416's 3-12× scope</figcaption></figure>
      <figure><a href="/images/games/objet17/mains-nues.jpg"><img src="/images/games/objet17/mains-nues.jpg" alt="Taking a guard down bare-handed, from behind" loading="lazy"></a><figcaption>Taking a guard down bare-handed, from behind</figcaption></figure>
      <figure><a href="/images/games/objet17/parc-auto.jpg"><img src="/images/games/objet17/parc-auto.jpg" alt="Ural and KamAZ trucks parked by the mess hall" loading="lazy"></a><figcaption>Ural and KamAZ trucks parked by the mess hall</figcaption></figure>
      <figure><a href="/images/games/objet17/blindes.jpg"><img src="/images/games/objet17/blindes.jpg" alt="A BMP-1 in the beam of the weapon light" loading="lazy"></a><figcaption>A BMP-1 in the beam of the weapon light</figcaption></figure>
      <figure><a href="/images/games/objet17/famas-t72.jpg"><img src="/images/games/objet17/famas-t72.jpg" alt="FAMAS F1 and its light in front of a T-72 parked at hangar 17" loading="lazy"></a><figcaption>FAMAS F1 and its light in front of a T-72 parked at hangar 17</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-hangar.jpg"><img src="/images/games/objet17/interieur-hangar.jpg" alt="The hangar: trucks, workbenches, shelves" loading="lazy"></a><figcaption>The hangar: trucks, workbenches, shelves</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-caserne.jpg"><img src="/images/games/objet17/interieur-caserne.jpg" alt="Inside a barracks: bunk beds and tables" loading="lazy"></a><figcaption>Inside a barracks: bunk beds and tables</figcaption></figure>
      <figure><a href="/images/games/objet17/dortoir-garde.jpg"><img src="/images/games/objet17/dortoir-garde.jpg" alt="A guard at a table in a dormitory, caught in the light" loading="lazy"></a><figcaption>A guard at a table in a dormitory, caught in the light</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-mess.jpg"><img src="/images/games/objet17/interieur-mess.jpg" alt="The mess hall: soldiers at their tables" loading="lazy"></a><figcaption>The mess hall: soldiers at their tables</figcaption></figure>
      <figure><a href="/images/games/objet17/bureau-colonel.jpg"><img src="/images/games/objet17/bureau-colonel.jpg" alt="The colonel's office, inside the HQ" loading="lazy"></a><figcaption>The colonel's office, inside the HQ</figcaption></figure>
      <figure><a href="/images/games/objet17/dossier-traducteur.jpg"><img src="/images/games/objet17/dossier-traducteur.jpg" alt="The red file, translated from Russian by the tablet" loading="lazy"></a><figcaption>The red file, translated from Russian by the tablet</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-helicos.jpg"><img src="/images/games/objet17/exfiltration-helicos.jpg" alt="Extraction: the Caracal and the Tigre arrive" loading="lazy"></a><figcaption>Extraction: the Caracal and the Tigre arrive</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-fumigene.jpg"><img src="/images/games/objet17/exfiltration-fumigene.jpg" alt="Extraction: the hero hooks onto the rope" loading="lazy"></a><figcaption>Extraction: the hero hooks onto the rope</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-mitrailleur.jpg"><img src="/images/games/objet17/exfiltration-mitrailleur.jpg" alt="The Caracal's door gunner opens fire" loading="lazy"></a><figcaption>The Caracal's door gunner opens fire</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-corde.jpg"><img src="/images/games/objet17/exfiltration-corde.jpg" alt="Extraction on the rope, covered by the Tigre" loading="lazy"></a><figcaption>Extraction on the rope, covered by the Tigre</figcaption></figure>
      <figure><a href="/images/games/objet17/tigre-en-vol.jpg"><img src="/images/games/objet17/tigre-en-vol.jpg" alt="The Tigre in support, under northern lights" loading="lazy"></a><figcaption>The Tigre in support, under northern lights</figcaption></figure>
      <figure><a href="/images/games/objet17/mission3-banquise.jpg"><img src="/images/games/objet17/mission3-banquise.jpg" alt="Mission 3: the Caracal skimming the sea ice" loading="lazy"></a><figcaption>Mission 3: the Caracal skimming the sea ice</figcaption></figure>
      <figure><a href="/images/games/objet17/mission5-prison.jpg"><img src="/images/games/objet17/mission5-prison.jpg" alt="Mission 5: the yard of the island prison" loading="lazy"></a><figcaption>Mission 5: the yard of the island prison</figcaption></figure>
    </div>
  </div>
  <div class="media">
    <h3>Controls and installation</h3>
    <table class="small">
      <tr><td><b>WASD (ZQSD)</b></td><td>move</td><td><b>Mouse</b></td><td>aim</td></tr>
      <tr><td><b>Left click</b></td><td>fire</td><td><b>Right click</b></td><td>aim down sights</td></tr>
      <tr><td><b>Shift</b></td><td>sprint</td><td><b>C / Ctrl</b></td><td>crouch</td></tr>
      <tr><td><b>E</b></td><td>take down / pick up</td><td><b>R</b></td><td>reload</td></tr>
      <tr><td><b>1 / 2 / 3 / 4</b></td><td>pistol / HK416 or FAMAS, your choice / knife / Russian gun taken from a guard</td><td><b>T</b></td><td>3-12× scope (wheel: zoom)</td></tr>
      <tr><td><b>B</b></td><td>binoculars</td><td><b>N</b></td><td>night vision (battery)</td></tr>
      <tr><td><b>5 / 6</b></td><td>grenade / smoke</td><td><b>O</b></td><td>graphics quality</td></tr>
      <tr><td><b>L</b></td><td>weapon light (Shift+L: remove)</td><td><b>F11</b></td><td>fullscreen / windowed</td></tr>
      <tr><td><b>X / V</b></td><td>place a charge / detonation tablet</td><td><b>G</b></td><td>throw a diversion</td></tr>
    </table>
    <p class="small">Tips: stay crouched outside the light cones, don't stare into the searchlights,
    and take lone guards down from behind, silently with the knife. The weapon light helps you see but gives you away, and aiming down sights holds your breath for up to 30 s. Gunshots, even suppressed, can be heard.
    Every key can be changed in the Commandes menu.
    A PC with a recent graphics card is recommended. Made with Godot 4.</p>
    <p class="small">64-bit builds. On Windows, SmartScreen may warn you because the executable is not signed.
    On Linux: <code>tar xzf objet17-linux-x86_64.tar.gz</code> then <code>./Objet17/Objet17.x86_64</code>.
    On macOS, the app is not notarized: macOS blocks it on first launch; then open System Settings → Privacy &amp; Security → "Open Anyway"
    (or, in Terminal: <code>xattr -dr com.apple.quarantine "Objet 17 — Infiltration.app"</code>).</p>
  </div>
</div>

</div>
