/**
 * What the next `MPDialog` down is announced as.
 *
 * A dialog says it is one. The question `useMPConfirm` asks is an alert dialog,
 * WAI-ARIA's name for a dialog that breaks into what the reader was doing and
 * waits for an answer, and it says so from above, so the role is not a prop
 * every dialog has to offer.
 *
 * Base UI has an alert dialog of its own, and it is not used because it refuses
 * a press outside whatever it is told. Here that press answers no, and
 * `dismissible` is what turns it off.
 */
import * as React from 'react';

export type MPDialogRole = 'dialog' | 'alertdialog';

const MPDialogRoleContext = React.createContext<MPDialogRole>('dialog');

/**
 * Names the role for the dialog inside it.
 *
 * A dialog puts `'dialog'` back round its own contents, so one opened from
 * inside a question is not announced as a second question.
 */
export const MPDialogRoleScope = MPDialogRoleContext.Provider;

/** The role in force, `'dialog'` unless something above says otherwise. */
export function useMPDialogRole(): MPDialogRole {
  return React.useContext(MPDialogRoleContext);
}
