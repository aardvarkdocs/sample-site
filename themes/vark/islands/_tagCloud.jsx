import { Badge, Button, Group, Text } from '@mantine/core';
import './_tagCloud.css';

// The Mantine tag badge and tag cloud vark's islands draw (Changelog, ArticleList, KnowledgeBase and
// TagCloud). Every class name, label, and badge size/variant is a parameter, so each island keeps
// its own markup. The filter state behind them, and the `#tag=` hash it is kept in, comes from
// '@aardvark/islands/tag-cloud'.
//
// Underscore prefix = shared helper module, not a mountable island (aardvark skips `_*.jsx`
// when registering islands; it still stages the file so sibling imports resolve).

// One tag badge, in one of two modes:
//  - filter mode (onToggle given): a keyboard-operable toggle button with aria-pressed.
//  - link mode (href given, no onToggle): a real navigating <a> badge (right-rail cloud,
//    deep links into a listing's pre-filtered view). No role/tabIndex — it's a link.
// `count` renders a trailing dimmed count inside the badge (right-rail article counts).
export function TagBadge({
  tag,
  active = false,
  onToggle,
  href,
  size,
  variant,
  className,
  count,
}) {
  const label =
    count == null ? (
      tag
    ) : (
      <>
        {tag}
        {onToggle || href ? null : ' '}
        <span className="aardvark-tagcloud-count">{count}</span>
      </>
    );
  // The count sits in an adjacent node with only VISUAL separation (CSS margin), so a
  // screen reader would announce "docs24" — give a counted link or toggle an explicit
  // accessible name instead ("docs, 24"). A badge that is neither can't have one, so a space
  // parts its two texts. Uncounted badges keep their plain text content.
  const ariaName = count == null ? undefined : `${tag}, ${count}`;
  // The toggle's attributes are what tagToggleProps of '@aardvark/islands/tag-cloud' returns, written
  // out for aardvark 0.5.0, whose module doesn't have it.
  if (onToggle) {
    return (
      <Badge
        key={tag}
        size={size}
        radius="sm"
        variant={active ? 'filled' : variant}
        className={className}
        role="button"
        tabIndex={0}
        aria-label={ariaName}
        aria-pressed={active}
        onClick={() => onToggle(tag)}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            if (!ev.repeat) onToggle(tag); // once, however long the key is held
          }
        }}
      >
        {label}
      </Badge>
    );
  }
  // Link mode — but only when there is actually a target: a caller whose sanitizer
  // rejected the href passes undefined, and an <a> with no href is an inert, focusable
  // trap. Degrade to a plain (non-interactive) badge instead.
  return (
    <Badge
      key={tag}
      {...(href ? { component: 'a', href } : {})}
      size={size}
      radius="sm"
      variant={variant}
      className={className}
      aria-label={href ? ariaName : undefined}
    >
      {label}
    </Badge>
  );
}

// The boxed cloud: a header row (`title` + a `clearLabel` button while a tag is active) above
// a wrapped group of badges. In link mode (`hrefFor` given, no `onToggle`) there is no Clear
// button — the badges navigate instead of filtering. Both labels are the caller's: each island
// owns (and localizes) its own text, so this module holds none. Without a `title` there is no
// heading, and without a `clearLabel` no Clear button, which would otherwise have no name.
export function TagCloudBox({
  tags,
  title,
  clearLabel,
  active = [],
  onToggle,
  onClear,
  hrefFor,
  counts,
  className,
  badgeClassName,
  badgeSize = 'sm',
  badgeVariant = 'light',
}) {
  if (!tags || tags.length === 0) return null;
  return (
    <div className={className}>
      <Group justify="space-between" align="center" mb="xs" wrap="nowrap">
        {title != null && (
          <Text fw={600} size="sm">
            {title}
          </Text>
        )}
        {onToggle && clearLabel && active.length > 0 && (
          <Button variant="subtle" size="compact-xs" onClick={onClear}>
            {clearLabel}
          </Button>
        )}
      </Group>
      <Group gap="xs">
        {tags.map((tag) => (
          <TagBadge
            key={tag}
            tag={tag}
            size={badgeSize}
            variant={badgeVariant}
            className={badgeClassName}
            active={active.includes(tag)}
            onToggle={onToggle}
            href={hrefFor ? hrefFor(tag) : undefined}
            count={counts ? counts[tag] : undefined}
          />
        ))}
      </Group>
    </div>
  );
}
