---
layout: page
title: Mes jeux
subtitle: "Les jeux que je développe pour le plaisir"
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
.game .small { font-size: .85em; opacity: .8; }
.game table.small { border-collapse: collapse; margin: .5em 0; }
.game table.small td { padding: .15em .6em .15em 0; vertical-align: top; }
</style>
{% include game-media.html %}

<div class="intro" markdown='1'>
Ici, je range les jeux que je développe pour le plaisir. 944 Turbo Challenge tourne directement dans le navigateur,
en WebAssembly : un clic sur "Jouer" et c'est parti. Objet 17 se télécharge pour Windows, Linux et macOS. Un clavier est conseillé, une souris aussi pour Objet 17.
</div>

<div class="games">

<div class="game">
  <a href="/games/944-turbo-challenge-dhf5p7l3rr/"><img src="/images/games/944/desert.png" alt="944 Turbo Challenge : dans le désert, au milieu des adversaires" style="image-rendering: pixelated" loading="lazy"></a>
  <div class="desc">
    <h2>944 Turbo Challenge</h2>
    <p>Un jeu de course en pixel art, dans l'esprit des jeux d'arcade de la fin des années 80 : une Porsche 944 Turbo,
    onze adversaires (dont une Ferrari F40, une Alpine GTA et une R5 Turbo) et un championnat à remporter sur cinq circuits :
    la forêt, le désert, les Alpes, une route de nuit et la Riviera. Pluie, neige, arrêts aux stands pour faire le plein. Il faut finir dans les 6 premiers pour se qualifier.
    Jouable à un ou à deux sur le même clavier, et à la manette.</p>
    <p class="small">Flèches ou W A S D, P pour la pause. Fonctionne aussi sur mobile avec une manette virtuelle.</p>
    <a class="play" href="/games/944-turbo-challenge-dhf5p7l3rr/">Jouer</a>
  </div>
  <div class="media carousel">
    <h3>Captures d'écran</h3>
    <div class="shots pixel">
      <figure><a href="/images/games/944/foret-pluie.png"><img src="/images/games/944/foret-pluie.png" alt="Forêt, sous la pluie" loading="lazy"></a><figcaption>Forêt, sous la pluie</figcaption></figure>
      <figure><a href="/images/games/944/alpes.png"><img src="/images/games/944/alpes.png" alt="Les Alpes, entre falaise et neige" loading="lazy"></a><figcaption>Les Alpes, entre falaise et neige</figcaption></figure>
      <figure><a href="/images/games/944/nuit.png"><img src="/images/games/944/nuit.png" alt="De nuit, aux phares" loading="lazy"></a><figcaption>De nuit, aux phares</figcaption></figure>
      <figure><a href="/images/games/944/riviera.png"><img src="/images/games/944/riviera.png" alt="La Riviera, au bord de la mer" loading="lazy"></a><figcaption>La Riviera, au bord de la mer</figcaption></figure>
      <figure><a href="/images/games/944/stands.png"><img src="/images/games/944/stands.png" alt="Arrêt aux stands" loading="lazy"></a><figcaption>Arrêt aux stands</figcaption></figure>
      <figure><a href="/images/games/944/deux-joueurs.png"><img src="/images/games/944/deux-joueurs.png" alt="À deux, écran partagé" loading="lazy"></a><figcaption>À deux, écran partagé</figcaption></figure>
    </div>
  </div>
</div>

<div class="game">
  <a href="/games/objet17/"><img src="/images/games/objet17.jpg" alt="Objet 17 : de nuit, pistolet en main, dans une base militaire enneigée" loading="lazy"></a>
  <div class="desc">
    <h2>Objet 17</h2>
    <p>Un FPS d'infiltration en 3D, à la manière des jeux tactiques du début des années 2000, désormais avec une histoire complète en <b>six missions</b>.
    Tu es Superman, agent des forces spéciales françaises. Après un briefing dans un camp secret de Norvège, tu sautes de nuit d'un Transall au-dessus d'une base militaire russe fictive pour y prendre un dossier rouge.
    La suite t'emmène dans une mine des Khibiny, un port pris par les glaces, la taïga en pleine tempête, une prison au milieu d'un lac gelé et un laboratoire enterré sous la toundra.
    Les gardes patrouillent, parlent entre eux et s'organisent quand ils te cherchent, les caméras surveillent, les projecteurs balaient la neige : l'ombre est ton amie.</p>
    <p>Les missions : Givre noir, Nuit polaire, Quai n° 4, Silence radio, L'île, Objet 31.</p>
    <p class="small"><b>Version 2.0</b> du 29 décembre 2026</p>
    <a class="play" href="/games/objet17/">La page du jeu</a>
    {% include objet17-downloads.html %}
    <p class="small">Vidéos, captures d'écran, missions, commandes et installation : tout est sur <a href="/games/objet17/">la page du jeu</a>.</p>
  </div>
</div>

</div>
