// Render ```mermaid fenced blocks into inline SVG, client-side.
//
// The Markdown renderer emits each ```mermaid block as <pre class="mermaid">…source…</pre>.
// This script no-ops unless such a block is present, so diagram-free pages never fetch the
// multi-megabyte mermaid bundle. Diagrams are themed to the color scheme the page shows and
// re-rendered when it changes: a toggle, or the OS's while the page follows it.
(function () {
  var blocks = Array.prototype.slice.call(document.querySelectorAll('pre.mermaid'));
  if (!blocks.length) return;

  // mermaid.run() overwrites each <pre> with its SVG, so stash the source to allow a
  // re-render on a theme change. textContent decodes the HTML entities back to raw source.
  blocks.forEach(function (el) { el.dataset.src = el.textContent; });
  document.documentElement.classList.add('aardvark-mermaid'); // CSS hides source until drawn

  // The page's scheme attribute (a theme's own, which base_script hands over, else Mantine's), read
  // as the stylesheet reads it: its light or dark, else the OS's.
  var attr = window.__aardvarkSchemeAttribute || 'data-mantine-color-scheme';
  var os = window.matchMedia('(prefers-color-scheme: dark)');
  function scheme() {
    var value = document.documentElement.getAttribute(attr);
    return value === 'dark' || (value !== 'light' && os.matches) ? 'dark' : 'default';
  }

  function draw() {
    window.mermaid.initialize({ startOnLoad: false, theme: scheme(), securityLevel: 'strict' });
    blocks.forEach(function (el) {
      el.removeAttribute('data-processed'); // allow re-processing on a redraw
      el.textContent = el.dataset.src;      // restore source as text, so it stays escaped
    });
    window.mermaid.run({ nodes: blocks });
  }

  var s = document.createElement('script');
  s.src = (window.__aardvarkBase || '') + '/_aardvark/mermaid.min.js';
  s.onload = function () {
    draw();
    // Redraw when the scheme shown changes, so diagram colors follow the page.
    var last = scheme();
    function redraw() {
      if (scheme() !== last) { last = scheme(); draw(); }
    }
    new MutationObserver(redraw).observe(document.documentElement, {
      attributes: true,
      attributeFilter: [attr],
    });
    os.addEventListener('change', redraw);
  };
  s.onerror = function () {
    // If the bundle can't load, reveal the raw diagram source rather than hiding it forever.
    document.documentElement.classList.remove('aardvark-mermaid');
  };
  document.head.appendChild(s);
})();
