// Visionneuse 3D : ambiances, reflets au sol, occultation ambiante, halo lumineux,
// phares escamotables, roues démontables et carrossage réglable. Three.js r180, servi depuis /3d/lib/.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const RAD = Math.PI / 180;
const MODELE = '/3d/944-turbo.glb?v=3';

// Le modèle mesure environ une unité de long, l'avant regarde vers +z.
const VUES = { avant: [38, 9], face: [0, 6], cote: [90, 4], arriere: [142, 11], dos: [180, 8], dessus: [90, 78] };
const VUE_FREINS = { cible: [0.17, 0.085, 0.285], position: [0.62, 0.15, 0.56] };

const AMBIANCES = {
  studio: { fond: 0x2b2e34, sol: 0x17191d, env: 1.0, amb: 0.5, expo: 1.0, cle: [0xffffff, 1.6, [0.7, 2.2, 0.9]], reflet: 0.5, halo: 0.12 },
  couchant: { fond: 0x57423f, sol: 0x453a38, env: 1.0, amb: 0.5, expo: 1.0, cle: [0xffd2ae, 2.8, [1.7, 0.75, 1.3]], reflet: 0.35, halo: 0.15 },
  nuit: { fond: 0x0b0f1a, sol: 0x1a1f2b, env: 1.7, amb: 0.35, expo: 1.15, cle: [0x9db8ff, 1.1, [-0.8, 2.2, 0.4]], reflet: 0.75, halo: 0.45 }
};

const ouverturePhares = 55.9 * RAD; // rotation du bloc entre phare levé et phare rentré
const DEPOSE = 0.3;                 // distance de dépose des roues, le long de l'essieu

// Carrossage : négatif quand le haut de la roue rentre vers la caisse. Le moyeu monte juste assez
// pour que le milieu du pneu reste posé au sol. Unités du modèle : rayon du pneu, retrait de son milieu.
const RAYON_PNEU = 0.0745;
const RETRAIT_PNEU = { av: 0.022, ar: 0.0244 };
const essieuDe = nom => nom.slice(-3, -1); // 'av' ou 'ar'
const montee = (essieu, degres) => RETRAIT_PNEU[essieu] * Math.sin(-degres * RAD) + RAYON_PNEU * (1 - Math.cos(degres * RAD));

const adoucir = t => t * t * (3 - 2 * t);
const approcher = (v, but, pas) => Math.abs(but - v) <= pas ? but : v + Math.sign(but - v) * pas;

