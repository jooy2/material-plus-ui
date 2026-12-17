---
title: MPSelect
order: 2
---

# MPSelect

<p class="mp-lede">One value chosen from a list, or a set of them. The trigger is `MPTextField`'s shell wearing a chevron — the same notched outline, the same label in the notch, the same supporting text — so a dropdown in a form is the same object as the fields around it.</p>

<Demo src="select/hero" :minHeight="72" />

::: fw react

```tsx
import { MPSelect } from 'material-plus-ui';

const [city, setCity] = useState(null);

<MPSelect
  label="City"
  items={[
    { value: 'kr-11', label: 'Seoul' },
    { value: 'jp-13', label: 'Tokyo' }
  ]}
  value={city}
  onValueChange={setCity}
/>;
```

:::

::: fw flutter

```dart
import 'package:material_plus_ui/material_plus_ui.dart';

MPSelectValue? city;

MPSelect(
  label: const Text('City'),
  items: const <MPSelectOption>[
    MPSelectOption(value: 'kr-11', label: Text('Seoul')),
    MPSelectOption(value: 'jp-13', label: Text('Tokyo')),
  ],
  value: city,
  onChanged: (MPSelectValue? next) => setState(() => city = next),
);
```

:::

## Props

<PropsTable name="MPSelect" />

::: fw flutter

