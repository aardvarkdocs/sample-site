import { Anchor, Box, Text } from '@mantine/core';
import { useNotFoundSuggestions } from '@aardvark/islands/not-found';

// The "were you looking for…" block on the generated 404 page, which aardvark mounts into the error
// page's <article>, above the author's 404.md, only when search is enabled. Through
// useNotFoundSuggestions it reads the missed URL from the address bar, loads the build's
// /search-index.json (already deployed beside the page), derives a query from the path, and lists
// the closest pages — deep-linking to a matching heading/operation when `search.sections` is on.
//
// PROGRESSIVE ENHANCEMENT: with JS off (or an empty index, or no decent match) it renders nothing, so
// the author's static 404.md content — links, message, and the header ⌘K search — stands on its own.
// Client-only: during SSR there's no `window`, so it produces no markup and hydrates in on load.

export default function NotFoundSuggestions(props) {
  const { heading, suggestions, getRegionProps } = useNotFoundSuggestions(props);

  if (suggestions.length === 0) return null;

  return (
    <Box className="aardvark-404-suggestions" {...getRegionProps()}>
      <Text className="aardvark-404-suggestions-title" fw={600} mb="xs">{heading}</Text>
      <ul className="aardvark-404-suggestions-list">
        {suggestions.map((s) => (
          <li key={s.key}>
            <Anchor href={s.href}>{s.title}</Anchor>
            {s.section ? <Text span c="dimmed" size="sm"> › {s.section}</Text> : null}
          </li>
        ))}
      </ul>
    </Box>
  );
}