/** Éclairage d'image : de simples panneaux lumineux, convolués une fois pour toutes. */
function creerEnvironnement(renderer, nom) {
  const s = new THREE.Scene();
  const panneau = (couleur, force, largeur, hauteur, position) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(largeur, hauteur),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(force), side: THREE.DoubleSide }));
    m.position.set(...position);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  const dome = (haut, horizon, bas) => {
    const g = new THREE.SphereGeometry(20, 32, 32), c = [], p = g.attributes.position;
    const [h, z, b] = [haut, horizon, bas].map(v => new THREE.Color(v)), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 20;
      t.copy(z).lerp(y > 0 ? h : b, Math.min(1, Math.abs(y) * (y > 0 ? 1.6 : 5)));
      c.push(t.r, t.g, t.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  };
  if (nom === 'studio') {
    dome(0x3a3d42, 0x24262a, 0x101114);
    panneau(0xffffff, 7, 3, 11, [0, 7, 0]);
    panneau(0xffffff, 5, 12, 1.6, [9, 3.4, 0]);
    panneau(0xf2f6ff, 4, 12, 1.6, [-9, 3.4, 0]);
    panneau(0xffffff, 3, 6, 2, [0, 3, 10]);
    panneau(0xffffff, 2.5, 6, 2, [0, 3, -10]);
  } else if (nom === 'couchant') {
    dome(0x4a5878, 0xc99478, 0x2a2220);
    panneau(0xffd8b0, 20, 2.4, 2.4, [10, 4, 8]);
    panneau(0xffb48c, 2.2, 22, 2, [6, 1.6, 12]);
    panneau(0x90a8e0, 1.2, 10, 10, [-6, 11, -6]);
  } else {
    dome(0x0a1020, 0x101828, 0x020306);
    panneau(0xbcd2ff, 9, 0.7, 13, [1.8, 6, 0]);
    panneau(0xbcd2ff, 9, 0.7, 13, [-1.8, 6, 0]);
    panneau(0xff6a30, 3, 10, 0.5, [10, 1.8, 0]);
    panneau(0x3f7dff, 4, 10, 0.5, [-10, 1.8, 0]);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(s, 0.012, 0.1, 50).texture;
  pmrem.dispose();
  s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return texture;
}

/** Sol verni : reçoit ombres et phares, mélange un reflet flouté, puis se fond dans le décor. */
function creerSol(fond) {
  const geo = new THREE.CircleGeometry(4, 64);
  const miroir = new Reflector(geo, { textureWidth: 1024, textureHeight: 1024, multisample: 4 });
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0, envMapIntensity: 0.25 });
  const uniforms = {
    uReflet: miroir.material.uniforms.tDiffuse,
    uMatrice: miroir.material.uniforms.textureMatrix,
    uForce: { value: 0.5 },
    uFond: { value: fond }
  };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uMatrice;\nvarying vec4 vProj;\nvarying vec2 vSol;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvProj = uMatrice * vec4(position, 1.0);\nvSol = position.xy;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uReflet; uniform float uForce; uniform vec3 uFond;
        varying vec4 vProj; varying vec2 vSol;`)
      .replace('#include <opaque_fragment>', `
        if (uForce > 0.0) {
          vec2 uv = vProj.xy / vProj.w;
          vec3 somme = vec3(0.0);
          float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
          for (int i = 0; i < 16; i++) {
            float r = sqrt((float(i) + 0.5) / 16.0) * 0.0065, a = float(i) * 2.39996 + grain;
            somme += min(texture2D(uReflet, uv + r * vec2(cos(a), sin(a))).rgb, vec3(4.0));
          }
          float rasant = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0);
          outgoingLight += (somme / 16.0) * uForce * mix(0.22, 1.0, rasant);
        }
        outgoingLight = mix(outgoingLight, uFond, smoothstep(0.75, 2.4, length(vSol)));
        #include <opaque_fragment>`);
  };
  const sol = new THREE.Mesh(geo, mat);
  sol.rotation.x = miroir.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  miroir.updateMatrixWorld(true);
  sol.onBeforeRender = (r, s, c) => {
    // la passe d'occultation rend la scène avec un matériau de remplacement : pas de reflet pour elle
    if (!uniforms.uForce.value || s.overrideMaterial) return;
    sol.visible = false;
    miroir.onBeforeRender(r, s, c);
    sol.visible = true;
  };
  return { sol, mat, uniforms };
}

/** Quatre chandelles, pour que la voiture ne flotte pas une fois les roues déposées. */
function creerChandelles(auto) {
  const groupe = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.5, metalness: 0.4 });
  const acier = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.4, metalness: 0.8 });
  const rayon = new THREE.Raycaster();
  for (const x of [-0.125, 0.125]) for (const z of [-0.19, 0.18]) {
    rayon.set(new THREE.Vector3(x, 0.001, z), new THREE.Vector3(0, 1, 0));
    const h = rayon.intersectObject(auto, true)[0]?.point.y;
    if (!h || h > 0.12) continue;
    const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.02, h * 0.7, 4, 1), mat);
    pied.position.set(x, h * 0.35, z);
    pied.rotation.y = Math.PI / 4;
    const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, h * 0.3, 16), acier);
    tige.position.set(x, h * 0.85, z);
    groupe.add(pied, tige);
  }
  groupe.traverse(o => { o.castShadow = o.receiveShadow = true; });
  groupe.visible = false;
  return groupe;
}

async function charger(progression) {
  const rep = await fetch(MODELE);
  if (!rep.ok) throw new Error('HTTP ' + rep.status);
  const lecteur = rep.body.getReader(), morceaux = [];
  for (let n = 0; ;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    morceaux.push(value);
    n += value.length;
    progression(n / 1e6);
  }
  const tampon = await new Blob(morceaux).arrayBuffer();
  return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(tampon, '')).scene;
}

