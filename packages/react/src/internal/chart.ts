import type * as React from 'react';
import { dateTimeFormatter, numberFormatter } from './intl';
import type {
  MPChartCategory,
  MPChartCurve,
  MPChartDatum,
  MPChartSeries,
  MPChartTickLabels,
  MPChartValueLabels,
  MPColor,
  MPSize
} from '../types';

/**
 * The arithmetic and the vocabulary the charts share.
 *
 * Nothing in here draws anything and nothing in here is a class name. It is the
 * palette a series is handed, the numbers a value is written as, and — as the
 * plotted charts arrive — the scales and the ticks under them. Kept apart for
 * the reason `internal/data-table.ts` is: a component whose interesting fifty
 * lines are buried in machinery is a component nobody can read.
 */

/**
 * How many colours a chart can hand out before it starts repeating.
 *
 * Eight, and a chart that reaches the ninth should not have: a ninth hue is
 * indistinguishable from one of the first eight under colour-vision deficiency
 * whichever one is chosen. Fold the tail into one "other" series, or draw a
 * second chart.
 */
export const CHART_SLOTS = 8;

const ACCENTS = new Set<string>(['primary', 'secondary', 'tertiary', 'error']);

/**
 * What colour a mark is, in the fixed order the palette is handed out in.
 *
 * `index` is the series' place in the array it was passed in, **not** its place
 * among the ones currently visible. That is the whole point: filtering a legend
 * must not repaint the survivors, because a reader who learned that Europe is
 * blue has learned something a re-render is not allowed to take back.
 *
 * A series that names its own colour gets it. An `MPColor` resolves to that
 * accent role; anything else is passed through as CSS, so a brand hex or a
 * custom property of the caller's both work.
 */
export function seriesColor(index: number, explicit?: string): string {
  if (explicit) {
    return ACCENTS.has(explicit) ? `var(--_mp-color-${explicit as MPColor})` : explicit;
  }

  return `var(--_mp-chart-${(index % CHART_SLOTS) + 1})`;
}

/** Where a figure stops being read and starts being counted. */
export const COMPACT_FROM = 10_000;

/*
 * The two option objects below are module constants rather than literals at the
 * call site, and that is what makes the cache in `internal/intl.ts` worth having
 * here: the key is built from `JSON.stringify`, so a fresh literal would still
 * hit, but a constant means the string is the same object's spelling every time
 * and the axis is not allocating a record per tick on the way to finding out.
 */
const COMPACT: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };

const SHORT_DAY: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };

/** A share, as a whole percentage. See `formatShare`. */
const SHARE: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };

/**
 * A number as the reader should see it, compacted once it stops being readable
 * in full.
 *
 * Four digits stay and five do not. `1,284` is a figure anybody takes in at a
 * glance, and `1.3K` has thrown away two of them to save two characters; at
 * `12,900` the digits have stopped being read and started being counted, so
 * `12.9K` loses nothing. Past that it is the only honest picture: nobody
 * compares `1,284,003` with `1,911,220` by reading them, and `1.3M` against
 * `1.9M` is what they were going to conclude anyway.
 *
 * `format` overrides all of it, because a caller who has said
 * `{ style: 'currency', currency: 'USD' }` has said what they want and a
 * component that compacted it anyway would be arguing.
 */
export function formatStatistic(
  value: number,
  locale: string | undefined,
  format: Intl.NumberFormatOptions | undefined,
  compact: boolean
): string {
  if (!Number.isFinite(value)) {
    return '';
  }

  if (format) {
    return numberFormatter(locale, format).format(value);
  }

  if (compact && Math.abs(value) >= COMPACT_FROM) {
    return numberFormatter(locale, COMPACT).format(value);
  }

  return numberFormatter(locale).format(value);
}

/**
 * A share of a whole, as a percentage.
 *
 * Whole percentages, because a percent stack is read as a composition rather
 * than measured: "about a third" is the answer it is being asked for, and
 * `33.4%` on an axis is three characters spent on a digit nobody uses. A share
 * under a percent is written as the `<1%` it rounds to rather than as the `0%`
 * it is not — a slice that is there has to read as there.
 */
export function formatShare(share: number, locale: string | undefined): string {
  if (!Number.isFinite(share)) {
    return '';
  }

  if (share > 0 && share < 0.005) {
    return `<${numberFormatter(locale, SHARE).format(0.01)}`;
  }

  return numberFormatter(locale, SHARE).format(share);
}

/** Which way a figure has moved, and whether that is the good direction. */
export interface MPStatisticDelta {
  /** The change, in the value's own units. */
  absolute: number;
  /** And as a share of where it started. `null` when it started at nothing. */
  percent: number | null;
  /** `0` when it has not moved at all, which is a third state rather than "up". */
  direction: -1 | 0 | 1;
  /** Whether the direction is the one the caller says is good. */
  good: boolean;
}

/**
 * The move from one figure to another.
 *
 * A percentage of zero is `null` rather than `Infinity` or `100%`. Something
 * that was nothing and is now something has not grown by an amount — it has
 * started — and every one of the numbers that could be printed there is a lie a
 * reader would take at face value.
 */
export function deltaOf(
  value: number,
  previous: number,
  betterWhen: 'up' | 'down'
): MPStatisticDelta {
  const absolute = value - previous;
  const direction = absolute > 0 ? 1 : absolute < 0 ? -1 : 0;

  return {
    absolute,
    percent: previous === 0 ? null : (absolute / Math.abs(previous)) * 100,
    direction,
    // Flat is neither good nor bad, and painting it green would be a claim.
    good: direction === 0 ? false : (direction === 1) === (betterWhen === 'up')
  };
}

/* ------------------------------------------------------------------- shapes */

/**
 * A point in **plot pixels**, or `null` where the series has a gap.
 *
 * Deliberately not `MPChartPoint`, which is the caller's datum. Everything past
 * this line works in pixels: a builder that could still see a value would be a
 * builder that has to know which way round the axes are.
 */
export type PlotPoint = { x: number; y: number } | null;

