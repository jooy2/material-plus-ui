/**
 * Whether a disabled `MPFieldset` is around a control.
 *
 * The native `<fieldset disabled>` already stops every form control inside it,
 * whoever rendered them, and that is still what does the stopping. What it
 * cannot do is tell a component: a checkbox picks its classes from its own
 * `disabled`, so inside a disabled group it was blocked and still drawn as
 * available, and a slider's track or a colour square is a `<div>`, which the
 * attribute does not reach at all.
 *
 * So the group says it in a context as well, and every control of this library
 * reads the two as one answer.
 */
import * as React from 'react';

const MPFieldsetContext = React.createContext(false);

/**
 * Puts what is inside it under a fieldset that is disabled, or is not.
 *
 * `false` is for a popup. A native `<fieldset disabled>` reaches as far as the
 * DOM does, and a context goes through a portal as well, so a dialog declared
 * inside a disabled group would have had its own buttons turned off by it.
 */
export const MPFieldsetScope = MPFieldsetContext.Provider;

/** A control's own `disabled`, or that of a fieldset around it. */
export function useMPDisabled(own: boolean | undefined = false): boolean {
  const around = React.useContext(MPFieldsetContext);

  return own || around;
}
