// Real Sticky Note page. Everything reads fine without this file; it makes the pictures behave like the app.
import { crumple } from './crumple.js'; // the app's own crumple effect, unchanged

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(r => setTimeout(r, reduce.matches ? Math.min(ms, 60) : ms));
const load = src => { const i = new Image(); i.src = src; return i; };
/** Runs `fn` once, the first time `el` is properly on screen. */
const seen = (el, fn, threshold = 0.45) => el && new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold }).observe(el);
if (!reduce.matches) document.documentElement.classList.add('motion');

/* ---------- Nav ---------- */
{
  const nav = $('.site-nav'), ind = $('.nav-ind'), links = $$('.nav-links a');
  let last = scrollY;
  // On phones the bar steps aside while you read down, and comes back as soon as you scroll up.
  const onScroll = () => { nav.classList.toggle('scrolled', scrollY > 24); if (Math.abs(scrollY - last) > 6) { nav.classList.toggle('reading', scrollY > last); last = scrollY; } };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // The nav button only shows while neither big Download button is on screen, so there is always exactly one.
  const big = new Map();
  const io = new IntersectionObserver(es => { es.forEach(e => big.set(e.target, e.isIntersecting)); nav.classList.toggle('cta-on', ![...big.values()].some(Boolean)); });
  $$('#hero-cta, #last-cta').forEach(b => io.observe(b));
  const point = a => { ind.classList.toggle('on', Boolean(a)); if (a) { ind.style.setProperty('--x', a.offsetLeft + 'px'); ind.style.setProperty('--w', a.offsetWidth + 'px'); } };
  const here = { how: 'how', board: 'board', pin: 'board', quiet: 'board', evening: 'board', privacy: 'privacy', faq: 'faq' };
  let current = null;
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    current = links.find(a => a.hash === '#' + here[e.target.id]);
    links.forEach(a => a === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    point(current);
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('main > section').forEach(s => spy.observe(s));
  links.forEach(a => a.addEventListener('pointerenter', () => point(a)));
  $('.nav-links').addEventListener('pointerleave', () => point(current));
}

/* A phone can't run a Windows installer, so its big button sends the page to a PC instead. */
{
  if (/Android|iPhone|iPad|iPod/.test(navigator.userAgent)) {
    $('#anyway').hidden = false;
    $$('[data-get]').forEach(a => {
      const label = $('span', a), short = a.classList.contains('nav-cta'), name = short ? 'Send to PC' : 'Send it to my PC';
      label.textContent = name; a.setAttribute('role', 'button'); $('use', a).setAttribute('href', '#i-monitor');
      a.addEventListener('click', async e => {
        e.preventDefault();
        const url = location.origin + '/';
        if (navigator.share) return navigator.share({ title: 'Real Sticky Note', text: 'Sticky notes for my PC', url }).catch(() => {});
        try { await navigator.clipboard.writeText(url); label.textContent = 'Link copied'; } catch { label.textContent = url.replace(/^https?:\/\/|\/$/g, ''); }
        setTimeout(() => { label.textContent = name; }, 2400);
      });
    });
  }
  if (matchMedia('(pointer: coarse)').matches) $$('.press').forEach(p => { p.textContent = 'Tap'; });
}

/* ---------- Hero: tick the last two boxes and the real note crumples ---------- */
{
  const art = $('.hero-art'), note = $('#live-note'), img = $('img', note), tip = $('#live-hint'), hint = $('span', tip), boxes = $$('.hot-check', note);
  const src = { '': 'img/note-checklist.webp', a: 'img/note-checklist-a.webp', b: 'img/note-checklist-b.webp', ab: 'img/note-checklist-done.webp' };
  const pics = {}; const ready = () => { for (const k in src) pics[k] ??= load(src[k]); };
  let busy = false, touched = false;
  const on = box => box.getAttribute('aria-checked') === 'true';
  const key = () => boxes.filter(on).map(b => b.dataset.item).join('');
  async function toggle(box) {
    if (busy) return;
    ready(); box.setAttribute('aria-checked', String(!on(box)));
    if (on(box)) {
      const pop = document.createElement('i'); pop.className = 'tick'; pop.style.top = box.dataset.item === 'a' ? '52.3%' : '62.2%';
      note.append(pop); setTimeout(() => pop.remove(), 330);
    }
    await pics[key()].decode().catch(() => {});
    img.src = pics[key()].src;
    if (key() === 'ab') crush();
  }
  // The ball picture is the crumple's own frame at 78%, so the swap from canvas to picture can't be seen.
  // It drops to the edge of the next sheet, bounces, and stays: finish more, and the pile grows.
  const hero = $('.hero'), fallen = [], slots = [-370, -500, -630, -430, -560], phoneSlots = [0.38, 0.66, 0.14, 0.52, 0.26];
  function land(r, k) {
    const h = hero.getBoundingClientRect(), z = r.width / 326.5, w = 128 * z, ht = 130 * z;
    const ball = new Image(); ball.src = 'img/ball-yellow.webp'; ball.alt = ''; ball.className = 'fallen';
    const x = r.x + r.width / 2 + 3 * z - w / 2 - h.x, y = r.y + r.height / 2 - z - ht / 2 - h.y;
    ball.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; hero.append(ball); fallen.push(ball);
    if (fallen.length > slots.length) { const old = fallen.shift(); old.animate([{ opacity: 1 }, { opacity: 0 }], 300).onfinish = () => old.remove(); }
    const narrow = innerWidth < 900;
    const dx = narrow ? h.width * phoneSlots[k % slots.length] - x : Math.max(slots[k % slots.length], 14 - x), dy = h.height - parseFloat(getComputedStyle($('.sheet')).borderTopLeftRadius) - ht * 0.94 - y, turn = -(220 + k * 47);
    const at = (px, up, a) => ({ transform: `translate(${dx * px}px, ${dy - up}px) rotate(${turn * a}deg)` }), down = 'cubic-bezier(.4, 0, .9, .6)', up = 'cubic-bezier(.1, .5, .5, 1)';
    ball.animate([{ transform: 'none', easing: down }, { ...at(0.5, 0, 0.5), offset: 0.42, easing: up }, { ...at(0.72, Math.min(90, dy * 0.3), 0.74), offset: 0.6, easing: down }, { ...at(0.88, 0, 0.9), offset: 0.77, easing: up }, { ...at(0.95, 14, 0.96), offset: 0.86, easing: down }, { ...at(1, 0, 1), offset: 1 }], { duration: 1150, fill: 'forwards' });
  }
  let count = 0;
  async function crush() {
    busy = true; tip.classList.add('hush');
    await wait(420); note.classList.add('flat'); await wait(230);
    if (!reduce.matches) {
      // Inside the picture the paper starts 20px in; the rest is its shadow.
      const r = note.getBoundingClientRect(), k = r.width / 694, w = 653, h = 646;
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(pics.ab, 20, 20, w, h, 0, 0, w, h);
      const paper = { x: r.x + 20 * k, y: r.y + 20 * k, width: w * k, height: h * k };
      crumple({ canvas: c, dpr: Math.min(2, devicePixelRatio || 1), width: paper.width, height: paper.height }, paper, { duration: 1150, drop: 0, seed: 11, backColor: '#f3d97a' });
      requestAnimationFrame(() => { note.style.visibility = 'hidden'; });
      load('img/ball-yellow.webp').decode().catch(() => {});
      await wait(1150 * 0.779);
      const now = note.getBoundingClientRect(); land({ ...paper, x: now.x + 20 * k, y: now.y + 20 * k, width: paper.width, height: paper.height }, count++);
      $$('.crumple-canvas').forEach(x => x.remove()); art.classList.add('crushed');
    } else { note.style.visibility = 'hidden'; art.classList.add('crushed'); }
    await wait(1120); // the ball has landed
    hint.textContent = 'Crushed. One less thing.'; tip.classList.add('done'); tip.classList.remove('hush');
    await wait(1700);
    if (reduce.matches) await new Promise(r => setTimeout(r, 1600));
    boxes.forEach(b => b.setAttribute('aria-checked', 'false'));
    img.src = src['']; art.classList.remove('crushed'); note.classList.remove('flat', 'again'); void note.offsetWidth;
    note.classList.add('again'); note.style.visibility = '';
    hint.textContent = touched ? 'Again? It never gets old' : 'Your turn. Tick the last two'; tip.classList.remove('done');
    busy = false;
  }
  boxes.forEach(b => b.addEventListener('click', () => { touched = true; toggle(b); }));
  note.addEventListener('pointerenter', ready, { once: true });
  // Shows itself once if nobody has touched it.
  if (!reduce.matches) seen(note, async () => {
    ready(); await wait(3200);
    for (const b of boxes) { if (touched || busy || document.hidden || scrollY > innerHeight * 0.7) return; toggle(b); await wait(620); }
  }, 0.7);
}

/* ---------- How it works ---------- */
{
  const box = $('#catch'), keys = $$('.bigkey', box);
  let playing = false;
  const press = async () => {
    if (playing) return; playing = true; box.classList.add('wait'); await wait(160);
    for (const k of keys) { k.classList.add('down'); await wait(130); }
    box.classList.remove('wait'); await wait(260); keys.forEach(k => k.classList.remove('down')); playing = false;
  };
  $('.bigkeys', box).addEventListener('click', press);
  // Told once: the keys go down, the note lifts, the pile fills.
  const note = $('#drag-note'), pile = $('#pile');
  if (reduce.matches) pile.classList.add('in');
  else {
    box.classList.add('wait');
    if (matchMedia('(max-width: 760px)').matches) { seen(box, press, 0.6); seen(pile, () => pile.classList.add('in'), 0.6); }
    else seen($('.steps'), async () => { pile.classList.add('in'); await press(); note.classList.add('nudge'); }, 0.4);
    note.addEventListener('animationend', () => note.classList.remove('nudge'));
  }

  // Drag the note: it leans into the movement, then settles where you leave it.
  let x = 0, y = 0, from = null, lean = 0;
  const put = (extra = 0) => { note.style.translate = `${x}px ${y}px`; note.style.rotate = `${2 + extra}deg`; };
  note.addEventListener('pointerdown', e => { from = { px: e.clientX - x, py: e.clientY - y, lx: e.clientX }; note.setPointerCapture(e.pointerId); note.classList.add('held'); note.style.transition = 'scale 200ms var(--ease-out)'; note.style.scale = 1.04; });
  note.addEventListener('pointermove', e => {
    if (!from) return;
    const s = $('#how').getBoundingClientRect(), n = note.offsetWidth / 2, c = note.parentElement.getBoundingClientRect(), mx = c.x + c.width / 2, my = c.y + c.height / 2;
    x = Math.min(s.right - n - mx, Math.max(s.x + n - mx, e.clientX - from.px)); y = Math.min(s.bottom - n - 60 - my, Math.max(s.y + n - my, e.clientY - from.py));
    lean = lean * 0.75 + Math.max(-14, Math.min(14, (e.clientX - from.lx) * 0.9)) * 0.25; from.lx = e.clientX; put(lean);
  });
  const drop = () => { if (!from) return; from = null; lean = 0; note.classList.remove('held'); note.style.transition = 'rotate 520ms var(--spring-bouncy), scale 350ms var(--spring-bouncy)'; note.style.scale = 1; put(); };
  note.addEventListener('pointerup', drop); note.addEventListener('pointercancel', drop);
  note.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (!step) return;
    e.preventDefault(); note.style.transition = 'translate 260ms var(--spring-expressive), rotate 260ms var(--spring-expressive)';
    x = Math.max(-460, Math.min(460, x + step[0])); y = Math.max(-140, Math.min(140, y + step[1])); put(step[0] / 6); setTimeout(put, 160);
  });
}

