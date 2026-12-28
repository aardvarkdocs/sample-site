import { forwardRef, useRef } from 'react';
import { ActionIcon, Button, Group, Kbd, Loader, Popover, ScrollArea, Stack, Text, Textarea, UnstyledButton } from '@mantine/core';
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconMaximize,
  IconMinimize,
  IconMoon,
  IconPaperclip,
  IconRefresh,
  IconSend,
  IconSparkles,
  IconSun,
  IconThumbDown,
  IconThumbUp,
  IconX,
  IconZoomIn,
  IconZoomOut,
} from '@tabler/icons-react';
import './AiAssistant.css';
import { useAiAssistant } from '@aardvark/islands/ai-assistant';
import {
  AnswerSources,
  AssistantMessageMarkdown,
  AssistantStatus,
  AttachChip,
  // The <button> of an ActionIcon that a press of its own can turn off: it keeps the focus then, which
  // Mantine's own would drop to the page, behind the panel where that covers it.
  Button as LastingButton,
  ReasoningTrace,
} from '@aardvark/islands/assistant-parts';

// The header "Ask AI" assistant: a trigger button mounted in #aardvark-ai, plus a
// right-pinned chat column rendered via a React PORTAL into a fixed <aside> on
// document.body (one island root owns all the state; islands have no shared event bus,
// so a portal — not two coordinated islands — is the way to live in two DOM places).
// useAiAssistant holds that state and does the asking; this file draws it with Mantine,
// touching no browser global. The server bakes just the trigger button.

