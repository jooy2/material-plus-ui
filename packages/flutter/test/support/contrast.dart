import 'dart:math' as math;

import 'package:flutter/widgets.dart';

/// The contrast between [ink] and the [ground] it is drawn on, as WCAG counts
/// it. A translucent ink is measured on that ground.
double contrast(Color ink, Color ground) {
  final double one = Color.alphaBlend(ink, ground).computeLuminance();
  final double other = ground.computeLuminance();

  return (math.max(one, other) + 0.05) / (math.min(one, other) + 0.05);
}