/* Paper balls fall in once, and hop when you poke them. */
$$('.pile, .floor').forEach(p => {
  if (p.matches('.floor')) seen(p, () => p.classList.add('in'), 0.5);
  p.addEventListener('pointerover', e => { const b = e.target.closest('img'); if (!b || b.classList.contains('hop') || reduce.matches || !p.classList.contains('in')) return; b.classList.add('hop'); setTimeout(() => { b.classList.remove('hop'); b.style.animation = 'none'; }, 640); b.style.animation = ''; });
});

/* ---------- The board: the picture's own tabs and boards work ---------- */
{
  const live = $('#board-live'), base = $('img', live), title = $('#say-title'), text = $('#say-text'), hots = $$('.hot', live);
  const say = {
    today: ['Today', 'Everything you’re working on. The badge counts what’s left.'],
    crushed: ['Crushed', 'What you finished. Changed your mind? Revive brings a note back.'],
    ashes: ['Ashes', 'Notes you set aside. Nothing in here is ever deleted.'],
    focus: ['Focus', 'The few things that matter right now.'], work: ['Work', 'Calls, invoices, the lot.'], personal: ['Personal', 'Groceries, plants, the dentist.'],
    ideas: ['Ideas', 'Somewhere to put them before they go.'], general: ['General', 'An empty board. Enjoy it.'], reading: ['Reading', 'Links and articles for later.'],
  };
  const source = $('source', live), phone = matchMedia('(max-width: 600px)');
  const file = v => `img/${phone.matches ? 'm-' : ''}${v === 'today' ? 'board' : ['crushed', 'ashes'].includes(v) ? v : 'board-' + v}.webp`;
  let now = 'today', turn = 0;
  live.addEventListener('pointerenter', () => Object.keys(say).forEach(v => load(file(v))), { once: true });
  async function show(v) {
    if (v === now) return; now = v; const mine = ++turn;
    hots.forEach(h => h.setAttribute('aria-pressed', String(h.classList.contains('hot-tab') ? h.dataset.view === (['crushed', 'ashes'].includes(v) ? v : 'today') : h.dataset.view === v)));
    [title.textContent, text.textContent] = say[v];
    const next = load(file(v)); await next.decode().catch(() => {}); if (mine !== turn) return;
    next.className = 'layer'; next.alt = ''; next.style.opacity = 0; base.parentElement.after(next); void next.offsetWidth; next.style.opacity = 1;
    await wait(190); if (mine === turn) { base.src = next.src; if (phone.matches) source.srcset = next.src; base.alt = `The app’s board, showing ${say[v][0]}.`; await base.decode().catch(() => {}); }
    next.remove();
  }
  live.addEventListener('click', e => { const h = e.target.closest('.hot'); if (h) show(h.dataset.view); });
  const papers = $$('.paper'), sheet = $('#board');
  papers.forEach(p => p.addEventListener('click', () => { papers.forEach(q => q.setAttribute('aria-pressed', String(q === p))); sheet.style.setProperty('--paper', getComputedStyle(p).getPropertyValue('--paper')); }));
}

