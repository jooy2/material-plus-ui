import type * as React from 'react';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
  ICONS,
  MPAlert,
  MPBottomNavigation,
  MPBottomNavigationItem,
  MPButton,
  MPCalendar,
  MPChip,
  MPColorPicker,
  MPCombobox,
  MPCommandPalette,
  MPDataTable,
  MPDatePicker,
  MPDialog,
  MPFilePicker,
  MPFloatingActionButton,
  MPIcon,
  MPLineChart,
  MPMenubar,
  MPMenubarMenu,
  MPMenuItem,
  MPNavigationMenu,
  MPNavigationMenuItem,
  MPNavigationMenuLink,
  MPNumberField,
  MPPill,
  MPSegmentedButton,
  MPSelect,
  MPSnackbarProvider,
  MPStep,
  MPStepper,
  MPTab,
  MPTabs,
  MPTimePicker,
  MPToggle,
  MPTreeSelect,
  useMPSnackbar
} from 'material-plus-ui';

/**
 * What a native control still wears when the page under it has no reset.
 *
 * The library ships none, on purpose, so every `<button>` and `<input>` a
 * component draws has to take the browser's own border, fill and type off
 * itself. A page that does have a reset — the documentation site, anything on
 * Tailwind's Preflight — does that for a component that forgot, which is how a
 * filled button came to carry a two-pixel bevel everywhere except the one place
 * anybody looked at it.
 *
 * The comparison is against a bare control measured in the same page rather
 * than against a written-down value, because the three engines draw a native
 * button three different ways. A property counts as left over only when it is
 * exactly what the bare one got.
 *
 * The type is compared twice, at two root font sizes. A bare control takes its
 * size from the browser's system font and keeps it whatever the root is set
 * to, while the library's type is in `rem` and follows the root. Compared once,
 * the two can simply coincide: WebKit on Linux draws a bare control at 16px,
 * which is also `body-large` and `title-medium` at the default root, so every
 * component whose words are 16px on purpose was reported as left over. A size
 * that matches the bare control at both roots is the browser's.
 */

interface Native {
  border: string;
  fill: string;
  type: string;
}

/** A border's style and width. The colour is left out on purpose: a component can
 * tint the browser's own bevel without taking it off. */
function borderOf(styles: CSSStyleDeclaration): string {
  return `${styles.borderTopStyle} ${styles.borderTopWidth}`;
}

function nativeOf(tag: 'button' | 'input'): Native {
  const element = document.createElement(tag);

  element.textContent = tag === 'button' ? 'Native' : '';
  document.body.append(element);

  const styles = getComputedStyle(element);
  const native = {
    border: borderOf(styles),
    fill: styles.backgroundColor,
    type: styles.fontSize
  };

  element.remove();

  return native;
}

/** The elements whose font size sets a control's words: an input itself, or every
 * element holding text inside a button. */
function typeHolders(element: HTMLElement): Element[] {
  if (element.tagName !== 'BUTTON') {
    return [element];
  }

  const holders: Element[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.textContent?.trim() && node.parentElement) {
      holders.push(node.parentElement);
    }
  }

  return holders;
}

/** The two root font sizes the type is compared at — the default, and one none of
 * the engines this suite runs in draws a bare control at. */
const ROOT_SIZES = ['16px', '20px'];

/** Whatever `read` returns with the root font size set to `size`. */
function atRootSize<T>(size: string, read: () => T): T {
  const root = document.documentElement;
  const previous = root.style.fontSize;

  root.style.fontSize = size;

  try {
    return read();
  } finally {
    root.style.fontSize = previous;
  }
}