/**
 * The cubic segments of a monotone interpolation.
 *
 * Fritsch–Carlson: the tangent at each point is the harmonic mean of the slopes
 * either side of it, clamped to zero wherever the two disagree in sign. That
 * clamp is the whole of it — it is why a run of rising values never dips on its
 * way up, and why the lowest number in the data is the lowest point on screen.
 * A plain cubic spline through the same points overshoots both, and a chart that
 * invents a dip is a chart that has reported one.
 */
function monotoneSegments(points: readonly { x: number; y: number }[]): string {
  const n = points.length;
  const slopes: number[] = [];

  for (let i = 0; i < n - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;

    slopes.push(dx === 0 ? 0 : (points[i + 1].y - points[i].y) / dx);
  }

  const tangents: number[] = [slopes[0] ?? 0];

  for (let i = 1; i < n - 1; i += 1) {
    const before = slopes[i - 1];
    const after = slopes[i];

    tangents.push(before * after <= 0 ? 0 : (2 * before * after) / (before + after));
  }

  tangents.push(slopes[n - 2] ?? 0);

  const out: string[] = [];

  for (let i = 0; i < n - 1; i += 1) {
    const dx = (points[i + 1].x - points[i].x) / 3;

    out.push(
      `C${points[i].x + dx} ${points[i].y + tangents[i] * dx}` +
        ` ${points[i + 1].x - dx} ${points[i + 1].y - tangents[i + 1] * dx}` +
        ` ${points[i + 1].x} ${points[i + 1].y}`
    );
  }

  return out.join('');
}

/** One unbroken run of points, as a path. */
function runPath(run: readonly { x: number; y: number }[], curve: MPChartCurve): string {
  if (run.length === 0) {
    return '';
  }

  if (run.length === 1) {
    // A lone point between two gaps has no line to be part of. A zero-length
    // stroke is what it is, and a round cap draws that as the dot it should be.
    return `M${run[0].x} ${run[0].y}h0`;
  }

  const head = `M${run[0].x} ${run[0].y}`;

  if (curve === 'smooth') {
    return head + monotoneSegments(run);
  }

  const rest: string[] = [];

  for (let i = 1; i < run.length; i += 1) {
    if (curve === 'step') {
      // The step turns halfway between the two, rather than at either — a step
      // that turned at the new point would draw the old value as lasting until
      // the new one, and turning at the old one draws the opposite lie.
      const middle = (run[i - 1].x + run[i].x) / 2;

      rest.push(`H${middle}V${run[i].y}H${run[i].x}`);
    } else {
      rest.push(`L${run[i].x} ${run[i].y}`);
    }
  }

  return head + rest.join('');
}

/** Every unbroken run in a series, split at the gaps. */
function runsOf(points: readonly PlotPoint[]): { x: number; y: number }[][] {
  const runs: { x: number; y: number }[][] = [];
  let run: { x: number; y: number }[] = [];

  for (const point of points) {
    if (point === null) {
      if (run.length > 0) {
        runs.push(run);
      }

      run = [];
    } else {
      run.push(point);
    }
  }

  if (run.length > 0) {
    runs.push(run);
  }

  return runs;
}

/**
 * A series as one `d`, broken wherever it has a gap.
 *
 * The break is the point. A `null` is a month nothing was measured in, and a
 * path that joined the two sides of it would draw a straight line through a
 * value nobody has — which is the one thing a reader would never guess was
 * invented, because it looks exactly like data.
 */
export function linePath(points: readonly PlotPoint[], curve: MPChartCurve): string {
  return runsOf(points)
    .map((run) => runPath(run, curve))
    .join('');
}

/**
 * The straight runs that cross a series' gaps, and nothing else.
 *
 * Drawn **beside** `linePath` rather than instead of it, and drawn dashed. A
 * caller who has asked for the gaps to be joined has said a missing reading
 * should not break the line; they have not said the chart may report a value
 * nobody measured. A dashed straight run between the two real points says both
 * things at once — here is the shape you asked for, and this part of it is a
 * guess.
 *
 * Straight whatever the curve is, for the same reason: a smoothed bridge claims
 * to know how the value moved while it was not being watched.
 */
export function bridgePath(points: readonly PlotPoint[]): string {
  const out: string[] = [];
  let last: { x: number; y: number } | null = null;
  let gapped = false;

  for (const point of points) {
    if (point === null) {
      gapped = last !== null;

      continue;
    }

    if (last !== null && gapped) {
      out.push(`M${last.x} ${last.y}L${point.x} ${point.y}`);
    }

    last = point;
    gapped = false;
  }

  return out.join('');
}

/** The dash the bridges are drawn in, as a multiple of the stroke's width. */
export const BRIDGE_DASH = 3;

/** Every point a series has, with the gaps dropped rather than kept as holes. */
export function withoutGaps(points: readonly PlotPoint[]): PlotPoint[] {
  return points.filter((point) => point !== null);
}

/**
 * The ribbon between two runs of points.
 *
 * Built run by run, so a gap is a gap in the fill as well — and a gap in
 * *either* edge is a gap in the band, because a ribbon with only one side is
 * not a shape. An area that closed across a missing month would fill in a value
 * that was never measured: the same lie the bridged line tells, painted over a
 * larger part of the chart.
 *
 * The underside is drawn with the **same** curve and its opening `M` turned
 * into an `L`. Both halves matter: a smoothed top over a straight bottom
 * disagrees with itself about where the band is between two points, and a
 * second `moveto` inside the path lifts the pen and leaves the fill with no
 * side.
 */
export function bandPath(
  top: readonly PlotPoint[],
  bottom: readonly PlotPoint[],
  curve: MPChartCurve
): string {
  const out: string[] = [];
  let upper: { x: number; y: number }[] = [];
  let lower: { x: number; y: number }[] = [];

  const close = () => {
    if (upper.length > 0) {
      out.push(
        `${runPath(upper, curve)}${runPath([...lower].reverse(), curve).replace(/^M/, 'L')}Z`
      );
    }

    upper = [];
    lower = [];
  };

  top.forEach((point, at) => {
    const under = bottom[at];

    if (point === null || under === null || under === undefined) {
      close();

      return;
    }

    upper.push(point);
    lower.push(under);
  });

  close();

  return out.join('');
}

