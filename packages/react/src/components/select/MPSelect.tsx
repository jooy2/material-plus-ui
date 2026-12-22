import * as React from 'react';
import { Select } from '@base-ui/react/select';
import { Field } from '@base-ui/react/field';
import type { BaseUIEvent } from '@base-ui/react/types';
import { MPIcon } from '../icon/MPIcon';
import { CheckIcon, ChevronDownIcon } from '../../constants/icons';
import { MPFieldLabel, MPFieldOutline, useFloatingLabel } from '../../internal/FieldOutline';
import { MPStateLayer } from '../../internal/StateLayer';
import { MPSupportingText } from '../../internal/SupportingText';
import { CONTROL_ICON, PROSE_TEXT, hasContent } from '../../internal/scale';
import { DOT_MOTION_KEPT, MARK_MOTION_KEPT } from '../../internal/mark';
import { FADE, PORTAL_LAYER } from '../../internal/surface';
import { useMPFloatingLabel, useMPSize } from '../../internal/config';
import { useMPDisabled } from '../../internal/fieldset';
import type { MPControlEventProps, MPSize, MPSlots, MPStyleProps } from '../../types';

/**
 * What a select's value may be.
 *
 * Deliberately not generic over arbitrary objects. A select is a form control,
 * its value is what a form submits, and every escape from that — object values,
 * a custom equality, a stringifier for the trigger — buys flexibility by making
 * the common case harder to write. Keep the identifier here and look the object
 * up on the other side.
 */
export type MPSelectValue = string | number;

export interface MPSelectOption {
  /** Submitted, and what `value` and `onValueChange` speak in. */
  value: MPSelectValue;
  /** Shown in the list and in the trigger. Defaults to the value itself. */
  label?: React.ReactNode;
  /** Unavailable, but still listed — the option exists, it just cannot be taken. */
  disabled?: boolean;
}

/**
 * How a chosen row is marked.
 *
 * - `check` — a tick on the chosen rows only, and the chosen row's fill.
 * - `checkbox` — a checkbox on every row, empty until the row is chosen. Only
 *   with `multiple`.
 * - `radio` — a radio on every row, empty until the row is chosen. Only without
 *   `multiple`.
 */
export type MPSelectIndicator = 'check' | 'checkbox' | 'radio';

/** One value, or an array of them, depending on `multiple`. */
type Selection<Multiple extends boolean | undefined> = Multiple extends true
  ? MPSelectValue[]
  : MPSelectValue | null;

/**
 * The same, as a caller hands it in. A `readonly` array is accepted because the
 * select never writes to it, and a caller holding one should not have to copy
 * it first.
 */
type SelectionInput<Multiple extends boolean | undefined> = Multiple extends true
  ? readonly MPSelectValue[]
  : MPSelectValue;

/**
 * The indicators a mode may draw. A checkbox says "any number of these" and a
 * radio says "exactly one", so each belongs to one mode only, and the other one
 * would tell the reader the opposite of what the list does.
 */
type IndicatorFor<Multiple extends boolean | undefined> = Multiple extends true
  ? 'check' | 'checkbox'
  : 'check' | 'radio';

/** A stable empty selection, so a select holding nothing hands Base UI one array. */
const NOTHING: readonly MPSelectValue[] = [];

/** A multiple select's value as a list, whatever a caller handed in. */
const toList = (held: unknown): readonly MPSelectValue[] => {
  if (Array.isArray(held)) {
    return held as readonly MPSelectValue[];
  }

  return held === null || held === undefined ? NOTHING : [held as MPSelectValue];
};

/**
 * The indicator a row draws. Anything other than `check` becomes the control
 * that matches the mode, so a checkbox asked of a single select draws a radio
 * rather than the wrong promise.
 */
const resolveIndicator = (
  requested: MPSelectIndicator | undefined,
  multiple: boolean
): MPSelectIndicator => {
  if (requested === 'check' || (requested === undefined && !multiple)) {
    return 'check';
  }

  return multiple ? 'checkbox' : 'radio';
};

