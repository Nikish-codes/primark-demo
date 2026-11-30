/**
 * Primark site assistant (demo).
 * Understands plain questions about the projects and answers from /assistant.json, which is compiled
 * from the same data the pages use. Guided flows: find my home, compare, EMI, site visit, call-back.
 * Everything runs in the browser; bookings show a confirmation only and are not sent anywhere.
 */

type Item = { place: string; time?: string };
interface Proj {
  slug: string; name: string; place: string; status: string; rera: string; accent: string; img: string;
  statement: string; location?: string; land?: string; build?: string; homes?: string; layouts?: string; sizes?: string;
  price?: string; completion?: string; approval?: string; offer?: string;
  types: { type: string; area: string; note: string }[];
  highs: { big: string; text: string }[];
  amenities: { group: string; items: string[] }[];
  near: { group: string; items: Item[] }[];
  specs: { group: string; items: string[] }[];
  units?: { flat: string; facing: string; type: string; carpet: string; saleable: string; block?: string }[];
  plans: number; brochure?: string; address?: string; map?: string; trust?: string;
}
interface Upcoming {
  slug: string; name: string; place: string; status: string; img: string; address: string; layouts: string; sizes: string;
  build: string; statement: string; views: [string, string][]; amenities: string[]; near: string[];
}
interface KB {
  projects: Proj[]; upcoming: Upcoming;
  company: { since: number; delivered: number; deliveredSqft: number; cities: string[]; recent: { name: string; place: string; city: string; year: number }[]; phone: string; tel: string; whatsapp: string; office: string; officeMap: string };
}
type Chip = { label: string; say?: string };
type Msg = { who: 'bot' | 'me'; html: string };
type Flow =
  | { kind: 'find'; step: 'bhk' | 'when' | 'side'; bhk?: string; when?: string }
  | { kind: 'compare'; first?: string }
  | { kind: 'visit'; step: 'project' | 'day' | 'time' | 'name' | 'phone' | 'confirm'; slug?: string; day?: string; time?: string; name?: string; phone?: string }
  | { kind: 'call'; step: 'name' | 'phone' | 'when' | 'confirm'; slug?: string; name?: string; phone?: string; when?: string };

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9.₹\s-]/g, ' ').replace(/\s+/g, ' ').trim();
const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
const inr = (n: number) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(n >= 1e8 ? 1 : 2).replace(/\.?0+$/, '')} Cr` : `₹${(n / 1e5).toFixed(1).replace(/\.0$/, '')} L`);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let kb: KB;
let loading: Promise<KB> | null = null;
let root: HTMLElement, panel: HTMLElement, log: HTMLElement, chipsEl: HTMLElement, input: HTMLInputElement, launch: HTMLButtonElement;
let base = '/';
let src = '/assistant.json';
let state: { msgs: Msg[]; last?: string; flow?: Flow; greeted?: boolean } = { msgs: [] };
let queue = Promise.resolve();
let pageSlug: string | undefined;

const url = (slug: string) => `${base}projects/${slug}/`;
const wa = (text: string) => `https://wa.me/${kb.company.whatsapp}?text=${encodeURIComponent(text)}`;
const proj = (slug?: string) => kb.projects.find((p) => p.slug === slug);
const nameOf = (slug?: string) => (slug === kb.upcoming.slug ? kb.upcoming.name : proj(slug)?.name ?? '');

// ---------------------------------------------------------------- persistence
/**
 * Concept-preview switch. While true, the assistant only says that answers are not connected yet;
 * set it to false to turn on the full answering, comparison, EMI and booking flows below.
 */
const PREVIEW = true;
const PREVIEW_REPLY = '<p>This is a concept preview. Answers aren’t connected yet.</p><p><small>On the live site, I’ll answer questions about prices, floor plans, amenities and site visits.</small></p>';
const KEY = PREVIEW ? 'pk-as-preview' : 'pk-as';

const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ msgs: state.msgs.slice(-60), last: state.last, greeted: state.greeted })); } catch {} };
const restore = () => { try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s) state = { ...s, flow: undefined }; } catch {} };

// ---------------------------------------------------------------- rendering
function append(m: Msg, animate = true) {
  const el = document.createElement('div');
  el.className = `as-msg as-${m.who}${animate && !reduce ? ' as-in' : ''}`;
  el.innerHTML = m.who === 'me' ? `<p>${m.html}</p>` : m.html;
  log.appendChild(el);
  scrollDown();
}
const scrollDown = () => requestAnimationFrame(() => log.scrollTo({ top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }));

function me(text: string) {
  const m: Msg = { who: 'me', html: esc(text) };
  state.msgs.push(m); append(m); save();
}

/** Queue a bot reply with a short typing pause, then show its suggestion chips. */
function bot(html: string | string[], chips?: Chip[]) {
  const parts = Array.isArray(html) ? html : [html];
  setChips([]);
  for (const part of parts) {
    queue = queue.then(() => new Promise<void>((done) => {
      const typing = document.createElement('div');
      typing.className = 'as-msg as-bot as-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      log.appendChild(typing); scrollDown();
      const text = part.replace(/<[^>]+>/g, '');
      const wait = reduce ? 120 : Math.min(950, 320 + text.length * 2.2);
      setTimeout(() => {
        typing.remove();
        const m: Msg = { who: 'bot', html: part };
        state.msgs.push(m); append(m); save();
        done();
      }, wait);
    }));
  }
  queue = queue.then(() => setChips(chips ?? defaultChips()));
}

function setChips(chips: Chip[]) {
  chipsEl.innerHTML = chips.map((c, i) => `<button type="button" class="as-chip" style="--i:${i}" data-say="${esc(c.say ?? c.label)}">${esc(c.label)}</button>`).join('');
  chipsEl.hidden = !chips.length;
}

const p = (s: string) => `<p>${s}</p>`;
const link = (href: string, text: string, ext = false) => `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
const btns = (...b: string[]) => `<div class="as-acts">${b.join('')}</div>`;
const btnLink = (href: string, text: string, ext = false, solid = false) => `<a class="as-btn${solid ? ' solid' : ''}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
const btnSay = (say: string, text: string, solid = false) => `<button type="button" class="as-btn${solid ? ' solid' : ''}" data-say="${esc(say)}">${text}</button>`;
const list = (items: string[]) => `<ul class="as-list">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const facts = (rows: [string, string | undefined][]) => `<dl class="as-facts">${rows.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v!)}</dd></div>`).join('')}</dl>`;

