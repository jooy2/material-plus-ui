import { useState } from 'react';
import { MPSelect } from 'material-plus-ui';
import type { MPSelectValue } from 'material-plus-ui';

const TOPICS = [
  { value: 'security', label: 'Security alerts', disabled: true },
  { value: 'mentions', label: 'Mentions' },
  { value: 'replies', label: 'Replies' },
  { value: 'followers', label: 'New followers' },
  { value: 'digest', label: 'Weekly digest' }
];

/**
 * A set of values rather than one. Every row carries a checkbox, a press
 * toggles it, and the list stays open until the reader is done with it.
 *
 * Security alerts cannot be turned off, so that row is listed, chosen and
 * disabled. The trigger reads the labels in the order they were chosen, and
 * keeps the width of its longest option however many there are.
 */
export default function SelectMultiple() {
  const [topics, setTopics] = useState<MPSelectValue[]>(['security', 'mentions']);

  return (
    <MPSelect
      items={TOPICS}
      label="Notify me about"
      placeholder="Nothing"
      multiple
      value={topics}
      onValueChange={setTopics}
    />
  );
}
