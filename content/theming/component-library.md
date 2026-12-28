---
description: What a theme's components and islands build on — how theme folders layer, the
  theme.yaml keys, the modules aardvark provides to islands, replacing the site chrome, island
  metadata and the core interfaces.
icon: fa-solid fa-shapes
menu: docs
title: Theme component library
weight: 43
---

# Theme component library

A theme ships the components your pages use: the `{% raw %}{% tag %}{% endraw %}` definitions in
its `components/` folder, the React islands they mount in `islands/`, and the extra component
libraries its `theme.yaml` declares. The packaged `vark` theme is one such library. This page is
the contract a theme's library is written against, theme API `"1.1"`: how theme folders layer,
what `theme.yaml` holds, which aardvark modules an island may import, and what an island declares
so that aardvark can read its props. How to write a component itself is in
[Custom components](/authoring/custom-components/).

## Layers and `theme.yaml`

aardvark reads a theme as **layers**: the packaged theme of that name (only `vark` ships), then
your `themes/<name>/` on top of it. Part of a theme merges across the layers, and part doesn't:

- A theme's **`components/`** and **`islands/`** folders and its **`theme.yaml`** are merged
  across the layers. A file in your folder replaces the packaged file of the same name, and
  everything you don't override keeps coming from aardvark, new components included when you
  upgrade. Every `.md` file in `components/` is a component definition, as in your project's own
  `components/` (a `README.md`, `CONTRIBUTING.md` or `CHANGELOG.md` excepted).
