---
description: Host the static build/ output anywhere, and optionally ship Aardvark itself
  as a single compiled binary.
icon: fa-solid fa-rocket
menu: docs
title: Deployment
weight: 61
---

# Deployment

## Hosting the site

`vark build` produces a fully static `build/` directory — HTML, one JS/CSS island
bundle, your assets, and the [generated files](/llms-and-sitemap/). Deploy it to
any static host:

- **Netlify / Vercel / Cloudflare Pages** — build command `vark build`, publish
  directory `build`. Node must be available in the build image (it is on all
  three) to bundle islands.
- **GitHub Pages / S3 / nginx** — build in CI, then upload `build/`.
- **Run it yourself** — [`vark serve`](/self-hosting/) serves the build (and an optional
  live MCP server) from one hardened process, ready to package as a Docker image behind a CDN.

Set `baseUrl` in `aardvark.config.yaml` to your production URL so `sitemap.xml` and
`llms.txt` use absolute links. Write an internationalized domain in its ASCII `xn--` form
(`https://xn--bcher-kva.example` for `bücher.example`): a non-ASCII host is refused.

### Caching

Cache fingerprinted assets for a long time. Root CSS/JS, files copied from
`static/` or `public/`, theme/runtime assets under `/_aardvark/`, islands
bundles, generated PWA icons/manifests, OG images, and controlled downloads are
emitted with per-build filenames such as `/img/logo-<sha>.png`.

Keep route and discovery files revalidatable instead: page HTML, `_headers`,
`_redirects`, `robots.txt`, `sitemap.xml`, `.well-known/**`, `auth.md`,
`llms*.txt`, `metadata.json`, `search-index.json`, `search-index-agent.json`,
`assistant-corpus.json`, their
`.gz` copies, page `.md` siblings, and encrypted `.enc` payloads stay at stable paths
by design.

The fingerprint token is your git `HEAD` SHA. If you build where `.git` isn't
present (a container image, or a CI job with a shallow/absent checkout), set the
`AARDVARK_BUILD_SHA` environment variable to the commit being deployed so every
build still gets a stable, unique token. Without it, Aardvark falls back to a
content hash of your project sources — correct, but it rotates every asset URL
whenever any source file changes. `AARDVARK_BUILD_SHA` is the only variable read
for this: your CI's own `GITHUB_SHA`/`CI_COMMIT_SHA` is ignored, so pass it through
explicitly (`AARDVARK_BUILD_SHA=$GITHUB_SHA vark build`).

### Redirects

