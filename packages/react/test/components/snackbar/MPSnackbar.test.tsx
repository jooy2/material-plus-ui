import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { MPButton, MPSnackbarProvider, useMPSnackbar } from 'material-plus-ui';
import { translation } from '../../support/style';
import type { MPSnackbarOptions, MPSnackbarProviderProps } from 'material-plus-ui';

/** A button that raises one snackbar, which is the shape a caller actually has. */
function Raise({ label = 'Raise', ...options }: MPSnackbarOptions & { label?: string }) {
  const snackbar = useMPSnackbar();

  return <MPButton onClick={() => snackbar.add(options)}>{label}</MPButton>;
}

function Harness({
  children,
  ...provider
}: MPSnackbarProviderProps & { children?: React.ReactNode }) {
  return <MPSnackbarProvider {...provider}>{children}</MPSnackbarProvider>;
}

describe('MPSnackbar', () => {
  describe('raising one', () => {
    it('puts nothing on the page until something is raised', async () => {
      const screen = await render(
        <Harness>
          <Raise message="Saved" />
        </Harness>
      );

      expect(screen.getByText('Saved').query()).toBeNull();
    });

    it('shows the message a caller handed it', async () => {
      const screen = await render(
        <Harness>
          <Raise message="Draft saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();

      await expect.element(screen.getByText('Draft saved')).toBeInTheDocument();
    });

    it('renders no action button at all when there is no action', async () => {
      const screen = await render(
        <Harness>
          <Raise message="Deleted" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Deleted')).toBeInTheDocument();

      // Not merely unlabelled — absent. An empty button in the plate would take
      // its padding with it and leave the message off-centre.
      expect(document.querySelectorAll('.mp-snackbar button')).toHaveLength(1);
    });

    it('calls back when the action is pressed', async () => {
      const onAction = vi.fn();
      const screen = await render(
        <Harness>
          <Raise message="Deleted" actionLabel="Undo" onAction={onAction} />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await screen.getByRole('button', { name: 'Undo' }).click();

      expect(onAction).toHaveBeenCalled();
    });

    it('closes from its ×', async () => {
      const screen = await render(
        <Harness closeLabel="Dismiss">
          <Raise message="Draft saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Draft saved')).toBeInTheDocument();

      // Not a role query, and deliberately. Base UI marks the × `aria-hidden`
      // until the stack is focused with F6, so that a screen reader reading a
      // live region does not hear a close button for every message that goes
      // past. It is still a real button for a pointer.
      const close = document.querySelector('[aria-label="Dismiss"]') as HTMLButtonElement;

      expect(close.tagName).toBe('BUTTON');
      close.click();

      await expect.element(screen.getByText('Draft saved')).not.toBeInTheDocument();
    });

    it('drops the × when the stack says not to show one', async () => {
      const screen = await render(
        <Harness showClose={false} closeLabel="Dismiss">
          <Raise message="Draft saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Draft saved')).toBeInTheDocument();

      expect(document.querySelector('[aria-label="Dismiss"]')).toBeNull();
    });

    it('renders the message as text rather than as a heading', async () => {
      // Base UI's Title is an `<h2>` by default, which would put every snackbar
      // into the page outline beside the real headings.
      const screen = await render(
        <Harness>
          <Raise message="Draft saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Draft saved')).toBeInTheDocument();

      expect(screen.getByRole('heading').query()).toBeNull();
    });
  });

  describe('the plate', () => {
    it('reads the inverse surface unless a family is asked for', async () => {
      // MD3's snackbar is the neutral palette read at the other end of the
      // scheme, and its action is `inverse-primary` for the same reason: on a
      // plate that inverts the page, `primary` is the one colour guaranteed not
      // to read.
      const screen = await render(
        <Harness>
          <Raise message="Saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const plate = document.querySelector('.mp-snackbar') as HTMLElement;

      expect(plate.style.getPropertyValue('--_mp-plate')).toBe('var(--_mp-color-inverse-surface)');
      expect(plate.style.getPropertyValue('--_mp-plate-action')).toBe(
        'var(--_mp-color-inverse-primary)'
      );
    });

    it('swaps in an accent container when one is named', async () => {
      const screen = await render(
        <Harness>
          <Raise message="Saved" color="error" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const plate = document.querySelector('.mp-snackbar') as HTMLElement;

      expect(plate.style.getPropertyValue('--_mp-plate')).toBe('var(--_mp-color-error-container)');
    });

    it('lets one snackbar override the provider’s family', async () => {
      const screen = await render(
        <Harness color="primary">
          <Raise message="Saved" color="tertiary" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const plate = document.querySelector('.mp-snackbar') as HTMLElement;

      expect(plate.style.getPropertyValue('--_mp-plate')).toBe(
        'var(--_mp-color-tertiary-container)'
      );
    });
  });

  describe('the stack', () => {
    it('pins itself where the provider says', async () => {
      const screen = await render(
        <Harness position="top-center">
          <Raise message="Saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      // The stack the snackbar actually landed in: one viewport holds a stack
      // for each corner that has something in it.
      const stack = screen.getByText('Saved').element().closest('.mp-snackbar__stack')!;

      expect(stack.className).toContain('top-0');
      expect(stack.className).toContain('items-center');
    });

    it('has one live region from the start, and puts a snackbar in only one stack', async () => {
      const screen = await render(
        <Harness position="bottom-start">
          <Raise message="Saved" />
        </Harness>
      );

      // Up front, because a region that arrives with its first message is one
      // a screen reader does not read — and one, because six were six regions
      // named "Notifications" and a high-priority message read out six times.
      expect(document.querySelectorAll('[role="region"][aria-live]')).toHaveLength(1);

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      expect(document.querySelectorAll('[role="region"][aria-live]')).toHaveLength(1);
      expect(
        Array.from(document.querySelectorAll('.mp-snackbar')).map((plate) =>
          plate.closest('.mp-snackbar__stack')!.className.includes('bottom-0')
        )
      ).toEqual([true]);
    });

    it('lets one snackbar leave the stack the provider chose', async () => {
      const screen = await render(
        <Harness position="bottom-start">
          <Raise message="Saved" position="top-end" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const stack = screen.getByText('Saved').element().closest('.mp-snackbar__stack')!;

      expect(stack.className).toContain('top-0');
      expect(stack.className).toContain('items-end');
    });

    it('puts a class on the plate rather than on the stack', async () => {
      const screen = await render(
        <Harness>
          <Raise message="Saved" className="ring-2" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const plate = document.querySelector('.mp-snackbar') as HTMLElement;

      expect(plate.className).toContain('ring-2');
      expect(plate.closest('.mp-portal.fixed')!.className).not.toContain('ring-2');
    });

    it('brings the plate in from the edge it is pinned to', async () => {
      // The travel and the flick are derived from one fact, and have to agree: a
      // snackbar that came down from the top and could only be flicked upwards
      // would be asking to be undone.
      const screen = await render(
        <Harness position="bottom-start">
          <Raise message="Saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const plate = document.querySelector('.mp-snackbar') as HTMLElement;

      // Below its resting place, on the way up to it — asserted as which side of
      // home it is on rather than as a distance, because the travel is 200ms
      // wide and every engine lands somewhere different inside it. Firefox reads
      // 97.7% where Chromium reads 100%, and both of them mean "below".
      //
      // `translate` rather than `transform`, which Base UI writes a swiped
      // plate's offset onto — a travel spelled the same way would be wiped out
      // by the first flick.
      expect(getComputedStyle(plate).transitionProperty).toBe('opacity, translate');
      expect(translation(plate).y).toBeGreaterThan(0);

      await expect.poll(() => getComputedStyle(plate).translate).toBe('none');
    });

    it('brings it down instead when the stack is at the top', async () => {
      const screen = await render(
        <Harness position="top-center">
          <Raise message="Saved" />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Raise' }).click();
      await expect.element(screen.getByText('Saved')).toBeInTheDocument();

      const plate = document.querySelector('.mp-snackbar') as HTMLElement;

      expect(translation(plate).y).toBeLessThan(0);
    });

    it('updates a snackbar in place when its id is reused', async () => {
      function Uploader() {
        const snackbar = useMPSnackbar();

        return (
          <>
            <MPButton onClick={() => snackbar.add({ id: 'upload', message: 'Uploading…' })}>
              Start
            </MPButton>
            <MPButton onClick={() => snackbar.update('upload', { message: 'Uploaded' })}>
              Finish
            </MPButton>
          </>
        );
      }

      const screen = await render(
        <Harness>
          <Uploader />
        </Harness>
      );

      await screen.getByRole('button', { name: 'Start' }).click();
      await expect.element(screen.getByText('Uploading…')).toBeInTheDocument();

      await screen.getByRole('button', { name: 'Finish' }).click();

      await expect.element(screen.getByText('Uploaded')).toBeInTheDocument();
      expect(document.querySelectorAll('.mp-snackbar')).toHaveLength(1);
    });
  });
});

describe('a snackbar with an action', () => {
  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  /** A press that neither rests the pointer on the plate nor puts the focus in it. */
  const press = (name: string) =>
    [...document.querySelectorAll('button')].find((one) => one.textContent === name)!.click();
  const plates = () => document.querySelectorAll('.mp-snackbar').length;

  it('stays until it is answered', async () => {
    const screen = await render(
      <Harness timeout={100}>
        <Raise message="Message archived" actionLabel="Undo" />
      </Harness>
    );

    press('Raise');
    await expect.element(screen.getByText('Message archived')).toBeInTheDocument();
    await pause(400);
    expect(plates()).toBe(1);
  });

  it('goes at its usual time once the action has been pressed', async () => {
    const onAction = vi.fn();
    const screen = await render(
      <Harness timeout={100}>
        <Raise message="Message archived" actionLabel="Undo" onAction={onAction} />
      </Harness>
    );

    press('Raise');
    await expect.element(screen.getByText('Message archived')).toBeInTheDocument();
    press('Undo');
    expect(onAction).toHaveBeenCalledOnce();
    await expect.poll(plates).toBe(0);
  });

  it('keeps a time the caller gave it', async () => {
    const screen = await render(
      <Harness>
        <Raise message="Message archived" actionLabel="Undo" timeout={100} />
      </Harness>
    );

    press('Raise');
    await expect.element(screen.getByText('Message archived')).toBeInTheDocument();
    await expect.poll(plates).toBe(0);
  });

  it('starts the clock when an update takes the action away', async () => {
    function Send() {
      const snackbar = useMPSnackbar();

      return (
        <>
          <button
            type="button"
            onClick={() => snackbar.add({ id: 'mail', message: 'Sent', actionLabel: 'Undo' })}
          >
            Send
          </button>
          <button type="button" onClick={() => snackbar.update('mail', { message: 'Taken back' })}>
            Take back
          </button>
        </>
      );
    }

    const screen = await render(
      <Harness timeout={100}>
        <Send />
      </Harness>
    );

    press('Send');
    await expect.element(screen.getByText('Sent')).toBeInTheDocument();
    press('Take back');
    await expect.poll(plates).toBe(0);
  });
});