async function demarrer(racine) {
  const T = JSON.parse(racine.querySelector('script[type="application/json"]').textContent);
  const canvas = racine.querySelector('canvas'), cadre = racine.querySelector('.v3d-cadre');
  const etat = racine.querySelector('.v3d-etat');
  const bouton = nom => racine.querySelector(`[data-action="${nom}"]`);
  const presser = (b, on) => b.setAttribute('aria-pressed', String(on));
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; // ACES tire les rouges vers le rose
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const auto = await charger(mo => {
    etat.textContent = T.chargement + ' ' + mo.toLocaleString(T.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' ' + T.mo;
  });

  // --- Scène ---
  const scene = new THREE.Scene();
  const fond = new THREE.Color();
  scene.background = fond;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 12);

  // roue, disque et étrier basculent ensemble ; on les redresse avant de mesurer la voiture
  const trains = ['roue', 'disque', 'etrier'].flatMap(p => ['avd', 'avg', 'ard', 'arg'].map(c => auto.getObjectByName(p + '_' + c)));
  trains.forEach(o => { o.rotation.set(0, 0, 0); o.position.y = RAYON_PNEU; });

  const boite = new THREE.Box3().setFromObject(auto), centre = boite.getCenter(new THREE.Vector3());
  auto.position.set(-centre.x, -boite.min.y, -centre.z);
  auto.updateMatrixWorld(true);
  scene.add(auto);

  const cle = new THREE.DirectionalLight();
  cle.castShadow = true;
  cle.shadow.mapSize.set(2048, 2048);
  cle.shadow.radius = 5;
  cle.shadow.bias = -0.0004;
  cle.shadow.normalBias = 0.003;
  Object.assign(cle.shadow.camera, { left: -0.85, right: 0.85, top: 0.85, bottom: -0.85, near: 0.3, far: 5 });
  // débouche les passages de roue, que l'éclairage d'image laisse noirs
  const debouche = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 0.5);
  scene.add(cle, debouche);

  const { sol, mat: matSol, uniforms: uSol } = creerSol(fond);
  scene.add(sol);

  // --- Matériaux ---
  const materiaux = new Set(), feux = new Set();
  let triangles = 0;
  auto.traverse(o => {
    if (!o.isMesh) return;
    triangles += o.geometry.index.count / 3;
    o.castShadow = o.receiveShadow = true;
    if (/verre/.test(o.material.name)) o.castShadow = false;
    if (/optique|antibrouillard/.test(o.material.name)) feux.add(o.material);
    materiaux.add(o.material);
  });
  feux.forEach(m => m.emissive.set(0xfff1d6)); // le fichier des phares fermés a une émission nulle
  const intensites = new Map([...feux].map(m => [m, m.emissiveIntensity]));

  // --- Phares ---
  const phares = ['phare_d', 'phare_g'].map(n => auto.getObjectByName(n));
  const faisceaux = [-1, 1].map(cote => {
    const f = new THREE.SpotLight(0xfff0d0, 0, 3, 0.42, 0.8, 1.6);
    f.position.set(cote * 0.13, 0.17, 0.44);
    f.target.position.set(cote * 0.16, -0.15, 1.5);
    scene.add(f, f.target);
    return f;
  });
  const animPhares = { pos: 1, but: 1 }; // 0 : levés et allumés, 1 : rentrés

  function poserPhares() {
    const p = animPhares.pos, allume = Math.max(0, 1 - p * 1.6);
    for (const q of phares) {
      q.rotation.set(adoucir(p) * ouverturePhares, 0, 0);
      q.traverse(o => { if (o.morphTargetInfluences) o.morphTargetInfluences[0] = adoucir(p); });
    }
    for (const [m, i] of intensites) m.emissiveIntensity = i * allume * 3;
    for (const f of faisceaux) f.intensity = allume * 4.5;
  }

  // --- Roues ---
  const roues = ['roue_avd', 'roue_avg', 'roue_ard', 'roue_arg'].map(n => auto.getObjectByName(n))
    .map(o => ({ o, x: o.position.x, sens: Math.sign(o.position.x) }));
  const carrossage = { av: 0, ar: 0 }; // degrés, lus sur les curseurs
  roues.forEach(r => { r.o.visible = false; });
  const chandelles = creerChandelles(auto);
  roues.forEach(r => { r.o.visible = true; });
  scene.add(chandelles);
  const animRoues = { pos: 0, but: 0 }; // 0 : montées, 1 : retirées

  function poserRoues() {
    const p = animRoues.pos;
    roues.forEach((r, i) => {
      const t = adoucir(Math.min(1, Math.max(0, p * 1.45 - i * 0.15))); // départs décalés
      r.o.position.x = r.x + r.sens * DEPOSE * t;
      r.o.scale.setScalar(t < 0.75 ? 1 : Math.max(0.001, (1 - t) / 0.25));
      r.o.position.y = RAYON_PNEU * r.o.scale.y + montee(essieuDe(r.o.name), carrossage[essieuDe(r.o.name)]);
      r.o.visible = t < 1;
    });
    chandelles.visible = p > 0;
    chandelles.scale.y = Math.max(0.001, Math.min(1, p * 4));
  }

  function poserCarrossage() {
    for (const o of trains) {
      const e = essieuDe(o.name);
      o.rotation.z = -carrossage[e] * RAD * Math.sign(o.position.x);
      if (!o.name.startsWith('roue')) o.position.y = RAYON_PNEU + montee(e, carrossage[e]);
    }
    poserRoues(); // la hauteur des roues dépend aussi de leur dépose
  }

  // --- Post-traitement ---
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  const passeAO = new GTAOPass(scene, camera, 1, 1);
  passeAO.updateGtaoMaterial({ radius: 0.045, distanceExponent: 1.4, thickness: 0.05, scale: 0.9, samples: 16 });
  passeAO.updatePdMaterial({ radius: 6, samples: 12 });
  passeAO.blendIntensity = 0.85;
  const passeHalo = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.2, 0.5, 1.2);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(passeAO);
  composer.addPass(passeHalo);
  composer.addPass(new OutputPass());

  // --- Caméra ---
  const ctl = new OrbitControls(camera, canvas);
  ctl.enableDamping = !calme;
  ctl.enablePan = false;
  ctl.maxPolarAngle = 1.53; // jamais sous le sol
  ctl.autoRotateSpeed = 1.1;
  const cible = new THREE.Vector3(0, (boite.max.y - boite.min.y) * 0.42, 0);
  const recul = () => 1.16 / (2 * Math.tan(camera.fov * RAD / 2) * Math.min(camera.aspect, 1.8)) + 0.15;
  let vue = 'avant', trajet = null, sale = true;

  const placeDe = nom => {
    if (nom === 'freins') return { c: new THREE.Vector3(...VUE_FREINS.cible), p: new THREE.Vector3(...VUE_FREINS.position) };
    const [az, el] = VUES[nom].map(v => v * RAD), d = recul();
    return { c: cible.clone(), p: new THREE.Vector3(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d).add(cible) };
  };
  function bornes() { ctl.minDistance = 0.25; ctl.maxDistance = Math.min(recul() * 1.5, 6); }
  function allerA(nom, direct = calme) {
    vue = nom;
    bornes();
    const fin = placeDe(nom);
    if (direct) { trajet = null; ctl.target.copy(fin.c); camera.position.copy(fin.p); ctl.update(); sale = true; return; }
    // interpolation en coordonnées sphériques : la caméra contourne la voiture au lieu de la traverser
    const s0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(ctl.target));
    const s1 = new THREE.Spherical().setFromVector3(fin.p.clone().sub(fin.c));
    s1.theta = s0.theta + Math.atan2(Math.sin(s1.theta - s0.theta), Math.cos(s1.theta - s0.theta));
    trajet = { t: 0, c0: ctl.target.clone(), c1: fin.c, s0, s1 };
  }
  function tourner(on) { ctl.autoRotate = on; presser(bouton('rotation'), on); }

  // --- Réglages ---
  const envs = {};
  function choisirAmbiance(nom) {
    const a = AMBIANCES[nom];
    scene.environment = envs[nom] ??= creerEnvironnement(renderer, nom);
    scene.environmentIntensity = a.env;
    renderer.toneMappingExposure = a.expo;
    fond.set(a.fond);
    matSol.color.set(a.sol);
    cle.color.set(a.cle[0]);
    cle.intensity = a.cle[1];
    cle.position.set(...a.cle[2]);
    debouche.intensity = a.amb;
    passeHalo.strength = a.halo;
    ambiance = nom;
    uSol.uForce.value = hd ? a.reflet : 0;
    racine.querySelectorAll('[data-ambiance]').forEach(b => presser(b, b.dataset.ambiance === nom));
    sale = true;
  }
  let ambiance = 'studio';
  // Rendu complet par défaut sur ordinateur, allégé au doigt : le bouton HD laisse le choix.
  let hd = !matchMedia('(pointer: coarse)').matches;
  function choisirQualite(on) {
    hd = on;
    passeAO.enabled = passeHalo.enabled = on;
    uSol.uForce.value = on ? AMBIANCES[ambiance].reflet : 0;
    presser(bouton('hd'), on);
    dimensionner();
  }
  function dimensionner() {
    const w = cadre.clientWidth, h = cadre.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, hd ? 2 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    bornes();
    sale = true;
  }

  // --- Commandes ---
  racine.querySelectorAll('[data-vue]').forEach(b => b.addEventListener('click', () => {
    tourner(false);
    if (b.dataset.vue === 'freins') retirerRoues(true);
    allerA(b.dataset.vue);
  }));
  racine.querySelectorAll('[data-ambiance]').forEach(b => b.addEventListener('click', () => choisirAmbiance(b.dataset.ambiance)));
  const curseurs = [...racine.querySelectorAll('[data-carrossage]')];
  function lireCurseur(c) {
    carrossage[c.dataset.carrossage] = c.valueAsNumber;
    const texte = c.valueAsNumber.toLocaleString(T.locale, { minimumFractionDigits: 1 }) + '°';
    c.setAttribute('aria-valuetext', texte);
    c.nextElementSibling.textContent = texte;
  }
  function regler(liste) { liste.forEach(lireCurseur); poserCarrossage(); sale = true; }
  curseurs.forEach(c => c.addEventListener('input', () => regler([c])));
  function retirerRoues(on) {
    animRoues.but = on ? 1 : 0;
    const b = bouton('roues');
    b.textContent = on ? T.remettre : T.retirer;
  }
  const actions = {
    rotation: () => tourner(!ctl.autoRotate),
    roues: () => retirerRoues(animRoues.but === 0),
    phares: b => { animPhares.but = animPhares.but ? 0 : 1; presser(b, !animPhares.but); },
    carrossage: () => { curseurs.forEach(c => { c.value = c.defaultValue; }); regler(curseurs); },
    maillage: b => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      presser(b, on);
      materiaux.forEach(m => { m.wireframe = on; });
      sale = true;
    },
    hd: () => choisirQualite(!hd),
    plein: () => document.fullscreenElement ? document.exitFullscreen() : racine.requestFullscreen()
  };
  for (const [nom, f] of Object.entries(actions)) bouton(nom).addEventListener('click', e => f(e.currentTarget));
  if (!document.fullscreenEnabled) bouton('plein').hidden = true;
  ctl.addEventListener('start', () => { tourner(false); trajet = null; vue = null; });
  ctl.addEventListener('change', () => { sale = true; });

  // --- Boucle : on ne calcule une image que si quelque chose a bougé ---
  let visible = true, avant = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cadre);
  function image(t) {
    const dt = Math.min(0.05, (t - avant) / 1000);
    avant = t;
    if (!visible) return;
    for (const [anim, duree, poser] of [[animPhares, 0.9, poserPhares], [animRoues, 1.8, poserRoues]]) {
      if (anim.pos === anim.but) continue;
      anim.pos = calme ? anim.but : approcher(anim.pos, anim.but, dt / duree);
      poser();
      sale = true;
    }
    if (trajet) {
      trajet.t = Math.min(1, trajet.t + dt / 1.1);
      const k = adoucir(trajet.t), { s0, s1, c0, c1 } = trajet, m = THREE.MathUtils.lerp;
      ctl.target.lerpVectors(c0, c1, k);
      camera.position.setFromSphericalCoords(m(s0.radius, s1.radius, k), m(s0.phi, s1.phi, k), m(s0.theta, s1.theta, k)).add(ctl.target);
      if (trajet.t === 1) trajet = null;
      sale = true;
    }
    ctl.update(dt);
    if (!sale) return;
    sale = false;
    composer.render(dt);
  }

  choisirAmbiance(ambiance);
  choisirQualite(hd);
  allerA('avant', true);
  poserPhares();
  regler(curseurs);
  tourner(!calme);
  new ResizeObserver(() => { dimensionner(); if (vue && !trajet) allerA(vue, true); }).observe(cadre);
  racine.querySelector('.v3d-triangles').textContent = Math.round(triangles).toLocaleString(T.locale);
  racine.querySelectorAll('button, input').forEach(b => { b.disabled = false; });
  racine.classList.add('v3d-pret');
  etat.textContent = '';
  renderer.setAnimationLoop(image);
}

const racine = document.getElementById('v3d');
demarrer(racine).catch(e => {
  console.error(e);
  racine.querySelector('.v3d-etat').textContent = racine.dataset.erreur;
});
