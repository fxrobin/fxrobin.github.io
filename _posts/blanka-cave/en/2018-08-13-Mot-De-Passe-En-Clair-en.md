---
layout: post
title: "Plain text password in database"
logo: blanka.png
category: blanka
lang: en
ref: blanka-mot-de-passe-en-clair
permalink: /en/plain-text-password-in-database/
sitemap: false
---

BRRRRRRRRRRRAAAAAAAAAAAHhhhhhhhh!!! Grrr!

People must stop:

- concatenate SQL with user input
- store passwords in plain text in database!

People must:

- use JDBC `PreparedStatement` or JPQL `setParameter`
- hash with BCRYPT + Salt

Blanka nice, Blanka give link to read: <https://crackstation.net/hashing-security.htm>
