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
  <a href="/games/en/objet17/"><img src="/images/games/objet17.jpg" alt="Objet 17: at night, pistol in hand, in a snowy military base" loading="lazy"></a>
  <div class="desc">
    <h2>Objet 17</h2>
    <p>A 3D stealth FPS in the vein of early 2000s tactical shooters, now with a complete story in <b>six missions</b>.
    You are Superman, a French special forces operator. After a briefing in a secret camp in Norway, you jump at night from a Transall over a fictional Russian military base to grab a red file.
    The story then takes you to a mine in the Khibiny mountains, an icebound port, the taiga in a snowstorm, a prison in the middle of a frozen lake and a laboratory buried under the tundra.
    Guards patrol, chat and work together when they hunt you, cameras keep watch, searchlights sweep the snow: the dark is your friend. The game itself is in French.</p>
    <p>The missions: Black Frost, Polar Night, Pier No. 4, Radio Silence, The Island, Object 31.</p>
    <p class="small"><b>Version 2.0</b>, December 29, 2026</p>
    <a class="play" href="/games/en/objet17/">Game page</a>
    {% include objet17-downloads.html %}
    <p class="small">Videos, screenshots, missions, controls and installation are all on <a href="/games/en/objet17/">the game page</a>.</p>
  </div>
</div>

</div>