- The **top-level templates and assets** (`default.html`, `theme.scss`, the scripts) are not
  merged: they come from the top theme folder alone, with `templates/` on top (see
  [Theme & customization](/theming/#where-the-theme-lives)). A `themes/vark/` without a
  `default.html`, such as one that holds only `islands/`, gets each file it lacks from the packaged
  `vark`. So does a folder of another name if `templates/` has no `default.html` either, and the build
  warns of that. Otherwise a file that is missing is not filled in, except the three aardvark's own markup
  loads: `pwa.js`, for the reader assistant's **Install app** button, and the two "Powered by" logos,
  `powered-by-light.svg` and `powered-by-dark.svg`. A page with a Mermaid or Markdeep diagram also
  loads `mermaid-init.js` or `markdeep-init.js`, which a theme with diagrams copies from `vark`: the
  first with `mermaid.min.js`, the second with `markdeep.min.js` and, from `theme.scss`, the
  `.aardvark-markdeep-diagram` rules and the `--aardvark-markdeep-…` colors they use.

`vark new` sets up exactly this: it copies the top-level files, not the theme's `theme.yaml`.
A folder whose `theme.yaml` declares `themeApi` is a **complete** theme instead: it replaces the
packaged theme of the same name rather than layering over it (it still builds on the theme it
extends, below). Use that for a theme you maintain in full: a complete `vark` builds on no
other theme unless its `theme.yaml` says `extends:`, so none of the packaged built-in components
lie beneath it; it defines the ones its pages use in its own `components/`, and a piece of the
[site chrome](#replacing-the-site-chrome) its `islands/` don't hold is aardvark's own. Its components
follow the rules aardvark's own do: each needs a
[Python body](/authoring/custom-components/#python-bodies), and an unknown front-matter key
stops the build. An island under a name the packaged theme defines, or one with an
`@aardvark-island` comment, is treated as the packaged ones are, so a complete copy of `vark`
builds exactly as the packaged theme does; an island of its own with no comment is your
code, like a snippet (see [Island metadata](#island-metadata)). A folder without `themeApi` follows the rules of your
project's `components/`, and its islands are your own code, like
[snippets](/authoring/custom-snippets/): aardvark doesn't read their props for search, PDF or the
Markdown export.

### Building on another theme

A theme named anything other than `vark` builds on the packaged `vark`: its `components/`,
`islands/` and `theme.yaml` go on top of vark's, so they only need the files the theme changes.
Its top-level templates and assets don't layer; they come from its own folder whole.
`extends:` in its `theme.yaml` names another theme to build on, and `extends: null` builds on
nothing:

```yaml
# themes/brand/theme.yaml
extends: vark        # the packaged vark plus your themes/vark/; null for none
```

A `themes/vark/` without `themeApi` is a layer of the packaged `vark`, so `extends: null` there doesn't
take vark away. Give the theme a name of its own.

`extends` names a theme in your `themes/` folder or a packaged one, with both of its layers.
Without it, a theme builds on the packaged `vark` alone, so a `themes/vark/` folder left in the
project doesn't change a site whose theme is another. A value that isn't a plain theme name, a
theme that doesn't exist, a loop, or a chain of more than four `extends` links stops the chain
at that theme with a build warning. The theme then builds on the packaged `vark`, unless the
chain already reached `vark`, so a typo there doesn't break the build either.

### `theme.yaml` keys

| Key | What it does |
| --- | --- |
| `themeApi` | The theme API version the theme is written against, as a quoted `"MAJOR.MINOR"` string: `"1.1"` today, and a theme written against `"1.0"` still builds. Declaring it makes the folder a complete theme. Keep the quotes: YAML reads an unquoted `1.10` as the number `1.1`. A theme that needs a newer theme API than your aardvark implements stops the build, naming both versions. |
| `extends` | The theme this one builds on (see above). |
| `componentLibraries` | Extra React component libraries, merged one key at a time over the layers below: an entry replaces the one with the same key, and `<key>: null` removes it. The packaged `vark` declares `charts` and `carousel`. See [Component libraries](/components/extras/component-libraries/). |
| `runtime` | The islands runtime the theme's islands render through: `module`, and optionally `css` and `noDomRef`. The packaged `vark` names `@aardvark/islands/mantine-runtime`. See [A theme's runtime](#a-themes-runtime). |
| `baseLibrary` | The React component library the theme's islands are built on: `key`, `package`, `vocabulary` and optionally `meta` (its components' [metadata](#island-metadata)), or `null` for none. The packaged `vark`'s is Mantine. |
| `nativeMap` | The island that gets the map runtime aardvark ships for `{% raw %}{% map %}{% endraw %}`, or `null`: one of the theme's own islands, by name. The packaged `vark`'s is `Map`. |
| `colorSchemeAttribute` | The attribute on `<html>` that holds the reader's color scheme, `light` or `dark`: a `data-` name of lowercase letters, digits and hyphens (`data-theme`). The theme's script sets it and its stylesheet styles dark mode from it. aardvark sets it too: to the scheme a reader picks with the reader assistant's light/dark button and, where the theme has no script, to the system's on the [installed app's page](/ai-assistant/#install-it-as-an-app). So dark colors need a rule keyed on it, even beside one in `@media (prefers-color-scheme: dark)`. vark's `color-scheme.js` sets it beside Mantine's `data-mantine-color-scheme` once the layout's [`base_script`](/theming/#what-the-layout-receives) names it, so a layer over vark can name one and keep vark's script. aardvark reads the theme's colors from the stylesheet's `:root` rules, merged as on the page: the plain ones, those keyed on it, those keyed on Mantine's where the page sets that too, and those inside `@media (prefers-color-scheme: …)`. It keys the dark styles it adds itself (code highlighting, a dark background image) on the attribute too, and hands it to the theme's runtime as `ctx.colorScheme.attribute`. When any of the site's islands render through `@aardvark/islands/mantine-runtime`, as vark's do, aardvark keeps Mantine's attribute in step with it from before first paint, so the theme's script sets only its own. A theme that names none, the packaged `vark` among them, uses Mantine's. |

`runtime`, `baseLibrary`, `nativeMap` and `colorSchemeAttribute` are each taken whole from the
highest layer that declares them, but a piece of the [site chrome](#replacing-the-site-chrome) a
theme ships keeps that theme's `runtime`. In a complete theme an unknown key, a malformed value or a
file the theme names but doesn't have stops the build; in a folder without `themeApi` it warns
and is ignored, and the layer below it stands. A `theme.yaml` that can't be read, as a file or
as YAML, stops the build in any folder, since aardvark can't tell whether it declares `themeApi`.
So does the `themes/` folder, a theme folder, or its `components/` or `islands/`, when it is a
symlink to nothing or a file. `theme.yaml` is build input: a built site never serves it.

## The theme's islands

A theme's `islands/` folder holds its React components. Each `.jsx` or `.tsx` file is one
island, named by its file: `Card.jsx` is the island the `{% raw %}{% card %}{% endraw %}`
component mounts, and what `component('Card')` names. A file whose name starts with `_` is a
helper the islands beside it import (`import { normalizeComment } from './_treeHelpers'`),
never an island itself, and an island's stylesheet sits beside it (`Card.jsx` imports
`./Card.css`). An island or helper in your folder replaces the packaged one of the same name
whatever its extension: your `ArticleCard.tsx` replaces `ArticleCard.jsx`, in the listings that
show article cards too, since vark's islands import one another without the extension
(`./ArticleCard`). Write your imports that way too. A `.js` or `.ts` file named like an island
is not one: the build skips the islands bundle, with a warning naming both files, until one is
renamed. Every island a site uses is bundled into one script and one stylesheet. Only the
files at the top of `islands/` are bundled (`.jsx`, `.tsx`, `.js`, `.ts`, `.css` and `.json`,
which an island imports as data, except a `package.json`, `tsconfig.json` or `jsconfig.json`,
which esbuild reads as settings), so keep helpers there too: an island that imports a file that
is not bundled (one in a subfolder, say), or a stylesheet whose `url(./…)` names an image, gets
a build warning naming the import, and the bundle fails. Two file names that differ only in letter
case would be one file on a case-insensitive disk, and two islands or helpers whose names do
(`Tabs.jsx`, `tabs.tsx`) are one import, so the build bundles the first (the lower layer's) and
warns about the other; the islands that are that file or import it render as their static
placeholders.

Your islands compile with the `tsconfig.json` (or `jsconfig.json`) in your site's root folder or,
without one, the nearest above it. One inside `themes/` isn't read. That file affects an island as it
does a [custom snippet](/authoring/custom-snippets/#write-one): with `"jsx": "react"`, for example,
each needs `import React from 'react'`, a copy of one of vark's included. A copy that
[`vark eject`](/cli/#vark-eject-piece) makes once the file is there works as it is.

The listing islands (`KnowledgeBase`, `ArticleList` and `Changelog`) take the English defaults of
their headings, buttons and messages from `islands/_ui_strings.json`, and the build localizes
and translates those labels from the same file. A copy of it in your `islands/` replaces the
packaged one whole, so keep every label it has: the build stops before it starts, naming the
file and each label yours leaves out.

The site chrome is the search box, the reader assistant, the header buttons
and the other pieces [Replacing the site chrome](#replacing-the-site-chrome) lists, each an
island. aardvark has its own version of every piece, in plain HTML elements. A theme island of the
same name replaces it, as the nine in vark's `islands/` do, and the pieces a theme leaves alone
stay aardvark's.

### Modules aardvark provides to islands

An island imports its siblings in `islands/` (by `./`), npm packages the site installs, and the
modules below, which aardvark provides under the specifier `@aardvark/islands/<name>`. The site
chrome is built from them too, so a theme's islands behave like it. They are part of theme API
`"1.1"`, and they are the only aardvark modules an island may import. An import that climbs out
of `islands/` (`../`, in any `import`, `import()`, `require()` or stylesheet `@import`) reaches
aardvark's own files, which can change in any release, so the build warns about it.
The build also warns about an import of an `@aardvark/islands/` name that starts with `_`: such a
module is private to aardvark, not one of those below, and can change in any release too.

```jsx
import { sanitizeHref } from '@aardvark/islands/safe-href';
```

Some of the modules are hooks that do what a piece of the site chrome does and leave its markup to
you. A hook's getters return the props to spread on each part. Those for a button set
`type="button"`, so it never submits a form you draw around it.

#### `@aardvark/islands/safe-href`

`sanitizeHref(href)` returns `href` when it is an http(s) or relative URL and `undefined`
otherwise — a `javascript:`, `data:` or protocol-relative URL, even percent-encoded — so a link
built from an author's attribute can't run script. It reads no browser globals, so it also runs
in the build's prerender.

#### `@aardvark/islands/tabler-icons`

[Tabler](https://tabler.io/icons) icons, fetched once per name from the icon CDN the build
passes an island as `iconCdn`. `LazyTablerIcon({ name, iconCdn, style, className })` renders a
fixed-size box and fills it with the icon when it arrives. `classifyIcon(value)` sorts an icon
value into `svg`, `image`, `fa`, `emoji`, `tabler`, `unknown` or `none`;
`tablerIconUrl(iconCdn, name, style)` is the URL an icon is fetched from. `sanitizeSvg(svg)`
rebuilds an SVG an author wrote or the icon CDN served from an allowlist of SVG elements and
attributes, keeping only same-document references, and returns `null` for anything that isn't
one `<svg>`. It is meant for those two sources, not for SVG from untrusted input. `tablerGlyph(icon, iconCdn, className)` renders a Tabler
name only, `bulletNode(bullet, iconCdn, className)` a Tabler name or any other text as it is, and
`resolveCardIcon(icon, options)` any icon value: an inline SVG through `sanitizeSvg`, an image
through `sanitizeHref`, an emoji as it is, and a Tabler name or Font Awesome classes inside a
chip. `options.chip` draws that chip: it is called as a plain function, not rendered as a
component, with `{ className, variant, color, gradient, children }`, where `children` is the
icon, and returns the element around it. Without it, the chip is a
`<span class="aardvark-card-icon">` carrying the variant as `data-variant` and the color, when
one is set, as `data-color`, for the theme's stylesheet to style. `options.variant` (`light` by
default), `color` and `gradient` describe the chip, `style` picks the `outline` or `filled`
drawing of a Tabler icon, and `iconCdn` is the icon CDN, as for `LazyTablerIcon`.

#### `@aardvark/islands/icons`

`Icon({ name, size, stroke, color, title, className })` draws one of Tabler's outline icons as
inline SVG, with no icon package installed and nothing fetched, in the markup
`@tabler/icons-react` draws for it: an `<svg>` `size` pixels square (24 by default), stroked in
`color` (`currentColor` by default) at `stroke` (2 by default), with the classes
`tabler-icon tabler-icon-<name>` and `className`. Inside, a `<title>` comes first when `title` is
set, and `children` after the icon. Any other prop, such as `aria-hidden`, goes onto the `<svg>`,
and so does a `ref`. It has the icons the site chrome draws: `check`, `copy`, `download`, `file`,
`file-type-pdf`, `help-circle`, `maximize`, `minimize`, `moon`, `paperclip`, `photo`, `refresh`,
`search`, `send`, `sparkles`, `star`, `sun`, `thumb-down`, `thumb-up`, `x`, `zoom-in` and `zoom-out`.
Any other name draws nothing, with a console warning; `LazyTablerIcon` above fetches any Tabler icon.

#### `@aardvark/islands/code-actions`

The Copy and Download buttons of a code block: the default export, `CodeActions({ text,
filename })`, and `HighlightedPre({ code, codeHtml, lang, className, ariaLabel })`, the
`<pre><code>` they sit beside. They render the same markup the theme's `code-blocks.js` adds to
Markdown code: an `.aardvark-code-actions` group of `.aardvark-code-btn` buttons, each carrying
`data-aardvark-code-action="copy"` or `"download"`, and a copy announced through the page's
`#aardvark-live` region. A theme that draws its own code buttons keeps that attribute:
[Content Reach](/content-reach/) counts code copies by it.

#### `@aardvark/islands/highlight`

A small syntax highlighter for code an island renders itself. It emits the class names the
build's own highlighting uses, so the theme's syntax colors apply: `tokenizeCode(code, lang)`,
`highlightHtml(code, lang)`, `resolveHighlightLanguage(lang)` and `LANG_SYNTAX` (the languages it
knows), with `extForLang(lang)`, `codeDownloadFilename({ title, lang, index, uid })` and
`codeDownloadFilenames(specs)` for the file a Download button saves.

#### `@aardvark/islands/ui`

The parts aardvark's own pieces of the [site chrome](#replacing-the-site-chrome) share, for a copy of
one that you edit. They are plain HTML elements in the theme's colors:

- `Button`, a `<button>` that keeps the focus while it is `disabled`. The class `aardvark-ui-button`
  gives it its look. `IconButton` is one whose child is an icon and whose `label` is its name and its
  tooltip.
- `Dialog({ opened, onClose, className, children })`, a modal `<dialog>` that <kbd>Esc</kbd> and a press
  outside it close. A control in it, or an `onKeyDown` you pass, keeps an <kbd>Esc</kbd> of its own with
  `preventDefault()`. Its children include a button that closes it, for a reader who can do neither.
  The focus goes to the first control in it, or to the one that has the attribute `data-autofocus`.
  The page behind it doesn't scroll. `opensDialog(onClick)` is the click handler of the button that opens
  one, which gets the focus back when it closes.
- `Hint({ id, label, className, children })`, a "?" button named `label`, whose bubble holds `children`
  and has that `id`.
- `StarRating({ name, count, value, onChange, arrowsRate, readOnly, className })`, a group of radio
  buttons drawn as stars. No two groups on a page may have the same `name`. With `arrowsRate` the arrow
  keys rate, where they otherwise only move, and `onChange` also gets 0, for no star.
- `AutoTextarea`, a `<textarea>` that grows with the text in its `value`, up to the `max-height` its
  class sets.
- `Shortcut({ letter, className })`, the keycaps of a <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> shortcut.
- `Announced({ children })`, the text of a live region, such as a `role="status"`, that is added to the
  page together with it. A screen reader reads out only what changes in a region, so the text follows a
  moment later. It has its room from the start, so that nothing moves.
- `tabStops(element)`, what <kbd>Tab</kbd> stops at inside an element, in order, and `useUniqueId(base)`,
  an `id` that starts with `base` and is unique on the page once the island runs in the browser.

`Button`, `IconButton`, `Dialog`, `StarRating` and `AutoTextarea` pass any other prop on to their
element. A dialog and a star rating need an `aria-label` that way.

The module brings a stylesheet. A piece that uses none of these parts imports it in its `.jsx`:
`import '@aardvark/islands/ui.css';`. (An `@import` in your own stylesheet would put it behind the
other pieces' styles, and change them.) It applies inside an element with the `data-aardvark-ui`
attribute, so a piece sets that on an element around its parts. A `Dialog` has it already. It draws:

- the parts, whose classes are `aardvark-ui-dialog`, `aardvark-ui-hint`, `aardvark-ui-stars`,
  `aardvark-ui-star` and `aardvark-ui-textarea`;
- the classes `aardvark-ui-button`, `aardvark-ui-icon-button`, `aardvark-ui-input`, `aardvark-ui-choice`
  (a checkbox or radio button with its text), `aardvark-ui-note` (quiet text) and
  `aardvark-visually-hidden` (text for screen readers only).

To restyle a part in every piece, write a rule for its class in your theme's stylesheet: it wins over this
one. The colors in these styles are `--aardvark-ui-fg`, `-bg`, `-muted`, `-surface`, `-hover`, `-border`,
`-link`, `-accent` and `-accent-solid`, which are your theme's `--aardvark-…` ones, or a fallback for one it
doesn't set, and `--aardvark-ui-field`, the outline of a text box.

#### `@aardvark/islands/tag-cloud`

Tag filtering for listing islands, shared with the chrome's tag cloud so all of them read and
write the same `#tag=` address: `collectTags(entries)`, `filterByActiveTags(items, active)`,
`useTagFilter()`, `useSyncedTagFilter(tagSlugs)`, `tagsFromHash(hash, tagSlugs)`,
`samePath(a, b)`, `useTagFilterSubscription(tagSlugs, apply)`, `subscribeToTagFilter(tagSlugs, apply)`,
`canPublishTagFilter()`, `dispatchTaxonomyFilterChange(slugs, options)`, and the `TagBadge` and `TagCloudBox`
components, which draw a tag and a box of them in plain elements, with `aardvark-tagcloud-…`
classes and `data-size` and `data-variant` attributes for the theme's stylesheet. A theme on a
component library can draw its own over the same functions, as vark does. `TagCloudBox` has no
text of its own: it shows the `title` and `clearLabel` its
caller passes, so each island keeps its own labels, and without them it has no heading or Clear
button.

In aardvark versions after 0.5.0, a React listing with its own controls can call
`useTagFilterSubscription(tagSlugs, apply)`. The hook keeps the subscription when
the map changes and resolves the selected slugs against the new map. Outside React,
call `subscribeToTagFilter(tagSlugs, apply)` and call the returned cleanup function
when the listing goes away. Both need a slug map to subscribe.
The callback receives the tag names your listing recognizes, first on mount
and then when the selection changes. Following a heading link keeps the filter active.
Other listings that mount while yours is active share that selection. Clearing the filter
sends an empty list even when the heading stays in the address bar.

In those versions, call `canPublishTagFilter()` before writing a selection in React or plain
JavaScript. Stop if it returns `false` to avoid adding a history entry during a listener loop.
Otherwise update the `#tag=` fragment with `pushState` or `replaceState` before
calling `dispatchTaxonomyFilterChange(slugs, { notifyHashChange: true })`. The optional
second argument also notifies components that listen only for `hashchange`. To clear the
selection, remove a tag fragment, preserve any unrelated heading and pass `[]` for `slugs`.
If the call returns `false`, a listener replaced the selection during delivery. Skip any
local update that would restore the selection you just sent.

For a React listing that also offers local tags without slugs, the hook returns a
publisher. After the same check and address update, call `publish(slugs, localTags)`
in place of the dispatcher. Pass the complete list of selected tag names as `localTags`.
Only this listing keeps the local choices. The publisher sends `hashchange` by default.
Pass `false` as its third argument to omit that notification for an unchanged address.

On aardvark 0.5.0, leave `canPublishTagFilter`, `useTagFilterSubscription` and `subscribeToTagFilter` out of
your imports. Read
`tagsFromHash(window.location.hash, tagSlugs)` on mount and on `hashchange` and `popstate`.
Ignore unrelated heading links and remove the listeners on unmount. After writing the
address, call `dispatchTaxonomyFilterChange(slugs)`, then
`window.dispatchEvent(new Event('hashchange'))` yourself. The `notifyHashChange` option
has no effect in 0.5.0, and the dispatcher returns `undefined`.

`linkTags(tags)` reads the tags aardvark passes its tag cloud, `[{ tag, count, href }]`, into
`{ names, hrefs, counts }`: `names` lists each tag once, in order, the first entry for a tag
winning, and `hrefs` and `counts`, objects without a prototype, map a tag to its `href`, run
through `sanitizeHref`, and to its `count`, when it has one.
`tagToggleProps(tag, { active, onToggle, count })` returns the attributes and handlers `TagBadge`
sets on a tag a reader toggles in a filter, to spread onto any element: `role="button"`,
`tabIndex`, an `aria-label` of the tag and its `count` when it has a count (none otherwise, so
the element's own text names it), `aria-pressed` from `active`, and `onClick` and `onKeyDown`,
which call `onToggle(tag)` on a click and on <kbd>Enter</kbd> or <kbd>Space</kbd>, once however long
the key is held. `onToggle` is required.

#### `@aardvark/islands/not-found`

The 404 page's [suggestions](/search/#404-suggestions), without their markup.
`useNotFoundSuggestions(props)` takes the props aardvark gives the `NotFoundSuggestions` island,
loads the site's search index and ranks it as the search box does, against the last one or two
segments of the missed page's path. It returns `heading`, the block's title (`labels.heading`, or
"Were you looking for…"); `suggestions`, the five closest pages less any whose URL in the index
is not a root-relative path, so the index can't point a suggestion off the site; and
`getRegionProps()`, the attributes of the element that holds them: `role="navigation"`,
`aria-label` set to the heading, and `aria-live="polite"`. Each suggestion has a `key` (the
page's URL), an `href` (that path, with the anchor of the page's best-matching section when the
index has sections and one of the page's sections matches), a `title` (the page's, or its URL
when it has none) and `section`, that section's heading, if any. `suggestions` is empty during
the build's prerender, until the index has loaded, and when nothing matches: draw nothing then,
as aardvark's own island does, and the page's own 404 content stands alone.

#### `@aardvark/islands/page-feedback`

The [page rating](/analytics/#page-ratings) at the end of a page, without its markup.
`usePageFeedback(props)` takes the props the theme's layout passes the `PageFeedback` island,
of which it reads `commentPlaceholder`, `aiEnabled` and `configUrl`; the other strings are the
island's to draw. It returns `rating`, the stars the reader picked (0 until they pick); `rated`,
whether they have; `locked`, true once the rating is recorded, after which it no longer changes;
`sent`, true once the reader submits a comment; `comment`; `commentMax`, the longest comment it
sends (100 characters); and the props to spread on each part, shaped as a star-rating component
and a textarea take them. `getRatingProps()` returns the rating's `value`, `onChange` and
`readOnly`; its `onChange` takes the number of stars, not an event, and ignores 0 and any pick
once `locked`. `getCommentProps()` returns the comment box's `placeholder`, `value`, `onChange`
and `maxLength`, its `onChange` taking the textarea's change event. `getSubmitProps()` returns
the submit button's `onClick` and `disabled`, true until the reader has rated, and while the
comment is blank. A submit before a rating sends nothing. aardvark's own island shows its thanks
and the comment box while `rated` and not `sent`, then its closing thanks.
`getThanksProps()` returns the `ref` and `tabIndex` of the element with those, which takes the
focus from the submit button. The hook sends
`page_rating` once the reader settles on a rating (or submits a comment before it settles) and
`page_rating_comment` with the comment, each once per page; with the reader assistant on, it
sends both to your
[Aardvark cloud dashboard](/analytics/#ratings-in-the-aardvark-cloud-dashboard) too.

#### `@aardvark/islands/survey`

The [reader survey](/survey/) card at the end of a page, without its markup. `useSurvey(props)`
takes the props aardvark gives the `Survey` island and returns `visible`, false until the card is
to show: in the browser only, to a reader in the survey's sample and, with
[consent gating](/survey/#consent-gating), once the reader consents. It turns false again if
consent is withdrawn, and the survey starts over. Draw nothing while it is false, as aardvark's
own island does. `thanked` turns true once the reader submits the last question; aardvark's own
island then shows its thanks in place of the question. The hook also returns the card's `title`, and
`showTitle`, true when the survey asks more than one question; the current `question`; its
`choices`, shuffled once when the question sets `randomize`; `noneValue`, the "None of the above"
choice to draw after them when the question sets `noneOfTheAbove`; `answer` and `setAnswer`, which
keeps "None of the above" exclusive and cuts a text answer at its `max`; `text`, a text question's
`max`, `over` (true once the answer reaches `max`) and `notice`; and `labels`, the `submit` and
`thanks` strings. `noneValue` and both labels are in English when the props leave them out.
`getQuestionProps()` returns the `ref` and `tabIndex` of the element that shows the question's text.
As a submit brings up the next question, that element takes the focus, so <kbd>Tab</kbd> goes on to the
question's answers rather than from the submit button past them. `getThanksProps()` returns the same two
for the element that shows the thanks, which takes the focus from the button after the last question.
`getGroupProps()` returns the props of the current question's input: `value`, `onChange` and
`aria-label` for a single or multi question's choice group, `value`, `onChange`, `count` and
`aria-label` for a
rating's stars, and `value`, `onChange`, `placeholder`, `maxLength` and `aria-label` for a text
question's textarea. Its `onChange` takes the value picked for a choice group or a rating (the
choice, the list of choices or the number of stars), and the change event for a textarea. An island
that draws the choice group itself puts the group's `aria-label` on an element
with `role="radiogroup"` for a single question or `role="group"` for a multi question, and
`getChoiceProps(choice)` on each choice's `<input>`: its `type` (`radio` or `checkbox`), the `name`
that radios share, `value`, `checked` and `onChange`, which picks or drops that choice. On a
multi question, `setAnswer` and that `onChange` take a value that is not a list as no choices,
and on a text question `setAnswer` takes one that is not a string as no answer.
`getSubmitProps()` returns the submit button's `onClick` and `disabled`, true while a required
question has no answer. A submit while the card is hidden or after the last answer sends nothing,
and after the last answer `setAnswer` and an `onChange` change no answer. Handlers kept from an
earlier question or an earlier showing of the card, such as ones from before a submit or before the
reader withdrew consent, do nothing, even when called before React draws the change: a submit sends
nothing, and `setAnswer` or an `onChange` changes no answer.
The hook sends the `survey_impression`, `survey_response` and
`survey_complete` events of [What gets recorded](/survey/#what-gets-recorded); with the reader
assistant on, it sends [every answer in full](/survey/#full-comments-with-the-ai-assistant) to
your Aardvark cloud dashboard too.

#### `@aardvark/islands/search`

The site's [search box](/search/#using-it), without its markup. `useSearch(props, ref)` takes the
props aardvark gives the `Search` island and the ref that island is handed. It loads the site's
search index when the box first opens, or before, once the page has loaded and the browser is
idle (not on a data-saving or 2G connection), ranks it as the reader types, as aardvark's own box
does, and opens the box on <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd> and, outside a text field, on
<kbd>/</kbd>, but on neither while a modal `<dialog>` is in front of the page. The
`aardvark-search-open` window event, whose `detail.query` fills the field, opens it too.
It returns `L`, the box's strings (`trigger`, `placeholder`, `noResults`, `loading`, `loadError`,
`ariaLabel`, `navigate`, `select`, `close`, `closeLabel`, `pagesLabel`, `previousPage`,
`nextPage`, `askAi`, `facetPlaceholder`,
`facetSearchPlaceholder`, `facetNothingFound`, `facetLevel`, `exactMatches`, `exactMatchesHelp`
and `exactMatchesHelpLabel`), each in English when the props leave it out; `opened`, `open()` and
`close()`, which also clears the query and the path filter; `query` and `setQuery(text)`, which
does nothing while the box is closed (to open it with a query, dispatch `aardvark-search-open`);
`status`: `loading` until the index has loaded, `error` when it could not load (the next open
tries again), `empty` once a query has settled with no results, and `ready` otherwise; `results`,
the rows of the current page, each with a `key` (the page's URL), a `crumb`, a `title` (the
page's, or its URL when it has none) and a `snippet`, the text around the match; and `needles`,
the words to mark in a row's title and snippet. A row's `crumb` is the page's breadcrumb, ending
with the heading of the section the row opens at. It is an empty string when that section has no
heading and the page no breadcrumb, and `null` when the row has neither: aardvark's own island
draws a crumb line for any `crumb` but `null`, an empty one included.

`askAi` is the row that hands the query to the reader assistant: `shown`, true while the
assistant is on and the query is not blank, the `query` it hands over, and `ask()`, which closes
the box and asks the assistant. `facets` is the [path filter](/search/#filtering-by-path):
`shown`, true while a result lies under a folder; its `options`, the folders grouped by depth as
`[{ group, items: [{ value, label }] }]`; `selected` and `setSelected(folders)`; and the
`placeholder` of its input. `exact` is the [Exact matches](/search/#narrowing-a-search) choice:
`shown`, true once the index has loaded while the query has a word neither quoted nor excluded
and the site has typo tolerance or synonyms on; `checked`; and `setChecked(checked)`. `pages`
holds the `count` of pages (25 rows each, unless the props set `pageSize`), the current `page`
and `setPage(n)`. aardvark's own island draws the ask-AI row, the path filter and Exact matches
only while `shown`, and the pager only when there is more than one page. The hook ignores these
calls, which that markup could not make: `ask()` and the ask-AI row's `onMouseMove` while that
row is not shown; `setSelected` while the path filter is not shown, and `setChecked` while Exact
matches is not; a page that is not a whole number from 1 to `count` (a string such as `'2'`
included); and `onMouseMove` or `onClick` on `getOptionProps(i)` for an `i` with no row.
`setQuery` takes a value that is not a string, and `setSelected` one that is not a list, as empty.

The getters return the props to spread on each part, in the order aardvark's own island spreads
them: `getTriggerProps()` on the header button, its `ref`, `onClick` and `aria-label`;
`getDialogProps()` on the dialog; `getInputProps()` on the search field, its `placeholder`,
`value`, `onChange`, which takes the field's change event, `onKeyDown`, which moves the highlight
on <kbd>↑</kbd> and <kbd>↓</kbd>, opens the highlighted result or asks the assistant on
<kbd>Enter</kbd> and closes the box on <kbd>Esc</kbd>, and the attributes of a combobox;
`getListboxProps()` on the list of options, its
`ref` keeping the highlighted option in view; `getAskAiOptionProps()` on the ask-AI row, which
comes first; and `getOptionProps(i)` on the `i`th of `results`. An option's props are its `id`,
`role`, `aria-selected` (true for the highlighted option), `onMouseMove`,
which highlights it when the mouse itself moves over it,
and `onClick`. The hook sends the `search`, `search_select` and `search_ask_ai` events of
[Analytics](/search/#analytics); with the reader assistant on, it reports to the
[Search Analytics dashboard](/search/#search-analytics-dashboard-ai-enabled-sites) too, and with
Content Reach on, the page a result opens counts a
[search arrival](/content-reach/#deliberate-actions).

`highlightParts(text, needles)` cuts a row's title or snippet at the words to mark:
`[{ text, match }]`, in order, `match` true for a part in which the search found one of `needles`:
in any letter case, with or without accents, and in other forms of its letters, such as full-width
ones. A letter is marked whole, so a part can be longer than the needle: `f` marks all of the
ligature `ﬁ`. The parts join back into `text`, so draw each in turn, the matches in a `<mark>`.

#### `@aardvark/islands/assistant-parts`

Five parts of the [reader assistant](/ai-assistant/)'s transcript, drawn in native elements, with
their styles, except the frame and buttons of fenced code: your theme's stylesheet draws those, as
it does on a page (`.aardvark-code-decorated`, `.aardvark-code-actions` and `.aardvark-code-btn`).
`AssistantMessageMarkdown({ content, activeStream })` renders an answer's Markdown:
paragraphs, headings, lists, tables, thematic breaks, inline code, emphasis, fenced code with the
`CodeActions` buttons above, and links, of which only `https:` and `mailto:` ones stay links. Pass
`activeStream` while the answer is still arriving: its code is highlighted once it turns false, and
an answer whose props haven't changed is not parsed again. Put it inside an element with the class
`aardvark-ai-bubble`, which its styles and the site's code colors look for.
`AttachChip({ a, thumb, children })` draws a file the reader attached, `a` being its
`{ name, kind }`: the name beside an icon for its `kind` (`image`, `pdf` or `text`), or beside
`thumb`, the URL of an image's preview, then `children`, such as a Remove button.

`ReasoningTrace` and `AnswerSources` take `L`, the hook's strings below, and draw nothing for a message
that has none of what they show. `ReasoningTrace({ reasoning, waiting, L })` draws a model's thinking: in full while
`waiting` is true (`.aardvark-ai-reasoning-live`), then in a closed `<details>`
(`.aardvark-ai-reasoning`). `AnswerSources({ ctx, L })` lists the pages an answer drew on, as links,
in an open one (`.aardvark-ai-sources`). Any rule of your theme's for these wins over theirs.

`AssistantStatus({ opened, announced, children })` tells a screen reader what the assistant is doing.
Draw it once, after the messages, whether or not there is something to tell: `opened` is the hook's,
`announced` the last message's `turn(i).working?.announced`, and `children` what shows the `notice`, or
`null` without one. The notice has a border (`.aardvark-ai-notice`), and nothing shows otherwise.

`Button` is [`ui`'s](#aardvarkislandsui), without the rest of `ui` and its styles. Where your library's
buttons can render through another component, as Mantine's do with `component={Button}`, give it to one
that turns itself off when it is pressed, so that it keeps the focus.

#### `@aardvark/islands/ai-assistant`

The [reader assistant](/ai-assistant/), without its markup. `useAiAssistant(props, ref)` takes the
props aardvark gives the `AiAssistant` island and the ref that island is handed. It finds the pages
of your site that bear on a question, streams the answer from the
[Aardvark cloud gateway](/ai-gateway/) and keeps the conversation as the reader moves between pages
in the same browser tab. It opens the panel in each way the table under
[Replacing the site chrome](#replacing-the-site-chrome) lists for `AiAssistant`, closes it on
<kbd>Esc</kbd>, gives the question field focus when it opens, or the panel itself while that field is
off, and hands focus back when it closes,
and puts the class `aardvark-ai-open` on `<body>` while it is open.
While a modal `<dialog>` is in front of the page, or search is open, it leaves <kbd>Esc</kbd>
and its keyboard shortcut alone.

It returns `L`, the assistant's strings, each in English when the props leave it out. The ones an
island draws are `trigger`, `title`, `close`, `fullscreen`, `exitFullscreen`, `clear`,
`clearConfirm`, `clearConfirmYes`, `clearConfirmNo`, `disclaimer`, `thinking`, `reasoning`,
`sources`, `thumbsUp`, `thumbsDown`, `copy`, `copied`, `escalatePrefix`, `escalateLabel`, `send`,
`attach`, `attachRemove`, `attachDropHint`, `installApp`, `installHintIos`, `zoomIn`, `zoomOut`,
`switchToDark` and `switchToLight`; the hook puts the rest into the values below. `brand`,
`standalone` and `topAskButton` are the props of those names. `brand` is the site's `name` and home
link (`href`), with its logo as `light`, `dark` and `alt` when it has one. While `topAskButton` is
false, aardvark's own island draws the trigger visually hidden rather than leaving it out: a screen
reader opens the panel with it, and focus has it to return to. `mounted` is true once the island has
mounted in the browser, and `portal(node)` draws `node` into `<body>` from then on and nothing
before: draw the panel and the ask bar with it. `opened`, `toggle()` and `close()` are the panel's.
aardvark's own island draws the panel while it is closed too, its stylesheet hiding it
(`visibility: hidden`, so nothing in it takes focus) until its `data-open` is `true`. `fullscreen`
is `{ on, toggle }`. `zoom` is `{ shown, value, min, max, step, by }`, `by(delta)` keeping `value`
from `min` to `max`, and `scheme` (`light` or `dark`) and `toggleScheme()` are the page's color
scheme: aardvark's own island draws both sets of controls only while `zoom.shown`, which is while
the assistant fills the page.

`messages` is the conversation. A message has a `role`, `user` or `assistant`, and its `content`. A
question that went out with background for the model has the reader's own words in `display`, to
draw in place of `content`, and one sent with files lists them in `attachments`, each with a `name`,
a `kind` and, for an image sent since the page loaded, a `thumb`, for `AttachChip`. An answer's
`content` is Markdown for `AssistantMessageMarkdown`; it can also have `reasoning`, the model's
thinking as plain text, for `ReasoningTrace`, `ctx`, the pages it drew on as `[{ url, title }]`, for
`AnswerSources`, and `vote`, `up` or `down` once the reader has rated it. An island that draws those
links itself runs each URL through `sanitizeHref` first. `turn(i)` says how to draw
the `i`th message: `active`, true for the answer that is arriving; `waiting`, true until that answer
has text; `working`, the progress line to draw with it, `{ text, announced }`, or `null`, `text`
being for the eye (`null` while the live `reasoning` stands in for it) and `announced` for a live
region; `done`, true for a finished answer, the only message the reader can rate or copy; and
`escalate`, true for the one answer the escalation link goes under. `vote(i, up)` rates an answer,
once, and `copyAnswer(i)` copies its Markdown; both ignore a message that is not `done`, and an `i`
that is not a whole number (a string such as `'1'` included).
`copiedIndex` is the index of the answer whose copy has just landed, or `false`. `escalation` is the
[`escalationEmail`](/ai-assistant/#options) link, `{ href, onClick }`, or `null` without one.
`streaming` is true while an answer arrives. `status` is `null`, or what keeps the assistant from
answering (`notConfigured`, `unavailable`, `rateLimited`, `exhausted` or `attachmentsTooLarge`), and
`notice` is the text to show for it, which aardvark's own island draws with the escalation link.

`clear` starts a new chat: `request()` turns `confirming` on when there is a conversation to lose
(or off again), and starts one at once when there is none; `confirm()` clears the conversation, and
`setConfirming(false)` keeps it. `install` offers the
[installed app](/ai-assistant/#install-it-as-an-app): `shown`, true when the reader can install it;
its button's `onClick`; and `expanded`, true while `installHintIos` is to show, and `undefined` when
the browser asks the reader itself. `attach` holds the files for the next question: `enabled`, true
once the site's settings have loaded and allow [attachments](/ai-gateway/#reader-attachments);
`items`, each with an `id`, a `name`, a `kind` and, for an image, its `dataUrl`, the preview
`AttachChip` takes; `remove(id)`; `error`, what to say about a file it refused; `pick()`, which opens
the browser's file picker, and `disabled`, true while it opens none; and `dragOver`, true while the
reader drags a file over the panel. `float` is the ask bar: draw it while `shown`, with its send
button off while `disabled`.

The getters return the props to spread on each part, in the order aardvark's own island spreads
them: `getTriggerProps()` on the **Ask AI** button, its `ref`, `onClick`, `aria-label`,
`aria-expanded` and `aria-controls`; `getPanelProps()` on the panel, its `id`
(`aardvark-ai-panel`), its state as `data-open`, `data-fullscreen`, `data-standalone` and
`data-dragover`, a dialog's role and name, `aria-hidden` while it is closed, `tabIndex` while the
question field is off, an `onKeyDown` that keeps <kbd>Tab</kbd> in the panel while it covers the page (for
Safari, give the buttons that can be its first and last `tabIndex={0}`), the handlers that take
a dropped file, and a `style` that sets `--aardvark-ai-zoom`, the reader's zoom, for your stylesheet
to apply (`zoom: var(--aardvark-ai-zoom, 1)`); `getLogProps()` on the element that scrolls the
messages, whose `ref` keeps the newest in view until the reader scrolls up, and which, once there are
messages, has a name and a `tabIndex`, so that it scrolls by keyboard too; `getTextareaProps()` on
the question field, whose `onChange` takes the field's change event, `onKeyDown` sends on
<kbd>Enter</kbd> but not on
<kbd>Shift</kbd>+<kbd>Enter</kbd>, and `onPaste` attaches a pasted file; `getSendProps()` on the
send button; `getFileInputProps()` on a visually hidden `<input>`, drawn while `attach.enabled`,
which `attach.pick()` opens; and `getFloatFormProps()` and `getFloatInputProps()` on the ask bar's
form and its field. On the installed app's `/_assistant/` page, which holds the assistant alone,
`toggle()`, `close()` and `fullscreen.toggle()` do nothing. The hook reports each finished answer
(unless [`store_history`](/ai-assistant/#options) is off), each vote, and the escalation link as it
is shown and followed, to your [Aardvark cloud dashboard](/ai-assistant/#the-analytics-dashboard).

### Islands runtimes

aardvark provides two more modules under `@aardvark/islands/<name>`, and they are not for an
island to import. They are *islands runtimes*: the build wraps each island's root in one, in
the prerender and in the browser. A theme names its own in `theme.yaml` (see
[A theme's runtime](#a-themes-runtime)); the packaged `vark` names `mantine-runtime`, and
aardvark's own [site chrome](#replacing-the-site-chrome) renders through `identity-runtime`.
An island that called `wrap`
itself would put a second provider inside the one it already has.

#### `@aardvark/islands/mantine-runtime`

The Mantine islands runtime, which the packaged `vark` names. `wrap(element, ctx)` returns an
island's root inside Mantine's provider, with the site's Mantine theme and, in the browser, the
reader's light/dark choice. `ctx` says whether the build prerendered the island (`hydrate`) and whether
this is that prerender (`ssr`), and carries the `theme` and the reader's `colorScheme` store.
`createLibraryTheme(input)` makes that theme from the palettes and font stacks the build derives
from the theme's `$brand` colors and `theme.fonts`. `ssrHoist` is the CSS selector of the
provider's two global `<style>` blocks: the prerender keeps one of each in `<head>` rather than
one per island, so the browser renders neither when it hydrates.

#### `@aardvark/islands/identity-runtime`

The islands runtime that adds nothing: `wrap(element)` returns an island's root unchanged, with
no provider and no theme around it, for components that need neither. A theme whose
`theme.yaml` names no runtime, and builds on none that does, gets this one, and
aardvark's own [site chrome](#replacing-the-site-chrome) renders through it under
every theme.

### A theme's runtime

A theme's islands can be built on any React component library, not only Mantine. The theme says
which in its `theme.yaml`:

```yaml
# themes/brand/theme.yaml — a complete theme built on another library
themeApi: "1.0"
extends: null
runtime:
  module: islands/_runtime.jsx      # or a runtime aardvark ships: "@aardvark/islands/<name>"
  css: [my-ui/styles.css]           # the library's global stylesheet, if it has one
  noDomRef: [Tabs]                  # components whose root is no DOM element
baseLibrary:
  key: myui                         # component('myui', 'Card'), or just component('Card')
  package: my-ui
  vocabulary: islands/my-ui.json    # the component names, as a JSON list
  meta: islands/my-ui-meta.json     # what aardvark reads of their props (optional)
```

- **`runtime.module`** is the islands runtime every island of the theme renders through: one of
  the runtimes above, or a module the theme ships. A theme's own runtime is a file at the top of
  its `islands/` whose name starts with `_` (so it is a helper, not an island); it is bundled with
  the islands, and an island that imports it by name without a suffix (`./_runtime`) shares its
  one copy, so it can read a context the runtime provides. A theme built on this one replaces it
  like any helper: its `islands/_runtime.tsx` takes the place of the `islands/_runtime.jsx` below
  and is the file the build checks and bundles, which is why the import carries no suffix. It then
  renders every island below, the pieces of the site chrome included, so it has to provide what they
  read; a runtime module of another name leaves those pieces on the one below. A
  module that re-exports `@aardvark/islands/mantine-runtime` is a runtime of its own, not
  aardvark's: it gets no prepared Mantine theme, so a theme that wants the site's names the core
  runtime itself. It exports:
  - `wrap(element, ctx)` (required: the build refuses a runtime without it) — returns the
    island's root inside whatever the library needs (its provider, its theme). `ctx.theme` is
    what `createLibraryTheme` returned; `ctx.ssr` is set
    in the build's prerender and `ctx.hydrate` when the browser hydrates a prerendered island;
    `ctx.colorScheme` is the reader's light/dark store (`attribute`, `storageKey`, `read()`,
    `createManager()`) in the browser, and `null` in the prerender. `wrap` runs once for an island
    root, and may run again each time the island around one nested on another runtime re-renders
    it; `createManager()` then returns the same manager each time, so a provider keeps its own.
    A scheme script of the theme's own that follows a choice saved on another page says so, as
    vark's does, with `followsOtherPages: true` on `window.aardvarkColorScheme`, and listens from
    `<head>`, so its `get()` has the new choice before the islands read it. Otherwise a dark saved
    where the OS is already dark never reaches the providers, and the next OS change turns the page
    light.
  - `createLibraryTheme(input)` (optional) — makes that theme, once per page load. `input.brand`
    holds the theme's `$brand` colors from `theme.scss`, by name, and `input.fonts` the body and
    heading `font-family` values from `theme.fonts`.
  - `ssrHoist` (optional) — a CSS selector for the nodes `wrap` renders beside the root in the
    prerender, such as a global `<style>`: each page keeps one copy of each in `<head>`.

  The rules that keep a prerendered island from re-rendering on load: in the prerender, `wrap`
  may render nodes outside the island only where `ssrHoist` matches them; with `ctx.hydrate` it
  renders none (the page no longer has them there); it renders the same tree for the same
  element and theme in the prerender and in the browser; and it imports no CSS (list the
  library's stylesheets under `runtime.css`, which the browser bundle imports ahead of every
  island's own). A runtime that needs a package the site hasn't installed, for its module, a
  module it imports, or a `runtime.css` stylesheet, leaves every island that renders through it
  as its static placeholder, with a build warning naming the package; so does a `runtime.css`
  stylesheet the installed package doesn't provide (a version that moved it or stopped exporting
  it), with a build warning naming the stylesheet. Either way the site chrome the theme doesn't replace keeps working. A
  runtime module your theme ships is your own code, like a snippet: an asset URL in
  the markup `wrap` renders (`/background.png`) gets its fingerprinted name on every island that
  renders through it, the base library's included.
- **`runtime.noDomRef`** names the components whose root is not a DOM element (a context
  provider), so an [`attr`](/authoring/components-and-snippets/#attaching-html-attributes-attr)
  can't be attached through a ref: aardvark writes it onto the island's rendered element instead,
  and warns when one is nested. vark's are `Accordion`, `MenuSub` and `NumberFormatter`.
- **`baseLibrary`** makes a library's components addressable by name, as vark's Mantine
  components are: `component('Card')` or `component('<key>', 'Card')`. The vocabulary lists the
  names, so a site renders without Node installed; a bundling build uses what the installed
  package actually exports instead (a newer package can add names the list lacks, an older one
  lack some the list has). The key is reserved, as `aardvark`, `snippet` and `mantine`
  always are: under a theme built on another library, `component('mantine', 'Button')` renders a
  comment and a build warning saying so, and a theme takes `mantine` as its own key only for the
  `@mantine/core` package. `meta` names the file declaring what aardvark reads of those
  components' props (see [Island metadata](#island-metadata)).
- **`nativeMap`** names the theme's own island that receives the map runtime aardvark ships for
  `{% raw %}{% map %}{% endraw %}`. That runtime is built on Mantine, so the island only works
  under a runtime that provides Mantine's; a theme on another library sets `nativeMap: null`
  and ships a map island of its own.

The [site chrome](#the-themes-islands) a theme doesn't replace is plain HTML elements, rendered
through `@aardvark/islands/identity-runtime`, so it brings no component library with it. A piece a
theme ships renders through the runtime of the theme that ships it. A theme that builds on `vark`
and names a runtime of its own therefore keeps vark's pieces on `@aardvark/islands/mantine-runtime`,
beside its own runtime, in the same bundle and prerender, and a page that shows one also loads
Mantine's global stylesheet. That stylesheet loads
ahead of the theme's `runtime.css`, so where both style the same element (the page `body`, form
controls) the theme's library wins.
A theme that sets `extends: null` has none of vark's pieces, so its site bundles Mantine only if the
theme or the project uses it. Without Mantine's global stylesheet, the page's margin, font, colors,
`color-scheme` and `box-sizing` are the theme's to set. Without its runtime, so is the
[color scheme's attribute](#themeyaml-keys). Set it in the theme's `color-scheme.js`, which the layout
loads in its `<head>` and the [installed app](/ai-assistant/#install-it-as-an-app)'s page loads by
itself: from the reader's saved choice (`localStorage['aardvark-color-scheme']`) or else the
system's, or, in a theme with a single color scheme, always to that one. While it is absent, aardvark's
own colors for code, and the site's logo in the assistant's panel, follow the system.

## Replacing the site chrome

A theme that builds on `vark` has vark's version of each piece of the
[site chrome](#the-themes-islands), drawn with Mantine. One that builds on nothing
(`extends: null`) has aardvark's own, drawn in plain HTML elements with no component library, so
its site has a search box, a reader assistant and the rest before the theme ships any. Its
layout [places them](/theming/#what-the-layout-receives).

aardvark's own take their look from the theme:

- **Colors.** They read nine of the custom properties vark's `theme.scss` sets: `--aardvark-fg`,
  `--aardvark-bg`, `--aardvark-muted`, `--aardvark-surface`, `--aardvark-hover`,
  `--aardvark-border`, `--aardvark-link`, `--aardvark-accent` and `--aardvark-accent-solid`. A
  theme sets the ones it wants; the rest follow from those, or from the page's text color and the
  browser's own colors. The browser's follow the page's CSS `color-scheme`, so a theme with a dark
  page has to declare it. A part of the page in other colors, such as a dark header over a light page,
  sets them again for the pieces in it. `--aardvark-muted` and `--aardvark-link` need a contrast of
  4.5:1 with the page, and `--aardvark-accent`, the color of focus rings, stars and icons, 3:1. The link
  and the accent need theirs with `--aardvark-surface` and `--aardvark-hover` too, which the assistant's
  answers and the code in them are on. White text is on `--aardvark-accent-solid`: without it, on the
  accent, made opaque and darkened until it has 4.5:1, so set it if you aim for AAA (7:1). The build
  [checks](/accessibility/#build-time-contrast-check) all but the accent's.
- **Rules.** Each piece has `aardvark-…` classes to style it by. Its rules have no specificity, the
  assistant's [answers and files](#aardvarkislandsassistant-parts) aside, so a rule of the theme's
  wins, even one for every `button` or `a`. Two kinds don't: one in a CSS `@layer`, which any rule
  outside a layer beats, and one with no specificity either, for `*` or all inside `:where()`. So a
  reset for `*` leaves them their margins. A header button's label and fill are on the `<span>` in it
  (`.aardvark-top-button > span`).
- **The assistant's panel.** It lies over the right edge of the page, `--aardvark-ai-w` wide (380
  pixels if the theme sets none), below a header and a row of tabs as tall as `--aardvark-header-h`
  and `--aardvark-tabbar-h` say (0 if it sets none), or over the whole of a narrow page. In full
  screen the conversation is at most `--aardvark-content-max-wide` wide (1100 pixels if it sets
  none). `<body>` has the class `aardvark-ai-open` while it is open, so a theme can make room for it.
  Its `z-index` is 1101, over a header that stays in place. If your theme has dialogs below that level
  that aren't `<dialog>` elements, give `.aardvark-ai-panel` a lower one.
  The [installed app](/ai-assistant/#install-it-as-an-app)'s page, which holds the panel alone, loads
  only these of the theme's files, by name: `theme.scss` or `theme.css`, `color-scheme.js` and
  `pwa.js`.

A theme replaces a piece by shipping an island of that
piece's name: `islands/Search.jsx` replaces the search box, `islands/TopButton.jsx` the header
buttons. aardvark still decides when the piece appears, builds its props (page
feedback's come from the theme's layout, which mounts it) and bundles it; the theme's island
renders it, through the runtime of the theme that ships it. Each piece no theme ships
stays aardvark's own,
and a project's `snippets/<Name>.jsx` still replaces either.

To edit the piece your site has rather than write one, copy it into your theme:

```bash
vark eject Search
```

[`vark eject`](/cli/#vark-eject-piece) copies the piece as your site draws it. On `vark` that is
vark's version, and in a theme that builds on nothing aardvark's own; the site looks the same until
you edit the copy. (If your theme has a `button` tag of its own, a copied `TopButton` gets the
[fields that tag lists](/components/buttons/button/#in-the-header), and the command names those that
the packaged piece got and the copy doesn't, or the other way round.) Most of vark's pieces have no
stylesheet of their own: their look comes from Mantine and from the rules in your `theme.scss`. In a
theme that builds on `vark` with an [islands runtime](#islands-runtimes) of its own, it is
aardvark's too, since vark's version needs Mantine's. The command's reference says where the copy
goes, what an upgrade of aardvark leaves alone and how to get the packaged piece back.

If your site is a folder inside a JavaScript project and has no `package.json`, give it one before you
copy a piece. A copy is a theme island of your own, so from then on such a folder
[builds from that project's packages](/getting-started/installation/#prerequisites), which may lack
what the theme needs.

The packaged `vark` is the worked example: its
[`islands/`](https://github.com/aardvarkdocs/sample-site/tree/main/themes/vark/islands) holds
all nine. Where a piece has a [hook](#modules-aardvark-provides-to-islands), the island is the
call to it and the markup its props go on: `Search.jsx` calls `useSearch`, `Survey.jsx` calls
`useSurvey`.

| Island | Where it appears | Shown when | What a replacement keeps |
| --- | --- | --- | --- |
| `Search` | The search box in the header. | `search` is on, the default. | It opens on <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd>, even in a text field, on <kbd>/</kbd> outside one, and on the window event `aardvark-search-open`, whose `detail.query` fills in the search: a knowledge base's ask field sends it on a site without the reader assistant. It sends the `search`, `search_select` and `search_ask_ai` events of [Analytics](/search/#analytics), and hands a query to the assistant with the `aardvark-ai-ask` event below. |
| `NotFoundSuggestions` | The "were you looking for…" links on the 404 page. | `search` is on ([404 suggestions](/search/#404-suggestions)). | It renders nothing until it has suggestions, so a 404 page without any shows only its own message. |
| `AiAssistant` | The header's **Ask AI** button, the ask bar pinned to the bottom of each page, and the chat panel they open, which the installed app's `/_assistant/` page shows alone. | `ai.assistant` is enabled ([Enable it](/ai-assistant/#enable-it)); it is off by default. | It opens on <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>I</kbd>, on a click on any `[data-aardvark-ask-ai]` element (the page's **Ask a question** action is one), on an address with `?ai-chat=open`, and on the window event `aardvark-ai-ask`, whose `detail.prompt` is a question and `detail.send` asks it at once, or leaves it in the panel's question field while an earlier answer is still arriving: search and a knowledge base's ask field send it. While its panel is open, `<body>` has the class `aardvark-ai-open`, which vark's layout reads to make room for the panel. What it renders outside its mount point, as aardvark's renders its panel into `<body>`, it renders only once it has mounted in the browser. On the [installed app](/ai-assistant/#install-it-as-an-app)'s `/_assistant/` page, which holds it alone, it gets `standalone: true`, with `topAskButton` and `bottomTextField` false. There it starts open, fills the page and stays open, as the page has nothing else to show: aardvark's shows no close button and doesn't close on <kbd>Esc</kbd> or <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>I</kbd>. |
| `PageFeedback` | "Was this page helpful?" at the end of each page. | `pageFeedback` is on, the default ([Page ratings](/analytics/#page-ratings)), and the theme's layout mounts it, as vark's does. | It sends the `page_rating` and `page_rating_comment` events of [Page ratings](/analytics/#page-ratings). |
| `Survey` | The survey card at the end of each page. | `survey` is enabled ([Reader surveys](/survey/)); it is off by default. | It sends the `survey_impression`, `survey_response` and `survey_complete` events of [What gets recorded](/survey/#what-gets-recorded), and keeps the [consent gate](/survey/#consent-gating): with `requireConsent` set, it shows and sends nothing until `window.aardvarkConsent` grants consent, and checks again on the window event `aardvark-consent`. |
| `SiteBreadcrumbs` | The breadcrumb trail at the top of each page but the home page. | `breadcrumbs` is on, the default ([Breadcrumbs](/theming/#breadcrumbs)). | The last crumb, the current page, is no link and carries `aria-current="page"`. vark's layout puts the trail in a labelled `<nav>`, so a replacement renders the trail alone. |
| `TopButton` | Each call-to-action button in the header. | `topButtons` lists it: a **Login** and **Sign up** pair by default ([In the header](/components/buttons/button/#in-the-header)). | It puts the ref it is handed on the element it renders, where an entry's `onclick` is set. |
| `NavIcon` | A Tabler icon in the navigation. | The build couldn't draw the icon into the page, so the browser loads it: a custom `theme.iconCdn`, or an icon version that isn't installed ([Icons](/authoring/navigation/#icons)). | It is decorative (`aria-hidden`: the link's label names it) and fills the icon-sized box the navigation reserves for it. `LazyTablerIcon` from `@aardvark/islands/tabler-icons` fetches the icon. |
| `TagCloud` | A taxonomy's tag cloud in the right rail. | A member page of the taxonomy sets `tagCloud: true` ([Member pages](/components/extras/taxonomy/#member-pages)). | Each tag links to its `href`, the listing page filtered by that tag (`#tag=<slug>`), the address `@aardvark/islands/tag-cloud` reads. |

A replacement gets the props aardvark builds for its own piece (for page feedback, those the
layout passes; for a header button, the fields
[In the header](/components/buttons/button/#in-the-header) gives a replacement). Text aardvark
shows in it, such as the search box's labels, arrives translated
for the page's language. Which props hold site URLs stays aardvark's declaration for that piece,
whoever renders it, so on a site
[published under a subpath](/deployment/#publishing-under-a-subpath) a replacement `Search` gets
its `indexUrl` as `/docs/search-index.json` under `/docs/`. A replacement needs no
[`@aardvark-island` comment](#island-metadata): in a complete theme, one gets a build warning and
is ignored. In a built page, each piece's mount (`[data-aardvark-island="Search"]`) holds its
props as JSON in its `data-aardvark-props` attribute.

The site's configuration still decides whether a piece appears: a replacement renders only where
aardvark's would, and `search: false` removes the search box whoever renders it. A replacement
renders through the runtime of the theme that ships it,
so a runtime that can't be bundled leaves it as its static
placeholder, with the theme's other islands, while the pieces the theme doesn't replace keep
working.

With the reader assistant on, aardvark's own pieces, and vark's, also report to your Aardvark cloud
dashboard: the assistant its [conversations and votes](/ai-assistant/#the-analytics-dashboard), the
search box its [search analytics](/search/#search-analytics-dashboard-ai-enabled-sites),
page feedback its [ratings and comments](/analytics/#ratings-in-the-aardvark-cloud-dashboard), and
the survey its [full answers](/survey/#full-comments-with-the-ai-assistant). With
[Content Reach](/content-reach/#deliberate-actions) on, the search box also tells Content Reach
when a search leads to a page, and that page counts a search arrival. Those pieces do all of this
through their hooks, so a replacement that draws its piece with
[`useAiAssistant`](#aardvarkislandsai-assistant), [`useSearch`](#aardvarkislandssearch),
[`usePageFeedback`](#aardvarkislandspage-feedback) or [`useSurvey`](#aardvarkislandssurvey),
handing the hook the props it is given and spreading the props its getters return, reports the same
way. A replacement not built on its piece's hook does none of this.

A replacement also takes over its piece's accessibility. Readers count on what the
[Accessibility](/accessibility/) page promises, its
[keyboard shortcuts](/accessibility/#keyboard-shortcuts) included: every control reachable and
operable from the keyboard with a visible `:focus-visible` ring, controls named and their state
exposed (`aria-expanded`, `aria-current`), decorative parts `aria-hidden`, motion that respects
`prefers-reduced-motion`, and text at WCAG 2.1 AA contrast. `useSearch` and `useAiAssistant` ignore
an <kbd>Enter</kbd>, arrow key or <kbd>Esc</kbd> that a reader's input method takes to compose
Japanese, Chinese or Korean, which has the `keyCode` 229. Ignore those in your own key handlers too.
If your library's dialog closes itself on <kbd>Esc</kbd>, have it leave the search field's
<kbd>Esc</kbd> to `useSearch`.

## Island metadata

aardvark reads some island props itself, outside the browser. On a site
[published under a subpath](/deployment/#publishing-under-a-subpath) it adds the subpath to the
props that hold site URLs, and it gives the asset URLs among them their
[fingerprinted names](/authoring/assets/#fingerprinted-output). The build's
[link check](/cli/#vark-link-check) validates the images and links in them. The Markdown export,
the site PDF and the search index convert the islands whose content is in their props rather than
their children. An island declares which props those are, in a comment at the top of its source:

```jsx
/* @aardvark-island {
  "urlProps": ["href", "image", "icon"],
  "imageProps": ["image"],
  "iconImageProps": ["icon"],
  "linkProps": ["href"],
  "implements": ["Card@1"]
} */
import { forwardRef } from 'react';
```

The comment holds one JSON object. Each key is optional and holds a list of strings:

| Key | What aardvark does with it |
| --- | --- |
| `urlProps` | The props whose values are URLs on the site. A root-relative value (`/guide/`) gets the site's subpath, and one that names a fingerprinted asset (`/img/cover.png`) gets its fingerprinted name. Any other value is left as it is: an external URL, a `#fragment`, a relative path, a Tabler icon name or an emoji. |
| `imageProps` | Images the link check validates, like an `<img src>`. A prop named `srcSet` holds a `srcset` list. |
| `iconImageProps` | Icon values the link check validates when they are an image path. A Tabler icon name or an emoji isn't checked. |
| `linkProps` | Links the link check validates, like an `<a href>`. |
| `implements` | The [core interfaces](#core-interfaces) the island implements. |
| `companions` | Optional islands bundled beside this one when a page uses it and every package the companion imports is installed. The island finds a companion at run time with `globalThis.__aardvarkComponent('Name')` and renders without it when it is absent, so a site that lacks the package still builds. `vark`'s `ApiReference` declares `JsonTree`, the collapsible viewer for its response examples. |

A prop is named by a path. `href` is a top-level prop, `brand.href` is the `href` key inside the
`brand` object, and `articles[].href` is the `href` of each member of the `articles` list. A path
that ends in `[]...`, like the `items[]...` of `vark`'s `NavLink`, applies all of the island's
paths again to each member of the list, for props that nest. Each member is read with the
island's own top-level paths, so a member whose children sit under a key the island has no
top-level path for (`nav.items[]...` with children under `items`) needs that key declared
recursively too (`items[]...`). A path under such a member, `items[].href` beside `items[]...`, is
refused with a warning: the recursion already applies `href` there, and a second path would give
the value the subpath twice. Declare a prop only when its value
is a URL: aardvark rewrites the values of the URL props an island declares, so declaring one that
holds data the island displays, such as a JSON viewer's `data` or a QR code's `value`, would
change that data.

The components a page mounts straight from the base library, such as Mantine's `Button` and
`Image` in `vark`, have no source in the theme to carry the comment. A theme declares their
metadata in a JSON file at the top of its `islands/` instead, which `baseLibrary.meta` in its
`theme.yaml` names (`vark`'s is `islands/base_meta.json`). It maps each component name to the
same keys:

```json
{
  "Button": {"urlProps": ["href"]},
  "Rating": {"implements": ["Rating@1"]}
}
```

An island in the theme with one of those names replaces its entry. Every theme folder that
declares `themeApi` may hold a file at that path, and its entries replace a lower folder's
entries for the same names, so a folder needs only the entries it changes. The metadata comes
from the theme's own layers alone: a theme that builds on nothing and declares a `baseLibrary` of
its own has what its files declare.

aardvark reads the metadata of the packaged theme, of a complete theme (one whose `theme.yaml`
declares `themeApi`) and of its own site chrome. A theme folder without `themeApi` is your own
code, like a [snippet](/authoring/custom-snippets/): aardvark reads neither its islands' comments
nor its base library metadata file, and doesn't read those islands' props for search, the PDF or
the Markdown export. A comment that isn't valid JSON, one placed below the file's first statement,
an unknown key, a value that isn't a list of strings, a path it can't read, an interface this
aardvark doesn't know or a metadata entry for a
component the base library doesn't have gets a build warning naming the file, and the part at
fault is ignored.

An island a complete theme adds with no comment has no declaration, so aardvark reads none of
its props. Under a name the packaged theme defines it is still the theme's island, as the packaged
one is, so a complete copy of vark builds as the packaged one does; under a name of its own it is
your own code, like a snippet, so an asset URL in its props still gets its fingerprinted name. A
comment that names nothing, `{}` or `{"urlProps": []}`, is a declaration all the same: the island
is the theme's under any name, and aardvark leaves the props it doesn't name as they are, an asset
path among them. An island named like a piece of the site chrome is the exception to both: it takes
that piece's declaration whether or not it has a comment, and a comment of its own gets a build
warning and is ignored ([Replacing the site chrome](#replacing-the-site-chrome)).

## Core interfaces

Some of aardvark's own output reads an island's props: each page's Markdown export and
`llms-full.txt`, the reader assistant's copy of each page, the site PDF and the search index.
Each of those conversions is keyed by a **core interface**, named `Name@Version`, and applies to
every island that lists the interface under `implements`. An island that implements none is
converted like any other island: the Markdown export and the search index keep its children, and
the PDF prints the first of its `title`, `label`, `summary` and `heading` props above them. The
PDF prints no piece of the [site chrome](#replacing-the-site-chrome), whichever island renders
it, even one a page places in its own body. A theme doesn't have to implement every interface,
and nothing warns when it doesn't; its islands just get that plain conversion.

`vark` implements each interface in the component of the same name: its island, or for a
Mantine component such as `Badge` or `Image`, the entry in its `base_meta.json`.

| Interface | The props aardvark reads | Where |
| --- | --- | --- |
| `ApiField@1` | `name`, `type`, `required`, `deprecated`, `location` and `default`, as the line above the field's description (its children). | Markdown export, PDF |
| `ApiReference@1` | `spec`, an OpenAPI document: its descriptions and operations. | Assistant copy, PDF, search |
| `ArticleCard@1` | `title`, `href` and `description`. | PDF |
| `ArticleList@1` | `articles`, a list of `{title, href, description}`. | PDF |
| `Badge@1` | Its children, else `text` or `label`, and `color`. | PDF |
| `Card@1` | `title`, `icon` (with `filled`), `badge` or `badges`, then its children. | PDF |
| `Changelog@1` | `entries`, a list of dated groups (`date`, `dateDisplay`, `tags`) whose `changes` each hold a `title`, `version`, `url` and `descriptionHtml`. | Assistant copy, PDF, search |
| `CodeGroup@1` | `tabs`, a list of code blocks (`code`, `lang`, `title`). | Markdown export, PDF |
| `Divider@1` | Nothing: a rule. | PDF |
| `ExamplePanel@1` | `title`, `kind` and `blocks`, a list of code blocks. | Markdown export, PDF |
| `Icon@1` | `icon` (or `name`), and `filled`: a Tabler icon or an image. | PDF |
| `Image@1` | `src`, `alt`, and `size`, `width` or `w`. | PDF |
| `KnowledgeBase@1` | `featured` and `articles`, lists of `{title, href, excerpt}`, with the `topLabel` and `allLabel` headings. | PDF |
| `Map@1` | Nothing: a note to view the page online. | PDF |
| `Prompt@1` | `text`, the prompt, and its `title`. | Markdown export, PDF |
| `Rating@1` | `defaultValue` or `value`, out of 5. | PDF |
| `Stepper@1` | Its children, as a numbered list. | PDF |
| `StepperStep@1` | Its children, as one step. | PDF |
| `Text@1` | Its children, with `fw`, `fz` or `size`, `c` or `color`, `ta`, `tt`, `td`, `fs` and `span`. | PDF |
| `ZoomImage@1` | The same props as `Image@1`. | PDF |

In the table, the Markdown export is each page's `.md` and `llms-full.txt`. The reader
assistant's copy of a page includes it and adds the `ApiReference@1` and `Changelog@1`
conversions.
