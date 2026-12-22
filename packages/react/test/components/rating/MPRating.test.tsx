import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { MPRating } from 'material-plus-ui';
import { userEvent } from 'vitest/browser';

const stars = (container: Element) => Array.from(container.querySelectorAll('.mp-rating__star'));

/** How much of each star is filled, as a fraction of its width. */
const fills = (container: Element) =>
  stars(container).map(
    (star) =>
      Number.parseFloat((star.querySelector('.mp-rating__fill') as HTMLElement).style.width) / 100
  );

/**
 * The half of a star a pointer would press.
 *
 * The `<label>` rather than the radio inside it: the input is a 1px box clipped
 * to nothing, which is what makes it invisible and also what makes it
 * unclickable — the browser routes a press on the label to it, and so does a
 * reader. The keyboard reaches the radios directly and needs none of this.
 */
const half = (container: Element, index: number) =>
  container.querySelectorAll('.mp-rating__star label')[index] as HTMLElement;

describe('MPRating', () => {
  it('is a radio group of real inputs, one per choosable score', async () => {
    const screen = await render(<MPRating />);

    await expect.element(screen.getByRole('radiogroup', { name: 'Rating' })).toBeInTheDocument();
    expect(screen.container.querySelectorAll('input[type="radio"]')).toHaveLength(5);
  });

  it('names every score rather than leaving five unlabelled radios', async () => {
    const screen = await render(<MPRating />);

    await expect.element(screen.getByRole('radio', { name: '3 out of 5' })).toBeInTheDocument();
  });

  it('takes a score when a star is pressed', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<MPRating onValueChange={onValueChange} />);

    await userEvent.click(half(screen.container, 3));

    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(fills(screen.container)).toEqual([1, 1, 1, 1, 0]);
  });

  it('leaves a controlled rating where the caller put it', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<MPRating value={2} onValueChange={onValueChange} />);

    await userEvent.click(half(screen.container, 3));

    expect(onValueChange).toHaveBeenCalledWith(4);
    // The value, not the drawing: the pointer is still resting on the fourth
    // star, and what the row shows while that is true is what the pointer is
    // promising rather than what has been chosen.
    expect(screen.container.querySelector('input:checked')).toHaveAttribute('value', '2');
  });

  it('clears back to nothing when the score already chosen is chosen again', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<MPRating defaultValue={3} onValueChange={onValueChange} />);

    await userEvent.click(half(screen.container, 2));

    expect(onValueChange).toHaveBeenCalledWith(0);
    expect(screen.container.querySelector('input:checked')).toBeNull();
  });

  it('keeps the score when clearing is turned off', async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <MPRating defaultValue={3} clearable={false} onValueChange={onValueChange} />
    );

    await userEvent.click(half(screen.container, 2));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(fills(screen.container)).toEqual([1, 1, 1, 0, 0]);
  });

  it('offers half a star at a time when it is asked to', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<MPRating precision={0.5} onValueChange={onValueChange} />);

    expect(screen.container.querySelectorAll('input[type="radio"]')).toHaveLength(10);

    // Two halves per star, so the fifth label is the first half of the third.
    await userEvent.click(half(screen.container, 4));

    expect(onValueChange).toHaveBeenCalledWith(2.5);
    expect(fills(screen.container)).toEqual([1, 1, 0.5, 0, 0]);
  });

  it('draws a fraction it was handed at every precision', async () => {
    // An average is not a choice: rounding 4.3 to the nearest half would be
    // reporting a different number from the one the component was given.
    const screen = await render(<MPRating value={4.3} readOnly />);
    const drawn = fills(screen.container);

    expect(drawn.slice(0, 4)).toEqual([1, 1, 1, 1]);
    expect(drawn[4]).toBeCloseTo(0.3, 5);
  });

  it('falls back to whole stars for a precision that is not a fraction of one', async () => {
    const screen = await render(<MPRating precision={0} />);

    expect(screen.container.querySelectorAll('input[type="radio"]')).toHaveLength(5);
  });

  it('never offers a score past the last star, whatever the precision', async () => {
    for (const precision of [0.3, 0.4, 0.7]) {
      const screen = await render(<MPRating precision={precision} />);
      const scores = Array.from(
        screen.container.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
        (input) => Number(input.value)
      );

      // Every star is cut into the same whole number of parts, so each one ends
      // on its own number and the row ends on `count`.
      expect(scores).toEqual(expect.arrayContaining([1, 2, 3, 4, 5]));
      expect(Math.max(...scores)).toBe(5);
      await screen.unmount();
    }
  });

  it('says nothing is rated for a score that is not a number', async () => {
    // An average of no reviews is `0 / 0`.
    const screen = await render(<MPRating value={NaN} readOnly />);

    expect(screen.getByRole('img').element()).toHaveAttribute('aria-label', 'Not rated');
    expect(fills(screen.container)).toEqual([0, 0, 0, 0, 0]);
  });

  it('draws one star for a count that is not a number of stars', async () => {
    const screen = await render(<MPRating count={Infinity} />);

    expect(stars(screen.container)).toHaveLength(1);
  });

  it('takes as many stars as it was asked for', async () => {
    const screen = await render(<MPRating count={3} defaultValue={2} />);

    expect(stars(screen.container)).toHaveLength(3);
    await expect.element(screen.getByRole('radio', { name: '2 out of 3' })).toBeInTheDocument();
  });

  it('is one image with a sentence for a name once it is read only', async () => {
    // Twenty focusable radios on a page that was only reporting a number is
    // twenty tab stops nobody asked for.
    const screen = await render(<MPRating value={4} readOnly />);

    await expect.element(screen.getByRole('img', { name: '4 out of 5' })).toBeInTheDocument();
    expect(screen.container.querySelectorAll('input')).toHaveLength(0);
  });

  it('says so when nothing has been chosen', async () => {
    const screen = await render(<MPRating readOnly />);

    await expect.element(screen.getByRole('img', { name: 'Not rated' })).toBeInTheDocument();
  });

  it('keeps its colour while it is read only', async () => {
    // The one `readOnly` in the library that does not drain the saturation: a
    // row of grey stars would say the score itself was unavailable.
    const screen = await render(
      <div>
        <MPRating value={3} className="live" />
        <MPRating value={3} readOnly className="frozen" />
      </div>
    );
    const filled = (selector: string) =>
      getComputedStyle(screen.container.querySelector(`${selector} [aria-hidden="true"] > span`)!)
        .color;

    expect(filled('.frozen')).toBe(filled('.live'));
  });

  it('drops the accent while it is unavailable', async () => {
    const screen = await render(
      <div>
        <MPRating value={3} className="live" />
        <MPRating value={3} disabled className="off" />
      </div>
    );
    const filled = (selector: string) =>
      getComputedStyle(screen.container.querySelector(`${selector} [aria-hidden="true"] > span`)!)
        .color;

    expect(filled('.off')).not.toBe(filled('.live'));
    for (const input of screen.container.querySelectorAll('.off input')) {
      expect(input).toBeDisabled();
    }
  });

  it('carries its value into a form submission', async () => {
    const screen = await render(
      <form>
        <MPRating name="score" defaultValue={4} />
      </form>
    );
    const form = screen.container.querySelector('form')!;

    expect(new FormData(form).get('score')).toBe('4');
  });

  it('says it in the language it was given', async () => {
    const screen = await render(<MPRating value={3} readOnly locale="ko" />);

    await expect.element(screen.getByRole('img', { name: '5점 만점에 3점' })).toBeInTheDocument();
  });

  it('takes a caller’s word over the translation', async () => {
    const screen = await render(<MPRating locale="ko" labels={{ label: 'How was it?' }} />);

    await expect
      .element(screen.getByRole('radiogroup', { name: 'How was it?' }))
      .toBeInTheDocument();
    // The rest of the namespace stays Korean rather than falling back to English.
    await expect.element(screen.getByRole('radio', { name: '5점 만점에 2점' })).toBeInTheDocument();
  });

  it('draws one star at the size the rung asks for', async () => {
    const screen = await render(<MPRating size="xl" />);

    expect(stars(screen.container)[0].getBoundingClientRect().height).toBe(36);
  });

  it('publishes the rung it was drawn at', async () => {
    const screen = await render(<MPRating size="sm" id="score" />);
    const root = screen.container.querySelector('.mp-rating')!;

    expect(root).toHaveAttribute('data-mp-size', 'sm');
    expect(root).toHaveAttribute('id', 'score');
  });

  describe('the fill', () => {
    it('travels to the score rather than jumping to it', async () => {
      // The colour under the clip has eased since this component was written
      // and the width it was clipped to did not, so the one thing that says
      // what the score *is* arrived in a single frame while the thing that says
      // nothing took 200ms.
      //
      // `short2` and not the usual `short4`: a rating follows a pointer
      // sweeping across it, and at 200ms per star the fill would be a step
      // behind the cursor for the whole of the sweep.
      const screen = await render(<MPRating value={3} readOnly />);
      const fill = screen.container.querySelector('.mp-rating__fill') as HTMLElement;

      expect(getComputedStyle(fill).transitionProperty).toBe('width');
      expect(getComputedStyle(fill).transitionDuration).toBe('0.1s');
    });
  });

  describe('structuredData', () => {
    it('publishes nothing unless it is asked to', async () => {
      const screen = await render(<MPRating value={4.3} readOnly />);

      expect(screen.container.querySelector('[itemtype]')).toBeNull();
    });

    it('publishes the score, the ceiling and the floor', async () => {
      const screen = await render(
        <MPRating value={4.3} readOnly structuredData itemProp="aggregateRating" />
      );
      const root = screen.container.querySelector('.mp-rating')!;

      expect(root).toHaveAttribute('itemtype', 'https://schema.org/Rating');
      // The relationship is the page's to name, not this component's.
      expect(root).toHaveAttribute('itemprop', 'aggregateRating');

      const value = (name: string) =>
        root.querySelector(`[itemprop="${name}"]`)!.getAttribute('content');

      expect(value('ratingValue')).toBe('4.3');
      expect(value('bestRating')).toBe('5');
      // Written out rather than left to default to 1: this control's floor is
      // nought, and "1 out of 5" means something else on a scale that starts
      // at 1.
      expect(value('worstRating')).toBe('0');
    });

    it('says nothing about a score nobody has chosen yet', async () => {
      // A control somebody is still using is not a fact about anything, and
      // marking an empty one up as a rating of nought tells a crawler something
      // untrue about the page.
      const screen = await render(<MPRating structuredData />);

      expect(screen.container.querySelector('[itemtype]')).toBeNull();
    });

    it('publishes the ceiling it was actually given', async () => {
      const screen = await render(<MPRating value={7} count={10} readOnly structuredData />);
      const root = screen.container.querySelector('.mp-rating')!;

      expect(root.querySelector('[itemprop="bestRating"]')).toHaveAttribute('content', '10');
      expect(root.querySelector('[itemprop="ratingValue"]')).toHaveAttribute('content', '7');
    });
  });
});
