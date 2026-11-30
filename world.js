import * as THREE from './vendor/three.module.js';
import { paperTextures, paperMaterial, paperLights, makeCard, crossCard, boxFold, hinge } from './vendor/papercraft/lib/paperkit-3d.js';

// A warm, miniature Indonesian kampung: cream cardstock, terracotta roofs, banana-green
// foliage and a winding ochre lane. Folded buildings and crossed trees sit on one page.
const C = { ground: '#d9d6a4', field: '#a8b47b', lane: '#dfc59b', ink: '#553c2e', cream: '#f5e5bd', red: '#b85e45', green: '#627b49', dark: '#394f37', blue: '#639391', gold: '#d9ae56' };
const STATIONS = ['ORDER', 'KITCHEN', 'PAY', 'MEMBERS', 'STOCK', 'HQ'];
const X = [-20, -12, -4, 4, 12, 20];

function print(base, draw) {
  return (p) => { p.fill(base); if (draw) p.draw(draw); };
}
function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }

export function mountWorld(host) {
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

  // Fields and the road are printed onto the page, not raised blocks.
  const page = document.createElement('canvas');
  page.width = 2048; page.height = 768;
  const g = page.getContext('2d');
  g.fillStyle = C.ground; g.fillRect(0, 0, page.width, page.height);
  for (let i = 0; i < 18; i++) {
    const px = i * 126 - 20;
    rect(g, px, i % 2 ? 40 : 520, 108, 190, i % 3 === 0 ? '#c0c98d' : '#aebc82');
    g.strokeStyle = '#d5d8a4'; g.lineWidth = 3;
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(px + 8, (i % 2 ? 55 : 535) + k * 27); g.lineTo(px + 100, (i % 2 ? 55 : 535) + k * 27); g.stroke(); }
  }
  g.strokeStyle = '#c2a77c'; g.lineWidth = 92; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 416); g.bezierCurveTo(480, 380, 700, 455, 1030, 411); g.bezierCurveTo(1400, 367, 1720, 453, 2048, 400); g.stroke();
  g.strokeStyle = C.lane; g.lineWidth = 76; g.stroke();
  const pageTex = new THREE.CanvasTexture(page); pageTex.colorSpace = THREE.SRGBColorSpace;
  const pageMesh = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), paperMaterial({ map: pageTex }));
  pageMesh.rotation.x = -Math.PI / 2; pageMesh.position.y = 0.015; pageMesh.receiveShadow = true; scene.add(pageMesh);

  const roof = print(C.red, (p) => {
    p.strokeStyle = '#e5a17a'; p.lineWidth = 0.055;
    for (let y = 0.18; y < 3; y += 0.28) { p.beginPath(); p.moveTo(-3, y); p.lineTo(3, y); p.stroke(); }
    p.strokeStyle = '#814837'; p.lineWidth = 0.035;
    for (let x = -3; x < 3; x += 0.38) { p.beginPath(); p.moveTo(x, 0); p.lineTo(x, 3); p.stroke(); }
  });
  const walls = print('#efd5a4', (p) => {
    rect(p, -1.9, 0.12, 3.8, 0.25, '#b58059');
    rect(p, -0.45, 0.1, 0.9, 1.42, '#795443');
    for (const x of [-1.35, 0.77]) { rect(p, x, 0.68, 0.65, 0.65, '#865a48'); rect(p, x + 0.09, 0.77, 0.47, 0.46, '#8fb5a5'); }
    rect(p, -1.75, 1.65, 3.5, 0.12, '#b17d5c');
  });
  const treeOutline = [[-0.18,0],[0.18,0],[0.2,1.05],[0.9,1.15],[1.1,1.7],[0.84,2.16],[0.47,2.3],[0.16,2.68],[-0.25,2.55],[-0.62,2.3],[-1,2.05],[-1.08,1.62],[-0.75,1.15],[-0.2,1.02]];
  const treePaint = print(C.green, (p) => {
    rect(p, -0.16, 0, 0.32, 1.5, '#825c42');
    for (const [x,y] of [[-.7,1.5],[-.5,2],[-.1,1.7],[.25,2.15],[.55,1.55],[.12,2.45]]) {
      p.fillStyle = '#9cae65'; p.beginPath(); p.ellipse(x,y,.27,.16,-.5,0,Math.PI*2); p.fill();
    }
  });
  const palmOutline = [[-.15,0],[.15,0],[.18,2.2],[.75,2.15],[1.18,1.85],[.95,2.42],[.35,2.65],[.72,2.95],[.16,2.8],[0,3.25],[-.17,2.8],[-.77,3],[-.38,2.63],[-1,2.4],[-1.18,1.9],[-.65,2.18],[-.18,2.22]];
  const palmPaint = print('#6d8b51', (p) => { rect(p,-.12,0,.24,2.3,'#a6754c'); for(let y=.3;y<2.1;y+=.34) rect(p,-.13,y,.26,.045,'#d2a873'); });
  const tree = crossCard(treeOutline, { paper, paint: treePaint, pxPerUnit: 32, thickness: .045, edgeWidth: .035, seed: 5 });
  const palm = crossCard(palmOutline, { paper, paint: palmPaint, pxPerUnit: 32, thickness: .045, edgeWidth: .035, seed: 9 });
  const allHinges = [];
  const stationHinges = [];
  function popup(node, x, z, open = 1, yaw = 0) {
    const h = hinge(node, { at: new THREE.Vector3(x, .06, z), yaw, open, size: .35 });
    h.reset(open); scene.add(h.group); allHinges.push(h); return h;
  }
  function treeAt(x,z,isPalm,scale,yaw) {
    const node = (isPalm ? palm : tree).clone(true); node.scale.setScalar(scale); popup(node,x,z,1,yaw);
  }
  const detail = (outline, paint, seed) => makeCard(outline, { paper, paint, seed, pxPerUnit: 35, thickness: .04, edgeWidth: .035, back: 'mirror' });
  const shrub = detail([[-.85,0],[.85,0],[.8,.32],[.55,.45],[.4,.68],[.12,.57],[-.14,.72],[-.4,.56],[-.7,.48]], print('#638653', p => {
    for (const [x,y] of [[-.56,.27],[-.2,.46],[.18,.32],[.48,.38]]) { p.fillStyle='#b4bd75'; p.beginPath(); p.ellipse(x,y,.16,.09,-.3,0,Math.PI*2); p.fill(); }
  }), 210);
  const fence = detail([[-1.1,0],[1.1,0],[1.1,.58],[-1.1,.58]], print('#d2b182', p => {
    rect(p,-1.1,.12,2.2,.08,'#8b684c'); rect(p,-1.1,.42,2.2,.08,'#8b684c');
    for(let x=-1;x<1.1;x+=.4) rect(p,x,0,.1,.58,'#f1dcad');
  }), 211);
  const crate = detail([[-.55,0],[.55,0],[.55,.62],[-.55,.62]], print('#bd8e5f', p => {
    rect(p,-.5,.1,1,.08,'#805c40'); rect(p,-.5,.43,1,.08,'#805c40'); rect(p,-.08,.08,.16,.48,'#e2c394');
  }), 212);
  function placeCopy(node, x, z, scale = 1, yaw = 0) {
    const copy = node.clone(); copy.scale.setScalar(scale); popup(copy, x, z, 1, yaw);
  }
  // Each stop has a different die-cut landmark in front of its folded shop.
  const landmarks = [
    { shape: [[-1,0],[1,0],[1,1.1],[.75,1.1],[.75,1.65],[-.75,1.65],[-.75,1.1],[-1,1.1]], base: '#cc7855', draw: p => { rect(p,-.9,.2,1.8,.55,'#ead7a7'); for(let x=-.8;x<.8;x+=.36) rect(p,x,.29,.22,.26,'#a9bb7c'); rect(p,-.68,1.22,1.36,.25,C.cream); } },
    { shape: [[-1,0],[1,0],[1,.65],[.7,.65],[.7,1.2],[.3,1.2],[.3,1.75],[-.3,1.75],[-.3,1.2],[-.7,1.2],[-.7,.65],[-1,.65]], base: '#8d5d46', draw: p => { rect(p,-.75,.12,1.5,.38,'#ddb77d'); rect(p,-.54,.67,1.08,.38,'#e3c59c'); rect(p,-.23,1.25,.46,.36,'#d9b68b'); } },
    { shape: [[-.8,0],[.8,0],[.8,1.35],[.5,1.35],[.5,1.7],[-.5,1.7],[-.5,1.35],[-.8,1.35]], base: '#77a39a', draw: p => { rect(p,-.62,.25,1.24,.85,C.cream); rect(p,-.42,.5,.84,.4,'#668e83'); rect(p,-.3,1.23,.6,.18,'#d0b072'); } },
    { shape: [[-1,0],[1,0],[1,1.05],[.65,1.05],[.65,1.55],[-.65,1.55],[-.65,1.05],[-1,1.05]], base: '#c9846c', draw: p => { rect(p,-.78,.2,1.56,.75,C.cream); p.fillStyle='#b65b50'; p.font='bold .65px sans-serif'; p.textAlign='center'; p.fillText('♥',0,.39); } },
    { shape: [[-1,0],[1,0],[1,1.45],[-1,1.45]], base: '#9cae72', draw: p => { for(let y=.2;y<1.2;y+=.5) for(let x=-.8;x<.8;x+=.53) { rect(p,x,y,.42,.36,'#e0c397'); rect(p,x+.05,y+.14,.32,.05,'#aa7951'); } } },
    { shape: [[-.85,0],[.85,0],[.85,1.8],[.5,1.8],[.5,2.15],[-.5,2.15],[-.5,1.8],[-.85,1.8]], base: '#789597', draw: p => { rect(p,-.65,.2,1.3,1.35,C.cream); for(let x=-.48;x<.5;x+=.35) rect(p,x,.3,.22,.65+(x+.5)*.4,'#729e8d'); rect(p,-.35,1.7,.7,.2,'#d3ad6b'); } }
  ];
  // A deep strip of gardens, palms and market details frames every stop.
  X.forEach((x, i) => {
    treeAt(x - 3.2, -4.5, i % 2 === 0, .8 + (i % 3) * .12, .4);
    treeAt(x + 3.1, -5.8, i % 2 !== 0, .85, -.35);
    treeAt(x - 3.1, 5.8, i % 2 !== 0, .7, .45);
    treeAt(x + 3.3, 6.6, i % 2 === 0, .7, -.4);
    treeAt(x - 1.8, -7.4, i % 3 === 0, .6, -.2);
    treeAt(x + 1.8, 7.5, i % 3 === 1, .55, .3);
    placeCopy(shrub, x - 2.4, -.8, .85, -.12);
    placeCopy(shrub, x + 2.7, 3.2, .72, .15);
    placeCopy(shrub, x - .8, 4.8, .6, -.2);
    placeCopy(fence, x - 2.1, 4.3, .8, -.12);
    placeCopy(crate, x + 2.45, -.4, .8, .15);
    placeCopy(crate, x + 3.05, -.55, .62, -.18);
    const house = boxFold({ w: 3.5, d: 2.5, wallH: 1.9, roofH: .9, paper, seed: 31 + i * 11, thickness: .045, edgeWidth: .035, paints: { front: walls, gable: walls, roof }, print: { pxPerUnit: 32 } });
    house.scale.set(i === 5 ? 1.12 : i === 1 ? .9 : 1, i === 5 ? 1.18 : i === 3 ? .9 : 1, 1);
    const landmark = landmarks[i];
    const feature = detail(landmark.shape, print(landmark.base, landmark.draw), 230 + i);
    feature.position.set(-2.4, .05, .35);
    house.add(feature);
    const h = popup(house, x, -2.6, i === 0 ? 1 : 0, 0);
    stationHinges.push(h);
    const signPaint = print(i % 2 ? C.blue : C.red, (p) => {
      rect(p,-1.05,.12,2.1,.55,C.cream); p.fillStyle = C.ink; p.font = 'bold 0.25px sans-serif'; p.textAlign = 'center'; p.fillText(STATIONS[i],0,.31);
    });
    const sign = makeCard([[-1.15,0],[1.15,0],[1.15,.8],[-1.15,.8]], { paper, paint: signPaint, pxPerUnit: 64, thickness: .04, edgeWidth: .025, seed: 100+i });
    sign.position.set(0,2.02,.08); house.add(sign);
    // Feature-specific layered emblems in front of the shop.
    const icons = [
      ['#dba75c', '≡'], ['#c3714e', '♨'], ['#6c9990', 'Rp'],
      ['#c48270', '♥'], ['#9caa6e', '▦'], ['#779394', '▥']
    ];
    const icon = makeCard([[-.62,0],[.62,0],[.62,1.12],[-.62,1.12]], { paper, pxPerUnit: 52, thickness: .045, seed: 150+i,
      paint: print(icons[i][0], (p) => { rect(p,-.49,.12,.98,.88,C.cream); p.fillStyle=C.ink; p.textAlign='center'; p.font='bold .55px sans-serif'; p.fillText(icons[i][1],0,.36); }) });
    const ih = popup(icon, x + 2.25, -1.1, i === 0 ? 1 : 0, -.12);
    stationHinges.push(ih);
  });

  // Rider and scooter are layered cut cards, moving along the lane with the camera.
  const rider = new THREE.Group();
  const scooter = makeCard([[-.85,.2],[-.7,.6],[-.05,.65],[.28,.42],[.68,.42],[.78,.19],[.48,.13],[-.5,.13]], {
    paper, pxPerUnit: 64, thickness: .04, seed: 222, paint: print('#739b8a', (p) => { rect(p,-.66,.29,.9,.18,'#b9d0b3'); rect(p,.12,.38,.35,.08,C.cream); }) });
  const person = makeCard([[-.32,.52],[-.27,1.14],[-.16,1.45],[.14,1.45],[.25,1.12],[.4,.75],[.12,.62]], {
    paper, pxPerUnit: 64, thickness: .04, seed: 223, paint: print('#cf7955', (p) => { rect(p,-.14,1.13,.28,.25,'#ddaa7e'); rect(p,-.2,1.35,.4,.16,C.dark); rect(p,-.3,.65,.18,.4,C.cream); }) });
  person.position.z = .06; rider.add(scooter, person);
  const wheelGeo = new THREE.CircleGeometry(.17, 16);
  const wheelMat = paperMaterial({ color: C.ink });
  for (const x of [-.53,.52]) { const wheel = new THREE.Mesh(wheelGeo,wheelMat); wheel.position.set(x,.17,.08); rider.add(wheel); }
  rider.position.set(X[0],.06,1.1); scene.add(rider);

  let current = 0, destination = X[0], cameraX = X[0], last = 0, frame = 0, visible = false, disposed = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function resize() {
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
  }
  function render(time) {
    frame = 0;
    if (disposed || !visible || document.hidden || reduced.matches) { last = 0; return; }
    const dt = last ? Math.min((time-last)/1000,.05) : 0; last = time;
    const delta = destination - rider.position.x;
    rider.position.x += delta * (1 - Math.exp(-2.6 * dt));
    if (Math.abs(delta) > .03) rider.scale.x = delta < 0 ? -1 : 1;
    cameraX += (rider.position.x - cameraX) * (1 - Math.exp(-2.1 * dt));
    camera.position.set(cameraX + 1, 12, 19);
    camera.lookAt(cameraX, .6, -.7);
    lights.key.position.set(cameraX - 15, 24, 15); lights.key.target.position.set(cameraX, 0, 0); lights.key.target.updateMatrixWorld();
    for (const h of allHinges) h.update(dt);
    renderer.render(scene, camera);
    if (!renderer.domElement.isConnected) host.appendChild(renderer.domElement);
    frame = requestAnimationFrame(render);
  }
  function wake() { if (!frame && !disposed && visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(render); }
  const intersection = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; } else wake(); });
  intersection.observe(host);
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);
  const onVisibility = () => { if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; } else wake(); };
  document.addEventListener('visibilitychange', onVisibility);
  reduced.addEventListener('change', onVisibility);
  resize(); wake();
  return {
    setStation(index) {
      const next = Math.max(0, Math.min(5, Math.round(Number(index) || 0)));
      if (next !== current) {
        stationHinges[current * 2].set(0); stationHinges[current * 2 + 1].set(0, .08);
        current = next; destination = X[current];
        stationHinges[current * 2].set(1, .25); stationHinges[current * 2 + 1].set(1, .42);
      }
      wake();
    },
    dispose() {
      if (disposed) return;
      disposed = true; if (frame) cancelAnimationFrame(frame);
      intersection.disconnect(); resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility); reduced.removeEventListener('change', onVisibility);
      const geometries = new Set(), materials = new Set(), textures = new Set([pageTex, paper.map, paper.normalMap]);
      scene.traverse((o) => { if (o.geometry) geometries.add(o.geometry); for (const m of (Array.isArray(o.material) ? o.material : o.material ? [o.material] : [])) { materials.add(m); if (m.map) textures.add(m.map); if (m.normalMap) textures.add(m.normalMap); if (m.emissiveMap) textures.add(m.emissiveMap); } });
      geometries.forEach((o) => o.dispose()); materials.forEach((o) => o.dispose()); textures.forEach((o) => o?.dispose());
      renderer.dispose(); renderer.domElement.remove();
    }
  };
}
