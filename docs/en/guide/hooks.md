---
title: Hooks
order: 2
---

# Hooks

<p class="mp-lede">The machinery the library was already running, with a name you can import. Every one of these existed inside the components first; what is new is that your own code can ask the same question and get the same answer.</p>

::: fw flutter

Hooks are React-only. A hook is how a React component subscribes to something, and a Flutter widget already subscribes through an `InheritedWidget` such as `MediaQuery`, so each of these is a line or two of Dart:

| Hook | In Flutter |
| --- | --- |
| `useMPColorScheme` | `MPTheme.of(context).brightness` is the scheme in force, and `MediaQuery.platformBrightnessOf(context)` the device's. To choose one, put `MPTheme(brightness:)` above the app and keep the choice in your own state and storage |
| `useMPWindowClass` | `MPConfigProvider.of(context).windowClassOf(MediaQuery.sizeOf(context).width)` |
| `useMPReducedMotion` | `MediaQuery.disableAnimationsOf(context)` |
| `useMPShortcut` | `CallbackShortcuts`, or `Shortcuts` with `Actions`. `MPShortcut` draws the keys and leaves binding them to these |
| `useMPPlatform` | `defaultTargetPlatform`, from `package:flutter/foundation.dart` |
| `useMPDisclosure` | A `bool` on a `State` and `setState`, or a `ValueNotifier<bool>` with a `ValueListenableBuilder` |
| `useMPMediaQuery` | `MediaQuery`'s own accessors, such as `MediaQuery.highContrastOf(context)` |
| `useMPElementSize` | `LayoutBuilder`, which rebuilds with the constraints its box is given |
| `useMPOnScreen` | `trigger: MPAnimateTrigger.visible` on an `MPAnimate*` widget does its own watching. For anything else, Flutter has no visibility callback built in, and a package such as `visibility_detector` adds one |
| `useMPLocale` | `MPLocaleProvider.maybeOf(context)`, or `MPConfigProvider.maybeOf(context)?.locale` |
| `useMPSnackbar` | `MPSnackbarProvider.of(context)` |
| `useMPConfirm` | `MPConfirmProvider.of(context)` |

The rest of this page, demos included, is about the React package.

:::

That is the whole of why they are exported. A page that wants one more decision than a prop covers had to write out breakpoints, platform detection or a media query again — in numbers that had to match the library's, or the layout disagreed with itself at one width and nobody could find out why.

