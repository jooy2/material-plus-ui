import * as React from 'react';
import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { MPIcon } from '../icon/MPIcon';
import { ChevronDownIcon } from '../../constants/icons';
import { accentSlots } from '../../internal/accent';
import { linkRel } from '../../internal/link';
import { MPStateLayer } from '../../internal/StateLayer';
import {
  CONTROL_GAP,
  CONTROL_HEIGHT,
  CONTROL_ICON,
  CONTROL_PAD_X,
  CONTROL_TEXT,
  hasContent,
  META_TEXT
} from '../../internal/scale';
import { PORTAL_LAYER } from '../../internal/surface';
import { useMPColor, useMPSize } from '../../internal/config';
import type { MPColor, MPOrientation, MPSize } from '../../types';

/**
 * What every part of a navigation menu inherits from the root.
 *
 * The same arrangement `internal/menu.ts` makes, kept in this file rather than
 * beside it because only this component's own parts read it: an item, its
 * trigger and the links in its panel are three things that exist nowhere else.
 */
interface MPNavigationMenuContextValue {
  size: MPSize;
  keepMounted: boolean;
}

const MPNavigationMenuContext = React.createContext<MPNavigationMenuContextValue>({
  size: 'md',
  keepMounted: false
});

export interface MPNavigationMenuProps extends Omit<
  React.ComponentPropsWithoutRef<'nav'>,
  'color' | 'defaultValue' | 'onChange'
> {
  /**
   * Which way the row runs. `vertical` is a rail whose panels open beside it
   * rather than under it; the arrow keys follow either way.
   * @default 'horizontal'
   */
  orientation?: MPOrientation;
  /** Which item's panel is open, by its `value`. Nullish is closed. */
  value?: string | null;
  /** Which starts open, for an uncontrolled menu. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /**
   * How long the pointer rests on an item before its panel opens, in
   * milliseconds.
   */
  delay?: number;
  /** And how long a panel stays after the pointer leaves. */
  closeDelay?: number;
  /**
   * Distance from the row, in pixels.
   * @default 8
   */
  sideOffset?: number;
  /**
   * The row's height and type scale.
   * @default 'md'
   */
  size?: MPSize;
  /**
   * Which accent family an open item's label reads. The panel itself stays
   * neutral, as MD3's menu surface does.
   * @default 'primary'
   */
  color?: MPColor;
  /**
   * Keeps every panel's links in the page while the panels are closed: in the
   * server's markup, hidden, and in the document from then on.
   *
   * Off by default, which leaves a closed panel out of the page entirely — so
   * the links inside it are not in the HTML a crawler reads and not on the
   * page a crawler renders. Turn it on when the panels hold destinations the
   * site wants found.
   * @default false
   */
  keepMounted?: boolean;
  /**
   * The name the `<nav>` is announced by, through `aria-label` in the rest
   * props.
   *
   * There is deliberately no default. A generic one would say nothing a screen
   * reader was not already saying — it announces an unnamed `<nav>` as
   * "navigation" on its own — so a name is only worth having when it
   * distinguishes this bar from another region on the page.
   *
   * Which is exactly when it becomes necessary: a page with a main bar, a
   * footer's links and a table of contents offers three regions called
   * "navigation" and no way to tell them apart. Name them the moment there is
   * more than one.
   */
  children?: React.ReactNode;
}