/* ---------- Pin to app ---------- */
{
  const desk = $('#desktop'), buttons = $$('.taskbar button', desk); let touched = false;
  const open = app => { desk.dataset.app = app; buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.open === app))); };
  // Windows and notes grow out of their own taskbar button, and go back into it.
  const aim = () => { const d = desk.getBoundingClientRect(); buttons.forEach(b => { const r = b.getBoundingClientRect(), bx = r.x + r.width / 2 - d.x, by = r.y + r.height / 2 - d.y;
    $$(`[data-win="${b.dataset.open}"], [data-note="${b.dataset.open}"]`, desk).forEach(el => { el.style.setProperty('--fx', bx - el.offsetLeft - el.offsetWidth / 2 + 'px'); el.style.setProperty('--fy', by - el.offsetTop - el.offsetHeight / 2 + 'px'); }); }); };
  new ResizeObserver(aim).observe(desk);
  buttons.forEach(b => b.addEventListener('click', () => { touched = true; open(b.dataset.open); }));
  if (!reduce.matches) seen(desk, async () => { await wait(1500); if (!touched) open('teams'); }, 0.7);
}

/* ---------- Ghost: hold to make it solid ---------- */
{
  const stage = $('#ghost'), alt = $('#alt');
  const hold = on => { stage.classList.toggle('solid', on); alt.classList.toggle('down', on); };
  alt.addEventListener('pointerdown', e => { alt.setPointerCapture(e.pointerId); hold(true); });
  ['pointerup', 'pointercancel', 'blur'].forEach(t => alt.addEventListener(t, () => hold(false)));
  alt.addEventListener('contextmenu', e => e.preventDefault());
  alt.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(true); } });
  alt.addEventListener('keyup', () => hold(false));
  if (!reduce.matches) seen(stage, async () => { await wait(900); if (alt.matches(':active')) return; hold(true); await wait(900); if (!alt.matches(':active')) hold(false); }, 0.7);
}

