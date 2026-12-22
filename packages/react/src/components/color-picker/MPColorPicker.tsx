import * as React from 'react';
import { Field } from '@base-ui/react/field';
import { Popover } from '@base-ui/react/popover';
import { MPIcon } from '../icon/MPIcon';
import { CheckIcon, CloseIcon } from '../../constants/icons';
import { MPFieldLabel, MPFieldOutline, useFloatingLabel } from '../../internal/FieldOutline';
import { MPFieldValue } from '../../internal/FieldValue';
import { useMPFloatingLabel, useMPSize } from '../../internal/config';
import { useMPDisabled } from '../../internal/fieldset';
import type { MPMessages } from '../../internal/i18n';
import { useMPLocale, useMPMessages } from '../../internal/locale';
import { COMMON } from '../../internal/messages/common';
import { COLOR_PICKER } from '../../internal/messages/color-picker';
import { MPStateLayer } from '../../internal/StateLayer';
import { MPSupportingText } from '../../internal/SupportingText';
import { CONTROL_ICON, META_TEXT, PROSE_TEXT, STACK_GAP, hasContent } from '../../internal/scale';
import { FADE, PORTAL_LAYER } from '../../internal/surface';
import { VISUALLY_HIDDEN } from '../../internal/visually-hidden';
import {
  CHECKER_BACKGROUND,
  DEFAULT_SWATCHES,
  clamp,
  cssColor,
  formatColor,
  parseColor,
  readableInk
} from '../../internal/color';
import type { MPColorFormat, MPHsv } from '../../internal/color';
import type { MPSize, MPStyleProps } from '../../types';

/**
 * The names for the parts of the picker that have no text on them.
 *
 * A namespace in the shared table rather than a set of defaults kept here, which
 * is the rule every other component that invents a word follows: `locale` gets a
 * translation, `MPLocaleProvider` gets one for the whole application at once,
 * and `labels` gets whatever else. See `internal/i18n.ts`.
 */
export type MPColorPickerLabels = MPMessages['colorPicker'];

export interface MPColorPickerProps extends MPStyleProps {
  /** The colour, as a CSS string. Pass it to drive the picker yourself. */
  value?: string;
  /** Where an uncontrolled picker starts. @default '#00639b' */
  defaultValue?: string;
  /** Called with the new colour, written in `format`. */
  onValueChange?: (value: string) => void;
  /**
   * Which notation the value is written in on the way out.
   * @default 'hex'
   */
  format?: MPColorFormat;
  /**
   * Offers an opacity rail, and lets the value carry a fourth channel.
   * @default false
   */
  alpha?: boolean;
  /**
   * The ready-made colours under the panel. `false` draws none; an array of CSS
   * colour strings replaces the built-in set.
   */
  swatches?: readonly string[] | false;
  /**
   * Draws the panel in the page instead of in a popup, with no trigger.
   * @default false
   */
  inline?: boolean;
  /**
   * The field under the panel the value can be typed into.
   * @default true
   */
  editable?: boolean;
  /**
   * Label for the picker, drawn in the outline's notch — or above the panel when
   * `inline`, which has no notch to draw it in. While nothing is chosen and the
   * trigger is unfocused it rests on the trigger's own line instead. See
   * `floatingLabel`.
   */
  label?: React.ReactNode;
  /** The accessible name, for a picker with no visible `label`. */
  'aria-label'?: string;
  /**
   * Whether the label rests on the trigger's line while there is nothing to make
   * room for, and rises into the notch on focus or on the first colour.
   *
   * The swatch comes down with it. The swatch is the value drawn rather than an
   * affordance — with no colour in the picker it is an empty ring — so it is the
   * one leading mark in the library that gives its place up to a resting label
   * rather than holding the label out of it.
   *
   * Ignored when `inline`, which has no trigger for a label to rest on.
   * Left out, the nearest `MPConfigProvider`'s `floatingLabel` decides.
   * @default true
   */
  floatingLabel?: boolean;
  /** The line under the control. Replaced by `errorMessage` when there is one. */
  description?: React.ReactNode;
  /**
   * The message under the control. Its presence is also what puts the picker into
   * its error state.
   */
  errorMessage?: React.ReactNode;
  /** Marks the control required, both to assistive technology and to the label. */
  required?: boolean;
  /** Greys the control out and stops it opening. */
  disabled?: boolean;
  /** Shows the colour without allowing it to change, and stays focusable. */
  readOnly?: boolean;
  /** Offers the × that empties the control. @default false */
  clearable?: boolean;
  /** Name of the form control. Submits the value as written in `format`. */
  name?: string;
  /** Whether the popup is open. Use with `onOpenChange` for a controlled popup. */
  open?: boolean;
  /** Whether it starts open. @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Overrides for the accessible names, one at a time. */
  /**
   * Which language the picker's own names are written in — the rails, the
   * square, the × and the word the trigger shows before a colour has been
   * chosen. Falls back to the nearest `MPLocaleProvider`, then to English.
   */
  locale?: string;
  /**
   * Overrides for the words themselves. They win over the translation, and
   * anything not named stays translated.
   */
  labels?: Partial<MPColorPickerLabels>;
  /**
   * The id put on the trigger and pointed at by the label. Generated when it is
   * left out.
   */
  id?: string;
  className?: string;
  style?: React.CSSProperties;
}