/**
 * The same path closed down to a flat baseline, for an area standing on the
 * axis rather than on another band.
 */
export function areaPath(
  points: readonly PlotPoint[],
  baseline: number,
  curve: MPChartCurve
): string {
  return bandPath(
    points,
    points.map((point) => (point === null ? null : { x: point.x, y: baseline })),
    curve
  );
}

/**
 * Which edge of a bar is its data end — the one the value is at.
 *
 * `none` is the inner segment of a stack, whose two faces are both boundaries
 * between shares rather than the end of anything, and so are both left square.
 *
 * `both` is a **span**: a stretch with two ends, neither of which is more the
 * value than the other. A bar grows from a baseline and has one data end; a
 * timeline's bar has no baseline at all.
 */
export type BarEnd = 'top' | 'bottom' | 'left' | 'right' | 'none' | 'both';

/**
 * A rectangle with the two corners at its **data end** cut off.
 *
 * Rounded at the end and square at the baseline, and that is not a stylistic
 * split. A bar rounded where it meets the axis has lost the exact point it
 * starts from, and a row of them turns the baseline into a scalloped edge. The
 * end is where the value is, and that is the end worth softening.
 *
 * Which end that is comes from the caller rather than from the geometry,
 * because it is the *sign* and the orientation together that decide: a negative
 * bar hangs below the axis and a horizontal one grows sideways, and in both the
 * corners to soften are the ones furthest from zero.
 *
 * The radius shrinks to fit rather than clipping, so a bar two pixels tall is a
 * bar and not a dome.
 */
export function barPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  end: BarEnd
): string {
  const w = Math.abs(width);
  const h = Math.abs(height);

  if (w === 0 || h === 0) {
    return '';
  }

  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const all = end === 'both';
  const round = {
    tl: all || end === 'top' || end === 'left' ? r : 0,
    tr: all || end === 'top' || end === 'right' ? r : 0,
    br: all || end === 'bottom' || end === 'right' ? r : 0,
    bl: all || end === 'bottom' || end === 'left' ? r : 0
  };

  // Clockwise from the top-left corner, in relative commands, with an arc
  // emitted only where there is one — so the number of arcs in the `d` is the
  // number of corners actually softened.
  const arc = (size: number, dx: number, dy: number) =>
    size > 0 ? `a${size} ${size} 0 0 1 ${dx} ${dy}` : '';

  return (
    `M${x + round.tl} ${y}` +
    `h${w - round.tl - round.tr}` +
    arc(round.tr, round.tr, round.tr) +
    `v${h - round.tr - round.br}` +
    arc(round.br, -round.br, round.br) +
    `h${-(w - round.bl - round.br)}` +
    arc(round.bl, -round.bl, -round.bl) +
    `v${-(h - round.tl - round.bl)}` +
    arc(round.tl, round.tl, -round.tl) +
    'Z'
  );
}

/* -------------------------------------------------------------------- scale */

/** The lowest and highest a series reaches, with the caller's overrides applied. */
export function extentOf(
  values: readonly (number | null)[],
  min?: number,
  max?: number
): { min: number; max: number } {
  const real = bounds(
    values.filter((value): value is number => value !== null && Number.isFinite(value))
  );
  const low = min ?? real?.min ?? 0;
  const high = max ?? real?.max ?? 0;

  // A flat series has no extent, and dividing by nothing would put every point
  // on the same pixel or on none. One unit of room draws it as the flat line it
  // is, halfway up.
  return low === high ? { min: low - 0.5, max: high + 0.5 } : { min: low, max: high };
}

/**
 * An extent opened out to hold the places a caller has marked.
 *
 * A target line above everything measured is the case this exists for: cropped
 * out of the scale it is a line the reader cannot see, which is the one thing a
 * target must never be. A band counts both of its ends.
 *
 * `null` in and nothing marked is still `null` — a chart with no data and one
 * reference is a chart of a line, and there is no picture to draw.
 */
export function withReferences(
  extent: { min: number; max: number } | null,
  references: readonly { value: number | Date; to?: number | Date }[] | undefined
): { min: number; max: number } | null {
  const marks = (references ?? [])
    .flatMap((one) => [toNumber(one.value), one.to === undefined ? null : toNumber(one.to)])
    .filter((value): value is number => value !== null);

  if (marks.length === 0 || extent === null) {
    return extent;
  }

  return {
    min: Math.min(extent.min, ...marks),
    max: Math.max(extent.max, ...marks)
  };
}

/**
 * The lowest and highest a set of series reaches.
 *
 * Stacked is a different question rather than a variation on the same one: what
 * a stacked chart's axis has to hold is the tallest *column*, and the tallest
 * column is not made of the largest values. Positives and negatives accumulate
 * separately, because a column of +8 and −3 is eleven units tall and reaches
 * from −3 to 8, not from 0 to 5.
 *
 * `null` when nothing was measured at all, which is a different answer from
 * `{ min: 0, max: 0 }` — one is an empty chart and the other is a chart of
 * zeroes.
 */