/** Every native control on the page still showing something the browser gave it. */
function leftovers(): string[] {
  const nativeButton = nativeOf('button');
  const nativeInput = nativeOf('input');
  const found: string[] = [];

  // Each control's type holders and the bare controls, read at both roots.
  const measured = ROOT_SIZES.map((size) =>
    atRootSize(size, () => ({
      button: nativeOf('button').type,
      input: nativeOf('input').type,
      sizes: new Map(
        [...document.body.querySelectorAll<HTMLElement>('button, input')].flatMap((element) =>
          typeHolders(element).map((holder) => [holder, getComputedStyle(holder).fontSize] as const)
        )
      )
    }))
  );

  for (const element of document.body.querySelectorAll<HTMLElement>('button, input')) {
    const box = element.getBoundingClientRect();
    const styles = getComputedStyle(element);

    // The inputs Base UI keeps for a form to read are clipped to a pixel.
    // Nobody sees them, so nothing about them can look wrong.
    if (box.width <= 2 || box.height <= 2) {
      continue;
    }

    const isButton = element.tagName === 'BUTTON';
    const native = isButton ? nativeButton : nativeInput;
    const name =
      element.getAttribute('aria-label') ??
      (element.textContent?.trim() || element.getAttribute('placeholder') || element.tagName);

    if (borderOf(styles) === native.border) {
      found.push(`${name}: border`);
    }

    if (isButton && styles.backgroundColor === native.fill) {
      found.push(`${name}: fill`);
    }

    const keepsType = typeHolders(element).some((holder) =>
      measured.every(
        (atRoot) => atRoot.sizes.get(holder) === (isButton ? atRoot.button : atRoot.input)
      )
    );

    if (keepsType) {
      found.push(`${name}: type`);
    }
  }

  return found;
}

const noop = () => {};

const TAGS = [
  { value: 'design', label: 'design' },
  { value: 'react', label: 'react' }
];

const ROWS = [{ id: 1, name: 'Ada', score: 3 }];
const HEADERS = [
  { key: 'name', label: 'Name' },
  { key: 'score', label: 'Score' }
];

