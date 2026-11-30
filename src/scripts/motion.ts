/**
 * Motion for the whole site, in one module.
 *
 * Rules that keep it smooth:
 *  - only transform and opacity are animated (the browser moves those without repainting);
 *  - one clock: Lenis and GSAP share a single animation frame loop;
 *  - nothing runs off-screen (films pause, the marquee stops);
 *  - phones keep native scrolling; smooth scroll is for mouse and trackpad only;
 *  - with "reduce motion" on, none of this runs and all content is simply there.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches;
const OUT = 'expo.out';
const INOUT = 'expo.inOut';
const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));
let lenis: Lenis | null = null;

/** Background films: fetched only when near the screen, after the page has loaded, and never on slow or data-saving connections. */
function films() {
  const conn = (navigator as any).connection;
  if (reduced || (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')))) return; // the still image is the design
  const shape = matchMedia('(max-aspect-ratio: 4/5)').matches ? 'tall' : 'wide';
  // If the browser refuses to start a film by itself (battery saver, strict autoplay settings), start it on the first tap, click or key press.
  const start = (video: HTMLVideoElement) => video.play().catch(() => {
    const retry = () => { if (video.paused) video.play().catch(() => {}); };
    ['pointerdown', 'touchend', 'keydown'].forEach((type) => addEventListener(type, retry, { once: true, passive: true }));
  });
  $$<HTMLVideoElement>('video[data-film]').forEach((video) => {
    video.muted = true;
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return video.pause();
      if (!video.getAttribute('src')) video.src = `${video.dataset.film}-${shape}.mp4`;
      start(video);
    }, { rootMargin: '300px 0px' }).observe(video);
  });
}

