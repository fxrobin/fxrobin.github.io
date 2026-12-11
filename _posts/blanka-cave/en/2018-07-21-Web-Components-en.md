---
layout: post
title: "Web Components"
logo: blanka.png
category: blanka
lang: en
ref: blanka-web-components
permalink: /en/web-components/
sitemap: false
---

Blanka not happy at all when Blanka forced to write JavaScript + CSS + HTML in same file!

Blanka find programming very dirty:

```javascript
<script src="node_modules/@webcomponents/webcomponents-bundle.js"></script>
  <script type="module">
    import {LitElement, html} from '@polymer/lit-element';

    class MyElement extends LitElement {

      static get properties() { return { mood: String }}

      _render({mood}) {
        return html`<style> .mood { color: green; } </style>
          Web Components are <span class="mood">${mood}</span>!`;
      }

    }

    customElements.define('my-element', MyElement);
  </script>

  <my-element mood="happy"></my-element>
  ```
