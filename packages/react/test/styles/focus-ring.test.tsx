import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
  MPFilePicker,
  MPImage,
  MPNavigationMenu,
  MPNavigationMenuItem,
  MPNavigationMenuLink,
  MPStep,
  MPStepper
} from 'material-plus-ui';

const noop = () => {};
const DOT =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

/** Whether the element draws an outline a reader can see. */
function ringed(element: Element): boolean {
  const { outlineStyle, outlineWidth } = getComputedStyle(element);

  return outlineStyle === 'solid' && Number.parseFloat(outlineWidth) >= 2;
}

/** What Tab stops at under `root`, in the order it gets there. */
function stopsOf(root: Element): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>('a[href], button, input, [tabindex]')
  ).filter(
    (element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.checkVisibility()
  );
}

/**
 * A control reached with the keyboard shows where the reader is.
 *
 * `outline-2` alone draws nothing on a control that also takes the browser's own
 * outline off: the utility that does that sets the style to `none`, and it is the
 * style that has to come back.
 */
describe('the focus ring', () => {
  const cases: [string, ReactElement, number][] = [
    [
      'MPStepper',
      <MPStepper key="0" active={1} onActiveChange={noop}>
        <MPStep label="Account" />
        <MPStep label="Payment" />
      </MPStepper>,
      2
    ],
    ['MPImage with a preview', <MPImage key="0" src={DOT} alt="A dot" preview />, 1],
    [
      'MPFilePicker',
      <MPFilePicker key="0" label="Files" defaultValue={[new File(['a'], 'a.txt')]} />,
      2
    ]
  ];

  it.each(cases)('is drawn on every stop of %s', async (_, node, stops) => {
    const { container } = await render(node);
    const found = stopsOf(container);

    expect(found).toHaveLength(stops);

    // Focused rather than tabbed to. Safari on macOS keeps a plain button out of
    // the tab order until full keyboard access is switched on, so there a Tab
    // lands on the body. `focusVisible` asks for what the keyboard would show.
    for (const at of found) {
      const name = at.getAttribute('aria-label') ?? at.textContent;

      at.focus({ focusVisible: true });

      expect(at.matches(':focus-visible'), `${name}`).toBe(true);
      expect(ringed(at), `${name}`).toBe(true);
    }
  });

  it('is drawn on a link in a panel of an MPNavigationMenu', async () => {
    const screen = await render(
      <MPNavigationMenu aria-label="Main">
        <MPNavigationMenuItem value="product" label="Product">
          <MPNavigationMenuLink href="#overview" title="Overview" />
        </MPNavigationMenuItem>
      </MPNavigationMenu>
    );

    await userEvent.keyboard('{Tab}{Enter}');

    const link = screen.getByRole('link', { name: 'Overview' });

    await expect.element(link).toBeVisible();
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => document.activeElement).toBe(link.element());
    expect(ringed(link.element())).toBe(true);
  });
});
