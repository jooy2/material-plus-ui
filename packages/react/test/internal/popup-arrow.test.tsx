import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { render } from 'vitest-browser-react';
import { MPButton, MPHoverCard, MPPopover, MPTooltip } from 'material-plus-ui';

type Side = 'top' | 'bottom' | 'left' | 'right';

const POPUPS: [string, (side: Side) => ReactElement][] = [
  [
    'MPTooltip',
    (side) => (
      <MPTooltip content="Copy" side={side} defaultOpen arrow>
        <MPButton>Here</MPButton>
      </MPTooltip>
    )
  ],
  [
    'MPPopover',
    (side) => (
      <MPPopover trigger={<MPButton>Here</MPButton>} title="Shipping" side={side} open arrow />
    )
  ],
  [
    'MPHoverCard',
    (side) => <MPHoverCard trigger={<a href="#a">Here</a>} title="Priya" side={side} open arrow />
  ]
];

/**
 * The wedge is drawn once and turned to the side its sheet landed on, about its
 * own middle, and it is twice as wide as it is tall. So the distance that sets
 * its flat edge against the sheet is one number above and below and another at
 * the sides.
 */
describe.each(POPUPS)('the arrow of %s', (_, popup) => {
  it.each<Side>(['top', 'bottom', 'left', 'right'])('stands out from its %s side', async (side) => {
    await render(
      <div style={{ display: 'grid', placeItems: 'center', width: 700, height: 400 }}>
        {popup(side)}
      </div>
    );

    await expect.poll(() => document.querySelector(`[data-side="${side}"] svg`)).not.toBeNull();
    await expect
      .poll(() => document.getAnimations().filter((one) => one.playState === 'running').length)
      .toBe(0);

    const wedge = document.querySelector(`[data-side="${side}"] > svg[viewBox="0 0 10 5"]`)!;
    const sheet = wedge.parentElement!.parentElement!.getBoundingClientRect();
    const drawn = wedge.getBoundingClientRect();
    const across = side === 'top' || side === 'bottom';
    const depth = across ? drawn.height : drawn.width;
    const out = {
      top: drawn.bottom - sheet.bottom,
      bottom: sheet.top - drawn.top,
      left: drawn.right - sheet.right,
      right: sheet.left - drawn.left
    }[side];

    expect(across ? drawn.width : drawn.height).toBeCloseTo(depth * 2, 0);
    // All of it but the pixel that keeps a gap from opening along the edge.
    expect(out).toBeGreaterThan(depth - 1.6);
    expect(out).toBeLessThan(depth);
  });
});