function smoothScroll() {
  if (!desktop) return;
  lenis = new Lenis({ lerp: 0.09, autoRaf: false, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** The bar goes solid once the hero is behind you, slides away on the way down and returns on the way up. */
function nav() {
  const cue = $('.scroll-cue');
  if (cue) {
    if ($('.hero-cue')) cue.remove();
    else { const hide = () => cue.classList.toggle('is-gone', scrollY > 60); hide(); addEventListener('scroll', hide, { passive: true }); }
  }
  const el = $('.nav');
  if (!el) return;
  menu();
  projectsMenu(el);
  const navH = () => document.documentElement.style.setProperty('--nav-h', `${el.offsetHeight}px`);
  navH(); addEventListener('resize', navH);
  const intro = $('.intro'); // short dark header on About and Contact: go solid as soon as it has passed
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(st) {
      const past = st.scroll() > (intro ? intro.offsetHeight - el.offsetHeight : innerHeight * 0.85);
      el.classList.toggle('is-solid', past);
      el.classList.toggle('is-tinted', !!intro && !past && st.scroll() > 4);
      el.classList.toggle('is-hidden', past && st.direction === 1);
    },
  });
}

/** Desktop: the Projects dropdown. Opens on hover (with a short grace period) or click; closes on Escape, outside click or leaving. */
function projectsMenu(header: HTMLElement) {
  const btn = $<HTMLButtonElement>('.nav-drop', header);
  const panel = $('#pm');
  if (!btn || !panel) return;
  const root = document.documentElement;
  let timer = 0;
  let openedAt = 0;
  const set = (open: boolean) => {
    clearTimeout(timer);
    if (open === root.classList.contains('pm-open')) return;
    if (open) openedAt = performance.now();
    root.classList.toggle('pm-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  const later = () => { clearTimeout(timer); timer = window.setTimeout(() => set(false), 260); };
  btn.addEventListener('click', () => set(!root.classList.contains('pm-open') || performance.now() - openedAt < 600));
  if (desktop) {
    const item = btn.parentElement!; // the "Projects" link and its arrow: hovering either opens the list
    item.addEventListener('pointerenter', () => { clearTimeout(timer); if (!root.classList.contains('pm-open')) timer = window.setTimeout(() => set(true), 120); });
    item.addEventListener('pointerleave', () => { if (!root.classList.contains('pm-open')) clearTimeout(timer); });
    header.addEventListener('pointerenter', () => { if (root.classList.contains('pm-open')) clearTimeout(timer); });
    header.addEventListener('pointerleave', later); // the panel sits inside the header, so this covers both
    $$('.nav-logo, .nav-links > a, .nav-end', header).forEach((el) => el.addEventListener('pointerenter', () => { if (root.classList.contains('pm-open')) set(false); else clearTimeout(timer); }));
  }
  $('.pm-scrim')?.addEventListener('click', () => set(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('pm-open')) { set(false); btn.focus(); } });
  header.addEventListener('focusout', (e) => { if (!header.contains(e.relatedTarget as Node)) set(false); });
  $$('a, button[data-enquire]', panel).forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('scroll', () => { if (root.classList.contains('pm-open') && !panel.matches(':hover')) set(false); }, { passive: true });
}

/** Projects page: status filters (also reachable as /projects/#ongoing, #ready, #completed, #upcoming), city filter and the "View" cursor. */
function projectFilters() {
  const bar = $('.px-bar');
  if (!bar) return;
  const buttons = $$<HTMLButtonElement>('.px-filter', bar);
  const cards = $$('.px-card');
  const sections = $$('[data-group-section]');
  const apply = (key: string, scroll: boolean) => {
    buttons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.filter === key)));
    const shown: HTMLElement[] = [];
    cards.forEach((c) => { const on = key === 'all' || c.dataset.group === key; c.hidden = !on; if (on) shown.push(c); });
    shown.forEach((c, i) => c.classList.toggle('is-right', i % 2 === 1));
    sections.forEach((s) => { s.hidden = key !== 'all' && !s.dataset.groupSection!.split(' ').includes(key); });
    if (!reduced) {
      gsap.fromTo(shown, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: OUT, stagger: 0.08, overwrite: true });
      const firstSection = sections.find((s) => !s.hidden);
      if (firstSection) gsap.fromTo(firstSection, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' });
    }
    ScrollTrigger.refresh();
    if (scroll) {
      const top = bar.getBoundingClientRect().top + scrollY;
      if (scrollY > top) { lenis ? lenis.scrollTo(top, { duration: 0.9 }) : scrollTo({ top, behavior: 'smooth' }); }
    }
  };
  buttons.forEach((b) => b.addEventListener('click', () => { apply(b.dataset.filter!, true); history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : `#${b.dataset.filter}`); }));
  const fromHash = () => {
    const key = location.hash.slice(1);
    if (buttons.some((b) => b.dataset.filter === key)) {
      apply(key, false);
      requestAnimationFrame(() => scrollTo({ top: bar.getBoundingClientRect().top + scrollY - 1 }));
    }
  };
  fromHash();
  addEventListener('hashchange', fromHash);

  const cityBtns = $$<HTMLButtonElement>('.px-city');
  const rows = $$('.px-list li');
  cityBtns.forEach((b) => b.addEventListener('click', () => {
    cityBtns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    const shown = rows.filter((r) => { const on = b.dataset.city === 'all' || r.dataset.city === b.dataset.city; r.hidden = !on; return on; });
    rows.forEach((r) => r.removeAttribute('data-fade'));
    gsap.set(shown, { opacity: 1, y: 0 });
    if (!reduced) gsap.fromTo(shown, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.7, ease: OUT, stagger: 0.025, overwrite: true });
    ScrollTrigger.refresh();
  }));

  const cursor = $('.px-cursor');
  if (cursor && desktop && !reduced) {
    const x = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3.out' });
    const y = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3.out' });
    cards.forEach((c) => {
      c.addEventListener('pointerenter', (e) => { gsap.set(cursor, { x: e.clientX, y: e.clientY }); cursor.classList.add('is-on'); });
      c.addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); });
      c.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    });
  }
}

