import { Breadcrumbs, Anchor, Text } from '@mantine/core';

// Menu-derived breadcrumbs, rendered with Mantine's Breadcrumbs component.
//
// aardvark computes the trail from the navigation menu at build time and passes
// it as a plain `items` prop ([{ label, href? }]); the final item is the current
// page and is never a link. The anchors are built here in real JSX rather than
// handed to the island as <a> children, so the whole trail stays one
// serializable prop.
export default function SiteBreadcrumbs({ items = [], separator }) {
  if (!items || items.length === 0) return null;
  const crumbs = items.map((item, i) => {
    const isLast = i === items.length - 1;
    if (item.href && !isLast) {
      return (
        <Anchor key={i} href={item.href} size="sm">
          {item.label}
        </Anchor>
      );
    }
    return (
      <Text key={i} span size="sm" c={isLast ? 'dimmed' : undefined} aria-current={isLast ? 'page' : undefined}>
        {item.label}
      </Text>
    );
  });
  return (
    <Breadcrumbs separator={separator} className="aardvark-breadcrumbs-list">
      {crumbs}
    </Breadcrumbs>
  );
}
