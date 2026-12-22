import * as React from 'react';
import { MPBox } from '../box/MPBox';
import { MPCheckbox } from '../checkbox/MPCheckbox';
import { MPIcon } from '../icon/MPIcon';
import { MPIconButton } from '../icon-button/MPIconButton';
import { MPTextField } from '../text-field/MPTextField';
import { ArrowRightIcon } from '../../constants/icons';
import { useMPLocale, useMPMessages } from '../../internal/locale';
import { cssLength } from '../../internal/length';
import { TRANSFER } from '../../internal/messages/transfer';
import { fillMessage } from '../../internal/i18n';
import { VISUALLY_HIDDEN } from '../../internal/visually-hidden';
import { useMPColor, useMPSize } from '../../internal/config';
import { useMPDisabled } from '../../internal/fieldset';
import type { MPMessages } from '../../internal/i18n';
import { hasContent, META_TEXT, SHEET_PAD_X } from '../../internal/scale';
import { occurrenceKeys } from '../../internal/occurrence';
import type { MPColor, MPSize, MPVariant } from '../../types';

/** One thing that can be on either side. */
export interface MPTransferItem {
  /** What identifies it, and what `value` is a list of. */
  value: string;
  /** What the row says. */
  label: React.ReactNode;
  /** In the list, but not movable. */
  disabled?: boolean;
}

export interface MPTransferProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'color' | 'defaultValue' | 'onChange'
> {
  /** Everything that can be on either side, in the order both lists show it. */
  items: readonly MPTransferItem[];
  /** What is on the trailing side. Use with `onValueChange` for a controlled pair. */
  value?: readonly string[];
  /** What starts there, for an uncontrolled one. */
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  /** The heading over the leading list. Defaults to the word in `locale`. */
  sourceLabel?: React.ReactNode;
  /** And over the trailing one. */
  targetLabel?: React.ReactNode;
  /**
   * Puts a filter above each list.
   * @default false
   */
  searchable?: boolean;
  /**
   * How tall each list is — a number in pixels, or any CSS length.
   * @default 220
   */
  height?: number | string;
  /** Nothing can be ticked or moved. */
  disabled?: boolean;
  /**
   * How much surface each panel paints, on the **container** ladder — the panels
   * hold rows of somebody else's labels, so they are never dyed.
   * @default 'outlined'
   */
  variant?: MPVariant;
  /**
   * The scale of the whole control: the rows, the headings, the filter and the
   * two arrows.
   * @default 'md'
   */
  size?: MPSize;
  /**
   * Which accent family the ticks and the arrows read.
   * @default 'primary'
   */
  color?: MPColor;
  /**
   * Which language the headings, the arrows and the filter are written in. Falls
   * back to the nearest `MPLocaleProvider`, then to English.
   */
  locale?: string;
  /** Overrides for the words themselves. They win over the translation. */
  labels?: Partial<MPMessages['transfer']>;
}

/** The vertical room in a panel's heading strip and around its rows. */
const STRIP_PAD_Y: Record<MPSize, string> = {
  xs: 'py-1',
  sm: 'py-1.5',
  md: 'py-2',
  lg: 'py-2.5',
  xl: 'py-3'
};

/** And between two rows, which is tighter than between two sections. */
const ROW_PAD_Y: Record<MPSize, string> = {
  xs: 'py-0.5',
  sm: 'py-1',
  md: 'py-1',
  lg: 'py-1.5',
  xl: 'py-2'
};

/**
 * The panel that received nothing, as one frozen set rather than one per render.
 *
 * A fresh `new Set()` every time would be a new prop identity on every render
 * of the side nothing arrived in, which is a re-render for no change at all.
 */
const EMPTY: ReadonlySet<string> = new Set();

