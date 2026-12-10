/* THE WOOD concept — dashboard sign-in.

   DEMO: there is no account and no password. The gate below only explains that and lets
   the visitor in. Nothing is stored except a flag for this browser tab.

   PRODUCTION plan (not active in this concept):
     - Sign-in is handled by a hosted auth service (Supabase Auth): the owner's email plus a
       password, or a one-time link sent to that email. No passwords live in this code.
     - Every dashboard request carries the signed-in session; the database only accepts
       changes from accounts on the shop's staff list (row level security), so the public
       site can read published content but can never write.
     - Commerce: the Shopify Admin token stays on the server (a small serverless function).
       The browser never sees it. Checkout, payments and customer accounts stay on Shopify.
     - Sessions expire, and the owner can sign out everywhere from the dashboard.

   To switch on, replace `provider` with an adapter exposing the same three methods.
*/
(function () {
  'use strict';
  var FLAG = 'wood.admin.demo';
  var demoProvider = {
    name: 'demo',
    current: function (concept) { try { return sessionStorage.getItem(FLAG + '.' + concept) ? { email: 'demo', role: 'owner' } : null; } catch (e) { return null; } },
    signIn: function (concept) { try { sessionStorage.setItem(FLAG + '.' + concept, '1'); } catch (e) {} return Promise.resolve({ email: 'demo', role: 'owner' }); },
    signOut: function (concept) { try { sessionStorage.removeItem(FLAG + '.' + concept); } catch (e) {} return Promise.resolve(); }
  };
  var provider = demoProvider;

  function gate(concept, opts, done) {
    var el = document.createElement('div');
    el.className = 'gate';
    el.innerHTML =
      '<div class="gate__card">' +
      '<img class="gate__logo" src="' + opts.logo + '" alt="The Wood">' +
      '<h1 class="slab gate__title">' + opts.title + '</h1>' +
      '<p class="gate__p">This is a demonstration dashboard, so there is nothing to sign in to. Changes you make here are saved in this browser only and show up on the demo website.</p>' +
      '<button class="btn btn--red btn--block" type="button" id="gateGo">Open the demo dashboard</button>' +
      '<p class="gate__fine">On the live site this screen asks for your email and password, or sends a one-time sign-in link to your inbox. Only accounts you approve can get in.</p>' +
      '<a class="ulink gate__back" href="' + opts.back + '">Back to the proposal</a>' +
      '</div>';
    document.body.appendChild(el);
    el.querySelector('#gateGo').addEventListener('click', function () {
      provider.signIn(concept).then(function (u) { el.remove(); done(u); });
    });
    el.querySelector('#gateGo').focus();
  }

  window.WoodAuth = {
    require: function (concept, opts, done) {
      var u = provider.current(concept);
      if (u) { done(u); return; }
      gate(concept, opts, done);
    },
    signOut: function (concept) { return provider.signOut(concept).then(function () { location.reload(); }); },
    provider: function () { return provider.name; }
  };
})();
