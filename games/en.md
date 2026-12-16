---
layout: page
title: My games
subtitle: "Two games you can play right in your browser, nothing to install"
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

<div class="intro" markdown='1'>
This is where I keep the games I write for fun. They run right in the browser, in WebAssembly:
click "Play" and off you go. A keyboard is recommended, and a mouse for Objet 17.
</div>

<div class="games">

<div class="game">
  <a href="/games/944-turbo-challenge-dhf5p7l3rr/"><img src="/images/games/944-turbo-challenge.jpg" alt="944 Turbo Challenge: racing on a forest road" loading="lazy"></a>
  <div class="desc">
    <h2>944 Turbo Challenge</h2>
    <p>A pixel art racing game in the spirit of late 80s arcade games: a Porsche 944 Turbo, forest roads
    and a championship to win. Finish in the top 6 to qualify. One or two players on the same keyboard, gamepads supported.</p>
    <p class="small">Arrow keys or W A S D, P to pause. Also works on mobile with a virtual controller.</p>
    <a class="play" href="/games/944-turbo-challenge-dhf5p7l3rr/">Play</a>
  </div>
</div>

<div class="game">
  <a href="/games/objet17-x6bgm4rxq/"><img src="/images/games/objet17.jpg" alt="Objet 17: at night, pistol in hand, in a snowy military base" loading="lazy"></a>
  <div class="desc">
    <h2>Objet 17</h2>
    <p>A 3D stealth FPS in the vein of early 2000s tactical shooters. Winter night, starry sky, snowy spruce forest:
    sneak through the gap in the south-east fence of a fictional military base, grab the red file in the HQ (ШТАБ),
    then reach the green smoke in the south-west without being spotted. Guards are on patrol and the watchtower searchlights
    sweep the snow and dazzle you: the dark is your friend. The game itself is in French.</p>
    <table class="small">
      <tr><td><b>WASD (ZQSD)</b></td><td>move</td><td><b>Mouse</b></td><td>aim</td></tr>
      <tr><td><b>Left click</b></td><td>fire</td><td><b>Right click</b></td><td>aim down sights</td></tr>
      <tr><td><b>Shift</b></td><td>sprint</td><td><b>C / Ctrl</b></td><td>crouch</td></tr>
      <tr><td><b>E</b></td><td>take down / pick up</td><td><b>R</b></td><td>reload</td></tr>
      <tr><td><b>1 / 2</b></td><td>pistol / HK416</td><td><b>T</b></td><td>3-12× scope (wheel: zoom)</td></tr>
      <tr><td><b>B</b></td><td>binoculars</td><td><b>N</b></td><td>night vision (battery)</td></tr>
      <tr><td><b>M / Tab</b></td><td>map</td><td><b>O</b></td><td>graphics quality</td></tr>
    </table>
    <p class="small">Tips: stay crouched outside the light cones, don't stare into the searchlights,
    and take lone guards down from behind. Gunshots, even suppressed, can be heard.
    Browser version: about 37 MB to load, a PC with a recent graphics card is recommended. Made with Godot 4.</p>
    <a class="play" href="/games/objet17-x6bgm4rxq/">Play in the browser</a><br>
    <a class="dl" href="/downloads/objet17/objet17-windows-x86_64.zip">Windows (65 MB)</a>
    <a class="dl" href="/downloads/objet17/objet17-linux-x86_64.tar.gz">Linux (55 MB)</a>
    <p class="small">64-bit builds. On Windows, SmartScreen may warn you because the executable is not signed.
    On Linux: <code>tar xzf objet17-linux-x86_64.tar.gz</code> then <code>./Objet17/Objet17.x86_64</code>.</p>
  </div>
</div>

</div>
