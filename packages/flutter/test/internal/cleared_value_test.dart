import 'dart:ui' show CheckedState, Tristate;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_plus_ui/src/components/bottom_navigation/mp_bottom_navigation.dart';
import 'package:material_plus_ui/src/components/button/mp_button.dart';
import 'package:material_plus_ui/src/components/floating_bottom_navigation/mp_floating_bottom_navigation.dart';
import 'package:material_plus_ui/src/components/menu/mp_menu.dart';
import 'package:material_plus_ui/src/components/radio_group/mp_radio_group.dart';
import 'package:material_plus_ui/src/components/tabs/mp_tabs.dart';

import '../support/host.dart';

/// `null` is two things for a `value`: nobody holds it, and its owner has
/// emptied it. A component that keeps a copy for the first must not go on
/// showing that copy for the second.

/// A parent that holds one value and can empty it.
class _Owner extends StatefulWidget {
  const _Owner({required this.builder, super.key});

  final Widget Function(String? value, ValueChanged<Object?> onChanged) builder;

  @override
  State<_Owner> createState() => _OwnerState();
}

class _OwnerState extends State<_Owner> {
  String? value;

  void put(String? next) => setState(() => value = next);

  @override
  Widget build(BuildContext context) =>
      widget.builder(value, (Object? next) => put(next! as String));
}

/// What a screen reader is told is chosen.
List<String> _chosen(WidgetTester tester) {
  final List<String> labels = <String>[];

  bool visit(SemanticsNode node) {
    final SemanticsFlags flags = node.getSemanticsData().flagsCollection;

    final bool chosen =
        flags.isSelected == Tristate.isTrue || flags.isChecked == CheckedState.isTrue;

    if (chosen && node.label.isNotEmpty) {
      labels.add(node.label);
    }

    node.visitChildren(visit);

    return true;
  }

  tester.binding.renderViews.first.debugSemantics?.visitChildren(visit);

  return labels;
}

const List<Widget> _places = <Widget>[
  MPBottomNavigationItem(value: 'one', label: 'One', icon: SizedBox.square(dimension: 24)),
  MPBottomNavigationItem(value: 'two', label: 'Two', icon: SizedBox.square(dimension: 24)),
];

void main() {
  final Map<String, Widget Function(String? value, ValueChanged<Object?> onChanged)> cases =
      <String, Widget Function(String? value, ValueChanged<Object?> onChanged)>{
        'MPRadioGroup': (String? value, ValueChanged<Object?> onChanged) => MPRadioGroup(
          label: const Text('Pick'),
          value: value,
          onChanged: onChanged,
          children: const <Widget>[
            MPRadio(value: 'one', label: Text('One')),
            MPRadio(value: 'two', label: Text('Two')),
          ],
        ),
        'MPBottomNavigation': (String? value, ValueChanged<Object?> onChanged) =>
            MPBottomNavigation(
              label: 'Pick',
              labels: MPBottomNavigationLabels.all,
              value: value,
              onChanged: onChanged,
              children: _places,
            ),
        'MPFloatingBottomNavigation': (String? value, ValueChanged<Object?> onChanged) =>
            MPFloatingBottomNavigation(
              label: 'Pick',
              labels: MPBottomNavigationLabels.all,
              value: value,
              onChanged: onChanged,
              children: _places,
            ),
        'MPTabs': (String? value, ValueChanged<Object?> onChanged) => MPTabs<String>(
          value: value,
          onChanged: onChanged,
          children: const <Widget>[
            MPTab<String>(value: 'one', child: Text('One')),
            MPTab<String>(value: 'two', child: Text('Two')),
          ],
        ),
      };

  cases.forEach((String name, Widget Function(String?, ValueChanged<Object?>) builder) {
    testWidgets('$name shows nothing chosen once its owner has emptied it', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle semantics = tester.ensureSemantics();
      final GlobalKey<_OwnerState> owner = GlobalKey<_OwnerState>();

      await tester.pumpWidget(host(width: 320, _Owner(key: owner, builder: builder)));
      await tester.tap(find.text('Two').first);
      await tester.pumpAndSettle();
      expect(_chosen(tester), <Matcher>[contains('Two')]);

      owner.currentState!.put(null);
      await tester.pumpAndSettle();
      expect(_chosen(tester), isEmpty);
      semantics.dispose();
    });
  });

  testWidgets('MPMenuRadioGroup shows nothing chosen once its owner has emptied it', (
    WidgetTester tester,
  ) async {
    final SemanticsHandle semantics = tester.ensureSemantics();
    final GlobalKey<_OwnerState> owner = GlobalKey<_OwnerState>();

    await tester.pumpWidget(
      host(
        overlay: true,
        _Owner(
          key: owner,
          builder: (String? value, ValueChanged<Object?> onChanged) => MPMenu(
            items: <MPMenuEntry>[
              MPMenuSubmenu(
                label: 'Sort',
                items: <MPMenuEntry>[
                  MPMenuRadioGroup<String>(
                    value: value,
                    onChanged: onChanged,
                    items: const <MPMenuRadioItem<String>>[
                      MPMenuRadioItem<String>(value: 'one', label: 'One'),
                      MPMenuRadioItem<String>(value: 'two', label: 'Two'),
                    ],
                  ),
                ],
              ),
            ],
            trigger: (BuildContext context, VoidCallback open, bool isOpen) =>
                MPButton(onPressed: open, child: const Text('Open')),
          ),
        ),
      ),
    );
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sort').first);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Two'));
    await tester.pumpAndSettle();
    expect(_chosen(tester), <Matcher>[contains('Two')]);

    owner.currentState!.put(null);
    await tester.pumpAndSettle();
    expect(find.text('Two'), findsOneWidget);
    expect(_chosen(tester), isEmpty);
    semantics.dispose();
  });
}
