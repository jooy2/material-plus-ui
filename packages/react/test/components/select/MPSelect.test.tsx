// The Playwright provider's types, which say what `cdp()` can send.
/// <reference types="@vitest/browser-playwright" />
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { cdp, server, userEvent } from 'vitest/browser';
import { MPCheckbox, MPRadio, MPRadioGroup, MPSelect } from 'material-plus-ui';
import type { MPSelectValue, MPSize } from 'material-plus-ui';

const CITIES = [
  { value: 'kr-11', label: 'Seoul' },
  { value: 'jp-13', label: 'Tokyo' },
  { value: 'fr-75', label: 'Paris', disabled: true }
];

function ControlledSelect({
  initial = null,
  ...props
}: {
  initial?: MPSelectValue | null;
  [key: string]: unknown;
}) {
  const [value, setValue] = useState<MPSelectValue | null>(initial);

  return (
    <>
      <MPSelect
        items={CITIES}
        label="City"
        placeholder="Pick one"
        value={value}
        onValueChange={setValue}
        {...props}
      />
      <output data-testid="model">{String(value)}</output>
    </>
  );
}

/**
 * Presses the trigger and waits until the list is actually on the page.
 *
 * The popup is portalled, so it is mounted in an effect rather than in the
 * commit the click produced: when `click()` resolves the list is opening, not
 * open. `element()` and `all()` read the DOM at that instant, where
 * `expect.element` retries — so a test that reads an option straight after the
 * click is a race, and one that only Chromium happens to win.
 */
async function open(screen: Awaited<ReturnType<typeof render>>) {
  await screen.getByRole('combobox').click();
  await expect.element(screen.getByRole('listbox')).toBeInTheDocument();
}

const FRUITS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
  { value: 'durian', label: 'Durian' }
];

function ControlledMultiple({
  initial = [],
  ...props
}: {
  initial?: MPSelectValue[];
  [key: string]: unknown;
}) {
  const [value, setValue] = useState<MPSelectValue[]>(initial);

  return (
    <>
      <MPSelect
        multiple
        items={FRUITS}
        label="Fruit"
        placeholder="Pick some"
        floatingLabel={false}
        value={value}
        onValueChange={setValue}
        {...props}
      />
      <output data-testid="model">{value.join(',')}</output>
    </>
  );
}

/**
 * What a multiple trigger reads.
 *
 * The value is the last child of its cell, after the unseen samples that give
 * the cell its width, so the trigger's own `textContent` would read those too.
 */
function shown() {
  return document.querySelector('.mp-select__value > :last-child')!.textContent;
}

/** The row an option is drawn in, by its label. */
function rowOf(screen: Awaited<ReturnType<typeof render>>, name: string) {
  return screen.getByRole('option', { name }).element() as HTMLElement;
}

/** Each mark's opacity, in list order: `1` on a chosen row, `0` elsewhere. */
function marks() {
  return [...document.querySelectorAll('.mp-select__mark')].map(
    (mark) => getComputedStyle(mark).opacity
  );
}

/**
 * The accessibility tree's node for the first element of a role, as Chromium
 * reports it to a screen reader.
 *
 * Read over the DevTools protocol, frame by frame, because the test renders in
 * an iframe of the page the session belongs to.
 */
async function axNode(role: string) {
  const { frameTree } = await cdp().send('Page.getFrameTree');
  const frames: string[] = [];
  const walk = (node: typeof frameTree) => {
    frames.push(node.frame.id);
    (node.childFrames ?? []).forEach(walk);
  };

  walk(frameTree);

  for (const frameId of frames) {
    const { nodes } = await cdp().send('Accessibility.getFullAXTree', { frameId });
    const found = nodes.find((node) => node.role?.value === role);

    if (found) {
      return found;
    }
  }

  return null;
}

