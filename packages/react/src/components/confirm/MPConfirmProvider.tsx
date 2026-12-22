import * as React from 'react';
import { MPButton } from '../button/MPButton';
import { MPDialog } from '../dialog/MPDialog';
import { MPDialogRoleScope } from '../../internal/dialog-role';
import { useMPLocale, useMPMessages } from '../../internal/locale';
import { CONFIRM } from '../../internal/messages/confirm';
import type { MPColor, MPSize } from '../../types';

/** What a confirmation asks, and how it is drawn. */
export interface MPConfirmOptions {
  /** The question, as a heading. */
  title?: React.ReactNode;
  /** The sentence under it — what happens, and to what. */
  description?: React.ReactNode;
  /** A glyph above the title, the way `MPDialog` draws one. */
  icon?: React.ReactNode;
  /**
   * Anything else the dialog should hold — a field, a list of what is about to
   * be deleted, a checkbox that says "do not ask again".
   */
  children?: React.ReactNode;
  /** What the yes button says. @default the translation of `Confirm` */
  confirmLabel?: React.ReactNode;
  /** What the no button says. @default the translation of `Cancel` */
  cancelLabel?: React.ReactNode;
  /**
   * The accent the yes button is drawn in.
   *
   * `'error'` is what a destructive confirmation wants, and it is not the
   * default: most confirmations are not destructive, and a red button on every
   * one of them stops being a warning.
   * @default 'primary'
   */
  color?: MPColor;
  /** @default 'md' */
  size?: MPSize;
  /**
   * Whether Escape and a press outside answer **no**.
   *
   * On by default, because a dialog a reader cannot leave is a trap and because
   * the safe answer to "are you sure" is no. Switch it off for a question that
   * genuinely has to be answered — and be sure it does, because the reader then
   * has exactly two ways out and both of them are your buttons.
   * @default true
   */
  dismissible?: boolean;
}

export interface MPConfirmResult {
  /**
   * Asks, and resolves with the answer.
   *
   * `true` for the confirm button, `false` for cancel — and `false` for Escape,
   * a press outside, and anything else that closes the dialog. There is no third
   * answer, so a caller writes one `if`.
   */
  confirm: (options: MPConfirmOptions) => Promise<boolean>;
  /**
   * Tells, and resolves once it has been acknowledged.
   *
   * One button, because there is nothing to refuse. `Promise<void>` rather than
   * `Promise<boolean>` for the same reason: an acknowledgement has no answer,
   * and a boolean nobody can vary is a value a caller would have to learn to
   * ignore.
   */
  alert: (options: MPConfirmOptions) => Promise<void>;
}

interface Pending extends MPConfirmOptions {
  /** An acknowledgement draws one button and cannot be refused. */
  acknowledge: boolean;
}

const MPConfirmContext = React.createContext<MPConfirmResult | null>(null);

export interface MPConfirmProviderProps {
  /**
   * Defaults for every confirmation raised under this — a `size` to match the
   * application, an accent, a `cancelLabel` in your own words. Each call still
   * says whatever it needs to and wins.
   */
  defaults?: Omit<MPConfirmOptions, 'title' | 'description' | 'children'>;
  children?: React.ReactNode;
}

/**
 * Holds the one dialog every `confirm()` in the application is drawn in.
 *
 * Wrap the application, the way `MPSnackbarProvider` is wrapped, and for the
 * same reason: what a caller has at the moment a question is warranted is a
 * click handler, not a place in the tree.
 *
 * ```tsx
 * <MPConfirmProvider>
 *   <App />
 * </MPConfirmProvider>
 * ```
 *
 * ## One at a time
 *
 * A second `confirm()` raised while one is open **replaces** it, and the first
 * promise resolves `false`. Not a queue, deliberately: a queue would ask a
 * question about something the reader has already moved on from, and the answer
 * to a stale question is not information. Two confirmations racing is a bug in
 * the calling code, and resolving the first as *no* is the safe reading of it.
 *
 * ## An alert dialog
 *
 * The question is announced as `role="alertdialog"`, WAI-ARIA's name for a
 * dialog that breaks into what the reader was doing and waits for an answer. An
 * `alert()` is one too.
 */
