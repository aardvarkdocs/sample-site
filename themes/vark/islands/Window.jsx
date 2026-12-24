import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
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
// and reserves space through the window's bottom edge as it moves or resizes. An author can
// pass withinPortal=true to opt into the viewport-floating behavior.
//
// `opened` seeds the package's visibility state, which starts CLOSED (use-window-state.mjs:
// `useState(opened ?? false)`) and renders null while it is. A window placed in a page has no
// separate opener to flip it, so this wrapper opens it by default. Closed and portalled
// windows need no space in the page.
const PACKAGE_DEFAULT_HEIGHT = 400;
const HOST_BASE = { position: 'relative', marginBlock: 'var(--mantine-spacing-md)' };

function dimension(value, fallback, viewport, signed = false) {
  // The package accepts whitespace before a unit, but reads only decimal numbers.
  const match = String(value).trim().match(
    /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(px|vh|vw)?$/,
  );
  if (!match) return fallback;
  let pixels = Number(match[1]);
  if (match[2] === 'vh') pixels = (pixels / 100) * viewport.height;
  if (match[2] === 'vw') pixels = (pixels / 100) * viewport.width;
  return Number.isFinite(pixels) && (signed || pixels > 0) ? pixels : fallback;
}

const Window = forwardRef(function Window(
  {
    opened = true,
    withinPortal = false,
    defaultX = 16,
    defaultY = 16,
    defaultHeight,
    children,
    onClose,
    onSizeChange,
    onPositionChange,
    onResizeStart,
    onResizeEnd,
    ...rest
  },
  ref,
) {
  // Supplying onClose makes us responsible for closing the window as well as freeing its space.
  const [visible, setVisible] = useState(opened);
  // The package seeds each uncontrolled axis once. For a controlled axis its callbacks
  // only request a change, so reserve space using the prop until the author accepts it.
  const [height, setHeight] = useState(defaultHeight);
  const [y, setY] = useState(defaultY);
  // Snap and Fill use the host as their layout area. Keep it through drags
  // and horizontal resizes so those actions never reapply the initial gutter.
  const resizing = useRef(false);
  const viewport = useViewportSize();
  const currentHeight = rest.height ?? height;
  const currentY = rest.y ?? y;
  const pixels = dimension(currentHeight, PACKAGE_DEFAULT_HEIGHT, viewport);
  const [layout, setLayout] = useState({ height: currentHeight, top: currentY });
  // A resize can report the same height in pixels. Keep the layout through
  // unit conversions, and apply a request only when its height takes effect.
  // Comparing raw values first also keeps pending requests on viewport changes.
  if (!Object.is(layout.height, currentHeight)) {
    // A caller-supplied height that differs from the request is a new size.
    // With no gutter, Fill can match the current pixels but still need the
    // original viewport-relative basis for the next layout action.
    const accepted = layout.request?.height === pixels ? layout.request : undefined;
    const equivalent = accepted?.basis === undefined
      && dimension(layout.height, PACKAGE_DEFAULT_HEIGHT, viewport) === pixels;
    setLayout(equivalent ? { ...layout, height: currentHeight } : {
      height: currentHeight,
      top: accepted?.top ?? currentY,
      basis: accepted?.basis,
    });
  }
  useEffect(() => setVisible(opened), [opened]);
  const handleClose = useCallback((...args) => {
    setVisible(false);
    if (typeof onClose === 'function') onClose(...args);
  }, [onClose]);
  // The default drag boundary is measured from the last sizing offsets. Counting
  // a live position here would move the limit on every drag. Explicit bounds
  // can put the top above the host, so only the live bottom needs page space.
  const bounded = !rest.dragBounds || rest.keepInBounds !== false;
  const gutter = dimension(defaultY, 0, viewport);
  // Retain viewport units across Snap and Fill. The package emits pixel sizes
  // for those commands, but their reference area must still follow the viewport.
  const snapped = layout.basis !== undefined;
  const basis = layout.basis ?? currentHeight ?? PACKAGE_DEFAULT_HEIGHT;
  const top = Math.max(gutter, dimension(layout.top, 0, viewport));
  const area = dimension(basis, PACKAGE_DEFAULT_HEIGHT, viewport) + top + gutter;
  const bottom = pixels + dimension(currentY, 0, viewport, true);
  const minHeight = bounded ? Math.max(area, bottom) : Math.max(0, bottom + (snapped ? 0 : gutter));
  const inline = visible && !withinPortal;
  return (
    <div
      className="aardvark-window-host"
      data-aardvark-tinted={rest.color ? '' : undefined}
      style={inline ? { ...HOST_BASE, minHeight } : HOST_BASE}
    >
      {/* The package measures its offset parent for Snap and Fill. Keep that
          reference separate from extra space a controlled offset may need. */}
      <div className="aardvark-window-area" style={inline ? { minHeight: area } : undefined}>
        <CommunityWindow
          ref={ref}
          opened={visible}
          withinPortal={withinPortal}
          defaultX={defaultX}
          defaultY={defaultY}
          defaultHeight={defaultHeight}
          onClose={handleClose}
          onResizeStart={() => {
            resizing.current = true;
            onResizeStart?.();
          }}
          onResizeEnd={() => {
            resizing.current = false;
            onResizeEnd?.();
          }}
          onSizeChange={(size) => {
            if (rest.height === undefined) setHeight(size.height);
            // A snapped window still needs its full drag boundary after a
            // resize, including the return trip to the bottom of the area.
            const retain = !resizing.current || (bounded && snapped);
            const request = retain
              ? { height: size.height, top: layout.top, basis }
              : { height: size.height };
            setLayout({ ...layout, request });
            onSizeChange?.(size);
          }}
          onPositionChange={(position) => {
            if (rest.y === undefined) setY(position.y);
            // The package requests size then position for a top-edge resize.
            // Keep that top available even if a controlled y arrives later.
            if (resizing.current && !(bounded && snapped)) {
              setLayout((prev) => ({
                ...prev, request: { ...prev.request, top: position.y },
              }));
            }
            onPositionChange?.(position);
          }}
          {...rest}
        >
          {children}
        </CommunityWindow>
      </div>
    </div>
  );
});

export default Window;