export function seriesExtent(
  values: readonly (readonly ChartValue[])[],
  stacked: boolean
): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;
  let seen = false;

  if (stacked) {
    const length = values.reduce((most, one) => Math.max(most, one.length), 0);

    for (let index = 0; index < length; index += 1) {
      let up = 0;
      let down = 0;

      for (const one of values) {
        const value = one[index]?.value;

        if (value === null || value === undefined) {
          continue;
        }

        seen = true;

        if (value >= 0) {
          up += value;
        } else {
          down += value;
        }
      }

      min = Math.min(min, down);
      max = Math.max(max, up);
    }
  } else {
    for (const one of values) {
      for (const { value } of one) {
        if (value === null) {
          continue;
        }

        seen = true;
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
  }

  return seen ? { min, max } : null;
}

/* -------------------------------------------------------------------- ticks */

/**
 * 1, 2, 5, 10 — the steps a reader can do arithmetic on without stopping.
 *
 * An axis exists to be measured against, and measuring against it means adding
 * the step up in your head. A gridline every 3,000 is a gridline nobody counts
 * from.
 */
function niceStep(rough: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const normalised = rough / magnitude;

  if (normalised <= 1) {
    return magnitude;
  }

  if (normalised <= 2) {
    return 2 * magnitude;
  }

  if (normalised <= 5) {
    return 5 * magnitude;
  }

  return 10 * magnitude;
}

/**
 * A step that lands on **both** ends of a range the caller pinned.
 *
 * When a scale is free to move, rounding its ends outward to a nice step is
 * what produces clean ticks. Where `min` and `max` are both given the ends
 * cannot move, so the step is what has to give — and a step that does not
 * divide the range leaves the top tick missing. On an axis pinned to 99.5 and
 * 100, the one number the reader came for is then the one not written down.
 *
 * So the family is widened by a half step — 2.5, 25, 250, the divisor every
 * quarter-scale needs — and searched for whichever divides the range exactly
 * and lands nearest the tick count asked for.
 */
function dividingStep(range: number, tickCount: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(range / Math.max(1, tickCount)));
  let best = niceStep(range / Math.max(1, tickCount));
  let closest = Infinity;

  for (const scale of [0.1, 1, 10]) {
    for (const unit of [1, 2, 2.5, 5]) {
      const step = unit * scale * magnitude;
      const count = range / step;
      const whole = Math.round(count);

      // The tolerance is a floating-point guard and not a fudge: `0.5 / 0.1` is
      // 4.999999999999999, and an exact test rejects the step that divides.
      if (whole < 1 || Math.abs(count - whole) > 1e-9) {
        continue;
      }

      const distance = Math.abs(whole - tickCount);

      if (distance < closest) {
        closest = distance;
        best = step;
      }
    }
  }

  return best;
}

/** A value axis: where it starts, where it ends, and what it ticks at. */
export interface ValueScale {
  min: number;
  max: number;
  ticks: number[];
  /** A value as a fraction of the plot — `0` at `min`, `1` at `max`. */
  fraction: (value: number) => number;
}

/**
 * The scale a value axis runs on, rounded out to numbers.
 *
 * Rounding **outward** is the part that matters. A maximum of 4,830 becomes
 * 5,000, so the top tick is a round number and the tallest mark stops short of
 * the ceiling; a scale whose last bar touches the frame reads as clipped even
 * when it is exactly right.
 *
 * Zero stays in range unless the caller says otherwise, because a bar's length
 * is proportional to its value only from a zero baseline. A line chart of a
 * quantity that never goes near zero is the case for passing `min` — and it is
 * a case the caller makes, not one the chart makes for them.
 *
 * `min` and `max` are the caller's, so they are read rather than trusted. A
 * `min` above its `max` is the two written the wrong way round, one that is not
 * a finite number is one that was not given, and an end pinned past everything
 * measured keeps its place while the other one opens a band beside it.
 */
export function valueScale(
  extent: { min: number; max: number } | null,
  options: {
    min?: number;
    max?: number;
    tickCount?: number;
    /** Keeps zero in range. Off for an axis the caller pinned. */
    includeZero?: boolean;
  } = {}
): ValueScale {
  const { tickCount = 5, includeZero = true } = options;

  const hasMin = Number.isFinite(options.min);
  const hasMax = Number.isFinite(options.max);
  const pinned = hasMin && hasMax;

  let low = hasMin ? (options.min as number) : (extent?.min ?? 0);
  let high = hasMax ? (options.max as number) : (extent?.max ?? 1);

  if (includeZero && !hasMin) {
    low = Math.min(low, 0);
  }

  if (includeZero && !hasMax) {
    high = Math.max(high, 0);
  }

  if (pinned && high < low) {
    [low, high] = [high, low];
  }

  // A flat series has no extent to divide by, and neither has one that lies past
  // the only end that was pinned. Open a band rather than dividing by zero and
  // drawing every mark off the top of the plot, and leave a pinned end alone.
  if (high <= low) {
    const bandAt = (value: number) => (Math.abs(value) > 0 ? Math.abs(value) * 0.5 : 1);

    if (hasMin && !hasMax) {
      high = low + bandAt(low);
    } else if (hasMax && !hasMin) {
      low = high - bandAt(high);
    } else {
      const pad = bandAt(high);

      low -= pad;
      high += pad;
    }
  }

  const step = pinned
    ? dividingStep(high - low, tickCount)
    : niceStep((high - low) / Math.max(1, tickCount));

  const start = hasMin ? low : Math.floor(low / step) * step;
  const end = hasMax ? high : Math.ceil(high / step) * step;
  const span = end - start || 1;

  const ticks: number[] = [];

  // The epsilon is the same floating-point guard: `0.1 * 3` is
  // 0.30000000000000004, and without room for it the last tick falls off every
  // scale whose step is not a power of two.
  for (let tick = start; tick <= end + step * 1e-9; tick += step) {
    // And the rounding is its other half. A tick printed as
    // `0.30000000000000004` is worse than a tick that is missing.
    ticks.push(Number(tick.toFixed(12)));
  }

  return { min: start, max: end, ticks, fraction: (value) => (value - start) / span };
}

/* ------------------------------------------------------------------ geometry */

/** The plot's box inside the chart, once the axes have taken their bands. */
export interface PlotBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A band scale: one slot per category, with the marks centred in it. */
export interface BandScale {
  /** The centre of category `index`, in pixels along the axis. */
  centre: (index: number) => number;
  /** How wide one slot is. */
  step: number;
  /** How much of a slot the marks in it may take, together. */
  band: number;
}

export function bandScale(count: number, length: number, ratio: number): BandScale {
  const step = count > 0 ? length / count : length;

  return { step, band: step * ratio, centre: (index) => step * (index + 0.5) };
}

/* -------------------------------------------------------------------- labels */