function card(slug: string, reasons: string[] = []) {
  const up = slug === kb.upcoming.slug;
  const x = up ? kb.upcoming : proj(slug)!;
  const line = up ? `${x.layouts} · ${x.sizes}` : `${(x as Proj).layouts} · ${(x as Proj).sizes}`;
  return `<article class="as-card" style="--accent:${up ? '#7bbbde' : (x as Proj).accent}">
    <a class="as-card-img" href="${url(slug)}" tabindex="-1" aria-hidden="true"><img src="${x.img}" alt="" loading="lazy" decoding="async" /></a>
    <div class="as-card-body">
      <p class="as-tag"><i></i>${esc(x.status)} · ${esc(x.place)}</p>
      <h3>${esc(x.name)}</h3>
      <p class="as-card-line">${esc(line)}</p>
      ${reasons.length ? `<ul class="as-why">${reasons.map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}
      ${btns(btnLink(url(slug), 'View project'), up ? btnSay('Register for Marvel of Miyapur 3.0', 'Get priority access', true) : btnSay(`Book a visit to ${x.name}`, 'Book a visit', true))}
    </div>
  </article>`;
}
const cards = (slugs: string[], reasons?: Record<string, string[]>) => `<div class="as-cards${slugs.length > 1 ? ' is-row' : ''}">${slugs.map((s) => card(s, reasons?.[s])).join('')}</div>`;

// ---------------------------------------------------------------- understanding
const ALIASES: [RegExp, string][] = [
  [/inspira/, 'inspira'],
  [/north ?wave/, 'northwave'],
  [/eco ?nest/, 'econest'],
  [/de ?stature|destature|\bstature/, 'destature'],
  [/\banu\b|50 ?west|fifty west/, 'anu-50-west'],
  [/marvel|miyapur 3|\b3\.0\b|upcoming|pre ?launch|coming soon|next project/, 'marvel-of-miyapur-3'],
];
function named(t: string) {
  const hits = ALIASES.map(([rx, slug]) => ({ slug, at: t.search(rx) })).filter((h) => h.at >= 0).sort((a, b) => a.at - b.at);
  return [...new Set(hits.map((h) => h.slug))];
}
const AREAS: [RegExp, string, string[]][] = [
  [/miyapur/, 'Miyapur', ['inspira', 'marvel-of-miyapur-3']],
  [/kondapur/, 'Kondapur', ['anu-50-west']],
  [/kompally|gundlapochampally/, 'Kompally', ['econest']],
  [/bahadurpally|bachupally/, 'Bahadurpally', ['northwave', 'destature']],
];

const AMENITY: [string, RegExp][] = [
  ['Swimming pool', /pool|swim/], ['Gym', /\bgym|fitness/], ['Spa', /\bspa\b/], ['Yoga', /yoga/], ['Theatre', /theat|cinema|movie/],
  ['Badminton', /badminton/], ['Squash', /squash/], ['Tennis', /tennis/], ['Basketball', /basketball/], ['Cricket', /cricket/],
  ['Skating', /skat/], ['Cycling', /cycl/], ['Pet park', /\bpets?\b|dog/], ['Library', /librar/], ['Guest rooms', /guest/],
  ['Supermarket', /supermarket|grocer/], ['Co-working', /co.?work|work from home|wfh|business cent/], ['Play areas', /\bkids?\b|child|play area|toddler|playground/],
  ['Temple', /temple/], ['Mini golf', /golf/], ['Climbing wall', /climb/], ['Banquet hall', /banquet|party hall|function hall|multipurpose hall/],
  ['Jogging track', /jog|walking track|running/], ['Senior citizens', /senior|elder/], ['Indoor games', /indoor games|games room|billiard|snooker|arcade/],
  ['Cafeteria', /cafe/], ['Squash', /squash/], ['Amphitheatre', /amphi/], ['Clubhouse', /club ?house|club ivory|club ryse/],
];

const PLACES: [RegExp, RegExp][] = [
  [/hitec|hi.?tech|cyber/, /hitec/i], [/metro/, /metro/i], [/gachibowli/, /gachibowli/i], [/financial district|nanakramguda/, /financial/i],
  [/\borr\b|outer ring|ring road/, /ring road/i], [/railway|train|station/, /railway|station/i], [/ikea/, /ikea/i], [/dmart|d mart/, /dmart|d-mart/i],
  [/mindspace|raheja/, /mindspace|raheja/i], [/kims/, /kims/i], [/oakridge/, /oakridge/i], [/\bdps\b|delhi public/, /delhi public/i], [/nh ?44|highway/, /highway/i],
];
const PLACE_GROUPS: [RegExp, RegExp][] = [
  [/school|college|universit|education|study/, /school|college/i], [/hospital|medical|clinic|doctor|health/, /hospital/i],
  [/mall|shop|grocery|market/, /shop/i], [/office|work|it park|tech park|job|commute/, /work/i], [/transport|getting around|connect|road|bus/, /getting around/i],
];

const SPECS: [RegExp, RegExp][] = [
  [/floor(ing)?\b|tiles?|marble|vitrified/, /tile|floor|stone/i], [/lift|elevator/, /lift/i], [/power|backup|generator|\bdg\b|electricity cut/, /backup|DG/i],
  [/water|bore|softening/, /water/i], [/security|cctv|camera|safe|gate/, /secur|camera|surveil|RFID|boom/i], [/kitchen|chimney|sink|platform/, /kitchen|chimney|sink|platform/i],
  [/door|window/, /door|window/i], [/electric|switch|wiring|ac point|air.?con/, /switch|wiring|AC|electric/i], [/\bgas\b|lpg|png|piped/, /gas|LPG|PNG/i],
  [/fire|sprinkler/, /fire|sprinkler/i], [/structure|rcc|earthquake|seismic|brick|quality|construction|mivan|build quality/, /RCC|brick|seismic|structure/i],
  [/paint|wall finish|putty/, /paint|emulsion|putty/i], [/bath|toilet|wc|geyser|sanitary/, /WC|toilet|bath|geyser|sanitary/i], [/sewage|stp/, /sewage/i],
];

const has = (t: string, rx: RegExp) => rx.test(t);
const bhkOf = (t: string) => t.match(/\b(2\.5|2|3)\s*(bhk|bed|bedroom)/)?.[1] ?? (/\b(two|double) ?(bhk|bed)/.test(t) ? '2' : /\b(three|triple) ?(bhk|bed)/.test(t) ? '3' : undefined);
function budgetOf(t: string) {
  const m = t.match(/(\d+(?:\.\d+)?)\s*(l|lakhs?|lacs?|lakh|cr|crores?)\b/);
  if (!m) return undefined;
  return Number(m[1]) * (m[2].startsWith('c') ? 1e7 : 1e5);
}
const layoutsOf = (x: Proj | Upcoming) => (x.layouts ?? '').match(/\d(?:\.\d)?/g) ?? [];
const minsTo = (x: Proj, rx: RegExp) => x.near.flatMap((g) => g.items).find((i) => rx.test(i.place));

// Northwave publishes a per-sq-ft price, so its homes can be estimated from the unit table.
function priceRanges(x: Proj) {
  const rate = x.price?.match(/₹\s?([\d,]+)\s*per sq/)?.[1];
  if (!rate || !x.units) return undefined;
  const r = num(rate);
  const by: Record<string, number[]> = {};
  x.units.forEach((u) => (by[u.type] ??= []).push(num(u.saleable)));
  return { rate: r, rows: Object.entries(by).sort().map(([type, s]) => ({ type, min: Math.min(...s), max: Math.max(...s), lo: Math.min(...s) * r, hi: Math.max(...s) * r })) };
}
function fromPrice(x: Proj) {
  const pr = priceRanges(x);
  if (pr) return Math.min(...pr.rows.map((r) => r.lo));
  const b = x.price?.match(/₹\s?([\d.]+)/);
  return b ? Number(b[1]) * (/cr/i.test(x.price!) ? 1e7 : 1e5) : undefined;
}

// ---------------------------------------------------------------- default chips
function defaultChips(): Chip[] {
  if (PREVIEW) return [];
  const s = state.last;
  if (s && s !== kb.upcoming.slug && proj(s)) {
    const n = proj(s)!.name;
    return [{ label: `Prices at ${n}` }, { label: `What’s near ${n}` }, { label: `${n} amenities` }, { label: `Book a visit to ${n}` }, { label: `Compare ${n} with…`, say: `Compare ${n}` }, { label: 'Find my home' }];
  }
  return [{ label: 'Find my home' }, { label: 'See all projects' }, { label: 'Prices & offers' }, { label: 'Book a site visit' }, { label: 'EMI calculator' }, { label: 'Talk to a person' }];
}
const projectChips = (prefix: string, opts: { upcoming?: boolean; except?: string } = {}) =>
  [...kb.projects.map((x) => x.slug), ...(opts.upcoming ? [kb.upcoming.slug] : [])].filter((s) => s !== opts.except).map((s) => ({ label: nameOf(s), say: `${prefix}${nameOf(s)}` }));

// ---------------------------------------------------------------- answers
function greet() {
  if (PREVIEW) return bot([p('Hi! I’m Primark’s assistant.'), PREVIEW_REPLY + '<p><small>Type a question to see how it will look.</small></p>'], []);
  const here = pageSlug && (proj(pageSlug) || pageSlug === kb.upcoming.slug) ? pageSlug : undefined;
  if (here) {
    state.last = here;
    bot([p(`Hi! I’m Primark’s assistant. You’re looking at <strong>${esc(nameOf(here))}</strong>.`), p('Ask me about prices, sizes, amenities, what’s nearby, or book a visit. I answer straight away.')],
      here === kb.upcoming.slug ? [{ label: 'What is Marvel of Miyapur 3.0?' }, { label: 'Home sizes' , say: 'Marvel sizes' }, { label: 'Get priority access', say: 'Register for Marvel of Miyapur 3.0' }, { label: 'See ready homes', say: 'Ready to move homes' }] : undefined);
  } else {
    bot([p('Hi! I’m Primark’s assistant.'), p('I can help you find the right home, compare projects, check prices and offers, work out an EMI or book a site visit.')]);
  }
}

function overview(slug: string) {
  state.last = slug;
  if (slug === kb.upcoming.slug) return upcoming();
  const x = proj(slug)!;
  bot([cards([slug]), p(esc(x.statement)) + facts([['Where', x.location], ['Land', x.land], ['Buildings', x.build], ['Homes', x.homes], ['Price', x.price], ['Offer', x.offer], ['RERA', x.rera]])]);
}

function upcoming() {
  const u = kb.upcoming;
  state.last = u.slug;
  bot([cards([u.slug]),
    p(`${esc(u.statement)} It’s in <strong>pre-launch</strong>: prices and the launch date go to registered buyers first.`) +
    facts([['Homes', u.layouts], ['Sizes', u.sizes], ['Layout', u.build], ['Where', u.address]]) +
    p('Four home types, named for their outlook:') + list(u.views.map(([v, s]) => `<strong>${esc(v)}</strong> · ${s} sq ft`))],
  [{ label: 'Get priority access', say: 'Register for Marvel of Miyapur 3.0' }, { label: 'What’s near it?', say: 'What is near Marvel of Miyapur 3.0' }, { label: 'See floor plans', say: 'Marvel floor plans' }, { label: 'Ready to move homes' }]);
}

function allProjects(filter?: (x: Proj) => boolean, title = 'Here are Primark’s current communities:') {
  const list = kb.projects.filter(filter ?? (() => true)).map((x) => x.slug);
  const withUp = filter ? list : [...list, kb.upcoming.slug];
  bot([p(title), cards(withUp)], [{ label: 'Find my home' }, { label: 'Compare projects' }, { label: 'Prices & offers' }, { label: 'Book a site visit' }]);
}

function prices(slugs: string[]) {
  if (slugs.length === 1 && slugs[0] === kb.upcoming.slug) {
    return bot(p('Prices for Marvel of Miyapur 3.0 aren’t announced yet. It’s in pre-launch, so registered buyers hear the launch prices first.'), [{ label: 'Get priority access', say: 'Register for Marvel of Miyapur 3.0' }, { label: 'Prices & offers' }]);
  }
  const targets = (slugs.length ? slugs : kb.projects.map((x) => x.slug)).filter((s) => proj(s));
  const out: string[] = [];
  for (const s of targets) {
    const x = proj(s)!;
    const pr = priceRanges(x);
    if (pr) {
      out.push(`<div class="as-block"><h4>${esc(x.name)}</h4>${p(`From <strong>₹${pr.rate.toLocaleString('en-IN')} per sq ft</strong>. Base price by home type:`)}
        <table class="as-table"><thead><tr><th>Type</th><th>Size (sq ft)</th><th>Base price</th></tr></thead><tbody>${pr.rows.map((r) => `<tr><td>${r.type}</td><td>${r.min === r.max ? r.min.toLocaleString('en-IN') : `${r.min.toLocaleString('en-IN')}–${r.max.toLocaleString('en-IN')}`}</td><td>${r.lo === r.hi ? inr(r.lo) : `${inr(r.lo)} – ${inr(r.hi)}`}</td></tr>`).join('')}</tbody></table>
        ${x.offer ? p(`<span class="as-offer">${esc(x.offer)}</span>`) : ''}</div>`);
    } else if (x.price) {
      out.push(`<div class="as-block"><h4>${esc(x.name)}</h4>${p(`Budget <strong>${esc(x.price)}</strong> for ${esc(x.layouts ?? '')} homes of ${esc(x.sizes ?? '')}.`)}${x.offer ? p(`<span class="as-offer">${esc(x.offer)}</span>`) : ''}</div>`);
    } else {
      out.push(`<div class="as-block"><h4>${esc(x.name)}</h4>${p(`Price on request: it depends on the floor, facing and size (${esc(x.sizes ?? '')}).`)}${x.offer ? p(`<span class="as-offer">${esc(x.offer)}</span>`) : ''}</div>`);
    }
  }
  out.push(p('<small>Base prices exclude GST, registration and other charges. Offers carry T&amp;C.</small>'));
  const one = targets.length === 1 ? proj(targets[0])! : undefined;
  if (one) state.last = one.slug;
  bot([out.join('')], one
    ? [{ label: `EMI for ${one.name}` }, { label: `Get the exact price`, say: `Request a call about ${one.name}` }, { label: `Book a visit to ${one.name}` }, { label: 'Compare projects' }]
    : [{ label: 'Find my home' }, { label: 'EMI calculator' }, { label: 'Talk to a person' }]);
}

function offers() {
  const rows = kb.projects.filter((x) => x.offer).map((x) => `<strong>${link(url(x.slug), esc(x.name))}</strong> · ${esc(x.offer!)}`);
  bot(p('Current offers:') + list(rows) + p('<small>Offers are limited-period and carry T&amp;C. The sales team confirms what applies to your home.</small>'), [{ label: 'Prices & offers', say: 'Prices' }, { label: 'Book a site visit' }, { label: 'Talk to a person' }]);
}

function rera(slugs: string[]) {
  const targets = slugs.length ? slugs : kb.projects.map((x) => x.slug);
  const rows = targets.map((s) => {
    if (s === kb.upcoming.slug) return `<strong>${esc(kb.upcoming.name)}</strong> · pre-launch; RERA details will be shared at launch`;
    const x = proj(s)!;
    return `<strong>${esc(x.name)}</strong> · RERA ${esc(x.rera)}${x.approval ? ` · ${esc(x.approval)} approved` : ''}${x.trust ? ` · ${esc(x.trust)}` : ''}`;
  });
  bot(p('Registration details:') + list(rows) + p(`You can check any number on the ${link('https://rera.telangana.gov.in/', 'Telangana RERA website', true)}.`));
}

function status(slugs: string[], t: string) {
  if (!slugs.length) {
    const ready = kb.projects.filter((x) => x.status === 'Ready to move');
    if (/ready|move in|immediate|possession now|oc/.test(t)) return allProjects((x) => x.status === 'Ready to move', `${ready.length} communities are ready to move in today:`);
    const rows = [...kb.projects.map((x) => `<strong>${esc(x.name)}</strong> · ${esc(x.status)}${x.completion ? `, completion ${esc(x.completion)}` : ''}`), `<strong>${esc(kb.upcoming.name)}</strong> · pre-launch`];
    return bot(p('Where each project stands:') + list(rows), [{ label: 'Ready to move homes' }, { label: 'Northwave construction progress', say: 'Northwave progress' }, { label: 'Find my home' }]);
  }
  const s = slugs[0];
  state.last = s;
  if (s === kb.upcoming.slug) return bot(p('Marvel of Miyapur 3.0 is in pre-launch. Register to hear the launch date first.'), [{ label: 'Get priority access', say: 'Register for Marvel of Miyapur 3.0' }]);
  const x = proj(s)!;
  const extra = x.status === 'Ready to move' ? 'You can see the finished homes and move in.' : x.completion ? `RERA completion date: ${esc(x.completion)}.` : 'Construction is under way. The project page has the latest site photos.';
  bot(p(`<strong>${esc(x.name)}</strong> is <strong>${esc(x.status.toLowerCase())}</strong>. ${extra}`) + btns(btnLink(url(s) + (x.status === 'Under construction' ? '#progress' : ''), x.status === 'Under construction' ? 'See construction progress' : 'View project')));
}

function sizes(slugs: string[], t: string) {
  const s = slugs[0] ?? state.last;
  if (!s) {
    const rows = [...kb.projects.map((x) => `<strong>${esc(x.name)}</strong> · ${esc(x.layouts ?? '')} · ${esc(x.sizes ?? '')}`), `<strong>${esc(kb.upcoming.name)}</strong> · ${esc(kb.upcoming.layouts)} · ${esc(kb.upcoming.sizes)}`];
    return bot(p('Home types and sizes across Primark:') + list(rows), [{ label: '2 BHK homes' }, { label: '3 BHK homes' }, { label: 'Find my home' }]);
  }
  state.last = s;
  if (s === kb.upcoming.slug) return bot(p(`Marvel of Miyapur 3.0 has 3 BHK homes only, ${esc(kb.upcoming.sizes)}, four to a floor, each on a corner:`) + list(kb.upcoming.views.map(([v, a]) => `<strong>${esc(v)}</strong> · ${a} sq ft`)) + btns(btnLink(url(s) + '#floor-plans', 'See floor plans')));
  const x = proj(s)!;
  let html = p(`<strong>${esc(x.name)}</strong>: ${esc(x.layouts ?? '')}, ${esc(x.sizes ?? '')}.`) + list(x.types.map((h) => `<strong>${esc(h.type)}</strong> · ${esc(h.area)} sq ft · ${esc(h.note)}`));
  if (/facing|east|west|north|vaa?stu/.test(t) && x.units) {
    const by = (f: string) => [...new Set(x.units!.filter((u) => u.facing === f).map((u) => u.type))].join(', ');
    html += p(`Facing: <strong>East</strong> · ${by('East')}. <strong>West</strong> · ${by('West')}.`);
  }
  bot(html + btns(btnLink(url(s) + '#floor-plans', 'See floor plans')), [{ label: `Prices at ${x.name}` }, { label: `Book a visit to ${x.name}` }, { label: `${x.name} amenities` }]);
}

function amenities(slugs: string[], t: string) {
  const asked = AMENITY.filter(([, rx]) => rx.test(t) && !/^amenit/.test(t));
  const uniq = [...new Map(asked.map((a) => [a[0], a])).values()].filter(([k]) => k !== 'Clubhouse');
  if (uniq.length) {
    const targets = slugs.length ? slugs : [...kb.projects.map((x) => x.slug), kb.upcoming.slug];
    const out = uniq.map(([label, rx]) => {
      const rows = targets.flatMap((s) => {
        const items = s === kb.upcoming.slug ? kb.upcoming.amenities : [...proj(s)!.amenities.flatMap((g) => g.items), ...proj(s)!.highs.map((h) => `${h.big}: ${h.text}`)];
        const found = [...new Set(items.filter((i) => rx.test(i.toLowerCase())))];
        return found.length ? [`<strong>${link(url(s), esc(nameOf(s)))}</strong> · ${esc(found.slice(0, 3).join(', '))}`] : [];
      });
      return rows.length ? `<div class="as-block"><h4>${esc(label)}</h4>${list(rows)}</div>` : `<div class="as-block"><h4>${esc(label)}</h4>${p(slugs.length ? `Not listed for ${esc(slugs.map(nameOf).join(' or '))}.` : 'Not listed in any project yet.')}</div>`;
    });
    if (slugs.length === 1) state.last = slugs[0];
    return bot(out.join(''));
  }
  const s = slugs[0] ?? state.last;
  if (!s) {
    return bot(p('Every Primark community has a clubhouse. The signature features:') + list([...kb.projects.map((x) => `<strong>${esc(x.name)}</strong> · ${x.highs.map((h) => esc(h.big)).join(', ')}`), `<strong>${esc(kb.upcoming.name)}</strong> · ${esc(kb.upcoming.amenities.slice(0, 3).join(', '))}`]) + p('Ask about anything specific, like a pool, gym, pet park or co-working space.'),
      [{ label: 'Which have a swimming pool?' }, { label: 'Pet friendly?', say: 'Which projects have a pet park' }, { label: 'Co-working space?', say: 'Which projects have co-working' }, { label: 'Find my home' }]);
  }
  state.last = s;
  if (s === kb.upcoming.slug) return bot(p('From the pre-launch brochure:') + list(kb.upcoming.amenities.map(esc)) + p('<small>Final amenities are confirmed at launch.</small>'));
  const x = proj(s)!;
  bot([p(`<strong>${esc(x.name)}</strong> highlights: ${x.highs.map((h) => `<strong>${esc(h.big)}</strong> (${esc(h.text.toLowerCase())})`).join(', ')}.`),
    x.amenities.map((g) => `<details class="as-more"><summary>${esc(g.group)} <span>${g.items.length}</span></summary>${list(g.items.map(esc))}</details>`).join('')],
  [{ label: `What’s near ${x.name}` }, { label: `Prices at ${x.name}` }, { label: `Book a visit to ${x.name}` }]);
}

function near(slugs: string[], t: string) {
  const place = PLACES.find(([q]) => q.test(t));
  const group = PLACE_GROUPS.find(([q]) => q.test(t));
  const ranking = /closest|nearest|which.*(near|close)|best for/.test(t);
  if (place && (!slugs.length || ranking || slugs.length > 1)) {
    const rx = place[1];
    const rows = kb.projects.filter((x) => !slugs.length || slugs.includes(x.slug)).map((x) => ({ x, i: minsTo(x, rx) })).filter((r) => r.i?.time).sort((a, b) => num(a.i!.time!) - num(b.i!.time!));
    const up = kb.upcoming.near.find((n) => rx.test(n));
    if (rows.length || up) {
      return bot(p(`Travel times to <strong>${esc(rows[0]?.i!.place ?? up!)}</strong>, closest first:`) + list([...rows.map((r) => `<strong>${link(url(r.x.slug), esc(r.x.name))}</strong> · ${esc(r.i!.time!)}`), ...(up ? [`<strong>${link(url(kb.upcoming.slug), esc(kb.upcoming.name))}</strong> · well connected (pre-launch, times not published)`] : [])]) + p('<small>Approximate drive times from Primark’s published location details.</small>'));
    }
  }
  const s = slugs[0] ?? state.last;
  if (!s) return bot(p('Which project do you want to know about?'), projectChips('What is near ', { upcoming: true }));
  state.last = s;
  if (s === kb.upcoming.slug) {
    return bot(p('Marvel of Miyapur 3.0 sits opposite D-Mart in Miyapur, on the way to the IT corridor. Close by:') + list(kb.upcoming.near.map(esc)) + btns(btnLink(url(s) + '#location', 'See the route')));
  }
  const x = proj(s)!;
  if (place) {
    const i = minsTo(x, place[1]);
    if (i) return bot(p(`<strong>${esc(i.place)}</strong> is about <strong>${esc(i.time ?? '')}</strong> from ${esc(x.name)}.`), [{ label: `What’s near ${x.name}` }, { label: `Schools near ${x.name}` }, { label: `Book a visit to ${x.name}` }]);
  }
  const groups = group ? x.near.filter((g) => group[1].test(g.group)) : x.near;
  const html = (groups.length ? groups : x.near).map((g) => `<div class="as-block"><h4>${esc(g.group)}</h4>${list(g.items.slice(0, group ? 8 : 4).map((i) => `${esc(i.place)}${i.time ? ` · <strong>${esc(i.time)}</strong>` : ''}`))}</div>`).join('');
  bot([p(`${esc(x.name)} · ${esc(x.address ?? x.location ?? '')}`) + html + btns(x.map ? btnLink(x.map, 'Open in Maps', true) : '', btnLink(url(s) + '#location', 'Location details'))],
    [{ label: `Schools near ${x.name}` }, { label: `Hospitals near ${x.name}` }, { label: `Book a visit to ${x.name}` }]);
}

function specs(slugs: string[], t: string) {
  const s = slugs[0] ?? state.last;
  const which = SPECS.filter(([q]) => q.test(t));
  if (!s) return bot(p('Which project’s specifications?'), projectChips(`Specifications ${t.slice(0, 40)} `));
  state.last = s;
  if (s === kb.upcoming.slug) return bot(p('Specifications for Marvel of Miyapur 3.0 will be published at launch.'));
  const x = proj(s)!;
  if (!x.specs.length) return bot(p(`I don’t have the specification sheet for ${esc(x.name)}. The team can share it.`), [{ label: `Request a call about ${x.name}` }]);
  const items = which.length ? x.specs.flatMap((g) => g.items.filter((i) => which.some(([, rx]) => rx.test(i))).map((i) => ({ g: g.group, i }))) : [];
  if (items.length) return bot(p(`${esc(x.name)} specifications:`) + list(items.slice(0, 6).map((r) => `${esc(r.i)} <small>(${esc(r.g)})</small>`)) + btns(btnLink(url(s) + '#specs', 'All specifications')));
  bot(p(`${esc(x.name)} specifications:`) + x.specs.map((g) => `<details class="as-more"><summary>${esc(g.group)} <span>${g.items.length}</span></summary>${list(g.items.map(esc))}</details>`).join(''));
}

function plans(slugs: string[]) {
  const s = slugs[0] ?? state.last;
  if (!s) return bot(p('Floor plans and brochures for which project?'), projectChips('Floor plans ', { upcoming: true }));
  state.last = s;
  if (s === kb.upcoming.slug) return bot(p('The pre-launch floor plans for all five block pairs (A&amp;J to G&amp;H) are on the project page.') + btns(btnLink(url(s) + '#floor-plans', 'See floor plans', false, true)));
  const x = proj(s)!;
  bot(p(`${esc(x.name)} has ${x.plans || 'its'} floor plan${x.plans === 1 ? '' : 's'} on the project page${x.brochure ? ', and you can download the brochure' : ''}.`) +
    btns(btnLink(url(s) + '#floor-plans', 'See floor plans', false, true), x.brochure ? btnLink(base + x.brochure.replace(/^\//, ''), 'Download brochure (PDF)', true) : ''), [{ label: `Prices at ${x.name}` }, { label: `Book a visit to ${x.name}` }]);
}

function company() {
  const c = kb.company;
  bot([p(`Primark Projects has been building homes in Hyderabad since <strong>${c.since}</strong>, with <strong>${c.delivered} buildings delivered</strong> (about ${(c.deliveredSqft / 1e6).toFixed(1)}M sq ft) across ${c.cities.join(', ')}.`),
    p(`Today: ${kb.projects.length} communities across Hyderabad, from ready-to-move homes to a new launch in Kondapur, plus ${esc(kb.upcoming.name)} in pre-launch.`) + list(c.recent.slice(0, 4).map((d) => `${esc(d.name)} · ${esc(d.place)}, ${d.year}`)) + btns(btnLink(base + 'about/', 'About Primark'), btnLink(base + 'projects/#completed', 'Delivered projects'))]);
}

function contact() {
  const c = kb.company;
  bot(p('You can reach the Primark team here:') +
    `<div class="as-contact">
      <a href="tel:${c.tel}"><strong>Call</strong><span>${esc(c.phone)}</span></a>
      <a href="${wa('Hi, I have a question about Primark homes.')}" target="_blank" rel="noopener"><strong>WhatsApp</strong><span>Chat with sales</span></a>
      <a href="${c.officeMap}" target="_blank" rel="noopener"><strong>Office</strong><span>${esc(c.office)}</span></a>
    </div>`, [{ label: 'Request a call back' }, { label: 'Book a site visit' }, { label: 'Find my home' }]);
}

// ---------------------------------------------------------------- EMI
function emi(slugs: string[], t: string) {
  const s = slugs[0] ?? state.last;
  const x = proj(s);
  const asked = budgetOf(t);
  const price = asked ?? (x ? fromPrice(x) : undefined) ?? 8_000_000;
  const loan = Math.round((asked ? price : price * 0.8) / 1e5) * 1e5;
  bot([p(x && !asked && fromPrice(x) ? `Starting from ${esc(x.name)}’s entry price of about ${inr(fromPrice(x)!)}, with 20% paid upfront:` : 'Move the sliders to see your monthly instalment:'),
    `<div class="as-emi" data-emi>
      <label><span>Loan amount <output data-o="amt"></output></span><input type="range" data-k="amt" min="1000000" max="50000000" step="100000" value="${Math.min(5e7, Math.max(1e6, loan))}" /></label>
      <label><span>Interest rate <output data-o="rate"></output></span><input type="range" data-k="rate" min="6.5" max="12" step="0.05" value="8.5" /></label>
      <label><span>Tenure <output data-o="yrs"></output></span><input type="range" data-k="yrs" min="5" max="30" step="1" value="20" /></label>
      <div class="as-emi-out"><p>Monthly EMI</p><strong data-o="emi"></strong><small data-o="total"></small></div>
    </div>` + p('<small>Indicative only. Your bank sets the actual rate.</small>')],
  [{ label: 'Prices & offers', say: 'Prices' }, { label: 'Talk to a person' }, { label: 'Book a site visit' }]);
  queue = queue.then(() => { const w = log.querySelectorAll<HTMLElement>('[data-emi]'); calc(w[w.length - 1]); });
}
function calc(w?: HTMLElement | null) {
  if (!w) return;
  const v = (k: string) => Number(($(`[data-k="${k}"]`, w) as HTMLInputElement).value);
  const P = v('amt'), r = v('rate') / 1200, n = v('yrs') * 12;
  const e = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  const set = (k: string, s: string) => { $(`[data-o="${k}"]`, w)!.textContent = s; };
  set('amt', inr(P)); set('rate', `${v('rate').toFixed(2)}%`); set('yrs', `${v('yrs')} years`);
  set('emi', `₹${Math.round(e).toLocaleString('en-IN')}`);
  set('total', `Total interest ${inr(e * n - P)} · total paid ${inr(e * n)}`);
}

// ---------------------------------------------------------------- compare
function compare(slugs: string[]) {
  const real = slugs.filter((s) => proj(s));
  if (real.length >= 2) {
    const [a, b] = real.slice(0, 2).map((s) => proj(s)!);
    const pr = (x: Proj) => (priceRanges(x) ? `From ${inr(fromPrice(x)!)}` : x.price ?? 'On request');
    const rows: [string, (x: Proj) => string][] = [
      ['Where', (x) => x.place], ['Status', (x) => x.status], ['Land', (x) => x.land ?? '—'], ['Homes', (x) => (x.homes ? Number(x.homes).toLocaleString('en-IN') : '—')], ['Layouts', (x) => x.layouts ?? '—'],
      ['Sizes', (x) => x.sizes ?? '—'], ['Price', pr], ['Offer', (x) => x.offer?.replace(/\*$/, '') ?? '—'], ['Signature', (x) => (x.highs[0] ? (/^\d/.test(x.highs[0].big) ? `${x.highs[0].big} ${x.highs[0].text.toLowerCase()}` : x.highs[0].big) : '—')],
      ['To HITEC City', (x) => minsTo(x, /hitec/i)?.time ?? '—'], ['RERA', (x) => x.rera],
    ];
    state.flow = undefined;
    return bot(`<div class="as-compare"><table class="as-table"><thead><tr><th></th><th style="--accent:${a.accent}">${esc(a.name)}</th><th style="--accent:${b.accent}">${esc(b.name)}</th></tr></thead><tbody>${rows.map(([k, f]) => `<tr><th>${k}</th><td>${esc(f(a))}</td><td>${esc(f(b))}</td></tr>`).join('')}</tbody></table></div>`,
      [{ label: `Book a visit to ${a.name}` }, { label: `Book a visit to ${b.name}` }, { label: 'Compare other projects', say: 'Compare projects' }]);
  }
  if (real.length === 1) {
    state.flow = { kind: 'compare', first: real[0] };
    return bot(p(`Compare <strong>${esc(proj(real[0])!.name)}</strong> with:`), projectChips(`Compare ${proj(real[0])!.name} with `, { except: real[0] }));
  }
  state.flow = { kind: 'compare' };
  bot(p('Which two projects? Pick the first:'), projectChips('Compare '));
}

// ---------------------------------------------------------------- find my home
function find(t: string) {
  const bhk = bhkOf(t);
  const when = /ready|move in|immediate/.test(t) ? 'ready' : /later|under construction|new launch|can wait|investment/.test(t) ? 'later' : undefined;
  const budget = budgetOf(t);
  if (bhk && (when || budget)) return recommend({ bhk, when: when ?? 'any', side: 'any', budget });
  state.flow = { kind: 'find', step: 'bhk', bhk };
  if (bhk) return askWhen();
  bot(p('Let’s find your home in three quick questions.') + p('<strong>1 of 3</strong> · How many bedrooms?'), [{ label: '2 BHK' }, { label: '2.5 BHK' }, { label: '3 BHK' }, { label: 'Not sure yet', say: 'any' }]);
}
function askWhen() {
  (state.flow as Extract<Flow, { kind: 'find' }>).step = 'when';
  bot(p('<strong>2 of 3</strong> · When do you want to move in?'), [{ label: 'Right away', say: 'ready' }, { label: 'In 2–4 years', say: 'later' }, { label: 'Either is fine', say: 'any' }]);
}
function askSide() {
  (state.flow as Extract<Flow, { kind: 'find' }>).step = 'side';
  bot(p('<strong>3 of 3</strong> · Which side of the city suits you?'), [{ label: 'West, near HITEC City', say: 'west' }, { label: 'North, Kompally side', say: 'north' }, { label: 'Anywhere', say: 'any' }]);
}
function recommend(o: { bhk?: string; when?: string; side?: string; budget?: number }) {
  state.flow = undefined;
  const west = ['inspira', 'anu-50-west', 'marvel-of-miyapur-3'];
  const pool: (Proj | Upcoming)[] = [...kb.projects, kb.upcoming];
  const scored = pool.map((x) => {
    const isUp = x.slug === kb.upcoming.slug;
    const why: string[] = [];
    let score = 0;
    const lays = layoutsOf(x);
    if (o.bhk && o.bhk !== 'any') { if (lays.includes(o.bhk)) { score += 3; why.push(`${o.bhk} BHK available`); } else score -= 5; }
    const ready = x.status === 'Ready to move';
    if (o.when === 'ready') { if (ready) { score += 3; why.push('Ready to move in'); } else score -= 4; }
    if (o.when === 'later') { if (!ready) { score += 2; why.push(isUp ? 'Pre-launch: first pick of floors' : x.status === 'New launch' ? 'New launch' : 'Under construction, pay as it’s built'); } else score -= 1; }
    const isWest = west.includes(x.slug);
    if (o.side === 'west') { if (isWest) { score += 2; const h = !isUp && minsTo(x as Proj, /hitec/i); why.push(h ? `${h.time} to HITEC City` : 'West Hyderabad, IT corridor'); } else score -= 2; }
    if (o.side === 'north') { if (!isWest) { score += 2; why.push(`${x.place}, quieter north side`); } else score -= 2; }
    if (o.budget && !isUp) {
      const from = fromPrice(x as Proj);
      if (from) { if (from <= o.budget) { score += 2; why.push(`Starts around ${inr(from)}`); } else score -= 3; }
    }
    if (!isUp && (x as Proj).offer) why.push(esc((x as Proj).offer!.replace(/\*$/, '')));
    return { slug: x.slug, score, why };
  }).sort((a, b) => b.score - a.score);
  const top = scored.filter((r) => r.score > 0).slice(0, 3);
  if (!top.length) {
    return bot(p('Nothing matches all of that exactly. Here are the closest options:') + cards(scored.slice(0, 2).map((r) => r.slug)), [{ label: 'Start again', say: 'Find my home' }, { label: 'Talk to a person' }]);
  }
  state.last = top[0].slug;
  bot([p(top.length === 1 ? 'One community fits you best:' : `${top.length} communities fit what you’re looking for:`), cards(top.map((r) => r.slug), Object.fromEntries(top.map((r) => [r.slug, r.why.slice(0, 3)])))],
    [{ label: `Book a visit to ${nameOf(top[0].slug)}` }, ...(top.length > 1 ? [{ label: 'Compare them', say: `Compare ${nameOf(top[0].slug)} and ${nameOf(top[1].slug)}` }] : []), { label: `Prices at ${nameOf(top[0].slug)}` }, { label: 'Start again', say: 'Find my home' }]);
}

// ---------------------------------------------------------------- visit and call-back
const days = () => Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
const dayLabel = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const SLOTS = ['10:00 AM', '11:30 AM', '2:00 PM', '4:00 PM', '5:30 PM'];
const phoneOk = (s: string) => { const d = s.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); return /^[6-9]\d{9}$/.test(d) ? d : undefined; };

function visit(slugs: string[]) {
  const s = slugs.find((x) => proj(x));
  if (slugs[0] === kb.upcoming.slug) return register();
  state.flow = { kind: 'visit', step: 'project', slug: s };
  if (s) return askDay();
  bot(p('Happy to set up a site visit. Which community?'), projectChips(''));
}
function askDay() {
  const f = state.flow as Extract<Flow, { kind: 'visit' }>;
  f.step = 'day';
  state.last = f.slug;
  bot(p(`A visit to <strong>${esc(nameOf(f.slug))}</strong>. Which day suits you?`), days().map((d) => ({ label: dayLabel(d) })));
}
function register() {
  state.flow = { kind: 'call', step: 'name', slug: kb.upcoming.slug };
  bot(p('Registered buyers hear Marvel of Miyapur 3.0’s launch prices and pick floors first.') + p('What’s your name?'), []);
}
function callback(slugs: string[]) {
  state.flow = { kind: 'call', step: 'name', slug: slugs[0] ?? state.last };
  bot(p(`Sure, an advisor will call you${slugs[0] || state.last ? ` about <strong>${esc(nameOf(slugs[0] ?? state.last))}</strong>` : ''}. What’s your name?`), []);
}

function confirmCard(kind: 'visit' | 'call', f: { slug?: string; name?: string; phone?: string; day?: string; time?: string; when?: string }) {
  const rows: [string, string | undefined][] = kind === 'visit'
    ? [['Project', nameOf(f.slug)], ['Day', f.day], ['Time', f.time], ['Name', f.name], ['Phone', f.phone]]
    : [['About', f.slug ? nameOf(f.slug) : 'Any project'], ['Best time', f.when], ['Name', f.name], ['Phone', f.phone]];
  return `<div class="as-confirm">${facts(rows)}
    <label class="as-consent"><input type="checkbox" data-consent /> <span>I agree to be contacted about this request.</span></label>
    ${btns(btnSay('#confirm', kind === 'visit' ? 'Confirm visit' : 'Confirm', true), btnSay('#cancel', 'Cancel'))}</div>`;
}

function flowStep(raw: string, t: string): boolean {
  const f = state.flow!;
  if (/^(cancel|stop|exit|quit|never ?mind|restart|start over)$/.test(t)) { state.flow = undefined; bot(p('No problem, cancelled. What else can I help with?')); return true; }

  // A long or different question in the middle of a flow leaves the flow and is answered normally.
  const words = t.split(' ').length;
  if (f.kind === 'find' && words > 5 && !bhkOf(t)) { state.flow = undefined; return false; }
  if ((f.kind === 'visit' || f.kind === 'call') && f.step === 'name' && (words > 4 || named(t).length || /\?/.test(raw))) { state.flow = undefined; return false; }

  if (f.kind === 'find') {
    if (f.step === 'bhk') { f.bhk = bhkOf(t) ?? (/^2\.5/.test(t) ? '2.5' : /^2/.test(t) ? '2' : /^3/.test(t) ? '3' : 'any'); askWhen(); return true; }
    if (f.step === 'when') { f.when = /ready|now|right away|immediate/.test(t) ? 'ready' : /later|year|wait/.test(t) ? 'later' : 'any'; askSide(); return true; }
    if (f.step === 'side') { recommend({ bhk: f.bhk, when: f.when, side: /west|hitec|miyapur|kondapur/.test(t) ? 'west' : /north|kompally|bahadurpally/.test(t) ? 'north' : 'any' }); return true; }
  }

  if (f.kind === 'compare') {
    const n = named(t).filter((s) => proj(s));
    if (!n.length) { state.flow = undefined; return false; }
    if (!f.first) {
      if (n.length >= 2) { compare(n); return true; }
      f.first = n[0];
      bot(p(`And compare <strong>${esc(nameOf(n[0]))}</strong> with:`), projectChips(`Compare ${nameOf(n[0])} with `, { except: n[0] }));
      return true;
    }
    compare([f.first, ...n.filter((s) => s !== f.first)]); return true;
  }

  if (f.kind === 'visit') {
    if (f.step === 'project') { const n = named(t).find((s) => proj(s)); if (!n) { if (named(t)[0] === kb.upcoming.slug) { register(); return true; } state.flow = undefined; return false; } f.slug = n; askDay(); return true; }
    if (f.step === 'day') { const d = days().find((d) => norm(dayLabel(d)) === t) ?? (/tomorrow/.test(t) ? days()[0] : undefined); if (!d) { bot(p('Please pick a day below.'), days().map((d) => ({ label: dayLabel(d) }))); return true; } f.day = dayLabel(d); f.step = 'time'; bot(p(`${esc(f.day)}. What time?`), SLOTS.map((s) => ({ label: s }))); return true; }
    if (f.step === 'time') { const s = SLOTS.find((s) => norm(s) === t); if (!s) { bot(p('Please pick a time below.'), SLOTS.map((s) => ({ label: s }))); return true; } f.time = s; f.step = 'name'; bot(p('Great. What name should the team ask for?'), []); return true; }
  }

  if ((f.kind === 'visit' || f.kind === 'call') && f.step === 'name') {
    const name = raw.trim().replace(/\s+/g, ' ');
    if (!/^[\p{L} .'-]{2,40}$/u.test(name)) { bot(p('Just your name, please (letters only).'), []); return true; }
    f.name = name; f.step = 'phone';
    bot(p(`Thanks, ${esc(name.split(' ')[0])}. Your mobile number?`), []);
    return true;
  }
  if ((f.kind === 'visit' || f.kind === 'call') && f.step === 'phone') {
    const ph = phoneOk(raw);
    if (!ph) { bot(p('That doesn’t look like a 10-digit Indian mobile number. Please try again.'), []); return true; }
    f.phone = `+91 ${ph.slice(0, 5)} ${ph.slice(5)}`;
    if (f.kind === 'call' && f.slug !== kb.upcoming.slug) { f.step = 'when'; bot(p('When is a good time to call?'), [{ label: 'Morning' }, { label: 'Afternoon' }, { label: 'Evening' }]); return true; }
    f.step = 'confirm';
    bot(p('Please check your details:') + confirmCard(f.kind, f), []);
    return true;
  }
  if (f.kind === 'call' && f.step === 'when') { f.when = raw.trim().slice(0, 20); f.step = 'confirm'; bot(p('Please check your details:') + confirmCard('call', f), []); return true; }
  if ((f.kind === 'visit' || f.kind === 'call') && f.step === 'confirm') {
    if (t === '#confirm') {
      const ok = log.querySelectorAll<HTMLInputElement>('[data-consent]');
      if (!ok[ok.length - 1]?.checked) { bot(p('Please tick the consent box above, then confirm.'), []); return true; }
      done(f); return true;
    }
    if (t === '#cancel') { state.flow = undefined; bot(p('Cancelled. Nothing was saved.')); return true; }
    bot(p('Use the buttons above to confirm or cancel.'), []); return true;
  }
  return false;
}

function done(f: Extract<Flow, { kind: 'visit' | 'call' }>) {
  state.flow = undefined;
  const ref = 'PK-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  log.querySelectorAll('.as-confirm .as-acts').forEach((el) => el.remove());
  const first = f.name!.split(' ')[0];
  if (f.kind === 'visit') {
    const x = proj(f.slug)!;
    const d = days().find((d) => dayLabel(d) === f.day)!;
    const [hm, ap] = f.time!.split(' ');
    let [h, m] = hm.split(':').map(Number);
    if (ap === 'PM' && h < 12) h += 12;
    const pad = (n: number) => String(n).padStart(2, '0');
    const start = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    const msg = `Hi, I'd like to confirm a site visit to ${x.name} on ${f.day} at ${f.time}. Name: ${f.name}. Ref ${ref}.`;
    bot([`<div class="as-done"><span class="as-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
      <h4>Visit requested</h4>${p(`${esc(x.name)} · ${esc(f.day!)} · ${esc(f.time!)}<br />Reference <strong>${ref}</strong>`)}
      ${btns(`<button type="button" class="as-btn solid" data-ics="${esc(JSON.stringify({ start, title: `Site visit: Primark ${x.name}`, loc: x.address ?? x.location ?? x.name, ref }))}">Add to calendar</button>`, btnLink(wa(msg), 'Send on WhatsApp', true), x.map ? btnLink(x.map, 'Directions', true) : '')}</div>`,
      p(`Thanks, ${esc(first)}. The team calls to confirm and shares the location pin and plans before you come.`) + p('<small>Demo: this request was not sent anywhere. On the live site it goes straight to Primark’s sales team.</small>')],
      [{ label: `Prices at ${x.name}` }, { label: `What’s near ${x.name}` }, { label: 'Find my home' }]);
  } else {
    const what = f.slug ? nameOf(f.slug) : 'Primark homes';
    const up = f.slug === kb.upcoming.slug;
    bot([`<div class="as-done"><span class="as-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
      <h4>${up ? 'You’re on the priority list' : 'Call-back requested'}</h4>${p(`${esc(what)}${f.when ? ` · ${esc(f.when)}` : ''}<br />Reference <strong>${ref}</strong>`)}
      ${btns(btnLink(wa(`Hi, I'm ${f.name}. ${up ? 'Please add me to the priority list for Marvel of Miyapur 3.0.' : `Please call me about ${what}.`} Ref ${ref}.`), 'Also message on WhatsApp', true))}</div>`,
      p(`Thanks, ${esc(first)}. ${up ? 'You’ll hear the launch prices and pick floors before anyone else.' : 'An advisor will call you soon.'}`) + p('<small>Demo: this request was not sent anywhere. On the live site it goes straight to Primark’s sales team.</small>')]);
  }
}

