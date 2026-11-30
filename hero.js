const scene = document.querySelector('#scene');
const openButton = document.querySelector('#open-stall');

openButton?.addEventListener('click', () => {
  if (!scene || scene.classList.contains('opened')) return;
  scene.classList.add('opened');
  const finish = () => {
    document.documentElement.classList.add('opened');
    scene.dispatchEvent(new CustomEvent('stall:opened', { bubbles: true }));
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  else window.setTimeout(finish, 700);
});
