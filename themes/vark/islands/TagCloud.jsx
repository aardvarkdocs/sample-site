import { forwardRef } from 'react';
import { linkTags } from '@aardvark/islands/tag-cloud';
import { TagCloudBox } from './_tagCloud';
import './TagCloud.css';

// The standalone, link-mode tag cloud: a boxed cloud of navigating tag badges (each links
// to that tag's listing page, deep-linking a pre-filtered view via its `#tag=<slug>` hash),
// optionally with per-tag article counts. Mounted in the right rail, with `rail`, where the
// CSS compacts the spacing.
//
// Props (JSON-encoded):
//   title      — the box heading.
//   tags       — [{ tag, count, href }], sorted and counted at build time. linkTags dedupes them
//                and runs each href through sanitizeHref (an unsafe one renders the badge
//                without a link).
//   showCounts — false drops the trailing count spans.
//   rail       — true sets data-rail on the root for the compact right-rail treatment.
//
// Stateless: no hooks, no filtering — the shared TagCloudBox in link mode (hrefFor, no
// onToggle) renders plain <a> badges, so there's no Clear button and nothing to seed.
// SSR-trivially-deterministic; TagCloudBox returns null when tags is empty.

const TagCloud = forwardRef(function TagCloud(
  { title = 'Browse by tag', tags = [], showCounts = true, rail = false, ...rest },
  ref,
) {
  const { names, hrefs, counts } = linkTags(tags);
  return (
    <div ref={ref} {...rest} data-aardvark-tagcloud="" data-rail={rail ? '' : undefined}>
      <TagCloudBox
        tags={names}
        title={title}
        hrefFor={(tag) => hrefs[tag]}
        counts={showCounts ? counts : undefined}
        className="aardvark-tagcloud"
        badgeClassName="aardvark-tagcloud-tag"
      />
    </div>
  );
});

export default TagCloud;
