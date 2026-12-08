/* TWO5 agency site: the pieces that are drawn from data.
 *
 * The build runs these in Node to put real content in the HTML, and the browser runs the
 * same functions again whenever the store changes. One template, two callers, so the page
 * you get without JavaScript and the page you get after a dashboard edit cannot drift apart.
 *
 * Every function takes (data, h) where h supplies: esc, img(key,size), profileUrl(slug),
 * playerUrl(slug), src(key), date(v), base.
 */
(function (root) {
  'use strict';

  var TAGS = { welcomed: 'Welcomed 2026', sample: 'Sample profile', added: 'New to the roster' };

  function fullName(a, h) {
    return a.nick ? h.esc(a.first) + ' <span class="nick">“' + h.esc(a.nick) + '”</span> ' + h.esc(a.last) : h.esc(a.name);
  }

  /* Small marker for a publicly reported detail TWO5 has not signed off yet. */
  function pending(a, srcKey, h) {
    var s = srcKey && h.src(srcKey);
    if (a.approved || a.status === 'sample') return '';
    var name = s ? h.esc(s.name) : 'Publicly reported';
    var link = s && s.url ? '<a href="' + h.esc(s.url) + '" target="_blank" rel="noopener">' + name + '</a>' : name;
    return '<span class="src">' + link + '<i> · pending TWO5 confirmation</i></span>';
  }

  var R = {
    tagFor: function (a) { return TAGS[a.status] || TAGS.added; },
    fullName: fullName,
    pending: pending,

    /* ---- athlete card (homepage showcase + directory) */
    card: function (a, h) {
      var site = a.site && a.site.enabled;
      var where = [a.school, a.location].filter(Boolean).join(', ');
      return '<article class="acard acard--' + h.esc(a.status) + '" data-slug="' + h.esc(a.slug) + '">' +
        '<div class="acard__art" aria-hidden="true"><span>' + h.esc(a.pos) + '</span></div>' +
        (a.photo ? '<img class="acard__photo" src="' + h.img(a.photo, 'sm') + '" alt="" loading="lazy">' : '') +
        '<p class="acard__tag">' + R.tagFor(a) + '</p>' +
        '<div class="acard__body">' +
        '<p class="acard__pos">' + h.esc(a.position) + '<span>' + h.esc(a.level) + (a.classYear ? ', class of ' + h.esc(a.classYear) : '') + '</span></p>' +
        '<h3 class="acard__name"><a href="' + h.profileUrl(a.slug) + '">' + fullName(a, h) + '</a></h3>' +
        '<div class="acard__more">' +
        (where ? '<p class="acard__where">' + h.esc(where) + '</p>' : '') +
        '<p class="acard__bio">' + h.esc(a.bio) + '</p>' +
        '<p class="acard__links"><span class="acard__go">View profile</span>' +
        (site ? '<a class="acard__site" href="' + h.playerUrl(a.slug) + '" data-curtain="' + h.esc(a.slug) + '">Visit ' + h.esc(a.first) + '’s website</a>' : '') +
        '</p></div></div></article>';
    },

    /* The last card in the homepage showcase. */
    joinCard: function (h) {
      return '<article class="acard acard--join"><div class="acard__art" aria-hidden="true"><span>You</span></div>' +
        '<div class="acard__body"><p class="acard__pos">The next name on this list</p>' +
        '<h3 class="acard__name"><a href="' + h.base + 'join/">Join the family</a></h3>' +
        '<div class="acard__more"><p class="acard__bio">Tell us who you are and where you play. Someone from TWO5 will reach out.</p>' +
        '<p class="acard__links"><span class="acard__go">Start your application</span></p></div></div></article>';
    },

    /* ---- media spotlight */
    mediaTile: function (m, h, big) {
      return '<button class="vtile' + (big ? ' vtile--big' : '') + '" type="button" data-video="' + h.esc(m.id) + '">' +
        '<span class="vtile__frame"><img src="' + h.img(m.poster, big ? '' : 'sm') + '" alt="" loading="lazy">' +
        '<span class="vtile__play" aria-hidden="true"></span>' +
        (m.url ? '' : '<span class="vtile__slot">Video slot</span>') + '</span>' +
        '<span class="vtile__text"><span class="vtile__kind">' + h.esc(m.kind) + '</span>' +
        '<span class="vtile__title">' + h.esc(m.title) + '</span></span></button>';
    },
    media: function (list, h) {
      if (!list.length) return '<p class="empty">No videos yet. Add one in the dashboard.</p>';
      return '<div class="media__lead">' + R.mediaTile(list[0], h, true) + '</div>' +
        '<div class="media__rail">' + list.slice(1).map(function (m) { return R.mediaTile(m, h, false); }).join('') + '</div>';
    },

    /* ---- news */
    news: function (list, h) {
      if (!list.length) return '<p class="empty">No announcements yet.</p>';
      return list.map(function (n) {
        var link = n.athlete ? ' <a href="' + h.profileUrl(n.athlete) + '">Read the profile</a>' : '';
        return '<article class="nitem"><p class="nitem__date">' + h.esc(h.date(n.date)) + (n.sample ? '<span>Sample post</span>' : '') + '</p>' +
          '<h3>' + h.esc(n.title) + '</h3><p>' + h.esc(n.text) + link + '</p></article>';
      }).join('');
    },

    /* ---- testimonials (only approved ones are ever shown) */
    testimonials: function (list, h) {
      var ok = (list || []).filter(function (t) { return t.approved; });
      if (!ok.length) return '';
      return '<h2 class="h2">In their words</h2><div class="tgrid">' + ok.map(function (t) {
        return '<figure class="tq"><blockquote>' + h.esc(t.quote) + '</blockquote><figcaption>' + h.esc(t.name) +
          (t.role ? '<span>' + h.esc(t.role) + '</span>' : '') + '</figcaption></figure>';
      }).join('') + '</div>';
    },

    /* ---- athlete profile on the agency site */
    profile: function (a, h) {
      if (!a || !a.visible) {
        return '<section class="pf pf--none"><div class="wrap"><h1 class="h1">This profile is not published.</h1>' +
          '<p class="lede">It may be hidden while details are confirmed.</p>' +
          '<p><a class="btn" href="' + h.base + 'athletes/">See the full roster</a></p></div></section>';
      }
      var site = a.site && a.site.enabled;
      var sample = a.status === 'sample';
      var facts = (a.facts || []).map(function (f) {
        return '<div class="spec"><dt>' + h.esc(f.k) + '</dt><dd>' + h.esc(f.v) + pending(a, f.src, h) + '</dd></div>';
      }).join('');
      var stats = (a.stats || []).map(function (s) {
        return '<li><b data-count="' + h.esc(s.value) + '">' + h.esc(s.value) + '</b><span>' + h.esc(s.label) + '</span>' + pending(a, s.src, h) + '</li>';
      }).join('');
      var honors = (a.honors || []).map(function (x) { return '<li>' + h.esc(x.t) + pending(a, x.src, h) + '</li>'; }).join('');
      var portrait = a.photo
        ? '<figure class="pf__photo"><img src="' + h.img(a.photo) + '" alt="' + h.esc(a.name) + '"></figure>'
        : '<div class="pf__slot" role="img" aria-label="Portrait placeholder"><span>' + h.esc(a.pos) + '</span><p>' +
          (sample ? 'Sample profile' : 'Portrait slot. Awaiting rights-cleared photography.') + '</p></div>';
      return '<section class="pf">' +
        '<div class="pf__top"><div class="wrap">' +
        '<p class="crumb"><a href="' + h.base + 'athletes/">Athletes</a><span aria-hidden="true">/</span>' + h.esc(a.name) + '</p>' +
        '<p class="pf__tag">' + R.tagFor(a) + '</p>' +
        '<h1 class="pf__name">' + fullName(a, h) + '</h1>' +
        '<p class="pf__meta">' + [a.position, a.level + (a.classYear ? ', class of ' + a.classYear : ''), a.school, a.location].filter(Boolean).map(h.esc).join('<i aria-hidden="true"></i>') + '</p>' +
        '</div></div>' +
        '<div class="wrap pf__grid">' +
        '<div class="pf__side">' + portrait +
        (site ? '<a class="btn btn--red pf__site" href="' + h.playerUrl(a.slug) + '" data-curtain="' + h.esc(a.slug) + '">Visit ' + h.esc(a.first) + '’s website</a>' : '') +
        '<a class="btn btn--line" href="' + h.base + 'partners/?athlete=' + encodeURIComponent(a.slug) + '">Ask about working with ' + h.esc(a.first) + '</a>' +
        '</div>' +
        '<div class="pf__main">' +
        (sample ? '<p class="note">This is a sample profile. It shows the layout only and does not describe a real person.</p>' : '') +
        (a.about || []).map(function (p) { return '<p class="pf__p">' + h.esc(p) + '</p>'; }).join('') +
        (!sample && !a.approved ? '<p class="note">Details on this page are publicly reported and shown with their source. They are marked pending until TWO5 Sports confirms them.</p>' : '') +
        (facts ? '<h2 class="h3">Profile</h2><dl class="specs">' + facts + '</dl>' : '') +
        (stats ? '<h2 class="h3">By the numbers</h2><ul class="pstats">' + stats + '</ul>' : '') +
        (honors ? '<h2 class="h3">Honors</h2><ul class="phonors">' + honors + '</ul>' : '') +
        '</div></div></section>';
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  else root.T5R = R;
})(typeof window !== 'undefined' ? window : this);