/** What one side is handed, so the two panels are literally one function. */
interface PanelProps {
  title: React.ReactNode;
  rows: readonly MPTransferItem[];
  total: number;
  ticked: ReadonlySet<string>;
  /** The values that landed in this panel on the last press. See `mp-row-arrive`. */
  arrived: ReadonlySet<string>;
  onTick: (value: string, ticked: boolean) => void;
  onTickAll: (ticked: boolean) => void;
  search: string;
  onSearch: (search: string) => void;
  searchable: boolean;
  disabled: boolean;
  height: string;
  messages: MPMessages['transfer'];
  variant: MPVariant;
  size: MPSize;
  color: MPColor;
}

function Panel({
  title,
  rows,
  total,
  ticked,
  arrived,
  onTick,
  onTickAll,
  search,
  onSearch,
  searchable,
  disabled,
  height,
  messages,
  variant,
  size,
  color
}: PanelProps) {
  const movable = rows.filter((row) => !row.disabled);
  // Keys that survive the filter. See `internal/occurrence.ts`.
  const rowKeys = React.useMemo(() => occurrenceKeys(rows, (row) => row.value), [rows]);
  const tickedHere = movable.filter((row) => ticked.has(row.value));
  const all = movable.length > 0 && tickedHere.length === movable.length;
  const some = tickedHere.length > 0 && !all;
  const insetX = SHEET_PAD_X[size];
  const titleId = React.useId();

  return (
    <MPBox
      variant={variant}
      size={size}
      padded={false}
      className="mp-transfer__panel flex min-w-0 flex-col overflow-hidden"
    >
      <div
        className={[
          'mp-transfer__heading border-mp-outline-variant flex items-center gap-2 border-b',
          insetX,
          STRIP_PAD_Y[size]
        ].join(' ')}
      >
        {/*
         * The list's own heading *is* the select-all's label, rather than a
         * second string beside it. A tick in a column header with no name is a
         * control a screen reader announces as "checkbox" and nothing else, and
         * "Select all" drawn next to "Available" is the same word twice.
         */}
        <div className="min-w-0 flex-1">
          <MPCheckbox
            size={size}
            color={color}
            checked={all}
            indeterminate={some}
            disabled={disabled || movable.length === 0}
            label={
              <span id={titleId} className="block truncate font-medium">
                {title}
              </span>
            }
            onCheckedChange={(next) => onTickAll(next)}
          />
        </div>
        {/*
         * `tabular-nums` so the count does not jog sideways as it climbs past a
         * digit that happens to be narrower — it changes on every tick, which is
         * exactly when a reader is looking at it.
         */}
        <span className={`text-mp-on-surface-variant shrink-0 tabular-nums ${META_TEXT}`}>
          {tickedHere.length}/{total}
        </span>
      </div>

      {searchable ? (
        <div className={`${insetX} ${STRIP_PAD_Y[size]}`}>
          <MPTextField
            size={size}
            fullWidth
            disabled={disabled}
            placeholder={messages.search}
            aria-label={messages.search}
            value={search}
            onChange={onSearch}
          />
        </div>
      ) : null}

      {/*
        The list is a named group, and the name is the heading already above it.
        Without this the two panels are one undifferentiated run of checkboxes:
        a reader moving by form control hears "Reports, checkbox" twice over and
        has nothing saying which side of the transfer either one is on. The
        heading is reused rather than a second string invented, because a panel
        whose group said something other than its own title would be two names
        for one thing.
      */}
      <div
        role="group"
        aria-labelledby={titleId}
        className={`mp-transfer__list flex flex-col overflow-y-auto overscroll-contain ${insetX} ${STRIP_PAD_Y[size]}`}
        style={{ height }}
      >
        {rows.length === 0 ? (
          <span className={`text-mp-on-surface-variant ${META_TEXT} ${ROW_PAD_Y[size]}`}>
            {messages.empty}
          </span>
        ) : (
          rows.map((row) => (
            <div
              key={rowKeys.get(row)}
              /*
               * A row that has just crossed settles in rather than appearing.
               * The class is on the rows that moved and no others, because
               * adding it to a row already on the page starts the animation
               * there too — a class written unconditionally would replay the
               * whole panel every time anything moved. `styles.css` has the
               * rest of the argument.
               */
              className={[ROW_PAD_Y[size], arrived.has(row.value) ? 'mp-row-arrive' : '']
                .filter(Boolean)
                .join(' ')}
            >
              <MPCheckbox
                size={size}
                color={color}
                label={row.label}
                checked={ticked.has(row.value)}
                disabled={disabled || row.disabled}
                onCheckedChange={(next) => onTick(row.value, next)}
              />
            </div>
          ))
        )}
      </div>
    </MPBox>
  );
}

