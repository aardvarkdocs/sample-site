// Light/dark color scheme: persisted in localStorage and applied as the
// `data-mantine-color-scheme` attribute on <html>. Mantine v7 styles (and this
// theme's CSS) restyle purely from that attribute, so flipping it updates both
// the chrome and the mounted islands. Loaded synchronously in <head> so the
// attribute is set before first paint (no flash).
(function () {
  var KEY = 'aardvark-color-scheme';
  var mql = window.matchMedia('(prefers-color-scheme: dark)');

  // A theme stack that names another attribute (theme.yaml colorSchemeAttribute) gets the scheme
  // applied as that one too: its own rules and the islands read it. The page's base script hands it
  // over. The scheme the page shows is read back from it, the one this script writes last.
  var ATTRS = ['data-mantine-color-scheme'];
  if (window.__aardvarkSchemeAttribute) ATTRS.push(window.__aardvarkSchemeAttribute);
  function written() {
    return document.documentElement.getAttribute(ATTRS[ATTRS.length - 1]);
  }
  // Read as the stylesheet reads it: its light or dark, else the OS's, as when a theme's own
  // script clears it or writes another value.
  function shown() {
    return resolve(written());
  }

  // In-session shadow of the stored pref: localStorage may refuse the write (private
  // browsing, quota) and would then keep reporting the STALE value, so a choice that
  // failed to persist would be reverted by the next OS flip or provider sync.
  var memPref = null;

  // localStorage is a best-effort side channel for that pref, and the three accesses below absorb
  // the browser REFUSING it — nothing else. Touching `window.localStorage` at all throws
  // SecurityError on an opaque origin or when the reader blocks site data (private browsing,
  // "block cookies"); a write throws QuotaExceededError when the origin is out of quota (Safari's
  // private mode reports a 0-byte one), and Firefox surfaces a blocked or corrupt store as
  // NS_ERROR_DOM_QUOTA_REACHED / NS_ERROR_FILE_CORRUPTED. Matched by NAME rather than
  // `instanceof DOMException`, which would both over-match (InvalidStateError is a defect, not a
  // refusal) and under-match a refusal thrown from another realm. Anything else IS a defect — a
  // mistyped key, a renamed API — and is reported instead of hiding as a preference that quietly
  // stops persisting. Reported, never rethrown: this script is render-blocking in <head>, and an
  // escaping throw abandons the rest of it, so `window.aardvarkColorScheme`, the toggle wiring and
  // the view-transition guards would never install — a dead theme toggle and a scheme flash on
  // every navigation. The islands runtime's fallback persist path (used only when this script is
  // absent) needs the same rule, and cannot share this one: it is concatenated verbatim into the
  // generated bundle entry while this is a separately served theme asset, so neither file can
  // import the other. If a copy grows there, change both together.
  var STORAGE_DENIED_NAMES = [
    'SecurityError',
    'QuotaExceededError',
    'NS_ERROR_DOM_QUOTA_REACHED',
    'NS_ERROR_FILE_CORRUPTED',
  ];
  // Reported once per (message, error name) pair: every get(), storage event and write of the
  // attribute probes storage again, so a persistently broken store would otherwise log the same
  // defect on every island mount and every scheme change. Keyed on the name too — not the
  // message alone — so a second, DIFFERENT defect at an already-reported site still surfaces
  // instead of being consumed by the first one's latch.
  var reported = {};
  function reportUnlessDenied(what, e) {
    if (e && STORAGE_DENIED_NAMES.indexOf(e.name) !== -1) return;
    var key = what + '|' + (e && e.name);
    if (reported[key]) return;
    reported[key] = true;
    if (window.console && console.error) console.error('Aardvark: ' + what, e);
  }
  // The store, or null when it is absent or unreadable — reading the property is itself an access
  // that can throw, and an Android WebView built without DOM storage leaves it null outright.
  function storage() {
    try {
      return window.localStorage || null;
    } catch (e) {
      reportUnlessDenied('could not reach localStorage', e);
      return null;
    }
  }

  // What the store held when this page last loaded, saved or followed a choice (null: none). When it
  // holds anything else, another page, or a script of the site's own, has saved or cleared the
  // choice since: follow(), below.
  var lastStored = null;
  function stored() {
    var store = storage();
    try {
      return store ? store.getItem(KEY) : lastStored;
    } catch (e) {
      // Refused read: no news, so what it last held. Where every read is refused that is null, so
      // 'auto', which is what a first-time reader gets anyway.
      reportUnlessDenied('could not read the saved color scheme', e);
      return lastStored;
    }
  }

  // The store as it is, not lastStored: a script of the site's own may save under KEY, unheard here.
  function pref() {
    var v = memPref || stored();
    // Sanitized on read, not just on write: anything on the page can scribble on localStorage.
    return v === 'light' || v === 'dark' ? v : 'auto';
  }

  function resolve(p) {
    if (p === 'dark' || p === 'light') return p;
    return mql.matches ? 'dark' : 'light';
  }

  function apply(p) {
    var scheme = resolve(p);
    ATTRS.forEach(function (attr) {
      document.documentElement.setAttribute(attr, scheme);
    });
  }

  // Run immediately, before the body paints — no animation on the initial scheme.
  lastStored = stored();
  apply(lastStored);

  // Record the reader's platform here too — this is the one script that runs in
  // <head> before first paint. The search keycap ships both modifiers and theme.css
  // shows ⌘ on Apple / Ctrl elsewhere off this attribute, so the right key paints
  // immediately instead of flashing Ctrl then swapping to ⌘ once the island hydrates.
  // The keycap has no other platform probe, so keep this render-blocking in <head>
  // (don't defer/async it or drop it from a custom theme) — without it the keycap
  // stays on its Ctrl default. Dark mode already needs this script, so it's a hard dep.
  try {
    var apple = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent || '');
    document.documentElement.setAttribute('data-aardvark-platform', apple ? 'mac' : 'other');
  } catch (e) {
    // No expected failure here, so anything caught is a defect; the keycap just keeps its Ctrl
    // default, which is not worth abandoning the rest of this render-blocking script over.
    if (window.console && console.error) console.error('Aardvark: could not detect the platform', e);
  }

  // The site-wide cross-document @view-transition (theme.css `@view-transition { navigation: auto }`)
  // cross-fades the old page into a snapshot of the new one. Chromium captures that inbound snapshot
  // before this render-blocking script's data-mantine-color-scheme attribute is reflected, so the
  // snapshot is painted from CSS alone — the :root default plus the prefers-color-scheme block in
  // theme.css — i.e. it follows the OS scheme, NOT the reader's stored choice. The fallback covers
  // the theme's own variables, but it cannot cover every attribute-gated dark rule in Mantine's
  // generated CSS or in project CSS. In dark mode those rules therefore paint an incomplete/light
  // inbound snapshot before the real attribute lands. Skip the transition when that can happen (the
  // page then swaps like a reload, which never flashes):
  //   1. Same-URL re-navigation — clicking the tab/link for the page you're already on. The crossfade
  //      is pointless there (identical content) and is the most reproducible flash.
  //   2. The resolved page is dark: even on a dark OS, attribute-gated Mantine/project styles are
  //      missing from the attribute-less inbound snapshot.
  //   3. The reader chose light on a dark OS: the OS-following inbound snapshot is the opposite of
  //      their choice. (Dark on a light OS is already covered by case 2.)
  // Genuine page-to-page crossfades remain only when both the page and OS are light, where the
  // attribute-less snapshot is complete.
  // Skip on BOTH ends — pageswap from the outgoing document, pagereveal from the incoming one (and a
  // render-blocking <head> script is the only place a pagereveal listener registers early enough).
  // The two sides source NavigationActivation differently ON PURPOSE: PageSwapEvent exposes
  // `.activation`; PageRevealEvent does NOT (only `.viewTransition`), so the incoming side reads
  // `navigation.activation` (and the same-URL test simply no-ops where the Navigation API is absent).
  function sameUrlNav(act) {
    return !!(act && act.from && act.entry && act.from.url === act.entry.url);
  }
  function skipFlashyTransition(vt, act) {
    if (!vt) return;
    var resolved = shown();
    var schemeOverridesOS = resolved !== (mql.matches ? 'dark' : 'light');
    if (sameUrlNav(act) || resolved === 'dark' || schemeOverridesOS) vt.skipTransition();
  }
  addEventListener('pageswap', function (e) { skipFlashyTransition(e.viewTransition, e.activation); });
  addEventListener('pagereveal', function (e) {
    var nav = typeof navigation !== 'undefined' ? navigation : null;
    skipFlashyTransition(e.viewTransition, nav && nav.activation);
  });

  // Cross-fade the scheme change with the View Transitions API: the browser snapshots
  // the page, runs apply() to flip the scheme, then cross-fades old -> new on the
  // compositor (see ::view-transition rules in theme.css). No page-wide per-element
  // transition, so nothing is clobbered, there's no recalc storm, and no first-paint
  // flash. Falls back to an instant switch where unsupported or under reduced motion.
  // startViewTransition's callback is async, so work that must run AFTER the scheme
  // flips (e.g. updateButtons) is threaded through `afterApply` and invoked there.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Applies the CURRENT pref at callback time, never one captured at scheduling time: callers
  // persist first, so a stacked transition settles on the newest choice, not a superseded one.
  function applyAnimated(afterApply) {
    if (!document.startViewTransition || reduceMotion.matches) {
      apply(pref());
      if (afterApply) afterApply();
      return;
    }
    try {
      var vt = document.startViewTransition(function () {
        apply(pref());
        if (afterApply) afterApply();
      });
      // Skipped/interrupted transitions (rapid toggles, a nav mid-fade) reject these: normal
      // shedding, not an error to surface.
      vt.ready.catch(function () {});
      vt.finished.catch(function () {});
    } catch (e) {
      // Synchronous startViewTransition failure: settle instantly instead.
      apply(pref());
      if (afterApply) afterApply();
    }
  }

  // The one persist path, null to clear: memPref keeps pref() truthful even when the storage write
  // fails. Nothing locks the store, so another page's save can land on either side of this write:
  // noting what was there just before it, then what it left, tells an older choice from a newer one.
  function persist(p) {
    memPref = p || 'auto';
    lastStored = stored();
    var store = storage();
    if (!store) return;
    try {
      if (p) store.setItem(KEY, p);
      else store.removeItem(KEY);
      lastStored = p;
    } catch (e) {
      // Refused write: memPref above already keeps pref() truthful, so only durability across a
      // reload is lost — in a browser the reader configured to forget site data.
      reportUnlessDenied(
        p ? 'could not save the color scheme' : 'could not clear the saved color scheme',
        e
      );
    }
  }

  function setPref(p) {
    persist(p);
    applyAnimated(updateButtons);
  }

  function updateButtons() {
    var resolved = shown();
    document.querySelectorAll('.aardvark-theme-toggle').forEach(function (btn) {
      // The label names the scheme this click switches TO (the opposite of the current one). The
      // template supplies both, already localized, as data-label-light / data-label-dark (run
      // through t()); fall back to English so a custom theme that omits them still gets a label.
      var label =
        resolved === 'dark'
          ? btn.getAttribute('data-label-light') || 'Switch to light mode'
          : btn.getAttribute('data-label-dark') || 'Switch to dark mode';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    });
  }

  // Small global API so islands that render their OWN color-scheme control (e.g. the AI
  // assistant's in-panel theme button, which hydrates after this render-blocking <head>
  // script has already bound the static .aardvark-theme-toggle buttons) can flip the scheme
  // through the SAME path — reusing the persisted pref + View-Transitions cross-fade instead
  // of duplicating it. Callers read the current scheme off the <html> attribute, as the
  // stylesheet does: its light or dark, else the OS's, which resolve(value) gives.
  // set/clear route Mantine's own setColorScheme/clearColorScheme (a custom snippet may call
  // them) through this one write path; without them such a call flips the attribute but never
  // persists, and the next navigation reverts the reader's choice.
  //
  // Their shared tail. A transition runs only when the theme's attribute (written()), read as the
  // stylesheet reads it (shown()), shows another scheme: on vark alone that is Mantine's, which
  // Mantine, the mirror and this script only ever set to light or dark. Otherwise the theme's
  // styles already show the scheme, as after Mantine wrote its attribute before calling the manager
  // or a theme's script wrote or removed its own, so any attribute still behind is written at once,
  // as the mirror would, and the labels refreshed. A transition there would animate nothing, the
  // mirror's copy reaching Mantine's attribute before the page is captured, or, with no mirror,
  // fade vark's styles, which read Mantine's, in after the theme's own had switched; and clicks
  // made during one land on the page root.
  function settle(p) {
    var scheme = resolve(p);
    if (shown() !== scheme) {
      applyAnimated(updateButtons);
      return;
    }
    ATTRS.forEach(function (attr) {
      if (document.documentElement.getAttribute(attr) !== scheme) {
        document.documentElement.setAttribute(attr, scheme);
      }
    });
    updateButtons();
  }

  // A choice saved or cleared on another page replaces this page's own: in another tab, which sends
  // a storage event, or while the browser kept this page for Back, which may send none. It applies
  // at once, with no cross-fade, since the reader made it elsewhere. An event only says when to look,
  // whatever store or key it names: where two tabs save together, re-reading the store leaves both
  // on the choice it kept.
  function follow() {
    var now = stored();
    if (now === lastStored) return;
    lastStored = now;
    memPref = null;
    apply(now);
  }
  addEventListener('storage', follow);
  addEventListener('pageshow', follow);
  // The labels follow every write of the attribute they're read from, whoever makes it: a theme
  // script's own control, or Mantine's provider. The page looks at the store then too: a control of
  // the site's own that saves under KEY sends this page no event, and its choice, unnoted, would
  // hide a change back.
  new MutationObserver(function () {
    updateButtons();
    follow();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: [ATTRS[ATTRS.length - 1]],
  });

  window.aardvarkColorScheme = {
    // This page takes a choice saved on another (follow(), above), so its islands do too. A script
    // that keeps its page as it was leaves this out, as its get() may read the new choice anyway.
    followsOtherPages: true,
    // An island starts from this, and writes it on <html>. So the page takes a choice it finds here
    // before hearing of it: unnoted, that choice changed back meanwhile would look like none.
    get: function () {
      follow();
      return pref();
    },
    resolve: function (p) {
      return resolve(p);
    },
    toggle: function () {
      var resolved = shown();
      setPref(resolved === 'dark' ? 'light' : 'dark');
    },
    set: function (p) {
      if (p !== 'light' && p !== 'dark' && p !== 'auto') return;
      // No same-pref early return: settle also repairs a lagging or overwritten attribute.
      persist(p);
      settle(p);
    },
    clear: function () {
      persist(null);
      settle('auto');
    },
  };

  function init() {
    document.querySelectorAll('.aardvark-theme-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.aardvarkColorScheme.toggle();
      });
    });
    updateButtons();
    // Follow OS changes only while the user hasn't made an explicit choice. The labels follow
    // every one: an attribute a theme script cleared shows the OS's scheme, whatever the choice.
    mql.addEventListener('change', function () {
      if (pref() === 'auto') applyAnimated(updateButtons);
      else updateButtons();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
