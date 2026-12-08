const header = document.querySelector('.header');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
header.classList.add('ready');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(min-width: 881px)').addEventListener('change', () => setMenu(false));

const filters = document.querySelector('.filters');
if (filters) {
  const cards = [...document.querySelectorAll('.catalog-card')];
  const buttons = [...filters.querySelectorAll('button')];
  const status = document.querySelector('#filter-status');
  function filterServices(category) {
    for (const card of cards) card.hidden = category !== 'all' && card.dataset.category !== category;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    status.textContent = 'Показано услуг: ' + cards.filter(card => !card.hidden).length;
  }
  filters.hidden = false;
  for (const button of buttons) button.addEventListener('click', () => filterServices(button.dataset.filter));
  window.addEventListener('hashchange', () => {
    const target = cards.find(card => '#' + card.id === location.hash);
    if (target?.hidden) {
      filterServices('all');
      target.scrollIntoView();
    }
  });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible-reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section));
}

if (typeof HTMLDialogElement !== 'undefined') {
  const booking = document.createElement('dialog');
  booking.id = 'booking';
  booking.setAttribute('aria-labelledby', 'booking-title');
  booking.innerHTML = `
    <div class="dialog-head"><h2 id="booking-title">Запись на осмотр</h2><button class="close" type="button" aria-label="Закрыть форму">×</button></div>
    <p>Демонстрационная форма. Данные не отправляются.</p>
    <form>
      <label>Услуга<select name="service" required>
        <option value="">Выберите услугу</option><option>Антигравийная плёнка</option><option>Полировка кузова</option><option>Керамическое покрытие</option><option>Химчистка салона</option><option>Хочу подобрать уход на осмотре</option>
      </select></label>
      <label>Имя<input name="name" autocomplete="name" required maxlength="80"></label>
      <label>Телефон<input name="phone" type="tel" autocomplete="tel" required maxlength="24"></label>
      <button class="button" type="submit">Проверить запись</button>
    </form>
    <p class="result" tabindex="-1" role="status" hidden></p>`;
  document.body.append(booking);
  const form = booking.querySelector('form');
  const result = booking.querySelector('.result');
  const phone = form.elements.phone;
  for (const control of document.querySelectorAll('[data-book]')) {
    control.addEventListener('click', event => {
      if (typeof booking.showModal !== 'function') return;
      event.preventDefault();
      form.reset();
      phone.setCustomValidity('');
      form.elements.service.value = control.dataset.book;
      form.hidden = false;
      result.hidden = true;
      booking.showModal();
      form.elements[control.dataset.book ? 'name' : 'service'].focus();
    });
  }
  booking.querySelector('.close').addEventListener('click', () => booking.close());
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!/^[+\d\s().-]+$/.test(phone.value) || phone.value.replace(/\D/g, '').length < 7) {
      phone.setCustomValidity('Введите номер телефона, содержащий хотя бы 7 цифр.');
      phone.reportValidity();
      return;
    }
    result.textContent = 'Демо-запись заполнена. Выбранная услуга — ' + form.elements.service.value + '. Данные не отправлены.';
    form.reset();
    form.hidden = true;
    result.hidden = false;
    result.focus();
  });
}