const AiAssistant = forwardRef(function AiAssistant(props, ref) {
  const {
    L,
    brand,
    standalone,
    topAskButton,
    portal,
    opened,
    close,
    fullscreen,
    zoom,
    scheme,
    toggleScheme,
    messages,
    streaming,
    notice,
    turn,
    vote,
    copyAnswer,
    copiedIndex,
    escalation,
    clear,
    install,
    attach,
    float,
    getTriggerProps,
    getPanelProps,
    getLogProps,
    getTextareaProps,
    getSendProps,
    getFileInputProps,
    getFloatFormProps,
    getFloatInputProps,
  } = useAiAssistant(props, ref);
  const paperclip = useRef(null);

  const { ref: logRef, ...logProps } = getLogProps();
  const escalationLink = escalation ? (
    <Text size="xs" c="dimmed" className="aardvark-ai-escalate">
      {L.escalatePrefix}{' '}
      <a href={escalation.href} onClick={escalation.onClick}>
        {L.escalateLabel}
      </a>
    </Text>
  ) : null;

  const panel = (
    <aside {...getPanelProps()} className="aardvark-ai-panel">
      <Group className="aardvark-ai-head" justify="space-between" wrap="nowrap">
        {/* Top-left brand: the REAL site logo (same theme.logo the site header renders) when one is
            configured. On the standalone /_assistant page the logo links home in a NEW tab — an escape
            hatch from the chrome-less app (scoped to /_assistant/, so it opens in the reader's normal
            browser); in-page it's decorative (a same-tab nav would abandon the open assistant). With no
            logo image, standalone still shows the site-NAME text (the installed app needs an identity),
            while the in-page panel falls back to Sparkles + "Ask AI".
            Reuses theme.css's brand/logo classes incl. the light/dark swap. */}
        {brand?.light ? (
          standalone ? (
            <a
              className="aardvark-brand aardvark-brand-logo"
              href={brand.href}
              target="_blank"
              rel="noopener noreferrer"
              title={brand.alt || brand.name}
            >
              <img className="aardvark-logo aardvark-logo-light" src={brand.light} alt={brand.alt} />
              <img className="aardvark-logo aardvark-logo-dark" src={brand.dark} alt={brand.alt} />
            </a>
          ) : (
            <span className="aardvark-brand aardvark-brand-logo" title={brand.alt || brand.name}>
              {/* Decorative (non-interactive, no link): empty alt so a screen reader skips both the
                  light + dark variants instead of announcing the site name twice. */}
              <img className="aardvark-logo aardvark-logo-light" src={brand.light} alt="" />
              <img className="aardvark-logo aardvark-logo-dark" src={brand.dark} alt="" />
            </span>
          )
        ) : standalone && brand?.name ? (
          <a className="aardvark-brand aardvark-brand-text" href={brand.href} target="_blank" rel="noopener noreferrer">
            {brand.name}
          </a>
        ) : (
          <Group gap={6} wrap="nowrap">
            <IconSparkles size={16} aria-hidden="true" />
            <Text fw={600} size="sm">
              {L.title}
            </Text>
          </Group>
        )}
        <Group className="aardvark-ai-actions" gap={4} wrap="nowrap">
          {/* Fullscreen toggle: makes the pinned column take over the viewport (and caps the content to
              the wide-mode width — see the CSS) so a long answer isn't a tall thin ribbon. Hidden on the
              standalone /_assistant page, which is permanently fullscreen — there's nowhere to shrink to. */}
          {!standalone && (
            <ActionIcon
              className="aardvark-ai-head-action"
              variant="subtle"
              color="gray"
              onClick={fullscreen.toggle}
              aria-label={fullscreen.on ? L.exitFullscreen : L.fullscreen}
              title={fullscreen.on ? L.exitFullscreen : L.fullscreen}
              tabIndex={0} // at an end of the panel: Safari's Tab passes by a button without one
            >
              {fullscreen.on ? <IconMinimize size={16} /> : <IconMaximize size={16} />}
            </ActionIcon>
          )}
          <Popover
            opened={clear.confirming}
            onChange={clear.setConfirming}
            position="bottom-end"
            withArrow
            shadow="md"
            width={230}
            zIndex={1002} // over the panel where it covers the page
            trapFocus
            returnFocus={opened} // or it would take the focus back from what the closing panel gave it to
            closeOnEscape={false} // the hook does it: Mantine's would come before, and the panel close as well
          >
            <Popover.Target>
              <ActionIcon
                className="aardvark-ai-head-action"
                variant="subtle"
                color="gray"
                onClick={clear.request}
                aria-label={L.clear}
                title={L.clear}
              >
                <IconRefresh size={16} />
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown>
              <Text size="sm" mb={8}>
                {L.clearConfirm}
              </Text>
              <Group justify="flex-end" gap={6}>
                <Button size="xs" variant="default" onClick={() => clear.setConfirming(false)}>
                  {L.clearConfirmNo}
                </Button>
                <Button size="xs" color="red" onClick={clear.confirm}>
                  {L.clearConfirmYes}
                </Button>
              </Group>
            </Popover.Dropdown>
          </Popover>
          {/* Close: hidden on the standalone /_assistant page — closing the panel there would leave a
              blank screen (the panel is the whole page). The page is exited by browser navigation. */}
          {!standalone && (
            <ActionIcon
              className="aardvark-ai-head-action"
              variant="subtle"
              color="gray"
              onClick={close}
              aria-label={L.close}
              title={L.close}
            >
              <IconX size={16} />
            </ActionIcon>
          )}
          {/* Zoom + color-scheme controls, inline in the top bar. Only on the surfaces that lack browser
              chrome for these — the installed standalone app and the in-page fullscreen takeover; the
              normal pinned column keeps the site header's theme toggle + native browser zoom. */}
          {zoom.shown && (
            <>
              <ActionIcon
                component={LastingButton}
                className="aardvark-ai-head-action"
                variant="subtle"
                color="gray"
                onClick={() => zoom.by(-zoom.step)}
                disabled={zoom.value <= zoom.min}
                aria-label={L.zoomOut}
                title={L.zoomOut}
              >
                <IconZoomOut size={16} />
              </ActionIcon>
              <ActionIcon
                component={LastingButton}
                className="aardvark-ai-head-action"
                variant="subtle"
                color="gray"
                onClick={() => zoom.by(zoom.step)}
                disabled={zoom.value >= zoom.max}
                aria-label={L.zoomIn}
                title={L.zoomIn}
              >
                <IconZoomIn size={16} />
              </ActionIcon>
              <ActionIcon
                className="aardvark-ai-head-action"
                variant="subtle"
                color="gray"
                onClick={toggleScheme}
                aria-label={scheme === 'dark' ? L.switchToLight : L.switchToDark}
                title={scheme === 'dark' ? L.switchToLight : L.switchToDark}
              >
                {scheme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
              </ActionIcon>
            </>
          )}
        </Group>
      </Group>

      <ScrollArea className="aardvark-ai-log" viewportRef={logRef} viewportProps={logProps} type="scroll">
        <Stack gap="sm" p="sm" className="aardvark-ai-msgs">
          {messages.map((m, i) => {
            const { active, waiting, working, done, escalate } = turn(i);
            return (
            <div key={i} className={`aardvark-ai-msg aardvark-ai-msg-${m.role}`}>
              {/* Once the answer has some text the trace folds up, but the dots / "Looking at /x…" indicator
                  below stays (gated on `working`, not on `waiting`), so a multi-step navigation keeps its
                  progress feedback after the first step narrates. */}
              <ReasoningTrace reasoning={m.reasoning} waiting={waiting} L={L} />
              <Text size="sm" component="div" className="aardvark-ai-bubble">
                {/* The memoized message boundary keeps the active stream plain and parses it as its content
                    grows. On completion, activeStream flips false and it renders one highlighted pass. Past
                    messages keep stable content/finality props, so later SSE chunks reuse their subtrees
                    instead of re-tokenizing the entire completed conversation. */}
                {m.role === 'assistant'
                  ? <AssistantMessageMarkdown content={m.content} activeStream={active} />
                  : (
                    <>
                      {/* Read-only attachment chips on a sent user turn (name/kind, image thumb when present). */}
                      {m.attachments?.length ? (
                        <div className="aardvark-ai-attach-list" role="group" aria-label={L.attach}>
                          {m.attachments.map((a, j) => (
                            <AttachChip key={j} a={a} thumb={a.thumb} />
                          ))}
                        </div>
                      ) : null}
                      {m.display ?? m.content}
                    </>
                  )}
                {/* Hidden from assistive tech, so its 2.5s cosmetic rotation is never read out: the status
                    at the end of the log says what a screen reader hears. */}
                {working ? (
                  <span className="aardvark-ai-dots" aria-hidden="true">
                    <Loader size="xs" type="dots" className="aardvark-ai-loader" />
                    {working.text ? <span key={working.text} className="aardvark-ai-dots-text">{working.text}</span> : null}
                  </span>
                ) : null}
              </Text>
              {done ? (
                <>
                  <Group gap={2} className="aardvark-ai-vote">
                    <ActionIcon
                      component={LastingButton}
                      size="sm"
                      variant={m.vote === 'up' ? 'light' : 'subtle'}
                      color={m.vote === 'up' ? 'green' : 'gray'}
                      onClick={() => vote(i, true)}
                      aria-label={L.thumbsUp}
                      title={L.thumbsUp}
                      disabled={!!m.vote}
                      tabIndex={m.vote ? -1 : undefined} // nothing to press here any more
                      aria-pressed={m.vote === 'up'}
                    >
                      <IconThumbUp size={14} />
                    </ActionIcon>
                    <ActionIcon
                      component={LastingButton}
                      size="sm"
                      variant={m.vote === 'down' ? 'light' : 'subtle'}
                      color={m.vote === 'down' ? 'red' : 'gray'}
                      onClick={() => vote(i, false)}
                      aria-label={L.thumbsDown}
                      title={L.thumbsDown}
                      disabled={!!m.vote}
                      tabIndex={m.vote ? -1 : undefined}
                      aria-pressed={m.vote === 'down'}
                    >
                      <IconThumbDown size={14} />
                    </ActionIcon>
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      color={copiedIndex === i ? 'green' : 'gray'}
                      onClick={() => copyAnswer(i)}
                      aria-label={copiedIndex === i ? L.copied : L.copy}
                      title={copiedIndex === i ? L.copied : L.copy}
                    >
                      {copiedIndex === i ? <IconCheck size={14} /> : <IconCopy size={14} />}
                    </ActionIcon>
                  </Group>
                  <AnswerSources ctx={m.ctx} L={L} />
                  {escalate ? escalationLink : null}
                </>
              ) : null}
            </div>
            );
          })}

          {messages.length === 0 && !notice ? (
            <div className="aardvark-ai-empty">
              <Text size="xs" c="dimmed" className="aardvark-ai-disclaimer">
                {L.disclaimer}
              </Text>
              {install.shown ? (
                <div className="aardvark-ai-install">
                  <Button
                    size="xs"
                    variant="light"
                    leftSection={<IconDownload size={14} />}
                    onClick={install.onClick}
                    aria-expanded={install.expanded}
                  >
                    {L.installApp}
                  </Button>
                  {/* Manual instructions: without a native prompt the offer shows only on iOS, where install
                      is "Share → Add to Home Screen". With a native prompt the click installs directly, so this
                      never shows. */}
                  {install.expanded ? (
                    <Text size="xs" c="dimmed" mt={6}>
                      {L.installHintIos}
                    </Text>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          <AssistantStatus opened={opened} announced={turn(messages.length - 1).working?.announced}>
            {notice ? (
              <>
                <Text size="sm" c="dimmed">
                  {notice}
                </Text>
                {escalationLink}
              </>
            ) : null}
          </AssistantStatus>
        </Stack>
      </ScrollArea>

      <div className="aardvark-ai-input">
        {/* Pending (removable) attachment chips above the textarea — what will ride the NEXT send. */}
        {attach.enabled && attach.items.length ? (
          <div className="aardvark-ai-attach-list aardvark-ai-attach-pending">
            {attach.items.map((a) => (
              <AttachChip key={a.id} a={a} thumb={a.dataUrl}>
                <ActionIcon
                  size="xs"
                  variant="subtle"
                  color="gray"
                  className="aardvark-ai-attach-remove"
                  onClick={() => {
                    attach.remove(a.id);
                    paperclip.current.focus(); // this button goes with its file
                  }}
                  aria-label={L.attachRemove}
                  title={L.attachRemove}
                >
                  <IconX size={12} />
                </ActionIcon>
              </AttachChip>
            ))}
          </div>
        ) : null}
        {attach.error ? (
          <Text size="xs" c="red" role="alert" className="aardvark-ai-attach-error">
            {attach.error}
          </Text>
        ) : null}
        <Textarea
          {...getTextareaProps()}
          autosize
          minRows={1}
          maxRows={5}
          rightSectionWidth={attach.enabled ? 72 : undefined}
          rightSection={
            <Group gap={4} wrap="nowrap">
              {attach.enabled ? (
                <ActionIcon
                  component={LastingButton}
                  ref={paperclip}
                  variant="subtle"
                  color="gray"
                  onClick={attach.pick}
                  aria-label={L.attach}
                  title={L.attach}
                  disabled={attach.disabled}
                >
                  <IconPaperclip size={16} />
                </ActionIcon>
              ) : null}
              <ActionIcon component={LastingButton} variant="filled" {...getSendProps()} loading={streaming} tabIndex={0}>
                <IconSend size={16} />
              </ActionIcon>
            </Group>
          }
        />
        {/* Hidden file input the paperclip clicks. Visually hidden but kept in the tree for the click()
            to work. */}
        {attach.enabled ? <input {...getFileInputProps()} className="aardvark-visually-hidden" /> : null}
      </div>
      {/* Drag-and-drop overlay, shown while a file drag is over the panel. aria-hidden — the paperclip
          is the accessible path; this is a visual affordance for pointer users. */}
      {attach.dragOver ? (
        <div className="aardvark-ai-drop" aria-hidden="true">
          <IconPaperclip size={28} stroke={1.6} />
          <span>{L.attachDropHint}</span>
        </div>
      ) : null}
    </aside>
  );

  return (
    <>
      {topAskButton ? (
        <UnstyledButton {...getTriggerProps()} className="aardvark-ai-trigger">
          <IconSparkles className="aardvark-ai-trigger-icon" size={16} stroke={1.8} aria-hidden="true" />
          <span className="aardvark-ai-trigger-label">{L.trigger}</span>
          {/* Keyboard hint — Cmd/Ctrl+I toggles the panel (the hook's handler). Decorative; the right modifier
              shows via data-aardvark-platform, like Search's keycap. */}
          <span className="aardvark-ai-trigger-keys" aria-hidden="true">
            <Kbd>
              <span className="aardvark-key-mac">⌘</span>
              <span className="aardvark-key-other">Ctrl</span>
            </Kbd>
            <Kbd>I</Kbd>
          </span>
        </UnstyledButton>
      ) : (
        // Visually-hidden ARIA anchor: intentionally kept in the accessibility tree so screen
        // readers (browse/virtual-cursor mode) and voice-control tools (Dragon) can discover and
        // invoke the toggle when the visible button is suppressed. tabIndex={-1} keeps it out of
        // the sequential Tab order while remaining programmatically focusable; its ref is the
        // focus-return fallback. On the standalone /_assistant page there is no toggle to invoke
        // (the panel can't close), so the anchor is inert.
        <button type="button" className="aardvark-visually-hidden" tabIndex={-1} {...getTriggerProps()} />
      )}
      {/* Always portal the panel (when there's a DOM) rather than gating on `opened`, so it can
          animate IN and OUT: it stays mounted off-screen (transform: translateX(100%)) and the
          data-open flag flips the slide. The chat state persists across close/reopen too. */}
      {portal(panel)}
      {/* Floating "ask AI" bar pinned to the bottom of every page, shown only while the sidebar is
          CLOSED — the two are mutually exclusive. Submitting opens the sidebar, which takes over. */}
      {float.shown
        ? portal(
            <form className="aardvark-ai-float" {...getFloatFormProps()}>
              <IconSparkles className="aardvark-ai-float-icon" size={16} stroke={1.8} aria-hidden="true" />
              <input className="aardvark-ai-float-input" {...getFloatInputProps()} />
              <ActionIcon type="submit" variant="subtle" aria-label={L.send} title={L.send} disabled={float.disabled}>
                <IconSend size={16} />
              </ActionIcon>
            </form>,
          )
        : null}
    </>
  );
});

export default AiAssistant;