function ics(data: { start: string; title: string; loc: string; ref: string }) {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Primark concept//Site visit//EN', 'BEGIN:VEVENT', `UID:${data.ref}@primark-concept`, `DTSTAMP:${now}`,
    `DTSTART:${data.start}`, 'DURATION:PT1H', `SUMMARY:${data.title}`, `LOCATION:${data.loc.replace(/,/g, '\\,')}`, `DESCRIPTION:Reference ${data.ref}. Primark sales: ${kb.company.phone}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  a.download = `primark-visit-${data.ref}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------------------------------------------------------------- router
function answer(raw: string) {
  const t = norm(raw);
  if (!t) return;
  if (state.flow && flowStep(raw, t)) return;

  const slugs = named(t);
  const ctx = slugs.length ? slugs : state.last ? [state.last] : [];
  const one = slugs.length ? slugs : [];

  if (/^(hi|hello|hey|hii+|namaste|good (morning|afternoon|evening)|yo)\b/.test(t) && t.length < 25) return bot(p('Hello! What would you like to know? You can ask in your own words, or pick one below.'));
  if (/^(thanks?|thank you|thx|ty|great|awesome|perfect|cool|ok|okay|nice)\b/.test(t) && t.length < 30) return bot(p('Glad to help. Anything else?'));
  if (/^(bye|goodbye|see you)/.test(t)) return bot(p('Thanks for stopping by. I’m here if you need anything else.'));
  if (/^start again$|^find my home$|recommend|suggest|help me (choose|find|decide)|which (project|one) (should|is right|suits)|looking for|i (want|need) a/.test(t)) return find(t);
  if (/register|priority|notify|keep me posted/.test(t) && (slugs.includes(kb.upcoming.slug) || state.last === kb.upcoming.slug)) return register();
  if (/call ?back|call me|request a call|human|agent|real person|talk to (a|someone|sales)|speak|executive|advisor/.test(t)) return /call ?back|call me|request a call/.test(t) ? callback(one) : contact();
  if (/visit|tour|see the (site|flat|home|show)|show ?flat|model flat|appointment|schedule|book/.test(t)) return visit(one.length ? one : state.last && /\b(it|there|this)\b/.test(t) ? [state.last] : one);
  if (/\bemi\b|loan|monthly|instal|mortgage|home finance|bank/.test(t)) return emi(ctx, t);
  if (/compare|\bvs\b|versus|difference between|better/.test(t)) return compare(slugs.length ? slugs : state.last && /compare (it|this)/.test(t) ? [state.last] : slugs);
  if (/^see all projects$|all projects|^projects$|what (projects|properties|do you have)|show (me )?(all|projects|homes)|list|options|portfolio/.test(t)) return allProjects();
  if (/brochure|pdf|floor ?plans?|\blayout plan|unit plan|master ?plan|site plan/.test(t)) return plans(ctx);
  if (/progress|construction update|site photos/.test(t)) return status(ctx.length ? ctx : ['northwave'], t);
  if (/offer|discount|deal|scheme|\bgst\b|cashback|festive/.test(t) && !/price|cost/.test(t)) return offers();
  if (/price|cost|rates?|how much|per sq|budget|lakh|crore|\bcr\b|afford|cheap|expensive|\d+\s*(l|lakhs?|lacs?)\b/.test(t)) {
    if (budgetOf(t) && !slugs.length) return find(t);
    return prices(one.length ? one : /\b(it|this|there)\b/.test(t) || /^prices at/.test(t) ? ctx : []);
  }
  if (/rera|registration|approv|hmda|legal|credai|clear title/.test(t)) return rera(one.length ? one : ctx);
  if (/ready|possession|hand ?over|complet|when will|delivery|under construction|\boc\b|occupancy|move in/.test(t)) return status(one, t);
  if (/near|far|distance|how long|minutes|\bmins?\b|commute|metro|school|college|hospital|mall|hitec|gachibowli|airport|ring road|\borr\b|railway|station|where is|location|address|directions|connectivity|located/.test(t)) return near(one.length ? one : ctx, t);
  if (AMENITY.some(([, rx]) => rx.test(t)) || /amenit|facilit|club|sport|lifestyle/.test(t)) return amenities(one.length ? one : /amenit|facilit/.test(t) ? ctx : [], t);
  if (SPECS.some(([q]) => q.test(t)) || /spec/.test(t)) return specs(ctx, t);
  if (/bhk|bedroom|size|sq ?ft|square feet|carpet|saleable|area|configuration|facing|vaa?stu|big/.test(t)) {
    if (!slugs.length && bhkOf(t)) {
      const b = bhkOf(t)!;
      return allProjects((x) => layoutsOf(x).includes(b), `Communities with ${b} BHK homes:`);
    }
    return sizes(one.length ? one : ctx, t);
  }
  if (/primark|company|builder|developer|track record|delivered|experience|history|about|founder|director|trust|reliable|reputation/.test(t)) return company();
  if (/contact|phone|number|whatsapp|email|office|reach|call/.test(t)) return contact();
  const area = AREAS.find(([rx]) => rx.test(t));
  if (area && !slugs.length) return bot([p(`In ${area[1]}:`), cards(area[2])]);
  if (slugs.length) return overview(slugs[0]);

  bot(p('I don’t have that in my notes yet, but a Primark advisor can answer it.') + btns(btnLink(wa(`Hi, I have a question: ${raw.slice(0, 200)}`), 'Ask on WhatsApp', true, true), btnSay('Request a call back', 'Request a call back')) +
    p('<small>You can also ask about prices, sizes, amenities, nearby places, offers, RERA, EMIs or site visits.</small>'));
}

function send(text: string, label?: string) {
  if (!kb) return;
  if (PREVIEW) { me(label ?? text); bot(PREVIEW_REPLY, []); return; }
  if (!text.startsWith('#')) me(label ?? text); else if (label) me(label);
  answer(text);
}

// ---------------------------------------------------------------- open / close
function load() {
  return (loading ??= fetch(src).then((r) => r.json()).then((d: KB) => (kb = d)));
}

async function open(focus = true) {
  root.classList.add('is-open');
  panel.hidden = false;
  launch.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => panel.classList.add('is-shown'));
  hideNudge(true);
  if (matchMedia('(max-width: 640px)').matches) document.documentElement.classList.add('as-lock');
  await load();
  if (!log.childElementCount) {
    state.msgs.forEach((m) => append(m, false));
    log.querySelectorAll<HTMLElement>('[data-emi]').forEach(calc);
    log.querySelectorAll('.as-confirm .as-acts').forEach((el) => el.remove());
    if (!state.msgs.length) greet(); else setChips(defaultChips());
  }
  if (pageSlug && state.last !== pageSlug && state.msgs.length && !state.flow && (proj(pageSlug) || pageSlug === kb.upcoming.slug)) {
    state.last = pageSlug;
    setChips(defaultChips());
  }
  if (focus && matchMedia('(pointer: fine)').matches) input.focus();
  scrollDown();
}
function close() {
  panel.classList.remove('is-shown');
  root.classList.remove('is-open');
  launch.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('as-lock');
  setTimeout(() => { if (!panel.classList.contains('is-shown')) panel.hidden = true; }, reduce ? 0 : 320);
  launch.focus({ preventScroll: true });
}
function reset() {
  state = { msgs: [] };
  log.innerHTML = '';
  queue = Promise.resolve();
  save();
  greet();
}