/** Phones: a full-screen menu behind the round button. */
function menu() {
  const btn = $<HTMLButtonElement>('.nav-burger');
  const panel = $('#menu');
  if (!btn || !panel) return;
  const root = document.documentElement;
  const set = (open: boolean) => {
    panel.hidden = !open;
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    if (open) lenis?.stop(); else lenis?.start();
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(panel.hidden));
  $$('a', panel).forEach((a) => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
}

/** Resident films: a still with a play button; YouTube's player loads only when a film is opened. */
function players() {
  const buttons = $$<HTMLButtonElement>('[data-yt]');
  if (!buttons.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'player';
  dialog.innerHTML = '<button type="button">Close</button>';
  document.body.append(dialog);
  const close = () => dialog.close();
  dialog.querySelector('button')!.addEventListener('click', close);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  dialog.addEventListener('close', () => { dialog.querySelector('iframe')?.remove(); dialog.querySelector('.player-out')?.remove(); lenis?.start(); });
  buttons.forEach((btn) => btn.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube refuses to play embeds that send no referrer
    frame.allowFullscreen = true;
    frame.title = (btn.getAttribute('aria-label') || 'Film').replace('Play film: ', '');
    const out = document.createElement('a');
    out.className = 'player-out';
    out.href = `https://www.youtube.com/watch?v=${btn.dataset.yt}`;
    out.target = '_blank';
    out.rel = 'noopener';
    out.textContent = 'Not playing? Watch on YouTube';
    dialog.append(frame, out);
    lenis?.stop();
    dialog.showModal();
  }));
}

/** Residents' films: next and back move the row by one screenful. */
function filmRow() {
  const row = $('[data-films]');
  if (!row) return;
  const step = (dir: number) => row.scrollBy({ left: dir * Math.max(row.clientWidth * 0.8, 280), behavior: reduced ? 'auto' : 'smooth' });
  $$('[data-films-next]').forEach((b) => b.addEventListener('click', () => step(1)));
  $$('[data-films-prev]').forEach((b) => b.addEventListener('click', () => step(-1)));
}

/** Enquiry form: opens from any [data-enquire] button; shows a thank-you and sends nothing (design concept). */
function enquire() {
  const dialog = $<HTMLDialogElement>('dialog.enquire');
  if (!dialog) return;
  const form = $<HTMLFormElement>('.enquire-form', dialog)!;
  const done = $('.enquire-done', dialog)!;
  $$('[data-enquire]').forEach((btn) => btn.addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    done.hidden = true;
    const project = btn.dataset.project;
    if (project) (form.elements.namedItem('project') as HTMLSelectElement).value = project;
    // Brochure buttons use the same form; after it is filled in, the download appears.
    const brochure = btn.dataset.brochure;
    dialog.dataset.brochure = brochure || '';
    $('[data-enq-label]', dialog)!.textContent = brochure ? 'Brochure' : 'Enquire';
    $('[data-enq-title]', dialog)!.innerHTML = brochure ? 'Get the <em>brochure.</em>' : 'Plan a <em>visit.</em>';
    $('[data-enq-submit]', dialog)!.textContent = brochure ? 'Get the brochure' : 'Send';
    const via = btn.dataset.via === 'call' ? 'a call' : 'WhatsApp';
    (form.querySelector(`input[name="via"][value="${via}"]`) as HTMLInputElement).checked = true;
    lenis?.stop();
    dialog.showModal();
  }));
  $$('[data-close]', dialog).forEach((b) => b.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => lenis?.start());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.namedItem('name') as HTMLInputElement;
    const phone = form.elements.namedItem('phone') as HTMLInputElement;
    let ok = true;
    for (const input of [name, phone]) {
      const valid = input.value.trim() !== '' && input.checkValidity();
      input.setAttribute('aria-invalid', String(!valid));
      if (!valid && ok) { input.focus(); ok = false; }
    }
    const consent = form.elements.namedItem('consent') as HTMLInputElement;
    consent.setAttribute('aria-invalid', String(!consent.checked));
    if (!consent.checked && ok) { consent.focus(); ok = false; }
    if (!ok) return;
    const data = new FormData(form);
    const first = String(data.get('name')).trim().split(' ')[0];
    const project = String(data.get('project')).split(',')[0];
    const brochure = dialog.dataset.brochure;
    const link = $<HTMLAnchorElement>('[data-enq-download]', dialog)!;
    link.hidden = !brochure;
    if (brochure) link.href = brochure;
    $('.enquire-done-text', dialog)!.textContent = brochure
      ? `Thanks, ${first}. Your ${project} brochure is ready below. Our team will also reach you on ${data.get('via')} with prices and visit slots.`
      : `Thanks, ${first}. Someone from the ${project} team will reach you on ${data.get('via')} shortly.`;
    form.hidden = true;
    done.hidden = false;
  });
}

