import { describe, expect, it, vi } from 'vitest';
import { createRef, type ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import {
  MPAnchor,
  MPDataTable,
  MPHeatmapChart,
  MPLineChart,
  MPMockup,
  MPPanes,
  MPPane,
  MPPieChart,
  MPScrollZone,
  MPSidebar
} from 'material-plus-ui';

/**
 * A component inside something drawn smaller than it is laid out: an `MPMockup`,
 * a dialog on its way in, a page zoomed with a transform.
 *
 * The browser reports a pointer and a `getBoundingClientRect` in the pixels of
 * the screen, and takes a scroll offset and a width in the pixels of the layout.
 * Mixed, every distance is out by the scale.
 */
const Half = ({ children, width = 600 }: { children: ReactNode; width?: number }) => (
  <div style={{ width, transform: 'scale(0.5)', transformOrigin: '0 0' }}>{children}</div>
);

const pointer = (type: string, target: Element, x: number, y: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      pointerType: 'mouse',
      clientX: x,
      clientY: y
    })
  );

/** Presses the middle of a handle and moves it, in the pixels of the screen. */
function drag(handle: Element, dx: number, release = true) {
  const box = handle.getBoundingClientRect();
  const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];

  pointer('pointerdown', handle, x, y);
  pointer('pointermove', handle, x + dx, y);

  if (release) {
    pointer('pointerup', handle, x + dx, y);
  }
}

describe('drawn at half its size', () => {
  it('an MPScrollZone goes on by a whole item', async () => {
    const screen = await render(
      <Half width={300}>
        <MPScrollZone mode="item">
          {['One', 'Two', 'Three', 'Four', 'Five'].map((name) => (
            <div key={name} style={{ width: 200, height: 60 }}>
              {name}
            </div>
          ))}
        </MPScrollZone>
      </Half>
    );
    const scroller = screen.container.querySelector<HTMLElement>('.mp-scroll-zone__scroller')!;
    const items = [...screen.container.querySelectorAll<HTMLElement>('.mp-scroll-zone__track > *')];
    const pitch = items[1].offsetLeft - items[0].offsetLeft;

    scroller.style.scrollBehavior = 'auto';
    await expect.poll(() => screen.container.querySelectorAll('button').length).toBeGreaterThan(0);

    const next = [...screen.container.querySelectorAll('button')].at(-1)!;

    next.click();
    await expect.poll(() => Math.round(scroller.scrollLeft)).toBe(pitch);
  });

  it('an MPScrollZone keeps up with the pointer that drags it', async () => {
    const screen = await render(
      <Half width={300}>
        <MPScrollZone drag>
          <div style={{ width: 1200, height: 60 }}>Strip</div>
        </MPScrollZone>
      </Half>
    );
    const scroller = screen.container.querySelector<HTMLElement>('.mp-scroll-zone__scroller')!;

    drag(scroller, -40);
    await expect.poll(() => Math.round(scroller.scrollLeft)).toBe(80);
  });

  it('an MPPanes opens at the size it was given and follows the pointer', async () => {
    const onResizeEnd = vi.fn();
    const screen = await render(
      <Half>
        <div style={{ height: 200 }}>
          <MPPanes onResizeEnd={onResizeEnd}>
            <MPPane defaultSize="200px">One</MPPane>
            <MPPane>Two</MPPane>
          </MPPanes>
        </div>
      </Half>
    );
    const first = () => screen.container.querySelector<HTMLElement>('.mp-pane')!.offsetWidth;

    await expect.poll(first).toBe(200);
    drag(screen.getByRole('separator').element(), 50);
    await expect.poll(first).toBe(300);
  });

  it('an MPMockup fills the box it was given', async () => {
    const screen = await render(
      <Half width={400}>
        <MPMockup device="mobile">Screen</MPMockup>
      </Half>
    );
    const box = screen.container.querySelector<HTMLElement>('.mp-mockup__frame')!;
    const width = () => Math.round(box.getBoundingClientRect().width);

    // Four hundred, halved.
    await expect.poll(width).toBe(200);
  });

  it('an MPSidebar’s edge stays under the pointer', async () => {
    const onResizeEnd = vi.fn();
    const screen = await render(
      <Half>
        <MPSidebar
          label="Files"
          resizable
          width={240}
          collapseBelow="none"
          onResizeEnd={onResizeEnd}
        >
          Rows
        </MPSidebar>
      </Half>
    );

    drag(screen.getByRole('separator').element(), 20);
    expect(onResizeEnd).toHaveBeenCalledWith(280);
  });

  it('a column of an MPDataTable is as wide as it was dragged', async () => {
    const screen = await render(
      <Half>
        <MPDataTable
          headers={[
            { key: 'name', label: 'Name', width: 200 },
            { key: 'note', label: 'Note', width: 200 }
          ]}
          items={[{ name: 'Ada', note: 'First' }]}
          resizable
        />
      </Half>
    );
    const column = () => screen.container.querySelector<HTMLElement>('col')!.style.width;

    expect(column()).toBe('200px');
    drag(screen.container.querySelector('.mp-data-table__resize')!, 30, false);
    await expect.poll(column).toBe('260px');
    pointer('pointerup', screen.container.querySelector('.mp-data-table__resize')!, 0, 0);
  });

  it('an MPAnchor scrolls a panel to the heading it names', async () => {
    const panel = createRef<HTMLDivElement>();
    const screen = await render(
      <Half>
        <div
          data-testid="panel"
          ref={panel}
          style={{ height: 200, overflow: 'auto', scrollBehavior: 'auto' }}
        >
          <div style={{ height: 500 }} />
          <h2 id="second" style={{ margin: 0, height: 40 }}>
            Second
          </h2>
          <div style={{ height: 900 }} />
        </div>
        <MPAnchor items={[{ href: '#second', label: 'Second' }]} container={panel} offset={0} />
      </Half>
    );

    (screen.getByRole('link', { name: 'Second' }).element() as HTMLElement).click();
    await expect.poll(() => Math.round(screen.getByTestId('panel').element().scrollTop)).toBe(500);
  });

  const reading = () => document.querySelector('.mp-chart__tooltip')?.textContent ?? '';
  const plot = () => document.querySelector<HTMLElement>('.mp-chart__plot')!;

  it('an MPLineChart and an MPHeatmapChart read the column under the pointer', async () => {
    const categories = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const series = [{ name: 'Sessions', data: [1, 2, 3, 4, 5] }];

    for (const chart of [
      <MPLineChart key="0" categories={categories} series={series} />,
      <MPHeatmapChart key="1" categories={categories} series={series} />
    ]) {
      const screen = await render(<Half>{chart}</Half>);

      await expect.poll(() => document.querySelector('.mp-chart svg')).not.toBeNull();

      const box = plot().getBoundingClientRect();

      pointer('pointermove', plot(), box.right - 6, box.top + box.height / 2);
      await expect.poll(reading).toContain('Fri');
      await screen.unmount();
    }
  });

  it('an MPPieChart reads the slice under the pointer', async () => {
    await render(
      <Half>
        <MPPieChart
          data={[
            { x: 'East', y: 1 },
            { x: 'West', y: 1 }
          ]}
        />
      </Half>
    );
    await expect.poll(() => document.querySelector('.mp-chart svg path')).not.toBeNull();

    const box = plot().getBoundingClientRect();

    // Clockwise from the top, so the second half is the one on the left.
    pointer('pointermove', plot(), box.left + box.width / 2 - 30, box.top + box.height / 2);
    await expect.poll(reading).toContain('West');
  });
});
