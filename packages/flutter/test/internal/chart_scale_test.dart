import 'package:flutter_test/flutter_test.dart';
import 'package:material_plus_ui/src/internal/chart.dart';

/// The React suite's questions about the scale of a value axis.
void main() {
  const ChartExtent measured = ChartExtent(10, 90);

  group('valueScale', () {
    test('reads two ends written the wrong way round as the range between them', () {
      final ValueScale scale = valueScale(measured, min: 100, max: 0);

      expect(scale.min, 0);
      expect(scale.max, 100);
      expect(scale.ticks, <double>[0, 20, 40, 60, 80, 100]);
    });

    test('keeps the one pinned end when everything measured is past it', () {
      final ValueScale above = valueScale(measured, min: 200);

      expect(above.min, 200);
      expect(above.max, greaterThan(200));
      expect(above.ticks.length, greaterThan(1));

      final ValueScale below = valueScale(measured, max: -50);

      expect(below.max, -50);
      expect(below.min, lessThan(-50));
      expect(below.ticks.length, greaterThan(1));
    });

    test('reads an end that is not a finite number as one that was not given', () {
      final ValueScale plain = valueScale(measured);
      final ValueScale odd = valueScale(measured, min: double.nan, max: double.infinity);

      expect(<double>[odd.min, odd.max], <double>[plain.min, plain.max]);
      expect(odd.ticks, plain.ticks);
    });

    test('opens a band around two ends pinned to one place', () {
      final ValueScale scale = valueScale(measured, min: 50, max: 50);

      expect(scale.min, lessThan(scale.max));
      expect(scale.ticks.length, greaterThan(1));
    });
  });
}
