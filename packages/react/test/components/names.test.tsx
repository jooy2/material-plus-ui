import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { render } from 'vitest-browser-react';
import {
  MPCheckbox,
  MPColorPicker,
  MPCombobox,
  MPDataTable,
  MPDatePicker,
  MPDateRangePicker,
  MPDateTimePicker,
  MPDialog,
  MPDrawer,
  MPFilePicker,
  MPLineChart,
  MPNumberField,
  MPOtpField,
  MPPane,
  MPPanes,
  MPPieChart,
  MPPopover,
  MPRadio,
  MPRadioGroup,
  MPScrollArea,
  MPScrollZone,
  MPSelect,
  MPSwitch,
  MPTable,
  MPTimePicker,
  MPTour,
  MPTreeSelect
} from 'material-plus-ui';

/**
 * An `aria-label` reaches the element that has the role, on every component a
 * caller has reason to give one to.
 *
 * A hyphenated attribute is one TypeScript never checks, so a component that
 * does not take it accepts it without a word and drops it, and one that spreads
 * it on a root with no role puts the name where nothing reads it.
 */
type Role = Parameters<Awaited<ReturnType<typeof render>>['getByRole']>[0];

const items = [{ value: 'a', label: 'A' }];
const columns = [{ key: 'name', header: 'Name' }];
const data = [{ name: 'Ann' }];

const NAMED: [string, Role, ReactElement][] = [
  ['MPSelect', 'combobox', <MPSelect key="0" aria-label="Given" items={items} />],
  ['MPCombobox', 'combobox', <MPCombobox key="0" aria-label="Given" items={items} />],
  ['MPNumberField', 'textbox', <MPNumberField key="0" aria-label="Given" />],
  ['MPOtpField', 'group', <MPOtpField key="0" aria-label="Given" length={4} />],
  ['MPCheckbox', 'checkbox', <MPCheckbox key="0" aria-label="Given" />],
  ['MPSwitch', 'switch', <MPSwitch key="0" aria-label="Given" />],
  ['MPRadioGroup', 'radiogroup', <MPRadioGroup key="0" aria-label="Given" />],
  ['MPRadio', 'radio', <MPRadio key="0" aria-label="Given" value="a" />],
  ['MPFilePicker', 'group', <MPFilePicker key="0" aria-label="Given" />],
  ['MPDatePicker', 'button', <MPDatePicker key="0" aria-label="Given" />],
  ['MPDateRangePicker', 'button', <MPDateRangePicker key="0" aria-label="Given" />],
  ['MPDateTimePicker', 'button', <MPDateTimePicker key="0" aria-label="Given" />],
  ['MPTimePicker', 'button', <MPTimePicker key="0" aria-label="Given" />],
  ['MPTreeSelect', 'button', <MPTreeSelect key="0" aria-label="Given" items={items} />],
  ['MPColorPicker', 'button', <MPColorPicker key="0" aria-label="Given" />],
  ['an inline MPColorPicker', 'group', <MPColorPicker key="0" aria-label="Given" inline />],
  ['MPTable', 'table', <MPTable key="0" aria-label="Given" headers={columns} items={data} />],
  [
    'MPDataTable',
    'table',
    <MPDataTable key="0" aria-label="Given" headers={columns} items={data} />
  ],
  ['MPScrollArea', 'region', <MPScrollArea key="0" aria-label="Given" height={40} />],
  ['MPScrollZone', 'group', <MPScrollZone key="0" aria-label="Given" />],
  [
    'MPPanes',
    'group',
    <MPPanes key="0" aria-label="Given">
      <MPPane>One</MPPane>
      <MPPane>Two</MPPane>
    </MPPanes>
  ],
  [
    'MPLineChart',
    'img',
    <MPLineChart key="0" aria-label="Given" series={[{ name: 'S', data: [1, 2] }]} />
  ],
  ['MPPieChart', 'img', <MPPieChart key="0" aria-label="Given" data={[1, 2]} />]
];

