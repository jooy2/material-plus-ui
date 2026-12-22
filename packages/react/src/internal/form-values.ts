/**
 * A field's value as `MPForm` hands it over, for a control whose value is not a
 * string.
 *
 * `MPFieldValue` is what makes such a control a field: it is an `<input>`, so it
 * can be required, checked and given an error, and what it holds is text. That is
 * right for a date and wrong for a score or a list of files. So the value itself
 * is left here, under the same name, and `MPForm` puts it in place of the text.
 */
import * as React from 'react';
import { useBrowserLayoutEffect } from './layout-effect';

type Values = Map<string, () => unknown>;

export const MPFormValuesContext = React.createContext<Values | null>(null);

export function useMPFormValue(name: string | undefined, value: unknown): void {
  const values = React.useContext(MPFormValuesContext);
  const latest = React.useRef(value);

  useBrowserLayoutEffect(() => {
    latest.current = value;
  });

  useBrowserLayoutEffect(() => {
    if (!values || !name) {
      return;
    }

    const read = () => latest.current;

    values.set(name, read);

    return () => {
      if (values.get(name) === read) {
        values.delete(name);
      }
    };
  }, [values, name]);
}

/**
 * Base UI's own answer, with what is held above in place of its text.
 *
 * Only a name Base UI also has. A disabled field is not in its answer, and has no
 * place in this one either.
 */
export function withHeldValues(
  collected: Record<string, unknown>,
  values: Values
): Record<string, unknown> {
  const all = { ...collected };

  for (const [name, read] of values) {
    if (Object.prototype.hasOwnProperty.call(all, name)) {
      all[name] = read();
    }
  }

  return all;
}
