---
layout: page
title: Mes jeux
subtitle: "Deux jeux jouables directement dans le navigateur, sans rien installer"
logo: games.png
permalink: /games/
lang: fr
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
Ici, je range les jeux que je développe pour le plaisir. Ils tournent directement dans le navigateur,
en WebAssembly : un clic sur "Jouer" et c'est parti. Un clavier est conseillé, une souris aussi pour Objet 17.
</div>

<div class="games">

<div class="game">
  <a href="/games/944-turbo-challenge-dhf5p7l3rr/"><img src="/images/games/944-turbo-challenge.jpg" alt="944 Turbo Challenge : course sur une route de forêt" loading="lazy"></a>
  <div class="desc">
    <h2>944 Turbo Challenge</h2>
    <p>Un jeu de course en pixel art, dans l'esprit des jeux d'arcade de la fin des années 80 : une Porsche 944 Turbo,
    des routes de forêt et un championnat à remporter. Il faut finir dans les 6 premiers pour se qualifier.
    Jouable à un ou à deux sur le même clavier, et à la manette.</p>
    <p class="small">Flèches ou W A S D, P pour la pause. Fonctionne aussi sur mobile avec une manette virtuelle.</p>
    <a class="play" href="/games/944-turbo-challenge-dhf5p7l3rr/">Jouer</a>
  </div>
</div>

<div class="game">
  <a href="/games/objet17-x6bgm4rxq/"><img src="/images/games/objet17.jpg" alt="Objet 17 : de nuit, pistolet en main, dans une base militaire enneigée" loading="lazy"></a>
  <div class="desc">
    <h2>Objet 17</h2>
    <p>Un FPS d'infiltration en 3D, à la manière des jeux tactiques du début des années 2000.
    Nuit d'hiver, ciel étoilé, forêt d'épicéas enneigés : tu entres par la brèche de la clôture sud-est d'une base militaire fictive,
    tu récupères le dossier rouge dans le QG (ШТАБ), puis tu rejoins le fumigène vert au sud-ouest sans te faire repérer.
    Les gardes patrouillent, les projecteurs des miradors balaient la neige et t'éblouissent : l'ombre est ton amie.</p>
    <table class="small">
      <tr><td><b>ZQSD / WASD</b></td><td>se déplacer</td><td><b>Souris</b></td><td>viser</td></tr>
      <tr><td><b>Clic gauche</b></td><td>tirer</td><td><b>Clic droit</b></td><td>épauler</td></tr>
      <tr><td><b>Maj</b></td><td>courir</td><td><b>C / Ctrl</b></td><td>s'accroupir</td></tr>
      <tr><td><b>E</b></td><td>neutraliser / prendre</td><td><b>R</b></td><td>recharger</td></tr>
      <tr><td><b>1 / 2</b></td><td>pistolet / HK416</td><td><b>T</b></td><td>lunette 3-12× (molette : zoom)</td></tr>
      <tr><td><b>B</b></td><td>jumelles</td><td><b>N</b></td><td>vision nocturne (batterie)</td></tr>
      <tr><td><b>M / Tab</b></td><td>carte</td><td><b>O</b></td><td>qualité graphique</td></tr>
    </table>
    <p class="small">Conseils : reste accroupi hors des cônes de lumière, évite de regarder les projecteurs en face,
    et neutralise les gardes isolés par derrière. Les tirs, même silencieux, s'entendent.
    Version navigateur : environ 37 Mo à charger, un PC avec une carte graphique récente est conseillé. Développé avec Godot 4.</p>
    <a class="play" href="/games/objet17-x6bgm4rxq/">Jouer dans le navigateur</a><br>
    <a class="dl" href="/downloads/objet17/objet17-windows-x86_64.zip">Windows (65 Mo)</a>
    <a class="dl" href="/downloads/objet17/objet17-linux-x86_64.tar.gz">Linux (55 Mo)</a>
    <p class="small">Versions 64 bits. Sous Windows, SmartScreen peut afficher un avertissement car l'exécutable n'est pas signé.
    Sous Linux : <code>tar xzf objet17-linux-x86_64.tar.gz</code> puis <code>./Objet17/Objet17.x86_64</code>.</p>
  </div>
</div>

</div>