/**
 * Roughly how wide a string renders at a given font size.
 *
 * An estimate on purpose. The exact answer is a canvas measurement per label
 * per render, on a path that runs again on every resize — and what the number
 * is used for is deciding how much room to reserve, where a few pixels of
 * generosity cost nothing and a reflow costs a frame.
 *
 * 0.6em is about the advance of a digit in the sans-serifs a UI runs in.
 * Anything CJK is close to a full em, so the wider characters are counted as
 * one: a Korean axis reserving 60% of the room it needs is an axis that
 * overlaps itself.
 */
/*
 * Hangul jamo, CJK radicals through Yi, Hangul syllables, CJK compatibility
 * ideographs and the vertical forms. Written as escapes rather than as the
 * characters themselves: U+F900 is a compatibility ideograph that Unicode
 * normalisation rewrites to U+8C48, and a page or a tool that decoded or
 * normalised this source turned the range around and threw "Range out of order"
 * at module evaluation, taking every chart with it.
 */
const WIDE = /[\u1100-\u11FF\u2E80-\uA4CF\uAC00-\uD7FF\uF900-\uFAFF\uFE30-\uFE4F]/;

/**
 * The lowest and highest of a list, in one pass and without spreading it.
 *
 * `Math.min(...values)` passes every value as an argument, and an engine runs
 * out of argument room somewhere past a hundred thousand — the chart then throws
 * a `RangeError` instead of drawing. `null` for an empty list.
 */
export function bounds(values: Iterable<number>): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;

  for (const value of values) {
    if (value < min) {
      min = value;
    }

    if (value > max) {
      max = value;
    }
  }

  return min <= max ? { min, max } : null;
}

export function textWidth(text: string, fontSize: number): number {
  let width = 0;

  for (const character of text) {
    width += WIDE.test(character) ? 1 : 0.6;
  }

  return width * fontSize;
}

/**
 * A label cut to the room it has.
 *
 * The alternative, when a category name is wider than its slot, is to drop
 * labels until the survivors fit — and on five categories called things like
 * "Onboarding flow" that leaves exactly one. An axis with one label is not a
 * shorter axis, it is an unlabelled one. So cut instead: the first few
 * characters tell five words apart, and the hover layer and the table both
 * still carry the whole of it.
 */
export function truncate(text: string, maxWidth: number, fontSize: number): string {
  if (maxWidth <= 0 || textWidth(text, fontSize) <= maxWidth) {
    return text;
  }

  const room = maxWidth - textWidth('…', fontSize);
  let cut = '';
  // A running total rather than re-measuring `cut + character` each time, which
  // would make this quadratic in the label's length for no gain.
  let width = 0;

  for (const character of text) {
    const next = width + textWidth(character, fontSize);

    if (next > room) {
      break;
    }

    width = next;
    cut += character;
  }

  return cut.length > 0 ? `${cut.trimEnd()}…` : '…';
}

/**
 * How many labels an axis can show before they collide — every nth.
 *
 * Dropping labels is the last resort rather than the first. An axis that has
 * turned its labels fits far more of them, so `turnedStep` below is what this
 * is handed once a turn has been decided on, and the stride only starts
 * throwing names away when even the turned ones would overlap.
 */
export function tickStride(count: number, available: number, labelWidth: number): number {
  if (count <= 1 || available <= 0) {
    return 1;
  }

  return Math.max(
    1,
    Math.ceil(count / Math.max(1, Math.floor(available / Math.max(1, labelWidth))))
  );
}

/**
 * Whether the label at `index` survives the stride.
 *
 * Every nth, and — where it fits — the last one, which is the part a plain
 * modulo gets wrong: a fourteen-day axis at a stride of two ends at day
 * thirteen, and a percentage axis ends at 80%. The end of a scale is the number
 * a reader looks for first, and dropping it to keep the arithmetic tidy is the
 * wrong trade.
 *
 * `roomForLast` is measured rather than assumed — see `fitsLast`. Forcing a
 * label that does not fit turns a missing "Jun" into an overlapping "MayJun".
 */
export function showsTick(
  index: number,
  count: number,
  stride: number,
  roomForLast: boolean
): boolean {
  return index % stride === 0 || (roomForLast && index === count - 1);
}

/**
 * Whether the last label clears the last one the stride kept.
 *
 * The two sit `(count - 1) % stride` steps apart, and they need half of each
 * label plus a little air: labels are centred on their tick, so only the inner
 * halves can meet.
 */
export function fitsLast(count: number, stride: number, step: number, labelWidth: number): boolean {
  const over = (count - 1) % stride;

  return over > 0 && over * step >= labelWidth + 8;
}

/* ------------------------------------------------------------- turned ticks */

/** The two angles a label is drawn at, in degrees anticlockwise. */
const ROTATED = 45;
const VERTICAL = 90;

/** How much clear page two flat labels want between them. */
export const LABEL_AIR = 12;

/**
 * How long a label has to be before `auto` will turn it, as a multiple of the
 * font size.
 *
 * Three ems is about five characters. Below that a label is an abbreviation —
 * "Q1", "Jan", "Mon", "2026" — and an axis crowded with those is crowded
 * because it has a great many of them, not because any one is too long. The
 * answer there is the one an axis has always given: show every nth. Turning
 * ninety days on end to fit ninety three-letter labels answers a question
 * nobody asked.
 */
const TURN_FROM = 3;

/** A label's line box, as a multiple of its font size. */
const LINE_HEIGHT = 1.35;

/**
 * How far a label lies off the horizontal, in degrees.
 *
 * `auto` measures rather than guesses. Flat labels are what a reader takes in
 * fastest, so they are kept while the widest one still fits its slot; past that
 * the choice is between turning them and cutting them, and a name cut to
 * "Onbo…" has lost the thing it was there to say. 45° is tried first because it
 * is the shallower turn and the easier read, and the upright one is taken only
 * where even a turned label's line box would not fit between two ticks.
 *
 * Short labels are left alone whatever the crowding, because an axis of "Jan",
 * "Feb", "Mar" is crowded by how many of them there are rather than by how long
 * any one is — see `TURN_FROM`.
 */