/**
 * The next row that can be taken, stepping `by` rows at a time from `from` and
 * going round the end of the list to its start, or back. `-1` when every row is
 * disabled. A `from` just outside the list, `-1` or the row count, starts the
 * walk at the first or the last row.
 */
const nextRow = (items: readonly MPSelectOption[], from: number, by: 1 | -1): number => {
  const count = items.length;

  for (let step = 1; step <= count; step += 1) {
    const index = (((from + by * step) % count) + count) % count;

    if (!items[index].disabled) {
      return index;
    }
  }

  return -1;
};

/** Whether a selection holds anything at all. */
const isFilled = (held: readonly MPSelectValue[] | MPSelectValue | null): boolean => {
  if (Array.isArray(held)) {
    return held.length > 0;
  }

  return held !== null && held !== '';
};

/**
 * The trigger's own geometry, which is a text field's to the pixel.
 *
 * The same table `MPTextField` keeps, minus the parts a control with no caret has
 * no use for. It is duplicated rather than shared because the two tables answer
 * different questions: a text field's height is its type scale plus padding
 * *because a textarea has to be able to grow past it*, and a trigger's is fixed.
 * They agree today by construction, and the size test is what keeps them
 * agreeing.
 */
const TRIGGER: Record<MPSize, { padding: string; height: string }> = {
  xs: { padding: 'px-2', height: 'h-8' },
  sm: { padding: 'px-3', height: 'h-10' },
  md: { padding: 'px-4', height: 'h-14' },
  lg: { padding: 'px-4', height: 'h-16' },
  xl: { padding: 'px-5', height: 'h-18' }
};

