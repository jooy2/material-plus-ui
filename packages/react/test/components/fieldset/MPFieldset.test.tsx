import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import {
  MPButton,
  MPCheckbox,
  MPColorPicker,
  MPDialog,
  MPFieldset,
  MPRadio,
  MPRadioGroup,
  MPSelect,
  MPSlider,
  MPSwitch,
  MPTextField,
  MPToggle
} from 'material-plus-ui';

function Street() {
  const [value, setValue] = useState('');

  return <MPTextField name="street" label="Street" value={value} onChange={setValue} />;
}

describe('MPFieldset', () => {
  describe('the group', () => {
    it('is a real `<fieldset>`, which is what makes `disabled` reach inside', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address">
          <Street />
        </MPFieldset>
      );

      expect(screen.container.querySelector('.mp-fieldset')!.tagName).toBe('FIELDSET');
    });

    it('names every control inside it', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address">
          <Street />
        </MPFieldset>
      );

      await expect
        .element(screen.getByRole('group', { name: 'Billing address' }))
        .toBeInTheDocument();
    });

    it('draws a description under the legend', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address" description="Where the invoice goes">
          <Street />
        </MPFieldset>
      );

      await expect.element(screen.getByText('Where the invoice goes')).toBeInTheDocument();
    });

    it('draws no legend block at all when there is nothing to put in one', async () => {
      const screen = await render(
        <MPFieldset>
          <Street />
        </MPFieldset>
      );

      expect(screen.container.querySelector('.mp-fieldset__legend')).toBeNull();
    });

    it('gives up the browser’s own border, padding and margin', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address">
          <Street />
        </MPFieldset>
      );
      const group = screen.container.querySelector('.mp-fieldset')!;
      const style = getComputedStyle(group);

      expect(style.borderTopWidth).toBe('0px');
      expect(style.paddingTop).toBe('0px');
      expect(style.marginInlineStart).toBe('0px');
    });

    it('stacks its controls on the ladder', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address" size="xs">
          <Street />
        </MPFieldset>
      );

      expect(screen.container.querySelector('.mp-fieldset')!.className).toContain('gap-1.5');
    });
  });

  describe('disabled', () => {
    it('reaches every control inside, including ones it never heard of', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address" disabled>
          <Street />
          <MPCheckbox label="Same as delivery" />
        </MPFieldset>
      );

      await expect.element(screen.getByRole('textbox', { name: 'Street' })).toBeDisabled();
      await expect
        .element(screen.getByRole('checkbox', { name: 'Same as delivery' }))
        .toBeDisabled();
    });

    it('draws every control inside as unavailable', async () => {
      const screen = await render(
        <MPFieldset legend="Delivery" disabled>
          <MPCheckbox label="Leave at the door" />
          <MPSwitch label="Text me" />
          <MPRadioGroup label="Speed">
            <MPRadio value="fast" label="Fast" />
          </MPRadioGroup>
          <MPSelect label="Country" items={[{ value: 'kr', label: 'Korea' }]} />
          <MPButton>Save</MPButton>
          <MPToggle value="gift">Gift</MPToggle>
        </MPFieldset>
      );
      const marks = [
        '.mp-checkbox__tick',
        '.mp-switch__track',
        '.mp-radio__dot',
        '.mp-select button',
        '.mp-button',
        '.mp-toggle'
      ];

      for (const mark of marks) {
        const element = screen.container.querySelector(mark)!;

        expect(getComputedStyle(element).cursor, mark).toBe('default');
        // The wash is what says something is available.
        expect(element.querySelector('.mp-state-layer'), mark).toBeNull();
      }
    });

    it('stops the controls a browser does not know as form controls', async () => {
      // A slider's track and a colour square are `<div>`s, which a native
      // `<fieldset disabled>` does not reach.
      const moved = vi.fn();
      const screen = await render(
        <MPFieldset legend="Look" disabled>
          <MPSlider aria-label="Volume" defaultValue={20} onValueChange={moved} />
          <MPColorPicker inline label="Accent" defaultValue="#ff0000" onValueChange={moved} />
        </MPFieldset>
      );

      await userEvent.click(screen.container.querySelector('.mp-slider__track')!, { force: true });

      const hue = screen.getByRole('slider', { name: 'Hue' }).element() as HTMLElement;

      hue.focus();
      await userEvent.keyboard('{ArrowRight}');

      expect(moved).not.toHaveBeenCalled();
      expect(hue).toHaveAttribute('aria-disabled', 'true');
    });

    it('reaches through a fieldset of its own inside it', async () => {
      const screen = await render(
        <MPFieldset legend="Outer" disabled>
          <MPFieldset legend="Inner">
            <MPCheckbox label="Leave at the door" />
          </MPFieldset>
        </MPFieldset>
      );

      expect(getComputedStyle(screen.container.querySelector('.mp-checkbox__tick')!).cursor).toBe(
        'default'
      );
    });

    it('stops at the edge of a dialog declared inside it', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address" disabled>
          <MPDialog open title="Why is this closed?" actions={<MPButton>Got it</MPButton>} />
        </MPFieldset>
      );

      await expect.element(screen.getByRole('button', { name: 'Got it' })).toBeEnabled();
    });

    it('leaves them alone otherwise', async () => {
      const screen = await render(
        <MPFieldset legend="Billing address">
          <Street />
        </MPFieldset>
      );

      await expect.element(screen.getByRole('textbox', { name: 'Street' })).not.toBeDisabled();
    });
  });

  it('draws no surface of its own', async () => {
    // A group of fields is a grouping and not a sheet, and a fieldset that
    // painted one would be a second sheet inside the card it is in.
    const screen = await render(
      <MPFieldset legend="Billing address">
        <Street />
      </MPFieldset>
    );
    const style = getComputedStyle(screen.container.querySelector('.mp-fieldset')!);

    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.boxShadow).toBe('none');
  });
});
