/* 14 Prime concept — small behaviours only. Every page works with this file switched off. */
(function () {
  'use strict';

  /* ---- menu drawer ---- */
  var btn = document.querySelector('.menu-btn');
  var drawer = document.getElementById('drawer');
  function setDrawer(open) {
    /* the seasonal bar sits above the sticky header, so the header is not always at the very top:
       hang the drawer from wherever the header's bottom edge actually is */
    if (open) drawer.style.top = Math.round(document.querySelector('.head').getBoundingClientRect().bottom) + 'px';
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (btn && drawer) {
    btn.addEventListener('click', function () { setDrawer(!drawer.classList.contains('open')); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) { setDrawer(false); btn.focus(); } });
    window.matchMedia('(min-width: 68.01rem)').addEventListener('change', function (m) { if (m.matches) setDrawer(false); });
  }

  /* ---- restaurant clock: everything is read in Jacksonville time ---- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SERVICE = {
    Sunday: 'brunch 10 AM to 2 PM, dinner 5 PM to 9:30 PM',
    Monday: 'dinner 5 PM to 9:30 PM',
    Tuesday: 'dinner 5 PM to 9:30 PM',
    Wednesday: 'dinner 5 PM to 9:30 PM',
    Thursday: 'dinner 5 PM to 9:30 PM',
    Friday: 'dinner 5 PM to 10:30 PM',
    Saturday: 'brunch 10 AM to 1:30 PM, dinner 5 PM to 10:30 PM'
  };
  var today = null;
  try {
    today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date());
  } catch (e) { today = null; }
  if (today && SERVICE[today]) {
    document.querySelectorAll('[data-today]').forEach(function (el) {
      el.textContent = today + ': ' + SERVICE[today];
    });
    document.querySelectorAll('.hours tr[data-days]').forEach(function (tr) {
      if (tr.getAttribute('data-days').split(' ').indexOf(String(DAYS.indexOf(today))) !== -1) tr.classList.add('today');
    });
  }

  /* ---- Christmas pre-order notice: comes down by itself when ordering closes
          (Dec 18, 11:59 PM Eastern = Dec 19, 04:59 UTC) ---- */
  var season = document.querySelector('.season');
  if (season) {
    var ends = Date.parse(season.getAttribute('data-until'));
    if (isNaN(ends) || Date.now() > ends) season.hidden = true;
  }
  document.querySelectorAll('[data-until-hide]').forEach(function (el) {
    var t = Date.parse(el.getAttribute('data-until-hide'));
    if (!isNaN(t) && Date.now() > t) el.hidden = true;
  });

  /* ---- dinner menu: mark the section being read ---- */
  var mnav = document.querySelector('.mnav');
  if (mnav && 'IntersectionObserver' in window) {
    var links = {};
    mnav.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.remove('on'); });
        var a = links[en.target.id];
        if (a) {
          a.classList.add('on');
          var ul = a.closest('ul');
          ul.scrollTo({ left: a.offsetLeft - ul.offsetLeft - 20, behavior: 'smooth' });
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    document.querySelectorAll('.msec').forEach(function (s) { io.observe(s); });
  }

  /* ---- email sign-up: this preview is not connected to a mailing list ---- */
  document.querySelectorAll('form.intel').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = f.parentNode.querySelector('.intel-msg');
      if (msg) msg.textContent = 'This preview is not connected to the mailing list, so nothing was sent.';
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
