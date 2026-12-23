---
layout: page
title: youtube-publisher
subtitle: publier une vidéo sur YouTube depuis le terminal
permalink: /youtube-publisher/
lang: fr
ref: youtube-publisher
---

**youtube-publisher** (nom affiché par Google : « Youtube_Uploader ») est un petit outil personnel. Il envoie une vidéo de mon ordinateur vers ma chaîne YouTube, depuis le terminal ou depuis un assistant de développement comme Claude Code.

<!--excerpt-->

## Ce qu'il fait

- envoyer un fichier vidéo sur YouTube, avec son titre, sa description, ses tags et sa visibilité ;
- poser une miniature et ajouter la vidéo à une playlist, si on le demande ;
- réutiliser des réglages enregistrés, les « presets ».

## Pourquoi il demande un accès à YouTube

L'outil passe par l'API officielle YouTube Data v3. Il demande deux autorisations Google :

- `youtube.upload`, pour envoyer la vidéo ;
- `youtube`, pour poser la miniature et compléter une playlist.

Le détail des données utilisées est dans les [règles de confidentialité](/youtube-publisher/confidentialite/).

## In English

youtube-publisher ("Youtube_Uploader" on Google's consent screen) is a small personal tool that uploads videos from my computer to my YouTube channel through the YouTube Data API. See the [privacy policy](/youtube-publisher/confidentialite/#in-english).
