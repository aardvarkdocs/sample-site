import { forwardRef } from 'react';
import { ThemeIcon } from '@mantine/core';
import { LazyTablerIcon } from '@aardvark/islands/tabler-icons';

// A navigation `icon:` / `heading-icon:` that names a Tabler icon the build could not bake into
// the static nav (a custom CDN, or no local copy of the icon set): aardvark mounts this inside the
// nav's `.aardvark-nav-icon` box, and the glyph is fetched lazily on the client. It renders the
// same bare, text-sized ThemeIcon the inline {% icon %} tag's default renders, so the nav looks the
// same whichever path drew it. Decorative: the link beside it names it.
const NavIcon = forwardRef(function NavIcon({ icon, iconCdn }, ref) {
  return (
    <ThemeIcon
      ref={ref}
      component="span"
      className="aardvark-themeicon"
      data-bare=""
      variant="transparent"
      style={{ '--ti-size': '1em', '--ti-fz': '1em', minWidth: 0, '--ti-color': 'currentColor' }}
      aria-hidden="true"
    >
      <LazyTablerIcon name={icon} iconCdn={iconCdn} style="outline" className="aardvark-themeicon-glyph" />
    </ThemeIcon>
  );
});

export default NavIcon;
