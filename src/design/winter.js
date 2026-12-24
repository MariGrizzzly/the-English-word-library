// Global seasonal switch; no user preferences or database writes.
(() => {
  const enabled = true;
  if (!enabled) return;
  const snow = document.createElement('div');
  snow.id = 'winter-snow';
  snow.setAttribute('aria-hidden', 'true');
  [2,15,36,67,87,98,6,94,24,76,46,57].forEach((x,i) => {
    const flake = document.createElement('span');
    const duration = 14 + Math.random()*16;
    flake.textContent = i%3 ? '❄' : '✻';
    flake.style.left = x+'%';
    flake.style.fontSize = (8+Math.random()*9)+'px';
    flake.style.animationDuration = duration+'s';
    flake.style.animationDelay = -Math.random()*duration+'s';
    flake.style.setProperty('--drift', (Math.random()*24-12)+'px');
    snow.append(flake);
  });
  document.body.classList.toggle('winter', true);
  document.getElementById('main').before(snow);
})();
