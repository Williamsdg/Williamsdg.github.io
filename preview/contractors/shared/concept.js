/* Williams Digital — concept helper, included by each of the six demo sites.
   1. Applies content edits made in the demo dashboard ("Website Management").
      Edits live in sessionStorage, so they last for this browser session only.
   2. When a site is opened directly (not inside the gallery viewer), adds a small
      "Concept gallery" tab so there is always a way back.
   Usage in a site:  <script src="../shared/concept.js" data-concept="SLUG" defer></script>
   Editable elements: data-wd="headline" | "subhead" | "phone" | "service:<id>" | any key. */
(function () {
  var me = document.currentScript;
  var slug = (me && me.getAttribute('data-concept')) || '';
  var KEY = 'wdc:' + slug + ':content';

  function read() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function apply() {
    var data = read();
    document.querySelectorAll('[data-wd]').forEach(function (el) {
      var k = el.getAttribute('data-wd');
      if (!(k in data) || data[k] == null || data[k] === '') return;
      if (el.getAttribute('data-wd-original') == null) el.setAttribute('data-wd-original', el.textContent);
      if (el.textContent !== data[k]) el.textContent = data[k];
    });
    document.dispatchEvent(new CustomEvent('wd:content', { detail: data }));
  }
  window.WDContent = { key: KEY, read: read, apply: apply };

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }
  ready(function () {
    apply();
    window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
    window.addEventListener('pageshow', apply);

    var framed = false;
    try { framed = window.self !== window.top; } catch (e) { framed = true; }
    if (framed) return;

    var a = document.createElement('a');
    a.href = '../index.html';
    a.className = 'wdc-tab';
    a.setAttribute('aria-label', 'Back to the Williams Digital concept gallery');
    a.innerHTML = '<span aria-hidden="true">←</span><b>Concept gallery</b>';
    var s = document.createElement('style');
    s.textContent =
      '.wdc-tab{position:fixed;left:0;top:50%;z-index:2147483000;transform:translateY(-50%) rotate(180deg);' +
      'writing-mode:vertical-rl;display:flex;align-items:center;gap:8px;padding:14px 7px;' +
      'background:#070710;color:#fff;font:600 11px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;' +
      'text-transform:uppercase;text-decoration:none;border-radius:8px 0 0 8px;' +
      'border:1px solid rgba(255,255,255,.18);border-right:0;box-shadow:0 6px 24px rgba(0,0,0,.35);opacity:.82;' +
      'transition:opacity .2s,padding .2s}' +
      '.wdc-tab:hover,.wdc-tab:focus-visible{opacity:1;padding-left:11px;outline:2px solid #8B5CF6;outline-offset:2px}' +
      '.wdc-tab span{transform:rotate(90deg);font-size:13px}' +
      '.wdc-tab b{font-weight:600}' +
      '@media (max-width:640px){.wdc-tab{top:auto;bottom:30%;transform:rotate(180deg);padding:16px 2px;width:18px;justify-content:center;opacity:.7}.wdc-tab b{display:none}.wdc-tab span{font-size:11px}}' +
      '@media print{.wdc-tab{display:none}}';
    document.head.appendChild(s);
    document.body.appendChild(a);
  });
})();
