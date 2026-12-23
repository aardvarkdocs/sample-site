import { forwardRef, useCallback, useEffect, useState } from 'react';
import { Window as CommunityWindow } from '@gfazioli/mantine-window';
import { useViewportSize } from '@mantine/hooks';
import './Window.css';

// The island behind the built-in {% window %} tag (window.md).
// It registers under the native name `Window` — distinct from the Mantine-core wrapper
// builtin `FloatingWindow` (FloatingWindow.jsx), which is a different,
// trigger-opened titled Paper. This one wraps the community @gfazioli/mantine-window: a
// full draggable + resizable window with a header, title, and close/collapse/tools controls.
// A **Community Component**.
// Client-only, by its Community Component marker: ../components/README.md (The React components).
//
// The block body is the window content (children). `title` rides the header; `draggable`
// ('none'|'window'|'header'|'both'), `resizable' ('none'|'vertical'|'horizontal'|'both'),
// `color`, `radius`, `shadow`, and the various with* toggles flow straight through via
// {...rest}, so the full Window API stays available.
//
// withinPortal default: Mantine's Window defaults to withinPortal=true, which positions the
// window `fixed` over the whole VIEWPORT — disruptive for an in-page docs demo. So this
// wrapper defaults it to false (the window then positions `absolute` within a relative host),
// and renders it inside a relative, fixed-height host div so the absolutely-positioned window
// has somewhere to live and the surrounding page text isn't shoved around. An author can pass
// withinPortal=true to opt into the viewport-floating behavior.
//
// `opened` seeds the package's visibility state, which starts CLOSED (use-window-state.mjs:
// `useState(opened ?? false)`) and renders null while it is. A window placed in a page has no
// separate opener to flip it, so this wrapper opens it by default; the package only re-syncs
// when the prop CHANGES, so the header's close button still works. Passing opened={false}
// (component('Window', opened=False)) keeps a window shut.
// Tall enough to hold a default-sized window (the package sizes one 400x400) dropped at
// defaultY below, so an open window can't spill over the text that follows it.
// Reserved ONLY while an inline window is actually on screen. The height exists so an open
// window can't spill over the following text — but holding it unconditionally left a blank gap in
// three states that need none: opened={false}, after the header's close button fires, and
// withinPortal (the window stays in this host, but `fixed` over the viewport).
//
// It is DERIVED, not a constant: `{% window height=700 %}` forwards defaultHeight=700, and a fixed
// 432 (the package's own 400 default plus twice the 16px offset) would have let any taller window
// overlay the text below. Match the package's innerHeight/innerWidth on mobile and on resize.
// Percentages fall back since the host cannot resolve a percentage of its own height.
const PACKAGE_DEFAULT_HEIGHT = 400;
const HOST_BASE = { position: 'relative', marginBlock: 'var(--mantine-spacing-md)' };

function dimension(value, fallback, viewport) {
  // The package accepts whitespace before a unit, but reads only decimal numbers.
  const match = String(value).trim().match(
    /^(\+?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(px|vh|vw)?$/,
  );
  if (!match) return fallback;
  let pixels = Number(match[1]);
  if (match[2] === 'vh') pixels = (pixels / 100) * viewport.height;
  if (match[2] === 'vw') pixels = (pixels / 100) * viewport.width;
  return Number.isFinite(pixels) && pixels > 0 ? pixels : fallback;
}

function reservedHeight(defaultHeight, defaultY, viewport) {
  const height = dimension(defaultHeight, PACKAGE_DEFAULT_HEIGHT, viewport);
  const offset = dimension(defaultY, 0, viewport);
  return height + 2 * offset;
}

const Window = forwardRef(function Window(
  {
    opened = true,
    withinPortal = false,
    defaultX = 16,
    defaultY = 16,
    // Read, not consumed: the package still needs it, and the host sizes itself from it.
    defaultHeight,
    children,
    onClose,
    ...rest
  },
  ref,
) {
  // The package owns visibility after mount (it seeds its own state from `opened` and only
  // re-syncs when that prop CHANGES), so the wrapper mirrors it to know whether to hold space.
  const [visible, setVisible] = useState(opened);
  const viewport = useViewportSize();
  useEffect(() => setVisible(opened), [opened]);
  const handleClose = useCallback((...args) => {
    setVisible(false);
    if (typeof onClose === 'function') onClose(...args);
  }, [onClose]);
  return (
    <div
      className="aardvark-window-host"
      data-aardvark-tinted={rest.color ? '' : undefined}
      style={
        visible && !withinPortal
          ? { ...HOST_BASE, minHeight: reservedHeight(defaultHeight, defaultY, viewport) }
          : HOST_BASE
      }
    >
      <CommunityWindow
        ref={ref}
        opened={opened}
        withinPortal={withinPortal}
        defaultX={defaultX}
        defaultY={defaultY}
        defaultHeight={defaultHeight}
        onClose={handleClose}
        {...rest}
      >
        {children}
      </CommunityWindow>
    </div>
  );
});

export default Window;