/** A heading the announcement can say, which is a heading that is a string. */
function listName(label: React.ReactNode, fallback: string): string {
  return typeof label === 'string' && label !== '' ? label : fallback;
}

/**
 * The rows a filter leaves standing.
 *
 * The query is lower-cased once here rather than once per row. That is the same
 * correction `MPCommandPalette` already carries and it is the same reason: the
 * work does not depend on the item, so doing it inside the loop is a throwaway
 * string per row on every keystroke.
 *
 * A label that is not a string is kept rather than dropped. There is no honest
 * way to search markup — an element's text lives in its children and half of it
 * may not be text at all — and a filter that silently hid every rich row would
 * be worse than one that admits it cannot read them.
 */
function filterRows(rows: readonly MPTransferItem[], query: string): readonly MPTransferItem[] {
  if (query === '') {
    return rows;
  }

  const needle = query.toLowerCase();

  return rows.filter(
    (item) => typeof item.label !== 'string' || item.label.toLowerCase().includes(needle)
  );
}

/**
 * Two lists and the arrows between them: everything that could be chosen on one
 * side, everything that has been on the other.
 *
 * This is the shape for a choice that is **long** — the columns in a report, the
 * permissions on a role, the people on a channel — where an
 * [MPCombobox](./combobox) with forty chips in its field stops being readable
 * and a column of forty checkboxes gives no answer at all to "what did I
 * actually pick". Below about a dozen options, one of those two is the smaller
 * component and the better one.
 *
 * ## Ticking is not choosing
 *
 * The two are deliberately separate, and it is the whole of the interaction.
 * `value` is **which side a row is on**; a tick is a mark on a row saying it
 * should move next time an arrow is pressed. So `onValueChange` fires on the
 * arrow and never on a tick, and a caller storing `value` is storing the answer
 * rather than the working.
 *
 * Moving drops the ticks on what moved and keeps the rest: a row that has
 * arrived on the other side is not still waiting to be sent there, and a row the
 * filter was hiding was never part of that press.
 *
 * ## The order never changes
 *
 * Both lists draw in the order of `items`, so a row sent across and back lands
 * where it started. A component that appended to the far list instead would
 * reorder the reader's own list every time they changed their mind.
 *
 * ## Why it is not one component with a `mode`
 *
 * Because the panels are one function called twice, which is what makes the two
 * sides provably identical: the same heading strip, the same select-all, the
 * same filter, the same empty line. The only thing that differs between them is
 * which way its arrow points.
 */
