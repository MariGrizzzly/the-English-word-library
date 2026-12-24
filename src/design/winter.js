// Global seasonal switch; no user preferences or database writes.
(() => {
  const enabled = true;
  if (!enabled) return;

  const snow = document.createElement('div');
  snow.id = 'winter-snow';
  snow.setAttribute('aria-hidden', 'true');
  // First six flakes stay near the edges in lessons. All positions are
  // distributed once at startup; CSS alone animates the bounded collection.
  const edges = [2, 98, 5, 95, 8, 92];
  // Interleave the interior positions so the first 16 still cover
  // the full screen when the remaining eight are hidden on mobile.
  const slots = [0,9,3,13,6,16,2,11,5,15,1,8,4,10,7,12,14,17];
  const count = edges.length + slots.length;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    const duration = 12 + Math.random() * 18;
    const x = i < edges.length ? edges[i] : 10 + (slots[i - edges.length] + Math.random()) * 80 / (count - edges.length);
    flake.textContent = i % 5 === 0 ? '✻' : i % 3 === 0 ? '·' : '❄';
    flake.style.left = x + '%';
    flake.style.fontSize = (9 + Math.random() * 10) + 'px';
    flake.style.opacity = String(.33 + Math.random() * .42);
    flake.style.animationDuration = duration + 's';
    flake.style.animationDelay = -Math.random() * duration + 's';
    flake.style.setProperty('--drift', (Math.random() * 30 - 15) + 'px');
    snow.append(flake);
  }
  document.body.classList.add('winter');
  document.getElementById('main').before(snow);
})();
