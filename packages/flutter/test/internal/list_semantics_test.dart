import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_plus_ui/src/components/anchor/mp_anchor.dart';
import 'package:material_plus_ui/src/components/breadcrumb/mp_breadcrumb.dart';
import 'package:material_plus_ui/src/components/list/mp_list.dart';
import 'package:material_plus_ui/src/components/timeline/mp_timeline.dart';

import '../support/host.dart';

/// The roles the React build has from its elements: `<ul>` and `<ol>` with an
/// `<li>` for each row, inside a `<nav>` where the rows go somewhere.

/// Every node with [role] on the semantics tree.
List<SemanticsNode> _nodes(WidgetTester tester, SemanticsRole role) {
  final List<SemanticsNode> found = <SemanticsNode>[];

  bool visit(SemanticsNode node) {
    if (node.getSemanticsData().role == role) {
      found.add(node);
    }

    node.visitChildren(visit);

    return true;
  }

  tester.binding.renderViews.first.debugSemantics?.visitChildren(visit);

  return found;
}

void main() {
  final Map<String, ({Widget child, bool navigates})> cases =
      <String, ({Widget child, bool navigates})>{
        'MPList': (
          child: MPList(
            dividers: true,
            children: <Widget>[
              MPListItem(onPressed: () {}, child: const Text('One')),
              const MPListItem(child: Text('Two')),
            ],
          ),
          navigates: false,
        ),
        'MPTimeline': (
          child: const MPTimeline(
            active: 0,
            children: <MPTimelineItem>[
              MPTimelineItem(title: Text('One')),
              MPTimelineItem(title: Text('Two')),
            ],
          ),
          navigates: false,
        ),
        'MPBreadcrumb': (
          child: MPBreadcrumb(
            children: <Widget>[
              MPBreadcrumbItem(onPressed: () {}, child: const Text('One')),
              const MPBreadcrumbItem(child: Text('Two')),
            ],
          ),
          navigates: true,
        ),
        'MPAnchor': (
          child: MPAnchor(
            items: <MPAnchorItem>[
              MPAnchorItem(target: GlobalKey(), label: const Text('One')),
              MPAnchorItem(target: GlobalKey(), label: const Text('Two')),
            ],
          ),
          navigates: true,
        ),
      };

  cases.forEach((String name, ({Widget child, bool navigates}) one) {
    testWidgets('$name is a list with a row for each', (WidgetTester tester) async {
      final SemanticsHandle semantics = tester.ensureSemantics();

      await tester.pumpWidget(host(width: 400, one.child));

      expect(_nodes(tester, SemanticsRole.list), hasLength(1));
      expect(_nodes(tester, SemanticsRole.listItem), hasLength(2));

      final List<SemanticsNode> landmarks = _nodes(tester, SemanticsRole.navigation);

      expect(landmarks, hasLength(one.navigates ? 1 : 0));
      expect(landmarks.every((SemanticsNode node) => node.label.isNotEmpty), isTrue);
      semantics.dispose();
    });
  });

  testWidgets('a pressed row is still a button in its list', (WidgetTester tester) async {
    final SemanticsHandle semantics = tester.ensureSemantics();

    await tester.pumpWidget(host(width: 400, cases['MPList']!.child));

    final SemanticsNode row = tester.getSemantics(find.text('One'));

    expect(row.getSemanticsData().flagsCollection.isButton, isTrue);
    expect(row.parent!.getSemanticsData().role, SemanticsRole.listItem);
    semantics.dispose();
  });
}