export const MPTransfer = React.forwardRef<HTMLDivElement, MPTransferProps>(function MPTransfer(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    sourceLabel,
    targetLabel,
    searchable = false,
    height = 220,
    disabled: disabledProp = false,
    variant = 'outlined',
    size: sizeProp,
    color: colorProp,
    locale: localeProp,
    labels,
    className,
    ...props
  },
  ref
) {
  const size = useMPSize(sizeProp);
  const disabled = useMPDisabled(disabledProp);
  const color = useMPColor(colorProp);
  const locale = useMPLocale(localeProp);
  const messages = useMPMessages(TRANSFER, locale, labels);

  const [uncontrolled, setUncontrolled] = React.useState<readonly string[]>(defaultValue ?? []);
  const selected = value ?? uncontrolled;

  const [ticked, setTicked] = React.useState<ReadonlySet<string>>(() => new Set());
  /*
   * What landed on the last press, and which side it landed on.
   *
   * A CSS animation runs when the element it is on is inserted, so the class
   * could in principle go on every row and only fire for the ones the browser
   * has just made. It cannot: putting it on a row that is already drawn starts
   * the animation there as well, so an unconditional class would replay both
   * panels the first time anything moved.
   *
   * Held rather than cleared on a timer. The class only does anything at the
   * moment a row's element is created, so a row that keeps it after it has
   * settled is carrying a class that will not run again — and the next press
   * replaces the set. `side` is here so the panel a row *left* does not put the
   * class on nothing while the one it arrived in does.
   */
  const [arrived, setArrived] = React.useState<{
    values: ReadonlySet<string>;
    toTarget: boolean;
  }>(() => ({ values: new Set(), toTarget: true }));
  const [sourceSearch, setSourceSearch] = React.useState('');
  const [targetSearch, setTargetSearch] = React.useState('');

  /*
   * What the last press did, for a reader who cannot see it happen.
   *
   * Nothing on the screen moves except rows in two columns of near-identical
   * rows, and the focus stays on the arrow that was pressed — so without this
   * the press was silent, on the one component whose whole subject is which side
   * a row is on.
   *
   * The `tick` is not decoration. A live region announces what is **added** to
   * it, and moving three rows twice in a row produces the same sentence both
   * times; React would see identical text, leave the DOM alone, and the second
   * press would say nothing. The tick keys the inner element, so each press
   * replaces it and the region has something new to report.
   */
  const [announced, setAnnounced] = React.useState<{ tick: number; text: string } | null>(null);

  const chosen = React.useMemo(() => new Set(selected), [selected]);
  const source = items.filter((item) => !chosen.has(item.value));
  const target = items.filter((item) => chosen.has(item.value));

  /*
   * Ticks belong to rows, so a row that leaves takes its tick with it.
   *
   * The set was only ever added to. A list that is re-fetched, filtered upstream
   * or paged through left every value it had ever held ticked, for the life of
   * the component — invisible, because a tick with no row draws nothing, and not
   * harmless: the same value arriving again came back already ticked, which is a
   * selection the reader did not make.
   *
   * Pruned against `items` rather than on removal, because the component is not
   * told what left — `items` is a prop, and the only thing it can compare is
   * what it has now against what it had.
   */
  React.useEffect(() => {
    const live = new Set(items.map((item) => item.value));

    setTicked((current) => {
      const kept = [...current].filter((value) => live.has(value));

      return kept.length === current.size ? current : new Set(kept);
    });
  }, [items]);

  const commit = (next: string[]) => {
    if (value === undefined) {
      setUncontrolled(next);
    }

    onValueChange?.(next);
  };

  const tick = (item: string, on: boolean) => {
    setTicked((current) => {
      const next = new Set(current);

      if (on) {
        next.add(item);
      } else {
        next.delete(item);
      }

      return next;
    });
  };

  const tickAll = (rows: readonly MPTransferItem[], on: boolean) => {
    setTicked((current) => {
      const next = new Set(current);

      for (const row of rows) {
        if (row.disabled) {
          continue;
        }

        if (on) {
          next.add(row.value);
        } else {
          next.delete(row.value);
        }
      }

      return next;
    });
  };

  const move = (moving: readonly MPTransferItem[], toTarget: boolean) => {
    const moved = moving.filter((item) => !item.disabled && ticked.has(item.value));

    if (moved.length === 0) {
      return;
    }

    const ids = new Set(moved.map((item) => item.value));
    // Rebuilt from `items` rather than appended to, so the trailing list stays in
    // the order the caller wrote and a row sent across and back lands where it
    // started.
    const next = toTarget
      ? items
          .filter((item) => chosen.has(item.value) || ids.has(item.value))
          .map((item) => item.value)
      : selected.filter((item) => !ids.has(item));

    setTicked((current) => new Set([...current].filter((item) => !ids.has(item))));
    setArrived({ values: ids, toTarget });
    setAnnounced((current) => ({
      tick: (current?.tick ?? 0) + 1,
      text: fillMessage(messages.moved, {
        count: String(moved.length),
        // The caller's own heading where it is a string, and the locale's word
        // otherwise: there is no honest way to read a heading out of markup, and
        // a sentence with a hole where the list's name goes is worse than one
        // naming the list by what the library calls it.
        list: listName(
          toTarget ? targetLabel : sourceLabel,
          toTarget ? messages.target : messages.source
        )
      })
    }));
    commit(next);
  };

  const sourceRows = filterRows(source, sourceSearch);
  const targetRows = filterRows(target, targetSearch);
  const canSend = sourceRows.some((item) => !item.disabled && ticked.has(item.value));
  const canReturn = targetRows.some((item) => !item.disabled && ticked.has(item.value));
  const listHeight = cssLength(height);

  const panel = {
    ticked,
    disabled,
    height: listHeight,
    messages,
    variant,
    size,
    color,
    searchable
  };

  return (
    <div
      ref={ref}
      data-mp-size={size}
      className={[
        'mp-transfer grid w-full items-center gap-3',
        /*
         * One column on a phone, three from a medium window up.
         *
         * Side by side is what the component *is* — two lists and the traffic
         * between them — and it is also two lists at 150px each on a 375px
         * screen, where a row's label truncates to three characters and the
         * checkbox beside it is most of the width. Stacking is the honest
         * answer at that size: the same two lists, one under the other, with the
         * arrows turned a quarter so they still point at the list they move
         * things into.
         *
         * MD3's own medium boundary, named rather than written as a width:
         * `mp-medium` is the variant `src/styles.css` registers, which is where
         * `MPGrid` and the layout's sidebars change their minds too. Spelled
         * `min-[600px]:` it was a fourth copy of that number, and one that moved
         * on its own if a consumer moved the others.
         */
        '[grid-template-columns:minmax(0,1fr)]',
        'mp-medium:[grid-template-columns:minmax(0,1fr)_auto_minmax(0,1fr)]',
        className ?? ''
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      <Panel
        {...panel}
        title={hasContent(sourceLabel) ? sourceLabel : messages.source}
        rows={sourceRows}
        total={source.length}
        arrived={arrived.toTarget ? EMPTY : arrived.values}
        onTick={tick}
        onTickAll={(on) => tickAll(sourceRows, on)}
        search={sourceSearch}
        onSearch={setSourceSearch}
      />

      <div className="flex flex-row justify-center gap-2 mp-medium:flex-col">
        <MPIconButton
          size={size}
          color={color}
          variant={variant === 'text' ? 'text' : 'outlined'}
          label={messages.toTarget}
          disabled={disabled || !canSend}
          onClick={() => move(sourceRows, true)}
          // Turned a quarter while the lists are stacked, so the arrow points at
          // the list it sends rows to rather than at the edge of the screen.
          icon={<MPIcon icon={ArrowRightIcon} className="rotate-90 mp-medium:rotate-0" />}
        />
        <MPIconButton
          size={size}
          color={color}
          variant={variant === 'text' ? 'text' : 'outlined'}
          label={messages.toSource}
          disabled={disabled || !canReturn}
          onClick={() => move(targetRows, false)}
          // The same glyph turned, rather than a second one. `rotate-180` is
          // symmetrical about both axes, so it is also correct under RTL — where
          // the lists have already swapped sides and the arrows swap with them.
          // Stacked, the pair points up and down, which has no direction to get
          // wrong.
          icon={<MPIcon icon={ArrowRightIcon} className="-rotate-90 mp-medium:rotate-180" />}
        />
      </div>

      {/*
        One region that stays on the page, with a keyed line inside it. The
        region has to be there before it has anything to say — a live region
        inserted already full is one a screen reader may read at once or not at
        all, and neither is the press being answered.
      */}
      <span className={VISUALLY_HIDDEN} aria-live="polite" aria-atomic="true">
        {announced ? <span key={announced.tick}>{announced.text}</span> : null}
      </span>

      <Panel
        {...panel}
        title={hasContent(targetLabel) ? targetLabel : messages.target}
        rows={targetRows}
        total={target.length}
        arrived={arrived.toTarget ? arrived.values : EMPTY}
        onTick={tick}
        onTickAll={(on) => tickAll(targetRows, on)}
        search={targetSearch}
        onSearch={setTargetSearch}
      />
    </div>
  );
});