// A one-time hint after a while on the page, so the assistant is found without nagging.
let nudgeTimer = 0;
function hideNudge(forever = false) {
  const n = $('.as-nudge', root)!;
  n.classList.remove('is-shown');
  setTimeout(() => (n.hidden = true), 300);
  clearTimeout(nudgeTimer);
  if (forever) try { sessionStorage.setItem('pk-as-nudge', '1'); } catch {}
}
function scheduleNudge() {
  if (PREVIEW) return; // the hint promises answers, so it waits for the live version
  try { if (sessionStorage.getItem('pk-as-nudge') || sessionStorage.getItem(KEY)) return; } catch {}
  const n = $('.as-nudge', root)!;
  const slugName = pageSlug ? (pageSlug === 'marvel-of-miyapur-3' ? 'Marvel of Miyapur 3.0' : $('.ph-name .sr-only')?.textContent) : '';
  $('span', n)!.textContent = slugName ? `Questions about ${slugName}? Prices, plans, visits: just ask.` : 'Looking for a home? I can help you choose in three questions.';
  nudgeTimer = window.setTimeout(() => {
    if (root.classList.contains('is-open')) return;
    n.hidden = false;
    requestAnimationFrame(() => n.classList.add('is-shown'));
    load();
  }, pageSlug ? 14000 : 22000);
}

