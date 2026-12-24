// Device preference only. Change the default for the end of the season.
(() => {
  const defaultWinter = true;
  const key = 'wl-winter-2026';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'winter-toggle';
  toggle.textContent = 'Зимняя тема';
  const snow = document.createElement('div');
  snow.id = 'winter-snow';
  snow.setAttribute('aria-hidden', 'true');
  // A fixed number of flakes, independent of screen changes and lesson length.
  [2, 15, 36, 67, 87, 98, 6, 94, 24, 76, 46, 57].forEach((x, i) => {
    const flake = document.createElement('span');
    flake.textContent = i % 3 ? '❄' : '✻';
    flake.style.left = x + '%';
    flake.style.fontSize = (8 + i * 5 % 9) + 'px';
    flake.style.animationDuration = (17 + i * 7 % 13) + 's';
    flake.style.animationDelay = -(i * 13 % 17) + 's';
    snow.append(flake);
  });
  function apply(on) {
    document.body.classList.toggle('winter', on);
    toggle.setAttribute('aria-pressed', String(on));
  }
  let on = defaultWinter;
  try { on = (localStorage.getItem(key) ?? String(defaultWinter)) === 'true'; } catch {}
  apply(on);
  toggle.onclick = () => {
    on = !on;
    apply(on);
    try { localStorage.setItem(key, String(on)); } catch {}
  };
  document.getElementById('main').before(toggle, snow);
})();