describe('an aria-label', () => {
  it.each(NAMED)('names %s', async (_, role, element) => {
    const screen = await render(element);

    await expect
      .element(screen.getByRole(role, { name: 'Given', exact: true }).first())
      .toBeInTheDocument();
    // And nowhere it would be a second name on an element with no role.
    expect(screen.container.querySelector('[aria-label="Given"]:not([role])')).toSatisfy(
      (found: Element | null) => found === null || /^(BUTTON|INPUT|TABLE)$/.test(found.tagName)
    );
  });

  it.each([
    ['MPDialog', <MPDialog key="0" open aria-label="Given" />],
    ['MPDrawer', <MPDrawer key="0" open aria-label="Given" />],
    ['MPPopover', <MPPopover key="0" open trigger={<button>?</button>} aria-label="Given" />]
  ] as [string, ReactElement][])('names %s that has no title', async (_, element) => {
    const screen = await render(element);

    await expect
      .element(screen.getByRole('dialog', { name: 'Given', exact: true }))
      .toBeInTheDocument();
  });
});

describe('the dialog a field opens', () => {
  const fields: [string, (name: object) => ReactElement][] = [
    ['MPDatePicker', (name) => <MPDatePicker {...name} />],
    ['MPDateRangePicker', (name) => <MPDateRangePicker {...name} />],
    ['MPDateTimePicker', (name) => <MPDateTimePicker {...name} />],
    ['MPTimePicker', (name) => <MPTimePicker {...name} />],
    ['MPTreeSelect', (name) => <MPTreeSelect items={items} {...name} />],
    ['MPColorPicker', (name) => <MPColorPicker {...name} />]
  ];

  it.each(fields)('is named by the label of %s', async (_, field) => {
    const screen = await render(field({ label: 'Starts at', required: true }));

    // The trigger says "Starts at required", since a button takes no `required`.
    await screen.getByRole('button', { name: /^Starts at/ }).click();
    await expect
      .element(screen.getByRole('dialog', { name: 'Starts at', exact: true }))
      .toBeInTheDocument();
  });

  it.each(fields)('is named by the `aria-label` of %s', async (_, field) => {
    const screen = await render(field({ 'aria-label': 'Starts at' }));

    await screen.getByRole('button', { name: 'Starts at' }).click();
    await expect
      .element(screen.getByRole('dialog', { name: 'Starts at', exact: true }))
      .toBeInTheDocument();
  });

  it('names the tree in it as well', async () => {
    const screen = await render(<MPTreeSelect label="Folder" items={items} />);

    await screen.getByRole('button', { name: 'Folder' }).click();
    await expect
      .element(screen.getByRole('tree', { name: 'Folder', exact: true }))
      .toBeInTheDocument();
  });
});

describe('a trigger that is a button', () => {
  const described = (button: Element) =>
    (button.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent)
      .join(' | ');

  it('says its value, which the label would otherwise stand in front of', async () => {
    const screen = await render(
      <MPDatePicker
        label="Starts at"
        locale="en-US"
        value={new Date(2026, 6, 15)}
        description="In your own time zone"
      />
    );

    expect(described(screen.getByRole('button', { name: 'Starts at' }).element())).toBe(
      'Jul 15, 2026 | In your own time zone'
    );
  });

  it('says the colour, and the message under it', async () => {
    const screen = await render(
      <MPColorPicker label="Accent" value="#ff0000" errorMessage="Too close to the background" />
    );

    expect(described(screen.getByRole('button', { name: 'Accent' }).element())).toBe(
      '#ff0000 | Too close to the background'
    );
  });
});

describe('a tour', () => {
  it('names a step that has no title by its place', async () => {
    const screen = await render(
      <MPTour open steps={[{ content: 'Start here.' }]} locale="en-US" />
    );

    await expect.element(screen.getByRole('dialog', { name: /1/ })).toBeInTheDocument();
  });
});

describe('a file picker', () => {
  it('is a group named by its label', async () => {
    const screen = await render(<MPFilePicker label="Attachments" />);

    await expect
      .element(screen.getByRole('group', { name: 'Attachments', exact: true }))
      .toBeInTheDocument();
  });

  it('is no group when nothing names it', async () => {
    const screen = await render(<MPFilePicker />);

    expect(screen.container.querySelector('[role="group"]')).toBeNull();
  });
});
