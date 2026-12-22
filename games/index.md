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
    <div class="shots">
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
  <img src="/images/games/objet17.jpg" alt="Objet 17 : de nuit, pistolet en main, dans une base militaire enneigée" loading="lazy">
  <div class="desc">
    <h2>Objet 17</h2>
    <p>Un FPS d'infiltration en 3D, à la manière des jeux tactiques du début des années 2000.
    Nuit d'hiver, ciel étoilé, forêt d'épicéas enneigés : après un briefing de mission, tu sautes de nuit d'un Transall, en chute libre puis sous voile carrée, près d'une base militaire russe fictive, tu entres par une brèche de la clôture,
    tu récupères le dossier rouge dans le QG (ШТАБ), puis tu rejoins le fumigène vert au sud-ouest sans te faire repérer.
    Les gardes (FSB, Ratnik, tankistes) patrouillent et parlent entre eux au milieu des camions et des blindés du parc auto, les caméras surveillent, les projecteurs des miradors balaient la neige et t'éblouissent : l'ombre est ton amie.</p>
    <table class="small">
      <tr><td><b>ZQSD / WASD</b></td><td>se déplacer</td><td><b>Souris</b></td><td>viser</td></tr>
      <tr><td><b>Clic gauche</b></td><td>tirer</td><td><b>Clic droit</b></td><td>épauler</td></tr>
      <tr><td><b>Maj</b></td><td>courir</td><td><b>C / Ctrl</b></td><td>s'accroupir</td></tr>
      <tr><td><b>E</b></td><td>neutraliser / prendre</td><td><b>R</b></td><td>recharger</td></tr>
      <tr><td><b>1 / 2 / 3 / 4</b></td><td>pistolet / HK416 / couteau / FAMAS</td><td><b>T</b></td><td>lunette 3-12× (molette : zoom)</td></tr>
      <tr><td><b>B</b></td><td>jumelles</td><td><b>N</b></td><td>vision nocturne (batterie)</td></tr>
      <tr><td><b>M / Tab</b></td><td>carte</td><td><b>O</b></td><td>qualité graphique</td></tr>
      <tr><td><b>L</b></td><td>lampe tactique (Maj+L : retirer)</td><td><b>F11</b></td><td>plein écran / fenêtré</td></tr>
    </table>
    <p class="small">Conseils : reste accroupi hors des cônes de lumière, évite de regarder les projecteurs en face,
    et neutralise les gardes isolés par derrière, au couteau sans un bruit. La lampe t'éclaire mais te trahit, et épauler retient ton souffle 30 s au plus. Les tirs, même silencieux, s'entendent.
    Un PC avec une carte graphique récente est conseillé. Développé avec Godot 4.</p>
    <p class="small"><b>Version 1.0</b> du 21 décembre 2026</p>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-windows-x86_64.zip">Windows (153 Mo)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-linux-x86_64.tar.gz">Linux (144 Mo)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-macos-arm64.zip">macOS Apple Silicon (145 Mo)</a>
    <a class="dl" href="https://github.com/fxrobin/fxrobin.github.io/releases/download/objet17/objet17-macos-x86_64.zip">macOS Intel (147 Mo)</a>
    <p class="small">Versions 64 bits. Sous Windows, SmartScreen peut afficher un avertissement car l'exécutable n'est pas signé.
    Sous Linux : <code>tar xzf objet17-linux-x86_64.tar.gz</code> puis <code>./Objet17/Objet17.x86_64</code>.
    Sous macOS, l'application n'est pas notariée : au premier lancement, macOS la bloque ; ouvre alors Réglages système → Confidentialité et sécurité → « Ouvrir quand même »
    (ou, dans le Terminal : <code>xattr -dr com.apple.quarantine "Objet 17 — Infiltration.app"</code>).</p>
    <iframe class="trailer" src="https://www.youtube-nocookie.com/embed/VU4hIrydccw?rel=0" title="Objet 17 en vidéo" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>
    <div class="shots">
      <figure><a href="/images/games/objet17/entree-sud.jpg"><img src="/images/games/objet17/entree-sud.jpg" alt="Le poste d'entrée, sa guérite et sa barrière" loading="lazy"></a><figcaption>Le poste d'entrée, sa guérite et sa barrière</figcaption></figure>
      <figure><a href="/images/games/objet17/garde.jpg"><img src="/images/games/objet17/garde.jpg" alt="Le poste de garde nord, un garde près de son feu" loading="lazy"></a><figcaption>Le poste de garde nord, un garde près de son feu</figcaption></figure>
      <figure><a href="/images/games/objet17/mess.jpg"><img src="/images/games/objet17/mess.jpg" alt="Le mess sous son lampadaire, un garde se chauffe" loading="lazy"></a><figcaption>Le mess sous son lampadaire, un garde se chauffe</figcaption></figure>
      <figure><a href="/images/games/objet17/vision-nocturne.jpg"><img src="/images/games/objet17/vision-nocturne.jpg" alt="Vision nocturne : la clôture et sa concertina" loading="lazy"></a><figcaption>Vision nocturne : la clôture et sa concertina</figcaption></figure>
      <figure><a href="/images/games/objet17/qg.jpg"><img src="/images/games/objet17/qg.jpg" alt="Le QG, drapeaux et aurore boréale" loading="lazy"></a><figcaption>Le QG, drapeaux et aurore boréale</figcaption></figure>
      <figure><a href="/images/games/objet17/lunette.jpg"><img src="/images/games/objet17/lunette.jpg" alt="HK416 avec lunette 3-12×" loading="lazy"></a><figcaption>HK416 avec lunette 3-12×</figcaption></figure>
      <figure><a href="/images/games/objet17/feu-baril.jpg"><img src="/images/games/objet17/feu-baril.jpg" alt="Feu de baril près d'un garde, FAMAS en main" loading="lazy"></a><figcaption>Feu de baril près d'un garde, FAMAS en main</figcaption></figure>
      <figure><a href="/images/games/objet17/camion.jpg"><img src="/images/games/objet17/camion.jpg" alt="Le camion de patrouille, phares allumés" loading="lazy"></a><figcaption>Le camion de patrouille, phares allumés</figcaption></figure>
      <figure><a href="/images/games/objet17/parc-auto.jpg"><img src="/images/games/objet17/parc-auto.jpg" alt="Oural et KamAZ garés devant le mess" loading="lazy"></a><figcaption>Oural et KamAZ garés devant le mess</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-caserne.jpg"><img src="/images/games/objet17/interieur-caserne.jpg" alt="Intérieur d'une caserne : lits superposés, tables, poêle" loading="lazy"></a><figcaption>Intérieur d'une caserne : lits superposés, tables, poêle</figcaption></figure>
      <figure><a href="/images/games/objet17/dortoir-garde.jpg"><img src="/images/games/objet17/dortoir-garde.jpg" alt="Un garde attablé dans un dortoir, pris dans la lampe" loading="lazy"></a><figcaption>Un garde attablé dans un dortoir, pris dans la lampe</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-mess.jpg"><img src="/images/games/objet17/interieur-mess.jpg" alt="Le mess : carrelage, tables et cuisine" loading="lazy"></a><figcaption>Le mess : carrelage, tables et cuisine</figcaption></figure>
      <figure><a href="/images/games/objet17/interieur-hangar.jpg"><img src="/images/games/objet17/interieur-hangar.jpg" alt="Le hangar : camions bâchés, établis, étagères" loading="lazy"></a><figcaption>Le hangar : camions bâchés, établis, étagères</figcaption></figure>
      <figure><a href="/images/games/objet17/briefing.jpg"><img src="/images/games/objet17/briefing.jpg" alt="Le dossier de mission « Givre noir »" loading="lazy"></a><figcaption>Le dossier de mission « Givre noir »</figcaption></figure>
      <figure><a href="/images/games/objet17/intro-rafale.jpg"><img src="/images/games/objet17/intro-rafale.jpg" alt="Intro : un Rafale d'escorte, vu de près" loading="lazy"></a><figcaption>Intro : un Rafale d'escorte, vu de près</figcaption></figure>
      <figure><a href="/images/games/objet17/intro-postcombustion.jpg"><img src="/images/games/objet17/intro-postcombustion.jpg" alt="Les Rafale rompent, le Transall continue vers la base" loading="lazy"></a><figcaption>Les Rafale rompent, le Transall continue vers la base</figcaption></figure>
      <figure><a href="/images/games/objet17/soute-transall.jpg"><img src="/images/games/objet17/soute-transall.jpg" alt="Dans la soute du Transall, feu rouge" loading="lazy"></a><figcaption>Dans la soute du Transall, feu rouge</figcaption></figure>
      <figure><a href="/images/games/objet17/rampe-feu-vert.jpg"><img src="/images/games/objet17/rampe-feu-vert.jpg" alt="Rampe ouverte, feu vert : saute !" loading="lazy"></a><figcaption>Rampe ouverte, feu vert : saute !</figcaption></figure>
      <figure><a href="/images/games/objet17/sortie-avion.jpg"><img src="/images/games/objet17/sortie-avion.jpg" alt="Sortie de l'avion, face au vide (prochaine version)" loading="lazy"></a><figcaption>Sortie de l'avion, face au vide (prochaine version)</figcaption></figure>
      <figure><a href="/images/games/objet17/chute-libre.jpg"><img src="/images/games/objet17/chute-libre.jpg" alt="Chute libre, la base entre les mains" loading="lazy"></a><figcaption>Chute libre, la base entre les mains</figcaption></figure>
      <figure><a href="/images/games/objet17/parachute.jpg"><img src="/images/games/objet17/parachute.jpg" alt="Saut de nuit sous voile, la base en contrebas" loading="lazy"></a><figcaption>Saut de nuit sous voile, la base en contrebas</figcaption></figure>
      <figure><a href="/images/games/objet17/fenetres.jpg"><img src="/images/games/objet17/fenetres.jpg" alt="Façade de caserne, fenêtres à double châssis" loading="lazy"></a><figcaption>Façade de caserne, fenêtres à double châssis</figcaption></figure>
      <figure><a href="/images/games/objet17/lampe.jpg"><img src="/images/games/objet17/lampe.jpg" alt="Lampe tactique sur le HK416, dans le QG" loading="lazy"></a><figcaption>Lampe tactique sur le HK416, dans le QG</figcaption></figure>
      <figure><a href="/images/games/objet17/lampe-glock.jpg"><img src="/images/games/objet17/lampe-glock.jpg" alt="Lampe sous le Glock, la tache du faisceau sur la neige" loading="lazy"></a><figcaption>Lampe sous le Glock, la tache du faisceau sur la neige</figcaption></figure>
      <figure><a href="/images/games/objet17/famas-t72.jpg"><img src="/images/games/objet17/famas-t72.jpg" alt="FAMAS F1 et sa lampe devant un T-72B1 garé au hangar 17" loading="lazy"></a><figcaption>FAMAS F1 et sa lampe devant un T-72B1 garé au hangar 17</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-fumigene.jpg"><img src="/images/games/objet17/exfiltration-fumigene.jpg" alt="Exfiltration : l'attente au fumigène (prochaine version)" loading="lazy"></a><figcaption>Exfiltration : l'attente au fumigène (prochaine version)</figcaption></figure>
      <figure><a href="/images/games/objet17/exfiltration-corde.jpg"><img src="/images/games/objet17/exfiltration-corde.jpg" alt="Exfiltration à la corde sous le Caracal (prochaine version)" loading="lazy"></a><figcaption>Exfiltration à la corde sous le Caracal (prochaine version)</figcaption></figure>
    </div>
  </div>
</div>

</div>
