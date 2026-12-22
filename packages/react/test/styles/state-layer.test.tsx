import { beforeEach, describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
  MPButton,
  MPColorPicker,
  MPCombobox,
  MPDatePicker,
  MPNumberField,
  MPTextField
} from 'material-plus-ui';

/**
 * Whose hover a state layer answers to.
 *
 * The layer reads its control's `:hover` through the `group` class the control
 * carries, and a class is something an ancestor can carry as well: a field's own
 * root does, and so does any card a page writes `group` on. The one that counts
 * is the nearest.
 */

const noop = () => {};

/** How strongly the wash over a control is drawn. */
function washOf(control: Element): number {
  // The layer is the first thing in the control: hidden from assistive
  // technology, and out of the flow.
  const layer = [...control.querySelectorAll('span[aria-hidden="true"]')].find(
    (one) => getComputedStyle(one).position === 'absolute'
  )!;

  return Number(getComputedStyle(layer).opacity);
}

beforeEach(() => {
  const still = document.createElement('style');

  still.textContent = '*, ::before, ::after { transition: none !important; }';
  document.head.append(still);

  return () => still.remove();
});

const FIELDS: [string, ReactElement, string][] = [
  ['MPNumberField', <MPNumberField key="0" label="Seats" defaultValue={3} />, 'Increase'],
  [
    'MPCombobox',
    <MPCombobox
      key="0"
      label="City"
      items={[{ value: 'seoul', label: 'Seoul' }]}
      defaultValue="seoul"
      clearable
    />,
    'Clear'
  ],
  [
    'MPDatePicker',
    <MPDatePicker key="0" label="Due" defaultValue={new Date(2026, 8, 17)} clearable />,
    'Clear'
  ],
  [
    'MPColorPicker',
    <MPColorPicker key="0" label="Tint" defaultValue="#00639b" clearable fullWidth />,
    'Clear'
  ],
  [
    'MPTextField',
    <MPTextField
      key="0"
      label="Query"
      value=""
      onChange={noop}
      startIcon={<MPButton variant="text">Search</MPButton>}
    />,
    'Search'
  ]
];

describe('the wash over a button inside a field', () => {
  it.each(FIELDS)('answers to the button and not to the rest of %s', async (_, field, name) => {
    const screen = await render(<div style={{ width: 320, padding: 40 }}>{field}</div>);
    const button = screen.getByRole('button', { name, exact: true }).element();
    const root = button.closest('.group:not(button)') ?? button.parentElement!;

    // On the field and off its buttons, which are at its two ends.
    await userEvent.hover(root, { position: { x: 150, y: 12 } });
    expect(root.matches(':hover')).toBe(true);
    expect(washOf(button)).toBe(0);

    await userEvent.hover(button);
    expect(washOf(button)).toBeCloseTo(0.08, 2);
  });
});

it('is not lit by a `group` the page put around the control', async () => {
  const screen = await render(
    <div className="group" style={{ padding: 60 }}>
      <MPButton>Open</MPButton>
    </div>
  );
  const button = screen.getByRole('button', { name: 'Open' }).element();

  await userEvent.hover(button.parentElement!, { position: { x: 5, y: 5 } });
  expect(washOf(button)).toBe(0);

  await userEvent.hover(button);
  expect(washOf(button)).toBeCloseTo(0.08, 2);
});