describe('MPSelect', () => {
  describe('rendering', () => {
    it('renders a trigger named by its label', async () => {
      const screen = await render(<ControlledSelect />);

      await expect.element(screen.getByRole('combobox', { name: 'City' })).toBeInTheDocument();
    });

    it('shows the placeholder while nothing is chosen', async () => {
      // With the label pinned in the notch there is nothing standing in the
      // placeholder's way, so it is on screen from the first paint. A floating
      // label rests in exactly that spot and holds it back until it has risen —
      // covered in the floating label suite below.
      const screen = await render(<ControlledSelect floatingLabel={false} />);

      expect(screen.getByRole('combobox').element().textContent).toContain('Pick one');
    });

    it('shows the chosen label rather than the raw value, without ever opening', async () => {
      // The whole reason `items` is a prop rather than composed children: a
      // closed select has to be able to say "Seoul" for `value="kr-11"`.
      const screen = await render(<ControlledSelect initial="kr-11" />);

      expect(screen.getByRole('combobox').element().textContent).toContain('Seoul');
      expect(screen.getByRole('combobox').element().textContent).not.toContain('kr-11');
    });

    it('draws the notched outline the text field wears', async () => {
      await render(<ControlledSelect />);

      // The same internal component, so a form's fields and its dropdowns are
      // the same object.
      expect(document.querySelector('.mp-select fieldset legend')?.textContent).toContain('City');
    });

    it('keeps a floated label longer than the field to one line, cut short inside the outline', async () => {
      // A field as wide as its value, under a label several times longer. A
      // label that can rest on the value's line counts in the field's width,
      // so this one is pinned in the notch from the start.
      await render(
        <MPSelect
          items={[{ value: 'en', label: 'English' }]}
          label="Language of the built-in labels"
          floatingLabel={false}
          value="en"
        />
      );

      const field = document.querySelector('.mp-select')!.getBoundingClientRect();
      const label = document.querySelector('.mp-select label')!;
      const legend = document.querySelector('.mp-select fieldset legend')!.getBoundingClientRect();
      const box = label.getBoundingClientRect();
      const line = parseFloat(getComputedStyle(label).fontSize) * 1.5;

      expect(box.height).toBeLessThan(line);
      expect(box.right).toBeLessThanOrEqual(field.right);
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      // The notch is as wide as the label it makes room for.
      expect(legend.width).toBeCloseTo(box.width, 0);
    });

    it('renders a leading adornment before the value', async () => {
      const screen = await render(
        <ControlledSelect startIcon={<span data-testid="flag">KR</span>} />
      );
      const icon = screen.getByTestId('flag').element();

      expect(
        icon.compareDocumentPosition(
          document.querySelector('.mp-select span[class*="truncate"]')!
        ) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });
  });

  describe('choosing', () => {
    it('opens on click and lists every option', async () => {
      const screen = await render(<ControlledSelect />);

      await open(screen);

      expect(screen.getByRole('option').all()).toHaveLength(3);
      await expect.element(screen.getByRole('option', { name: 'Tokyo' })).toBeInTheDocument();
    });

    it('hands the parent the chosen value rather than an event', async () => {
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect items={CITIES} label="City" onValueChange={onValueChange} />
      );

      await screen.getByRole('combobox').click();
      await screen.getByRole('option', { name: 'Tokyo' }).click();

      expect(onValueChange).toHaveBeenCalledWith('jp-13');
    });

    it('chooses end to end through a controlled parent', async () => {
      const screen = await render(<ControlledSelect />);

      await screen.getByRole('combobox').click();
      await screen.getByRole('option', { name: 'Seoul' }).click();

      expect(screen.getByTestId('model').element().textContent).toBe('kr-11');
      expect(screen.getByRole('combobox').element().textContent).toContain('Seoul');
    });

    it('lists a disabled option without letting it be taken', async () => {
      const screen = await render(<ControlledSelect />);

      await open(screen);

      expect(screen.getByRole('option', { name: 'Paris' }).element()).toHaveAttribute(
        'aria-disabled',
        'true'
      );
    });

    it('marks the chosen row rather than only highlighting it', async () => {
      // A highlight is also what the arrow keys look like, so a list where
      // "selected" and "where the cursor is" are the same colour is unreadable.
      const screen = await render(<ControlledSelect initial="kr-11" />);

      await open(screen);

      expect(screen.getByRole('option', { name: 'Seoul' }).element()).toHaveAttribute(
        'aria-selected',
        'true'
      );
    });

    it('washes the cursor over the chosen row rather than under it', async () => {
      // The highlight is a state layer, so it composites onto whatever the row
      // is already painted. Written as a background it could only replace the
      // chosen row's fill — two `background-color` utilities of equal
      // specificity, with the winner decided by the order Tailwind sorted them
      // in, and the cursor invisible on the one row it opens on.
      const screen = await render(<ControlledSelect initial="kr-11" />);

      await open(screen);

      const row = screen.getByRole('option', { name: 'Seoul' }).element() as HTMLElement;
      const wash = row.querySelector('span[aria-hidden]') as HTMLElement;

      // Both at once: the row is where the cursor is *and* the chosen one.
      expect(row).toHaveAttribute('data-highlighted');
      expect(row).toHaveAttribute('data-selected');

      // The fill is still the chosen row's, with the wash on top of it and
      // fading rather than appearing.
      expect(getComputedStyle(row).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(getComputedStyle(wash).transitionProperty).toBe('opacity');
      await expect.poll(() => getComputedStyle(wash).opacity).toBe('0.08');
    });

    it('fades the list in rather than snapping it on', async () => {
      // The same `FADE` every other portalled popup wears. Asserted as the
      // transition rather than by sampling the opacity, which would be timing
      // the animation rather than asking whether there is one.
      //
      // Polled because Base UI hangs an inline `transition: none` on the popup
      // for the one frame it is in its starting style — that is what makes the
      // first frame land at `opacity: 0` instead of transitioning to it — so
      // reading the moment the list appears reads the frame before the fade.
      const screen = await render(<ControlledSelect />);

      await open(screen);

      const popup = document.querySelector('.mp-select__popup')!;

      await expect.poll(() => getComputedStyle(popup).transitionProperty).toBe('opacity');
      expect(getComputedStyle(popup).transitionDuration).toBe('0.2s');
    });

    it('grows the tick into the row that was picked', async () => {
      // The mark is kept mounted and drawn off `data-selected`, so both
      // directions are readable without timing a transition: the chosen row's
      // tick is opaque and every other row's is not, and the property carrying
      // it between the two is the transition this asserts.
      //
      // `Select.ItemIndicator` unmounts on the frame its row is let go of, which
      // is why this is not the starting-and-ending-style pair `MPCheckbox` uses.
      const screen = await render(<ControlledSelect initial="kr-11" />);

      await open(screen);

      const marks = [...document.querySelectorAll('.mp-select__mark')];
      const opacity = marks.map((mark) => getComputedStyle(mark).opacity);

      expect(opacity).toEqual(['1', '0', '0']);
      expect(getComputedStyle(marks[0]).transitionProperty).toBe('opacity, scale');
      expect(getComputedStyle(marks[0]).transitionDuration).toBe('0.2s');
    });
  });

  describe('walking the list', () => {
    /** Disabled at both ends, where Home and End would otherwise land. */
    const SHADES = [
      { value: 'amber', label: 'Amber', disabled: true },
      { value: 'blue', label: 'Blue' },
      { value: 'coral', label: 'Coral' },
      { value: 'dusk', label: 'Dusk', disabled: true }
    ];

    /** The label of the highlighted row, or `null` while none is. */
    const lit = () =>
      document.querySelector('[role="option"][data-highlighted]')?.textContent ?? null;

    it('passes over a disabled row and goes round both ends of the list', async () => {
      const screen = await render(<ControlledSelect />);

      (screen.getByRole('combobox').element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(lit).toBe('Seoul');

      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(lit).toBe('Tokyo');

      // Past Paris, which cannot be taken, and round to the top.
      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(lit).toBe('Seoul');

      // And round the other way, past Paris again.
      await userEvent.keyboard('{ArrowUp}');
      await expect.poll(lit).toBe('Tokyo');

      // The focus went with the highlight, so Enter takes the row that is lit.
      expect(document.activeElement).toBe(rowOf(screen, 'Tokyo'));
      await userEvent.keyboard('{Enter}');
      expect(screen.getByTestId('model').element().textContent).toBe('jp-13');
    });

    it('sends Home and End to the first and the last row that can be taken', async () => {
      const screen = await render(<MPSelect items={SHADES} label="Shade" defaultValue="blue" />);

      await open(screen);
      await expect.poll(lit).toBe('Blue');

      await userEvent.keyboard('{End}');
      await expect.poll(lit).toBe('Coral');

      await userEvent.keyboard('{Home}');
      await expect.poll(lit).toBe('Blue');
    });

    it('starts from the end an arrow points to while no row is lit', async () => {
      // Opened by the pointer with nothing chosen, the list lights no row.
      const screen = await render(<MPSelect items={SHADES} label="Shade" />);

      await open(screen);
      expect(lit()).toBeNull();

      await userEvent.keyboard('{ArrowUp}');
      await expect.poll(lit).toBe('Coral');
    });

    it('walks the same way from the trigger, before the focus has reached the list', async () => {
      // The list is drawn a moment before the focus moves into it, and a key
      // pressed in between goes to the trigger.
      for (const [key, row] of [
        ['{ArrowDown}', 'Blue'],
        ['{ArrowUp}', 'Coral'],
        ['{Home}', 'Blue'],
        ['{End}', 'Coral']
      ]) {
        const screen = await render(<MPSelect items={SHADES} label="Shade" />);

        await open(screen);
        (screen.getByRole('combobox').element() as HTMLElement).focus();
        await userEvent.keyboard(key);
        await expect.poll(lit, { message: key }).toBe(row);
        expect(document.activeElement).toBe(rowOf(screen, row));

        await screen.unmount();
      }
    });

    it('starts from the chosen row there, which is the row the list opens on', async () => {
      const screen = await render(<MPSelect items={SHADES} label="Shade" defaultValue="blue" />);

      await open(screen);
      await expect.poll(lit).toBe('Blue');

      // Back on the trigger, whether or not the engine still has the row lit,
      // the next one down is Coral.
      (screen.getByRole('combobox').element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(lit).toBe('Coral');
    });

    it('leaves a key the caller has prevented alone, on the trigger of an open list', async () => {
      const onKeyDown = vi.fn((event) => event.preventBaseUIHandler());
      const screen = await render(<MPSelect items={SHADES} label="Shade" onKeyDown={onKeyDown} />);

      await open(screen);

      // Sent to the trigger itself, since the focus may reach the list first.
      const taken = !screen
        .getByRole('combobox')
        .element()
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
        );

      expect(onKeyDown).toHaveBeenCalledOnce();
      expect(taken).toBe(false);
      expect(lit()).toBeNull();
    });

    it('walks off a chosen disabled row, and does not come back to it', async () => {
      // The list opens on the chosen row even when it is disabled, so it is
      // where its value is. Once an arrow moves, the row is passed over.
      const screen = await render(<ControlledMultiple initial={['cherry']} />);

      await open(screen);
      await expect.poll(lit).toBe('Cherry');

      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(lit).toBe('Durian');

      await userEvent.keyboard('{ArrowDown}');
      await expect.poll(lit).toBe('Apple');

      await userEvent.keyboard('{ArrowUp}');
      await expect.poll(lit).toBe('Durian');

      await userEvent.keyboard('{ArrowUp}');
      await expect.poll(lit).toBe('Banana');
    });

    it('scrolls the row it walks to into view', async () => {
      const many = Array.from({ length: 40 }, (_, index) => ({
        value: index,
        label: `Option ${index}`
      }));
      const screen = await render(<MPSelect items={many} label="Many" defaultValue={0} />);

      await open(screen);
      await userEvent.keyboard('{End}');
      await expect.poll(lit).toBe('Option 39');

      const list = document.querySelector('.mp-select__popup [role="listbox"]') as HTMLElement;
      const row = rowOf(screen, 'Option 39');

      await expect
        .poll(() => row.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(0.5);
      expect(list.scrollTop).toBeGreaterThan(0);
    });
  });

  describe('the floating label', () => {
    /** Where the label is, read off the attribute rather than off the geometry. */
    function shrunk() {
      return document.querySelector('label')!.hasAttribute('data-mp-shrunk');
    }

    it('rests the label on the trigger’s line while nothing is chosen', async () => {
      await render(<ControlledSelect />);

      expect(shrunk()).toBe(false);
    });

    it('keeps it up while the list is open', async () => {
      // Base UI moves the focus into the popup, so the trigger blurs the instant
      // the list appears. A label that fell back down then would be reporting an
      // empty select over a list the reader is halfway through.
      const screen = await render(<ControlledSelect />);

      await open(screen);

      expect(shrunk()).toBe(true);
    });

    it('keeps it up once something is chosen', async () => {
      const screen = await render(<ControlledSelect />);

      await open(screen);
      await screen.getByRole('option', { name: 'Tokyo' }).click();

      expect(shrunk()).toBe(true);
    });

    it('starts up on a select that already has a value', async () => {
      await render(<ControlledSelect initial="kr-11" />);

      expect(shrunk()).toBe(true);
    });

    it('withholds the placeholder until the label is out of its way', async () => {
      const screen = await render(<ControlledSelect />);

      expect(shown()).not.toContain('Pick one');

      await open(screen);

      // Once the label has risen past the line it shares with the placeholder,
      // which takes it a few frames.
      await expect.poll(shown).toContain('Pick one');
    });
  });

  describe('states', () => {
    it('shows an error message and marks the select invalid', async () => {
      const screen = await render(<ControlledSelect errorMessage="Pick a city." />);

      await expect.element(screen.getByText('Pick a city.')).toBeInTheDocument();
      expect(document.querySelector('.mp-select')).toHaveAttribute('data-invalid');
    });

    it('lets the error replace the description', async () => {
      const screen = await render(
        <ControlledSelect description="Where the order ships." errorMessage="Pick a city." />
      );

      await expect.element(screen.getByText('Pick a city.')).toBeInTheDocument();
      expect(screen.getByText('Where the order ships.').query()).toBeNull();
    });

    it('disables the trigger', async () => {
      const screen = await render(<ControlledSelect disabled />);

      expect(screen.getByRole('combobox').element()).toBeDisabled();
    });

    it('marks the select required', async () => {
      const screen = await render(<ControlledSelect required />);

      expect(screen.getByRole('combobox').element()).toHaveAttribute('aria-required', 'true');
    });
  });

  describe('the size ladder', () => {
    it('grows monotonically, on the same rungs a text field uses', async () => {
      const screen = await render(<ControlledSelect size="xs" />);
      const heightOf = () => screen.getByRole('combobox').element().getBoundingClientRect().height;

      expect(document.querySelector('.mp-select')).toHaveAttribute('data-mp-size', 'xs');

      let previous = heightOf();

      for (const size of ['sm', 'md', 'lg', 'xl'] as MPSize[]) {
        await screen.rerender(<ControlledSelect size={size} />);

        const next = heightOf();

        expect(next, `${size} should be taller than the step below it`).toBeGreaterThan(previous);
        previous = next;
      }
    });

    it('stretches to the container when fullWidth', async () => {
      const screen = await render(
        <div style={{ width: 360 }}>
          <MPSelect items={CITIES} label="City" fullWidth />
        </div>
      );

      expect(screen.getByRole('combobox').element().getBoundingClientRect().width).toBeCloseTo(
        360,
        0
      );
    });
  });

  /*
   * The events the trigger produces that the select does not report as a
   * choice — and the assertion that Base UI still answers the keys it owns,
   * since a handler that replaced its own would leave a select that no longer
   * opened from the keyboard.
   */
  describe('the raw events', () => {
    it('reports a keystroke on the trigger', async () => {
      const onKeyDown = vi.fn();
      const screen = await render(<ControlledSelect onKeyDown={onKeyDown} />);

      screen
        .getByRole('combobox', { name: 'City' })
        .element()
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true })
        );

      expect(onKeyDown).toHaveBeenCalledOnce();
      expect(onKeyDown.mock.calls[0][0].key).toBe('Delete');
    });

    it('leaves the keys the list opens on alone', async () => {
      // Both from the one keystroke: the caller hears it, and Base UI still acts
      // on it. A handler that replaced its own would leave a select that could
      // no longer be opened from the keyboard at all.
      const onKeyDown = vi.fn();
      const screen = await render(<ControlledSelect onKeyDown={onKeyDown} />);
      const trigger = screen.getByRole('combobox', { name: 'City' }).element() as HTMLElement;

      trigger.focus();
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
      );

      expect(onKeyDown).toHaveBeenCalledOnce();
      await expect.element(screen.getByRole('option', { name: 'Seoul' })).toBeInTheDocument();
    });

    it('reports the focus the trigger takes', async () => {
      const onFocus = vi.fn();
      const screen = await render(<ControlledSelect onFocus={onFocus} />);

      (screen.getByRole('combobox', { name: 'City' }).element() as HTMLElement).focus();

      expect(onFocus).toHaveBeenCalledOnce();
    });
  });

  describe('passthrough', () => {
    it('keeps caller-supplied class names and styles alongside its own', async () => {
      await render(
        <MPSelect items={CITIES} label="City" className="my-own-class" style={{ width: '20rem' }} />
      );
      const root = document.querySelector('.mp-select') as HTMLElement;

      expect(root).toHaveClass('my-own-class');
      expect(root).toHaveClass('mp-select');
      expect(root.style.width).toBe('20rem');
    });
  });
  describe('multiple', () => {
    it('collects several values in the order they were chosen, and stays open', async () => {
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect multiple items={FRUITS} label="Fruit" onValueChange={onValueChange} />
      );

      await open(screen);
      await screen.getByRole('option', { name: 'Durian' }).click();
      await screen.getByRole('option', { name: 'Apple' }).click();

      expect(onValueChange.mock.calls).toEqual([[['durian']], [['durian', 'apple']]]);
      await expect.element(screen.getByRole('listbox')).toBeVisible();
    });

    it('takes a value out on a second press and keeps the rest in order', async () => {
      const screen = await render(<ControlledMultiple />);

      await open(screen);

      for (const name of ['Banana', 'Apple', 'Durian']) {
        await screen.getByRole('option', { name }).click();
      }

      expect(screen.getByTestId('model').element().textContent).toBe('banana,apple,durian');
      expect(shown()).toBe('Banana, Apple, Durian');

      await screen.getByRole('option', { name: 'Apple' }).click();

      expect(screen.getByTestId('model').element().textContent).toBe('banana,durian');
      expect(shown()).toBe('Banana, Durian');
    });

    it('shows the placeholder for an empty array and the joined labels for a full one', async () => {
      const props = { items: FRUITS, label: 'Fruit', placeholder: 'Pick some' };
      const screen = await render(
        <MPSelect multiple floatingLabel={false} value={[]} {...props} />
      );

      expect(shown()).toBe('Pick some');

      // In the order the array holds them, not the order of the list.
      await screen.rerender(
        <MPSelect multiple floatingLabel={false} value={['durian', 'apple']} {...props} />
      );

      expect(shown()).toBe('Durian, Apple');
    });

    it('reads a controlled null as nothing chosen', async () => {
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect
          multiple
          items={FRUITS}
          label="Fruit"
          placeholder="Pick some"
          floatingLabel={false}
          value={null}
          onValueChange={onValueChange}
        />
      );

      expect(shown()).toBe('Pick some');

      await open(screen);
      await screen.getByRole('option', { name: 'Apple' }).click();

      expect(onValueChange).toHaveBeenCalledWith(['apple']);
    });

    it('keeps a value no option holds without drawing it', async () => {
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect
          multiple
          items={FRUITS}
          label="Fruit"
          defaultValue={['ghost', 'apple']}
          onValueChange={onValueChange}
        />
      );

      expect(shown()).toBe('Apple');

      await open(screen);
      await screen.getByRole('option', { name: 'Banana' }).click();

      expect(onValueChange).toHaveBeenCalledWith(['ghost', 'apple', 'banana']);
    });

    it('follows the options as they change, and keeps the values it holds', async () => {
      const screen = await render(
        <MPSelect multiple items={FRUITS} label="Fruit" value={['apple', 'banana']} />
      );

      expect(shown()).toBe('Apple, Banana');

      await screen.rerender(
        <MPSelect
          multiple
          items={[{ value: 'apple', label: 'Green apple' }]}
          label="Fruit"
          value={['apple', 'banana']}
        />
      );

      expect(shown()).toBe('Green apple');
    });

    it('submits one entry per value under its name', async () => {
      const submitted: FormData[] = [];
      const screen = await render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitted.push(new FormData(event.currentTarget));
          }}
        >
          <MPSelect
            multiple
            name="fruit"
            items={FRUITS}
            label="Fruit"
            defaultValue={['durian', 'apple']}
          />
          <button type="submit">Send</button>
        </form>
      );

      await screen.getByRole('button', { name: 'Send' }).click();

      expect(submitted).toHaveLength(1);
      expect(submitted[0].getAll('fruit')).toEqual(['durian', 'apple']);
    });

    it('asks a required multiple select for at least one value', async () => {
      const screen = await render(
        <form data-testid="form">
          <ControlledMultiple required name="fruit" />
        </form>
      );
      const form = screen.getByTestId('form').element() as HTMLFormElement;

      expect(form.checkValidity()).toBe(false);

      await open(screen);
      await screen.getByRole('option', { name: 'Apple' }).click();

      expect(form.checkValidity()).toBe(true);
    });

    it('toggles the highlighted row with Enter and Space without closing', async () => {
      const screen = await render(<ControlledMultiple />);
      const model = () => screen.getByTestId('model').element().textContent;

      (screen.getByRole('combobox').element() as HTMLElement).focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect
        .element(screen.getByRole('option', { name: 'Apple' }))
        .toHaveAttribute('data-highlighted');

      await userEvent.keyboard('{Enter}');

      expect(model()).toBe('apple');

      await userEvent.keyboard('{ArrowDown}');
      await expect
        .element(screen.getByRole('option', { name: 'Banana' }))
        .toHaveAttribute('data-highlighted');
      await userEvent.keyboard(' ');

      expect(model()).toBe('apple,banana');
      await expect.element(screen.getByRole('listbox')).toBeVisible();
    });

    it('chooses nothing by typing on a closed trigger', async () => {
      // A set has no single option to jump to, so the letter that would take
      // Tokyo on a single select does nothing here.
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect multiple items={FRUITS} label="Fruit" onValueChange={onValueChange} />
      );

      (screen.getByRole('combobox').element() as HTMLElement).focus();
      await userEvent.keyboard('b');

      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.getByRole('listbox').query()).toBeNull();
    });

    it('still chooses by typing on a closed single select', async () => {
      // The other half of the test above, so its silence is the mode's and not
      // a keystroke that never arrived.
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect items={CITIES} label="City" onValueChange={onValueChange} />
      );

      (screen.getByRole('combobox').element() as HTMLElement).focus();
      await userEvent.keyboard('t');

      expect(onValueChange).toHaveBeenCalledWith('jp-13');
    });

    it('opens on the first chosen option in list order', async () => {
      const screen = await render(<ControlledMultiple initial={['durian', 'banana']} />);

      await open(screen);

      await expect
        .element(screen.getByRole('option', { name: 'Banana' }))
        .toHaveAttribute('data-highlighted');
    });

    it('shows a chosen disabled option as chosen, and keeps it', async () => {
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect
          multiple
          items={FRUITS}
          label="Fruit"
          defaultValue={['cherry']}
          onValueChange={onValueChange}
        />
      );

      await open(screen);

      expect(rowOf(screen, 'Cherry')).toHaveAttribute('aria-selected', 'true');

      await screen.getByRole('option', { name: 'Cherry' }).click({ force: true });

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('opens read-only so the options can be read, and changes nothing', async () => {
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect
          multiple
          readOnly
          items={FRUITS}
          label="Fruit"
          defaultValue={['apple']}
          onValueChange={onValueChange}
        />
      );

      await open(screen);
      await screen.getByRole('option', { name: 'Banana' }).click();

      expect(onValueChange).not.toHaveBeenCalled();
      expect(shown()).toBe('Apple');
    });
  });

  describe('closeOnSelect', () => {
    it('closes a multiple select after each choice when asked to', async () => {
      const onOpenChange = vi.fn();
      const onValueChange = vi.fn();
      const screen = await render(
        <MPSelect
          multiple
          closeOnSelect
          items={FRUITS}
          label="Fruit"
          onValueChange={onValueChange}
          onOpenChange={onOpenChange}
        />
      );

      await open(screen);
      await screen.getByRole('option', { name: 'Banana' }).click();

      expect(onValueChange).toHaveBeenCalledWith(['banana']);
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      await expect.element(screen.getByRole('combobox')).toHaveFocus();
    });

    it('keeps a single select open on a choice when asked to', async () => {
      const onOpenChange = vi.fn();
      const screen = await render(
        <ControlledSelect closeOnSelect={false} onOpenChange={onOpenChange} />
      );
      const model = () => screen.getByTestId('model').element().textContent;

      await open(screen);
      await screen.getByRole('option', { name: 'Seoul' }).click();

      expect(model()).toBe('kr-11');

      await screen.getByRole('option', { name: 'Tokyo' }).click();

      expect(model()).toBe('jp-13');
      expect(rowOf(screen, 'Tokyo')).toHaveAttribute('aria-selected', 'true');
      expect(rowOf(screen, 'Seoul')).toHaveAttribute('aria-selected', 'false');

      // A single select never lets go of its value: the chosen row pressed again
      // stays chosen.
      await screen.getByRole('option', { name: 'Tokyo' }).click();

      expect(model()).toBe('jp-13');
      await expect.element(screen.getByRole('listbox')).toBeVisible();
      // The list never closed, so there was nothing to report.
      expect(onOpenChange.mock.calls).toEqual([[true]]);

      await userEvent.keyboard('{Escape}');

      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });
  });

  describe('indicator', () => {
    /** The controls drawn in the rows' gutters, of one kind. */
    function controls(kind: 'checkbox' | 'radio') {
      return [...document.querySelectorAll<HTMLElement>(`.mp-select__${kind}`)];
    }

    it('draws a tick on the chosen row only by default', async () => {
      const screen = await render(<ControlledSelect initial="jp-13" />);

      await open(screen);

      expect(controls('checkbox')).toHaveLength(0);
      expect(controls('radio')).toHaveLength(0);
      expect(marks()).toEqual(['0', '1', '0']);
    });

    it('draws a checkbox on every row of a multiple select by default', async () => {
      const screen = await render(<ControlledMultiple initial={['banana']} />);

      await open(screen);

      expect(controls('checkbox')).toHaveLength(4);
      expect(controls('radio')).toHaveLength(0);
      expect(marks()).toEqual(['0', '1', '0', '0']);
    });

    it('draws a radio on every row with indicator="radio"', async () => {
      const screen = await render(<ControlledSelect indicator="radio" initial="jp-13" />);

      await open(screen);

      expect(controls('radio')).toHaveLength(3);
      expect(controls('checkbox')).toHaveLength(0);
      expect(marks()).toEqual(['0', '1', '0']);
    });

    it('leaves the dot of a radio empty, so a row reads as its label alone', async () => {
      const screen = await render(<ControlledSelect indicator="radio" initial="jp-13" />);

      await open(screen);

      expect(controls('radio').map((radio) => radio.textContent)).toEqual(['', '', '']);
      expect(
        [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent)
      ).toEqual(CITIES.map((city) => city.label));
    });

    it('ticks only the chosen rows of a multiple select with indicator="check"', async () => {
      const screen = await render(
        <ControlledMultiple indicator="check" initial={['apple', 'durian']} />
      );

      await open(screen);

      expect(controls('checkbox')).toHaveLength(0);
      expect(marks()).toEqual(['1', '0', '0', '1']);
      // The tick keeps its companion fill, as it does on a single select.
      expect(getComputedStyle(rowOf(screen, 'Durian')).backgroundColor).not.toBe(
        'rgba(0, 0, 0, 0)'
      );
    });

    it('draws the control that matches the mode whatever it is asked for', async () => {
      const screen = await render(
        // @ts-expect-error A radio says "exactly one", which a multiple select is not.
        <MPSelect multiple indicator="radio" items={FRUITS} label="Fruit" />
      );

      await open(screen);

      expect(controls('checkbox')).toHaveLength(4);
      expect(controls('radio')).toHaveLength(0);

      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      await screen.rerender(
        // @ts-expect-error A checkbox says "any number", which a single select is not.
        <MPSelect indicator="checkbox" items={FRUITS} label="Fruit" />
      );
      await open(screen);

      expect(controls('radio')).toHaveLength(4);
      expect(controls('checkbox')).toHaveLength(0);
    });

    it('leaves a chosen row’s text and fill alone when a control carries the state', async () => {
      // Bolding or recolouring a label while the list stays open would move the
      // text under the pointer; the control already says which rows are chosen.
      const screen = await render(<ControlledMultiple initial={['apple']} />);

      await open(screen);

      const chosen = getComputedStyle(rowOf(screen, 'Apple'));
      const other = getComputedStyle(rowOf(screen, 'Banana'));

      expect(chosen.color).toBe(other.color);
      expect(chosen.fontWeight).toBe(other.fontWeight);
      expect(chosen.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('draws the library’s own checkbox, empty and ticked', async () => {
      const screen = await render(
        <>
          <MPCheckbox checked label="Ticked" />
          <MPCheckbox checked={false} label="Empty" />
          <ControlledMultiple initial={['apple']} />
        </>
      );

      await open(screen);

      const [ticked, empty] = [...document.querySelectorAll('.mp-checkbox__tick')].map((box) =>
        getComputedStyle(box)
      );
      const chosen = getComputedStyle(
        rowOf(screen, 'Apple').querySelector('.mp-select__checkbox')!
      );
      const other = getComputedStyle(
        rowOf(screen, 'Banana').querySelector('.mp-select__checkbox')!
      );

      for (const property of ['width', 'height', 'borderRadius', 'borderTopWidth'] as const) {
        expect(chosen[property], property).toBe(ticked[property]);
      }

      expect(chosen.backgroundColor).toBe(ticked.backgroundColor);
      expect(chosen.color).toBe(ticked.color);
      expect(other.borderTopColor).toBe(empty.borderTopColor);
    });

    it('draws the library’s own radio, empty and chosen', async () => {
      const screen = await render(
        <>
          <MPRadioGroup value="on" label="Reference">
            <MPRadio value="on" label="On" />
            <MPRadio value="off" label="Off" />
          </MPRadioGroup>
          <ControlledSelect indicator="radio" initial="kr-11" />
        </>
      );

      await open(screen);

      const [on, off] = [...document.querySelectorAll('.mp-radio__dot')].map((ring) =>
        getComputedStyle(ring)
      );
      const chosen = rowOf(screen, 'Seoul').querySelector('.mp-select__radio')!;
      const other = getComputedStyle(rowOf(screen, 'Tokyo').querySelector('.mp-select__radio')!);

      expect(getComputedStyle(chosen).width).toBe(on.width);
      expect(getComputedStyle(chosen).borderTopColor).toBe(on.borderTopColor);
      expect(other.borderTopColor).toBe(off.borderTopColor);
      expect(getComputedStyle(chosen.querySelector('.mp-select__mark')!).backgroundColor).toBe(
        getComputedStyle(document.querySelector('.mp-radio__fill')!).backgroundColor
      );
    });

    it('drains a disabled row’s control with the disabled colours rather than fading it', async () => {
      const screen = await render(
        <>
          <MPCheckbox checked disabled label="Reference" />
          <ControlledMultiple initial={['cherry']} />
        </>
      );

      await open(screen);

      const box = rowOf(screen, 'Cherry').querySelector('.mp-select__checkbox')!;
      const reference = getComputedStyle(document.querySelector('.mp-checkbox__tick')!);

      expect(getComputedStyle(box).backgroundColor).toBe(reference.backgroundColor);
      expect(getComputedStyle(box).opacity).toBe('1');
      expect(getComputedStyle(rowOf(screen, 'Cherry')).opacity).toBe('1');
    });

    it('moves only the mark when a row is chosen with the list open', async () => {
      const screen = await render(<ControlledMultiple />);

      await open(screen);

      const box = rowOf(screen, 'Banana').querySelector<HTMLElement>('.mp-select__checkbox')!;
      const tick = box.querySelector('.mp-select__mark')!;

      // The tick on the timing every mark in the library shares, and the box
      // itself never scaled.
      expect(getComputedStyle(tick).transitionProperty).toBe('opacity, scale');
      expect(getComputedStyle(tick).transitionDuration).toBe('0.2s');
      expect(getComputedStyle(tick).opacity).toBe('0');

      await screen.getByRole('option', { name: 'Banana' }).click();

      // The same element, kept mounted, rather than one drawn in its place.
      expect(box.isConnected).toBe(true);
      await expect.poll(() => getComputedStyle(tick).opacity).toBe('1');
      expect(getComputedStyle(box).scale).toBe('none');
      expect(getComputedStyle(box).transform).toBe('none');
    });

    it('grows a radio’s dot on the same timing', async () => {
      const screen = await render(
        <ControlledSelect indicator="radio" closeOnSelect={false} initial="kr-11" />
      );

      await open(screen);

      const dot = rowOf(screen, 'Tokyo').querySelector('.mp-select__mark')!;

      expect(getComputedStyle(dot).transitionProperty).toBe('opacity, scale');

      await screen.getByRole('option', { name: 'Tokyo' }).click();

      await expect.poll(() => getComputedStyle(dot).opacity).toBe('1');
    });

    it.runIf(server.browser === 'chromium')(
      'keeps a chosen radio’s dot in a forced-colours mode',
      async () => {
        // The dot is a background, which a forced-colours mode replaces; the
        // system's own colour for a selection is what it keeps there.
        await cdp().send('Emulation.setEmulatedMedia', {
          features: [{ name: 'forced-colors', value: 'active' }]
        });

        try {
          const screen = await render(<ControlledSelect indicator="radio" initial="kr-11" />);

          await open(screen);

          const probe = document.createElement('span');

          probe.style.cssText = 'forced-color-adjust: none; background-color: Highlight';
          document.body.append(probe);

          const dot = rowOf(screen, 'Seoul').querySelector('.mp-select__mark')!;

          expect(getComputedStyle(dot).backgroundColor).toBe(
            getComputedStyle(probe).backgroundColor
          );
          probe.remove();
        } finally {
          await cdp().send('Emulation.setEmulatedMedia', {
            features: [{ name: 'forced-colors', value: 'none' }]
          });
        }
      }
    );
  });

  describe('accessibility of the modes', () => {
    it('marks a multiple list multiselectable, and every option’s state', async () => {
      const screen = await render(<ControlledMultiple initial={['apple']} />);

      await open(screen);

      expect(screen.getByRole('listbox').element()).toHaveAttribute('aria-multiselectable', 'true');
      expect(rowOf(screen, 'Apple')).toHaveAttribute('aria-selected', 'true');
      expect(rowOf(screen, 'Banana')).toHaveAttribute('aria-selected', 'false');

      await screen.getByRole('option', { name: 'Banana' }).click();

      expect(rowOf(screen, 'Banana')).toHaveAttribute('aria-selected', 'true');
    });

    it('leaves a single list without it', async () => {
      const screen = await render(<ControlledSelect />);

      await open(screen);

      expect(screen.getByRole('listbox').element()).not.toHaveAttribute('aria-multiselectable');
    });

    it('keeps the drawn checkboxes and radios out of the accessibility tree', async () => {
      // A picture of the option's state, not a control: the option is the one
      // thing in the row a screen reader should find, under its own name.
      const screen = await render(<ControlledMultiple initial={['apple']} />);

      await open(screen);

      for (const box of document.querySelectorAll('.mp-select__checkbox')) {
        expect(box).toHaveAttribute('aria-hidden', 'true');
        expect(box).not.toHaveAttribute('role');
        expect(box).not.toHaveAttribute('tabindex');
      }

      expect(screen.getByRole('checkbox').query()).toBeNull();
      await expect
        .element(screen.getByRole('option', { name: 'Apple', exact: true }))
        .toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      await screen.rerender(<ControlledSelect indicator="radio" />);
      await open(screen);

      for (const ring of document.querySelectorAll('.mp-select__radio')) {
        expect(ring).toHaveAttribute('aria-hidden', 'true');
      }

      expect(screen.getByRole('radio').query()).toBeNull();
    });

    it.runIf(server.browser === 'chromium')(
      'gives the trigger the joined labels as its value, and the label as its name',
      async () => {
        await render(
          <MPSelect multiple items={FRUITS} label="Fruit" defaultValue={['banana', 'apple']} />
        );

        const node = await axNode('combobox');

        expect(node?.name?.value).toBe('Fruit');
        // The unseen samples that size the trigger are not part of it.
        expect(node?.value?.value).toBe('Banana, Apple');
      }
    );
  });

  describe('the width of a single trigger', () => {
    const GASES = [
      { value: 'ar', label: 'Argon' },
      { value: 'co2', label: 'Carbon dioxide' }
    ];

    it('holds the width of its longest option whatever is chosen', async () => {
      const screen = await render(<MPSelect items={GASES} label="Gas" value="ar" />);
      const widthOf = () => screen.getByRole('combobox').element().getBoundingClientRect().width;
      const short = widthOf();

      await screen.rerender(<MPSelect items={GASES} label="Gas" value="co2" />);

      expect(widthOf()).toBe(short);

      await screen.rerender(<MPSelect items={GASES} label="Gas" value={null} />);

      expect(widthOf()).toBe(short);
      expect(shown()).toBe('');
    });

    it('leaves room for a resting label longer than every option', async () => {
      await render(<MPSelect items={GASES} label="Gas used to fill the chamber" value={null} />);

      const label = document.querySelector<HTMLElement>('.mp-select label')!;

      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    });
  });

  /*
   * With the real stylesheet loaded, because this is a bug only layout shows: a
   * value cut short with an ellipsis still counts at full length in the width a
   * trigger sized to its content asks for.
   */
  describe('the width of a multiple trigger', () => {
    const GASES = [
      { value: 'n2', label: 'Nitrogen' },
      { value: 'o2', label: 'Oxygen' },
      { value: 'ar', label: 'Argon' },
      { value: 'co2', label: 'Carbon dioxide' }
    ];

    function value() {
      return document.querySelector<HTMLElement>('.mp-select__value > :last-child')!;
    }

    it('is as wide with every value chosen as with one', async () => {
      const screen = await render(<MPSelect multiple items={GASES} label="Gas" value={['ar']} />);
      const widthOf = () => screen.getByRole('combobox').element().getBoundingClientRect().width;
      const one = widthOf();

      await screen.rerender(
        <MPSelect multiple items={GASES} label="Gas" value={['n2', 'o2', 'ar', 'co2']} />
      );

      expect(widthOf()).toBe(one);

      await screen.rerender(<MPSelect multiple items={GASES} label="Gas" value={[]} />);

      expect(widthOf()).toBe(one);

      // And wide enough for the longest label on its own, which the unseen
      // samples are there to reserve.
      await screen.rerender(<MPSelect multiple items={GASES} label="Gas" value={['co2']} />);

      expect(widthOf()).toBe(one);
      expect(value().scrollWidth).toBeLessThanOrEqual(value().clientWidth);
    });

    it('cuts the joined value short with an ellipsis', async () => {
      await render(
        <MPSelect multiple items={GASES} label="Gas" value={['n2', 'o2', 'ar', 'co2']} />
      );

      expect(getComputedStyle(value()).textOverflow).toBe('ellipsis');
      expect(value().scrollWidth).toBeGreaterThan(value().clientWidth);
      // Filling its cell, rather than the zero width it is measured at.
      expect(value().getBoundingClientRect().width).toBe(
        value().parentElement!.getBoundingClientRect().width
      );
    });

    it('fills a full-width trigger with its value', async () => {
      const screen = await render(
        <div style={{ width: 360 }}>
          <MPSelect multiple fullWidth items={GASES} label="Gas" value={['n2', 'o2']} />
        </div>
      );

      expect(screen.getByRole('combobox').element().getBoundingClientRect().width).toBeCloseTo(
        360,
        0
      );
      expect(value().getBoundingClientRect().width).toBe(
        value().parentElement!.getBoundingClientRect().width
      );
      expect(value().getBoundingClientRect().width).toBeGreaterThan(250);
    });
  });

  /*
   * What the types say. These have to compile, and the marked ones have to
   * fail to, which `npm run typecheck` checks; at run time there is nothing to
   * assert.
   */
  describe('the types', () => {
    it('make the value follow `multiple`', () => {
      const single = (next: MPSelectValue | null) => next;
      const several = (next: MPSelectValue[]) => next;
      const elements = [
        <MPSelect key="a" items={FRUITS} onValueChange={single} />,
        <MPSelect key="b" multiple items={FRUITS} onValueChange={several} />,
        <MPSelect key="c" multiple items={FRUITS} value={null} indicator="checkbox" />,
        <MPSelect key="d" items={FRUITS} value="apple" indicator="radio" />,
        // @ts-expect-error A multiple select hands over an array.
        <MPSelect key="e" multiple items={FRUITS} onValueChange={single} />,
        // @ts-expect-error A single select's value is not an array.
        <MPSelect key="f" items={FRUITS} value={['apple']} />,
        // @ts-expect-error A multiple select's value is an array.
        <MPSelect key="g" multiple items={FRUITS} value="apple" />
      ];

      expect(elements).toHaveLength(7);
    });
  });
});