/* ---------- Snooze: the note folds into a pill, waits, and opens out again ---------- */
{
  const stage = $('#nap'), note = $('.nap-note', stage), shape = $('.nap-shape', stage), paper = $('img', shape), label = $('span', shape), ring = $('.left', shape);
  const css = getComputedStyle(document.documentElement), spring = n => css.getPropertyValue('--spring-' + n).trim();
  let busy = false;
  stage.addEventListener('click', async e => {
    const h = e.target.closest('.hot'); if (!h || busy) return; busy = true;
    const w = note.offsetWidth, k = w / 698, big = { width: 657 * k + 'px', height: 721 * k + 'px', borderRadius: 52 * k + 'px' }, small = { width: '216px', height: '58px', borderRadius: '29px' };
    const opts = (d, n) => ({ duration: reduce.matches ? 1 : d, easing: spring(n), fill: 'forwards' });
    label.textContent = `Back in ${h.dataset.nap}`; shape.hidden = false; Object.assign(shape.style, big); void shape.offsetWidth;
    await paper.decode().catch(() => {}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); note.classList.add('away');
    // The shape carries the note's own picture, so the paper itself shrinks; the colour only turns once it's nearly a pill.
    // --ink-in drives the picture and the colour together, on the same clock as the size, so neither can run ahead.
    const turn = (from, to, delay, d) => shape.animate([{ '--ink-in': from }, { '--ink-in': to }], { delay: reduce.matches ? 0 : delay, duration: reduce.matches ? 1 : d, fill: 'both', easing: 'ease-in-out' });
    turn(0, 1, 250, 130);
    const fold = shape.animate([big, small], opts(620, 'expressive')); await wait(340); shape.classList.add('pill');
    ring.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: 2300, fill: 'forwards' });
    await fold.finished; await new Promise(r => setTimeout(r, 2000));
    shape.classList.remove('pill');
    await wait(130); turn(1, 0, 0, 90);
    await shape.animate([small, big], opts(620, 'expressive')).finished; note.classList.remove('away');
    shape.getAnimations().forEach(a => a.cancel()); shape.hidden = true; busy = false;
  });
}

