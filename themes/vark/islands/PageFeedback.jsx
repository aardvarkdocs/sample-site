import { Rating, Textarea, Button, Stack, Group, Text } from '@mantine/core';
import { usePageFeedback } from '@aardvark/islands/page-feedback';

// The "Was this page helpful?" widget, which the layout (default.html) mounts on
// every page under the `pageFeedback` flag.
//
// usePageFeedback owns the feedback flow: the debounced page_rating event and the stars'
// lock, the comment's page_rating_comment event, and, with the AI assistant on, the
// gateway POSTs. This file draws it with Mantine, touching no browser global in render.
//
// All visible strings arrive as already-translated props: island-internal JSX is
// not run through the build-time t() helper, so the layout passes t(...) values
// in (see default.html).

export default function PageFeedback(props) {
  const { question, thanks, commentLabel, commentNotice, submitLabel, commentThanks } = props;
  const {
    rated,
    locked,
    sent,
    comment,
    commentMax,
    getRatingProps,
    getCommentProps,
    getSubmitProps,
    getThanksProps,
  } = usePageFeedback(props);

  return (
    <Stack gap="xs">
      <Group gap="sm" align="center">
        <Text className="aardvark-rating-q">{question}</Text>
        {/* Locked, Rating draws no radios for a group to hold. */}
        <Rating
          {...getRatingProps()}
          {...(locked ? { style: { opacity: 0.5 } } : { role: 'radiogroup', 'aria-label': question })}
        />
      </Group>

      {/* Live region rendered unconditionally so NVDA/JAWS (which ignore regions
          inserted into the DOM after load) announce the message when it appears. */}
      <div aria-live="polite">
        {rated && !sent && (
          <Text size="sm" className="aardvark-rating-thanks">
            {thanks}
          </Text>
        )}
      </div>

      {rated && !sent && (
        <Stack gap={4} maw={520}>
          <Textarea
            label={commentLabel}
            description={commentNotice}
            {...getCommentProps()}
            autosize
            minRows={2}
            maxRows={5}
          />
          <Group justify="space-between" align="center">
            <Text size="xs" c="dimmed">{comment.length}/{commentMax}</Text>
            <Button size="xs" {...getSubmitProps()}>
              {submitLabel}
            </Button>
          </Group>
        </Stack>
      )}

      <div aria-live="polite">
        {sent && (
          <Text size="sm" className="aardvark-rating-comment-thanks" {...getThanksProps()}>
            {commentThanks}
          </Text>
        )}
      </div>
    </Stack>
  );
}