/** The opening sequence itself is CSS (see the page styles), so it never waits for this file. Here we only tidy up after it. */
function intro() {
  const loader = $('.loader');
  try { sessionStorage.setItem('pk-seen', '1'); } catch { /* private mode */ }
  if (!loader || getComputedStyle(loader).display === 'none') return;
  const done = () => loader.remove();
  loader.addEventListener('animationend', (e) => { if (e.animationName === 'lift') done(); });
  setTimeout(done, 2500);
}

/** The white page rises over the pinned film; meanwhile the film pushes in and the headline drifts away. */
function heroScroll() {
  if (!$('.hero-stage')) return;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero-stage', start: 'top top', end: 'center top', scrub: true } })
    .to('.hero-frame', { scale: 1.12 }, 0)
    .to('.hero-center', { yPercent: -26, opacity: 0, duration: 0.6 }, 0)
    .to('.hero-cue', { opacity: 0, duration: 0.2 }, 0)
    .to('.hero-dim', { opacity: 0.55 }, 0);
}

/** Project pages: the project name is sized to fill the width exactly. */
function fitName() {
  const el = $('.ph-name');
  if (!el) return;
  const fit = () => {
    el.style.fontSize = '';
    const chars = $$('.ch', el);
    const used = chars.reduce((w, c) => w + c.getBoundingClientRect().width, 0);
    const size = parseFloat(getComputedStyle(el).fontSize);
    const max = innerHeight * 0.2 / 0.8; // never taller than a fifth of the screen, so the picture always has room
    el.style.fontSize = `${Math.min(size * (el.clientWidth / used) * 0.985, max)}px`;
  };
  fit();
  addEventListener('resize', fit);
}

/**
 * Project pages: the film fills the whole hero from the start but is seen through a window (a clip) the size of the frame slot.
 * Scrolling opens the window to the full screen, so more of the same film is uncovered; nothing is ever stretched.
 */
function projectHero() {
  const slot = $('.ph-frame');
  const win = $('.ph-window');
  const hero = $('.ph');
  if (!slot || !win || !hero) return;
  let open = 0;
  const draw = () => {
    const h = hero.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    const k = 1 - open;
    const radius = parseFloat(getComputedStyle(slot).borderTopLeftRadius) || 16;
    win.style.clipPath = `inset(${(r.top - h.top) * k}px ${(h.right - r.right) * k}px ${(h.bottom - r.bottom) * k}px ${(r.left - h.left) * k}px round ${radius * k}px)`;
  };
  draw();
  document.fonts.ready.then(() => requestAnimationFrame(draw)); // the name is resized once fonts load, which moves the slot
  addEventListener('resize', draw);
  new ResizeObserver(() => draw()).observe(slot);
  if (reduced) return;
  const ease = gsap.parseEase('power2.inOut');
  const media = $('.ph-media', win);
  ScrollTrigger.create({
    trigger: '.ph-stage', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (st) => {
      open = ease(st.progress);
      draw();
      if (media) gsap.set(media, { scale: 1.06 - 0.06 * open }); // a gentle settle while it opens
    },
  });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.ph-stage', start: 'top top', end: 'bottom bottom', scrub: true } })
    .to('.ph-name', { yPercent: -40, opacity: 0, duration: 0.5 }, 0)
    .to('.ph-top, .ph-foot', { opacity: 0, duration: 0.3 }, 0);
}

