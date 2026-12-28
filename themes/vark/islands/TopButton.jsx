import { forwardRef } from 'react';
import { Button } from '@mantine/core';

// The header's call-to-action buttons (config `topButtons`), which aardvark mounts one by one
// with an entry's fields (those of the {% button %} tag vark ships, or, for a copy of this file in
// a project's theme, of that theme's tag), plus `href` with `target`, `rel` and `download` for an entry
// with a `url`, and `gradient` from its gradient fields. The element follows `href` and no other prop:
// a Mantine Button rendered as an `<a>` with one and a `<button>` without, carrying the stable
// `aardvark-top-button` class a theme stylesheet can target. forwardRef puts the ref on the
// rendered element, which is where an entry's `onclick` lands.
// `href` is the entry's `url` as written, mailto:/tel: included: no sanitizeHref, which keeps only
// http(s)/relative links and would drop those. Site config is trusted like page content (`onclick`
// is raw script).
const TopButton = forwardRef(function TopButton({ className, ...props }, ref) {
  const classes = className ? `aardvark-top-button ${className}` : 'aardvark-top-button';
  return <Button ref={ref} className={classes} {...props} component={props.href ? 'a' : undefined} />;
});

export default TopButton;
