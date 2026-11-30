import * as THREE from './vendor/three.module.js';
import { paperTextures, paperMaterial, paperLights, imageCard, hinge } from './vendor/papercraft/lib/paperkit-3d.js';

const C = { ground: '#d9d6a4', lane: '#dfc59b', ink: '#553c2e', cream: '#f5e5bd', red: '#b85e45', blue: '#639391' };
const STATIONS = { en: ['ORDER', 'KITCHEN', 'PAY', 'MEMBERS', 'STOCK', 'HQ'], id: ['PESANAN', 'DAPUR', 'BAYAR', 'ANGGOTA', 'STOK', 'PUSAT'] };
const X = [-20, -12, -4, 4, 12, 20];

function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }

export async function mountWorld(host) {
  const names = ['rider', 'order', 'kitchen', 'pay', 'members', 'stock', 'hq'];
  const fillers = ['palm', 'banana', 'house', 'lamp', 'plant'];
  const load = (name, prefix) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([name, image]);
    image.onerror = () => reject(new Error(`Could not load ${image.src}`));
    image.src = `assets/paper/${prefix}-${name}.webp`;
  });
  const images = Object.fromEntries(await Promise.all([
    ...names.map(name => load(name, 'prop')),
    ...fillers.map(name => load(name, 'filler'))
  ]));
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.ground);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 150);
  const paper = paperTextures(renderer, { color: '#f8efd9', size: 256, unitsPerTile: 5, fibres: 0.55 });
  const lights = paperLights(scene, { key: '#ffe0af', keyIntensity: 2.3, fillIntensity: 0.8, skyIntensity: 0.7, shadowExtent: 16, mapSize: 1024, distance: 40 });
  const groundMat = paperMaterial({ color: C.ground, map: paper.map });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const page = document.createElement('canvas');
  page.width = 2048; page.height = 768;
  const g = page.getContext('2d');
  g.fillStyle = C.ground; g.fillRect(0, 0, page.width, page.height);
  let seed = 2817;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const fieldColors = ['#c9b95d', '#a9b96e', '#d5c26d', '#8dac83', '#bdad69', '#82a99b', '#d5c989'];
  for (let row = 0; row < 5; row++) {
    let px = -30;
    while (px < page.width) {
      const w = 95 + random() * 100, y = row * 150 - 10;
      rect(g, px, y, w - 7, 139, '#a39864');
      rect(g, px + 4, y + 4, w - 15, 130, fieldColors[Math.floor(random() * fieldColors.length)]);
      g.strokeStyle = 'rgba(240,225,166,.45)'; g.lineWidth = 2;
      for (let k = 10; k < 130; k += 9) {
        g.beginPath(); g.moveTo(px + 9, y + k); g.lineTo(px + w - 17, y + k); g.stroke();
      }
      px += w;
    }
  }
  g.strokeStyle = '#c2a77c'; g.lineWidth = 92; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 416); g.bezierCurveTo(480, 380, 700, 455, 1030, 411); g.bezierCurveTo(1400, 367, 1720, 453, 2048, 400); g.stroke();
  g.strokeStyle = C.lane; g.lineWidth = 76; g.stroke();
  const pageTex = new THREE.CanvasTexture(page); pageTex.colorSpace = THREE.SRGBColorSpace;
  const pageMesh = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), paperMaterial({ map: pageTex }));
  pageMesh.rotation.x = -Math.PI / 2; pageMesh.position.y = 0.015; pageMesh.receiveShadow = true; scene.add(pageMesh);

  // Each image is printed on a slightly larger pale silhouette of cardstock.
  function cutout(image, height) {
    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
    const w = Math.round(image.naturalWidth * scale), h = Math.round(image.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w + 12; canvas.height = h + 12;
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      ctx.drawImage(image, 6 + Math.cos(angle) * 4, 6 + Math.sin(angle) * 4, w, h);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#f5e8c8'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(image, 6, 6, w, h);
    return imageCard(canvas, { height, paper, thickness: .045, backColor: '#f5e8c8', edgeColor: '#e2d0a8', alphaTest: .42, tooth: .2, maxPx: 524 });
  }
  const cards = {};
  for (const name of names) cards[name] = cutout(images[name], name === 'rider' ? 2.5 : 4.4);
  for (const name of fillers) cards[name] = cutout(images[name], name === 'house' ? 2.8 : name === 'plant' ? 1.25 : 3.2);
  function cloneCard(card) {
    const copy = card.clone(true);
    const originals = [], clones = [];
    card.traverse(node => originals.push(node));
    copy.traverse(node => clones.push(node));
    originals.forEach((node, i) => {
      if (node.customDepthMaterial) clones[i].customDepthMaterial = node.customDepthMaterial;
    });
    return copy;
  }

  const allHinges = [];
  const stationHinges = [];
  const vegetationHinges = [];
  const signs = [];
  function popup(node, x, z, open = 1) {
    const h = hinge(node, { at: new THREE.Vector3(x, .06, z), open, size: .35 });
    h.reset(open); scene.add(h.group); allHinges.push(h); return h;
  }
  function place(name, x, z, scale = 1, open = 1) {
    const node = cloneCard(cards[name]);
    node.scale.setScalar(scale);
    return popup(node, x, z, open);
  }
  X.forEach((x, i) => {
    const open = i === 0 ? 1 : 0;
    vegetationHinges.push([
      place(i % 2 ? 'banana' : 'palm', x - 3.2, -4.5, 1.05, open),
      place(i % 2 ? 'palm' : 'banana', x + 3.1, -5.8, 1, open),
      place('plant', x + 2.6, -1.5, .85, open),
      place('lamp', x - 2.8, -1.2, .75, open)
    ]);
    place(i % 2 ? 'banana' : 'palm', x - 3.1, 6.2, .8);
    place(i % 2 ? 'palm' : 'banana', x + 3.3, 7, .85);
    place('house', x - 4, -8, .85);
    place('house', x + 4, -8.5, .7);
    place('plant', x - 1.8, 4.8, .7);
    place('plant', x + 2.7, 4, .8);

    const station = cloneCard(cards[names[i + 1]]);
    const sign = new THREE.Group();
    for (const lang of ['en', 'id']) {
      const canvas = document.createElement('canvas');
      canvas.width = 320; canvas.height = 112;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = i % 2 ? C.blue : C.red; ctx.fillRect(0, 0, 320, 112);
      ctx.fillStyle = C.cream; ctx.fillRect(8, 8, 304, 96);
      ctx.fillStyle = C.ink; ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(STATIONS[lang][i], 160, 56, 280);
      const face = imageCard(canvas, { height: .8, paper, thickness: .04, back: 'mirror', tooth: .15 });
      face.visible = document.documentElement.lang === lang;
      sign.add(face);
    }
    signs.push(sign);
    vegetationHinges[i].push(popup(sign, x - 2.1, -.8, open));
    stationHinges.push(popup(station, x, -2.6, open));
  });

  const rider = cloneCard(cards.rider);
  rider.position.set(X[0], .06, 1.1); scene.add(rider);

  let current = 0, destination = X[0], cameraX = X[0], last = 0, frame = 0, visible = false, disposed = false, rising = true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function resize() {
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false); camera.aspect = width / height;
    camera.fov = camera.aspect < 1 ? 42 : 32;
    camera.updateProjectionMatrix();
  }
  function render(time) {
    frame = 0;
    if (disposed || !visible || document.hidden) { last = 0; return; }
    const dt = reduced.matches ? 0 : last ? Math.min((time-last)/1000,.05) : 0; last = time;
    const delta = destination - rider.position.x;
    rider.position.x += delta * (1 - Math.exp(-2.6 * dt));
    if (Math.abs(delta) > .03) rider.scale.x = delta < 0 ? -1 : 1;
    rider.position.y = .06 + (Math.abs(delta) > .03 ? Math.sin(time * .012) * .035 : 0);
    rider.rotation.z = Math.abs(delta) > .03 ? Math.sin(time * .008) * .025 : 0;
    if (!rising && Math.abs(delta) < 5) {
      rising = true;
      stationHinges[current].set(1, .12);
      vegetationHinges[current].forEach((h, i) => h.set(1, i * .12));
    }
    cameraX += (rider.position.x - cameraX) * (1 - Math.exp(-2.1 * dt));
    const mobile = camera.aspect < 1;
    camera.position.set(cameraX + .7, mobile ? 11 : 8.8, mobile ? 16 : 13.5);
    camera.lookAt(cameraX, .4, -1);
    lights.key.position.set(cameraX - 15, 24, 15); lights.key.target.position.set(cameraX, 0, 0); lights.key.target.updateMatrixWorld();
    for (const h of allHinges) h.update(dt);
    renderer.render(scene, camera);
    if (!renderer.domElement.isConnected) host.appendChild(renderer.domElement);
    if (!reduced.matches) frame = requestAnimationFrame(render);
  }
  function wake() { if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(render); }
  const intersection = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; } else wake(); });
  intersection.observe(host);
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);
  const onVisibility = () => { if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; } else wake(); };
  const languageObserver = new MutationObserver(() => {
    const id = document.documentElement.lang === 'id';
    signs.forEach(sign => { sign.children[0].visible = !id; sign.children[1].visible = id; });
    wake();
  });
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('visibilitychange', onVisibility);
  reduced.addEventListener('change', onVisibility);
  resize(); wake();
  return {
    setStation(index) {
      const next = Math.max(0, Math.min(5, Math.round(Number(index) || 0)));
      if (next !== current) {
        stationHinges[current].set(0);
        vegetationHinges[current].forEach((h, i) => h.set(0, i * .06));
        current = next; destination = X[current]; rising = false;
        if (reduced.matches) {
          stationHinges.forEach((h, i) => h.reset(i === current ? 1 : 0));
          vegetationHinges.forEach((group, i) => group.forEach(h => h.reset(i === current ? 1 : 0)));
          rider.position.x = cameraX = destination;
          rising = true;
        }
      }
      wake();
    },
    dispose() {
      if (disposed) return;
      disposed = true; if (frame) cancelAnimationFrame(frame);
      intersection.disconnect(); resizeObserver.disconnect(); languageObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility); reduced.removeEventListener('change', onVisibility);
      const geometries = new Set(), materials = new Set(), textures = new Set([pageTex, paper.map, paper.normalMap]);
      scene.traverse((o) => { if (o.geometry) geometries.add(o.geometry); if (o.customDepthMaterial) materials.add(o.customDepthMaterial); for (const m of (Array.isArray(o.material) ? o.material : o.material ? [o.material] : [])) { materials.add(m); if (m.map) textures.add(m.map); if (m.normalMap) textures.add(m.normalMap); if (m.emissiveMap) textures.add(m.emissiveMap); } });
      geometries.forEach((o) => o.dispose()); materials.forEach((o) => o.dispose()); textures.forEach((o) => o?.dispose());
      renderer.dispose(); renderer.domElement.remove();
    }
  };
}
