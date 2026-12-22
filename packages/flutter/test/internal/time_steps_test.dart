import 'package:flutter_test/flutter_test.dart';
import 'package:material_plus_ui/src/internal/calendar.dart';

void main() {
  test('floorToSteps goes back to a row of every column', () {
    DateTime floor(int hour, int minute, int second, MPTimeSteps steps) =>
        floorToSteps(DateTime(2026, 7, 7, hour, minute, second), steps);

    expect(floor(10, 7, 40, const MPTimeSteps(minuteStep: 15)), DateTime(2026, 7, 7, 10));
    // An hour that moves back takes the last minute its column has.
    expect(
      floor(10, 7, 40, const MPTimeSteps(hourStep: 4, minuteStep: 15, showSeconds: true)),
      DateTime(2026, 7, 7, 8, 45, 59),
    );
    // A 12-hour dial counts from the start of each half of the day.
    expect(floor(23, 0, 0, const MPTimeSteps(hourStep: 5, hour12: true)).hour, 22);
    expect(floor(23, 0, 0, const MPTimeSteps(hourStep: 5)).hour, 20);
  });
}