/** Project gallery: next/back buttons, thumbnails, arrow keys and swipe; each picture is uncovered in the direction of travel. */
function gallery() {
  $$('[data-gallery]').forEach((root) => {
    const slides = $$('.gl-slide', root);
    const thumbs = $$<HTMLButtonElement>('.gl-thumb', root);
    const now = $('[data-gl-now]', root);
    const caption = $('[data-gl-caption]', root);
    const bar = $('[data-gl-progress]', root);
    const titles = slides.map((s) => (s.getAttribute('aria-label') || '').replace(/^\d+ of \d+: /, ''));
    let at = 0;
    let tl: gsap.core.Timeline | null = null;
    let swiped = 0;
    const go = (to: number, dir = to > at ? 1 : -1) => {
      to = (to + slides.length) % slides.length;
      if (to === at) return;
      tl?.progress(1); // finish the running change at once, then start this one
      const from = slides[at];
      const next = slides[to];
      at = to;
      slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== to)));
      thumbs.forEach((t, i) => { t.classList.toggle('is-active', i === to); t.setAttribute('aria-selected', String(i === to)); });
      const strip = thumbs[to]?.parentElement;
      if (strip && thumbs[to]) strip.scrollTo({ left: thumbs[to].offsetLeft - strip.clientWidth / 2 + thumbs[to].clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
      if (now) now.textContent = String(to + 1).padStart(2, '0');
      if (caption) caption.textContent = titles[to];
      bar?.style.setProperty('--p', String((to + 1) / slides.length));
      if (reduced) { from.classList.remove('is-active'); next.classList.add('is-active'); return; }
      next.classList.add('is-active', 'is-entering');
      const img = $('img', next);
      tl = gsap.timeline({ onComplete: () => { from.classList.remove('is-active'); next.classList.remove('is-entering'); gsap.set(next, { clearProps: 'clipPath' }); tl = null; } })
        .fromTo(next, { clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'expo.inOut' }, 0)
        .fromTo(img, { scale: 1.18, xPercent: dir * 6 }, { scale: 1, xPercent: 0, duration: 1.5, ease: 'expo.out' }, 0.1)
        .to($('img', from), { xPercent: -dir * 8, duration: 1.05, ease: 'expo.inOut' }, 0)
        .set($('img', from), { xPercent: 0 });
    };
    const recent = () => performance.now() - swiped < 400;
    $$('[data-gl-next]', root).forEach((b) => b.addEventListener('click', () => { if (!recent()) go(at + 1, 1); }));
    $$('[data-gl-prev]', root).forEach((b) => b.addEventListener('click', () => { if (!recent()) go(at - 1, -1); }));
    thumbs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.glGo))));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1, -1); }
    });
    const stage = $('.gl-stage', root);
    let x0 = 0;
    stage?.addEventListener('pointerdown', (e) => { x0 = e.clientX; }, { passive: true });
    stage?.addEventListener('pointerup', (e) => { const dx = e.clientX - x0; if (Math.abs(dx) > 50) { swiped = performance.now(); go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } }, { passive: true });
  });
}

/** Tabs (amenities): click, arrow keys, or just hover with a mouse. */
function tabs() {
  $$('[data-tabs]').forEach((root) => {
    const list = $$<HTMLButtonElement>('[role="tab"]', root);
    const panels = $$('[role="tabpanel"]', root);
    const show = (i: number, focus = false) => {
      list.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panels.forEach((p, j) => p.classList.toggle('is-active', i === j));
      if (focus) list[i].focus();
    };
    list.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      if (desktop && (t.classList.contains('pa-tab') || t.classList.contains('hs-tab'))) t.addEventListener('pointerenter', () => show(i));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); show((i + d + list.length) % list.length, true); }
      });
    });
  });
}

/** Headings rise line by line from behind a mask. */
function headings() {
  $$('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'sl', autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 108, duration: 1.5, ease: OUT, stagger: 0.11,
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      }),
    });
  });
}

/** Small things fade up together, in the order they appear. */
function fades() {
  ScrollTrigger.batch($$('[data-fade]'), {
    start: 'top 90%', once: true,
    onEnter: (batch) => gsap.fromTo(batch, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.4, ease: OUT, stagger: 0.1, overwrite: true }),
  });
}

/** The statement brightens word by word as it is read. */
function lightUp() {
  $$('[data-lightup]').forEach((el) => {
    const split = SplitText.create(el, { type: 'words', wordsClass: 'w' });
    gsap.fromTo(split.words, { opacity: 0.14 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: true },
    });
  });
}

/** Numbers count up once; their final width is reserved so nothing around them moves. */
function counters() {
  $$('[data-count]').forEach((el) => {
    const raw = el.dataset.count || '0';
    const target = parseFloat(raw);
    const decimals = raw.split('.')[1]?.length || 0;
    const fmt = (v: number) => v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    el.textContent = fmt(target);
    el.style.minWidth = `${Math.ceil(el.getBoundingClientRect().width)}px`;
    const state = { v: 0 };
    el.textContent = fmt(0);
    gsap.to(state, {
      v: target, duration: 2.4, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => { el.textContent = fmt(state.v); },
    });
  });
}

/**
 * Pictures are uncovered from the bottom edge upwards while settling from a slight zoom.
 * Done with two opposite slides (frame down, picture up) so it is pure transform: no repainting.
 */
