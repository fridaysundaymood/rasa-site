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
  function treeAt(x,z,isPalm,scale,yaw,open = 1) {
    const node = (isPalm ? palm : tree).clone(true); node.scale.setScalar(scale); return popup(node,x,z,open,yaw);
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
  function placeCopy(node, x, z, scale = 1, yaw = 0, open = 1) {
    const copy = node.clone(); copy.scale.setScalar(scale); return popup(copy, x, z, open, yaw);
  }
  const personDetail = detail([[-.22,0],[.22,0],[.2,.65],[.13,.92],[-.13,.92],[-.2,.65]], print('#ba7055', p => {
    rect(p,-.13,.67,.26,.22,'#e2ad7d'); rect(p,-.2,.82,.4,.11,C.dark);
  }), 213);
  const umbrella = detail([[-.04,0],[.04,0],[.04,1],[1,1],[.8,1.32],[.4,1.5],[0,1.57],[-.4,1.5],[-.8,1.32],[-1,1],[-.04,1]], print('#d17b58', p => {
    rect(p,-.04,0,.08,1.12,'#76563e'); rect(p,-.32,1,.3,.46,'#f1dbab'); rect(p,.32,1,.3,.4,'#f1dbab');
  }), 214);
  const cart = detail([[-.9,0],[.9,0],[.9,1.1],[.7,1.1],[.7,1.55],[-.7,1.55],[-.7,1.1],[-.9,1.1]], print('#a8754f', p => {
    rect(p,-.77,.35,1.54,.65,'#edc78f'); rect(p,-.6,.54,1.2,.32,'#88b0a0'); rect(p,-.8,1.08,1.6,.18,'#c75e43');
    for (const x of [-.57,.57]) { p.fillStyle=C.ink; p.beginPath(); p.arc(x,.16,.16,0,Math.PI*2); p.fill(); }
  }), 215);
  const parkedBike = detail([[-.9,0],[.9,0],[.75,.42],[.35,.42],[.15,.75],[-.15,.75],[-.3,.4],[-.75,.4]], print('#78958a', p => {
    rect(p,-.38,.34,.55,.12,'#e5cf9d');
    for (const x of [-.55,.55]) { p.fillStyle=C.ink; p.beginPath(); p.arc(x,.17,.17,0,Math.PI*2); p.fill(); }
  }), 216);
  const mosque = detail([[-1.4,0],[1.4,0],[1.4,1.55],[1,1.55],[.85,1.88],[.6,2.12],[.3,2.28],[0,2.35],[-.3,2.28],[-.6,2.12],[-.85,1.88],[-1,1.55],[-1.4,1.55]], print('#f0d9a6', p => {
    rect(p,-1.3,.15,2.6,.18,'#ba8c61'); rect(p,-.25,.16,.5,.93,'#8e674e');
    for (const x of [-.95,.55]) rect(p,x,.55,.4,.65,'#80a99a');
    rect(p,-1,1.45,2,.13,'#c28f5f');
  }), 217);
  const minaret = detail([[-.32,0],[.32,0],[.32,2.3],[.45,2.3],[.3,2.6],[.15,2.75],[0,3],[-.15,2.75],[-.3,2.6],[-.45,2.3],[-.32,2.3]], print('#e9d3a0', p => {
    for(let y=.4;y<2.2;y+=.55) rect(p,-.12,y,.24,.3,'#82a499');
  }), 218);
  const banana = detail([[-.12,0],[.12,0],[.14,1.1],[.9,1.6],[1.2,2.12],[.5,1.9],[.13,1.55],[.15,2.4],[-.1,2.65],[-.2,1.55],[-.7,2.1],[-1.15,2.2],[-.9,1.7],[-.15,1.1]], print('#759850', p => {
    rect(p,-.09,0,.18,1.3,'#a98958');
  }), 219);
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
  const vegetationHinges = [];
  X.forEach((x, i) => {
    const open = i === 0 ? 1 : 0;
    vegetationHinges.push([
      treeAt(x - 3.2, -4.5, i % 2 === 0, 1 + (i % 3) * .12, .4, open),
      treeAt(x + 3.1, -5.8, i % 2 !== 0, 1.05, -.35, open),
      placeCopy(banana, x + 2.7, -3.8, .9, .2, open)
    ]);
    treeAt(x - 3.1, 5.8, i % 2 !== 0, .8, .45);
    treeAt(x + 3.3, 6.6, i % 2 === 0, .85, -.4);
    treeAt(x - 1.8, -7.4, i % 3 === 0, .75, -.2);
    treeAt(x + 1.8, 7.5, i % 3 === 1, .7, .3);
    treeAt(x - 4, -8.5, i % 2 === 0, .9, .2);
    treeAt(x + 4, -8.8, i % 2 !== 0, .8, -.3);
    placeCopy(banana, x + 3.7, -4.4, .75, -.2);
    placeCopy(banana, x + 4.3, -4.8, .62, .3);
    placeCopy(shrub, x - 2.4, -.8, .85, -.12);
    placeCopy(shrub, x + 2.7, 3.2, .72, .15);
    placeCopy(shrub, x - .8, 4.8, .6, -.2);
    placeCopy(fence, x - 2.1, 4.3, .8, -.12);
    placeCopy(crate, x + 2.45, -.4, .8, .15);
    placeCopy(crate, x + 3.05, -.55, .62, -.18);
    placeCopy(cart, x - 3.1, 1.1, .8, -.1);
    placeCopy(umbrella, x - 3.1, 1.1, .9, -.1);
    placeCopy(personDetail, x - 2.3, 1.45, .85, .12);
    placeCopy(parkedBike, x + 2.8, 1.8, .8, -.12);
    if (i === 3) { placeCopy(mosque, x + 3.1, -7.8, 1.05); placeCopy(minaret, x + 4.5, -7.9, 1.05); }
    const cottage = boxFold({ w: 2.3, d: 1.8, wallH: 1.25, roofH: .7, paper, seed: 310 + i, thickness: .04, edgeWidth: .03, paints: { front: walls, gable: walls, roof }, print: { pxPerUnit: 24 } });
    popup(cottage, x - 4, -7, 1, .15);
    const house = boxFold({ w: 3.5, d: 2.5, wallH: 1.9, roofH: .9, paper, seed: 31 + i * 11, thickness: .045, edgeWidth: .035, paints: { front: walls, gable: walls, roof }, print: { pxPerUnit: 32 } });
    house.scale.set(i === 5 ? 1.12 : i === 1 ? .9 : 1, i === 5 ? 1.18 : i === 3 ? .9 : 1, 1);
    const landmark = landmarks[i];
    const feature = detail(landmark.shape, print(landmark.base, landmark.draw), 230 + i);
    feature.scale.setScalar(1.3);
    feature.position.set(-2.5, .05, .35);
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
  const scooter = makeCard([[-1.1,.18],[-.94,.55],[-.45,.66],[.15,.64],[.35,.37],[.8,.4],[1,.21],[.74,.12],[-.76,.12]], {
    paper, pxPerUnit: 64, thickness: .04, seed: 222, paint: print('#739b8a', (p) => { rect(p,-.8,.3,.95,.2,'#b9d0b3'); rect(p,.28,.42,.3,.08,C.cream); rect(p,.62,.4,.08,.37,C.ink); rect(p,.55,.73,.25,.06,C.ink); }) });
  const person = makeCard([[-.32,.52],[-.27,1.14],[-.16,1.45],[.14,1.45],[.25,1.12],[.48,.83],[.35,.72],[.12,.9],[.12,.62]], {
    paper, pxPerUnit: 64, thickness: .04, seed: 223, paint: print('#cf7955', (p) => { rect(p,-.14,1.13,.28,.25,'#ddaa7e'); rect(p,-.2,1.35,.4,.16,C.dark); rect(p,-.3,.65,.18,.4,C.cream); }) });
  const deliveryBox = makeCard([[-1.05,.48],[-.42,.48],[-.42,1.28],[-1.05,1.28]], {
    paper, pxPerUnit: 64, thickness: .05, seed: 224, paint: print('#d5aa57', p => { rect(p,-1,.56,.53,.56,'#f1dfb7'); rect(p,-1.05,1.13,.63,.1,'#805e40'); }) });
  deliveryBox.position.z = .04; person.position.z = .06; rider.add(scooter, deliveryBox, person);
  const wheelGeo = new THREE.CircleGeometry(.22, 16);
  const wheelMat = paperMaterial({ color: C.ink });
  for (const x of [-.67,.69]) { const wheel = new THREE.Mesh(wheelGeo,wheelMat); wheel.position.set(x,.22,.08); rider.add(wheel); }
  rider.position.set(X[0],.06,1.1); scene.add(rider);

  let current = 0, destination = X[0], cameraX = X[0], last = 0, frame = 0, visible = false, disposed = false;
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
  document.addEventListener('visibilitychange', onVisibility);
  reduced.addEventListener('change', onVisibility);
  resize(); wake();
  return {
    setStation(index) {
      const next = Math.max(0, Math.min(5, Math.round(Number(index) || 0)));
      if (next !== current) {
        stationHinges[current * 2].set(0); stationHinges[current * 2 + 1].set(0, .08);
        vegetationHinges[current].forEach((h, i) => h.set(0, i * .06));
        current = next; destination = X[current];
        stationHinges[current * 2].set(1, .25); stationHinges[current * 2 + 1].set(1, .42);
        vegetationHinges[current].forEach((h, i) => h.set(1, .18 + i * .13));
        if (reduced.matches) {
          stationHinges.forEach((h, i) => h.reset(Math.floor(i / 2) === current ? 1 : 0));
          vegetationHinges.forEach((group, i) => group.forEach(h => h.reset(i === current ? 1 : 0)));
          rider.position.x = cameraX = destination;
        }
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