export function tickTurn(
  mode: MPChartTickLabels | undefined,
  texts: readonly string[],
  fontSize: number,
  slot: number
): number {
  if (mode === 'rotate') {
    return ROTATED;
  }

  if (mode === 'vertical') {
    return VERTICAL;
  }

  if (mode === 'truncate' || mode === undefined) {
    return 0;
  }

  const widest = texts.reduce((most, text) => Math.max(most, textWidth(text, fontSize)), 0);

  // The same air `tickStride` leaves between two flat labels. Measured with any
  // less, an axis decides its labels fit and the stride then throws every other
  // one away — which is the outcome turning them exists to avoid.
  if (widest + LABEL_AIR <= slot || widest < fontSize * TURN_FROM) {
    return 0;
  }

  return slot >= turnedStep(ROTATED, fontSize) ? ROTATED : VERTICAL;
}

/**
 * How much room one turned label needs **along** its axis.
 *
 * A flat label collides with its neighbour across its own width; a turned one
 * collides across its line box instead, opened out by the angle. That is the
 * whole reason turning helps at all — the line box does not grow with the
 * label, so a twenty-character name and a four-character one need the same
 * distance between ticks.
 */
export function turnedStep(angle: number, fontSize: number): number {
  const radians = (angle * Math.PI) / 180;

  return (fontSize * LINE_HEIGHT) / Math.max(0.2, Math.sin(radians));
}

/**
 * How deep a band of turned labels is, for the widest of them.
 *
 * The depth is the label's own width projected onto the axis' normal, plus the
 * half line box that hangs to the side of the anchor. Capped by the caller
 * rather than here: how much of a plot may be given to its labels is a question
 * about the box, and this function has never seen one.
 */
export function turnedBand(angle: number, widest: number, fontSize: number): number {
  const radians = (angle * Math.PI) / 180;

  return widest * Math.sin(radians) + (fontSize * LINE_HEIGHT * Math.cos(radians)) / 2;
}

/** The widest a label may print at before a band of `depth` would overflow. */
export function turnedRoom(angle: number, depth: number, fontSize: number): number {
  const radians = (angle * Math.PI) / 180;

  return (
    (depth - (fontSize * LINE_HEIGHT * Math.cos(radians)) / 2) / Math.max(0.2, Math.sin(radians))
  );
}

/* --------------------------------------------------------------------- data */

/** One datum, unpacked into the parts the frame reads. */
export interface ChartValue {
  value: number | null;
  x?: MPChartCategory;
  z?: number;
  color?: string;
  label?: React.ReactNode;
}

/**
 * A datum in the one shape everything downstream reads.
 *
 * Every way of being absent collapses to `value: null` here — `null` itself, a
 * missing entry, a `NaN`, an `Infinity`. They mean the same thing to a reader
 * and they must mean the same thing to the path builder, because a `NaN` that
 * survives this far reaches the scale and leaves the letters `NaN` in the `d`
 * attribute, where it silently draws nothing at all.
 */
export function toValue(datum: MPChartDatum): ChartValue {
  if (datum === null || datum === undefined) {
    return { value: null };
  }

  if (typeof datum === 'number') {
    return { value: Number.isFinite(datum) ? datum : null };
  }

  if (typeof datum !== 'object' || !('y' in datum)) {
    return { value: null };
  }

  return {
    value: datum.y === null || !Number.isFinite(datum.y) ? null : datum.y,
    x: datum.x,
    z: datum.z,
    color: datum.color ? seriesColor(0, datum.color) : undefined,
    label: datum.label
  };
}

/** Every series unpacked, in the order it was given. */
export function toValues(series: readonly MPChartSeries[]): ChartValue[][] {
  return series.map((one) => one.data.map(toValue));
}

/**
 * A category as a number, for an axis that is really a second value axis.
 *
 * A `Date` is its epoch milliseconds, which is what makes a scatter of
 * timestamps work at all. A string is not a place on a number line, so it comes
 * back `null` rather than `NaN` — the same rule `toValue` follows, for the same
 * reason.
 */
export function toNumber(value: MPChartCategory | undefined): number | null {
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.getTime() : null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  return null;
}

/** How many categories there are: the longest series decides. */
export function categoryCount(series: readonly MPChartSeries[]): number {
  return series.reduce((most, one) => Math.max(most, one.data.length), 0);
}

/**
 * What category `index` is called, from the three places it can come from.
 *
 * The chart's own `categories` first, then whatever a point said its `x` was,
 * then the index. A chart given neither still has an axis — it is numbered, and
 * a numbered axis is a great deal better than a blank one.
 */
export function categoryAt(
  index: number,
  categories: readonly MPChartCategory[] | undefined,
  values: readonly (readonly ChartValue[])[]
): MPChartCategory {
  if (categories && index < categories.length) {
    return categories[index];
  }

  for (const one of values) {
    const x = one[index]?.x;

    if (x !== undefined) {
      return x;
    }
  }

  return index;
}

/**
 * Which points of one series `valueLabels` writes a number beside, as a test
 * on a point's index.
 *
 * Worked out once per series. Asked of each point in turn, the extremes meant
 * filtering and spreading the whole series again for every point — quadratic in
 * its length, on every render a hover makes.
 *
 * `last` is the index `last` names. Left out, it is the last point that has a
 * value, which is what a line means by it; a bar chart names its last slot.
 */
export function valueLabelTest(
  series: readonly ChartValue[],
  mode: MPChartValueLabels,
  last?: number
): (index: number) => boolean {
  if (mode === 'all') {
    return () => true;
  }

  if (mode === 'last') {
    let at = last ?? -1;

    if (last === undefined) {
      for (let index = series.length - 1; index >= 0; index--) {
        if (series[index].value !== null) {
          at = index;
          break;
        }
      }
    }

    return (index) => index === at;
  }

  if (mode !== 'extremes') {
    return () => false;
  }

  let min = Infinity;
  let max = -Infinity;

  for (const one of series) {
    if (one.value !== null) {
      min = Math.min(min, one.value);
      max = Math.max(max, one.value);
    }
  }

  return (index) => series[index]?.value === min || series[index]?.value === max;
}

/**
 * A category as the axis writes it.
 *
 * A `Date` gets a short day rather than a full one: an axis is a row of labels
 * that have to fit beside each other, and "Mar 4" carries what "March 4, 2026"
 * carries in a third of the room. The year is the caller's to add with
 * `tickFormat` when a chart spans one.
 */
