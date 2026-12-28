import {
  Button,
  Checkbox,
  Group,
  Paper,
  Radio,
  Rating,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { useSurvey } from '@aardvark/islands/survey';

// A Google-Surveys-style reader prompt, which the layout (default.html) mounts at the end of
// every page under the `survey` config block. aardvark validates the config at build time and
// hands this island clean props.
//
// useSurvey owns the survey's flow: when the card shows (sampling and the consent gate), the
// question order and where it puts the focus, the answer's rules, the GA events and, with the AI
// assistant on, the gateway POSTs. This file draws it with Mantine, touching no browser global in
// render. It draws nothing until the hook makes the card `visible`, so the prerender emits nothing.
//
// All visible chrome (`title`, `labels`) arrives already-translated as props; author
// content (question text, choices) is passed through verbatim — island JSX isn't run
// through the build-time t() helper.

export default function Survey(props) {
  const {
    visible,
    thanked,
    title,
    showTitle,
    question: q,
    choices,
    noneValue,
    answer,
    text,
    labels,
    getQuestionProps,
    getGroupProps,
    getChoiceProps,
    getSubmitProps,
    getThanksProps,
  } = useSurvey(props);

  if (!visible) return null;

  // --- the current question's input ----------------------------------------
  let input = null;
  if (q.type === 'single') {
    // A Stack with the role, not Radio.Group, which puts its `aria-label` outside the radiogroup.
    input = (
      <Stack gap="xs" mt={4} role="radiogroup" aria-label={q.text}>
        {choices.map((c) => (
          <Radio key={c} {...getChoiceProps(c)} label={c} />
        ))}
      </Stack>
    );
  } else if (q.type === 'multi') {
    // "None of the above" is pinned last, after the (optionally shuffled) choices; the hook's
    // setAnswer keeps it exclusive.
    input = (
      <Stack gap="xs" mt={4} role="group" aria-label={q.text}>
        {choices.map((c) => (
          <Checkbox key={c} {...getChoiceProps(c)} label={c} />
        ))}
        {q.noneOfTheAbove && <Checkbox {...getChoiceProps(noneValue)} label={noneValue} />}
      </Stack>
    );
  } else if (q.type === 'rating') {
    input = <Rating role="radiogroup" {...getGroupProps()} mt={4} />;
  } else {
    // text — open-ended, with a live counter like PageFeedback's comment box. The hook sizes the
    // box (`text.max`) and caps the answer to it.
    input = (
      <Stack gap={2} mt={4}>
        <Textarea {...getGroupProps()} description={text.notice} autosize minRows={2} maxRows={4} />
        <Text size="xs" c={text.over ? 'red' : 'dimmed'} ta="right">
          {answer.length}/{text.max}
        </Text>
      </Stack>
    );
  }

  return (
    <Paper withBorder radius="md" p="md" w="100%" className="aardvark-survey">
      <Stack gap="xs">
        {/* ONE persistent polite live region wraps both states, so a screen reader announces the
            new question as a multi-question survey advances *and* the thank-you on completion — both
            as genuine content mutations. (Text already present when a live region first mounts is
            not announced, which is why the thank-you can't have its own freshly-mounted region.)
            The answer is outside it: typing one would be announced at every key. */}
        <div aria-live="polite">
          {thanked ? (
            <Text size="sm" className="aardvark-survey-thanks" {...getThanksProps()}>
              {labels.thanks}
            </Text>
          ) : (
            <Stack gap="xs">
              {showTitle ? (
                <Text fw={600} size="sm">
                  {title}
                </Text>
              ) : null}
              <Text component="p" m={0} {...getQuestionProps()}>
                {q.text}
              </Text>
            </Stack>
          )}
        </div>
        {thanked ? null : (
          <>
            {input}
            <Group justify="flex-end" gap="xs" mt={4}>
              <Button size="xs" {...getSubmitProps()}>
                {labels.submit}
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Paper>
  );
}