export interface MPSelectProps<Multiple extends boolean | undefined = false>
  extends MPStyleProps, MPControlEventProps<HTMLButtonElement> {
  /**
   * The options, as data. There is no `<MPSelect.Option>` to compose: what a
   * caller has is almost always an array already, and the list has to be
   * available to the trigger before the popup has ever been opened — otherwise
   * a closed select can only show its raw value.
   *
   * ## How long a list this holds
   *
   * Every row is rendered, and there is no windowing. That is the right default
   * — windowing costs a measured container, a scroll listener and a row height
   * the component would have to decide for the caller — and it has a ceiling: a
   * few hundred rows is nothing, a few thousand is a visible pause when the list
   * opens, and past that the answer is a narrower list rather than a faster one.
   *
   * A list somebody has to scroll ten thousand rows of is a list that wanted a
   * filter. Where it genuinely is that long, window it yourself and pass the
   * slice.
   */
  items: readonly MPSelectOption[];
  /**
   * Whether the select holds a set of values rather than one. `value`,
   * `defaultValue` and `onValueChange` then speak in arrays, a row toggles
   * rather than replaces, and the trigger reads the chosen labels joined by
   * `", "` in the order they were chosen.
   * @default false
   */
  multiple?: Multiple;
  /**
   * The chosen value. Use with `onValueChange` for a controlled select. With
   * `multiple` it is an array, and `null` is read as `[]`.
   *
   * **Nothing chosen is `null`**, and it is worth saying out loud because the
   * near miss is quiet. A value with no matching entry in `items` has no label
   * to show, so the trigger draws the value itself: a form holding `0` for "not
   * picked yet" sits there reading `0`. That is the right answer for a value
   * that is real and whose row has not arrived yet — the alternative is a field
   * that says nothing about a value it is holding and will submit — but it is
   * not the answer anybody wants for a sentinel.
   *
   * A multiple select keeps such a value in the array and leaves it out of the
   * trigger: a list of names with a raw identifier among them reads as a
   * mistake, where one raw value standing alone at least says what it is.
   */
  value?: SelectionInput<Multiple> | null;
  /**
   * The value chosen at the start, for an uncontrolled select. `null` is none,
   * and with `multiple` it is an array.
   */
  defaultValue?: SelectionInput<Multiple> | null;
  /**
   * Called with the newly chosen value — a value, not an event. With `multiple`
   * it is the whole new array, in the order the values were chosen: a value
   * added goes to the end, and one taken out leaves the rest where they were.
   */
  onValueChange?: (value: Selection<Multiple>) => void;
  /**
   * How a chosen row is marked.
   *
   * - `check` — a tick on the chosen rows and the chosen row's fill. The
   *   default without `multiple`.
   * - `checkbox` — a checkbox on every row. The default with `multiple`, and
   *   only allowed there.
   * - `radio` — a radio on every row. Only allowed without `multiple`.
   *
   * A checkbox and a radio say before anything is pressed whether the list takes
   * one answer or several, so each belongs to its own mode. The type refuses the
   * other one, and a value that gets past it anyway draws the control that
   * matches the mode.
   */
  indicator?: IndicatorFor<Multiple>;
  /**
   * Whether choosing a row closes the list and hands the focus back to the
   * trigger. Off, the list stays open and the value still changes at once;
   * Escape, Tab, a press outside or on the trigger still close it.
   * @default !multiple
   */
  closeOnSelect?: boolean;
  /**
   * Called when the list opens or closes. A choice that leaves the list open
   * because of `closeOnSelect` does not call it.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Shown in the trigger while nothing is chosen.
   *
   * With a floating label it is held back until the label has risen out of its
   * way, which is the moment the select is focused or opened. Two greyed strings
   * in one box is not a hint, it is a collision.
   */
  placeholder?: React.ReactNode;
  /**
   * Label for the select, drawn in the outline's notch and — while nothing is
   * chosen, the popup is shut and there is no `startIcon` — resting on the
   * trigger's own line where the placeholder would be. See `floatingLabel`.
   */
  label?: React.ReactNode;
  /** The accessible name, for a select with no visible `label`. */
  'aria-label'?: string;
  /**
   * Whether the label rests on the trigger's line while there is nothing to make
   * room for, and rises into the notch on focus or on the first choice.
   *
   * `false` pins it in the notch, which is the one thing a floating label costs:
   * a select with a label and one without no longer sit at the same height in a
   * form until both are answered. A `startIcon` holds the label up regardless —
   * the icon is already standing where the resting label would be.
   * Left out, the nearest `MPConfigProvider`'s `floatingLabel` decides.
   * @default true
   */
  floatingLabel?: boolean;
  /** The line under the control. Replaced by `errorMessage` when there is one. */
  description?: React.ReactNode;
  /**
   * The message under the control. Its presence is also what puts the select
   * into its error state.
   */
  errorMessage?: React.ReactNode;
  /** Content placed before the value — an `MPIcon`, usually. */
  startIcon?: React.ReactNode;
  /**
   * Marks the select required, both to assistive technology and to the label.
   * With `multiple` it asks for at least one value.
   */
  required?: boolean;
  /** Greys the select out and stops it opening. */
  disabled?: boolean;
  /**
   * Shows the value without allowing it to be changed, and stays focusable. The
   * list still opens, so the options can be read.
   */
  readOnly?: boolean;
  /**
   * Name of the form control. With `multiple` the form gets one entry per value
   * under it, so `FormData.getAll(name)` returns every chosen value.
   */
  name?: string;
  /**
   * The id put on the trigger and pointed at by the label. Generated when it is
   * left out.
   */
  id?: string;
  /**
   * Added to the select's outermost element — the box around the trigger and its
   * supporting line. It is not the trigger, and it is not the popup: the popup is
   * portalled out of this element entirely.
   */
  className?: string;
  style?: React.CSSProperties;
  /**
   * A class name for a part `className` cannot reach.
   *
   * The list renders at the end of `<body>`, outside the element `className`
   * lands on — no selector written against the root will ever find it — and the
   * options are drawn from `options` rather than written by the caller, so there
   * is no element of theirs to put a class on.
   *
   * - `popup` — the sheet the options are drawn on.
   * - `item` — every option in it.
   */
  classNames?: MPSlots<'popup' | 'item'>;
}

/**
 * `MPSelect` as a caller sees it: generic over `multiple`, so passing it is what
 * makes `value` an array and `indicator` a checkbox rather than a radio.
 * `forwardRef` drops a component's type parameters, which is why the export is
 * cast back to this.
 */
type MPSelectComponent = <Multiple extends boolean | undefined = false>(
  props: MPSelectProps<Multiple> & React.RefAttributes<HTMLButtonElement>
) => React.ReactElement | null;

