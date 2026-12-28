import { forwardRef } from 'react';
import {
  ActionIcon,
  Box,
  Checkbox,
  Divider,
  Group,
  Highlight,
  Kbd,
  Modal,
  MultiSelect,
  Pagination,
  ScrollArea,
  Skeleton,
  Text,
  TextInput,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { IconHelpCircle, IconSearch, IconSparkles } from '@tabler/icons-react';
import { useSearch } from '@aardvark/islands/search';

// The header search box, mounted into the layout's `#aardvark-search`. useSearch
// fetches the build-time `/search-index.json` on first open and scores it in the
// browser as the reader types — there is no server; this file draws it with Mantine.

// forwardRef, as every built-in island that can take an `attr={...}` does; the ref
// lands on the header trigger button.
const Search = forwardRef(function Search(props, ref) {
  const {
    L,
    opened,
    close,
    status,
    results,
    needles,
    askAi,
    facets,
    exact,
    pages,
    getTriggerProps,
    getDialogProps,
    getInputProps,
    getListboxProps,
    getAskAiOptionProps,
    getOptionProps,
  } = useSearch(props, ref);
  const showFacetControls = facets.shown || exact.shown;
  const askAiOption = getAskAiOptionProps();

  return (
    <>
      <UnstyledButton {...getTriggerProps()} className="aardvark-search-box">
        <span className="aardvark-search-box-field">
          <IconSearch className="aardvark-search-box-icon" size={16} stroke={1.8} aria-hidden="true" />
          <span className="aardvark-search-box-label">{L.trigger}</span>
        </span>
        <span className="aardvark-search-box-keys" aria-hidden="true">
          {/* Both modifiers ship in the markup; color-scheme.js sets
              html[data-aardvark-platform] before first paint and theme.css reveals
              the matching one — so the right key shows on load with no Ctrl→⌘ swap.
              That render-blocking <head> script is the only platform probe (there's
              no hydration-time fallback): a theme that omits or defers it leaves the
              keycap on the Ctrl default. */}
          <Kbd>
            <span className="aardvark-key-mac">⌘</span>
            <span className="aardvark-key-other">Ctrl</span>
          </Kbd>
          <Kbd>K</Kbd>
        </span>
      </UnstyledButton>

      <Modal
        opened={opened}
        onClose={close}
        withCloseButton={false}
        padding={0}
        size="lg"
        radius="md"
        yOffset="12vh"
        zIndex={1102} // over the assistant's panel, vark's or aardvark's own, and what opens from here over that
        classNames={{ content: 'aardvark-search-modal' }}
        // On the element with role="dialog": Modal's own props land on the root around it.
        attributes={{ content: getDialogProps() }}
      >
        <Box className="aardvark-search-head">
          <TextInput
            data-autofocus
            variant="unstyled"
            size="md"
            leftSection={<IconSearch size={18} aria-hidden="true" />}
            data-mantine-stop-propagation // Modal leaves this field's Escape to the hook
            {...getInputProps()}
          />
        </Box>
        <Divider />

        {showFacetControls ? (
          <>
            <Box className="aardvark-search-facets">
              {facets.shown ? (
                <MultiSelect
                  size="sm"
                  data={facets.options}
                  value={facets.selected}
                  onChange={facets.setSelected}
                  placeholder={facets.placeholder}
                  aria-label={L.facetPlaceholder}
                  className="aardvark-search-facet-select"
                  classNames={{
                    input: 'aardvark-search-facet-input',
                    pill: 'aardvark-search-facet-pill',
                  }}
                  searchable
                  clearable
                  hidePickedOptions
                  comboboxProps={{ zIndex: 1103 }}
                  maxDropdownHeight={220}
                  nothingFoundMessage={L.facetNothingFound}
                />
              ) : null}
              {exact.shown ? (
                <Group gap={4} wrap="nowrap" className="aardvark-search-typo-toggle">
                  <Checkbox
                    size="xs"
                    label={L.exactMatches}
                    checked={exact.checked}
                    onChange={(e) => exact.setChecked(e.currentTarget.checked)}
                  />
                  <Tooltip
                    label={L.exactMatchesHelp}
                    withArrow
                    multiline
                    w={260}
                    zIndex={1103}
                    events={{ hover: true, focus: true, touch: true }}
                  >
                    <ActionIcon
                      size="xs"
                      radius="xl"
                      variant="subtle"
                      aria-label={L.exactMatchesHelpLabel}
                      className="aardvark-search-exact-matches-help"
                    >
                      <IconHelpCircle size={14} stroke={1.8} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              ) : null}
            </Box>
            <Divider />
          </>
        ) : null}

        {/* Loading: the index is fetched lazily on first open and can be sizable,
            so rough-in the result list with skeletons + a message rather than an
            empty modal. A failed load ('error') reads distinctly from a genuine
            no-match ('empty'), "No results" once a query has no hits. */}
        {status === 'loading' ? (
          <div role="status" aria-busy="true">
            <Text c="dimmed" size="sm" px="md" pt="xs" pb={4}>
              {L.loading}
            </Text>
            <div className="aardvark-search-results" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="aardvark-search-result" style={{ cursor: 'default' }}>
                  <Skeleton height={8} width="30%" radius="sm" mb={6} />
                  <Skeleton height={13} width="55%" radius="sm" mb={6} />
                  <Skeleton height={8} radius="sm" />
                </div>
              ))}
            </div>
          </div>
        ) : status === 'error' ? (
          <Text className="aardvark-search-empty" c="dimmed" size="sm">
            {L.loadError}
          </Text>
        ) : status === 'empty' ? (
          <Text className="aardvark-search-empty" c="dimmed" size="sm">
            {L.noResults}
          </Text>
        ) : null}

        {results.length > 0 || askAi.shown ? (
          <ScrollArea.Autosize mah="50vh" type="scroll">
            <div {...getListboxProps()} className="aardvark-search-results">
              {/* The "Ask AI" escalation row sits FIRST (index 0) when shown — above the results, whose
                  option ids follow it. Default highlight is still the top result. */}
              {askAi.shown ? (
                <div
                  {...askAiOption}
                  className={
                    'aardvark-search-result aardvark-search-ask-ai' +
                    (askAiOption['aria-selected'] ? ' aardvark-search-result-active' : '')
                  }
                >
                  <IconSparkles size={16} stroke={1.8} aria-hidden="true" className="aardvark-search-ask-ai-icon" />
                  <span className="aardvark-search-ask-ai-label">
                    {L.askAi}: <span className="aardvark-search-ask-ai-q">{askAi.query}</span>
                  </span>
                </div>
              ) : null}
              {results.map((r, i) => {
                const option = getOptionProps(i);
                return (
                  <div
                    key={r.key}
                    {...option}
                    className={
                      'aardvark-search-result' + (option['aria-selected'] ? ' aardvark-search-result-active' : '')
                    }
                  >
                    {/* `!== null`: an empty crumb (a section without a heading) still draws its line. */}
                    {r.crumb !== null ? (
                      <Text className="aardvark-search-result-crumb" size="xs" c="dimmed">
                        {r.crumb}
                      </Text>
                    ) : null}
                    <Highlight
                      component="span"
                      className="aardvark-search-result-title"
                      highlight={needles}
                      fw={600}
                    >
                      {r.title}
                    </Highlight>
                    <Highlight
                      component="span"
                      className="aardvark-search-result-snippet"
                      highlight={needles}
                      c="dimmed"
                      size="sm"
                    >
                      {r.snippet}
                    </Highlight>
                  </div>
                );
              })}
            </div>
          </ScrollArea.Autosize>
        ) : null}

        {pages.count > 1 ? (
          <>
            <Divider />
            <Group justify="center" className="aardvark-search-pager">
              <Pagination
                role="group"
                aria-label={L.pagesLabel}
                total={pages.count}
                value={pages.page}
                onChange={pages.setPage}
                getControlProps={(control) => ({
                  'aria-label': control === 'previous' ? L.previousPage : L.nextPage,
                })}
                size="sm"
              />
            </Group>
          </>
        ) : null}

        <Divider />
        <Group className="aardvark-search-foot" gap="lg">
          <Group gap={6}>
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            <Text size="xs" c="dimmed">{L.navigate}</Text>
          </Group>
          <Group gap={6}>
            <Kbd>↵</Kbd>
            <Text size="xs" c="dimmed">{L.select}</Text>
          </Group>
          <Group gap={6}>
            <Kbd>esc</Kbd>
            <Text size="xs" c="dimmed">{L.close}</Text>
          </Group>
        </Group>
      </Modal>
    </>
  );
});

export default Search;