/* ---------------------------------------------------------------------------
 * Scale
 * ------------------------------------------------------------------------- */

/**
 * How wide the panel is, and a ladder of its own rather than a step off the
 * control heights.
 *
 * A saturation square is a *space* to aim at, not a row to read: one 56px tall
 * would give the pointer four hundred distinguishable colours out of a possible
 * ten thousand. So this ladder is about how much room the pointer has, which is a
 * different quantity from how tall a control is.
 */
const PANEL_WIDTH: Record<MPSize, string> = {
  xs: 'w-40',
  sm: 'w-44',
  md: 'w-52',
  lg: 'w-60',
  xl: 'w-72'
};

const AREA_HEIGHT: Record<MPSize, string> = {
  xs: 'h-24',
  sm: 'h-28',
  md: 'h-32',
  lg: 'h-40',
  xl: 'h-48'
};

const RAIL_HEIGHT: Record<MPSize, string> = {
  xs: 'h-2.5',
  sm: 'h-3',
  md: 'h-3.5',
  lg: 'h-4',
  xl: 'h-5'
};

const PANEL_GAP: Record<MPSize, string> = {
  xs: 'gap-2',
  sm: 'gap-2.5',
  md: 'gap-3',
  lg: 'gap-3.5',
  xl: 'gap-4'
};

/**
 * The thumb, in pixels rather than on the spacing scale.
 *
 * It is centred on its value with a negative margin rather than a `translate`,
 * which needs the number rather than a class — and a negative margin is also the
 * one centring that survives a caller's own transform on the panel.
 */
const THUMB: Record<MPSize, number> = { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 };

/** The trigger's geometry, which is `MPSelect`'s and therefore `MPTextField`'s. */
const TRIGGER: Record<MPSize, { padding: string; height: string }> = {
  xs: { padding: 'px-2', height: 'h-8' },
  sm: { padding: 'px-3', height: 'h-10' },
  md: { padding: 'px-4', height: 'h-14' },
  lg: { padding: 'px-4', height: 'h-16' },
  xl: { padding: 'px-5', height: 'h-18' }
};

/* ---------------------------------------------------------------------------
 * Surfaces
 * ------------------------------------------------------------------------- */

/**
 * The spectrum, drawn rather than sampled.
 *
 * Seven stops at the six primaries plus a repeat of red, which is what makes the
 * rail seamless — the wheel is a circle and a gradient is a line, so the only way
 * for 359° to sit next to 0° is to write red down twice.
 */
const HUE_RAIL =
  'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)';

/** A hairline round something whose fill is the caller's, not the scheme's. */
const WELL = 'border-mp-outline-variant relative overflow-hidden border';

const THUMB_CLASSES = [
  'pointer-events-none absolute rounded-full border-2 border-white',
  // Two shadows: a dark hairline so the white ring survives on white, and a soft
  // drop so it survives on black. Neither is tinted with the colour under it,
  // which would make the thumb disappear at exactly the moment it matters.
  '[box-shadow:0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)]'
].join(' ');

/* ---------------------------------------------------------------------------
 * Panel
 * ------------------------------------------------------------------------- */

