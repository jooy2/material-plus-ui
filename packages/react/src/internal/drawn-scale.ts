/**
 * How large an element is drawn, against how large it is laid out.
 *
 * `getBoundingClientRect` and a pointer's `clientX` are in the pixels of the
 * screen, after every transform. A scroll offset, a `width` and the coordinates
 * of an `<svg>` are in the pixels of the layout, before any. The two are the same
 * until something above the element is scaled — a dialog on its way in, an
 * `MPMockup`, a canvas a page zooms — and a distance measured in one and spent in
 * the other is then out by the scale.
 */

export interface DrawnScale {
  x: number;
  y: number;
}

function ratio(drawn: number, laid: number): number {
  // `offsetWidth` is rounded, so a box 100.4 wide reads as 100 with nothing
  // scaling it. Half a pixel is that rounding and not a scale.
  return laid <= 0 || drawn <= 0 || Math.abs(drawn - laid) <= 0.5 ? 1 : drawn / laid;
}

/** Divide a distance on the screen by this to have it in the element's layout. */
export function drawnScale(element: HTMLElement, box = element.getBoundingClientRect()) {
  return {
    x: ratio(box.width, element.offsetWidth),
    y: ratio(box.height, element.offsetHeight)
  } satisfies DrawnScale;
}

/** An element's own size, to the fraction, whatever is scaling it. */
export function laidOutSize(element: HTMLElement): { width: number; height: number } {
  const box = element.getBoundingClientRect();
  const scale = drawnScale(element, box);

  return { width: box.width / scale.x, height: box.height / scale.y };
}

/** Where a pointer is inside an element, from its top left corner, in its layout. */
export function pointIn(
  element: HTMLElement,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const box = element.getBoundingClientRect();
  const scale = drawnScale(element, box);

  return { x: (clientX - box.left) / scale.x, y: (clientY - box.top) / scale.y };
}
