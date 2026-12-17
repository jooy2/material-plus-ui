import 'package:flutter/widgets.dart';
import 'package:material_plus_ui/material_plus_ui.dart';

const List<MPSelectOption> _sizes = <MPSelectOption>[
  MPSelectOption(value: 's', label: Text('Small')),
  MPSelectOption(value: 'm', label: Text('Medium')),
  MPSelectOption(value: 'l', label: Text('Large')),
  MPSelectOption(value: 'xl', label: Text('Extra large'), disabled: true),
];

/// The four ways a row can be marked. A radio is only offered for one value and
/// a checkbox only for several, so a reader can tell which kind of list it is
/// before pressing anything. A tick suits either.
class SelectIndicator extends StatelessWidget {
  const SelectIndicator({super.key});

  @override
  Widget build(BuildContext context) {
    return const Wrap(
      spacing: 20,
      runSpacing: 20,
      children: <Widget>[
        _Case(
          note: 'check, one value — the default',
          child: MPSelect(items: _sizes, label: Text('Size'), initialValue: 'm', fullWidth: true),
        ),
        _Case(
          note: 'radio, one value',
          child: MPSelect(
            items: _sizes,
            label: Text('Size'),
            indicator: MPSelectIndicator.radio,
            initialValue: 'm',
            fullWidth: true,
          ),
        ),
        _Case(
          note: 'checkbox, several — the default of MPSelect.multiple',
          child: MPSelect.multiple(
            items: _sizes,
            label: Text('Sizes'),
            initialValue: <MPSelectValue>['s', 'm'],
            fullWidth: true,
          ),
        ),
        _Case(
          note: 'check, several',
          child: MPSelect.multiple(
            items: _sizes,
            label: Text('Sizes'),
            indicator: MPSelectIndicator.check,
            initialValue: <MPSelectValue>['s', 'm'],
            fullWidth: true,
          ),
        ),
      ],
    );
  }
}

class _Case extends StatelessWidget {
  const _Case({required this.note, required this.child});

  final String note;

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 240,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 6,
        children: <Widget>[
          MPTypography(note, level: MPTypographyLevel.caption),
          child,
        ],
      ),
    );
  }
}
