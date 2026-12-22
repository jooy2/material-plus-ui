import { describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { render } from 'vitest-browser-react';
import { MPDialog, MPHeatmapChart, MPLineChart, MPPieChart } from 'material-plus-ui';

const plot = () => document.querySelector('.mp-chart__plot') as HTMLElement;
const reading = () => document.querySelector('.mp-chart__tooltip');
const press = (key: string) =>
  plot().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

const CHARTS: [string, ReactElement][] = [
  ['MPLineChart', <MPLineChart key="0" series={[{ name: 'A', data: [1, 2, 3] }]} />],
  ['MPHeatmapChart', <MPHeatmapChart key="0" series={[{ name: 'A', data: [1, 2, 3] }]} />],
  ['MPPieChart', <MPPieChart key="0" data={[1, 2, 3]} />]
];

/** Escape undoes the last thing the reader did, which is the reading first. */
describe('Escape on a chart in a dialog', () => {
  it.each(CHARTS)('closes the reading of %s, and then the dialog', async (_, chart) => {
    const onOpenChange = vi.fn();

    await render(
      <MPDialog defaultOpen title="Signups" onOpenChange={onOpenChange}>
        {chart}
      </MPDialog>
    );
    await expect.poll(() => document.querySelector('.mp-chart svg')).not.toBeNull();

    plot().focus();
    press('ArrowRight');
    await expect.poll(reading).not.toBeNull();

    press('Escape');
    await expect.poll(reading).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();

    press('Escape');
    await expect.poll(() => onOpenChange.mock.calls.at(-1)?.[0]).toBe(false);
  });
});
