---
description: The default theme is full, editable HTML source in themes/vark/. Override
  the layout and styles however you like.
heading: Theming
heading-icon: fa-solid fa-palette
icon: fa-solid fa-brush
menu: docs
title: Theme & customization
weight: 40
---

# Theme & customization

A **theme** is a self-contained folder: HTML templates, the CSS, JS, fonts, and logos they
use, and the **component library** your pages are written with. aardvark ships one theme,
**`vark`** (the default docs theme), as **full, editable source** — there's no hidden layout.

## Where the theme lives

The bundled `vark` theme is packaged with aardvark at `aardvark/themes/vark/`. `vark new`
copies its layout, styles and scripts into your project at **`themes/vark/`** — that's your
editable copy, and a project-local `themes/<name>/` wins over the bundled theme of the same
name, so you own the full source. Edit the files right there in `themes/vark/`. The theme's
built-in components, its islands and its `theme.yaml` stay in aardvark and are layered under
your folder (see [Layers and `theme.yaml`](/theming/component-library/#layers-and-themeyaml)),
so they keep up with aardvark upgrades.

For a one-off tweak where you don't want to fork the whole theme, drop a single file in
**`templates/`** instead: any file there overrides the same-named file in the active
theme (delete it to fall back). So `themes/vark/` is "I own this theme" and `templates/`
is "I'm patching one file of it". A layout override there is named `default.html`; the
older name `base.html` still works but warns at build time.

Theme CSS/JS/asset files must sit at the **top level** of the theme (or `templates/`) —
only top-level files are emitted to `/_aardvark/`, with per-build fingerprinted
filenames. Keep nested assets (images, icon sets, extra fonts) in `static/`
instead, where the whole tree is copied and fingerprinted.

## The theme's component library

A theme also carries the **component library** your pages are written with. Every
`{% raw %}{% tag %}{% endraw %}` — `{% raw %}{% button %}{% endraw %}`,
`{% raw %}{% tabs %}{% endraw %}`, `{% raw %}{% card %}{% endraw %}`,
`{% raw %}{% changelog %}{% endraw %}`, `{% raw %}{% openapi %}{% endraw %}` and the rest — is a
Markdown definition in the theme's `components/` folder, backed by React components: the
theme's own, in its `islands/` folder, and those of the library it's built on. Only the tags
aardvark's template engine handles itself belong to aardvark: `raw`,
[`include`](/components/extras/include/), and two that carry build guarantees.
[`visibility`](/components/extras/visibility/) shows a block to human readers of the HTML page,
to AI agents reading its Markdown, or to both, and [`target`](/components/extras/target/) names a
region for Content Reach.

{% include '/_partials/open-source-library.md' %}

Another theme can ship a completely different library, with its own tags, built on another React
component library that runs on the React version aardvark bundles: its `theme.yaml` names the
islands runtime and the base library its islands use (see
[A theme's runtime](/theming/component-library/#a-themes-runtime)). The
[site chrome](/theming/component-library/#the-themes-islands) — search, the Ask AI assistant and
the rest of aardvark's own interface — ships with aardvark in plain HTML elements that take
the theme's colors, and a theme can
[replace](/theming/component-library/#replacing-the-site-chrome) any piece of it, as `vark`
does with Mantine. A theme that builds on nothing (`extends: null`) has every piece, and its
site bundles Mantine only if the theme or the project uses it.

You don't copy the library to change it. A definition in your project's `components/` with the
same `name:` replaces the theme's definition of that tag, and a `snippets/<Name>.jsx` replaces
the theme's React component of that name — see [Custom components](/authoring/custom-components/)
and [Custom snippets](/authoring/custom-snippets/). How a theme folder of your own is layered over
the packaged theme, what `theme.yaml` holds, which aardvark modules an island may import and what
an island declares so aardvark can read its props: [Theme component library](/theming/component-library/).

## Files

- **`themes/vark/default.html`** — the page layout, rendered by the same `{% raw %}{% %}{% endraw %}`
  engine as your content. It places the header, sidebar nav, content slot, TOC,
  and the "Was this page helpful?" widget. **Every theme but `vark` must provide a `default.html`**
  — it's the layout used for any page that doesn't pick another.
- **`themes/vark/theme.scss`** — the color system and chrome styles. The `$`-variables at the
  top are the single source of truth for every color (light + dark); compiled to
  `/_aardvark/theme-<sha>.css` at build time. See [Colors](#colors). In source
  templates, keep writing `/_aardvark/theme.css`; aardvark rewrites it during the build.
- **`themes/vark/color-scheme.js`** — light/dark handling (see [Light & dark mode](/theming/dark-mode/)).
- **`themes/vark/components/`** — the theme's built-in components, such as
  `{% raw %}{% callout %}{% endraw %}` and `{% raw %}{% button %}{% endraw %}`: one `.md`
  definition per tag (`callout.md`, `button.md`, …), written the way your own
  [custom components](/authoring/custom-components/) are. `vark new` doesn't copy the folder; the
  packaged one is layered under yours, and a definition you add there replaces the packaged one
  for the same tag (see
  [Layers and `theme.yaml`](/theming/component-library/#layers-and-themeyaml)).
- **`themes/vark/islands/`** — your own versions of the theme's React components, and not copied by
  `vark new` either. To edit a piece of the site chrome, such as the search box or the reader
  assistant, run `vark eject Search`: it copies the piece here (see
  [Replacing the site chrome](/theming/component-library/#replacing-the-site-chrome)).
- **`themes/vark/theme.yaml`** — optional, and not copied by `vark new`. It is merged over the
  packaged theme's own `theme.yaml` (see
  [Layers and `theme.yaml`](/theming/component-library/#layers-and-themeyaml)), for
  example to add React component libraries the site calls from Markdown beyond Mantine and your
  own snippets. A `componentLibraries:` block in your `aardvark.config.yaml` can add to these,
  replace one, or remove one without touching the theme; this site declares its libraries there
  (see [Component libraries](/components/extras/component-libraries/)).
- **`themes/vark/THIRD_PARTY_NOTICES`** — the copyright notices and license texts for the
  third-party code in the theme: the Mermaid and Markdeep diagram scripts, the styles it adapts
  from Markdeep and Shiki, and the Tabler icons on its code-block buttons. A build publishes it in
  `/_aardvark/THIRD_PARTY_NOTICES.txt`, followed by the licenses of the npm packages in your
  site's component bundle and of the Tabler icons in its pages, so your site carries the notices
  for the code it serves. A theme
  of your own, or `templates/`, can ship its own file of that name (with or without `.txt`); the
  build adds it to that same file.

## Selecting a theme

The active theme is `theme.name` in `aardvark.config.yaml`; it defaults to `vark`:

```yaml
theme:
  name: vark            # the default — a bundled theme, or one you ship yourself
```

To ship your own theme, drop its folder at `themes/<name>/` in your project (it must
contain a `default.html`) and point `theme.name` at it. Its top-level templates and assets come
from that folder whole, so it holds every one its layout uses (copying `themes/vark/` is the
[usual start](#starting-a-theme-of-your-own)); what it builds on is vark's components, islands and component libraries (see
[Building on another theme](/theming/component-library/#building-on-another-theme)). A
project-local `themes/<name>/` wins over a bundled theme of the same name; an unknown name warns
and falls back to `vark`, so a typo never breaks the build. Per-file `templates/` overrides still
apply on top of whichever theme is active.

## Page templates

Every page uses the theme's `default.html` unless it asks for another. A theme can hold
any number of templates beside `default.html` (e.g. `landing.html`, `blog.html`); a page
opts into one with a `pagetype:` front-matter key:

```yaml
---
title: Launch
pagetype: landing      # renders with the theme's landing.html
---
```

`pagetype: landing` resolves `landing.html` through the same cascade as the default
layout (your `templates/landing.html` first, then the active theme's). A `pagetype:`
that names a template the theme doesn't have warns at build time and falls back to
`default.html`, so a misspelling degrades gracefully instead of failing. The value must
be a bare template name — anything with a slash or `..` in it is rejected with a warning
and the page renders with `default.html`; `pagetype: default` is the same as leaving it
unset.

This site ships a `landing.html` in its `templates/` folder and a page that opts into it.
Here's the whole template, read straight from the file so it never drifts from what
actually renders:

```html src="../../templates/landing.html" title="templates/landing.html" lines
```

{% card icon="layout-2" title="See it live" cta="Open the landing example" href="/theming/landing-example/" accent="grape" %}
The landing example renders with `landing.html` instead of `default.html` — same theme,
a different layout (no sidebar, a centered hero).
{% endCard %}

## What the layout receives

`default.html` (and any `pagetype:` template) is rendered with these variables (in
addition to the usual `data`/`site`/`config`/`page`):

| Variable | Contents |
| --- | --- |
| `content` | The rendered page HTML |
| `not_found_html` | The 404 page's "Were you looking for…" search suggestions island; `""` on every other page (see below) |
| `title` | The page title, as plain text: print it with `escape(title)` |
| `nav_html` | The page's isolated left nav, built from front-matter menus |
| `breadcrumbs_html` | The breadcrumb trail (an island), or `""` |
| `toc_html` | The on-this-page table of contents: the page's second and third-level headings |
| `headings` / `render_toc(headings)` | The page's headings of the first four levels, each with its `level`, `text` and `slug` (its id), read as `heading.level`. `render_toc` draws a list as `toc_html` is drawn, from the second and third-level headings of those you hand it |
| `render_nav(items, page_url)` | Draws a menu of your own as `nav_html` is drawn, from a list of entries with a `label`, a `link` and, for a section, its `items` |
| `page_actions_html` | The **Edit this page**, **Report an issue** and **Ask a question** links (`""` when off) |
| `markdown_menu_html` | The **View in Markdown** button and its menu (`""` when off) |
| `version_banner_html` | The notice on a page of an older version, `""` on every other |
| `languages` / `versions` | This page in each of the site's languages and versions, for the layout to draw a picker from: lists whose entries have a `label`, a `url` and `selected`. `languages` has one entry on a site in one language, and `versions` is empty on a page without versions. The `url` has your `basePath` already, for the `value` of an `<option>`, as in vark. aardvark adds it to every `href`, so a link takes `choice['url'].removeprefix(config.base_path)` |
| `versions_enabled` / `current_version` / `version_label` | Whether the site has [versions](/versioning/), and the id and the label of the one this page is in, `""` on a page without versions |
| `last_modified_iso` / `published_iso` | The day the page last changed, as `YYYY-MM-DD`, from `lastmod` in its front matter or its last git commit, and the day an article of a [taxonomy](/components/extras/taxonomy/) was published, where its byline in `content` lacks it. Each is `""` when there is none, and on a page with `lastModified: false`; so is the first when both are the same day |
| `page_url` | The current page's URL |
| `full_title` | The complete `<title>` text, the page title and the site's name, as plain text: print it with `escape(full_title)` |
| `seo_head` | The canonical, robots, Open Graph / Twitter, hreflang, and JSON-LD tags |
| `base_script` | The inline `<script>` handing the page's scripts what only the build knows: the deploy base path, and the theme's color scheme attribute where it isn't Mantine's, as `window.__aardvarkSchemeAttribute`, which vark's `color-scheme.js` and `mermaid-init.js` read. Place it ahead of `color-scheme.js`. `""` when there is nothing to hand over |
| `theme_style` | The inline `<style>` with the resolved theme variables (palette, syntax colors, background image) |
| `layout_class` | The page's `mode:` class for the layout grid (`aardvark-mode-wide`, …), `""` for the default layout |
| `lang` | The page's language code |
| `brand_html` / `tabs_html` | The header brand and the horizontal tab bar |
| `top_buttons_html` / `search_html` | The header call-to-action buttons and the search box |
| `ai_assistant_html` / `survey_html` | The reader assistant and the survey card (`""` when off) |
| `taxonomy_cloud_html` | A taxonomy's tag cloud on a page that shows one, `""` on every other |
| `page_feedback` | Whether the page has the "Was this page helpful?" rating, which the layout mounts itself, as vark's does |
| `ai_assistant_on` / `ai_config_url` | Whether the reader assistant is on, and the address of its settings. The rating reaches your [dashboard](/analytics/#ratings-in-the-aardvark-cloud-dashboard) when the layout passes it these as `aiEnabled` and `configUrl`, as vark's does |
| `footer_html` / `powered_by_html` | The site-wide footer and the Powered-by line (`""` when off) |
| `banner_html` / `banner_id` | The announcement banner and its id (`""` when there is none) |
| `css_files` / `js_files` | Your root CSS/JS assets, already rewritten to fingerprinted build URLs |
| `head_extra` / `body_extra` | Integration + islands tags |
| `table_attrs` | The attributes that switch the [sorting or filtering](/authoring/tables/#turning-sorting-or-filtering-off) of tables off, for the element that holds `content`, as vark's `tables.js` reads them (`""` when both are on) |
| `page_has_twoslash` / `hovercards_enabled` / `glossary_enabled` | Whether the page has a [Twoslash](/authoring/twoslash/) code block, and whether the site has previews on its links and [cards on its terms](/definitions/#reader-facing-hover-cards). vark's layout loads `twoslash.css`, `hovercard.js` and `glossary.js` by them |
| `t(key)` / `escape(s)` | Translate a UI string into the page's language; escape plain text for use in HTML, in an attribute or between tags |
| `asset(path)` | Resolve a stable path (`/_aardvark/theme.css`, `/img/logo.svg`) to its fingerprinted build URL |

`powered_by_html`, and `brand_html` on a site with a logo, hold a light image and
a dark one, and the theme's stylesheet hides the one that doesn't suit the page's
color scheme. The classes to do it by are `aardvark-powered-by-light` and
`aardvark-powered-by-dark`, and `aardvark-logo-light` and `aardvark-logo-dark`.

aardvark goes by three names in the page around them, all of which vark has:

- the class `aardvark-content`, on the element that holds `content`. The colors of the page's code
  and [Content Reach](/content-reach/) depend on it.
- an element out of sight with the id `aardvark-live`, `role="status"` and `aria-live="polite"`,
  where a copied code block is announced to screen readers.
- `data-aardvark-platform="mac"` on `<html>`, set by a script in the `<head>` for a reader on a Mac.
  The search box and the reader assistant's button then show <kbd>⌘</kbd> for their shortcut.
  Without it they show <kbd>Ctrl</kbd>, which works there too.

Apart from the [site chrome](/theming/component-library/#replacing-the-site-chrome), the HTML in these
variables has classes to style it by and no look of its own. Four things in it are easy to miss.

**Pictures** come at their own size, or as wide as the page allows, until a rule gives them another,
such as `1em` for an icon: the one after each heading (`.aardvark-heading-anchor svg`), those in
`nav_html` and `tabs_html` (`.aardvark-nav-icon svg` and `img.aardvark-nav-icon`), in `page_actions_html` (`.aardvark-page-action-icon`)
and in `markdown_menu_html` (`.aardvark-md-menu-icon`), the logo in `brand_html` (`.aardvark-logo`), and in
`content` the icon in the header of a code block (`.aardvark-icon`) and the picture of an article's author
(`.aardvark-byline-avatar`).

**Lines of code** in a block with a title, line numbers, a highlight or a diff have no line break between
them, and run together until each is a block: `.aardvark-code-line { display: block; }`. An empty one keeps its
height with `.aardvark-code-line:empty::after { content: "\00a0"; }`.

**Text for screen readers alone**, such as the word after a count in `nav_html`, has the class
`aardvark-visually-hidden`, and the stylesheet takes it out of sight.

**Four buttons** do nothing until the theme has a copy of vark's script for them, the layout loads it,
and the stylesheet hides (`display: none`) what the button opens or closes:

| Button | Script | What to hide |
| --- | --- | --- |
| `.aardvark-nav-toggle`, beside a section in `nav_html` | `nav.js`. It looks for `nav_html` in an element with the class `aardvark-sidebar` | `.aardvark-nav-branch:not(.aardvark-open) > .aardvark-nav-subtree-wrap` |
| `.aardvark-tab-trigger`, a tab with `items:` in `tabs_html` | `tabs.js` | `.aardvark-tab-menu:not(.aardvark-open) > .aardvark-tab-dropdown` |
| `.aardvark-md-menu-toggle`, in `markdown_menu_html` | `md-menu.js` | `.aardvark-md-menu:not(.aardvark-open) > .aardvark-md-menu-dropdown` |
| `.aardvark-banner-close`, in `banner_html` | `banner.js`, loaded in the `<head>`. It reads `data-aardvark-banner` on `<html>`, which holds `banner_id` | `[data-aardvark-banner-hidden] .aardvark-banner` |

The arrow on each of the first three is an empty element for the stylesheet to draw
(`.aardvark-nav-caret` and `.aardvark-tab-caret`). In a theme without the script, what the button opens
or closes stays in view, and the stylesheet hides the button instead. A tab's button holds the tab's
name, so it stays: without `tabs.js`, open and close it from the layout, as the [small
theme](#starting-a-theme-of-your-own) does. A theme without `md-menu.js` leaves `markdown_menu_html`
out: some buttons in the menu need that script too.

Because it's the same engine, you can use Python, `component(...)`, and
`asset(path)` in the layout too — e.g. embed a Mantine component in the header
or construct a dynamic URL to a fingerprinted static asset.

The built-in `vark` theme renders `not_found_html` just before `content`
(`{% raw %}{% not_found_html %}{% content %}{% endraw %}`). It's empty on normal pages, so it's harmless
everywhere — but a **fully custom `default.html` must include the
`{% raw %}{% not_found_html %}{% endraw %}` slot** to get the search-powered 404 suggestions (see
[Search → 404 suggestions](/search/#404-suggestions)). Omitting it degrades gracefully: the 404 page
still shows your static `404.md`, just without the "Were you looking for…" island.

## Starting a theme of your own

**From vark.** Copy the folder and select the copy. The site looks the same, with everything vark
has, and every file in the copy is yours to change:

```bash
cp -R themes/vark themes/brand
```

In `aardvark.config.yaml`:

```yaml
theme:
  name: brand
```

`vark new` puts `themes/vark/` in a new site; for a site without one, take it from a new site.

**From a small theme.** To design the pages yourself, put these three files in `themes/brand/`
instead, and select it the same way. They make a plain page with the site chrome in place, light or
dark as the reader's system is. The theme builds on nothing, so it has no Mantine and none of vark's
tags, such as `{% raw %}{% callout %}{% endraw %}`: define the ones your pages use in its
`components/` (see [Custom components](/authoring/custom-components/)). To keep vark's, start from
vark, whose `theme.scss` holds much of their look.

A tag the theme doesn't define stops the build. The home page of a new site has vark's `callout`,
Mantine's `Button` and a snippet built on that, `Counter`, so take the three out of it first.

The settings:

```yaml src="_starter/theme.yaml" title="themes/brand/theme.yaml"
```

The layout:

```html src="_starter/default.html" title="themes/brand/default.html" lines expandable
```

The stylesheet:

```scss src="_starter/theme.scss" title="themes/brand/theme.scss" lines expandable
```

It leaves out what vark does with a script (opening and closing parts of the menu, the light and dark
button, the copy button on code, sorting tables, drawing diagrams) and the **View in Markdown** menu, the pickers for
languages and versions, and the page's dates. For any of these, take the script and its lines from
vark's `default.html` and `theme.scss`.

## Nav

The horizontal tabs are the only navigation configured in `aardvark.config.yaml`
(`tabs:`, each with a `label`, a `link`, and an `id`). The left sidebar is a property
of the content: a page joins a tab's menu with `menu: <tab-id>` in its front matter,
nests under another page with `parent: <id>`, orders itself with `weight:`, and can
put a section divider above itself with `heading:`. Each tab gets its own isolated
tree, and the current page is highlighted automatically with its ancestor branches
expanded. See [Navigation menus](/authoring/navigation/) for the full mechanism,
including sections that assemble themselves from folders.

## Breadcrumbs

Every page (except the home page) gets a breadcrumb trail at the top of the
content. The trail is
**menu-based**, not URL-based: aardvark finds the page in its tab's sidebar tree and
reads *tab → section → ancestors → page*. It leads with the page's owning tab, then
the `heading:` divider that groups the page (if there is one), then each ancestor
branch, then the page itself — on this site the Installation page shows
`Docs / Getting Started / Installation`, and the Button reference shows
`Docs / Components / Built-in Components / Buttons / Button`. A page that belongs to
no tab menu falls back to `Home / <page title>` (its `navtitle` when set). Ancestor pages link to themselves,
the tab crumb links when the tab has a `link:`, a section divider is a label only,
and the last crumb — the current page — never links.

It's on by default. Turn it off — or tune it — with a top-level `breadcrumbs:`
block in `aardvark.config.yaml`:

```yaml
breadcrumbs: false            # disable entirely
```

```yaml
breadcrumbs:
  enabled: true               # default
  home: true                  # keep the leading crumb — the owning tab, or Home (default true)
  homeLabel: Home             # label of the Home fallback crumb (localized like nav labels)
  separator: "/"              # the separator between crumbs (defaults to "/")
```

Individual pages can opt out without touching the config: set `breadcrumb: false`
in a page's front matter to hide the trail on just that page. This site's Changelog,
Blog, and Support pages all do it — each is the landing page of its own tab, so its
trail would just repeat the tab's name above the title (`Changelog / Changelog`).
This hides only the *visible* trail — the page's hover-card preview and its
`BreadcrumbList` structured data still reflect its place in the hierarchy.

Labels and links are localized per language just like the sidebar nav. The
trail is rendered into the `breadcrumbs_html` layout variable, so editing
`themes/vark/default.html` lets you move or restyle it.

## Colors

Every color on the site is declared once, in your theme's **`themes/vark/theme.scss`** — the
single source of truth. Run `vark new` to get an editable copy of the theme in your project,
then edit the `$`-variables at the top of `theme.scss`. The file is compiled to
`/_aardvark/theme-<sha>.css` at build time (with [Sass](https://sass-lang.com)), and the rest
of the stylesheet only ever references those variables — so changing one value recolors the
whole site. Your theme source can still link `/_aardvark/theme.css`; the output HTML is
rewritten to the fingerprinted URL.

The colors you'll change most are **light/dark pairs**, so both schemes are covered:

```scss
// Chrome
$bg-light:      #ffffff;   $bg-dark:      #1a1b1e;   // page background
$fg-light:      #1a1b1e;   $fg-dark:      #c9c9c9;   // body text
$surface-light: #f5f3ff;   $surface-dark: #221d33;   // cards & panels

// Brand — primary also drives links, focus rings & active nav, and seeds the Mantine island
// palette, so color="primary" / color="secondary" resolve in components.
$primary-light:   #7048e8;  $primary-dark:   #a78bfa;
$secondary-light: #0ca678;  $secondary-dark: #38d9a9;

// Code & tables get their own knobs. The default theme keeps them a neutral grey ($neutral,
// below) rather than the brand-tinted $surface used for cards — retint freely.
$neutral-light: #f8f9fa;           $neutral-dark: #25262b;
$code-bg-light:         $neutral-light;  $code-bg-dark:         $neutral-dark;  // fenced code blocks
$code-inline-bg-light:  $neutral-light;  $code-inline-bg-dark:  $neutral-dark;  // `inline code`
$table-stripe-light:    $neutral-light;  $table-stripe-dark:    $neutral-dark;  // zebra rows
$table-header-bg-light: $fg-light;       $table-header-bg-dark: $fg-dark;        // header band
```

Keep `$bg-light` light, `$bg-dark` dark, and both opaque. Mantine's components bring their own
text and fill colors for each scheme: on a dark `$bg-light`, accordion titles would still be black
and cards still white. The header and dialogs have the page's color, so text would show through them.

Because it's real Sass, you can **derive** shades instead of hand-picking each one — the
active-nav fill is just `rgba($primary-light, 0.12)`, so it tracks the brand automatically. The full set of
variables — chrome, brand, code, tables, diff, plus advanced semantic colors (API method chips,
status dots, shadows), which have one value for both schemes — sits grouped and commented at the
top of `theme.scss`.

The brand `primary` link color is checked by the build-time [contrast audit](/accessibility/),
so custom-brand links stay WCAG-readable on both schemes.

> **Moved from config.** Colors used to be set under `theme.colors` in `aardvark.config.yaml`.
> That's been replaced by `theme.scss`; a `theme.colors` block in config is now ignored (the
> build warns and points you here).

## Page background

Give the whole page a background image with `theme.backgroundImage`. Drop the file in
`static/` and point at it — the image layers over the background color and shows through
behind the content, sidebar, and TOC (the header keeps its solid band):

```yaml
theme:
  backgroundImage: /backgrounds/page.svg   # one image, sensible defaults
```

Use a mapping for a separate dark-mode image and to control placement:

```yaml
theme:
  backgroundImage:
    light: /backgrounds/light.svg   # light mode (also used in dark unless `dark` is set)
    dark: /backgrounds/dark.svg     # optional dark-mode image
    size: cover                     # how it's scaled
    position: center                # where it's anchored
    repeat: no-repeat               # whether it tiles
    attachment: scroll              # scroll with the page, or `fixed` to stay put (desktop only)
```

Each knob takes a friendly word **or** any raw CSS value, so you can do whatever CSS allows:

| Knob | Options | What it does |
| --- | --- | --- |
| `size` | `cover` / `fill` / `scaled` · `fit` (contain) · `stretch` · `original` · a length like `400px` | How the image is scaled. `cover` fills the page, cropping overflow; `fit` shows all of it. |
| `position` | `center` · `top` · `bottom` · `left` · `right` · pairs like `right top` · `50% 20%` | Where the image is anchored. |
| `repeat` | `no-repeat` / `once` · `tile` / `tiled` (repeat) · `horizontal` · `vertical` | Whether and how it tiles. |
| `attachment` | `scroll` (default) · `fixed` · `local` | `scroll` moves the image with the page; `fixed` keeps it still (a parallax look) — but `fixed` is **unsupported on iOS Safari**, so it's a desktop-only opt-in. |

The defaults (when you set only an image) are `cover` · `center` · `no-repeat` · `scroll` —
a full-bleed image. Add `attachment: fixed` for a parallax background that stays put as you
scroll, but only target desktop with it: iOS Safari doesn't support fixed backgrounds. For a
small repeating texture, set `size: original` and `repeat: tile` instead.

The image also extends up through the sticky header and tab bar — but only with
`attachment: fixed`, where it's viewport-locked and lines up seamlessly with the page. Under
the default `scroll` the bars stay solid (the image would otherwise be sized to each bar's own
box and seam at the edge), and the background lives on the page body alone.

## Favicon

Set the browser-tab (and bookmark) icon with `theme.favicon`. Drop the file in
`static/` and point at it — the extension sets the `<link type>`, so an SVG scales to
any tab size:

```yaml
theme:
  favicon: /favicon.svg
```

Ship several formats by passing a list — the browser picks the best one it can render,
which is handy for a legacy `.ico` fallback alongside a scalable SVG:

```yaml
theme:
  favicon:
    - /favicon.svg
    - /favicon.ico
```

Leave it unset and the browser just probes `/favicon.ico` on its own.

## Powered by Aardvark

Every page ends with a small **Powered by Aardvark** footer linking to
[aardvarkdocs.com](https://aardvarkdocs.com). Its logo swaps with the active light/dark
scheme, just like the header brand.

It's on by default. Sites with any [build-time AI](/ai-features/) feature enabled —
`ai.frontmatter`, `ai.examples`, or `ai.skills` (the reader-facing assistant alone doesn't
count) — can remove it from `aardvark.config.yaml`:

```yaml
poweredBy: false              # honored with ai.frontmatter / ai.examples / ai.skills on
```

With none of those build-time AI features on the link is kept — the attribution is genuinely appreciated — so
`poweredBy: false` there is ignored, and the build prints a friendly note. Either way the
footer is wrapped in a stable id, so you can always hide it with one line of CSS (in a root
stylesheet or `themes/vark/theme.scss`):

```css
#aardvark-powered-by { display: none; }
```

## Syntax highlighting

Fenced code blocks are highlighted at build time with
[Pygments](https://pygments.org) — no client-side JavaScript. Choose a color theme
for each scheme under `theme.syntax`:

```yaml
theme:
  syntax:
    theme: one-light       # light-mode preset
    themeDark: one-dark    # dark-mode preset
```

Set `enabled: false` under `theme.syntax` to turn highlighting off entirely — code blocks
then render as plain `<pre><code>` with no token coloring.

`theme` and `themeDark` accept any Pygments style — for example `monokai`, `dracula`,
`nord`, `github-dark`, `solarized-light`, `solarized-dark`, or `gruvbox-dark` — plus the
built-in `one-light` / `one-dark` pair used by default. A named preset also sets the code
block's background so themes like Monokai look right. A name Pygments doesn't know warns
at build time and keeps the built-in default.

To fine-tune, override individual token colors by name (these win over the preset).
Light colors go under `colors:`, dark under `colorsDark:`:

```yaml
theme:
  syntax:
    colors:                # light
      keyword: "#a626a4"
      string: "#50a14f"
      comment: "#a0a1a7"
    colorsDark:            # dark
      keyword: "#c678dd"
      string: "#98c379"
```

The recognized token names are `comment`, `keyword`, `constant`, `string`, `number`,
`function`, `builtin`, `decorator`, `class`, `variable`, `attribute`, `tag`,
`operator`, and `heading` (Markdown headings inside a code sample).

### Code block labels

Tag each fenced block with its language so it highlights correctly — `python`, `yaml`,
`bash`, `json`, and so on. aardvark template examples have a dedicated `aardvark` label
that colors the `{% raw %}{% %}{% endraw %}` directives — tag and attribute names and their
values — and renders the surrounding Markdown body.

Shell fences (`bash`, `sh`, `shell`, `zsh`) color the command name, flags, variables, and
`NAME=value` assignments — more than Pygments' stock bash lexer, which leaves bare commands
and their arguments uncolored.