Old URLs keep working through page `aliases:` and config `redirects:` (see
[Generated files](/llms-and-sitemap/#-redirects-and-alias-stubs)). An alias gets both a small HTML
stub page at the old path and a `301` line in the `_redirects` file; a `redirects:` rule gets only
the line. With these defaults, what a visitor to an old URL gets depends on the host:

| Host | A page's `aliases:` | A `redirects:` rule |
| --- | --- | --- |
| Cloudflare (Pages or Workers static assets) and [`vark serve`](/self-hosting/) | A `301` to the new page | The redirect |
| Netlify | The stub page, which forwards to the new page | The redirect. If the site has a file at that path, only if the rule is forced, with `force: true` or Netlify's `!` |
| Hosts that don't read `_redirects`, such as Vercel, GitHub Pages and S3 | The stub page, which forwards to the new page | No effect: the old URL is a 404, unless the site still has a page there |

So an alias for a URL like `/old/`, `/old.html` or `/old.htm` takes the visitor to the new page on
every host. For another kind of file, such as `/old.php`, use a `redirects:` rule: a host may not serve
that stub as a web page.

A stub answers `200` rather than `301`, then sends the browser on at once. Google treats that as a
permanent redirect, so its results move to the new URL too. On a host that doesn't read `_redirects`,
a `redirects:` rule has to go in the host's own redirect settings, if it has any.

On Cloudflare and `vark serve`, the trailing slash of an old path matters. An alias for `/old/` still
works at `/old`, thanks to its stub page. A `redirects:` rule for `/old/` doesn't, so add a second one
for `/old`. On `vark serve`, write an alias that ends in a version without the slash: `/docs/v1.2` also
works at `/docs/v1.2/`, but not the other way round. Netlify ignores the trailing slash.

Three settings change this:

- `aliases: { force: true }` makes Netlify answer with the `301` instead of the stub, by adding
  Netlify's `!` to the line. **Use it only on Netlify.** Cloudflare rejects a line with a `!`, so
  visitors there get the stub instead of the `301`. A `redirects:` rule with `force: true` has no
  stub to fall back on, so on Cloudflare it does nothing.
- `aliases: { htmlStubs: false }` writes no stub pages, only the `301` lines. On a host that doesn't
  read `_redirects`, the old URLs are then 404s. On Cloudflare and `vark serve`, an alias for `/old/`
  then stops working at `/old`, so list both.
- `aliases: { redirectsFile: false }` adds no lines to `_redirects`. An alias then gets its stub page
  on every host, and `redirects:` rules do nothing. On `vark serve`, an alias that ends in a version
  then works only with the slash, as `/docs/v1.2/`.

## Publishing under a subpath

By default a site owns the root of its domain (`https://docs.example.com/`). To publish it
as a *section* of a larger site instead — say at `https://example.com/docs/` — set `basePath`:

```yaml
basePath: /docs
```

Every internal link, asset URL, redirect, localized URL, the search index, and the on-disk
layout are then written for that prefix: pages land under `build/docs/…`, links point at
`/docs/…`, and the whole `build/docs` folder is self-contained — drop it into a parent site at
`/docs`, or serve it with `vark serve` / `vark dev` (both mount at the base path locally, so
local dev matches production). If `baseUrl` is also set it keeps carrying the origin
(`https://example.com`); Aardvark folds the base path into the absolute URLs used by
`sitemap.xml`, canonical tags, and Open Graph so they stay correct.

Each segment of the base path may use only ASCII letters, digits, `.`, `_`, `~` and `-`, and
may not end in `.`, be a Windows device name like `CON`, or be longer than 255 characters —
`/docs`, `/v2.1/docs` and
`/team_docs` all work. Anything else (a space, a non-ASCII letter, `:`, `*`, `%`, a `.` or `..`
segment) stops the build with a config error,
because some browser, host rule, or operating system would read it differently from what you
wrote.

Authors keep writing site-relative links (`/guide/intro/`) — the base path is added at build
time, so content stays portable if the prefix ever changes.

> **Password-protected pages:** each encrypted page is cryptographically bound to its own URL,
> which includes the base path. Adding or changing `basePath` on a site that already has
> protected pages therefore requires a fresh full build (which re-encrypts every protected page)
> — a stale `.enc` blob from before the change is bound to the old path and will fail to decrypt.
> A normal `vark build` + redeploy handles this; just don't ship an old `.enc` alongside the new
> loader page.

### Where the origin-root files go

`robots.txt`, `_redirects`, `_headers`, and everything under `/.well-known/` are only honored
at the true origin root. `rootFiles` controls where they land:

```yaml
basePath: /docs
rootFiles: nested   # nested (default) | root
```

- **`nested`** (default) — self-contained: these files nest under `build/docs/` with everything
  else. Use when you drop the folder into a parent site that owns the domain's real
  `robots.txt` / `/.well-known/`.
- **`root`** — writes those files at the true build root (with their paths pointed into
  `/docs/…`) while the pages nest under `build/docs/`. Use when this build is deployed as its
  own project that owns the origin but serves the app under `/docs`. The base path can't
  then start with one of those names (`basePath: /robots.txt` is a config error), since the
  pages would be moved onto the file.

## Custom 404 page

Create `404.md` at the root of your `content/` directory and Aardvark renders it to
`404.html` at the site root — wrapped in your theme, with the header, footer and
search box, just like any other page:

```markdown
---
title: Page not found
description: We couldn't find that page.
---

# Page not found

The page you're looking for doesn't exist. Head back to the [home page](/).
```

It's authored like a normal page (Markdown, `{% %}` tags and components all work),
but it's treated specially: it's served at the literal `404.html` instead of a
pretty `/404/` URL, marked `noindex`, and kept out of the nav, sitemap, search
index and `llms.txt`. Only a `404.md` at the content **root** is special — a
nested `guide/404.md` stays an ordinary `/guide/404/` page.

Most static hosts serve `/404.html` automatically for unmatched URLs (GitHub
Pages, Netlify and Cloudflare Pages do out of the box; on S3 set the error
document to `404.html`; on Cloudflare Workers static assets set
`assets.not_found_handling` to `"404-page"`). `vark dev` serves it too, so you
can preview your error page by visiting any URL that doesn't exist.

**Multilingual sites:** put your `404.md` at the **base-language** content root —
that's the `/404.html` every host serves for unmatched URLs, so it's what visitors
see regardless of the URL they tried. A `404.md` in a translated source dir (e.g.
`content-fr/404.md`) is still built, to `/fr/404.html`, but most hosts ignore it
and fall back to the root page. The exception is Cloudflare Workers'
`"404-page"` mode, which serves the *nearest* `404.html` up the path — so there a
miss under `/fr/` returns `/fr/404.html` when it exists. `vark serve` and `vark dev`
follow the same rule, which is also how a site under a `basePath` gets its own
`/docs/404.html`. Unless your host does that
nearest-match lookup, a single base-language `404.md` is all you need.

## Shipping Aardvark as a binary

Compile the tool itself to a single executable with Nuitka:

```bash
scripts/build-release.sh    # -> dist/vark (single file)
```

The output lands in `dist/` by default; set `BUILD_OUT_DIR` to write it elsewhere.

(For local iteration, `scripts/build-binary.sh` is a faster non-`--onefile`
build that outputs a folder instead of a single file — the executable lands at
`dist/aardvark.dist/vark-dev`, which sits beside the bundled `aardvark/` data
directory — hence the distinct name.)

The binary bundles the default theme, the islands runtime, **and the islands JS
toolchain itself** — a project with no `node_modules` builds its islands from the
shipped toolchain, with no `npm install` and nothing downloaded. **Node remains a
runtime prerequisite** on whatever machine runs `vark build`, because islands are
bundled with esbuild and prerendered with Node at build time. Use
`vark build --no-bundle` if you need to build without Node (components become
inert placeholders).
