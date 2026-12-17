import 'package:flutter/widgets.dart';
import 'package:material_plus_ui/material_plus_ui.dart';

const List<MPSelectOption> _sorts = <MPSelectOption>[
  MPSelectOption(value: 'newest', label: Text('Newest first')),
  MPSelectOption(value: 'oldest', label: Text('Oldest first')),
  MPSelectOption(value: 'popular', label: Text('Most popular')),
];

const List<MPSelectOption> _courses = <MPSelectOption>[
  MPSelectOption(value: 'soup', label: Text('Soup')),
  MPSelectOption(value: 'salad', label: Text('Salad')),
  MPSelectOption(value: 'pasta', label: Text('Pasta')),
  MPSelectOption(value: 'dessert', label: Text('Dessert')),
];

/// The list's default, turned around in each direction.
///
/// The first select takes one value and stays open, for a choice the reader
/// wants to try a few of before settling. The second takes several and closes
/// after each one, for a set that is usually built one item at a time.
class SelectCloseOnSelect extends StatelessWidget {
  const SelectCloseOnSelect({super.key});

  @override
  Widget build(BuildContext context) {
    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 280),
      child: const Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 20,
        children: <Widget>[
          MPSelect(
            items: _sorts,
            label: Text('Sort by'),
            indicator: MPSelectIndicator.radio,
            closeOnSelect: false,
            initialValue: 'newest',
            fullWidth: true,
          ),
          MPSelect.multiple(
            items: _courses,
            label: Text('Courses'),
            placeholder: Text('None yet'),
            closeOnSelect: true,
            fullWidth: true,
          ),
        ],
      ),
    );
  }
}
