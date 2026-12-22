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
.game .trailer { width: 100%; max-width: 960px; aspect-ratio: 16 / 9; border: 0; margin: .8em 0; display: block; }
.game table.small td { padding: .15em .6em .15em 0; vertical-align: top; }
.game .shots { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5em; width: 100%; margin-top: .3em; }
.game .shots img { width: 100%; max-width: none; border: 2px solid #000; box-shadow: none; }
.game .shots figure { margin: 0; }
.game .shots figcaption { font-size: .8em; opacity: .8; text-align: center; }
@media (max-width: 640px) { .game .shots { grid-template-columns: repeat(2, 1fr); } }
</style>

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
    <div class="shots">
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
    <p>A 3D stealth FPS in the vein of early 2000s tactical shooters. Winter night, starry sky, snowy spruce forest:
    after a mission briefing, you jump at night from a Transall, free fall then fly a square canopy near a fictional Russian military base, sneak through a gap in the fence, grab the red file in the HQ (ШТАБ),
    then reach the green smoke in the south-west without being spotted. Guards (FSB, Ratnik, tank crews) patrol and chat among the trucks and armoured vehicles of the motor pool, cameras keep watch, and the watchtower searchlights
    sweep the snow and dazzle you: the dark is your friend. The game itself is in French.</p>
    <table class="small">
      <tr><td><b>WASD (ZQSD)</b></td><td>move</td><td><b>Mouse</b></td><td>aim</td></tr>
      <tr><td><b>Left click</b></td><td>fire</td><td><b>Right click</b></td><td>aim down sights</td></tr>
      <tr><td><b>Shift</b></td><td>sprint</td><td><b>C / Ctrl</b></td><td>crouch</td></tr>
      <tr><td><b>E</b></td><td>take down / pick up</td><td><b>R</b></td><td>reload</td></tr>
      <tr><td><b>1 / 2 / 3 / 4</b></td><td>pistol / HK416 / knife / FAMAS</td><td><b>T</b></td><td>3-12× scope (wheel: zoom)</td></tr>
      <tr><td><b>B</b></td><td>binoculars</td><td><b>N</b></td><td>night vision (battery)</td></tr>
      <tr><td><b>M / Tab</b></td><td>map</td><td><b>O</b></td><td>graphics quality</td></tr>
      <tr><td><b>L</b></td><td>weapon light (Shift+L: remove)</td><td><b>F11</b></td><td>fullscreen / windowed</td></tr>
    </table>
    <p class="small">Tips: stay crouched outside the light cones, don't stare into the searchlights,
    and take lone guards down from behind, silently with the knife. The weapon light helps you see but gives you away, and aiming down sights holds your breath for up to 30 s. Gunshots, even suppressed, can be heard.
    A PC with a recent graphics card is recommended. Made with Godot 4.</p>
    <p class="small"><b>Version 1.0</b>, December 21, 2026</p>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-windows-x86_64.zip">Windows (153 MB)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-linux-x86_64.tar.gz">Linux (144 MB)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-macos-arm64.zip">macOS Apple Silicon (145 MB)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-macos-x86_64.zip">macOS Intel (147 MB)</a>
    <p class="small">64-bit builds. On Windows, SmartScreen may warn you because the executable is not signed.
    On Linux: <code>tar xzf objet17-linux-x86_64.tar.gz</code> then <code>./Objet17/Objet17.x86_64</code>.
    On macOS, the app is not notarized: macOS blocks it on first launch; then open System Settings → Privacy &amp; Security → "Open Anyway"
    (or, in Terminal: <code>xattr -dr com.apple.quarantine "Objet 17 — Infiltration.app"</code>).</p>
    <iframe class="trailer" src="https://www.youtube-nocookie.com/embed/VU4hIrydccw?rel=0" title="Objet 17 video" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>
    <div class="shots">
      <figure><a href="/images/games/objet17/entree-sud.jpg"><img src="/images/games/objet17/entree-sud.jpg" alt="The gatehouse, its booth and barrier" loading="lazy"></a><figcaption>The gatehouse, its booth and barrier</figcaption></figure>
      <figure><a href="/images/games/objet17/garde.jpg"><img src="/images/games/objet17/garde.jpg" alt="The north guard post, a guard by his fire" loading="lazy"></a><figcaption>The north guard post, a guard by his fire</figcaption></figure>
      <figure><a href="/images/games/objet17/mess.jpg"><img src="/images/games/objet17/mess.jpg" alt="The mess hall under its street lamp, a guard warming up" loading="lazy"></a><figcaption>The mess hall under its street lamp, a guard warming up</figcaption></figure>
      <figure><a href="/images/games/objet17/vision-nocturne.jpg"><img src="/images/games/objet17/vision-nocturne.jpg" alt="Night vision: the fence and its razor wire" loading="lazy"></a><figcaption>Night vision: the fence and its razor wire</figcaption></figure>
      <figure><a href="/images/games/objet17/qg.jpg"><img src="/images/games/objet17/qg.jpg" alt="The HQ, flags and northern lights" loading="lazy"></a><figcaption>The HQ, flags and northern lights</figcaption></figure>
      <figure><a href="/images/games/objet17/lunette.jpg"><img src="/images/games/objet17/lunette.jpg" alt="HK416 with a 3-12× scope" loading="lazy"></a><figcaption>HK416 with a 3-12× scope</figcaption></figure>
      <figure><a href="/images/games/objet17/feu-baril.jpg"><img src="/images/games/objet17/feu-baril.jpg" alt="A barrel fire next to a guard, FAMAS in hand" loading="lazy"></a><figcaption>A barrel fire next to a guard, FAMAS in hand</figcaption></figure>
      <figure><a href="/images/games/objet17/camion.jpg"><img src="/images/games/objet17/camion.jpg" alt="The patrol truck, headlights on" loading="lazy"></a><figcaption>The patrol truck, headlights on</figcaption></figure>
      <figure><a href="/images/games/objet17/parc-auto.jpg"><img src="/images/games/objet17/parc-auto.jpg" alt="Ural and KamAZ trucks parked by the mess hall" loading="lazy"></a><figcaption>Ural and KamAZ trucks parked by the mess hall</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-caserne.jpg"><img src="/images/games/objet17/interieur-caserne.jpg" alt="Inside a barracks: bunk beds, tables, stove" loading="lazy"></a><figcaption>Inside a barracks: bunk beds, tables, stove</figcaption></figure>
      <figure><a href="/images/games/objet17/dortoir-garde.jpg"><img src="/images/games/objet17/dortoir-garde.jpg" alt="A guard at a table in a dormitory, caught in the light" loading="lazy"></a><figcaption>A guard at a table in a dormitory, caught in the light</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-mess.jpg"><img src="/images/games/objet17/interieur-mess.jpg" alt="The mess hall: tiles, tables and kitchen" loading="lazy"></a><figcaption>The mess hall: tiles, tables and kitchen</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-hangar.jpg"><img src="/images/games/objet17/interieur-hangar.jpg" alt="The hangar: tarped trucks, workbenches, shelves" loading="lazy"></a><figcaption>The hangar: tarped trucks, workbenches, shelves</figcaption></figure>
      <figure><a href="/images/games/objet17/briefing.jpg"><img src="/images/games/objet17/briefing.jpg" alt="The 'Black Frost' mission file" loading="lazy"></a><figcaption>The 'Black Frost' mission file</figcaption></figure>
      <figure><a href="/images/games/objet17/intro-rafale.jpg"><img src="/images/games/objet17/intro-rafale.jpg" alt="Intro: an escort Rafale, up close" loading="lazy"></a><figcaption>Intro: an escort Rafale, up close</figcaption></figure>
      <figure><a href="/images/games/objet17/intro-postcombustion.jpg"><img src="/images/games/objet17/intro-postcombustion.jpg" alt="The Rafales break away, the Transall flies on to the base" loading="lazy"></a><figcaption>The Rafales break away, the Transall flies on to the base</figcaption></figure>
      <figure><a href="/images/games/objet17/soute-transall.jpg"><img src="/images/games/objet17/soute-transall.jpg" alt="In the Transall's hold, red light" loading="lazy"></a><figcaption>In the Transall's hold, red light</figcaption></figure>
      <figure><a href="/images/games/objet17/rampe-feu-vert.jpg"><img src="/images/games/objet17/rampe-feu-vert.jpg" alt="Ramp open, green light: jump!" loading="lazy"></a><figcaption>Ramp open, green light: jump!</figcaption></figure>
      <figure><a href="/images/games/objet17/sortie-avion.jpg"><img src="/images/games/objet17/sortie-avion.jpg" alt="Leaving the aircraft (next version)" loading="lazy"></a><figcaption>Leaving the aircraft (next version)</figcaption></figure>
      <figure><a href="/images/games/objet17/chute-libre.jpg"><img src="/images/games/objet17/chute-libre.jpg" alt="Free fall, the base between your hands" loading="lazy"></a><figcaption>Free fall, the base between your hands</figcaption></figure>
      <figure><a href="/images/games/objet17/parachute.jpg"><img src="/images/games/objet17/parachute.jpg" alt="Night jump under canopy, the base below" loading="lazy"></a><figcaption>Night jump under canopy, the base below</figcaption></figure>
      <figure><a href="/images/games/objet17/fenetres.jpg"><img src="/images/games/objet17/fenetres.jpg" alt="Barracks front, double-sash windows" loading="lazy"></a><figcaption>Barracks front, double-sash windows</figcaption></figure>
      <figure><a href="/images/games/objet17/lampe.jpg"><img src="/images/games/objet17/lampe.jpg" alt="Weapon light on the HK416, inside the HQ" loading="lazy"></a><figcaption>Weapon light on the HK416, inside the HQ</figcaption></figure>
      <figure><a href="/images/games/objet17/lampe-glock.jpg"><img src="/images/games/objet17/lampe-glock.jpg" alt="Light under the Glock, the beam on the snow" loading="lazy"></a><figcaption>Light under the Glock, the beam on the snow</figcaption></figure>
      <figure><a href="/images/games/objet17/famas-t72.jpg"><img src="/images/games/objet17/famas-t72.jpg" alt="FAMAS F1 and its light in front of a T-72B1 parked at hangar 17" loading="lazy"></a><figcaption>FAMAS F1 and its light in front of a T-72B1 parked at hangar 17</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-fumigene.jpg"><img src="/images/games/objet17/exfiltration-fumigene.jpg" alt="Extraction: waiting by the smoke (next version)" loading="lazy"></a><figcaption>Extraction: waiting by the smoke (next version)</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-corde.jpg"><img src="/images/games/objet17/exfiltration-corde.jpg" alt="Extraction on a rope under the Caracal (next version)" loading="lazy"></a><figcaption>Extraction on a rope under the Caracal (next version)</figcaption></figure>
    </div>
  </div>
</div>

</div>