export interface MPNavigationMenuItemProps {
  /** The word in the row. */
  label: React.ReactNode;
  /**
   * Makes the item a plain link rather than something that opens a panel.
   *
   * An item with an `href` and no children is a **destination**, and it is
   * announced as one — which is the whole reason a site's navigation is not an
   * [MPMenu](../inputs/menu).
   */
  href?: string;
  /** Where the link opens. Ignored without `href`. */
  target?: string;
  /**
   * The link's relationship to the page. Ignored without `href`.
   *
   * Left unset, a `target="_blank"` destination gets `noopener noreferrer` —
   * the pair that stops the opened page reaching back through `window.opener`.
   * Setting it replaces that rather than adding to it, so a destination that
   * also needs `nofollow` should say `rel="noopener noreferrer nofollow"`.
   */
  rel?: string;
  /**
   * Renders the destination's `<a>` as something else — a router's `Link`, so a press is a
   * client-side navigation and the page is prefetched. `href` and the classes
   * still go through, so `render={<NextLink />}` needs the URL written once.
   * Ignored where there is no link to replace.
   */
  render?: NavigationMenu.Link.Props['render'];
  /** A glyph before the label. */
  startIcon?: React.ReactNode;
  /**
   * Identifies the item, for a controlled menu. Base UI gives each item an
   * identity of its own, so an uncontrolled menu needs none.
   */
  value?: string;
  /** Unavailable. The word stays in the row and opens nothing. */
  disabled?: boolean;
  /**
   * How many columns the panel lays its links out in.
   * @default 1
   */
  columns?: number;
  /** The panel's contents — usually `MPNavigationMenuLink`s. */
  children?: React.ReactNode;
  /**
   * Added to the word in the row — the link, or the trigger that opens the panel
   * — rather than to the panel. The panel is portalled out of this element and
   * carries `mp-navigation-menu__panel`.
   */
  className?: string;
  style?: React.CSSProperties;
}

export interface MPNavigationMenuLinkProps extends Omit<
  React.ComponentPropsWithoutRef<'a'>,
  'color' | 'title'
> {
  /** Where it goes. */
  href: string;
  /** The row's name. */
  title: React.ReactNode;
  /** A second line under it, one step down the scale and muted. */
  description?: React.ReactNode;
  /** A glyph before the title. */
  startIcon?: React.ReactNode;
  /**
   * Renders the row's `<a>` as something else — a router's `Link`, so a press is a
   * client-side navigation and the page is prefetched. `href` and the classes
   * still go through, so `render={<NextLink />}` needs the URL written once.
   * Ignored where there is no link to replace.
   */
  render?: NavigationMenu.Link.Props['render'];
}

/**
 * The panel, and it is MD3's menu surface: `surface-container` at elevation 2
 * under `corner-extra-small` — the same three decisions [MPMenu](../inputs/menu)
 * and [MPSelect](../inputs/select) make. Three floating sheets on one page that
 * did not match would be three surfaces the eye has to learn separately.
 *
 * The transition is opacity **and the viewport's own size**, which is the one
 * place this differs from `FADE`. Base UI resizes one open panel into the next
 * rather than closing and reopening it, and animating that size is what makes
 * crossing the row read as one surface rather than as three.
 */
const POPUP = [
  'mp-navigation-menu__popup rounded-mp-xs shadow-mp-2',
  'bg-mp-surface-container text-mp-on-surface box-border overflow-hidden outline-none',
  'transition-[opacity,width,height] duration-(--mp-sys-motion-duration-short4)',
  'ease-mp-standard data-starting-style:opacity-0 data-ending-style:opacity-0'
].join(' ');

/** The room the panel keeps around its links. */
const PANEL_PAD: Record<MPSize, string> = {
  xs: 'p-1',
  sm: 'p-1.5',
  md: 'p-2',
  lg: 'p-2.5',
  xl: 'p-3'
};

/**
 * One row inside a panel: where it goes, what it is called, and a line saying
 * what is there.
 *
 * A real `<a>`, which is the point of the whole component — a site's navigation
 * is a list of destinations, and a destination that is a `<div>` with a click
 * handler is not in the link list, not on the status bar and not in a crawler's
 * index.
 */
