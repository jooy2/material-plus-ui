import 'package:flutter/widgets.dart';
import 'package:material_plus_ui/material_plus_ui.dart';

const List<MPSelectOption> _options = <MPSelectOption>[
  MPSelectOption(value: 'security', label: Text('Security alerts'), disabled: true),
  MPSelectOption(value: 'mentions', label: Text('Mentions')),
  MPSelectOption(value: 'replies', label: Text('Replies')),
  MPSelectOption(value: 'followers', label: Text('New followers')),
  MPSelectOption(value: 'digest', label: Text('Weekly digest')),
];

/// A set of values rather than one. Every row carries a checkbox, a press
/// toggles it, and the list stays open until the reader is done with it.
///
/// Security alerts cannot be turned off, so that row is listed, chosen and
/// disabled. The trigger reads the labels in the order they were chosen, and
/// keeps the width of its longest option however many there are.
class SelectMultiple extends StatefulWidget {
  const SelectMultiple({super.key});

  @override
  State<SelectMultiple> createState() => _SelectMultipleState();
}

class _SelectMultipleState extends State<SelectMultiple> {
  List<MPSelectValue> _topics = <MPSelectValue>['security', 'mentions'];

  @override
  Widget build(BuildContext context) {
    return MPSelect.multiple(
      items: _options,
      label: const Text('Notify me about'),
      placeholder: const Text('Nothing'),
      value: _topics,
      onChanged: (List<MPSelectValue> next) => setState(() => _topics = next),
    );
  }
}
