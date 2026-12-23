---
layout: page
title: Règles de confidentialité de youtube-publisher
subtitle: ce que l'outil fait de vos données
permalink: /youtube-publisher/confidentialite/
lang: fr
ref: youtube-publisher-privacy
---

Ces règles concernent l'outil [youtube-publisher](/youtube-publisher/) (« Youtube_Uploader » sur l'écran de Google), pas le reste du blog. Dernière mise à jour : 23 décembre 2026.

<!--excerpt-->

## En bref

L'outil fonctionne sur l'ordinateur de la personne qui l'utilise. Il n'a pas de serveur, pas de statistiques d'usage et pas de publicité. L'auteur ne reçoit aucune donnée.

## Données utilisées

- **L'autorisation Google** : après votre accord, Google remet un jeton d'accès. Il est enregistré dans un fichier sur votre ordinateur et sert uniquement à appeler l'API YouTube. L'outil ne voit jamais votre mot de passe.
- **La vidéo et ses informations** : le fichier, le titre, la description, les tags, la visibilité, la miniature et la playlist choisis sont envoyés à YouTube, à votre demande.
- **La réponse de YouTube** : l'identifiant de la vidéo publiée, pour afficher son lien.

## Partage

Les données sont envoyées à YouTube et à personne d'autre par l'outil. Si vous le pilotez depuis un assistant IA, cet assistant voit aussi les informations de la vidéo et son lien, mais pas le jeton d'accès.

L'outil utilise les services API YouTube. Leur usage est soumis aux [conditions d'utilisation de YouTube](https://www.youtube.com/t/terms) et aux [règles de confidentialité de Google](https://policies.google.com/privacy).

## Retirer l'accès et supprimer les données

- Retirez l'autorisation depuis [votre compte Google](https://myaccount.google.com/connections).
- Supprimez le dossier `~/.config/youtube-publisher/` de votre ordinateur.
- Les vidéos déjà publiées se suppriment depuis YouTube Studio.

## Contact

Pour toute question, passez par [mon profil GitHub](https://github.com/fxrobin).

## In English

youtube-publisher runs entirely on the user's own computer. It has no server, analytics or advertising, and its author receives no data. The Google access token is stored in a local file and only used to call the YouTube API. The video file and the details you choose (title, description, tags, visibility, thumbnail, playlist) are sent to YouTube at your request, and to no one else by the tool. If you drive it from an AI assistant, that assistant also sees the video details and link, but not the token.

The tool uses YouTube API Services, subject to the [YouTube Terms of Service](https://www.youtube.com/t/terms) and the [Google Privacy Policy](https://policies.google.com/privacy). You can revoke access at any time from [your Google Account](https://myaccount.google.com/connections) and delete the local data by removing `~/.config/youtube-publisher/`.