export function formatCategory(value: MPChartCategory, locale: string | undefined): string {
  if (value instanceof Date) {
    return dateTimeFormatter(locale, SHORT_DAY).format(value);
  }

  return typeof value === 'number' ? numberFormatter(locale).format(value) : value;
}

/* --------------------------------------------------------------------- size */

/**
 * How tall the drawing is, before the caller says otherwise.
 *
 * Not the control ladder. A chart is a figure on a page rather than a control
 * in a row, so the rungs are set against what a plot needs to be readable: `md`
 * at 220 gives five gridlines about forty pixels apart, which is roughly where
 * a reader stops being able to place a value between two of them.
 */
export const PLOT_HEIGHT: Record<MPSize, number> = {
  xs: 120,
  sm: 160,
  md: 220,
  lg: 280,
  xl: 360
};

/**
 * What the axis labels are set in, in pixels.
 *
 * Pixels and not a type role, because these are drawn inside an `<svg>` where a
 * class does not reach and the number is needed for the arithmetic anyway —
 * every band an axis reserves is measured from its own font size.
 */
export const CHART_FONT_SIZE: Record<MPSize, number> = {
  xs: 10,
  sm: 11,
  md: 12,
  lg: 13,
  xl: 14
};

/** How heavy a line is. Two pixels at `md`, which is the chart line weight. */
export const LINE_WIDTH: Record<MPSize, number> = {
  xs: 1.5,
  sm: 1.75,
  md: 2,
  lg: 2.5,
  xl: 3
};

/**
 * How big a marker is.
 *
 * `md` at 4 makes an 8px dot, which is the floor for a mark a pointer is
 * expected to land on. Below that the hit target is doing all the work and the
 * mark is only telling the reader where to aim.
 */
export const MARKER_RADIUS: Record<MPSize, number> = {
  xs: 3,
  sm: 3.5,
  md: 4,
  lg: 4.5,
  xl: 5
};

/**
 * The gap of surface between two marks that would otherwise touch.
 *
 * Two pixels, and it is structural rather than decorative: where two fills meet
 * with no gap the eye reads one shape, and the boundary between them is exactly
 * the thing the chart is drawing.
 */
export const MARK_GAP = 2;

/** How much a bar's data end is rounded. */
export const BAR_RADIUS = 4;

/**
 * How thick a bar is allowed to get.
 *
 * A cap rather than a size: bars are sized by their band, and two categories in
 * a wide chart would otherwise be two slabs half the plot across. Past about
 * this width a bar stops reading as a measured length and starts reading as a
 * block of colour, and the axis it is measured against gets no easier to use.
 */
export const BAR_MAX_THICKNESS: Record<MPSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 56
};

/**
 * How much of its slot a band of bars takes, leaving the rest as air.
 *
 * Bars need the gap and lines do not, which is the whole reason the frame takes
 * a ratio at all: a row of bars with no space between them is a histogram, and
 * a histogram means something else — that the categories are contiguous
 * intervals rather than separate things.
 */
export const BAR_BAND_RATIO = 0.72;

/* --------------------------------------------------------------------- arcs */

/**
 * A point on a circle, in the convention the round charts use: **zero is twelve
 * o'clock and the angle grows clockwise**.
 *
 * Not the mathematical convention, where zero is three o'clock and the angle
 * grows the other way. A chart of parts is read the way a clock is read, and
 * every angle a caller passes — `startAngle`, a gauge's sweep — is easier to
 * reason about in the one they already have.
 */
export function polarPoint(
  cx: number,
  cy: number,
  radius: number,
  angle: number
): { x: number; y: number } {
  return { x: cx + radius * Math.sin(angle), y: cy - radius * Math.cos(angle) };
}

/**
 * A ring segment, or a pie slice when the inner radius is nothing.
 *
 * A full turn is drawn as **two** arcs rather than one, and that is not a
 * flourish: an SVG arc is defined by its two endpoints, so a sweep of exactly
 * 360° starts and ends at the same point and the renderer draws nothing at all.
 * A single-category pie is a real chart, and it would come out blank.
 */
export function arcPath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  from: number,
  to: number
): string {
  const sweep = to - from;

  if (Math.abs(sweep) < 1e-9 || outer <= 0) {
    return '';
  }

  const full = Math.abs(sweep) >= Math.PI * 2 - 1e-9;
  const end = full ? from + Math.PI * 2 * Math.sign(sweep || 1) : to;
  const half = from + (end - from) / 2;
  const large = Math.abs(end - from) > Math.PI ? 1 : 0;
  const forward = end > from ? 1 : 0;
  const back = forward ? 0 : 1;

  const outerFrom = polarPoint(cx, cy, outer, from);
  const outerHalf = polarPoint(cx, cy, outer, half);
  const outerTo = polarPoint(cx, cy, outer, end);

  // Split at the halfway angle when the segment is a full turn, so neither arc
  // is the degenerate same-point-to-same-point case.
  const outward = full
    ? `A${outer} ${outer} 0 0 ${forward} ${outerHalf.x} ${outerHalf.y}` +
      `A${outer} ${outer} 0 0 ${forward} ${outerTo.x} ${outerTo.y}`
    : `A${outer} ${outer} 0 ${large} ${forward} ${outerTo.x} ${outerTo.y}`;

  if (inner <= 0) {
    // A slice, not a ring: back to the centre rather than along an inner edge.
    return full
      ? `M${outerFrom.x} ${outerFrom.y}${outward}Z`
      : `M${cx} ${cy}L${outerFrom.x} ${outerFrom.y}${outward}Z`;
  }

  const innerTo = polarPoint(cx, cy, inner, end);
  const innerHalf = polarPoint(cx, cy, inner, half);
  const innerFrom = polarPoint(cx, cy, inner, from);

  const inward = full
    ? `A${inner} ${inner} 0 0 ${back} ${innerHalf.x} ${innerHalf.y}` +
      `A${inner} ${inner} 0 0 ${back} ${innerFrom.x} ${innerFrom.y}`
    : `A${inner} ${inner} 0 ${large} ${back} ${innerFrom.x} ${innerFrom.y}`;

  return `M${outerFrom.x} ${outerFrom.y}${outward}` + `L${innerTo.x} ${innerTo.y}${inward}Z`;
}