interface PanelProps {
  hsv: MPHsv;
  alphaValue: number;
  /**
   * One callback for both channels rather than two.
   *
   * A swatch changes the colour *and* the opacity, and two callbacks would mean
   * two updates in one event — the second built from the state the first has only
   * just replaced. That is not a race that shows up under a pointer drag, where
   * only one channel moves; it shows up the first time somebody picks a
   * translucent swatch and gets the old colour at the new opacity.
   */
  onChange: (next: { hsv: MPHsv; alpha: number }) => void;
  text: string;
  onTextChange: (text: string) => void;
  withAlpha: boolean;
  swatches: readonly string[] | false;
  editable: boolean;
  size: MPSize;
  inert: boolean;
  labels: MPColorPickerLabels;
}

/** Where a pointer landed inside a box, as a 0–1 fraction of each axis. */
function fractionsIn(rect: DOMRect, clientX: number, clientY: number): { x: number; y: number } {
  return {
    x: rect.width === 0 ? 0 : clamp((clientX - rect.left) / rect.width, 0, 1),
    y: rect.height === 0 ? 0 : clamp((clientY - rect.top) / rect.height, 0, 1)
  };
}

/**
 * Arrow keys, in the two step sizes every slider in the library uses.
 *
 * Returns `null` for a key it does not answer to, so the caller can leave the
 * event alone — a picker that swallowed Tab would trap the focus in a gradient.
 */
function arrowStep(event: React.KeyboardEvent): { x: number; y: number } | null {
  const step = event.shiftKey ? 10 : 1;

  switch (event.key) {
    case 'ArrowLeft':
      return { x: -step, y: 0 };
    case 'ArrowRight':
      return { x: step, y: 0 };
    case 'ArrowUp':
      return { x: 0, y: step };
    case 'ArrowDown':
      return { x: 0, y: -step };
    default:
      return null;
  }
}

