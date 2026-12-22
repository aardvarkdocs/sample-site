---
title: Password protection
description: Encrypt a directory of pages at build time and have readers unlock them in
  the browser with a password — no server or auth provider required.
menu: docs
weight: 57
icon: fa-solid fa-lock
---

# Password protection

Aardvark builds a fully static site, so there's no server to check a login. The `protected`
option instead **encrypts** every page under a directory at build time and ships an opaque
blob plus a small loader page. Readers unlock it in the browser with a password; the
plaintext is never published.

It's real encryption — **AES‑256‑GCM**, with the key derived from your password via
**PBKDF2** (SHA‑256, 600,000 iterations). The only thing standing between a visitor and the
content is the password, so choose a strong one.

**Try it live:** this site has a demo at **[/secretpage/](/secretpage/)** — open it and unlock
it with the password `secret!` (shared on purpose, since it's just a demo). View source first
if you like: you'll find only an encrypted blob until you enter the password.

## Configuration

Add a `protected` list to `aardvark.config.yaml`. Each entry names a content‑relative
directory and the **environment variable** that holds its password at build time — you
never put the password itself in the config:

```yaml
protected:
  - path: internal            # encrypts content/internal/**.md
    passwordEnv: DOCS_INTERNAL_PW
  - path: partners/secret     # a second area with its own password
    passwordEnv: PARTNERS_PW
```

You can protect any number of directories, each with a different password. The directory is
matched on whole path segments, so `internal` protects `internal/` but not `internal-notes/`.
If you nest entries (`internal` and `internal/secret`), pages use the **most specific**
match's password.

The key is `protected:`, and Aardvark refuses to build if it finds a `protect:` key instead —
rather than ignore the misspelled block and publish those pages in the clear. A malformed entry
(no `passwordEnv`, a blank path, or one with a `..` segment) fails the build the same way. A
leading slash is fine — `/internal` and `internal` mean the same directory. If a `path` matches no
pages at all, the build warns so a renamed directory doesn't quietly go unprotected.

## Building

Set the password in the environment (a local, git‑ignored `.env` works — `vark build` and
`vark dev` load it automatically) and build as usual:

```bash
export DOCS_INTERNAL_PW='a strong passphrase'
vark build
```

If a protected directory's environment variable is **unset or empty**, the build **fails**
rather than risk publishing the pages unencrypted — nothing is written and your previous
build stays in place.

## What readers see

Visiting a protected page shows a password box. Entering the correct password decrypts
the page and opens it at the same URL, including any link to a heading.
If session storage is available, the browser saves the decryption key for this tab.
Other protected pages in the same area can then open without another prompt.

After three wrong guesses the box stops asking.
Because the attempt count is saved in your browser, reloading the page won't reset it — to try
again, clear the site's saved data in your browser. Where the browser won't let the page save that
count — a sandboxed frame, a cookies‑blocked profile, a full storage quota — the three‑guess limit
is still enforced, from memory, and the message tells you to reload the page to try again rather
than to clear data that was never written.

On a multilingual site, a directory and all its translations share one password (protection
is matched on the language‑agnostic source path), so unlocking, say, `/en/internal/` in a tab
also unlocks `/fr/internal/` — same content, same password.

Decryption uses the browser's WebCrypto API, which requires a **secure context**: the page
must be served over **HTTPS** (or `localhost`). Over a `file://` path or plain HTTP on a LAN
address the reader gets a "secure connection required" message instead of the prompt.

For a sandboxed iframe with an opaque origin, use `sandbox="allow-scripts allow-forms"` so
the loader can run and the reader can submit the password. The browser sends `Origin: null`
even on the same host. The encrypted `.enc` file, the unlocked page's JavaScript modules and
other resources fetched with CORS all need to permit that request. Serve the `.enc` file
directly at the generated URL. The loader rejects redirects in this sandbox, so use a
server-side rewrite if the file lives at a different path.

The loader parses the authenticated HTML and replaces the password screen in the same
document. A strict **Trusted Types** policy
(`Content-Security-Policy: require-trusted-types-for 'script'`) can block that parsing.

The unlock screen requires a modern browser with ES2020 syntax support.
The generated screen loads only `decrypt.js`. It starts fetching the encrypted
page when the DOM is ready. An async analytics script can still be downloading
at that point. A deferred script or module can delay DOM readiness.

When adding a custom integration to a protected page, follow these guidelines.

- Use `append()` or other DOM methods. Calling `document.write()` can erase the page.
- Put initialization scripts outside shadow roots. Use `src` for async modules
  and keep the last ordered external script in place until initialization finishes.
- If your integration initializes asynchronously, await its setup promise in
  code that depends on it. The loader doesn't wait for that promise, so
  `DOMContentLoaded` and `load` can fire before setup finishes, even if a
  module uses top-level `await`.
- The loader dispatches a synthetic `DOMContentLoaded` event. Once the page is
  ready, it uses the browser's pending `load` event or dispatches one if it
  already fired.
  `document.readyState` still describes the original password screen.
  If your host adds listeners to the password screen's `document` or `window`,
  use `{ once: true }` for setup that should run only once. Persistent listeners
  can also receive the unlocked page's events.
- Wait for your own resources if you need their dimensions or content. The loader
  tracks embedded objects and dynamically added resources on a best-effort basis.
  It warns and stops waiting after 15 seconds without a completion event. That
  limit does not apply to the page's own external scripts.

A separate concern is a **nonce-based CSP** (`Content-Security-Policy: script-src 'nonce-…'`).
A static-only deploy can't serve a real one — a nonce baked into a fixed `_headers` file is the
same on every request, so it's guessable and non-functional. It works only behind a dynamic edge
layer (Cloudflare Pages middleware/Worker, a Netlify Edge Function) that mints a fresh nonce per
request and stamps it onto the loader's own script tag. In that setup Aardvark automatically
propagates the loader's nonce onto the revived island module scripts, so they mount; without the
propagation those scripts would be silently CSP-blocked.

When the loader carries a nonce or an `integrity` hash, Aardvark leaves external
classic scripts inactive by default. This includes same-origin theme scripts,
even if your policy allows `'self'`. If you rely on those scripts for navigation
or the color scheme toggle, review the scripts and add
`data-aardvark-allow-classic-scripts="true"` to the `<script>` tag that loads
`decrypt.js` on the password screen.

The opt-in covers every classic script in the unlocked page, including SVG
scripts. Inline ones also get the loader's nonce, so the script that sets a
[`basePath`](/deployment/#publishing-under-a-subpath) for diagrams and hover
cards runs under a policy such as `'nonce-…' 'self'`. External ones don't, so
your policy still decides which of them load, and a nonce-only policy blocks
them. With `'strict-dynamic'`, third-party integrations can then read the page
without their own nonce. The browser still enforces your CSP.

Browsers check script elements against `script-src-elem`, or `script-src` if you
don't set it, or `default-src` if you set neither. If that directive includes
`'strict-dynamic'`, the browser runs inline scripts the loader inserts even
without the opt-in, though Chromium still refuses an SVG one that has no nonce or
hash. Without `'strict-dynamic'`, a loader authorized by an `integrity` hash has
no nonce to copy, so add each inline script's own hash to that directive. Inline
import maps and speculation rules also need their own CSP authorization.

The loader also carries a tiny **inline** `<head>` script and stylesheet that apply your saved
light/dark choice before the page paints, so a protected page doesn't flash the wrong scheme
while the unlock client downloads. The stylesheet handles anyone following their system setting;
the script is only needed to honor an explicit choice that *differs* from it. Each is covered by
its own CSP directive, so a nonce policy can cost you one or both: if your edge layer stamps its
nonce only onto script tags with a `src`, `script-src` blocks the inline script and just the
readers who overrode their system setting see the old flash — but a nonce-based **`style-src`**
blocks the inline stylesheet as well, and then everyone does. Stamp the request nonce onto both
inline elements (or allow them explicitly) to keep the pre-paint fix.

## What stays private — and what doesn't

Protected pages are kept out of every discovery surface Aardvark emits: the **sitemap**,
**on‑site search index**, **`llms.txt` / `llms-full.txt`**, **hover cards**, **Open Graph
cards**, **RSS feeds**, and their plaintext **`.md` siblings**. Search engines and the AI
assistant never see their contents.

Two things are *not* encrypted, so don't rely on them being secret:

- **The URL.** The loader page lives at the page's normal address, so the path itself is
  discoverable. The *content* is encrypted; the location isn't.
- **Navigation labels.** If a protected page appears in your sidebar or is linked from a
  public page, its title/link text is ordinary chrome and remains visible. Keep secrets in
  the page body, not in titles or filenames.

## Security notes

- **The password is the whole defense — make it strong.** The page key is derived with
  PBKDF2 (SHA‑256, 600,000 iterations — the OWASP 2023 minimum). Anyone can download the `.enc`
  blob and try passwords
  offline on fast hardware, so a short or dictionary password can be cracked. Use a long,
  random passphrase, and treat this as protection for low‑to‑moderate‑sensitivity content —
  not a substitute for server‑side authentication on truly sensitive data.
- **Each blob is bound to its own URL.** A page's `.enc` address is authenticated as part of
  the ciphertext, so a blob can't be swapped in at a different path — every page in a directory
  shares one key, and without that binding one page's payload would decrypt at another's URL.
  It also means a blob and its loader page must be deployed together — see
  [publishing under a subpath](/deployment/#publishing-under-a-subpath) for the case where the
  bound URL itself changes.
- **Keep the build password secret.** The build reads it from the environment and derives
  a key to encrypt the pages. Each `.enc` file contains the ciphertext, the directory's
  salt and a per-page initialization vector. Neither the password nor the key is published.
  Use your platform's secret store and keep the password out of shell history and CI logs.
- **The browser derives the key locally.** It uses the password the reader enters and the
  salt from the `.enc` file. After a successful unlock, the browser caches the derived key
  in `sessionStorage` when available. Other pages in the same area can reuse it for the rest
  of the tab session. Scripts running on the same origin in that tab can read the cached
  key, so don't combine protected pages with untrusted third-party scripts.
- **Serve encrypted blobs with `no-store`.** Each new `vark build` process generates a fresh
  salt. A running `vark dev` process reuses the salt across rebuilds while the directory and
  password stay the same. A cached key can still decrypt an old blob with the matching salt,
  so readers could see stale content after a new deployment. By default, the build adds
  `Cache-Control: no-store` for `/*.enc` to the generated `_headers` file. If your
  `static/_headers` already has a `/*.enc` block, the build preserves it. Set
  `Cache-Control: no-store` in that block.

  **Cloudflare Pages** and **Netlify** read `_headers`. On **Vercel**, **nginx** or
  **Apache**, configure the same header for `.enc` files in your hosting settings.
  **GitHub Pages** doesn't support custom response headers.

  Changing the header won't remove existing copies. If you previously allowed caching,
  purge the `.enc` files from your CDN after deploying the new rule. Browsers may still
  use copies until their original cache lifetime expires. Once the browser fetches a
  blob with a new salt, the reader needs to enter the password again.