export const MPNavigationMenuLink = React.forwardRef<HTMLAnchorElement, MPNavigationMenuLinkProps>(
  function MPNavigationMenuLink(
    { href, title, description, startIcon, target, rel, className, children, ...props },
    ref
  ) {
    const { size } = React.useContext(MPNavigationMenuContext);

    return (
      <NavigationMenu.Link
        ref={ref}
        href={href}
        target={target}
        // A row in a panel takes its `target` through the rest props like any
        // other `<a>`, so the `rel` that has to go with it is worked out here
        // rather than left to whoever wrote the row.
        rel={linkRel(target, rel)}
        className={[
          'mp-navigation-menu__link group text-mp-on-surface rounded-mp-xs relative flex',
          'min-w-0 cursor-pointer items-start bg-transparent py-2 no-underline',
          // Inside the row, since the panel's edge is right beside it.
          'outline-mp-secondary focus-visible:outline-2 focus-visible:-outline-offset-2',
          'focus-visible:outline-solid outline-none',
          CONTROL_GAP[size],
          CONTROL_PAD_X[size],
          className ?? ''
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        <MPStateLayer />

        {hasContent(startIcon) ? (
          <span className="relative flex h-[1lh] shrink-0 items-center">{startIcon}</span>
        ) : null}

        <span className="relative flex min-w-0 flex-col gap-0.5">
          <span className={`font-medium ${CONTROL_TEXT[size]}`}>{title}</span>
          {hasContent(description) ? (
            <span className={`text-mp-on-surface-variant ${META_TEXT}`}>{description}</span>
          ) : null}
          {children}
        </span>
      </NavigationMenu.Link>
    );
  }
);

/**
 * One word in the row, and what opens under it.
 *
 * With children it is a trigger and a panel; with an `href` and nothing else it
 * is a link — and the difference is not cosmetic. The second is announced as a
 * destination and the first as something that expands.
 */
export function MPNavigationMenuItem({
  label,
  href,
  target,
  rel,
  render,
  startIcon,
  value,
  disabled = false,
  columns = 1,
  children,
  className,
  style
}: MPNavigationMenuItemProps) {
  const { size, keepMounted } = React.useContext(MPNavigationMenuContext);
  const isLink = href !== undefined && !hasContent(children);
  const panelColumns = Number.isFinite(columns) ? Math.max(1, Math.round(columns)) : 1;

  const chrome = [
    'mp-navigation-menu__item group text-mp-on-surface relative inline-flex shrink-0',
    'rounded-mp-full cursor-pointer items-center justify-center bg-transparent',
    'appearance-none border-0 font-[inherit] whitespace-nowrap no-underline select-none',
    'outline-mp-secondary focus-visible:outline-2 focus-visible:outline-offset-2',
    'focus-visible:outline-solid outline-none',
    'transition-colors duration-(--mp-sys-motion-duration-short4)',
    // The open item takes the accent, which is the only place a family reaches
    // this component: the panel under it stays neutral, as MD3's menu does.
    'data-popup-open:text-(--_mp-accent)',
    'data-disabled:text-mp-on-surface/38 data-disabled:cursor-default',
    CONTROL_HEIGHT[size],
    CONTROL_TEXT[size],
    CONTROL_GAP[size],
    CONTROL_PAD_X[size],
    className ?? ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <NavigationMenu.Item value={value}>
      {isLink ? (
        <NavigationMenu.Link
          href={href}
          target={target}
          rel={linkRel(target, rel)}
          render={render}
          className={chrome}
          style={style}
        >
          <MPStateLayer />
          {hasContent(startIcon) ? <span className="relative flex">{startIcon}</span> : null}
          <span className="relative">{label}</span>
        </NavigationMenu.Link>
      ) : (
        <>
          <NavigationMenu.Trigger disabled={disabled} className={chrome} style={style}>
            {disabled ? null : <MPStateLayer className="group-data-popup-open:opacity-8" />}
            {hasContent(startIcon) ? <span className="relative flex">{startIcon}</span> : null}
            <span className="relative">{label}</span>
            {/*
             * Drawn pointing down and turned when the panel is open. A glyph
             * rotating is not a control moving, which is the distinction the
             * library draws everywhere it allows a transform at all.
             */}
            <NavigationMenu.Icon
              className={[
                'relative flex items-center transition-transform',
                'duration-(--mp-sys-motion-duration-short4) ease-mp-standard',
                'data-popup-open:rotate-180'
              ].join(' ')}
            >
              <MPIcon icon={ChevronDownIcon} size={CONTROL_ICON[size]} />
            </NavigationMenu.Icon>
          </NavigationMenu.Trigger>

          <NavigationMenu.Content
            keepMounted={keepMounted}
            // A kept panel is hidden with the attribute, which loses to `grid`
            // unless it is named: the library ships no reset to enforce it.
            className={`mp-navigation-menu__panel grid gap-1 [&[hidden]]:hidden ${PANEL_PAD[size]}`}
            style={
              // Rounded and floored, for the reason `MPGrid` rounds and floors
              // its own column count: the number is written into a `repeat()`,
              // and a `repeat(2.5, …)` or a `repeat(-1, …)` is an invalid
              // declaration that takes the whole grid down with it.
              panelColumns > 1
                ? { gridTemplateColumns: `repeat(${panelColumns}, minmax(0, 1fr))` }
                : undefined
            }
          >
            {children}
          </NavigationMenu.Content>
        </>
      )}
    </NavigationMenu.Item>
  );
}

/**
 * A site's navigation: a row of destinations, some of which open a panel of more
 * of them.
 *
 * ## Why this is not an MPMenu
 *
 * Because of what the rows **are**.
 *
 * An [MPMenu](../inputs/menu) holds actions, so its rows are `menuitem`s and the
 * whole thing is a widget that takes the arrow keys. This holds links, so it is
 * a `<nav>` full of real `<a>`s — which is what puts each destination in a
 * screen reader's link list, on the browser's status bar, on the middle-click
 * menu and in a crawler's index.
 *
 * The rule is short: reach for a menu when the row **does** something, and for
 * this when the row **goes** somewhere.
 *
 * ## One panel, resized
 *
 * One panel is open at a time and it resizes between items rather than closing
 * and reopening, which is Base UI's doing. It is also why the popup animates its
 * width and height as well as its opacity: crossing the row should read as one
 * surface following the pointer, not as three sheets flashing.
 *
 * ## Where it goes
 *
 * In an [MPHeader](../layout/header)'s middle slot, which is what that slot is
 * for. Down the side of a page it is `orientation="vertical"`, which is a rail
 * whose panels open beside it.
 */
export const MPNavigationMenu = React.forwardRef<HTMLElement, MPNavigationMenuProps>(
  function MPNavigationMenu(
    {
      orientation = 'horizontal',
      value,
      defaultValue,
      onValueChange,
      delay,
      closeDelay,
      sideOffset = 8,
      size: sizeProp,
      color: colorProp,
      keepMounted = false,
      className,
      style,
      children,
      ...props
    },
    ref
  ) {
    const size = useMPSize(sizeProp);
    const color = useMPColor(colorProp);
    const context = React.useMemo(() => ({ size, keepMounted }), [size, keepMounted]);

    return (
      <MPNavigationMenuContext.Provider value={context}>
        <NavigationMenu.Root
          ref={ref}
          orientation={orientation}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => onValueChange?.(next)}
          delay={delay}
          closeDelay={closeDelay}
          data-mp-size={size}
          // `flow-root`, so the scroller's negative margins stay inside the bar
          // rather than collapsing through it and making it taller.
          className={['mp-navigation-menu flow-root', className ?? ''].filter(Boolean).join(' ')}
          style={{ ...accentSlots(color), ...style }}
          {...props}
        >
          <NavigationMenu.List
            className={[
              // Base UI renders a `<ul>`, which arrives with a margin, an indent and
              // a marker on every item.
              'flex list-none items-center',
              orientation === 'vertical'
                ? 'm-0 flex-col items-stretch p-0'
                : // A bar wider than the room it is given scrolls along rather
                  // than running past the edge, as three items do on a phone.
                  // The scroller reaches 4px past the bar on every side, the
                  // focus ring's reach, and gives the room back, so a ring on an
                  // item at the edge is not cut off and nothing else moves.
                  '-m-1 flex-row overflow-x-auto overflow-y-hidden p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
              CONTROL_GAP[size]
            ].join(' ')}
          >
            {children}
          </NavigationMenu.List>

          <NavigationMenu.Portal keepMounted={keepMounted}>
            <NavigationMenu.Positioner
              className={PORTAL_LAYER}
              sideOffset={sideOffset}
              collisionPadding={12}
              // The accent slots are declared on the root, and a portalled panel
              // is not inside the root — so the family has to be declared here
              // too or an open item's own panel would resolve against the page.
              style={accentSlots(color)}
            >
              <NavigationMenu.Popup className={POPUP}>
                <NavigationMenu.Viewport />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        </NavigationMenu.Root>
      </MPNavigationMenuContext.Provider>
    );
  }
);