export function initAssistant() {
  root = $('[data-as]')!;
  if (!root) return;
  panel = $('.as-panel', root)!;
  log = $('.as-log', root)!;
  chipsEl = $('.as-chips', root)!;
  input = $('.as-input', root) as HTMLInputElement;
  launch = $('.as-launch', root) as HTMLButtonElement;
  base = root.dataset.base || '/';
  src = root.dataset.src || src;
  pageSlug = location.pathname.slice(base.length - 1).match(/^\/projects\/([^/]+)\//)?.[1];
  restore();

  launch.addEventListener('click', () => (root.classList.contains('is-open') ? close() : open()));
  launch.addEventListener('pointerenter', () => load(), { once: true });
  $('[data-as-close]', root)!.addEventListener('click', close);
  $('[data-as-reset]', root)!.addEventListener('click', reset);
  $('.as-nudge', root)!.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('.as-nudge-x')) return hideNudge(true); open(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('is-open')) close(); });

  $('.as-form', root)!.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v || !kb) return;
    input.value = '';
    send(v);
  });
  const onSay = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-say]');
    if (b) { e.preventDefault(); send(b.dataset.say!, b.textContent!.trim()); return; }
    const c = (e.target as HTMLElement).closest<HTMLElement>('[data-ics]');
    if (c) ics(JSON.parse(c.dataset.ics!));
  };
  chipsEl.addEventListener('click', onSay);
  log.addEventListener('click', onSay);
  log.addEventListener('input', (e) => calc((e.target as HTMLElement).closest<HTMLElement>('[data-emi]')));

  // Any button elsewhere on the site can open the assistant with a question: data-ask="Prices at Inspira".
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-ask]');
    if (!a) return;
    e.preventDefault();
    open(false).then(() => send(a.dataset.ask!));
  });

  scheduleNudge();
}
