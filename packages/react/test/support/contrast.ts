/**
 * The contrast between two colours, as the browser paints them.
 *
 * Painted rather than parsed: the library's colours are `oklch()` and
 * `color-mix()`, each engine serialises those its own way, and what a reader has
 * to tell apart is the pixels. The ground is painted first, so a translucent ink is
 * measured on the ground it sits on.
 */
export function contrast(ink: string, ground: string): number {
  const canvas = document.createElement('canvas');

  canvas.width = 1;
  canvas.height = 1;

  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const luminance = (...layers: string[]) => {
    context.clearRect(0, 0, 1, 1);

    for (const layer of layers) {
      context.fillStyle = layer;
      context.fillRect(0, 0, 1, 1);
    }

    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((channel) => {
      const value = channel / 255;

      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [low, high] = [luminance(ground, ink), luminance(ground)].sort((a, b) => a - b);

  return (high + 0.05) / (low + 0.05);
}