export function MPConfirmProvider({ defaults, children }: MPConfirmProviderProps) {
  const [pending, setPending] = React.useState<Pending | null>(null);
  const labels = useMPMessages(CONFIRM, useMPLocale());

  // Held in a ref as well as in state, so that closing can resolve the promise
  // exactly once — from the button, from Escape, and from the unmount that a
  // replacement causes — without any of the three needing to know about the
  // others.
  const settle = React.useRef<((answer: boolean) => void) | null>(null);

  /*
   * The defaults through a ref rather than as a dependency. `defaults` is an
   * object written inline at the provider — a new one on every render of
   * whatever holds it — and as a dependency it rebuilt the context value each
   * time, re-rendering every component under the provider that had asked for
   * `useMPConfirm`. They are read when a question is raised, which is the only
   * moment they matter.
   */
  const defaultsRef = React.useRef(defaults);

  defaultsRef.current = defaults;

  const raise = React.useCallback(
    (options: MPConfirmOptions, acknowledge: boolean) =>
      new Promise<boolean>((resolve) => {
        // A confirmation already on screen is answered `false` before this one
        // takes its place. Its caller asked about something the reader has since
        // moved past, and no is the safe reading of that.
        settle.current?.(false);
        settle.current = resolve;

        setPending({ ...defaultsRef.current, ...options, acknowledge });
      }),
    []
  );

  // The provider going away is an answer too. Whoever asked is still awaiting,
  // and there is no longer a dialog to press.
  React.useEffect(
    () => () => {
      settle.current?.(false);
      settle.current = null;
    },
    []
  );

  const value = React.useMemo<MPConfirmResult>(
    () => ({
      confirm: (options: MPConfirmOptions) => raise(options, false),
      alert: (options: MPConfirmOptions) => raise(options, true).then(() => undefined)
    }),
    [raise]
  );

  const answer = (given: boolean) => {
    settle.current?.(given);
    settle.current = null;
    setPending(null);
  };

  /*
   * What the sheet draws, which is not the same as what is being asked.
   *
   * Answering sets `pending` to `null`, and the dialog then takes a fifth of a
   * second to fade and scale away. Everything on the sheet was read straight off
   * `pending`, so all of it emptied in the frame the button was pressed: a 180px
   * dialog became a 99px one and *then* faded, which is a shape collapsing under
   * a reader who is watching it leave.
   *
   * So the last question asked is kept, and the sheet is drawn from that.
   * `open` stays on `pending`, because what is open is a different question from
   * what is written on it. The copy stops mattering the moment the dialog
   * finishes closing — it unmounts its own contents then — and a second
   * `confirm()` overwrites it before the sheet is drawn again.
   */
  const asked = React.useRef<Pending | null>(null);

  if (pending) {
    asked.current = pending;
  }

  const shown = pending ?? asked.current;
  const acknowledging = shown?.acknowledge ?? false;

  return (
    <MPConfirmContext.Provider value={value}>
      {children}

      <MPDialogRoleScope value="alertdialog">
        <MPDialog
          open={pending !== null}
          onOpenChange={(next) => {
            if (!next) {
              // Escape, the scrim, the × — every one of them is `no`. An
              // acknowledgement has no `no`, so it resolves the same way its one
              // button does.
              answer(acknowledging);
            }
          }}
          icon={shown?.icon}
          title={shown?.title}
          description={shown?.description}
          size={shown?.size ?? 'md'}
          color={shown?.color ?? 'primary'}
          dismissible={shown?.dismissible ?? true}
          actions={
            <>
              {acknowledging ? null : (
                <MPButton variant="text" onClick={() => answer(false)}>
                  {shown?.cancelLabel ?? labels.cancel}
                </MPButton>
              )}
              <MPButton
                variant="text"
                color={shown?.color ?? 'primary'}
                onClick={() => answer(true)}
              >
                {shown?.confirmLabel ?? (acknowledging ? labels.ok : labels.confirm)}
              </MPButton>
            </>
          }
        >
          {shown?.children}
        </MPDialog>
      </MPDialogRoleScope>
    </MPConfirmContext.Provider>
  );
}

/**
 * Asks a question and waits for the answer.
 *
 * ```tsx
 * const { confirm } = useMPConfirm();
 *
 * async function remove() {
 *   const sure = await confirm({
 *     title: 'Delete this project?',
 *     description: 'Everything in it goes too, and it cannot be undone.',
 *     confirmLabel: 'Delete',
 *     color: 'error'
 *   });
 *
 *   if (sure) {
 *     await api.delete(id);
 *   }
 * }
 * ```
 *
 * ## Why this rather than a dialog of your own
 *
 * Because the dialog is not the hard part. "Are you sure" needs a piece of open
 * state, a piece of state for *what* is being confirmed, two handlers, and a
 * dialog kept mounted somewhere it does not belong — per call site. What the
 * caller actually has at that moment is a click handler, and what they want back
 * is a boolean.
 *
 * It is the same trade `useMPSnackbar` makes, run the other way: a snackbar is
 * something to say, this is something to ask.
 *
 * ## `false` is every other answer
 *
 * The confirm button resolves `true`; the cancel button, Escape, a press outside
 * and any other close resolve `false`. There is no third outcome and the promise
 * never rejects, so a caller writes an `if` and not a `try`.
 *
 * `alert()` is the one-button form and resolves `void` once it has been
 * acknowledged — an acknowledgement has nothing to refuse, and a boolean nobody
 * can vary is a value a caller would have to learn to ignore.
 *
 * ## Sharp edges
 *
 * - **It needs an `MPConfirmProvider` above it.** Without one the hook throws,
 *   rather than returning a function that silently never resolves — a promise
 *   that never settles is the hardest possible way to be told about a missing
 *   provider.
 * - **One at a time.** A second `confirm()` raised while one is open replaces it
 *   and resolves the first `false`. See the provider for why that is not a queue.
 * - **Do not `await` it inside a render.** It is a click handler's tool.
 */
export function useMPConfirm(): MPConfirmResult {
  const value = React.useContext(MPConfirmContext);

  if (!value) {
    throw new Error(
      'useMPConfirm was called outside an <MPConfirmProvider>. Wrap the application in one — ' +
        'the provider is what holds the dialog every confirm() is drawn in.'
    );
  }

  return value;
}