function unveils() {
  $$('[data-unveil]').forEach((frame) => {
    const inner = frame.firstElementChild as HTMLElement | null;
    const media = inner?.querySelector('img');
    if (!inner || !media) return;
    gsap.timeline({ defaults: { duration: 1.6, ease: INOUT }, scrollTrigger: { trigger: frame.parentElement, start: 'top 80%', once: true } })
      .fromTo(frame, { yPercent: 101 }, { yPercent: 0 }, 0)
      .fromTo(inner, { yPercent: -101 }, { yPercent: 0 }, 0)
      .fromTo(media, { scale: 1.3 }, { scale: 1, duration: 2.2, ease: OUT }, 0.25);
  });
}

/** Layers drift at different speeds to give depth. */
function parallax() {
  $$('[data-speed]').forEach((el) => {
    const amount = Number(el.dataset.speed || 10);
    gsap.fromTo(el, { yPercent: amount }, {
      yPercent: -amount, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/** Communities: on desktop the page holds still and the row travels sideways as you scroll; phones swipe it natively. */
function rail() {
  const section = $('.rail');
  const track = section && $('.rail-track', section);
  if (!section || !track) return;
  if (section.hasAttribute('data-manual')) {
    const view = $('.rail-view', section)!;
    const bar = $('.rail-progress i', section);
    const step = (dir: number) => view.scrollBy({ left: dir * Math.max(view.clientWidth * 0.8, 280), behavior: reduced ? 'auto' : 'smooth' });
    $$('[data-rail-next]', section).forEach((b) => b.addEventListener('click', () => step(1)));
    $$('[data-rail-prev]', section).forEach((b) => b.addEventListener('click', () => step(-1)));
    const sync = () => bar && gsap.set(bar, { scaleX: Math.max(0.06, (view.scrollLeft + view.clientWidth) / view.scrollWidth) });
    view.addEventListener('scroll', sync, { passive: true });
    sync();
    return;
  }
  gsap.matchMedia().add('(min-width: 900px) and (hover: hover) and (pointer: fine)', () => {
    section.classList.add('is-pinned');
    const bar = $('.rail-progress i', section);
    const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (st) => bar && gsap.set(bar, { scaleX: st.progress }),
      },
    });
    // Each picture slides a little inside its own frame as it crosses the screen.
    $$('.card-media img', track).forEach((img) => gsap.fromTo(img, { xPercent: -6 }, {
      xPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.closest('.card'), containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
    }));
    return () => section.classList.remove('is-pinned');
  });
}

/** A line of large type that never stops, and speeds up or reverses with your scroll. */
function marquees() {
  $$('[data-marquee]').forEach((el) => {
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    const loop = gsap.to(inner, { xPercent: -50, ease: 'none', duration: 34, repeat: -1 }).totalTime(3400).pause();
    let dir = 1, boost = 0;
    const tick = () => { boost *= 0.93; loop.timeScale(dir * (1 + boost)); };
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onUpdate: (st) => { const v = st.getVelocity(); if (Math.abs(v) > 20) dir = v < 0 ? -1 : 1; boost = Math.min(Math.abs(v) / 350, 6); },
      onToggle: (st) => { if (st.isActive) { loop.play(); gsap.ticker.add(tick); } else { loop.pause(); gsap.ticker.remove(tick); } },
    });
  });
}

/** The closing wordmark rises letter by letter. */
function wordmark() {
  const el = $('.mega');
  if (!el) return;
  gsap.from($$('.ch', el), { yPercent: 105, duration: 1.7, ease: OUT, stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
}

/** Buttons lean gently towards the pointer. */
function magnetic() {
  if (!desktop) return;
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.28);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

export function initMotion() {
  nav();
  players();
  enquire();
  tabs();
  filmRow();
  gallery();
  projectHero();
  projectFilters();
  document.fonts.ready.then(fitName);
  if (reduced) return;
  setTimeout(films, 400); // shortly after first paint; not tied to the page's load event, which one stalled request can hold up
  smoothScroll();
  document.fonts.ready.then(() => {
    (window as any).__motionReady = true;
    intro();
    heroScroll();
    headings();
    fades();
    lightUp();
    counters();
    unveils();
    parallax();
    rail();
    marquees();
    wordmark();
    magnetic();
    ScrollTrigger.refresh();
  });
}