/**
 * The extent of the **category** values, for an axis that runs on numbers.
 *
 * Only points that have a `y` count. A point with no value is not on the plot,
 * so letting its `x` stretch the axis would leave a margin of empty plot
 * standing in for data that was never drawn.
 */
export function categoryExtent(
  values: readonly (readonly ChartValue[])[],
  categories: readonly MPChartCategory[] | undefined
): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;
  let seen = false;

  values.forEach((one) => {
    one.forEach((value, index) => {
      if (value.value === null) {
        return;
      }

      const x = toNumber(value.x ?? categories?.[index] ?? index);

      if (x === null) {
        return;
      }

      seen = true;
      min = Math.min(min, x);
      max = Math.max(max, x);
    });
  });

  return seen ? { min, max } : null;
}

/** The shapes a mark can take, in the order they are handed out. */
export type MPChartMarkShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'cross';

/**
 * The five, in an order chosen for how quickly one is told from the next.
 *
 * A circle first because it is the mark a scatter is expected to use, then the
 * two that differ from it most — a square by its corners, a triangle by having
 * three of them — before the two that are refinements of those.
 *
 * They exist because the palette runs out sooner here than anywhere else.
 * Colour alone separates **three** series where any two marks can touch, and a
 * scatter is exactly that case; a shape is the second channel that carries the
 * rest, and it survives greyscale, print and forced colours as well.
 */
export const MARK_SHAPES: readonly MPChartMarkShape[] = [
  'circle',
  'square',
  'triangle',
  'diamond',
  'cross'
];

/**
 * The scale that gives each shape the same **area** as a circle of radius `r`.
 *
 * Not the same width, which is what drawing them all to `r` would do. A square
 * inscribed the same way covers a third more ink than the circle and a triangle
 * covers half as much, so a chart whose series differed only in shape would be
 * a chart where one series looked heavier than another for no reason in the
 * data.
 */
const SHAPE_SCALE: Record<MPChartMarkShape, number> = {
  circle: 1,
  // √(π/4): the square whose area matches the circle it replaces.
  square: 0.886,
  // A triangle needs to be larger to weigh the same.
  triangle: 1.35,
  // A diamond is a square turned, so it needs the diagonal instead of the side.
  diamond: 1.25,
  // A stroke rather than a fill, so it is drawn to the full radius.
  cross: 1.1
};

/** One mark, centred on a point. */
export function markPath(shape: MPChartMarkShape, cx: number, cy: number, radius: number): string {
  const r = radius * SHAPE_SCALE[shape];

  switch (shape) {
    case 'square':
      return `M${cx - r} ${cy - r}h${r * 2}v${r * 2}h${-r * 2}Z`;
    case 'triangle':
      // Centred on its centroid rather than on the middle of its box, so a
      // triangle and a circle at the same point sit on the same spot.
      return `M${cx} ${cy - r}L${cx + r * 0.866} ${cy + r * 0.5}L${cx - r * 0.866} ${cy + r * 0.5}Z`;
    case 'diamond':
      return `M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`;
    case 'cross':
      return `M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx + r} ${cy - r}L${cx - r} ${cy + r}`;
    default:
      return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  }
}

/**
 * Where one point sits along a category axis that runs on numbers.
 *
 * The same three sources `categoryAt` reads, in the same order — but per
 * **point** rather than per column, because on a scatter each series has its
 * own x at every index and there is no column for them to share.
 */
export function pointX(
  value: ChartValue,
  index: number,
  categories: readonly MPChartCategory[] | undefined
): number | null {
  return toNumber(value.x ?? categories?.[index] ?? index);
}

/**
 * How big a bubble is, for a magnitude carried by its **area**.
 *
 * The radius goes as the square root, and that is the whole of it: area grows
 * as the square of the radius, so a bubble drawn with its radius proportional
 * to the value shows four times the ink for twice the number. Every reader
 * judges the blob and not the line across it, which makes the naive version a
 * chart that doubles its own data.
 *
 * `min` is a floor rather than zero, because a bubble of no radius is a point
 * that has been removed from the chart.
 */
export function bubbleRadius(z: number, maxZ: number, max: number, min: number): number {
  if (maxZ <= 0 || z <= 0) {
    return min;
  }

  return min + (max - min) * Math.sqrt(Math.min(1, z / maxZ));
}

/* ---------------------------------------------------------------------- ramp */

/** How many steps the sequential ramp has. */
export const RAMP_STEPS = 5;

/**
 * Which step of the ramp a fraction of the range lands on.
 *
 * **Steps rather than a gradient**, and that is the decision worth stating. A
 * continuous fill looks better and is read worse: a reader given a smooth ramp
 * can say "darker" and nothing else, where five steps let them match a cell to
 * a band in the legend and come away with a number. Five is about the most
 * anybody tells apart in one hue.
 */
export function rampStep(fraction: number): number {
  if (!Number.isFinite(fraction)) {
    return 0;
  }

  return Math.min(RAMP_STEPS - 1, Math.max(0, Math.floor(fraction * RAMP_STEPS)));
}

/** The colour of one step, by its index from the low end. */
export function rampFill(step: number): string {
  return `var(--_mp-chart-scale-${Math.min(RAMP_STEPS, Math.max(1, step + 1))})`;
}

/**
 * The ink a label sits in **on** a ramp step.
 *
 * The two darkest steps take the light ink and the rest take the dark one. It
 * is a threshold rather than a computation because the ramp is five fixed
 * colours: a contrast calculation here would be arithmetic performed on every
 * cell, every render, to arrive at an answer that was settled when the ramp was
 * fitted.
 */
export function rampInk(step: number): string {
  return step >= RAMP_STEPS - 2 ? 'var(--_mp-color-surface)' : 'var(--_mp-color-on-surface)';
}
