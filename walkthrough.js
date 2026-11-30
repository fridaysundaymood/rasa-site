const root = document.documentElement;
const section = document.querySelector('#walkthrough');
const heading = document.querySelector('#walk-heading');
const openButton = document.querySelector('#open-stall');
const nextButton = document.querySelector('#walk-next');
const prevButton = document.querySelector('#walk-prev');
const closeButton = document.querySelector('#walk-close');
const progress = document.querySelector('#walk-progress');
const host = document.querySelector('#walk-world');
const landscape = document.querySelector('.walk-landscape');
const stations = section ? [...section.querySelectorAll('[data-station]')] : [];
const labels = section ? [...section.querySelectorAll('[data-walk-label]')] : [];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (section && heading && openButton && nextButton && prevButton && closeButton && progress && host && landscape && stations.length) {
  let current = 0;
  let waiting = false;
  let world;
  let generation = 0;
  let lastWheel = 0;
  const observer = new MutationObserver(() => {
    if (waiting && root.classList.contains('opened')) start();
  });

  function selectStation(index) {
    const next = Math.max(0, Math.min(index, stations.length - 1));
    if (next !== current) {
      stations[current].removeAttribute('data-current');
      current = next;
      stations[current].setAttribute('data-current', '');
    }
    labels.forEach((label, i) => label.toggleAttribute('data-current', i === current));
    progress.textContent = `${current + 1} / ${stations.length}`;
    prevButton.disabled = current === 0;
    nextButton.disabled = current === stations.length - 1;
    world?.setStation(current);
  }

  async function start() {
    waiting = false;
    world?.dispose();
    world = undefined;
    host.replaceChildren();
    observer.disconnect();
    const run = ++generation;
    section.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    heading.focus({ preventScroll: true });
    if (reducedMotion.matches) return;
    root.classList.add('walk-active');
    selectStation(0);
    try {
      const { mountWorld } = await import('./world.js');
      if (run !== generation || reducedMotion.matches) return;
      const mounted = await mountWorld(host);
      if (run !== generation || reducedMotion.matches) {
        mounted?.dispose();
        return;
      }
      world = mounted;
      world.setStation(current);
    } catch (error) {
      console.error('Could not load the walkthrough scene:', error);
      host.replaceChildren();
    }
  }

  function close() {
    waiting = false;
    observer.disconnect();
    generation++;
    world?.dispose();
    world = undefined;
    host.replaceChildren();
    root.classList.remove('walk-active');
    openButton.focus();
  }

  openButton.addEventListener('click', () => {
    if (root.classList.contains('opened')) start();
    else {
      waiting = true;
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      if (root.classList.contains('opened')) start();
    }
  });
  nextButton.addEventListener('click', () => selectStation(current + 1));
  prevButton.addEventListener('click', () => selectStation(current - 1));
  closeButton.addEventListener('click', close);

  section.addEventListener('keydown', (event) => {
    if (!root.classList.contains('walk-active') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      selectStation(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  landscape.addEventListener('wheel', (event) => {
    if (!root.classList.contains('walk-active') || Math.abs(event.deltaY) < 10) return;
    const direction = Math.sign(event.deltaY);
    if ((direction < 0 && current === 0) || (direction > 0 && current === stations.length - 1)) return;
    event.preventDefault();
    if (Date.now() - lastWheel < 700) return;
    lastWheel = Date.now();
    selectStation(current + direction);
  }, { passive: false });

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) {
      const wasActive = root.classList.contains('walk-active');
      waiting = false;
      observer.disconnect();
      generation++;
      world?.dispose();
      world = undefined;
      host.replaceChildren();
      root.classList.remove('walk-active');
      if (wasActive) heading.focus({ preventScroll: true });
    }
  });
}