/** The props inside the component, where `multiple` may be either. */
type SelectProps = MPSelectProps<boolean | undefined>;

/**
 * A Material Design select: one value chosen from a list, or with `multiple`, a
 * set of them.
 *
 * The trigger is `MPTextField`'s shell wearing a chevron, and that is the point:
 * a form where the dropdown is a different height, radius or outline weight from
 * the fields around it is a form that looks assembled rather than designed. The
 * notched outline, the label in the notch and the supporting text underneath are
 * the same components the field uses.
 *
 * The popup is `surface-container` at elevation 2 — the one surface in this
 * library that genuinely floats, and the only one that carries a shadow by
 * default. A chosen row is marked with a tick rather than only with a highlight,
 * because a highlight is also what the keyboard's cursor looks like, and a list
 * where "selected" and "where the arrow keys are" are the same colour is a list
 * you cannot read.
 *
 * Base UI owns everything hard here: positioning and flipping the popup, the
 * focus trap, typeahead, and the hidden input that makes the whole thing submit
 * with a form.
 */
export const MPSelect = React.forwardRef<HTMLButtonElement, SelectProps>(function MPSelect(
  {
    items,
    multiple = false,
    value,
    defaultValue,
    onValueChange,
    indicator: indicatorProp,
    closeOnSelect: closeOnSelectProp,
    onOpenChange,
    onKeyDown,
    onKeyUp,
    onFocus,
    onBlur,
    onClick,
    onDoubleClick,
    onContextMenu,
    placeholder,
    label,
    'aria-label': ariaLabel,
    floatingLabel: floatingLabelProp,
    description,
    errorMessage,
    startIcon,
    size: sizeProp,
    fullWidth = false,
    required = false,
    disabled: disabledProp = false,
    readOnly = false,
    name,
    id,
    classNames,
    className,
    style
  },
  ref
) {
  const size = useMPSize(sizeProp);
  const disabled = useMPDisabled(disabledProp);
  const floatingLabel = useMPFloatingLabel(floatingLabelProp);
  const invalid = hasContent(errorMessage);
  const scale = TRIGGER[size];
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;

  const isMultiple = multiple === true;
  const indicator = resolveIndicator(indicatorProp, isMultiple);
  const closeOnSelect = closeOnSelectProp ?? !isMultiple;
  const actionsRef = React.useRef<Select.Root.Actions | null>(null);
  const popupRef = React.useRef<HTMLDivElement | null>(null);

  /*
   * A multiple select hands Base UI an array and nothing else: `null` and a
   * missing value become the one shared empty array, so a select that holds
   * nothing is not handed a new array on every render — which Base UI would
   * take for a change of value each time.
   */
  const baseValue = React.useMemo(
    () => (isMultiple && value !== undefined ? toList(value) : value),
    [isMultiple, value]
  );
  const baseDefault = isMultiple ? toList(defaultValue) : defaultValue;

  /*
   * Two states the select did not need until the label started moving.
   *
   * `chosen` is only ever read to answer "is there anything in here" — the value
   * itself stays Base UI's, so an uncontrolled select is still uncontrolled and
   * this is a copy rather than a second source of truth. `open` is here because
   * Base UI moves focus into the popup, so the trigger blurs the instant the
   * list appears and the label would fall back down over a select that is
   * plainly being answered.
   */
  const [chosen, setChosen] = React.useState<readonly MPSelectValue[] | MPSelectValue | null>(
    () => (baseDefault ?? null) as readonly MPSelectValue[] | MPSelectValue | null
  );
  const [open, setOpen] = React.useState(false);
  const current = baseValue === undefined ? chosen : baseValue;
  const { shrunk, hinted, focusProps } = useFloatingLabel({
    floating: floatingLabel && hasContent(label),
    filled: isFilled(current as readonly MPSelectValue[] | MPSelectValue | null),
    pinned: open || !!startIcon
  });

  // Base UI reads this to render the chosen option's *label* in the trigger
  // rather than its raw value, which is the only way a closed select can say
  // "Seoul" for `value="kr-11"` before the popup has ever been mounted.
  const baseItems = React.useMemo(
    () => items.map((item) => ({ label: item.label ?? String(item.value), value: item.value })),
    [items]
  );

  // The first option holding each value, for the joined text of a multiple
  // select. A value no option holds is not in here, which is what leaves it out.
  const labelOf = React.useMemo(() => {
    const labels = new Map<MPSelectValue, React.ReactNode>();

    for (const item of items) {
      if (!labels.has(item.value)) {
        labels.set(item.value, item.label ?? String(item.value));
      }
    }

    return labels;
  }, [items]);

  /**
   * What a multiple trigger reads: the chosen labels joined by `", "`, in the
   * order they were chosen, or the placeholder while there are none.
   *
   * Base UI only draws the placeholder when the value is left to it, and a
   * value given a function of its own is not, so the placeholder is drawn here
   * too, withheld while a floating label rests in its place.
   */
  const renderChosen = (held: unknown) => {
    const list = toList(held);

    if (list.length === 0) {
      return hinted ? placeholder : null;
    }

    return list
      .filter((each) => labelOf.has(each))
      .map((each, index) => (
        <React.Fragment key={`${index}:${String(each)}`}>
          {index > 0 ? ', ' : null}
          {labelOf.get(each)}
        </React.Fragment>
      ));
  };

  /*
   * Everything the trigger could say, laid out unseen to give it its width:
   * every label, the placeholder, and a floating label, which rests where the
   * value is written and at the value's size. The value itself counts for
   * nothing there — see `mp-select__value` below — so a trigger that is not
   * full width holds one width whatever is chosen, and choosing a shorter
   * option does not pull the field out from under the pointer that chose it.
   */
  const samples = fullWidth
    ? null
    : [
        ...items.map((item) => item.label ?? String(item.value)),
        placeholder,
        floatingLabel ? label : null
      ].filter(hasContent);

  /**
   * Bridges the one direction Base UI does not offer: it closes a single
   * select on every choice, and here a choice may leave the list open. The
   * close is cancelled, and since nothing about the list changed, nobody is
   * told about it.
   */
  const onBaseOpenChange = (nextOpen: boolean, details: Select.Root.ChangeEventDetails) => {
    if (!nextOpen && !closeOnSelect && details.reason === 'item-press') {
      details.cancel();

      return;
    }

    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  /**
   * And the other direction: a multiple select never closes on a choice in
   * Base UI, so one asked to is closed here, through the root's own close,
   * which hands the focus back to the trigger as Escape does.
   */
  const onBaseValueChange = (next: unknown, details: Select.Root.ChangeEventDetails) => {
    const normalized = isMultiple ? [...toList(next)] : ((next ?? null) as MPSelectValue | null);

    setChosen(normalized);
    onValueChange?.(normalized);

    if (isMultiple && closeOnSelect && details.reason === 'item-press') {
      actionsRef.current?.close();
    }
  };

  /**
   * The arrows, Home and End, walked here rather than by Base UI, whose select
   * stops on a disabled row and at either end of the list. A row that cannot be
   * taken is passed over, and the arrows go round from the last row to the
   * first and back, as the Flutter select does.
   *
   * The highlight moves by focusing the row, which is how Base UI's own list
   * moves it: a row that takes focus becomes the highlighted one. Base UI's own
   * handler is then skipped, and the key is stopped here, as Base UI stops it.
   */
  const walkList = (event: BaseUIEvent<React.KeyboardEvent<HTMLElement>>) => {
    const rows = [...(popupRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    const count = items.length;

    // Rows that are not one to one with the items, such as a list still being
    // drawn, are left to Base UI rather than walked by the wrong index.
    if (count === 0 || rows.length !== count) {
      return;
    }

    // From the lit row, or the chosen one while none is lit: a key can come
    // before the list has lit the row it opens on.
    const lit = rows.findIndex((row) => row.hasAttribute('data-highlighted'));
    const from = lit < 0 ? rows.findIndex((row) => row.hasAttribute('data-selected')) : lit;
    let to: number;

    switch (event.key) {
      case 'ArrowDown':
        to = nextRow(items, from, 1);
        break;
      case 'ArrowUp':
        to = nextRow(items, from < 0 ? count : from, -1);
        break;
      case 'Home':
        to = nextRow(items, -1, 1);
        break;
      case 'End':
        to = nextRow(items, count, -1);
        break;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.preventBaseUIHandler();

    if (to >= 0) {
      rows[to].focus({ preventScroll: true });
      rows[to].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  /**
   * The same walk for a key the trigger still gets while the list is open. The
   * focus follows a press into the list a moment after the list is drawn, and
   * a key pressed in between is the trigger's, where Base UI would light the
   * first or the last row whether or not it can be taken.
   */
  const onTriggerKeyDown = (event: BaseUIEvent<React.KeyboardEvent<HTMLButtonElement>>) => {
    onKeyDown?.(event);

    if (open && !event.baseUIHandlerPrevented) {
      walkList(event);
    }
  };

  return (
    <Field.Root
      className={[
        'mp-select group flex-col align-top',
        fullWidth ? 'flex w-full' : 'inline-flex w-fit',
        className ?? ''
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      disabled={disabled}
      invalid={invalid}
      data-mp-size={size}
      {...focusProps}
    >
      <Select.Root
        id={fieldId}
        name={name}
        items={baseItems}
        multiple={isMultiple}
        value={baseValue}
        defaultValue={baseDefault}
        onValueChange={onBaseValueChange}
        onOpenChange={onBaseOpenChange}
        actionsRef={actionsRef}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
      >
        {/*
         * The shell. `relative` so the outline can fill it and the label can sit
         * on its top edge; the `group` stays on the Field above, which is where
         * the validity and disabled attributes the outline reads actually live.
         */}
        <div className="relative w-full">
          <Select.Trigger
            ref={ref}
            aria-label={ariaLabel}
            // The caller's, on the trigger — the element that has the focus and
            // takes the keystrokes — rather than on the field around it. Base UI
            // still answers the keys it owns, unless one of these prevents it.
            onKeyDown={onTriggerKeyDown}
            onKeyUp={onKeyUp}
            onFocus={onFocus}
            onBlur={onBlur}
            onClick={onClick}
            onDoubleClick={onDoubleClick}
            onContextMenu={onContextMenu}
            className={[
              'relative flex w-full items-center gap-2 select-none',
              'appearance-none border-0 bg-transparent font-[inherit] outline-none',
              scale.padding,
              scale.height,
              PROSE_TEXT[size],
              disabled
                ? 'text-mp-on-surface/38 cursor-default'
                : `text-mp-on-surface ${readOnly ? 'cursor-default' : 'cursor-pointer'}`
            ].join(' ')}
          >
            {startIcon ? (
              <span
                className={[
                  'flex shrink-0 items-center',
                  disabled ? 'text-mp-on-surface/38' : 'text-mp-on-surface-variant'
                ].join(' ')}
              >
                {startIcon}
              </span>
            ) : null}

            {/*
             * The value is `width: 0; min-width: 100%`, and both halves are
             * needed. An ellipsis clips what is drawn, but the text still counts
             * in the trigger's intrinsic width, so a trigger sized to its
             * content would follow its value — and a multiple one would grow
             * with every value chosen. A width of zero takes it out of that
             * measurement, and a percentage `min-width` resolves to nothing
             * while the width is being measured and to the whole cell once it
             * has been, so the value still fills the trigger, a full-width one
             * included. The samples beside it are what the cell is measured by.
             */}
            <span className="mp-select__value min-w-0 flex-1">
              {samples?.map((sample, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className="invisible block h-0 overflow-hidden whitespace-nowrap"
                >
                  {sample}
                </span>
              ))}
              {isMultiple ? (
                <Select.Value className={VALUE + (disabled ? ` ${VALUE_DISABLED}` : '')}>
                  {renderChosen}
                </Select.Value>
              ) : (
                <Select.Value
                  className={VALUE + (disabled ? ` ${VALUE_DISABLED}` : '')}
                  // Withheld while a floating label is resting in the same place.
                  placeholder={hinted ? placeholder : undefined}
                />
              )}
            </span>

            <Select.Icon
              className={[
                'flex shrink-0 items-center',
                // The chevron is the one thing here that may turn: it is a glyph
                // rather than a label, so nothing about it is resampled.
                'transition-transform duration-(--mp-sys-motion-duration-short4)',
                'data-popup-open:rotate-180',
                disabled ? 'text-mp-on-surface/38' : 'text-mp-on-surface-variant'
              ].join(' ')}
            >
              <MPIcon icon={ChevronDownIcon} size={CONTROL_ICON[size]} />
            </Select.Icon>
          </Select.Trigger>

          <MPFieldOutline label={label} required={required} notched={shrunk} />

          {hasContent(label) ? (
            <MPFieldLabel
              size={size}
              label={label}
              required={required}
              htmlFor={fieldId}
              shrunk={shrunk}
            />
          ) : null}
        </div>

        <Select.Portal>
          <Select.Positioner className={PORTAL_LAYER} sideOffset={4} alignItemWithTrigger={false}>
            <Select.Popup
              ref={popupRef}
              className={[
                'mp-select__popup rounded-mp-xs shadow-mp-2 bg-mp-surface-container p-2',
                'text-mp-on-surface min-w-[var(--anchor-width)] outline-none',
                PROSE_TEXT[size],
                FADE,
                classNames?.popup ?? ''
              ]
                .filter(Boolean)
                .join(' ')}
              onKeyDown={walkList}
            >
              <Select.List className="max-h-[min(20rem,var(--available-height))] overflow-y-auto overscroll-contain">
                {items.map((item, index) => (
                  <Select.Item
                    /* The value *and* its place in the list, for the reason
                       `MPColorPicker`'s swatches are keyed that way: a caller's
                       array may legitimately hold the same value twice, and a
                       duplicate key is a React warning plus a reconciliation
                       that goes wrong the moment the list is reordered — two
                       rows swapping their state rather than their places. */
                    key={`${index}:${String(item.value)}`}
                    value={item.value}
                    disabled={item.disabled}
                    className={[
                      'mp-select__item group rounded-mp-xs relative flex cursor-pointer items-center',
                      classNames?.item ?? '',
                      'gap-3 py-2 pe-3 ps-2 select-none outline-none',
                      'transition-[background-color,color]',
                      'duration-(--mp-sys-motion-duration-short4)',
                      // The fill is the tick's companion. A row that draws a
                      // checkbox or a radio lets the control carry the state
                      // and leaves its text as it was.
                      indicator === 'check' ? 'data-selected:text-mp-on-secondary-container' : '',
                      indicator === 'check' ? 'data-selected:bg-mp-secondary-container' : '',
                      'data-disabled:text-mp-on-surface/38 data-disabled:cursor-default'
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {/* The highlight is a state layer rather than a background,
                        which is the same row `MPMenu` draws and for two reasons.

                        A background can only be replaced: the chosen row already
                        has one, so a highlight written as a second
                        `background-color` puts two utilities of equal
                        specificity on the row and leaves which one wins to the
                        order Tailwind sorted them in — where the selected fill
                        happened to win, and the cursor became invisible on the
                        one row it is most often sitting on.

                        And a layer fades. The row's own colours have a
                        transition of their own now; the wash rides the state
                        layer's, so a list responds to the arrow keys instead of
                        flashing at them.

                        `data-highlighted` rather than `:hover`: it is also where
                        the arrow keys are, so the mouse and the keyboard light
                        the same row. */}
                    <MPStateLayer className="group-data-highlighted:opacity-8 group-data-disabled:opacity-0" />

                    {/* The box is always there and only the tick comes and goes:
                        an indicator that is not rendered at all takes its column
                        with it, and every label in the list shifts sideways as
                        the selection moves down it.

                        `keepMounted`, and the tick drawn off `data-selected`
                        rather than off Base UI's two transition frames. This
                        part returns `null` the instant its row stops being the
                        chosen one, so `data-ending-style` never reaches the DOM
                        — a tick that eased in disappeared in a frame, which in a
                        list where the selection *moves* is the half of the event
                        the eye is following. `internal/mark.ts` has the rest. */}
                    <span className="flex size-5 shrink-0 items-center justify-center">
                      {indicator === 'checkbox' ? (
                        <ItemCheckbox />
                      ) : indicator === 'radio' ? (
                        <ItemRadio />
                      ) : (
                        <Select.ItemIndicator
                          keepMounted
                          className={`mp-select__mark ${MARK_MOTION_KEPT}`}
                        >
                          <MPIcon icon={CheckIcon} size={18} />
                        </Select.ItemIndicator>
                      )}
                    </span>
                    <Select.ItemText className="min-w-0 flex-1 truncate">
                      {item.label ?? String(item.value)}
                    </Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>

      <MPSupportingText
        description={description}
        errorMessage={errorMessage}
        className={scale.padding}
      />
    </Field.Root>
  );
}) as MPSelectComponent;

/*
 * The checkbox and the radio a row draws are pictures of the option's state,
 * not controls. The option is the one thing in the row that can be pressed or
 * focused, so these are `aria-hidden` with no role and no handler: a real
 * checkbox inside an option would nest one control in another and be announced
 * twice.
 *
 * They are `MPCheckbox`'s box and `MPRadio`'s ring at the default size, in the
 * column the tick already stands in, and both stay mounted on every row so that
 * only the mark moves — on the timing `internal/mark.ts` gives every mark in
 * the library. The fill is `primary`, the colour the trigger's outline takes
 * when it is focused, and the class names rather than inline colours are what
 * reach the popup in its portal.
 */

/**
 * The value in the trigger. The placeholder is muted the same way a text
 * field's is, so an empty select and an empty field read as equally empty.
 */
const VALUE =
  'block w-0 min-w-full truncate text-start data-placeholder:text-mp-on-surface-variant';

const VALUE_DISABLED = 'data-placeholder:text-mp-on-surface/38';

const CHECKBOX = [
  'mp-select__checkbox box-border flex size-[18px] shrink-0 items-center justify-center',
  'rounded-[calc(var(--mp-sys-shape-corner-extra-small)/2)] border-2',
  'transition-[background-color,border-color] duration-(--mp-sys-motion-duration-short4)',
  'border-mp-on-surface-variant',
  'group-data-selected:bg-mp-primary group-data-selected:text-mp-on-primary',
  'group-data-selected:border-transparent',
  'group-data-disabled:border-mp-on-surface/38',
  'group-data-disabled:group-data-selected:border-transparent',
  'group-data-disabled:group-data-selected:bg-mp-on-surface/38',
  'group-data-disabled:group-data-selected:text-mp-surface'
].join(' ');

const RADIO = [
  'mp-select__radio box-border flex size-5 shrink-0 items-center justify-center',
  'rounded-full border-2',
  'transition-[border-color] duration-(--mp-sys-motion-duration-short4)',
  'border-mp-on-surface-variant group-data-selected:border-mp-primary',
  'group-data-disabled:border-mp-on-surface/38',
  'group-data-disabled:group-data-selected:border-mp-on-surface/38'
].join(' ');

/*
 * A forced-colours mode drops background colours, and the dot is nothing but
 * one, so a chosen radio would read as an empty ring. It keeps its colour there
 * and takes the system's own colour for a selection. The checkbox's tick is a
 * stroke in the current colour and survives on its own.
 */
const DOT = [
  'mp-select__mark size-2.5 rounded-full',
  'bg-mp-primary group-data-disabled:bg-mp-on-surface/38',
  'forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]',
  'forced-colors:group-data-disabled:bg-[GrayText]',
  DOT_MOTION_KEPT
].join(' ');

const ItemCheckbox = () => (
  <span aria-hidden="true" className={CHECKBOX}>
    <Select.ItemIndicator keepMounted className={`mp-select__mark flex ${MARK_MOTION_KEPT}`}>
      <MPIcon icon={CheckIcon} size={16} strokeWidth={3} />
    </Select.ItemIndicator>
  </span>
);

// The dot is the indicator itself, and `children={null}` is what keeps it
// empty: given no children, Base UI fills an indicator with a ✔️ of its own.
const ItemRadio = () => (
  <span aria-hidden="true" className={RADIO}>
    <Select.ItemIndicator keepMounted className={DOT} children={null} />
  </span>
);
