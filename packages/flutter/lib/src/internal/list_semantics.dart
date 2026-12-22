/// The roles a list and its rows have to a screen reader.
library;

import 'dart:ui' show SemanticsRole;

import 'package:flutter/widgets.dart';

/// Says that [child] is a list, whose rows are the [MPListItemSemantics] in it.
class MPListSemantics extends StatelessWidget {
  /// Creates the list's node.
  const MPListSemantics({required this.child, super.key});

  /// The rows, however they are laid out.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.list,
      child: child,
    );
  }
}

/// Says that [child] is one row of the [MPListSemantics] around it.
///
/// A node of its own round whatever the row holds, as an `<li>` is: a row that
/// is pressed is a button *in* a list, and one node cannot be both. No other
/// node may come between the two, which Flutter checks in a debug build.
class MPListItemSemantics extends StatelessWidget {
  /// Creates the row's node.
  const MPListItemSemantics({required this.child, super.key});

  /// The row.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.listItem,
      child: child,
    );
  }
}
