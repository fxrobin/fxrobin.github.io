---
layout: post
title: "Outdated Dockerfile"
logo: blanka.png
category: blanka
lang: en
ref: blanka-dockerfile-perime
permalink: /en/outdated-dockerfile/
sitemap: false
---

Maaaaaaaaaaaaarrrrrrrrrrhhh!

Blanka lose hours because people put `RUN wget <url>` in `Dockerfile` script that return `HTTP 404`!

Dockerfile must:

- use `apt` or other package manager
- and/or come with dependencies and use `ADD`
- and/or point `wget` to stable URLs!

Grrrr!!!!
Blanka want to crush skulls!!!