The select is controlled when `value` is given, `null` included, which is nothing chosen. Leave `value` out and the select keeps its own choice, starting at `initialValue`. `MPSelect.multiple` takes the same parameters as lists, and there `value: null` keeps its own set. What does not carry across from the React package is in [differences from the React build](#differences-from-the-react-build).

:::

## Why the options are data

::: fw react

There is no `<MPSelect.Option>` to compose, and that is not a shortcut.

The list has to be available to the **trigger**, before the popup has ever been mounted — otherwise a closed select can only show its raw value, and a field whose job is to say "Seoul" would sit there saying `kr-11`. Composed children cannot do that: they do not exist until the popup opens.

:::

::: fw flutter

There is no option widget to compose, and that is not a shortcut.

The list has to be available to the **trigger**, before the popup has ever been built — otherwise a closed select can only show its raw value, and a field whose job is to say "Seoul" would sit there saying `kr-11`. Child widgets cannot do that: the rows are not built until the popup opens.

:::

It also happens to be what a caller already has. Options come out of an API or a constant far more often than they are written by hand.

## What a value may be

::: fw react

A `string` or a `number`, deliberately — not an arbitrary object.

:::

::: fw flutter

A `String` or a `num`, deliberately — not an arbitrary object. `MPSelectValue` is a name for `Object`, because Dart has no union type, and values are compared with `==`.

:::

A select is a form control, its value is what a form submits, and every escape from that (object values, a custom equality, a stringifier for the trigger) buys flexibility by making the common case harder to write. Keep the identifier here and look the object up on the other side.

**Nothing chosen is `null`.** Not `0`, not `''`, not `-1`. A value with no matching entry in `items` has no label to show, so the trigger draws the value itself — a form holding `0` for "not picked yet" sits there reading `0`, in the field a reader is being asked to fill in.

That is the right answer for a value that is real and whose row has not arrived yet: a field that stayed blank over a value it is holding, and will submit, is worse. It is simply not the answer for a sentinel, and MUI's `Select` draws a blank in the same situation, so the difference is easy to walk into on the way across.

**A set is a list of the same values**, in the order they were chosen. Nothing chosen is the empty list, and a value with no entry in `items` stays in the list but is left out of the trigger: one raw identifier in the middle of a row of labels reads as a mistake rather than as a value still loading.

::: fw react

With `multiple`, a `value` or `defaultValue` of `null` reads as `[]`, so a caller that keeps "nothing yet" as `null` does not have to convert it first.

:::

## Examples

### multiple

A select can hold a set instead of one value. A press on a row then toggles it rather than replacing the value, Enter and Space do the same from the keyboard, and the list stays open until the reader closes it. The new value is the whole set each time, in the order the values were chosen: a value added goes to the end, and one taken out leaves the rest in place.

::: fw react

`multiple` is the switch, and the types follow it. With `multiple`, `value`, `defaultValue` and `onValueChange` are typed as arrays, and without it as a single value, so passing one where the other is expected fails to compile.

:::

::: fw flutter

The set is a constructor of its own, `MPSelect.multiple`, because a Dart parameter cannot change its type with another one. There `value` and `initialValue` are a `List<MPSelectValue>`, and `onChanged` is called with one.

:::

<Demo src="select/multiple" :minHeight="120">

::: fw react

<<< @/.vitepress/demos/select/multiple.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/multiple.dart

:::

</Demo>

The trigger reads the chosen labels joined by `, `, in the order they were chosen, and shows the placeholder once the set is empty. A label that is more than text, such as one with an icon, is drawn in place in the row.

A select that is not `fullWidth` keeps one width whatever is chosen, as [size](#size) describes, and on a multiple select the joined labels do not count toward it. When they run longer than the field they end in an ellipsis. Otherwise every choice would widen the field under the open list, which is anchored to it.

### indicator

How a chosen row is marked. `check`, the default of a single select, is the tick and the fill described under [the popup](#the-popup). `checkbox` and `radio` put a control on every row instead, empty until the row is chosen, so the list says before anything is pressed whether it takes one answer or several.

<Demo src="select/indicator" :minHeight="140">

::: fw react

<<< @/.vitepress/demos/select/indicator.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/indicator.dart

:::

</Demo>

Each control belongs to one form only: `checkbox` to a multiple select, where it is the default, and `radio` to a single one.

::: fw react

The types refuse the other pairing. A select that is handed one anyway, from untyped code, draws the control that matches its form.

:::

::: fw flutter

A debug build fails an assertion on the other pairing, and a release build draws the control that matches the form.

:::

The controls are drawn the way [MPCheckbox](./checkbox) and [MPRadioGroup](./radio-group) draw theirs: the same colours, the same disabled tokens rather than a faded row, and the same motion, with the box or ring always there and only the mark inside it animating. The row keeps its usual colours, because the control already says the row is chosen and a fill would say it twice.

### closeOnSelect

Whether choosing a row closes the list. The default follows the form: a single select closes, since the answer has been given, and a multiple select stays open for the next one.

Turned off on a single select, the value still changes at once and the list stays where it is, for a choice the reader wants to try a few of before settling. Turned on for a multiple select, the list closes after every toggle.

<Demo src="select/close-on-select" :minHeight="160">

::: fw react

<<< @/.vitepress/demos/select/close-on-select.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/close_on_select.dart

:::

</Demo>

Escape, a press outside, Tab and a press on the trigger always close the list. A choice that leaves the list open does not call `onOpenChange`, since nothing opened or closed.

### errorMessage

There is no separate `error` boolean. A message is what puts the select into its error state, so there is no way to render a control that is visibly wrong with no explanation of why.

<Demo src="select/states" :minHeight="300">

::: fw react

<<< @/.vitepress/demos/select/states.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/states.dart

:::

</Demo>

`description` is the same slot, and `errorMessage` replaces it rather than stacking under it — Material gives supporting text one line, and pushing the description down to make room leaves the reader reading a sentence that has just stopped applying.

### disabled options

An option can be listed without being available:

::: fw react

```tsx
items={[
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team', disabled: true }
]}
```

:::

::: fw flutter

```dart
items: const <MPSelectOption>[
  MPSelectOption(value: 'free', label: Text('Free')),
  MPSelectOption(value: 'team', label: Text('Team'), disabled: true),
],
```

:::

Listed rather than removed, on purpose: "this exists but not for you" and "this does not exist" are different things, and only one of them explains why a plan a colleague mentioned is not there.

### floatingLabel

While nothing is chosen and the popup is shut, the label rests on the trigger's own line where the placeholder would be, and rises into the notch on focus or on the first choice. The `placeholder` is withheld until it has — two greyed strings in one box is not a hint. See [MPTextField](./text-field#floatinglabel) for the rule in full.

::: fw react

The open popup counts as focus. Base UI moves the focus into the list, so a label that only watched the trigger would fall back down over a select the reader is halfway through answering.

`floatingLabel={false}` pins the label in the notch, and a `startIcon` holds it up regardless — the glyph is already standing where a resting label would be.

:::

::: fw flutter

The open popup counts as focus, so the label stays up for as long as the list is open, whatever has the focus.

`floatingLabel: false` pins the label in the notch, and a `startIcon` holds it up regardless — the glyph is already standing where a resting label would be.

:::

### size

Five rungs, the same ones a text field is drawn at. A select beside a field at the same `size` lines up to the pixel, which is the whole reason the shell is shared.

<Demo src="select/sizes" :minHeight="440">

::: fw react

<<< @/.vitepress/demos/select/sizes.tsx

:::

::: fw flutter

<<< @/../packages/flutter/example/lib/demos/select/sizes.dart

:::

</Demo>

A select that is not `fullWidth` holds the width of the longest thing it could say — every option, the placeholder and a resting label — so choosing a shorter option does not shrink the field out from under the pointer that chose it. A value longer than that, such as one no option holds, ends in an ellipsis.

## The popup

`surface-container` at elevation 2 — the one surface in this library that genuinely floats, and the only one that carries a shadow by default.

A chosen row is marked with a **tick** as well as a fill, because a highlight is also what the keyboard's cursor looks like: a list where "selected" and "where the arrow keys are" are the same colour is a list you cannot read. The tick's column is reserved on every row, so the labels do not shift sideways as the selection moves down the list. That column is also where a [checkbox or a radio](#indicator) goes.

It fades, on the same 200ms and the same curve as every other popup in the library — the menu, the popover, the combobox's list, the dialog. Opacity and nothing else: a list that slid or scaled would move the row the pointer was already reaching for.

The cursor is a **state layer** rather than a background — the same wash [MPMenu](./menu) puts under a highlighted row. A background could only replace the chosen row's fill, which would leave the cursor invisible on the one row the list most often opens on; a layer composites onto it, and fades rather than appearing.

## Accessibility

::: fw react

- The trigger is named by the label in the notch, wired by `id`.
- Base UI owns the popup's positioning and flipping, the focus trap, typeahead, and the hidden input that makes the whole thing submit with a form. With `multiple` the form gets one entry under `name` for each chosen value, and `required` asks for at least one.
- The list opens on the chosen row, a disabled one included. The arrow keys walk it, passing over disabled rows and going round from the last row to the first and back, and Home and End go to the first and the last row that can be taken.
- With `multiple` the list is marked `aria-multiselectable`, and every option says whether it is chosen with `aria-selected`. The trigger keeps the `combobox` role, and its value is the joined labels.
- The checkbox and radio drawn on the rows are hidden from assistive technology and take no focus and no press of their own. The row is the option, and it carries the state.
- Typing a letter on a closed trigger chooses the matching option only on a single select. On a multiple select it waits until the list is open, where it moves the highlight.
- `readOnly` shows the value without allowing a change and stays in the tab order. The list still opens to be read. `disabled` does neither.

:::

::: fw flutter

- The field is one button node for a screen reader, named by the label in the notch, carrying the chosen option's label as its value and saying whether the list is expanded. The label, the value and the supporting line are read as one stop.
- The focus stays on the trigger while the list is open. The list opens on the chosen row, a disabled one included, as the React select does. The arrow keys open the list and walk it, passing over disabled rows and going round from the last row to the first and back; Home and End go to the first and the last row that can be taken; Enter or Space takes the highlighted row; Escape, Tab or a press outside closes it without choosing.
- Typing a letter jumps to the option whose label starts with it: the highlight on an open list, the value itself on a closed one, as a native select does. A closed `MPSelect.multiple` chooses nothing that way, since a set has no single option to jump to.
- On `MPSelect.multiple`, the value read out is the chosen labels joined by `, `, and Enter or Space toggles the highlighted row and leaves the list open. Every row says whether it is chosen, and the checkbox or radio drawn on it is left out of the semantics tree.
- Under directional navigation, a remote's D-pad, a closed select leaves the arrows to the focus system and opens with Select or Enter.
- `readOnly` shows the value without allowing a change and stays in the focus order. The list still opens to be read, but a tap or Enter on a row changes nothing, and typing on the closed trigger chooses nothing. `disabled` does neither.
- Inside an `MPForm`, `name` files the value with the rest, a required select with nothing chosen holds the submit back and takes the focus, and an error the form hands back under that name shows under the trigger. `MPSelect.multiple` files a list, and a required one needs at least one value.

:::

::: fw flutter

## Differences from the React build

Most of this page is the same in both packages. These are the places where it is not, and why.

| React | Flutter | Why |
| --- | --- | --- |
| `onValueChange` | `onChanged` | Flutter's name for a plain change. |
| `defaultValue` | `initialValue` | Flutter's name. Left out, `value` is a marker that is not a value, which is what makes the select hold its own; `value: null` is a controlled select with nothing chosen. |
| `string \| number` | `MPSelectValue` (`Object`) | Dart has no union type. Pass a `String` or a `num`. |
| `multiple` | `MPSelect.multiple` | A Dart parameter cannot change its type with another one, so the set is a constructor of its own, as on `MPCombobox`. |
| `multiple` with `value={null}`, an empty set | `MPSelect.multiple(value: null)`, keeps its own | A Dart parameter left out and one passed `null` look the same. `const []` is the empty set. |
| An `indicator` that does not match the form is a type error | An assertion in a debug build | Neither constructor can narrow an enum parameter. A release build draws the control that matches the form, as React does at run time. |
| `label`, `placeholder` and an option's `label` (`ReactNode`) | `Widget?` | Usually a `Text`. The words in a `Text` are what a screen reader and the typeahead read. |
| Focus moves into the list | Focus stays on the trigger | The list's keys are the trigger's, so the outline keeps its focused colour while the list is open. |
| `onKeyDown`, `onKeyUp` | `onKeyEvent` | One callback, returning a `KeyEventResult`. It hears every key before the select does. |
| `onFocus`, `onBlur` | `onFocusChange` | One callback with a `bool`. |
| `onClick`, `onDoubleClick`, `onContextMenu` | — | Wrap the select in a `GestureDetector` for the pointer. |
| `id`, `className`, `style`, `classNames` | — | There is nothing to pass them through to. |
| — | `semanticLabel`, `focusNode`, `autofocus` | A name for a select with no visible label, and the focus from outside. |

The rest is matched deliberately: the shell, the popup's surface and fade, the tick and the state layer on the rows, the floating label and the size ladder.

:::

## See also

- [MPTextField](./text-field) — the shell this borrows.
- [MPRadioGroup](./radio-group) — for a handful of options that are worth showing all at once.

::: fw react

- [Base UI Select](https://base-ui.com/react/components/select) — the behaviour underneath.

:::
