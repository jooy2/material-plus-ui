import 'dart:ui' show CheckedState, Tristate;

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_plus_ui/src/components/form/mp_form.dart';
import 'package:material_plus_ui/src/components/select/mp_select.dart';
// Reached directly: these are the library talking to itself, and the tests
// are the one caller allowed to listen in.
import 'package:material_plus_ui/src/internal/field.dart';
import 'package:material_plus_ui/src/internal/select_list.dart';
import 'package:material_plus_ui/src/theme/color_scheme.dart';
import 'package:material_plus_ui/src/theme/tokens.dart';
import 'package:material_plus_ui/src/types.dart';

import '../../support/host.dart';

/// The React suite's questions about `MPSelect`, asked of the render tree.

const List<MPSelectOption> _cities = <MPSelectOption>[
  MPSelectOption(value: 'kr-11', label: Text('Seoul')),
  MPSelectOption(value: 'jp-13', label: Text('Tokyo')),
  MPSelectOption(value: 'fr-75', label: Text('Paris'), disabled: true),
];

/// A parent that keeps the value and shows it, as the React suite's
/// `ControlledSelect` does.
class _Parent extends StatefulWidget {
  const _Parent({
    this.initial,
    this.floatingLabel = true,
    this.startIcon,
    this.errorMessage,
    this.description,
    this.disabled = false,
    this.required = false,
    this.size,
    this.onFocusChange,
  });

  final MPSelectValue? initial;
  final bool floatingLabel;
  final Widget? startIcon;
  final Widget? errorMessage;
  final Widget? description;
  final bool disabled;
  final bool required;
  final MPSize? size;
  final ValueChanged<bool>? onFocusChange;

  @override
  State<_Parent> createState() => _ParentState();
}

class _ParentState extends State<_Parent> {
  late MPSelectValue? value = widget.initial;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        MPSelect(
          items: _cities,
          label: const Text('City'),
          placeholder: const Text('Pick one'),
          value: value,
          onChanged: (MPSelectValue? next) => setState(() => value = next),
          floatingLabel: widget.floatingLabel,
          startIcon: widget.startIcon,
          errorMessage: widget.errorMessage,
          description: widget.description,
          disabled: widget.disabled,
          required: widget.required,
          size: widget.size,
          onFocusChange: widget.onFocusChange,
        ),
        Text('model: $value'),
      ],
    );
  }
}

Future<void> _open(WidgetTester tester) async {
  await tester.tap(find.byType(MPSelect));
  await tester.pumpAndSettle();
}

/// The words [text] where they are drawn, rather than where the trigger's
/// width sizer lays them out unseen.
Finder _drawn(String text) {
  return find.byElementPredicate((Element element) {
    final Widget widget = element.widget;

    if (widget is! Text || widget.data != text) {
      return false;
    }

    bool sizing = false;

    element.visitAncestorElements((Element ancestor) {
      sizing = ancestor.widget is MPWidthSizer;

      return !sizing;
    });

    return !sizing;
  });
}

/// Whether the trigger is reading [text].
bool _triggerShows(WidgetTester tester, String text) {
  return find
      .descendant(of: find.byType(MPFieldShell), matching: _drawn(text))
      .evaluate()
      .isNotEmpty;
}

/// Whether the placeholder is painted, rather than laid out and hidden.
bool _placeholderShown(WidgetTester tester) {
  final Finder placeholder = find.ancestor(
    of: find.text('Pick one'),
    matching: find.byType(Visibility),
  );

  return tester.widget<Visibility>(placeholder.first).visible;
}

/// A row of the open list, rather than the same words in the trigger's width
/// sizer.
Finder _option(String label) {
  return find.descendant(of: find.byType(MPSelectRow), matching: find.text(label));
}

double _labelSize(WidgetTester tester) {
  return tester.renderObject<RenderParagraph>(_drawn('City')).text.style!.fontSize!;
}

MPSelectRow _row(WidgetTester tester, String label) {
  return tester.widget<MPSelectRow>(
    find.ancestor(of: find.text(label), matching: find.byType(MPSelectRow)),
  );
}

const List<MPSelectOption> _fruits = <MPSelectOption>[
  MPSelectOption(value: 'apple', label: Text('Apple')),
  MPSelectOption(value: 'banana', label: Text('Banana')),
  MPSelectOption(value: 'cherry', label: Text('Cherry'), disabled: true),
  MPSelectOption(value: 'durian', label: Text('Durian')),
];

/// A parent that keeps a set and shows it, as the React suite's
/// `ControlledMultiple` does.
class _Several extends StatefulWidget {
  const _Several({
    this.initial = const <MPSelectValue>[],
    this.indicator,
    this.closeOnSelect,
    this.onOpenChange,
  });

  final List<MPSelectValue> initial;
  final MPSelectIndicator? indicator;
  final bool? closeOnSelect;
  final ValueChanged<bool>? onOpenChange;

  @override
  State<_Several> createState() => _SeveralState();
}

class _SeveralState extends State<_Several> {
  late List<MPSelectValue> value = widget.initial;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        MPSelect.multiple(
          items: _fruits,
          label: const Text('Fruit'),
          placeholder: const Text('Pick some'),
          floatingLabel: false,
          value: value,
          onChanged: (List<MPSelectValue> next) => setState(() => value = next),
          indicator: widget.indicator,
          closeOnSelect: widget.closeOnSelect,
          onOpenChange: widget.onOpenChange,
        ),
        Text('model: ${value.join(',')}'),
      ],
    );
  }
}

