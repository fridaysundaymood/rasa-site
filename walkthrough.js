const root = document.documentElement;
const section = document.querySelector('#walkthrough');
const heading = document.querySelector('#walk-heading');
const openButton = document.querySelector('#open-stall');
const nextButton = document.querySelector('#walk-next');
const prevButton = document.querySelector('#walk-prev');
const closeButton = document.querySelector('#walk-close');
const progress = document.querySelector('#walk-progress');
const stations = section ? [...section.querySelectorAll('[data-station]')] : [];
const props = section ? [...section.querySelectorAll('[data-walk-prop]')] : [];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (section && heading && openButton && nextButton && prevButton && closeButton && progress && stations.length) {
  let current = 0;
  let waiting = false;
  const observer = new MutationObserver(() => {
    if (waiting && root.classList.contains('opened')) start();
  });

  function selectStation(index) {
    current = Math.max(0, Math.min(index, stations.length - 1));
    section.style.setProperty('--walk-step', current);
    stations.forEach((station, stationIndex) => {
      station.toggleAttribute('data-current', stationIndex === current);
    });
    props.forEach((prop, propIndex) => {
      prop.toggleAttribute('data-current', propIndex === current);
    });
    progress.textContent = `${current + 1} / ${stations.length}`;
    prevButton.setAttribute('aria-disabled', String(current === 0));
    nextButton.setAttribute('aria-disabled', String(current === stations.length - 1));
  }

  function start() {
    waiting = false;
    observer.disconnect();
    if (reducedMotion.matches) return;
    selectStation(0);
    root.classList.add('walk-active');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    heading.focus({ preventScroll: true });
  }

  function close() {
    waiting = false;
    observer.disconnect();
    root.classList.remove('walk-active');
    stations.forEach((station) => station.removeAttribute('data-current'));
    props.forEach((prop, index) => prop.toggleAttribute('data-current', index === 0));
    section.style.removeProperty('--walk-step');
    openButton.focus();
  }

  openButton.addEventListener('click', () => {
    if (reducedMotion.matches) return;
    if (root.classList.contains('opened')) {
      start();
    } else {
      waiting = true;
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      if (root.classList.contains('opened')) start();
    }
  });

  nextButton.addEventListener('click', () => selectStation(current + 1));
  prevButton.addEventListener('click', () => selectStation(current - 1));
  closeButton.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (!root.classList.contains('walk-active') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (!section.contains(event.target) || event.target.closest('input, textarea, select, [contenteditable="true"], a')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      selectStation(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) {
      if (root.classList.contains('walk-active')) close();
      else {
        waiting = false;
        observer.disconnect();
      }
    }
  });
}
