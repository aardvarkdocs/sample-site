---
description: The default theme ships a light/dark toggle that drives both the chrome
  and the Mantine islands from one attribute.
icon: fa-solid fa-moon
menu: docs
title: Light & dark mode
weight: 41
---

# Light & dark mode

The default theme includes a light/dark toggle (the sun/moon button in the
header). Try it — this page updates instantly.

## How it works

Mantine's styling is **attribute-driven**: components read their colors from
CSS variables keyed on `data-mantine-color-scheme` on `<html>`, the attribute the
default theme keeps the scheme in (a theme can name its own with
[`colorSchemeAttribute`](/theming/component-library/#themeyaml-keys)). So
switching themes is just flipping that attribute — no React re-render needed.

- **`themes/vark/color-scheme.js`** runs in `<head>` before paint. It reads the
  saved preference from `localStorage['aardvark-color-scheme']` (or the OS setting
  when unset) and sets the attribute, avoiding a flash. It also wires the
  `.aardvark-theme-toggle` button, and switches the page when the preference is
  changed [on another page](#default).
- **`themes/vark/theme.scss`** declares its [colors](/theming/#colors) for the
  chrome, links, code, tables and diffs as light/dark pairs. Each pair compiles
  to one CSS variable, such as `--aardvark-bg`, that changes with the attribute.
  The page's background and text, the header and the menus read these variables.
  Mantine's components read Mantine's own, so both switch together. The theme sets
  two of those: `--mantine-color-text`, the text of inputs, menus and the like, to its
  body text, and `--mantine-color-body` to its page background, so what uses it to
  match the page does, such as papers and dialogs. Cards, menus, popovers and
  fieldsets have a fill of Mantine's own, and inside them the second keeps Mantine's color
  unless you set it, such as to `inherit` on one that you make transparent or fill with it.
  The theme's other colors, as on API method chips, have one value for both schemes.

Because a pair's variable holds the right color in both schemes, you rarely need
scheme-specific CSS: `color: var(--aardvark-fg)` works in either. If you do need
it, target the attribute:

```css
:root[data-mantine-color-scheme="dark"] .my-thing { /* dark-only */ }
```

The theme uses view transitions in two different places. Clicking the theme
toggle cross-fades the scheme change in the current document. Page navigation
cross-fades only when both the resolved page and the OS are light. Chromium can
capture an incoming page before `color-scheme.js` sets the attribute; in a dark
context that snapshot cannot contain every attribute-gated Mantine or project
style, so `color-scheme.js` discards the page transition and swaps immediately.
This prevents a partially light page from flashing before it settles dark.

The theme also carries an OS-dark fallback for its own variables while the
attribute is absent. That keeps an initial canvas sensible if JavaScript is
unavailable, but project styles should still use the attribute as their source
of truth; they do not need to duplicate dark declarations in a media query just
to support the default page transition.

## Default

With no saved preference the site follows the operating system, and updates live
if the OS theme changes. Once a visitor clicks the toggle, their choice is
remembered, and the site's other open pages switch to it without a fade: those in
other tabs right away, and a page the browser kept for the **Back** button when
the visitor returns to it.
