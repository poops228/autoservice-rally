const $ = selector => document.querySelector(selector);
const statusBadge = $('.status');
const { zone, start, end } = statusBadge.dataset;
const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

function updateHours() {
  const [day, time] = clock.format(new Date()).split(' ');
  // The directory flags these dates as possible exceptions to regular hours.
  const special = day >= '2026-12-31' && day <= '2027-01-08';
  const weekday = new Date(day + 'T12:00:00Z').getUTCDay();
  const workdaysOnly = statusBadge.dataset.weekdays === 'true';
  const weekend = workdaysOnly && (weekday === 0 || weekday === 6);
  const friday = workdaysOnly && weekday === 5;
  const open = !weekend && !friday && time >= start && time < end;
  const message = special ? 'Уточните часы в праздники'
    : weekend || (friday && time >= end) ? 'Закрыто до пн, ' + start
    : friday || (workdaysOnly && weekday === 4 && time >= end) ? 'Уточните часы в пятницу'
    : open ? 'Открыто до ' + end : 'Закрыто до ' + start;
  statusBadge.classList.toggle('open', open && !special);
  if (statusBadge.textContent !== message) statusBadge.textContent = message;
}
updateHours();
setInterval(updateHours, 15000);
document.addEventListener('visibilitychange', updateHours);
window.addEventListener('pageshow', updateHours);

const menu = $('.mobile-menu');
function setMenu(active) {
  menu.setAttribute('aria-expanded', String(active));
  $('#nav').classList.toggle('expanded', active);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.querySelectorAll('[data-show]').forEach(button => {
  const dialog = document.getElementById(button.dataset.show);
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.querySelector('[data-close]').focus({ preventScroll: true });
  });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  });
});

const search = $('input[type=search]');
if (search) {
  const list = [...document.querySelectorAll('.results li')];
  const clean = s => s.toLowerCase().replaceAll('ё', 'е').trim();
  function filterServices() {
    const words = clean(search.value).split(/[\s-]+/);
    list.forEach(row => {
      const title = clean(row.firstElementChild.textContent);
      row.hidden = !words.every(word => title.includes(word));
    });
    $('.results p').hidden = !list.every(row => row.hidden);
    $('.results').scrollTop = 0;
  }
  search.addEventListener('input', filterServices);
  $('#catalog').addEventListener('close', () => {
    search.value = '';
    filterServices();
  });
}

const floating = $('.floating');
const firstButton = $('.actions');
const lastButton = $('.final .primary');
function updateCall() {
  floating.hidden = firstButton.getBoundingClientRect().bottom > 0 ||
    lastButton.getBoundingClientRect().top < window.innerHeight;
}
updateCall();
window.addEventListener('scroll', updateCall, { passive: true });
window.addEventListener('resize', updateCall);
document.fonts.ready.then(updateCall);