function ColorPanel({
  hsv,
  alphaValue,
  onChange,
  text,
  onTextChange,
  withAlpha,
  swatches,
  editable,
  size,
  inert,
  labels
}: PanelProps) {
  const thumb = THUMB[size];
  const offset = -thumb / 2;
  const pure = cssColor({ h: hsv.h, s: 100, v: 100 });
  const solid = cssColor(hsv);

  /**
   * Pointer capture on the element itself, so a drag off the panel keeps working.
   *
   * The box is measured once, on the press, and reused for every move of that
   * drag. `getBoundingClientRect` forces the browser to flush layout, and a
   * pointer sends moves faster than the screen refreshes — so measuring per move
   * was asking for a layout on every one of them to re-learn a rectangle that
   * cannot change while a finger is down on it.
   */
  const gripRect = React.useRef<DOMRect | null>(null);

  /**
   * One update per frame, however fast the pointer reports.
   *
   * A pointer sends moves faster than the screen refreshes — a 240Hz mouse sends
   * four for every frame that can show one — and each was a `setState` that
   * re-rendered the whole panel, its three rails and its sixteen swatches. Three
   * quarters of that work was for a picture nobody was ever shown.
   *
   * The same coalescing `MPCarousel` does to its scroll handler, and the same
   * reason: the answer can only change once per frame, so asking more often than
   * that is asking for a frame that does not exist.
   *
   * ## Why a stale handler is safe here
   *
   * The callback held across a frame is the one from the render that scheduled
   * it, so it closes over that render's `hsv` and `alphaValue`. That is fine for
   * exactly the reason it looks dangerous: the only values it reads are the
   * channels the gesture in progress is *not* moving. A drag across the square
   * reads `hsv.h`, which only the hue rail changes; a drag along the hue rail
   * reads `s` and `v`, which only the square changes. A pointer is captured by
   * one of them at a time, so nothing a frame is waiting on can move underneath
   * it.
   */
  const pending = React.useRef<{ x: number; y: number } | null>(null);
  const frame = React.useRef(0);

  React.useEffect(
    () => () => {
      if (frame.current) {
        cancelAnimationFrame(frame.current);
      }
    },
    []
  );

  const track = (handler: (at: { x: number; y: number }) => void) => {
    const schedule = (at: { x: number; y: number }) => {
      pending.current = at;

      if (frame.current) {
        return;
      }

      frame.current = requestAnimationFrame(() => {
        frame.current = 0;

        const latest = pending.current;

        pending.current = null;

        if (latest) {
          handler(latest);
        }
      });
    };

    return {
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        if (inert) {
          return;
        }

        const rect = event.currentTarget.getBoundingClientRect();

        gripRect.current = rect;
        event.currentTarget.setPointerCapture(event.pointerId);
        // The press itself is answered now rather than next frame: it is the
        // reader putting the colour somewhere, and a frame of lag on the first
        // paint of a drag is the one the eye notices.
        handler(fractionsIn(rect, event.clientX, event.clientY));
      },
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        const rect = gripRect.current;

        if (inert || !rect || !event.currentTarget.hasPointerCapture(event.pointerId)) {
          return;
        }

        schedule(fractionsIn(rect, event.clientX, event.clientY));
      },
      onPointerUp: () => {
        gripRect.current = null;
      },
      onPointerCancel: () => {
        gripRect.current = null;
      }
    };
  };

  const railProps = (label: string, now: number, max: number, onStep: (delta: number) => void) => ({
    role: 'slider' as const,
    tabIndex: inert ? -1 : 0,
    'aria-label': label,
    'aria-valuemin': 0,
    'aria-valuemax': max,
    'aria-valuenow': Math.round(now),
    'aria-orientation': 'horizontal' as const,
    'aria-disabled': inert || undefined,
    onKeyDown: (event: React.KeyboardEvent) => {
      const step = arrowStep(event);

      if (inert || !step || step.x === 0) {
        return;
      }

      event.preventDefault();
      onStep(step.x);
    }
  });

  const ring = [
    'outline-mp-secondary focus-visible:outline-2 focus-visible:outline-offset-2',
    'focus-visible:outline-solid outline-none'
  ].join(' ');

  /*
   * The swatches, parsed once rather than on every render.
   *
   * Each one was being run through `parseColor` and then `formatColor` to work
   * out whether it is the chosen one — three colour conversions per swatch, on
   * a default row of sixteen, on every move of a drag across the panel above
   * them. None of it depends on the current colour except the last comparison,
   * so only the last comparison stays in the render.
   */
  const swatchList = React.useMemo(() => {
    if (!swatches) {
      return [];
    }

    return swatches.map((swatch) => {
      const parsed = parseColor(swatch);

      return {
        swatch,
        parsed,
        hex: parsed === null ? null : formatColor(parsed.hsv, parsed.alpha, 'hex')
      };
    });
  }, [swatches]);

  const current = formatColor(hsv, alphaValue, 'hex');

  return (
    <div className={`mp-color-picker__panel flex flex-col ${PANEL_WIDTH[size]} ${PANEL_GAP[size]}`}>
      <div
        {...track(({ x, y }) =>
          onChange({ hsv: { h: hsv.h, s: x * 100, v: (1 - y) * 100 }, alpha: alphaValue })
        )}
        role="slider"
        tabIndex={inert ? -1 : 0}
        aria-label={labels.area}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s)}
        aria-valuetext={`${Math.round(hsv.s)}%, ${Math.round(hsv.v)}%`}
        aria-disabled={inert || undefined}
        onKeyDown={(event) => {
          const step = arrowStep(event);

          if (inert || !step) {
            return;
          }

          event.preventDefault();
          onChange({
            hsv: {
              h: hsv.h,
              s: clamp(hsv.s + step.x, 0, 100),
              v: clamp(hsv.v + step.y, 0, 100)
            },
            alpha: alphaValue
          });
        }}
        className={[
          WELL,
          'rounded-mp-sm',
          AREA_HEIGHT[size],
          ring,
          inert ? 'cursor-default' : 'cursor-crosshair touch-none'
        ].join(' ')}
        style={{
          backgroundColor: pure,
          // Black over white: the first image in the list is the one on top, and
          // the brightness ramp has to be above the saturation ramp or the bottom
          // of the square never reaches black.
          backgroundImage:
            'linear-gradient(to top, #000000, rgb(0 0 0 / 0)), linear-gradient(to right, #ffffff, rgb(255 255 255 / 0))'
        }}
      >
        <span
          className={THUMB_CLASSES}
          style={{
            width: thumb,
            height: thumb,
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            marginLeft: offset,
            marginTop: offset,
            backgroundColor: solid
          }}
        />
      </div>

      <div
        {...track(({ x }) => onChange({ hsv: { ...hsv, h: x * 360 }, alpha: alphaValue }))}
        {...railProps(labels.hue, hsv.h, 360, (delta) =>
          onChange({ hsv: { ...hsv, h: (hsv.h + delta * 2 + 360) % 360 }, alpha: alphaValue })
        )}
        className={[
          WELL,
          'rounded-mp-full',
          RAIL_HEIGHT[size],
          ring,
          inert ? 'cursor-default' : 'cursor-pointer touch-none'
        ].join(' ')}
        style={{ backgroundImage: HUE_RAIL }}
      >
        <span
          className={THUMB_CLASSES}
          style={{
            width: thumb,
            height: thumb,
            left: `${(hsv.h / 360) * 100}%`,
            top: '50%',
            marginLeft: offset,
            marginTop: offset,
            backgroundColor: pure
          }}
        />
      </div>

      {withAlpha ? (
        <div
          {...track(({ x }) => onChange({ hsv, alpha: x }))}
          {...railProps(labels.alpha, alphaValue * 100, 100, (delta) =>
            onChange({ hsv, alpha: clamp(alphaValue + delta / 100, 0, 1) })
          )}
          className={[
            WELL,
            'rounded-mp-full',
            RAIL_HEIGHT[size],
            ring,
            inert ? 'cursor-default' : 'cursor-pointer touch-none'
          ].join(' ')}
          style={CHECKER_BACKGROUND}
        >
          {/* The ramp is a layer over the chequer rather than another background
              on the same element, because a gradient and a chequer cannot share
              one `background-image` without one of them tiling the other. */}
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(to right, ${cssColor(hsv, 0)}, ${solid})`
            }}
          />
          <span
            className={THUMB_CLASSES}
            style={{
              width: thumb,
              height: thumb,
              left: `${alphaValue * 100}%`,
              top: '50%',
              marginLeft: offset,
              marginTop: offset,
              backgroundColor: cssColor(hsv, alphaValue)
            }}
          />
        </div>
      ) : null}

      {editable ? (
        <div className={`flex items-center ${PANEL_GAP[size]}`}>
          <span
            aria-hidden="true"
            className="border-mp-outline-variant shrink-0 rounded-full border"
            style={{ width: thumb + 8, height: thumb + 8, ...CHECKER_BACKGROUND }}
          >
            <span
              className="block size-full rounded-full"
              style={{ backgroundColor: cssColor(hsv, alphaValue) }}
            />
          </span>
          <input
            type="text"
            value={text}
            readOnly={inert}
            spellCheck={false}
            autoComplete="off"
            aria-label={labels.value}
            onChange={(event) => onTextChange(event.target.value)}
            className={[
              'rounded-mp-xs border-mp-outline text-mp-on-surface min-w-0 flex-1 border',
              'bg-transparent px-2 py-1 font-mono lowercase',
              META_TEXT,
              'focus-visible:border-mp-primary outline-none'
            ].join(' ')}
          />
        </div>
      ) : null}

      {swatchList.length > 0 ? (
        <div role="group" aria-label={labels.swatches} className="grid grid-cols-8 gap-1">
          {swatchList.map(({ swatch, parsed, hex }, index) => {
            const chosen = parsed !== null && hex === current;

            return (
              <button
                // The colour and its place in the row, because a caller's own
                // list may legitimately hold the same colour twice — a duplicate
                // key would leave React reconciling two buttons as one.
                key={`${index}:${swatch}`}
                type="button"
                disabled={inert}
                aria-label={swatch}
                aria-pressed={chosen}
                onClick={() => {
                  if (parsed) {
                    onChange({ hsv: parsed.hsv, alpha: parsed.alpha });
                  }
                }}
                className={[
                  'border-mp-outline-variant flex aspect-square items-center justify-center',
                  'rounded-full border',
                  // The shadow the hover raises has to arrive rather than snap
                  // on: an elevation that appears in one frame reads as the
                  // swatch flickering, not as it lifting.
                  'transition-[box-shadow] duration-(--mp-sys-motion-duration-short4)',
                  'ease-mp-standard',
                  ring,
                  inert ? 'cursor-default' : 'hover:shadow-mp-1 cursor-pointer'
                ].join(' ')}
                style={{ backgroundColor: swatch }}
              >
                {/* The tick fades between swatches rather than jumping from one
                    to the next, which is the whole of what choosing a swatch
                    looks like — the swatch itself does not change, so the mark
                    moving *is* the feedback.

                    Always rendered, at zero opacity where it is not the chosen
                    one: a mark that is not in the DOM has nothing to fade from,
                    and there is nothing to hide either way, since a swatch is
                    named by its colour rather than by its state.

                    Black or white, decided by what can actually be read on the
                    swatch — a fixed white tick vanishes on yellow. */}
                <span
                  aria-hidden="true"
                  className={[
                    'transition-opacity duration-(--mp-sys-motion-duration-short4)',
                    'ease-mp-standard',
                    chosen ? 'opacity-100' : 'opacity-0'
                  ].join(' ')}
                  style={parsed ? { color: readableInk(parsed.hsv) } : undefined}
                >
                  <MPIcon icon={CheckIcon} size={12} />
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * The component
 * ------------------------------------------------------------------------- */

/** Where an unparseable value leaves the panel, so the square is never blank. */
const FALLBACK: MPHsv = { h: 202, s: 100, v: 61 };

/**
 * A colour, chosen by eye.
 *
 * A saturation square with a hue rail beside it — the arrangement every design
 * tool has settled on, because it is the one that puts every colour of a hue
 * within a single movement of the pointer. `alpha` adds a third rail, `format`
 * decides which notation comes back out, and `swatches` puts the handful of
 * colours a product actually uses one click away.
 *
 * The trigger is `MPTextField`'s shell wearing a swatch, so a picker in a form is
 * the same object as the fields around it — the same notched outline, the same
 * label in the notch, the same supporting text underneath.
 *
 * ## Why the panel's state is HSV
 *
 * It never leaves that model, which is what keeps the hue rail still while the
 * pointer is in the black corner: through RGB, every shade of black is the same
 * colour and the rail would snap to red the moment the square bottomed out.
 *
 * ## This is not the theme
 *
 * A colour chosen here is *data* — a tag's colour, a calendar's, a project's. It
 * is not `--mp-source-color`, and the picker deliberately does not offer the
 * scheme's four families as swatches: those are roles that mean something, and
 * they move when somebody re-themes the application.
 */
export const MPColorPicker = React.forwardRef<HTMLDivElement, MPColorPickerProps>(
  function MPColorPicker(
    {
      value,
      defaultValue = '#00639b',
      onValueChange,
      format = 'hex',
      alpha = false,
      swatches = DEFAULT_SWATCHES,
      inline = false,
      editable = true,
      label,
      'aria-label': ariaLabel,
      floatingLabel: floatingLabelProp,
      description,
      errorMessage,
      required = false,
      disabled: disabledProp = false,
      readOnly = false,
      clearable = false,
      name,
      open,
      defaultOpen = false,
      onOpenChange,
      locale: localeProp,
      labels: labelOverrides,
      size: sizeProp,
      fullWidth = false,
      id,
      className,
      style
    },
    ref
  ) {
    const size = useMPSize(sizeProp);
    const disabled = useMPDisabled(disabledProp);
    const floatingLabel = useMPFloatingLabel(floatingLabelProp);
    const locale = useMPLocale(localeProp);
    const labels = useMPMessages(COLOR_PICKER, locale, labelOverrides);
    const common = useMPMessages(COMMON, locale);

    const invalid = hasContent(errorMessage);
    const scale = TRIGGER[size];
    const generatedId = React.useId();
    const fieldId = id ?? generatedId;
    const labelId = React.useId();
    const valueId = React.useId();
    const messageId = React.useId();
    // The box around the panel of an `inline` picker, which has no trigger.
    const panelRef = React.useRef<HTMLDivElement>(null);
    const labelled = hasContent(label);
    // Pointed at for a field a form can find a problem with too, and that line has
    // nothing in it until it does.
    const described = invalid || hasContent(description) || required || name !== undefined;

    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const current = value ?? uncontrolledValue;

    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isOpen = open ?? uncontrolledOpen;

    /**
     * HSV is the state, and the value is what it is written down as.
     *
     * The other way round — parsing the string on every render — is what makes a
     * picker's hue rail jump: `#000000` has no hue to read back, so dragging into
     * the bottom of the square would reset the rail to red. So the model is kept
     * and the string is derived from it, and an incoming `value` only re-seeds the
     * model when it says something different from what the model already means.
     */
    const [model, setModel] = React.useState(
      () => parseColor(current) ?? { hsv: FALLBACK, alpha: 1 }
    );
    const [text, setText] = React.useState(() => current);

    const written = formatColor(model.hsv, alpha ? model.alpha : 1, format);
    const empty = current === '';

    React.useEffect(() => {
      const parsed = parseColor(current);

      if (!parsed) {
        // Not a colour this understands — `''` after a clear, or something a
        // caller made up. The field shows it and the panel stays where it was.
        setText(current);

        return;
      }

      // Compared as colours rather than as strings. `#FF0000` and `#ff0000` are
      // the same colour written two ways, and a string comparison would re-seed
      // the model from a value it had just produced, on every render, forever.
      if (formatColor(parsed.hsv, alpha ? parsed.alpha : 1, format) === written) {
        // The panel is already there, and the text box may not be: it was
        // emptied by a clear, and this is the same colour coming back. What it
        // holds otherwise is the reader's own spelling, which stays.
        setText((shown) => (parseColor(shown) ? shown : current));

        return;
      }

      setText(current);
      setModel(parsed);
    }, [current, written, alpha, format]);

    const inert = disabled || readOnly;
    // Whether the × is drawn, decided once: the trigger has to reserve room for
    // it in the same breath, or the value runs underneath it.
    const showClear = clearable && !inert && !empty;
    // The open panel keeps the label up: focus moves into the popup, so the
    // trigger blurs the instant it appears.
    const { shrunk, hinted, focusProps } = useFloatingLabel({
      floating: floatingLabel && hasContent(label),
      filled: !empty,
      pinned: isOpen
    });

    const commit = (next: { hsv: MPHsv; alpha: number }, typed?: string) => {
      setModel(next);

      const output = formatColor(next.hsv, alpha ? next.alpha : 1, format);

      setText(typed ?? output);

      if (value === undefined) {
        setUncontrolledValue(output);
      }

      onValueChange?.(output);
    };

    const panel = (
      <ColorPanel
        hsv={model.hsv}
        alphaValue={model.alpha}
        onChange={commit}
        text={text}
        onTextChange={(next) => {
          setText(next);

          const parsed = parseColor(next);

          if (parsed) {
            commit(parsed, next);
          }
        }}
        withAlpha={alpha}
        swatches={swatches}
        editable={editable}
        size={size}
        inert={inert}
        labels={labels}
      />
    );

    /** The swatch in the trigger, over a chequer so a translucent value reads. */
    const preview = (
      <span
        aria-hidden="true"
        className="border-mp-outline-variant block size-5 shrink-0 rounded-full border"
        style={CHECKER_BACKGROUND}
      >
        <span
          className="block size-full rounded-full"
          style={{
            backgroundColor: empty ? 'transparent' : cssColor(model.hsv, alpha ? model.alpha : 1)
          }}
        />
      </span>
    );

    const hidden = name ? <input type="hidden" name={name} value={empty ? '' : written} /> : null;

    if (inline) {
      return (
        <Field.Root
          ref={ref}
          name={name}
          disabled={disabled}
          invalid={hasContent(errorMessage)}
          role={labelled || ariaLabel ? 'group' : undefined}
          aria-label={ariaLabel}
          aria-labelledby={labelled && !ariaLabel ? labelId : undefined}
          aria-describedby={described ? messageId : undefined}
          data-mp-size={size}
          className={['mp-color-picker flex flex-col', STACK_GAP[size], className ?? '']
            .filter(Boolean)
            .join(' ')}
          style={style}
        >
          {hasContent(label) ? (
            <span
              className={[
                META_TEXT,
                disabled ? 'text-mp-on-surface/38' : 'text-mp-on-surface-variant'
              ].join(' ')}
            >
              <span id={labelId}>{label}</span>
              {required ? <span aria-hidden="true"> *</span> : null}
              {/* The panel has no control to carry `required`, so the label
                  says it in words, as a picker's does. */}
              {required ? <span className={VISUALLY_HIDDEN}> {common.required}</span> : null}
            </span>
          ) : null}

          <div ref={panelRef} className="relative">
            {panel}

            <MPFieldValue
              value={empty ? '' : written}
              required={required}
              readOnly={readOnly}
              target={() => panelRef.current?.querySelector<HTMLElement>('[tabindex="0"], input')}
            />
          </div>

          <MPSupportingText id={messageId} description={description} errorMessage={errorMessage} />

          {hidden}
        </Field.Root>
      );
    }

    return (
      <Field.Root
        ref={ref}
        // What `MPForm`'s `errors` are matched by. A popover trigger registers no
        // name of its own, so without this a server's error for the field could
        // not find it.
        name={name}
        disabled={disabled}
        invalid={invalid}
        data-mp-size={size}
        className={[
          'mp-color-picker group flex-col align-top',
          fullWidth ? 'flex w-full' : 'inline-flex w-fit',
          className ?? ''
        ]
          .filter(Boolean)
          .join(' ')}
        style={style}
        {...focusProps}
      >
        <Popover.Root
          open={isOpen}
          onOpenChange={(next) => {
            if (open === undefined) {
              setUncontrolledOpen(next);
            }

            onOpenChange?.(next);
          }}
        >
          <div className="relative w-full">
            <Popover.Trigger
              id={fieldId}
              aria-label={ariaLabel}
              // The label stands in front of what the trigger holds, so the
              // colour is said as its description, before the line under it.
              aria-describedby={
                [labelled || ariaLabel ? valueId : '', described ? messageId : '']
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              disabled={disabled}
              nativeButton
              className={[
                'relative flex w-full items-center gap-2 select-none',
                'appearance-none border-0 bg-transparent font-[inherit] outline-none',
                scale.padding,
                // The × is drawn over the trigger rather than inside it — a
                // button inside a button is not a button — so the room for it
                // has to be taken out of the trigger's own end padding.
                showClear ? 'pe-10' : '',
                scale.height,
                PROSE_TEXT[size],
                disabled
                  ? 'text-mp-on-surface/38 cursor-default'
                  : `text-mp-on-surface ${readOnly ? 'cursor-default' : 'cursor-pointer'}`
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {/* The swatch is the value drawn, so an empty one has nothing to
                  say and gives its place up to the resting label. */}
              {empty && !hinted ? null : preview}
              <span
                id={valueId}
                className={[
                  'min-w-0 flex-1 truncate text-start',
                  empty ? 'text-mp-on-surface-variant' : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {empty ? (hinted ? labels.empty : null) : written}
              </span>
            </Popover.Trigger>

            {showClear ? (
              // Outside the trigger, because a button inside a button is not a
              // button — the browser drops the inner one and the × stops being
              // reachable by keyboard at all.
              <button
                type="button"
                aria-label={labels.clear}
                onClick={() => {
                  if (value === undefined) {
                    setUncontrolledValue('');
                  }

                  // The text box follows `current`, so a clear the owner turns down
                  // leaves it as it was.
                  onValueChange?.('');
                }}
                className={[
                  'group rounded-mp-full text-mp-on-surface-variant absolute inset-y-0',
                  'end-1 my-auto flex size-8 cursor-pointer items-center justify-center',
                  'appearance-none border-0 bg-transparent p-0',
                  'outline-mp-secondary focus-visible:outline-2 focus-visible:outline-offset-1',
                  'focus-visible:outline-solid outline-none'
                ].join(' ')}
              >
                <MPStateLayer />
                <MPIcon icon={CloseIcon} size={CONTROL_ICON[size]} />
              </button>
            ) : null}

            <MPFieldValue
              value={empty ? '' : written}
              required={required}
              readOnly={readOnly}
              target={fieldId}
            />

            <MPFieldOutline label={label} required={required} notched={shrunk} />

            {hasContent(label) ? (
              <MPFieldLabel
                size={size}
                label={label}
                required={required}
                requiredLabel={common.required}
                htmlFor={fieldId}
                textId={labelId}
                shrunk={shrunk}
              />
            ) : null}
          </div>

          <Popover.Portal>
            <Popover.Positioner className={PORTAL_LAYER} sideOffset={4} align="start">
              <Popover.Popup
                aria-label={ariaLabel}
                aria-labelledby={ariaLabel ? undefined : labelled ? labelId : fieldId}
                className={[
                  'mp-color-picker__popup rounded-mp-md shadow-mp-2 bg-mp-surface-container',
                  'text-mp-on-surface p-3 outline-none',
                  PROSE_TEXT[size],
                  FADE
                ].join(' ')}
              >
                {panel}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>

        <MPSupportingText
          id={messageId}
          description={description}
          errorMessage={errorMessage}
          className={scale.padding}
        />

        {hidden}
      </Field.Root>
    );
  }
);