| Hook | Answers |
| --- | --- |
| [`useMPColorScheme`](#usempcolorscheme) | The page's colour scheme, and how to change it |
| [`useMPWindowClass`](#usempwindowclass) | Which of Material's five window size classes the window is in |
| [`useMPReducedMotion`](#usempreducedmotion) | Whether the reader asked for less motion |
| [`useMPShortcut`](#usempshortcut) | Runs something when a keystroke arrives |
| [`useMPPlatform`](#usempplatform) | Which keyboard the reader is on |
| [`useMPDisclosure`](#usempdisclosure) | Open, and the three ways to change it |
| [`useMPMediaQuery`](#usempmediaquery) | Whether a media query matches |
| [`useMPElementSize`](#usempelementsize) | How big an element is |
| [`useMPOnScreen`](#usemponscreen) | Whether an element is on screen |
| [`useMPLocale`](../design/localization.md#_3-nothing-at-all) | The language in force at this point in the tree |
| [`useMPSnackbar`](../components/feedback/snackbar.md) | Raises snackbars from anywhere under the provider |
| [`useMPConfirm`](../components/hooks/confirm.md) | Asks a question from anywhere under the provider, and waits for the answer |

The last three live with the provider they read, the way a hook that reads a context should. The rest have no component of their own.

The first five were machinery the components were already running. The last four are the general form of something the library does several times over and could not export as it stood: `useMPWindowClass` watches four media queries and `useMPMediaQuery` is one, `MPTabs` measures its own bar and `useMPElementSize` is that measurement, `trigger="visible"` watches an element cross the viewport and `useMPOnScreen` is the watching without the animation.

## `useMPColorScheme`

```tsx
const { resolved, toggle } = useMPColorScheme();

<MPIconButton
  icon={<MPIcon icon={resolved === 'dark' ? SunIcon : MoonIcon} />}
  label="Switch theme"
  onClick={toggle}
/>;
```

<Demo src="hooks/color-scheme" :minHeight="260" :flutter="false">

<<< @/.vitepress/demos/hooks/color-scheme.tsx

</Demo>

The stylesheet has always had the switch — `prefers-color-scheme`, and `data-mp-scheme` for a page that drives it itself. What it did not have was anything to drive it _with_, so every application wrote the same three things: a piece of state, a `localStorage` round trip, and a script in the `<head>` to stop the first paint flashing.

| Returns     | Type                            | Meaning                        |
| ----------- | ------------------------------- | ------------------------------ |
| `scheme`    | `'light' \| 'dark' \| 'system'` | What was **chosen**            |
| `resolved`  | `'light' \| 'dark'`             | What is **painted**            |
| `isSystem`  | `boolean`                       | Whether the choice is `system` |
| `setScheme` | `(scheme) => void`              | Chooses one                    |
| `toggle`    | `() => void`                    | The other of the two           |

| Argument             | Type     | Default             | Meaning                        |
| -------------------- | -------- | ------------------- | ------------------------------ |
| `options.storageKey` | `string` | `'mp-color-scheme'` | Where the choice is remembered |

### Three states, not two

`'system'` is the **absence of a choice** rather than a third scheme, and keeping it is the point. A reader who has never touched the toggle should follow their operating system _as it changes_ — including at sunset, which is when a two-state hook stops tracking and a page goes light in a dark room.

Bind a settings control to `scheme` and draw with `resolved`. A two-way toggle bound to `scheme` cannot express "follow the system" at all, which is why `toggle` exists separately: from `'system'` it goes to the opposite of what is currently painted, never back to the scheme the reader is already looking at.

### One page, one answer

The choice lives in a module-level store rather than in each caller's state, so a header's toggle and a settings screen's radio group are looking at the same thing. Two components each holding `useState` would show what they last set and neither would hear about the other.

### What it writes

`data-mp-scheme` on `<html>` — and `'system'` **removes** the attribute rather than writing the word, which is how the media query gets its say back.

It deliberately does not touch `.dark`. That class is what a project's own Tailwind keys on, and a library reaching in to toggle a class it did not put there is a library editing somebody else's markup. A page that wants both is one line of its own:

```tsx
useEffect(() => {
  document.documentElement.classList.toggle('dark', resolved === 'dark');
}, [resolved]);
```

### The first paint

A hook runs **after** the browser has painted, so a reader who chose dark gets a white page for a frame. The only thing that can run earlier is a synchronous script in the `<head>`:

```tsx
import { mpColorSchemeScript } from 'material-plus-ui';

<head>
  <script dangerouslySetInnerHTML={{ __html: mpColorSchemeScript() }} />
</head>;
```

It reads the same key the hook does, writes the same attribute, and does nothing at all when the stored value is absent or `system` — leaving the media query to answer, which it does before the first paint anyway.

Pass it the **same** `storageKey` you pass the hook. Two different keys is a page that paints one scheme and then corrects itself to the other, which is the flash this exists to remove.

It returns the source rather than the tag, so a page under a Content Security Policy without `unsafe-inline` can give the tag a nonce of its own. It cannot be a `<script src>`: a fetch is exactly the delay being avoided.

It imports nothing that renders, so a server component — a Next.js root layout — can call it. The script writes `data-mp-scheme` onto `<html>` before React has seen the page, so give `<html>` `suppressHydrationWarning` or React reports the attribute it did not render. Without the script the hook still draws a remembered choice, once the page has hydrated.

### Sharp edges

- **Storage can fail and that is handled.** Reading and writing `localStorage` throws in a private window in some browsers and behind some cookie policies. Both are caught — the toggle works for the visit and the choice is simply not remembered.
- **An attribute already on the page wins over storage.** A page that ran the script, or rendered `data-mp-scheme` from a cookie on the server, is already painting a scheme; that is the true one, and reporting storage instead would disagree with the screen.
- **It sets the scheme for the whole document.** For a _region_ — a dark editor panel in a light page — put `data-mp-scheme` on that element yourself. Both directions work; see [Colour](../design/color.md#dark-mode).

## `useMPWindowClass`

```tsx
import { useMPWindowClass } from 'material-plus-ui';

const size = useMPWindowClass();

return size === 'compact' ? <MPDrawer>{nav}</MPDrawer> : <MPSidebar>{nav}</MPSidebar>;
```

<Demo src="hooks/window-class" :minHeight="140" :flutter="false" />

The five are [`MPWindowClass`](../design/prop-conventions.md) — Material's own ladder, at 600, 840, 1200 and 1600dp. The same axis `MPGrid` reflows along and `MPResponsive` is written in terms of, so a layout switched by this hook and a grid switched by a prop change at the same width.

| Argument   | Type            | Default      | Meaning                                            |
| ---------- | --------------- | ------------ | -------------------------------------------------- |
| `onServer` | `MPWindowClass` | `'expanded'` | What to answer where there is no window to measure |

**It reads the media queries, not the width.** `innerWidth` counts a classic scrollbar and a media query does not, so a 615px window with a 15px scrollbar is `medium` to CSS and `compact` to arithmetic. A layout whose JavaScript and whose stylesheet part company at exactly one width is the hardest kind of bug to be shown, so the hook stays on the stylesheet's side of it.

It also subscribes to the four boundaries rather than to `resize`. A window dragged from 500 to 1900 wakes this four times; a `resize` listener wakes several hundred, for the same four answers.

### Where there is no window

A server has no width, so there is no true answer — and there is no way for a library to guess well. `onServer` is that guess, and it is an argument because an application usually knows better: a marketing site's first paint is mostly phones, an internal dashboard's is not.

```tsx
const size = useMPWindowClass('compact');
```

The client corrects it on hydration, and `useSyncExternalStore` underneath is what makes that correction legitimate rather than a mismatch React complains about. **But the correction is a second render**, so a component that swaps a whole navigation pattern on this does so visibly on a first load. Where that matters, prefer the answer that has no first render to be wrong — [`MPShow`](../components/layout/show), `MPGrid`'s responsive props and Tailwind's own variants are all resolved by the browser before anything paints.

### Where the boundaries come from

MD3's own, unless an [`MPConfigProvider`](./config#moving-the-window-size-classes) above it moved them. That prop is the JavaScript half of a page that has moved the stylesheet's boundaries too; moving one without the other is worse than moving neither, and the provider says why.

## `useMPReducedMotion`

```tsx
const still = useMPReducedMotion();

<video autoPlay={!still} />;
```

`prefers-reduced-motion: reduce`, which every `MPAnimate*` component already consults on its own — a fade becomes an appearance, a typewriter prints its sentence, a marquee stops. Exported so your own motion is held to the preference the library is already holding itself to, rather than the two asking separately and one of them forgetting.

`false` where there is no reader to have a preference. The alternative would be a first paint that suppressed animation for everybody and then started it a moment later for most of them, which is a flash rather than a preference.

## `useMPShortcut`

```tsx
useMPShortcut('Mod+K', () => setOpen(true));
```

<Demo src="hooks/shortcut" :minHeight="140" :flutter="false">

<<< @/.vitepress/demos/hooks/shortcut.tsx

</Demo>

The same matcher [`MPShortcut`](../components/display/shortcut.md) draws from and [`MPCommandPalette`](../components/inputs/command-palette.md) binds through. That is not a tidiness point: the two used to answer _what platform is this_ separately, and disagreed — a page could draw `⌘K` and listen for `Ctrl+K`. Written once, they cannot.

| Argument | Type | Default | Meaning |
| --- | --- | --- | --- |
| `keys` | `string \| string[]` | — | `'Mod+K'` or `['Mod', 'K']`. The array form is for a combination containing a literal `+` |
| `handler` | `(event: KeyboardEvent) => void` | — | Run on a match |
| `options.enabled` | `boolean` | `true` | Turns the binding off without unmounting what holds it |
| `options.preventDefault` | `boolean` | `true` | Claims the keystroke from the browser |
| `options.ignoreInputs` | `boolean` | `false` | Holds off while the focus is in a field |
| `options.target` | `EventTarget \| null` | the window | What the listener is attached to |

**`Mod` is a name for a key, not a fifth modifier.** It resolves to Command on a Mac and Control everywhere else, which is what lets one string be both the binding and the label:

```tsx
<MPShortcut keys="Mod+K" />;
useMPShortcut('Mod+K', open);
```

Modifiers are matched in **both** directions. `Mod+K` does not fire when Shift is also held, because that combination may belong to something else — a shortcut that ignored extra modifiers would be quietly taking keystrokes it was never given.

**`preventDefault` is on by default** because some browsers put their own search bar on `Mod+K`, and a page that binds a combination has said the key is theirs. Switch it off for a shortcut meant to run _alongside_ the browser's.

**`ignoreInputs` is off by default** because the shortcut most pages bind has a modifier, and `Mod+K` typed into a search field still means "open the palette". Switch it on for a **bare** key — `/` to focus search, `?` for help — which would otherwise be taken out of the middle of somebody's sentence.

### Sharp edges

- **The handler is not a dependency.** It is read from a ref at the moment the key arrives, so an inline arrow is fine and does not rebind the listener every render. What does rebind is `keys`, `enabled`, `preventDefault`, `ignoreInputs` and `target`.
- **It does not stop propagation.** Two hooks bound to one combination both run. That is a collision for the page to resolve, not something a hook can guess at.
- **It listens on the window** unless you pass a `target`. A shortcut that belongs to one panel should be given that panel's element.

## `useMPPlatform`

```tsx
const os = useMPPlatform(); // 'mac' | 'windows' | 'linux'
```

The same detection `MPShortcut` prints its key caps from, for an application drawing a key cap of its own. Three sources are matched at once — `userAgentData.platform`, `navigator.platform` and the user agent string — because the question is coarse and browsers freeze or lie about each of them separately.

`'windows'` where there is no navigator, corrected on hydration.

## `useMPDisclosure`

```tsx
const dialog = useMPDisclosure();

<MPButton onClick={dialog.onOpen}>Delete</MPButton>
<MPDialog open={dialog.open} onOpenChange={dialog.setOpen} title="Delete?">
  <MPButton onClick={dialog.onClose}>Cancel</MPButton>
</MPDialog>;
```

The most-written six lines in any application using this library. A dialog, a drawer, a popover, a menu and a command palette are all controlled the same way, and every page that mounts one writes the same `useState` and the same three arrows.

Two things it gets right that a version written in a hurry does not.

- **Every callback is stable.** An inline `onClick={() => setOpen(true)}` is a new function on every render, which re-renders a memoised trigger and defeats the `React.memo` a page put there on purpose.
- **Asking for what is already true costs nothing.** React bails out of a `useState` set to the value it already holds, which matters because a close handler is often wired to three things at once — a button, an `onOpenChange`, and an Escape the component also handles.

It holds state, so it makes a thing controlled. A component that should manage its own open state takes `defaultOpen` and needs none of this.

## `useMPMediaQuery`

```tsx
const coarse = useMPMediaQuery('(pointer: coarse)');

<MPTooltip disabled={coarse}>…</MPTooltip>;
```

The general form of what this library does four times over for the window size classes and once each for reduced motion and the colour scheme. A page has questions of its own — a coarse pointer, a short window, a high-contrast mode — and had to write the subscription out again to ask one.

**Not for a width.** A width query here is a copy of a number the library also holds, and the two drift the moment an `MPConfigProvider` moves a boundary. [`useMPWindowClass`](#usempwindowclass) reads the same ladder the grid and the sidebar do.

`false` where there is nothing to ask — a server, or a browser with no `matchMedia` — unless you pass your own answer as the second argument. A default of "matches" would have every server-rendered page claiming every preference at once.

## `useMPElementSize`

```tsx
const ref = React.useRef<HTMLDivElement>(null);
const { width } = useMPElementSize(ref);

<div ref={ref}>{width > 480 ? <Chart /> : <Figure />}</div>;
```

This is the answer for a component's **own** width, which is what a container query asks and a media query cannot: a card in a sidebar and the same card in a main column are the same window and two different widths.

- **Zero until it has measured.** A ref is filled in during the commit, so the first answer is `0` and the real one arrives on the render after it. Branch on a threshold rather than on the number, or a chart mounts, is told it is zero wide, and mounts again.
- **The border box, not the content box.** The observer entry's `contentRect` excludes padding and border; a caller comparing a measurement against a breakpoint means the box the element occupies.
- **It re-renders only when a number changed.** A `ResizeObserver` fires for a subpixel reflow that rounds to the same integer.

Without `ResizeObserver` it measures once on mount and stays there.

## `useMPOnScreen`

```tsx
const ref = React.useRef<HTMLDivElement>(null);
const seen = useMPOnScreen(ref);

<div ref={ref}>{seen ? <Chart data={data} /> : <MPSkeleton height={240} />}</div>;
```

What `trigger="visible"` on the `MPAnimate*` components is already doing, for the other reasons to ask: loading an image, starting a request, marking a section read, pausing something expensive that has scrolled away.

`once` is on by default, because most reasons to ask are one-way — something loads and does not unload when it scrolls off. Turn it off for a video that should pause. `rootMargin` grows the region, so `'200px 0px'` reports something before it arrives.

Without `IntersectionObserver` it answers `true`: showing content is the answer that fails safe, and the alternative is a page whose every deferred section stays a skeleton forever.

## Next

- [Prop conventions](../design/prop-conventions.md) — the vocabulary the props are written in.
- [MPShortcut](../components/display/shortcut.md) — the other half of the shortcut story.
