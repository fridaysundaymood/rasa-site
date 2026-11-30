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