/// What a multiple trigger reads: its joined labels, as one string, or `null`
/// while it shows the placeholder.
String? _joined(WidgetTester tester) {
  final Iterable<Text> lines = tester.widgetList<Text>(
    find.descendant(
      of: find.byType(MPFieldShell),
      matching: find.byWidgetPredicate(
        (Widget widget) => widget is Text && widget.textSpan != null,
      ),
    ),
  );

  return lines.isEmpty ? null : lines.first.textSpan!.toPlainText();
}

/// The paragraph a multiple trigger reads its joined labels in.
RenderParagraph _joinedParagraph(WidgetTester tester) {
  return tester.renderObject<RenderParagraph>(
    find.descendant(
      of: find.byType(MPFieldShell),
      matching: find.byWidgetPredicate(
        (Widget widget) => widget is Text && widget.textSpan != null,
      ),
    ),
  );
}

Finder _rowFinder(String label) {
  return find.ancestor(of: find.text(label), matching: find.byType(MPSelectRow));
}

void main() {
  final MPColorScheme light = MPColorScheme.fromSource();

  group('rendering', () {
    testWidgets('is one button named by its label', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(host(const _Parent(), overlay: true));

      expect(
        semanticsOf(tester, find.byType(MPSelect)),
        isSemantics(
          isButton: true,
          label: 'City',
          isEnabled: true,
          hasEnabledState: true,
          hasExpandedState: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
        ),
      );

      handle.dispose();
    });

    testWidgets('shows the placeholder while nothing is chosen', (WidgetTester tester) async {
      // With the label pinned in the notch nothing stands in the
      // placeholder's way, so it is there from the first frame.
      await tester.pumpWidget(host(const _Parent(floatingLabel: false), overlay: true));

      expect(_placeholderShown(tester), isTrue);
    });

    testWidgets('shows the chosen label rather than the raw value', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(host(const _Parent(initial: 'kr-11'), overlay: true));

      expect(_triggerShows(tester, 'Seoul'), isTrue);
      expect(find.text('kr-11'), findsNothing);
      expect(semanticsOf(tester, find.byType(MPSelect)).value, 'Seoul');

      handle.dispose();
    });

    testWidgets('draws a value the list does not hold as itself', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(initial: 'us-nyc'), overlay: true));

      expect(_triggerShows(tester, 'us-nyc'), isTrue);
    });

    testWidgets('draws the notched outline the text field wears', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));

      expect(find.byType(MPFieldShell), findsOneWidget);
      expect(find.byType(MPSupportingText), findsOneWidget);
    });

    testWidgets('renders a leading adornment before the value', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(const _Parent(initial: 'kr-11', startIcon: Text('KR')), overlay: true),
      );

      expect(
        tester.getTopLeft(find.text('KR')).dx,
        lessThan(tester.getTopLeft(_drawn('Seoul')).dx),
      );
    });

    testWidgets('lays the adornment out from the end under RTL', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          const _Parent(initial: 'kr-11', startIcon: Text('KR')),
          overlay: true,
          textDirection: TextDirection.rtl,
        ),
      );

      expect(
        tester.getTopRight(find.text('KR')).dx,
        greaterThan(tester.getTopRight(_drawn('Seoul')).dx),
      );
    });
  });

  group('choosing', () {
    testWidgets('opens on a press and lists every option', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));
      await _open(tester);

      expect(find.byType(MPSelectRow), findsNWidgets(3));
      expect(_option('Tokyo'), findsOneWidget);
    });

    testWidgets('hands the parent the chosen value', (WidgetTester tester) async {
      final List<MPSelectValue?> reported = <MPSelectValue?>[];

      await tester.pumpWidget(
        host(
          MPSelect(items: _cities, label: const Text('City'), onChanged: reported.add),
          overlay: true,
        ),
      );
      await _open(tester);
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      expect(reported, <MPSelectValue?>['jp-13']);
    });

    testWidgets('chooses end to end through a controlled parent', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));
      await _open(tester);
      await tester.tap(_option('Seoul'));
      await tester.pumpAndSettle();

      expect(find.text('model: kr-11'), findsOneWidget);
      expect(find.byType(MPSelectRow), findsNothing);
      expect(_triggerShows(tester, 'Seoul'), isTrue);
    });

    testWidgets('keeps its own choice when left uncontrolled', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          const MPSelect(items: _cities, label: Text('City'), initialValue: 'jp-13'),
          overlay: true,
        ),
      );

      expect(_triggerShows(tester, 'Tokyo'), isTrue);

      await _open(tester);
      await tester.tap(_option('Seoul'));
      await tester.pumpAndSettle();

      expect(_triggerShows(tester, 'Seoul'), isTrue);
    });

    testWidgets('shows a value the parent turned down as the parent holds it', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(
          MPSelect(
            items: _cities,
            label: const Text('City'),
            value: 'jp-13',
            onChanged: (MPSelectValue? next) {},
          ),
          overlay: true,
        ),
      );
      await _open(tester);
      await tester.tap(_option('Seoul'));
      await tester.pumpAndSettle();

      expect(_triggerShows(tester, 'Tokyo'), isTrue);
    });

    testWidgets('lists a disabled option without letting it be taken', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(host(const _Parent(), overlay: true));
      await _open(tester);

      expect(
        semanticsNodeLabelled(tester, 'Paris')!.getSemanticsData().flagsCollection.isEnabled,
        Tristate.isFalse,
      );

      await tester.tap(_option('Paris'));
      await tester.pumpAndSettle();

      expect(find.text('model: null'), findsOneWidget);
      expect(find.byType(MPSelectRow), findsNWidgets(3));

      handle.dispose();
    });

    testWidgets('marks the chosen row rather than only highlighting it', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(host(const _Parent(initial: 'kr-11'), overlay: true));
      await _open(tester);

      final SemanticsData seoul = semanticsNodeLabelled(tester, 'Seoul')!.getSemanticsData();

      expect(seoul.flagsCollection.isSelected, Tristate.isTrue);
      expect(
        semanticsNodeLabelled(tester, 'Tokyo')!.getSemanticsData().flagsCollection.isSelected,
        Tristate.isFalse,
      );

      handle.dispose();
    });

    testWidgets('washes the cursor over the chosen row rather than under it', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(host(const _Parent(initial: 'kr-11'), overlay: true));
      await _open(tester);

      // Both at once: the list opens on the chosen row.
      final MPSelectRow row = _row(tester, 'Seoul');

      expect(row.lit, isTrue);
      expect(row.selected, isTrue);

      final Finder rowFinder = find.ancestor(
        of: find.text('Seoul'),
        matching: find.byType(MPSelectRow),
      );
      final List<BoxDecoration> boxes = decorationsOf(tester, rowFinder);

      // The fill is still the chosen row's, with the wash on top of it.
      expect(boxes.any((BoxDecoration box) => box.color == light.secondaryContainer), isTrue);
      expect(
        boxes.any(
          (BoxDecoration box) =>
              box.color == light.onSecondaryContainer.withValues(alpha: MPStateOpacity.hover),
        ),
        isTrue,
      );
    });

    testWidgets('grows the tick into the row that was picked', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(initial: 'kr-11'), overlay: true));
      await _open(tester);

      final List<bool> shown = tester
          .widgetList<MPSelectTick>(find.byType(MPSelectTick))
          .map((MPSelectTick tick) => tick.shown)
          .toList();

      expect(shown, <bool>[true, false, false]);

      final AnimatedScale scale = tester.widget<AnimatedScale>(
        find.descendant(of: find.byType(MPSelectTick).last, matching: find.byType(AnimatedScale)),
      );

      expect(scale.scale, 0.6);
      expect(scale.duration, MPMotion.short4);
    });

    testWidgets('draws the popup on surfaceContainer at elevation 2', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));
      await _open(tester);

      final BoxDecoration sheet = tester
          .widgetList<Container>(find.byType(Container))
          .map((Container box) => box.decoration)
          .whereType<BoxDecoration>()
          .firstWhere((BoxDecoration decoration) => decoration.boxShadow?.isNotEmpty ?? false);

      expect(sheet.color, light.surfaceContainer);
      expect(sheet.boxShadow, MPShadows.of(2));
      expect(sheet.borderRadius, BorderRadius.circular(4));
    });

    testWidgets('opens at least as wide as its trigger', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          const SizedBox(
            width: 360,
            child: MPSelect(items: _cities, label: Text('City'), fullWidth: true),
          ),
          overlay: true,
        ),
      );
      await _open(tester);

      expect(tester.getSize(find.byType(MPSelectSheet)).width, closeTo(360, 0.5));
    });
  });

  group('the keyboard', () {
    testWidgets('opens on a chosen disabled row, takes nothing from it, and walks off it', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(host(const _Parent(initial: 'fr-75'), overlay: true));
      await _open(tester);

      expect(_row(tester, 'Paris').lit, isTrue);

      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();

      expect(_option('Paris'), findsOneWidget);
      expect(find.text('model: fr-75'), findsOneWidget);

      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pump();

      // Past the end of the list and round to its first row.
      expect(_row(tester, 'Seoul').lit, isTrue);
      expect(_row(tester, 'Paris').lit, isFalse);
    });

    testWidgets('opens on an arrow and walks past a disabled row', (WidgetTester tester) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(
          StatefulBuilder(
            builder: (BuildContext context, StateSetter setState) {
              return MPSelect(
                items: const <MPSelectOption>[
                  MPSelectOption(value: 'a', label: Text('Alpha')),
                  MPSelectOption(value: 'b', label: Text('Bravo'), disabled: true),
                  MPSelectOption(value: 'c', label: Text('Charlie')),
                ],
                label: const Text('Letter'),
                focusNode: node,
              );
            },
          ),
          overlay: true,
        ),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();

      expect(_row(tester, 'Alpha').lit, isTrue);

      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pump();

      expect(_row(tester, 'Charlie').lit, isTrue);
      expect(_row(tester, 'Bravo').lit, isFalse);

      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNothing);
      expect(_triggerShows(tester, 'Charlie'), isTrue);
      expect(node.hasFocus, isTrue);
    });

    testWidgets('jumps to the ends with Home and End', (WidgetTester tester) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(MPSelect(items: _cities, label: const Text('City'), focusNode: node), overlay: true),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      await tester.sendKeyEvent(LogicalKeyboardKey.end);
      await tester.pump();

      // Paris is disabled, so the end the keys can reach is Tokyo.
      expect(_row(tester, 'Tokyo').lit, isTrue);

      await tester.sendKeyEvent(LogicalKeyboardKey.home);
      await tester.pump();

      expect(_row(tester, 'Seoul').lit, isTrue);
    });

    testWidgets('closes on Escape without choosing', (WidgetTester tester) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(MPSelect(items: _cities, label: const Text('City'), focusNode: node), overlay: true),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.space);
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNWidgets(3));

      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNothing);
      expect(node.hasFocus, isTrue);
    });

    testWidgets('jumps to the option a typed letter starts', (WidgetTester tester) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(MPSelect(items: _cities, label: const Text('City'), focusNode: node), overlay: true),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.keyT);
      await tester.pump();

      // On a closed select, as on a native one, the letter chooses.
      expect(_triggerShows(tester, 'Tokyo'), isTrue);

      // A disabled option is not one a letter can land on.
      await tester.sendKeyEvent(LogicalKeyboardKey.keyP);
      await tester.pump();

      expect(_triggerShows(tester, 'Tokyo'), isTrue);
    });

    testWidgets('reports a keystroke on the trigger', (WidgetTester tester) async {
      final List<LogicalKeyboardKey> heard = <LogicalKeyboardKey>[];
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(
          MPSelect(
            items: _cities,
            label: const Text('City'),
            focusNode: node,
            onKeyEvent: (FocusNode node, KeyEvent event) {
              if (event is KeyDownEvent) {
                heard.add(event.logicalKey);
              }

              return KeyEventResult.ignored;
            },
          ),
          overlay: true,
        ),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.delete);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();

      // Both from the one keystroke: the caller hears it, and the select
      // still opens on it.
      expect(heard, <LogicalKeyboardKey>[LogicalKeyboardKey.delete, LogicalKeyboardKey.arrowDown]);
      expect(find.byType(MPSelectRow), findsNWidgets(3));
    });

    testWidgets('lets the caller take a key', (WidgetTester tester) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(
          MPSelect(
            items: _cities,
            label: const Text('City'),
            focusNode: node,
            onKeyEvent: (FocusNode node, KeyEvent event) => KeyEventResult.handled,
          ),
          overlay: true,
        ),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNothing);
    });

    testWidgets('reports the focus the trigger takes and closes when it goes', (
      WidgetTester tester,
    ) async {
      final List<bool> focus = <bool>[];
      final FocusNode before = FocusNode();
      addTearDown(before.dispose);

      await tester.pumpWidget(
        host(afterFocusStop(before, _Parent(onFocusChange: focus.add)), overlay: true),
      );

      await _open(tester);

      expect(focus, <bool>[true]);

      before.requestFocus();
      await tester.pumpAndSettle();

      expect(focus, <bool>[true, false]);
      expect(find.byType(MPSelectRow), findsNothing);
    });
  });

  group('the floating label', () {
    testWidgets('rests on the trigger’s line while nothing is chosen', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));

      expect(_labelSize(tester), 16);
    });

    testWidgets('stays up while the list is open', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));
      await _open(tester);

      expect(_labelSize(tester), 12);
    });

    testWidgets('stays up once something is chosen', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));
      await _open(tester);
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      expect(_labelSize(tester), 12);
    });

    testWidgets('starts up on a select that already has a value', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(initial: 'kr-11'), overlay: true));

      expect(_labelSize(tester), 12);
    });

    testWidgets('withholds the placeholder until the label is out of its way', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(host(const _Parent(), overlay: true));

      expect(_placeholderShown(tester), isFalse);

      await _open(tester);

      expect(_placeholderShown(tester), isTrue);
    });
  });

  group('states', () {
    testWidgets('shows an error message and marks the select invalid', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(
        host(const _Parent(errorMessage: Text('Pick a city.')), overlay: true),
      );

      expect(find.text('Pick a city.'), findsOneWidget);
      expect(
        semanticsOf(tester, find.byType(MPSelect)).getSemanticsData().validationResult,
        SemanticsValidationResult.invalid,
      );

      handle.dispose();
    });

    testWidgets('lets the error replace the description', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          const _Parent(
            description: Text('Where the order ships.'),
            errorMessage: Text('Pick a city.'),
          ),
          overlay: true,
        ),
      );

      expect(find.text('Pick a city.'), findsOneWidget);
      expect(find.text('Where the order ships.'), findsNothing);
    });

    testWidgets('disables the trigger', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(host(const _Parent(disabled: true), overlay: true));

      expect(
        semanticsOf(tester, find.byType(MPSelect)),
        isSemantics(
          isButton: true,
          hasEnabledState: true,
          isEnabled: false,
          hasExpandedState: true,
        ),
      );

      await tester.tap(find.byType(MPSelect));
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNothing);

      handle.dispose();
    });

    testWidgets('opens while read-only so the options can be read, and changes nothing', (
      WidgetTester tester,
    ) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);
      final List<MPSelectValue?> changes = <MPSelectValue?>[];

      await tester.pumpWidget(
        host(
          MPSelect(
            items: _cities,
            label: const Text('City'),
            initialValue: 'kr-11',
            readOnly: true,
            focusNode: node,
            onChanged: changes.add,
          ),
          overlay: true,
        ),
      );

      await _open(tester);

      expect(_option('Tokyo'), findsOneWidget);

      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      // Refused rather than closed, as a disabled row is.
      expect(_option('Tokyo'), findsOneWidget);
      expect(node.hasFocus, isTrue);

      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNothing);

      // Typing on the closed trigger would choose, so it does nothing.
      await tester.sendKeyEvent(LogicalKeyboardKey.keyT);
      await tester.pump();

      expect(changes, isEmpty);
      expect(_triggerShows(tester, 'Seoul'), isTrue);
    });

    testWidgets('lets a read-only multiple select open without toggling a row', (
      WidgetTester tester,
    ) async {
      final List<List<MPSelectValue>> changes = <List<MPSelectValue>>[];

      await tester.pumpWidget(
        host(
          MPSelect.multiple(
            items: _cities,
            label: const Text('City'),
            initialValue: const <MPSelectValue>['kr-11'],
            readOnly: true,
            onChanged: changes.add,
          ),
          overlay: true,
        ),
      );

      await _open(tester);
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      expect(changes, isEmpty);
      expect(_option('Tokyo'), findsOneWidget);
    });

    testWidgets('marks the select required', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(host(const _Parent(required: true), overlay: true));

      expect(
        semanticsOf(tester, find.byType(MPSelect)).getSemanticsData().flagsCollection.isRequired,
        Tristate.isTrue,
      );
      expect(find.text(' *'), findsOneWidget);

      handle.dispose();
    });
  });

  group('the size ladder', () {
    testWidgets('grows on the rungs a text field uses', (WidgetTester tester) async {
      const Map<MPSize, double> heights = <MPSize, double>{
        MPSize.xs: 32,
        MPSize.sm: 40,
        MPSize.md: 56,
        MPSize.lg: 64,
        MPSize.xl: 72,
      };

      for (final MPSize size in MPSize.values) {
        await tester.pumpWidget(host(_Parent(size: size), overlay: true));

        expect(tester.getSize(find.byType(MPFieldShell)).height, heights[size], reason: '$size');
      }
    });

    testWidgets('stretches to the container when fullWidth', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          const SizedBox(
            width: 360,
            child: MPSelect(items: _cities, label: Text('City'), fullWidth: true),
          ),
          overlay: true,
        ),
      );

      expect(tester.getSize(find.byType(MPFieldShell)).width, 360);
    });

    testWidgets('holds its width whatever it says', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(initial: 'kr-11'), overlay: true));

      final double seoul = tester.getSize(find.byType(MPFieldShell)).width;

      await _open(tester);
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      expect(tester.getSize(find.byType(MPFieldShell)).width, seoul);
    });
  });

  group('in a form', () {
    testWidgets('holds a submit back while a required select is empty', (
      WidgetTester tester,
    ) async {
      final GlobalKey<MPFormState> form = GlobalKey<MPFormState>();
      Map<String, Object?>? submitted;

      await tester.pumpWidget(
        host(
          width: 300,
          overlay: true,
          MPForm(
            key: form,
            onSubmit: (Map<String, Object?> values) => submitted = values,
            children: const <Widget>[
              MPSelect(items: _cities, name: 'city', label: Text('City'), required: true),
            ],
          ),
        ),
      );

      expect(form.currentState!.submit(), isFalse);
      await tester.pump();

      expect(submitted, isNull);
      expect(find.text('Required'), findsOneWidget);

      await _open(tester);
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      // A message that is showing goes as soon as the field is put right.
      expect(find.text('Required'), findsNothing);
      expect(form.currentState!.submit(), isTrue);
      expect(submitted, <String, Object?>{'city': 'jp-13'});
    });

    testWidgets('shows an error the form hands back by name', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          width: 300,
          overlay: true,
          const MPForm(
            errors: <String, String>{'city': 'We do not ship there.'},
            children: <Widget>[
              MPSelect(items: _cities, name: 'city', label: Text('City'), initialValue: 'kr-11'),
            ],
          ),
        ),
      );

      expect(find.text('We do not ship there.'), findsOneWidget);
    });
  });
  group('multiple', () {
    testWidgets('collects several values in the order they were chosen, and stays open', (
      WidgetTester tester,
    ) async {
      final List<List<MPSelectValue>> reported = <List<MPSelectValue>>[];

      await tester.pumpWidget(
        host(
          MPSelect.multiple(items: _fruits, label: const Text('Fruit'), onChanged: reported.add),
          overlay: true,
        ),
      );
      await _open(tester);
      await tester.tap(_option('Durian'));
      await tester.pumpAndSettle();
      await tester.tap(_option('Apple'));
      await tester.pumpAndSettle();

      expect(reported, <List<MPSelectValue>>[
        <MPSelectValue>['durian'],
        <MPSelectValue>['durian', 'apple'],
      ]);
      expect(find.byType(MPSelectRow), findsNWidgets(4));
    });

    testWidgets('takes a value out on a second press and keeps the rest in order', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(host(const _Several(), overlay: true));
      await _open(tester);

      for (final String name in <String>['Banana', 'Apple', 'Durian']) {
        await tester.tap(_option(name));
        await tester.pumpAndSettle();
      }

      expect(find.text('model: banana,apple,durian'), findsOneWidget);
      expect(_joined(tester), 'Banana, Apple, Durian');

      await tester.tap(_option('Apple'));
      await tester.pumpAndSettle();

      expect(find.text('model: banana,durian'), findsOneWidget);
      expect(_joined(tester), 'Banana, Durian');
    });

    testWidgets('shows the placeholder while empty and the joined labels once full', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(
          const MPSelect.multiple(
            items: _fruits,
            label: Text('Fruit'),
            placeholder: Text('Pick some'),
            floatingLabel: false,
            value: <MPSelectValue>[],
          ),
          overlay: true,
        ),
      );

      expect(_joined(tester), isNull);
      expect(find.text('Pick some'), findsWidgets);

      // In the order the list holds them, not the order of the options.
      await tester.pumpWidget(
        host(
          const MPSelect.multiple(
            items: _fruits,
            label: Text('Fruit'),
            placeholder: Text('Pick some'),
            floatingLabel: false,
            value: <MPSelectValue>['durian', 'apple'],
          ),
          overlay: true,
        ),
      );

      expect(_joined(tester), 'Durian, Apple');
    });

    testWidgets('keeps a value no option holds without drawing it', (WidgetTester tester) async {
      final List<List<MPSelectValue>> reported = <List<MPSelectValue>>[];
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(
        host(
          MPSelect.multiple(
            items: _fruits,
            label: const Text('Fruit'),
            initialValue: const <MPSelectValue>['ghost', 'apple'],
            onChanged: reported.add,
          ),
          overlay: true,
        ),
      );

      expect(_joined(tester), 'Apple');
      expect(semanticsOf(tester, find.byType(MPSelect)).value, 'Apple');

      await _open(tester);
      await tester.tap(_option('Banana'));
      await tester.pumpAndSettle();

      expect(reported.last, <MPSelectValue>['ghost', 'apple', 'banana']);

      handle.dispose();
    });

    testWidgets('follows the options as they change, and keeps the values it holds', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(
          const MPSelect.multiple(
            items: _fruits,
            label: Text('Fruit'),
            value: <MPSelectValue>['apple', 'banana'],
          ),
          overlay: true,
        ),
      );

      expect(_joined(tester), 'Apple, Banana');

      await tester.pumpWidget(
        host(
          const MPSelect.multiple(
            items: <MPSelectOption>[MPSelectOption(value: 'apple', label: Text('Green apple'))],
            label: Text('Fruit'),
            value: <MPSelectValue>['apple', 'banana'],
          ),
          overlay: true,
        ),
      );

      expect(_joined(tester), 'Green apple');
    });

    testWidgets('files a list in a form, and asks a required one for a value', (
      WidgetTester tester,
    ) async {
      final GlobalKey<MPFormState> form = GlobalKey<MPFormState>();
      Map<String, Object?>? submitted;

      await tester.pumpWidget(
        host(
          width: 300,
          overlay: true,
          MPForm(
            key: form,
            onSubmit: (Map<String, Object?> values) => submitted = values,
            children: const <Widget>[
              MPSelect.multiple(
                items: _fruits,
                name: 'fruit',
                label: Text('Fruit'),
                required: true,
              ),
            ],
          ),
        ),
      );

      expect(form.currentState!.submit(), isFalse);
      await tester.pump();

      expect(submitted, isNull);
      expect(find.text('Required'), findsOneWidget);

      await _open(tester);
      await tester.tap(_option('Durian'));
      await tester.pumpAndSettle();
      await tester.tap(_option('Apple'));
      await tester.pumpAndSettle();

      expect(form.currentState!.submit(), isTrue);
      expect(submitted, <String, Object?>{
        'fruit': <MPSelectValue>['durian', 'apple'],
      });
    });

    testWidgets('toggles the highlighted row with Enter and Space without closing', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(host(const _Several(), overlay: true));

      await tester.tap(find.byType(MPSelect));
      await tester.pumpAndSettle();

      // Opened on the first row that can be taken.
      expect(_row(tester, 'Apple').lit, isTrue);

      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();

      expect(find.text('model: apple'), findsOneWidget);

      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.space);
      await tester.pumpAndSettle();

      expect(find.text('model: apple,banana'), findsOneWidget);
      expect(find.byType(MPSelectRow), findsNWidgets(4));
    });

    testWidgets('chooses nothing by typing on a closed trigger', (WidgetTester tester) async {
      final FocusNode node = FocusNode();
      final List<List<MPSelectValue>> reported = <List<MPSelectValue>>[];
      addTearDown(node.dispose);

      await tester.pumpWidget(
        host(
          MPSelect.multiple(
            items: _fruits,
            label: const Text('Fruit'),
            focusNode: node,
            onChanged: reported.add,
          ),
          overlay: true,
        ),
      );

      node.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.keyB);
      await tester.pump();

      expect(reported, isEmpty);
      expect(find.byType(MPSelectRow), findsNothing);
    });

    testWidgets('opens on the first chosen option in list order', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['durian', 'banana']), overlay: true),
      );
      await _open(tester);

      expect(_row(tester, 'Banana').lit, isTrue);
      expect(_row(tester, 'Durian').lit, isFalse);
    });

    testWidgets('shows a chosen disabled option as chosen, and keeps it', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['cherry']), overlay: true),
      );
      await _open(tester);

      expect(_row(tester, 'Cherry').selected, isTrue);

      await tester.tap(_option('Cherry'));
      await tester.pumpAndSettle();

      expect(find.text('model: cherry'), findsOneWidget);
    });

    testWidgets('reads the joined labels as its value, and says each row’s state', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['banana', 'apple']), overlay: true),
      );

      expect(semanticsOf(tester, find.byType(MPSelect)).value, 'Banana, Apple');

      await _open(tester);

      final SemanticsData apple = semanticsNodeLabelled(tester, 'Apple')!.getSemanticsData();
      final SemanticsData durian = semanticsNodeLabelled(tester, 'Durian')!.getSemanticsData();

      expect(apple.flagsCollection.isSelected, Tristate.isTrue);
      expect(durian.flagsCollection.isSelected, Tristate.isFalse);
      // Not one of a set only one of which can be chosen.
      expect(apple.flagsCollection.isInMutuallyExclusiveGroup, isFalse);

      handle.dispose();
    });
  });

  group('closeOnSelect', () {
    testWidgets('closes a multiple select after each choice when asked to', (
      WidgetTester tester,
    ) async {
      final List<bool> opened = <bool>[];

      await tester.pumpWidget(
        host(_Several(closeOnSelect: true, onOpenChange: opened.add), overlay: true),
      );
      await _open(tester);
      await tester.tap(_option('Banana'));
      await tester.pumpAndSettle();

      expect(find.text('model: banana'), findsOneWidget);
      expect(find.byType(MPSelectRow), findsNothing);
      expect(opened, <bool>[true, false]);
      expect(holdsFocus(tester, find.byType(MPSelect)), isTrue);
    });

    testWidgets('keeps a single select open on a choice when asked to', (
      WidgetTester tester,
    ) async {
      final List<bool> opened = <bool>[];
      final List<MPSelectValue?> reported = <MPSelectValue?>[];

      await tester.pumpWidget(
        host(
          StatefulBuilder(
            builder: (BuildContext context, StateSetter setState) {
              return MPSelect(
                items: _cities,
                label: const Text('City'),
                value: reported.isEmpty ? null : reported.last,
                onChanged: (MPSelectValue? next) => setState(() => reported.add(next)),
                closeOnSelect: false,
                onOpenChange: opened.add,
              );
            },
          ),
          overlay: true,
        ),
      );
      await _open(tester);
      await tester.tap(_option('Seoul'));
      await tester.pumpAndSettle();
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      expect(reported, <MPSelectValue?>['kr-11', 'jp-13']);
      expect(_row(tester, 'Tokyo').selected, isTrue);
      expect(_row(tester, 'Seoul').selected, isFalse);

      // The chosen row pressed again stays chosen: a single select never lets
      // go of its value.
      await tester.tap(_option('Tokyo'));
      await tester.pumpAndSettle();

      expect(reported, <MPSelectValue?>['kr-11', 'jp-13']);
      expect(find.byType(MPSelectRow), findsNWidgets(3));
      expect(opened, <bool>[true]);

      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();

      expect(find.byType(MPSelectRow), findsNothing);
      expect(opened, <bool>[true, false]);
    });
  });

  group('indicator', () {
    List<MPSelectMark> marks(WidgetTester tester) {
      return tester
          .widgetList<MPSelectRow>(find.byType(MPSelectRow))
          .map((MPSelectRow row) => row.mark)
          .toList();
    }

    testWidgets('draws a tick on the chosen row only by default', (WidgetTester tester) async {
      await tester.pumpWidget(host(const _Parent(initial: 'jp-13'), overlay: true));
      await _open(tester);

      expect(marks(tester), everyElement(MPSelectMark.check));
      expect(
        tester
            .widgetList<MPSelectTick>(find.byType(MPSelectTick))
            .map((MPSelectTick tick) => tick.shown),
        <bool>[false, true, false],
      );
    });

    testWidgets('draws a checkbox on every row of a multiple select by default', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['banana']), overlay: true),
      );
      await _open(tester);

      expect(marks(tester), <MPSelectMark>[
        MPSelectMark.checkbox,
        MPSelectMark.checkbox,
        MPSelectMark.checkbox,
        MPSelectMark.checkbox,
      ]);
      expect(find.byType(MPSelectTick), findsNothing);
    });

    testWidgets('draws a radio on every row with MPSelectIndicator.radio', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(
          const MPSelect(
            items: _cities,
            label: Text('City'),
            initialValue: 'kr-11',
            indicator: MPSelectIndicator.radio,
          ),
          overlay: true,
        ),
      );
      await _open(tester);

      expect(marks(tester), everyElement(MPSelectMark.radio));
      expect(marks(tester), hasLength(3));
    });

    testWidgets('ticks only the chosen rows of a multiple select with MPSelectIndicator.check', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(
          const _Several(
            initial: <MPSelectValue>['apple', 'durian'],
            indicator: MPSelectIndicator.check,
          ),
          overlay: true,
        ),
      );
      await _open(tester);

      expect(marks(tester), everyElement(MPSelectMark.check));
      expect(
        tester
            .widgetList<MPSelectTick>(find.byType(MPSelectTick))
            .map((MPSelectTick tick) => tick.shown),
        <bool>[true, false, false, true],
      );
    });

    test('refuses a control that contradicts the form', () {
      expect(
        () => MPSelect(items: _cities, indicator: MPSelectIndicator.checkbox),
        throwsAssertionError,
      );
      expect(
        () => MPSelect.multiple(items: _fruits, indicator: MPSelectIndicator.radio),
        throwsAssertionError,
      );
    });

    testWidgets('draws the checkbox in MPCheckbox’s colours, and leaves the row alone', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['apple']), overlay: true),
      );
      await _open(tester);

      final List<BoxDecoration> chosen = decorationsOf(tester, _rowFinder('Apple'));
      final List<BoxDecoration> other = decorationsOf(tester, _rowFinder('Banana'));

      // Filled with the accent once chosen, edged in onSurfaceVariant while not.
      expect(
        chosen.any(
          (BoxDecoration box) =>
              box.color == light.primary && box.borderRadius == BorderRadius.circular(2),
        ),
        isTrue,
      );
      expect(
        other.any(
          (BoxDecoration box) =>
              box.border is Border && (box.border! as Border).top.color == light.onSurfaceVariant,
        ),
        isTrue,
      );
      // No fill on the row: the control carries the state.
      expect(chosen.any((BoxDecoration box) => box.color == light.secondaryContainer), isFalse);
      expect(
        tester.renderObject<RenderParagraph>(_option('Apple')).text.style!.color,
        tester.renderObject<RenderParagraph>(_option('Banana')).text.style!.color,
      );
    });

    testWidgets('draws the radio in MPRadio’s colours', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          const MPSelect(
            items: _cities,
            label: Text('City'),
            initialValue: 'kr-11',
            indicator: MPSelectIndicator.radio,
            closeOnSelect: false,
          ),
          overlay: true,
        ),
      );
      await _open(tester);

      bool ringOf(List<BoxDecoration> boxes, Color color) {
        return boxes.any(
          (BoxDecoration box) =>
              box.shape == BoxShape.circle &&
              box.border is Border &&
              (box.border! as Border).top.color == color,
        );
      }

      expect(ringOf(decorationsOf(tester, _rowFinder('Seoul')), light.primary), isTrue);
      expect(ringOf(decorationsOf(tester, _rowFinder('Tokyo')), light.onSurfaceVariant), isTrue);

      // The dot grows by its width and height rather than by a transform.
      await tester.tap(_option('Tokyo'));
      await tester.pump();
      await tester.pump(MPMotion.short4 ~/ 2);

      final Iterable<Container> dots = tester
          .widgetList<Container>(
            find.descendant(of: _rowFinder('Tokyo'), matching: find.byType(Container)),
          )
          .where(
            (Container box) =>
                box.decoration is BoxDecoration &&
                (box.decoration! as BoxDecoration).color != null &&
                (box.decoration! as BoxDecoration).shape == BoxShape.circle,
          );
      final double halfway = tester.getSize(find.byWidget(dots.single)).width;

      expect(halfway, greaterThan(0));
      expect(halfway, lessThan(10));

      await tester.pumpAndSettle();

      expect(tester.getSize(find.byWidget(dots.single)).width, 10);
      expect(
        find.descendant(of: _rowFinder('Tokyo'), matching: find.byType(Transform)),
        findsNothing,
      );
    });

    testWidgets('drains a disabled row’s control with the disabled colours', (
      WidgetTester tester,
    ) async {
      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['cherry']), overlay: true),
      );
      await _open(tester);

      final Color drained = light.onSurface.withValues(alpha: MPStateOpacity.disabledContent);

      expect(
        decorationsOf(
          tester,
          _rowFinder('Cherry'),
        ).any((BoxDecoration box) => box.color == drained),
        isTrue,
      );
      expect(
        find.descendant(of: _rowFinder('Cherry'), matching: find.byType(Opacity)),
        findsNothing,
      );
    });

    testWidgets('keeps the drawn control off the semantics tree', (WidgetTester tester) async {
      final SemanticsHandle handle = tester.ensureSemantics();

      await tester.pumpWidget(
        host(const _Several(initial: <MPSelectValue>['apple']), overlay: true),
      );
      await _open(tester);

      // The row is named by its label and nothing else, and nothing in it is
      // a checkbox of its own.
      expect(semanticsNodeLabelled(tester, 'Apple'), isNotNull);
      expect(
        semanticsNodeLabelled(tester, 'Apple')!.getSemanticsData().flagsCollection.isChecked,
        CheckedState.none,
      );

      handle.dispose();
    });
  });

  group('the width of a multiple trigger', () {
    const List<MPSelectOption> gases = <MPSelectOption>[
      MPSelectOption(value: 'n2', label: Text('Nitrogen')),
      MPSelectOption(value: 'o2', label: Text('Oxygen')),
      MPSelectOption(value: 'ar', label: Text('Argon')),
      MPSelectOption(value: 'co2', label: Text('Carbon dioxide')),
    ];

    Widget gas(List<MPSelectValue> value, {bool fullWidth = false}) {
      return host(
        overlay: true,
        MPSelect.multiple(
          items: gases,
          label: const Text('Gas'),
          value: value,
          fullWidth: fullWidth,
        ),
      );
    }

    testWidgets('is as wide with every value chosen as with one', (WidgetTester tester) async {
      await tester.pumpWidget(gas(<MPSelectValue>['ar']));

      final double one = tester.getSize(find.byType(MPFieldShell)).width;

      await tester.pumpWidget(gas(<MPSelectValue>['n2', 'o2', 'ar', 'co2']));

      expect(tester.getSize(find.byType(MPFieldShell)).width, one);
      // Cut short with an ellipsis rather than widening the field.
      expect(_joinedParagraph(tester).didExceedMaxLines, isTrue);

      await tester.pumpWidget(gas(<MPSelectValue>[]));

      expect(tester.getSize(find.byType(MPFieldShell)).width, one);

      // Wide enough for the longest option on its own.
      await tester.pumpWidget(gas(<MPSelectValue>['co2']));

      expect(tester.getSize(find.byType(MPFieldShell)).width, one);
      expect(_joinedParagraph(tester).didExceedMaxLines, isFalse);
    });

    testWidgets('fills a full-width trigger with its value', (WidgetTester tester) async {
      await tester.pumpWidget(
        host(
          overlay: true,
          const SizedBox(
            width: 360,
            child: MPSelect.multiple(
              items: gases,
              label: Text('Gas'),
              value: <MPSelectValue>['n2', 'o2'],
              fullWidth: true,
            ),
          ),
        ),
      );

      expect(tester.getSize(find.byType(MPFieldShell)).width, 360);
      expect(_joinedParagraph(tester).size.width, greaterThan(250));
    });
  });
}