/* ---------- Things that arrive once ---------- */
[$('#envelope'), $('.share-card')].forEach(el => seen(el, () => el.classList.add('in'), 0.55));

/* ---------- The burn plays once when you reach it ---------- */
{
  const video = $('video.autoplay'), again = $('.replay');
  if (!video.canPlayType('video/webm; codecs="vp9"') && !video.canPlayType('video/mp4')) again.remove();
  else {
    const play = () => { video.currentTime = 0; video.play().catch(() => again.classList.remove('hide')); };
    video.addEventListener('play', () => { if (document.activeElement !== again) again.classList.add('hide'); });
    video.addEventListener('ended', () => again.classList.remove('hide'));
    again.addEventListener('click', play);
    if (reduce.matches) $('span', again).textContent = 'Play'; else { video.poster = 'img/burn-poster.jpg'; video.preload = 'metadata'; again.classList.add('hide'); seen(video, () => setTimeout(play, 100), 0.45); }
  }
}

/* ---------- Questions open and close smoothly ---------- */
$$('details.faq').forEach(d => {
  const answer = $('.answer', d);
  $('summary', d).addEventListener('click', e => {
    if (reduce.matches) return;
    e.preventDefault();
    if (d.open && !d.classList.contains('closing')) {
      d.classList.add('closing');
      setTimeout(() => { if (d.classList.contains('closing')) { d.open = false; d.classList.remove('closing'); } }, 420);
    } else { d.classList.remove('closing'); d.classList.add('opening'); d.open = true; void answer.offsetHeight; d.classList.remove('opening'); }
  });
});
