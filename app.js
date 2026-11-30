document.documentElement.classList.add('js');

const toggle = document.querySelector('#language-toggle');
let language = 'en';
toggle?.addEventListener('click', () => {
  language = language === 'en' ? 'id' : 'en';
  document.documentElement.lang = language;
  toggle.textContent = language === 'en' ? 'ID' : 'EN';
  document.querySelectorAll('[data-en][data-id]').forEach((element) => {
    element.textContent = element.dataset[language];
  });
  document.querySelectorAll('[data-alt-en][data-alt-id]').forEach((element) => {
    element.alt = language === 'en' ? element.dataset.altEn : element.dataset.altId;
  });
  document.querySelectorAll('[data-src-en][data-src-id]').forEach((element) => {
    element.src = language === 'en' ? element.dataset.srcEn : element.dataset.srcId;
  });
  toggle.setAttribute('aria-label', language === 'en' ? 'Switch to Bahasa Indonesia' : 'Switch to English');
});

// No backend: compose the demo request as an email to support.
document.querySelector('#demo-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const business = form.elements.business.value.trim();
  const body = language === 'en'
    ? `Hi, I'd like a Rasa POS demo.\n\nName: ${name}\nBusiness: ${business}\n`
    : `Halo, saya ingin demo Rasa POS.\n\nNama: ${name}\nUsaha: ${business}\n`;
  window.location.href = `mailto:support@dlaha.app?subject=${encodeURIComponent('Rasa POS demo request')}&body=${encodeURIComponent(body)}`;
});
