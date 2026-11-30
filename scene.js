const sceneHost = document.querySelector('#scene');
const openButton = document.querySelector('#open-stall');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (sceneHost && openButton) {
  let openScene = () => {
    sceneHost.classList.add('opened');
    document.documentElement.classList.add('opened');
  };
  openButton.addEventListener('click', () => { if (!sceneHost.classList.contains('opened')) openScene(); });

  if (!reducedMotion.matches) {
    import('./three.module.js').then((THREE) => {
      if (reducedMotion.matches || sceneHost.classList.contains('opened')) return;

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      const fallback = sceneHost.querySelector('img');
      Object.assign(renderer.domElement.style, { position: 'absolute', top: '0', left: '0', width: '100%', height: 'calc(100% - 76px)', pointerEvents: 'none' });
      sceneHost.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 100);
      camera.position.set(7, 6, 9);
      camera.lookAt(0, 1.7, 0);
      scene.add(new THREE.HemisphereLight(0xfff5dd, 0xa8a18a, 2));
      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(-3, 8, 6);
      scene.add(sun);

      const paper = document.createElement('canvas');
      paper.width = paper.height = 256;
      const ctx = paper.getContext('2d');
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 3500; i++) {
        const x = (i * 73 + Math.floor(i / 23) * 17) % 256;
        const y = (i * 47 + Math.floor(i / 29) * 31) % 256;
        ctx.fillStyle = i % 3 ? 'rgba(111,82,45,.08)' : 'rgba(255,255,255,.28)';
        ctx.fillRect(x, y, 1 + i % 3, 1);
      }
      const texture = new THREE.CanvasTexture(paper);
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = (color) => new THREE.MeshStandardMaterial({ color, map: texture, roughness: 1 });
      const teal = material(0x1f4d4a), cream = material(0xfbf6ea), yellow = material(0xffd36b);
      const rust = material(0xc96e4d), wood = material(0xcda97c), dark = material(0x183d3a);
      const cube = new THREE.BoxGeometry(1, 1, 1);
      function box(parent, mat, x, y, z, w, h, d) {
        const mesh = new THREE.Mesh(cube, mat);
        mesh.position.set(x, y, z);
        mesh.scale.set(w, h, d);
        parent.add(mesh);
        return mesh;
      }
      const model = new THREE.Group();
      scene.add(model);
      box(model, cream, 0, 0, 0, 6.8, 0.16, 4.9);
      box(model, wood, 0, 0.17, 0, 6.55, 0.18, 4.65);
      box(model, cream, 0, 1.85, -1.25, 4.25, 3.35, 0.13);
      box(model, cream, -2.07, 1.85, 0, 0.13, 3.35, 2.5);
      box(model, cream, 2.07, 1.85, 0, 0.13, 3.35, 2.5);
      box(model, teal, 0, 3.65, 0, 4.65, 0.18, 2.95);
      box(model, rust, 0, 3.77, 0, 4.85, 0.12, 3.15);
      box(model, teal, 0, 3.23, 1.22, 4.18, 0.42, 0.13);
      box(model, dark, 0, 1.9, -1.15, 3.65, 2.55, 0.08);
      box(model, wood, 0, 1.18, 0.75, 4.28, 0.18, 0.75);
      box(model, rust, 0, 0.65, 0.94, 4.2, 1.0, 0.13);
      for (let x = -1.8; x <= 1.8; x += 0.6) box(model, cream, x, 0.64, 1.015, 0.035, 0.9, 0.02);

      // The shutter retracts upward into the header instead of disappearing.
      const shutter = new THREE.Group();
      shutter.position.set(0, 3.03, 1.16);
      model.add(shutter);
      box(shutter, yellow, 0, -1.03, 0, 3.9, 2.06, 0.07);
      for (let y = -1.95; y < 0; y += 0.16) box(shutter, wood, 0, y, 0.045, 3.88, 0.025, 0.025);

      const props = new THREE.Group();
      model.add(props);
      const lamp = new THREE.Group();
      lamp.position.set(0, 3.1, -0.45);
      props.add(lamp);
      box(lamp, dark, 0, -0.22, 0, 0.035, 0.45, 0.035);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 12, 1, true), rust);
      shade.position.y = -0.5;
      lamp.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), yellow);
      bulb.position.y = -0.57;
      lamp.add(bulb);
      const tablet = new THREE.Group();
      tablet.position.set(0.75, 1.28, 0.64);
      props.add(tablet);
      box(tablet, dark, 0, 0.13, 0, 0.6, 0.4, 0.07).rotation.x = -0.24;
      box(tablet, yellow, 0, 0.14, 0.045, 0.49, 0.29, 0.015).rotation.x = -0.24;
      box(tablet, dark, 0, 0.01, -0.1, 0.3, 0.05, 0.27);
      function table(x, z) {
        const table = new THREE.Group();
        table.position.set(x, 0.27, z);
        props.add(table);
        box(table, rust, 0, 0.55, 0, 1.15, 0.11, 0.72);
        for (const dx of [-0.43, 0.43]) for (const dz of [-0.23, 0.23]) box(table, teal, dx, 0.25, dz, 0.07, 0.5, 0.07);
        return table;
      }
      const leftTable = table(-2.65, 1.55);
      const rightTable = table(2.65, 1.5);
      const popups = [lamp, tablet, leftTable, rightTable];
      popups.forEach((part) => { part.scale.y = 0.001; });

      let visible = true;
      let animating = false;
      let start = 0;
      let frame = 0;
      function render() { if (visible && !document.hidden) renderer.render(scene, camera); }
      function resize() {
        const width = sceneHost.clientWidth, height = sceneHost.clientHeight - 76;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        const aspect = width / height;
        const halfHeight = Math.max(3.2, 4.3 / aspect);
        camera.left = -halfHeight * aspect;
        camera.right = halfHeight * aspect;
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.updateProjectionMatrix();
        render();
      }
      function finish() {
        animating = false;
        shutter.scale.y = 0.025;
        popups.forEach((part) => { part.scale.y = 1; });
        render();
        sceneHost.classList.add('opened');
        document.documentElement.classList.add('opened');
      }
      function tick(time) {
        if (!animating || !visible || document.hidden) { start = 0; return; }
        if (!start) start = time;
        const t = Math.min((time - start) / 1500, 1);
        const ease = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3;
        shutter.scale.y = 1 - 0.975 * ease(t / 0.7);
        popups.forEach((part, index) => { part.scale.y = Math.max(0.001, ease((t - 0.38 - index * 0.06) / 0.42)); });
        render();
        if (t < 1) frame = requestAnimationFrame(tick); else finish();
      }
      openScene = () => {
        if (reducedMotion.matches) { finish(); return; }
        animating = true;
        if (visible && !document.hidden) frame = requestAnimationFrame(tick);
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) { cancelAnimationFrame(frame); start = 0; }
        else if (animating && !document.hidden) frame = requestAnimationFrame(tick);
        else render();
      });
      observer.observe(sceneHost);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { cancelAnimationFrame(frame); start = 0; }
        else if (visible && animating) frame = requestAnimationFrame(tick);
        else render();
      });
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(sceneHost);
      resize();
      if (fallback) fallback.hidden = true;
      reducedMotion.addEventListener('change', (event) => {
        if (event.matches) {
          cancelAnimationFrame(frame);
          if (animating) finish();
          renderer.domElement.remove();
          renderer.dispose();
          observer.disconnect();
          resizeObserver.disconnect();
          if (fallback) fallback.hidden = false;
          openScene = () => { sceneHost.classList.add('opened'); document.documentElement.classList.add('opened'); };
        }
      });
    }).catch(() => {
      // The HTML image remains visible if the CDN or WebGL is unavailable.
    });
  }
}