describe('a native control inside a component', () => {
  const cases: [string, React.ReactElement][] = [
    [
      'MPButton',
      <div key="button">
        <MPButton>Filled</MPButton>
        <MPButton variant="tonal">Tonal</MPButton>
        <MPButton variant="elevated">Elevated</MPButton>
        <MPButton variant="outlined">Outlined</MPButton>
        <MPButton variant="text">Text</MPButton>
        <MPButton disabled>Disabled</MPButton>
      </div>
    ],
    [
      'MPToggle',
      <div key="toggle">
        <MPToggle>Off</MPToggle>
        <MPToggle defaultPressed>On</MPToggle>
        <MPToggle variant="text">Text</MPToggle>
        <MPToggle disabled>Disabled</MPToggle>
      </div>
    ],
    [
      'MPChip',
      <div key="chip">
        <MPChip onClick={noop}>Outlined</MPChip>
        <MPChip variant="tonal" onClick={noop}>
          Tonal
        </MPChip>
        <MPChip variant="text" selected onClick={noop}>
          Text
        </MPChip>
        <MPChip onDelete={noop}>Removable</MPChip>
      </div>
    ],
    [
      'MPFloatingActionButton',
      <MPFloatingActionButton
        key="fab"
        position="static"
        icon={<MPIcon icon={ICONS.add} />}
        label="Compose"
      />
    ],
    [
      'MPMenubar',
      <MPMenubar key="menubar">
        <MPMenubarMenu label="File">
          <MPMenuItem onClick={noop}>New</MPMenuItem>
        </MPMenubarMenu>
      </MPMenubar>
    ],
    [
      'MPNavigationMenu',
      <MPNavigationMenu key="navigation" aria-label="Main">
        <MPNavigationMenuItem value="product" label="Product">
          <MPNavigationMenuLink href="#overview" title="Overview" />
        </MPNavigationMenuItem>
      </MPNavigationMenu>
    ],
    ['MPNumberField', <MPNumberField key="number" label="Seats" defaultValue={3} />],
    [
      'MPStepper',
      <MPStepper key="stepper" active={1} onActiveChange={noop}>
        <MPStep label="Account" />
        <MPStep label="Payment" />
      </MPStepper>
    ],
    [
      'MPBottomNavigation',
      <MPBottomNavigation key="bottom" label="Main" position="static" defaultValue="home">
        <MPBottomNavigationItem value="home" icon={<MPIcon icon={ICONS.info} />}>
          Home
        </MPBottomNavigationItem>
        <MPBottomNavigationItem value="search" icon={<MPIcon icon={ICONS.search} />}>
          Search
        </MPBottomNavigationItem>
      </MPBottomNavigation>
    ],
    [
      'MPSegmentedButton',
      <MPSegmentedButton
        key="segmented"
        aria-label="Range"
        defaultValue={['week']}
        items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' }
        ]}
      />
    ],
    [
      'MPTabs',
      <MPTabs key="tabs" aria-label="Library" defaultValue="albums">
        <MPTab value="albums">Albums</MPTab>
        <MPTab value="artists">Artists</MPTab>
      </MPTabs>
    ],
    ['MPCalendar', <MPCalendar key="calendar" defaultValue={new Date(2026, 8, 17)} />],
    [
      'MPLineChart',
      <MPLineChart
        key="chart"
        label="Sessions"
        categories={['Mon', 'Tue']}
        series={[
          { name: 'Organic', data: [1, 3] },
          { name: 'Referral', data: [2, 1] }
        ]}
      />
    ],
    [
      'MPAlert',
      <MPAlert key="alert" title="Saved" onClose={noop}>
        Everything is up to date.
      </MPAlert>
    ],
    [
      'MPSelect',
      <MPSelect
        key="select"
        label="City"
        items={[{ value: 'seoul', label: 'Seoul' }]}
        defaultValue="seoul"
      />
    ],
    [
      'MPDatePicker',
      <MPDatePicker key="date" label="Due" defaultValue={new Date(2026, 8, 17)} clearable />
    ],
    ['MPColorPicker', <MPColorPicker key="colour" label="Tag" defaultValue="#00639b" clearable />],
    [
      'MPCombobox',
      <MPCombobox
        key="combobox"
        label="Tags"
        items={TAGS}
        multiple
        defaultValue={['design']}
        clearable
      />
    ],
    [
      'MPFilePicker',
      <MPFilePicker key="files" label="Files" defaultValue={[new File(['a'], 'a.txt')]} />
    ],
    ['MPPill', <MPPill key="pill" title="On a call" onClick={noop} />],
    [
      'MPDataTable',
      <MPDataTable
        key="table"
        headers={HEADERS}
        items={ROWS}
        getRowKey={(row) => row.id}
        sortable
      />
    ]
  ];

  it.each(cases)('keeps nothing the browser gave it in %s', async (_name, node) => {
    await render(node);

    expect(leftovers()).toEqual([]);
  });

  it('keeps nothing the browser gave it in an open MPTimePicker', async () => {
    await render(
      <MPTimePicker label="Appointment" defaultValue={new Date(2026, 8, 17, 10, 30)} defaultOpen />
    );

    await expect.element(page.getByRole('listbox').first()).toBeVisible();
    expect(leftovers()).toEqual([]);
  });

  it('keeps nothing the browser gave it in an open MPDialog', async () => {
    await render(
      <MPDialog defaultOpen title="Rename" showClose>
        Words
      </MPDialog>
    );

    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible();
    expect(leftovers()).toEqual([]);
  });

  it('keeps nothing the browser gave it in an open MPCommandPalette', async () => {
    await render(<MPCommandPalette open items={[{ value: 'new', label: 'New file' }]} />);

    await expect.element(page.getByRole('combobox')).toBeVisible();
    expect(leftovers()).toEqual([]);
  });

  it('keeps nothing the browser gave it in an open MPTreeSelect', async () => {
    await render(
      <MPTreeSelect
        label="Folder"
        items={[{ value: 'src', label: 'src' }]}
        searchable
        defaultValue="src"
      />
    );

    await page.getByRole('button', { name: /^Folder/ }).click();

    const search = page.getByRole('textbox', { name: 'Search' });

    await expect.element(search).toBeVisible();
    expect(leftovers()).toEqual([]);

    // Its padding is inside its width, which is all the panel has.
    const box = search.element().getBoundingClientRect();
    const panel = search.element().parentElement!.getBoundingClientRect();

    expect(box.right).toBeLessThanOrEqual(panel.right + 0.5);
  });

  it('keeps nothing the browser gave it in an MPSnackbar', async () => {
    function Raise() {
      const snackbar = useMPSnackbar();

      return (
        <MPButton onClick={() => snackbar.add({ message: 'Archived', actionLabel: 'Undo' })}>
          Raise
        </MPButton>
      );
    }

    await render(
      <MPSnackbarProvider>
        <Raise />
      </MPSnackbarProvider>
    );
    await page.getByRole('button', { name: 'Raise' }).click();
    await expect.element(page.getByText('Undo')).toBeVisible();
    expect(leftovers()).toEqual([]);
  });
});
