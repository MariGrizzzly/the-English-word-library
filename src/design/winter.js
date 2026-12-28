// Global seasonal switch. Snow is purely visual; the tree reads chapter progress.
(() => {
  const enabled = true;
  if (!enabled) return;

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let optIn = false;
  try { optIn = window.localStorage.getItem('winter-snow-opt-in') === 'yes'; } catch {}
  const motion = () => !reduced?.matches || optIn;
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
    flake.textContent = i % 5 === 0 ? '✻' : i % 3 === 0 ? '•' : '❄︎';
    flake.style.left = x + '%';
    flake.style.fontSize = (13 + Math.random() * 7) + 'px';
    flake.style.opacity = String(.54 + Math.random() * .21);
    flake.style.animationDuration = duration + 's';
    flake.style.animationDelay = -Math.random() * duration + 's';
    flake.style.setProperty('--drift', (Math.random() * 30 - 15) + 'px');
    snow.append(flake);
  }
  const main = document.getElementById('main');
  document.body.classList.add('winter');
  main.before(snow);

  function paintTree(heading) {
    if (!heading || !cloudUser || !cloudReady) return;
    const at = Math.max(Number(state.lastDailyCompletedAt) || 0, libraryFinishedChapterTime(daily));
    const lit = at > 0 && localDay(at) === localDay();
    heading.querySelector('.winter-daily-tree').classList.toggle('is-lit',lit);
    heading.nextElementSibling.textContent = lit ? 'Ты сегодня зажгла огни на ёлке!' : 'Пройди урок и зажги ёлку';
  }
  function decorateHome(root) {
    const title = root.querySelector('.desk-lesson .left-leaf .lesson-title');
    if (!title) return;
    let heading = root.querySelector('.winter-lesson-heading');
    if (!heading) {
      heading = document.createElement('div');
      heading.className = 'winter-lesson-heading';
      const tree = document.createElement('span');
      tree.className = 'winter-daily-tree';
      tree.setAttribute('aria-hidden','true');
      const caption = document.createElement('p');
      caption.className = 'winter-tree-caption';
      caption.setAttribute('role','status');
      title.before(heading);
      heading.append(title,tree);
      heading.after(caption);
    }
    paintTree(heading);
  }

  // A bounded, low-resolution particle layer only on the real loading screen.
  // Normal navigation, lessons and the sign-in form never run this loop.
  let stopLoadingSnow = null;
  function loading(active) {
    if (!active) {
      if (stopLoadingSnow) stopLoadingSnow();
      stopLoadingSnow = null;
      return;
    }
    if (stopLoadingSnow || !motion()) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.id = 'winter-loading-snow';
    canvas.setAttribute('aria-hidden','true');
    main.before(canvas);
    let width, height, flakes, frame = 0, last = 0, point = null;
    const random = Math.random;
    function resize() {
      width = Math.max(1,window.innerWidth); height = Math.max(1,window.innerHeight);
      const scale = Math.min(1.5,window.devicePixelRatio || 1,1600/Math.max(width,height));
      canvas.width = Math.max(1,Math.round(width*scale));
      canvas.height = Math.max(1,Math.round(height*scale));
      ctx.setTransform(scale,0,0,scale,0,0);
      flakes = Array.from({length:width<720?42:72},(_,i)=>({
        x:random()*width,y:random()*height,r:i%7===0?5+random()*5:1+random()*2.2,
        vx:0,vy:0,speed:.55+random()*1.8,phase:random()*Math.PI*2,alpha:.61+random()*.37,crystal:i%7===0
      }));
    }
    function interact(e) { point = {x:e.clientX,y:e.clientY,at:performance.now()}; }
    function clearPoint() { point=null; }
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (last && now-last<32) return;
      const dt = last ? Math.min(2,(now-last)/33.3) : 1;
      last=now;
      ctx.clearRect(0,0,width,height);
      if(point && now-point.at>650) point=null;
      for (const f of flakes) {
        if (point) {
          const dx=f.x-point.x,dy=f.y-point.y,dist=Math.hypot(dx,dy);
          if(dist<95 && dist>0.1){const force=(1-dist/95)*2.6;f.vx+=dx/dist*force;f.vy+=dy/dist*force;}
        }
        f.vx*=.83;f.vy*=.83;
        f.x+=(Math.sin(now*.001+f.phase)*.42+f.vx)*dt;
        f.y+=(f.speed+f.vy)*dt;
        if(f.y>height+14){f.y=-14;f.x=random()*width}
        if(f.y<-28)f.y=height+14;
        if(f.x>width+14)f.x=-14;
        if(f.x<-14)f.x=width+14;
        ctx.globalAlpha=f.alpha;
        ctx.beginPath();
        if(f.crystal){
          for(let a=0;a<6;a++){
            const angle=a*Math.PI/3+f.phase,ux=Math.cos(angle),uy=Math.sin(angle);
            ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+ux*f.r,f.y+uy*f.r);
            const bx=f.x+ux*f.r*.65,by=f.y+uy*f.r*.65;
            for(const sign of [-1,1]){
              const branch=angle+sign*.8;ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(branch)*f.r*.32,by+Math.sin(branch)*f.r*.32);
            }
          }
          ctx.strokeStyle='#e7f2ff';ctx.lineWidth=1.25;ctx.stroke();
        }else{ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fillStyle='#f6faff';ctx.fill();}
      }
    }
    resize();
    window.addEventListener('resize',resize,{passive:true});
    window.addEventListener('pointermove',interact,{passive:true});
    window.addEventListener('pointerdown',interact,{passive:true});
    window.addEventListener('pointerup',clearPoint,{passive:true});
    window.addEventListener('pointercancel',clearPoint,{passive:true});
    tick(performance.now() || 1);
    stopLoadingSnow=()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',resize);
      window.removeEventListener('pointermove',interact);
      window.removeEventListener('pointerdown',interact);
      window.removeEventListener('pointerup',clearPoint);
      window.removeEventListener('pointercancel',clearPoint);
      canvas.remove();
    };
  }
  function syncMotion() {
    document.body.classList.toggle?.('winter-motion',motion());
    if (!motion()) loading(false);
    else if (main.querySelector('.entrance-loading')) loading(true);
    document.querySelector?.('.winter-motion-toggle')?.remove();
    const header = document.querySelector?.('body > header');
    if (!header || !reduced?.matches) return;
    const toggle = document.createElement('button');
    toggle.type='button';
    toggle.className='winter-motion-toggle';
    toggle.textContent=optIn?'Выключить снег':'Включить снег';
    toggle.onclick=()=>{
      optIn=!optIn;
      try { window.localStorage.setItem('winter-snow-opt-in',optIn?'yes':'no'); } catch {}
      syncMotion();
    };
    header.append(toggle);
  }
  reduced?.addEventListener?.('change',syncMotion);
  window.libraryWinter = {decorateHome,loading};
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)paintTree(main.querySelector('.winter-lesson-heading'));
  });
  syncMotion();
})();
