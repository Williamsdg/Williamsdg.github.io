/* Workshop engine: reads the store's Classes & Events collection (live, with the Dec 27 copy
   as a fallback), parses dates from the listing titles, and never invents a date or a seat. */
(function () {
  'use strict';
  const S = window.SG, U = window.SGU;
  const { esc, money, icon, $, $$ } = U;

  const CATS = { painting: 'Painting', mosaic: 'Mosaic', ceramics: 'Ceramics', candles: 'Candles', wreaths: 'Wreaths & décor', fiber: 'Crochet & fiber', workshop: 'Workshop' };
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON3 = MON.map((m) => m.slice(0, 3));
  const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------------------------------------------------------------- clock (with a labelled replay for the demo) */
  function asOf() {
    const p = new URLSearchParams(location.search).get('asof');
    if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) { const d = new Date(p + 'T09:00:00'); if (!isNaN(d)) return d; }
    return null;
  }
  const now = () => asOf() || new Date();

  /* ---------------------------------------------------------------- parsing a listing */
  function guessCats(t) {
    t = t.toLowerCase();
    const c = [];
    if (/mosaic|mosiac/.test(t)) c.push('mosaic');
    if (/watercolor|paint|canvas|door hanger|sign/.test(t) && !c.length) c.push('painting');
    if (/ceramic|pottery|bisque/.test(t) && !c.includes('mosaic')) c.push('ceramics');
    if (/candle/.test(t)) c.push('candles');
    if (/wreath|floral|flower|centerpiece/.test(t)) c.push('wreaths');
    if (/crochet|knit|yarn|embroider|sew|macram/.test(t)) c.push('fiber');
    return c.length ? c : ['workshop'];
  }
  function hm(d) { let h = d.getHours() % 12 || 12; const m = d.getMinutes(); return h + ':' + String(m).padStart(2, '0'); }
  const mer = (d) => (d.getHours() >= 12 ? 'pm' : 'am');
  function timeLabel(a, b) {
    if (!a) return '';
    return mer(a) === mer(b) ? `${hm(a)}–${hm(b)} ${mer(b)}` : `${hm(a)} ${mer(a)}–${hm(b)} ${mer(b)}`;
  }
  const dateLong = (d) => `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  const dateShort = (d) => `${MON3[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

  function parse(p) {
    const notes = (S.notes || {})[p.handle] || {};
    const title = p.title || '';
    const dm = title.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
    let date = null;
    if (dm) {
      let y = +dm[3]; if (y < 100) y += 2000;
      const m = +dm[1], d = +dm[2];
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) { date = new Date(y, m - 1, d); if (date.getMonth() !== m - 1) date = null; }
    }
    const rest = dm ? title.replace(dm[0], ' ') : title;
    // a time needs a colon or an am/pm, so "ages 5-12" is never read as a time
    const tm = rest.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    let start = null, end = null;
    if (date && tm && (tm[2] || tm[3] || tm[5] || tm[6])) {
      const sh = +tm[1], sm = +(tm[2] || 0), eh = +tm[4], em = +(tm[5] || 0);
      let smer = (tm[3] || '').toLowerCase(), emer = (tm[6] || '').toLowerCase();
      if (!smer && emer) smer = emer === 'pm' && (sh > eh && sh !== 12) ? 'am' : emer;
      if (!smer) smer = (sh >= 1 && sh <= 9) || sh === 12 ? 'pm' : 'am';
      if (!emer) emer = smer === 'pm' ? 'pm' : (eh < sh || eh === 12 ? 'pm' : 'am');
      const H = (h, x) => (x === 'pm' ? (h % 12) + 12 : h % 12);
      if (sh <= 12 && eh <= 12 && sm < 60 && em < 60) {
        start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), H(sh, smer), sm);
        end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), H(eh, emer), em);
        if (end <= start) end = null, start = null;
      }
    }
    const prices = (p.variants || []).map((v) => v.p).filter((x) => x > 0);
    const tp = title.match(/\$\s?(\d+(?:\.\d{2})?)/);
    const price = prices.length ? Math.min(...prices) : (tp ? +tp[1] : null);
    let clean = title;
    if (dm) clean = clean.replace(dm[0], ' ');
    if (tm && start) clean = clean.replace(tm[0], ' ');
    clean = clean.replace(/\$\s?\d+(?:\.\d{2})?/g, ' ').replace(/\bat the stomp(?:in|ing)['’]?\s*grounds\b/i, ' ').replace(/\bOR\b/g, 'or')
      .replace(/\s{2,}/g, ' ').trim().replace(/[-–|,:]+$/, '').trim();
    const cats = notes.cat || guessCats(title + ' ' + (p.body || ''));
    return {
      handle: p.handle, title: clean || title, raw: title, vendor: p.vendor, date, start, end,
      endAt: end || (date ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59) : null),
      time: start ? timeLabel(start, end) : '', price, priceMax: prices.length ? Math.max(...prices) : price,
      cats, series: notes.series || (/sip happens/i.test(title) ? 'Sip Happens' : ''), notes, body: p.body || '', images: p.images || [],
      variants: p.variants || [], available: (p.variants || []).some((v) => v.a), isPrivate: /\bprivate\b/i.test(title),
      url: `${S.store.shop}/products/${p.handle}`, live: !!p.live,
    };
  }

  /* ---------------------------------------------------------------- loading (live store feed → fallback copy) */
  function bodyText(h) {
    const doc = new DOMParser().parseFromString(String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div)>/gi, '\n'), 'text/html');
    return (doc.body.textContent || '').replace(/[ \t ]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  }
  const SNAP = {}; (S.workshops || []).forEach((w) => { SNAP[w.handle] = w; });
  function fromLive(p) {
    const snap = SNAP[p.handle];
    const sized = (src, w) => src + (src.includes('?') ? '&' : '?') + 'width=' + w + (/\.heic/i.test(src) ? '&format=jpg' : '');
    return {
      handle: p.handle, title: p.title, vendor: p.vendor, live: true, body: bodyText(p.body_html),
      variants: (p.variants || []).map((v) => ({ id: v.id, t: v.title === 'Default Title' ? '' : v.title, p: +v.price, a: !!v.available })),
      images: snap && snap.images.length ? snap.images : (p.images || []).map((i) => ({ src: sized(i.src, 1000), sm: sized(i.src, 500), w: i.width, h: i.height })),
    };
  }
  let loading;
  function load() {
    if (loading) return loading;
    loading = (async () => {
      let liveRaw = null, at = null;
      try {
        const c = JSON.parse(sessionStorage.getItem('sg-classes') || 'null');
        if (c && Date.now() - c.t < 10 * 60e3) { liveRaw = c.d; at = new Date(c.t); }
      } catch (e) { /* ignore */ }
      if (!liveRaw) {
        try {
          const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 6000);
          const r = await fetch(S.store.classesFeed, { signal: ctl.signal, cache: 'no-store' });
          clearTimeout(to);
          if (r.ok) {
            const j = await r.json();
            if (j && Array.isArray(j.products)) {
              liveRaw = j.products.map((p) => ({ handle: p.handle, title: p.title, vendor: p.vendor, body_html: p.body_html, variants: p.variants, images: p.images }));
              at = new Date();
              try { sessionStorage.setItem('sg-classes', JSON.stringify({ t: Date.now(), d: liveRaw })); } catch (e) { /* full */ }
            }
          }
        } catch (e) { /* offline or blocked: use the copy */ }
      }
      const t = now();
      let list;
      if (liveRaw) {
        list = liveRaw.map((p) => parse(fromLive(p)));
        // classes the store has since unpublished stay in the past gallery, never on the calendar as upcoming
        const seen = new Set(list.map((w) => w.handle));
        (S.workshops || []).forEach((w) => { if (!seen.has(w.handle)) { const x = parse(w); if (x.endAt && x.endAt < t) list.push(x); } });
      } else {
        list = (S.workshops || []).map(parse);
      }
      list = list.filter((w) => !w.isPrivate);
      return { list, mode: liveRaw ? 'live' : 'snapshot', at };
    })();
    return loading;
  }
  const isPast = (w, t = now()) => !!(w.endAt && w.endAt < t);
  const upcoming = (list, t = now()) => list.filter((w) => w.date && !isPast(w, t)).sort((a, b) => (a.start || a.date) - (b.start || b.date));
  const undated = (list) => list.filter((w) => !w.date);
  const past = (list, t = now()) => list.filter((w) => isPast(w, t)).sort((a, b) => b.endAt - a.endAt);

  function sourceBadge(res) {
    if (res.mode === 'live') {
      const at = res.at ? res.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
      return `<span class="src-badge" data-mode="live">Read from the shop's Classes &amp; Events list${at ? ` at ${at}` : ''}</span>`;
    }
    return `<span class="src-badge">Using the Dec 27 copy of the shop's class list (the shop couldn't be reached)</span>`;
  }
  function replayBar() {
    const a = asOf(); if (!a) return '';
    return `<div class="replay-bar" role="note"><span><b>Replay:</b> the calendar as it would have looked on ${dateLong(a)}, using the studio's real November lineup. Sold-out flags are as of today.</span><a class="btn btn--sm btn--blue" href="workshops.html">Back to today</a></div>`;
  }

  /* ---------------------------------------------------------------- small renderers */
  const catOf = (w) => w.cats[0] || 'workshop';
  function statusPill(w) {
    if (isPast(w)) return '<span class="ws-status ws-status--past">Wrapped</span>';
    return w.available ? '<span class="ws-status">Seats open</span>' : '<span class="ws-status ws-status--out">Sold out</span>';
  }
  function cardHTML(w) {
    const d = w.date;
    return `<button type="button" class="ws-card" data-w="${esc(w.handle)}" data-cat="${catOf(w)}">
      <span class="ws-date" aria-hidden="true">${d ? `<span><b>${d.getDate()}</b><span>${MON3[d.getMonth()]}</span></span>` : '<span>TBA</span>'}</span>
      <span><h3>${esc(w.title)}</h3><span class="ws-meta">${d ? `<span>${DOW[d.getDay()]}${w.time ? ', ' + w.time : ''}</span>` : '<span>Date not listed</span>'}${w.notes.instructor ? `<span>with ${esc(w.notes.instructor)}</span>` : ''}</span>${statusPill(w)}</span>
      <span class="ws-price">${w.price != null ? money(w.price) : ''}</span></button>`;
  }
  function pastTileHTML(w) {
    const img = w.images[0];
    return `<button type="button" class="past-tile" data-w="${esc(w.handle)}"><div class="frame">${img ? `<img src="${esc(img.sm || img.src)}" alt="" loading="lazy" width="${img.w || 600}" height="${img.h || 600}">` : ''}
      <div class="cap">${esc(w.title)}<small>${w.date ? dateShort(w.date) : ''}${w.notes.instructor ? `, with ${esc(w.notes.instructor)}` : ''}</small></div></div></button>`;
  }

  /* ---------------------------------------------------------------- detail view */
  function ics(w) {
    const p = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
    const st = S.store;
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Stompin Grounds concept//EN', 'BEGIN:VEVENT', `UID:${w.handle}@thestompingroundsms.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
      w.start ? `DTSTART:${p(w.start)}` : `DTSTART;VALUE=DATE:${p(w.date).slice(0, 8)}`, w.end ? `DTEND:${p(w.end)}` : '',
      `SUMMARY:${w.title} at The Stompin' Grounds`, `LOCATION:${st.address} ${st.city}\\, ${st.state} ${st.zip}`, `URL:${w.url}`, 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean);
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
  }
  function openDetail(w, ev) {
    const pastNow = isPast(w), n = w.notes, st = S.store;
    const imgs = w.images.length ? w.images : [];
    const list = (h, arr) => (arr && arr.length ? `<h3>${h}</h3><ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    let reg;
    if (pastNow) {
      reg = `<div class="reg"><b>This class was on ${dateLong(w.date)}.</b><span>Want it back on the calendar? Tell the studio at <a href="tel:${st.phoneHref}">${st.phone}</a>. New dates show up here as soon as they are posted in the shop.</span></div>`;
    } else if (!w.date) {
      reg = `<div class="reg"><b>The listing doesn't give a date.</b><span>Call <a href="tel:${st.phoneHref}">${st.phone}</a> to ask when it runs.</span></div>`;
    } else if (!w.available) {
      reg = `<div class="reg"><b>Sold out.</b><span>Call <a href="tel:${st.phoneHref}">${st.phone}</a> to ask about openings or the next date.</span><a class="btn btn--ghost btn--sm" href="${ics(w)}" download="${esc(w.handle)}.ics" data-no-wipe>${icon('download')} Add to my calendar anyway</a></div>`;
    } else {
      const v = w.variants.find((x) => x.a) || w.variants[0];
      reg = `<form class="reg" data-reg>
        ${w.variants.filter((x) => x.a).length > 1 ? `<div class="field"><label for="rv">Ticket</label><select class="select" id="rv" name="v">${w.variants.filter((x) => x.a).map((x) => `<option value="${x.id}" data-p="${x.p}">${esc(x.t || 'Seat')}, ${money(x.p)}</option>`).join('')}</select></div>` : ''}
        ${n.choice ? `<div class="field"><label for="rc">${esc(n.choice.label)}</label><select class="select" id="rc" name="choice" required data-label="your project choice"><option value="">Choose one</option>${n.choice.options.map((o) => `<option>${esc(o)}</option>`).join('')}</select><span class="small muted">${esc(n.choice.why)}</span></div>` : ''}
        ${n.phone ? `<div class="field"><label for="rp">Phone number</label><input class="input" id="rp" name="phone" type="tel" autocomplete="tel" required data-label="a phone number" placeholder="601-555-0142"><span class="small muted">The studio asks for one in case the class needs to move.</span></div>` : ''}
        <div class="tool-row" style="justify-content:space-between"><span class="lbl" style="font-weight:650">Seats</span>
          <div class="stepper" role="group" aria-label="Seats"><button type="button" data-s="-1" aria-label="One fewer seat">−</button><output name="seats" aria-live="polite">1</output><button type="button" data-s="1" aria-label="One more seat">+</button></div></div>
        <div class="total"><span>Total</span><span data-total>${money(v.p)}</span></div>
        <p class="err" data-err hidden></p>
        <div class="btn-row"><button class="btn" type="submit" style="flex:1">${icon('seat')} Reserve seats</button><a class="btn btn--ghost" href="${ics(w)}" download="${esc(w.handle)}.ics" data-no-wipe>${icon('download')} Calendar</a></div>
      </form>`;
    }
    const html = `<article class="wsd" data-cat="${catOf(w)}">
      <div class="wsd-photos">${imgs.length ? `<div class="main"><img src="${esc(imgs[0].src)}" alt="${esc(w.title)}, from the studio's listing" width="${imgs[0].w || 800}" height="${imgs[0].h || 800}"></div>
        ${imgs.length > 1 ? `<div class="wsd-thumbs">${imgs.map((im, i) => `<button type="button" aria-label="Photo ${i + 1} of ${imgs.length}" aria-pressed="${i === 0}" data-i="${i}"><img src="${esc(im.sm || im.src)}" alt=""></button>`).join('')}</div>` : ''}`
        : `<div class="main" style="background:var(--clay-wash)"><span class="note">No photo in the listing</span></div>`}</div>
      <div>
        <div>${w.cats.map((c) => `<span class="cat-pill" data-cat="${c}" style="background:var(--cat)">${CATS[c] || c}</span>`).join('')}${w.series ? `<span class="cat-pill" style="background:var(--ink)">${esc(w.series)}</span>` : ''}</div>
        <h2>${esc(w.title)}</h2>
        <div class="when">
          <div>${icon('cal')}<span>${w.date ? dateLong(w.date) : 'Date not listed'}</span></div>
          <div>${icon('clock')}<span>${w.time || 'Time not listed in the shop; call the studio'}</span></div>
          <div>${icon('tag')}<span>${w.price != null ? money(w.price) + (w.priceMax > w.price ? '–' + money(w.priceMax) : '') + ' per seat' : 'Price not listed'}</span></div>
          ${n.instructor ? `<div>${icon('user')}<span>Taught by ${esc(n.instructor)}</span></div>` : ''}
          ${n.seats ? `<div>${icon('seat')}<span>${esc(n.seats)}</span></div>` : ''}
          <div>${icon('pin')}<span>${esc(st.address)} ${esc(st.city)}, ${esc(st.state)}</span></div>
        </div>
        ${n.make ? `<h3>What you'll make</h3><p>${esc(n.make)}</p>` : ''}
        ${list("What's included", n.included)}${list('Bring', n.bring)}${list('Good to know', n.good)}
        ${!n.make && w.body ? `<h3>From the listing</h3><p class="raw">${esc(w.body)}</p>` : ''}
        ${reg}
        <p class="src-line">Listed in the shop as “${esc(w.raw)}”. <a href="${esc(w.url)}" target="_blank" rel="noopener">Open the current listing</a></p>
      </div></article>`;
    const m = U.modal({ html, label: w.title, origin: U.originOf(ev), onClose: () => { try { history.replaceState(null, '', setParam('w', null)); } catch (e) { /* */ } } });
    const body = m.body;
    body.addEventListener('click', (e) => {
      const t = e.target.closest('.wsd-thumbs button');
      if (t) { const im = imgs[+t.dataset.i]; $('.main img', body).src = im.src; $$('.wsd-thumbs button', body).forEach((b) => b.setAttribute('aria-pressed', String(b === t))); }
    });
    const form = $('[data-reg]', body);
    if (form) {
      let seats = 1;
      const unit = () => { const s = $('select[name="v"]', form); return s ? +s.selectedOptions[0].dataset.p : (w.variants.find((x) => x.a) || w.variants[0]).p; };
      const paint = () => { $('output[name="seats"]', form).textContent = seats; $('[data-total]', form).textContent = money(unit() * seats); };
      form.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { seats = Math.max(1, Math.min(8, seats + +b.dataset.s)); paint(); } });
      form.addEventListener('change', paint);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const err = $('[data-err]', form);
        const bad = $$('[required]', form).find((i) => !i.value.trim());
        if (bad) { err.hidden = false; err.textContent = `Add ${bad.dataset.label} to reserve.`; bad.focus(); return; }
        err.hidden = true;
        const sel = $('select[name="v"]', form);
        const v = sel ? w.variants.find((x) => String(x.id) === sel.value) : (w.variants.find((x) => x.a) || w.variants[0]);
        const props = { 'Class date': `${dateLong(w.date)}${w.time ? ', ' + w.time : ''}` };
        const c = $('select[name="choice"]', form); if (c) props.Project = c.value;
        const ph = $('input[name="phone"]', form); if (ph) props.Phone = ph.value.trim();
        if (asOf()) props.Note = 'Replay demo';
        window.Cart.add({ id: v.id, handle: w.handle, title: w.title, variant: v.t || 'Workshop seat', price: v.p, qty: seats, img: imgs[0] ? imgs[0].sm || imgs[0].src : '', kind: 'workshop', props });
        m.close();
      });
    }
    try { history.replaceState(null, '', setParam('w', w.handle)); } catch (e) { /* file:// */ }
    return m;
  }
  function setParam(k, v) {
    const u = new URL(location.href);
    if (v == null) u.searchParams.delete(k); else u.searchParams.set(k, v);
    return u.pathname + u.search + u.hash;
  }
  function wireOpeners(root, list) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-w]'); if (!b) return;
      const w = list.find((x) => x.handle === b.dataset.w); if (w) openDetail(w, e);
    });
  }

  /* ---------------------------------------------------------------- home / make teaser */
  async function renderTeaser(el) {
    const res = await load();
    const t = now(), up = upcoming(res.list, t), pa = past(res.list, t);
    const last = pa[0];
    const st = S.store;
    let left;
    if (up.length) {
      left = `<div class="next-list">${up.slice(0, 3).map(cardHTML).join('')}</div>
        <div class="btn-row" style="margin-top:20px"><a class="btn" href="workshops.html">${icon('cal')} Open the workshop calendar</a></div>`;
    } else {
      left = `<div class="board-empty"><span class="note" style="margin-bottom:10px">Fresh paint, new dates soon</span>
        <h3>No new workshop dates are posted yet</h3>
        <p>${last ? `The last class on the board was ${esc(last.title)} on ${dateShort(last.date)}. ` : ''}New classes go up in the shop first, and this calendar picks them up on its own.</p>
        <div class="btn-row"><a class="btn" href="workshops.html">${icon('cal')} Open the calendar</a><a class="btn btn--ghost" href="tel:${st.phoneHref}">${icon('phone')} ${st.phone}</a></div>
        ${asOf() ? '' : '<p class="small muted" style="margin:14px 0 0">Preview: <a href="workshops.html?asof=2026-11-03">replay the calendar on Nov 3, 2026</a> to try registering with the real November lineup.</p>'}
        </div>`;
    }
    el.innerHTML = `${replayBar()}<div class="board"><div>${left}${sourceBadge(res)}</div>
      <div><p class="note note--blue" style="margin-bottom:12px">Made here lately</p><div class="strip" role="list">${pa.slice(0, 8).map((w) => `<div role="listitem">${pastTileHTML(w)}</div>`).join('')}</div>
      <a class="link" href="workshops.html#past">See every past project</a></div></div>`;
    wireOpeners(el, res.list);
  }

  /* ---------------------------------------------------------------- the calendar page */
  async function renderCalendar(root) {
    const res = await load();
    const list = res.list;
    const all = list.filter((w) => w.date);
    const t0 = now();
    const prices = list.map((w) => w.price).filter((x) => x != null);
    const pMin = Math.floor(Math.min(...prices, 0) / 5) * 5, pMax = Math.ceil(Math.max(...prices, 5) / 5) * 5;
    const catsPresent = [...new Set(list.flatMap((w) => w.cats))].sort((a, b) => Object.keys(CATS).indexOf(a) - Object.keys(CATS).indexOf(b));
    const q = new URLSearchParams(location.search);
    const state = {
      view: q.get('view') === 'list' ? 'list' : (matchMedia('(max-width: 760px)').matches && !q.get('view') ? 'list' : 'cal'),
      cats: new Set((q.get('cat') || '').split(',').filter((c) => CATS[c])),
      when: ['week', 'month', 'next', 'weekend'].includes(q.get('when')) ? q.get('when') : 'any',
      max: q.get('max') ? Math.max(pMin, Math.min(pMax, +q.get('max'))) : pMax,
      month: null,
    };
    const up0 = upcoming(list, t0);
    state.month = up0.length ? new Date(up0[0].date.getFullYear(), up0[0].date.getMonth(), 1) : new Date(t0.getFullYear(), t0.getMonth(), 1);

    root.innerHTML = `${replayBar()}
      <div class="cal-tools" role="region" aria-label="Filter workshops">
        <div class="tool-row">
          <div class="tool-group"><span class="lbl" id="f-cat">Kind</span><div class="chips" role="group" aria-labelledby="f-cat">
            <button type="button" class="chip" data-cat-all aria-pressed="true">All</button>
            ${catsPresent.map((c) => `<button type="button" class="chip" data-c="${c}" data-cat="${c}" aria-pressed="false"><span class="dot" style="color:var(--cat)"></span>${CATS[c]}</button>`).join('')}</div></div>
          <div class="seg" role="group" aria-label="View"><button type="button" data-view="cal" aria-pressed="true">${icon('grid')} Calendar</button><button type="button" data-view="list" aria-pressed="false">${icon('list')} List</button></div>
        </div>
        <div class="tool-row">
          <div class="tool-group"><span class="lbl" id="f-when">When</span><div class="chips" role="group" aria-labelledby="f-when">
            ${[['any', 'Any date'], ['week', 'Next 7 days'], ['month', 'This month'], ['next', 'Next month'], ['weekend', 'Weekends']].map(([k, l]) => `<button type="button" class="chip" data-when="${k}" aria-pressed="${state.when === k}">${l}</button>`).join('')}</div></div>
          <div class="tool-group"><label class="lbl" for="f-price">Price</label><div class="range"><input id="f-price" type="range" min="${pMin}" max="${pMax}" step="5" value="${state.max}"><output for="f-price" data-pout></output></div></div>
        </div>
      </div>
      <div data-out></div>
      ${sourceBadge(res)}`;
    const out = $('[data-out]', root);

    const passes = (w) => {
      if (state.cats.size && !w.cats.some((c) => state.cats.has(c))) return false;
      if (w.price != null && w.price > state.max) return false;
      if (state.when === 'weekend' && w.date && ![0, 6].includes(w.date.getDay())) return false;
      const t = now();
      if (state.when === 'week' && w.date && !(w.endAt >= t && (w.start || w.date) - t <= 7 * 864e5)) return false;
      if (state.when === 'month' && w.date && !(w.date.getMonth() === t.getMonth() && w.date.getFullYear() === t.getFullYear())) return false;
      if (state.when === 'next') { const n = new Date(t.getFullYear(), t.getMonth() + 1, 1); if (w.date && !(w.date.getMonth() === n.getMonth() && w.date.getFullYear() === n.getFullYear())) return false; }
      return true;
    };
    const syncURL = () => {
      const u = new URL(location.href);
      const set = (k, v) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
      set('view', state.view === 'list' ? 'list' : ''); set('cat', [...state.cats].join(',')); set('when', state.when === 'any' ? '' : state.when); set('max', state.max < pMax ? state.max : '');
      try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* */ }
    };
    const emptyNote = (ym) => {
      const t = now();
      const future = ym >= new Date(t.getFullYear(), t.getMonth(), 1);
      return future
        ? `<span class="hand">${MON[ym.getMonth()]} is still a blank canvas</span><p style="margin:0 0 12px">No ${state.cats.size || state.max < pMax || state.when !== 'any' ? 'matching ' : ''}workshops are posted for ${MON[ym.getMonth()]} yet. Classes show up here as soon as the studio lists them in the shop.</p><a class="btn btn--sm" href="#signup">Get new dates by email</a>`
        : `<span class="hand">Nothing on the board</span><p style="margin:0">No ${state.cats.size || state.max < pMax || state.when !== 'any' ? 'matching ' : ''}workshops ran in ${MON[ym.getMonth()]}.</p>`;
    };

    function calHTML() {
      const ym = state.month, y = ym.getFullYear(), m = ym.getMonth();
      const first = new Date(y, m, 1), startDow = first.getDay(), days = new Date(y, m + 1, 0).getDate();
      const cells = Math.ceil((startDow + days) / 7) * 7;
      const t = now();
      const evs = all.filter((w) => w.date.getFullYear() === y && w.date.getMonth() === m && passes(w));
      const none = !upcoming(list, t).length;
      let html = `${none ? `<p class="cal-note"><span class="hand">No upcoming workshops are posted yet.</span> New classes show up on this calendar as soon as the studio lists them in the shop. <a href="#signup">Get new dates by email</a></p>` : ''}<div class="cal-head"><h2 aria-live="polite">${MON[m]} ${y}</h2><div class="cal-nav">
        <button class="icon-btn" type="button" data-mv="-1" aria-label="Previous month">${icon('left')}</button><button class="icon-btn" type="button" data-mv="1" aria-label="Next month">${icon('right')}</button></div></div>
        <div class="cal"><div class="cal-grid" role="grid" aria-label="${MON[m]} ${y}">${DOW.map((d) => `<div class="cal-dow" role="columnheader" aria-label="${d}">${d.slice(0, 3)}</div>`).join('')}`;
      for (let i = 0; i < cells; i++) {
        const d = new Date(y, m, 1 - startDow + i);
        const inMonth = d.getMonth() === m;
        const dayEvs = inMonth ? evs.filter((w) => w.date.getDate() === d.getDate()) : [];
        const isToday = d.toDateString() === t.toDateString();
        html += `<div class="cal-day${inMonth ? '' : ' is-out'}${isToday ? ' is-today' : ''}${dayEvs.length ? '' : ' is-empty'}" role="gridcell">
          <span class="n" data-dow="${DOW[d.getDay()].slice(0, 3)}"${isToday ? ' aria-label="Today"' : ''}>${d.getDate()}</span><div class="evs">${dayEvs.map((w) => {
            const p = isPast(w, t);
            return `<button type="button" class="cal-ev${p ? ' is-past' : ''}${!p && !w.available ? ' is-out' : ''}" data-w="${esc(w.handle)}" data-cat="${catOf(w)}" aria-label="${esc(w.title)}, ${dateLong(w.date)}${w.time ? ', ' + w.time : ''}, ${p ? 'already happened' : w.available ? 'seats open' : 'sold out'}">
              <span>${esc(w.title)}</span><small>${w.time ? w.time.replace(/:00/g, '') : 'time not listed'}${p ? ', wrapped' : ''}</small></button>`;
          }).join('')}</div></div>`;
      }
      html += `</div>`;
      if (!evs.length) html += `<div class="cal-empty-month"><div>${emptyNote(ym)}</div></div>`;
      html += `</div><div class="legend" aria-label="Colour key">${catsPresent.map((c) => `<span data-cat="${c}"><i></i>${CATS[c]}</span>`).join('')}<span><i style="background:var(--bisque-2)"></i>Already happened</span></div>`;
      return html;
    }
    function listHTML() {
      const t = now();
      const up = upcoming(list, t).filter(passes);
      const und = undated(list).filter(passes);
      if (!up.length && !und.length) {
        const any = upcoming(list, t).length;
        return `<div class="board-empty" style="max-width:760px"><span class="note">${any ? 'Nothing matches' : 'Fresh paint, new dates soon'}</span>
          <h3 style="margin-top:8px">${any ? 'No upcoming workshops match those filters' : 'No upcoming workshops are posted yet'}</h3>
          <p>${any ? 'Try another kind of class or a wider price range.' : `New classes go up in the shop first, and they appear here on their own. Get them by email, or call <a href="tel:${S.store.phoneHref}">${S.store.phone}</a>.`}</p>
          <div class="btn-row">${any ? '<button class="btn btn--sm" type="button" data-reset>Clear filters</button>' : '<a class="btn btn--sm" href="#signup">Get new dates by email</a>'}
          ${!any && !asOf() ? '<a class="btn btn--sm btn--ghost" href="workshops.html?asof=2026-11-03">Preview: replay Nov 3, 2026</a>' : ''}</div></div>`;
      }
      const groups = {};
      up.forEach((w) => { const k = `${MON[w.date.getMonth()]} ${w.date.getFullYear()}`; (groups[k] = groups[k] || []).push(w); });
      return Object.entries(groups).map(([k, ws]) => `<section class="list-month"><h3>${k}</h3><div class="next-list">${ws.map(cardHTML).join('')}</div></section>`).join('')
        + (und.length ? `<section class="list-month"><h3>Date not listed</h3><div class="next-list">${und.map(cardHTML).join('')}</div></section>` : '');
    }
    function paint(turn) {
      $$('[data-view]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
      $('[data-cat-all]', root).setAttribute('aria-pressed', String(!state.cats.size));
      $$('[data-c]', root).forEach((b) => b.setAttribute('aria-pressed', String(state.cats.has(b.dataset.c))));
      $$('[data-when]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.when === state.when)));
      const r = $('#f-price', root); r.value = state.max; r.style.setProperty('--p', ((state.max - pMin) / (pMax - pMin || 1)) * 100 + '%');
      $('[data-pout]', root).textContent = state.max >= pMax ? 'Any price' : `Up to ${money(state.max)}`;
      out.innerHTML = state.view === 'cal' ? calHTML() : listHTML();
      if (turn && !U.reduce) { const c = $('.cal', out); if (c) { c.classList.add('is-turning'); if (turn < 0) c.classList.add('back'); } }
      syncURL();
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.view) { state.view = b.dataset.view; paint(); }
      else if (b.hasAttribute('data-cat-all')) { state.cats.clear(); paint(); }
      else if (b.dataset.c) { state.cats.has(b.dataset.c) ? state.cats.delete(b.dataset.c) : state.cats.add(b.dataset.c); paint(); }
      else if (b.dataset.when) {
        state.when = b.dataset.when;
        const t = now();
        if (state.when === 'month' || state.when === 'week') state.month = new Date(t.getFullYear(), t.getMonth(), 1);
        if (state.when === 'next') state.month = new Date(t.getFullYear(), t.getMonth() + 1, 1);
        paint();
      } else if (b.dataset.mv) { state.month = new Date(state.month.getFullYear(), state.month.getMonth() + +b.dataset.mv, 1); paint(+b.dataset.mv); }
      else if (b.hasAttribute('data-reset')) { state.cats.clear(); state.when = 'any'; state.max = pMax; paint(); }
    });
    $('#f-price', root).addEventListener('input', (e) => { state.max = +e.target.value; paint(); });
    wireOpeners(out, list);
    paint();

    // past-project inspiration gallery
    const gal = $('#past-gallery');
    if (gal) {
      const pa = past(list, now());
      gal.innerHTML = pa.length ? pa.map(pastTileHTML).join('') : '<p class="muted">Past projects show up here after each class.</p>';
      wireOpeners(gal, list);
    }
    // deep link ?w=handle
    const wq = q.get('w');
    if (wq) { const w = list.find((x) => x.handle === wq); if (w) openDetail(w); }
  }

  window.SG.WS = { load, parse, openDetail, renderTeaser, renderCalendar, upcoming, past, isPast, now, CATS };

  document.addEventListener('DOMContentLoaded', () => {
    $$('[data-ws-teaser]').forEach(renderTeaser);
    const cal = $('#calendar'); if (cal) renderCalendar(cal);
  });
})();
