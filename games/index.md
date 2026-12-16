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
    Nuit d'hiver : tu entres par une brèche de la clôture d'une base militaire fictive, tu récupères le dossier rouge
    dans le QG, puis tu rejoins le fumigène vert sans te faire repérer. Les gardes patrouillent, l'ombre est ton amie.</p>
    <p class="small">ZQSD / WASD, souris pour viser, clic droit pour épauler, C pour s'accroupir, E pour neutraliser.
    Version navigateur : environ 37 Mo à charger. Développé avec Godot 4.</p>
    <a class="play" href="/games/objet17-x6bgm4rxq/">Jouer dans le navigateur</a><br>
    <a class="dl" href="/downloads/objet17/objet17-windows-x86_64.zip">Windows (65 Mo)</a>
    <a class="dl" href="/downloads/objet17/objet17-linux-x86_64.tar.gz">Linux (55 Mo)</a>
    <p class="small">Versions 64 bits. Sous Windows, SmartScreen peut afficher un avertissement car l'exécutable n'est pas signé.
    Sous Linux : <code>tar xzf objet17-linux-x86_64.tar.gz</code> puis <code>./Objet17/Objet17.x86_64</code>.</p>
  </div>
</div>

</div>
