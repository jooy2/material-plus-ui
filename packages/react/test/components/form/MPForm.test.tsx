import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { render } from 'vitest-browser-react';
import {
  MPButton,
  MPCalendar,
  MPCheckbox,
  MPColorPicker,
  MPCombobox,
  MPDatePicker,
  MPDateRangePicker,
  MPFilePicker,
  MPForm,
  MPNumberField,
  MPOtpField,
  MPRadio,
  MPRadioGroup,
  MPRating,
  MPSelect,
  MPSlider,
  MPSwitch,
  MPTextField,
  MPTimePicker,
  MPTreeSelect
} from 'material-plus-ui';

function Field({ name, label, required }: { name: string; label: string; required?: boolean }) {
  const [value, setValue] = useState('');

  return (
    <MPTextField name={name} label={label} required={required} value={value} onChange={setValue} />
  );
}

describe('MPForm', () => {
  it('is a `<form>`, and stacks its children with a gap', async () => {
    const screen = await render(
      <MPForm>
        <Field name="email" label="Email" />
      </MPForm>
    );
    const form = screen.container.querySelector('.mp-form')!;

    expect(form.tagName).toBe('FORM');
    expect(form.className).toContain('flex-col');
    expect(form.className).toContain('gap-3');
  });

  it('takes a rung of the ladder for the stack', async () => {
    const screen = await render(
      <MPForm size="lg">
        <Field name="email" label="Email" />
      </MPForm>
    );

    expect(screen.container.querySelector('.mp-form')!.className).toContain('gap-3.5');
  });

  it('hands over the values on a valid submit, and navigates nowhere', async () => {
    const onSubmit = vi.fn();
    const screen = await render(
      <MPForm onSubmit={onSubmit}>
        <Field name="email" label="Email" />
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );

    await screen.getByRole('textbox', { name: 'Email' }).fill('ada@example.com');
    await screen.getByRole('button', { name: 'Save' }).click();

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ email: 'ada@example.com' }));
  });

  it('hands a valid submit to its `action` when there is no `onSubmit`', async () => {
    // A handler for the values is what cancels the native submit, and one was
    // passed whether or not anybody asked — so an `action` never ran.
    const received = vi.fn();
    const screen = await render(
      <MPForm action={async (data: FormData) => received(data.get('email'))}>
        <Field name="email" label="Email" />
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );

    await screen.getByRole('textbox', { name: 'Email' }).fill('ada@example.com');
    await screen.getByRole('button', { name: 'Save' }).click();

    await vi.waitFor(() => expect(received).toHaveBeenCalledWith('ada@example.com'));
  });

  it('does not submit while a field is invalid', async () => {
    const onSubmit = vi.fn();
    const screen = await render(
      <MPForm onSubmit={onSubmit}>
        <Field name="email" label="Email" required />
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );

    await screen.getByRole('button', { name: 'Save' }).click();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('puts an error from somewhere else back on the field it belongs to', async () => {
    const screen = await render(
      <MPForm errors={{ email: 'That address is already taken' }}>
        <Field name="email" label="Email" />
      </MPForm>
    );

    await expect.element(screen.getByText('That address is already taken')).toBeInTheDocument();
  });

  // A picker's trigger is a popover button, which registers no name with the
  // field, so an error keyed by the picker's `name` used to find nothing.
  it('puts an error back on a picker too, by its name', async () => {
    const screen = await render(
      <MPForm errors={{ due: 'That day is fully booked', tint: 'Too pale to read' }}>
        <MPDatePicker name="due" label="Due" />
        <MPColorPicker name="tint" label="Tint" />
      </MPForm>
    );

    await expect.element(screen.getByText('That day is fully booked')).toBeInTheDocument();
    await expect.element(screen.getByText('Too pale to read')).toBeInTheDocument();
  });

  /*
   * A picker opens from a button, and a button has no value and takes no
   * `required` — so a required picker never held a submit back, and no picker
   * was ever among the values `onSubmit` received.
   */
  describe('a field drawn on a button', () => {
    it('holds the submit back while a required picker is empty', async () => {
      const onSubmit = vi.fn();
      const screen = await render(
        <MPForm onSubmit={onSubmit}>
          <MPDatePicker name="due" label="Due" required />
          <MPButton type="submit">Save</MPButton>
        </MPForm>
      );

      await screen.getByRole('button', { name: 'Save' }).click();

      expect(onSubmit).not.toHaveBeenCalled();
      await expect
        .poll(() => document.querySelector('.mp-date-picker'))
        .toHaveAttribute('data-invalid');
      // Focus goes to the first field that failed, and for a picker that is the
      // trigger rather than the input standing in for its value.
      await expect
        .poll(() => document.activeElement)
        .toBe(screen.getByRole('button', { name: 'Due Required' }).element());
    });

    it('hands over a picker’s value with the rest', async () => {
      const onSubmit = vi.fn();
      const screen = await render(
        <MPForm onSubmit={onSubmit}>
          <MPDatePicker name="due" label="Due" required defaultValue={new Date(2026, 6, 15)} />
          <MPDateRangePicker
            name="stay"
            label="Stay"
            defaultValue={{ start: new Date(2026, 6, 1), end: new Date(2026, 6, 4) }}
          />
          <MPButton type="submit">Save</MPButton>
        </MPForm>
      );

      await screen.getByRole('button', { name: 'Save' }).click();

      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ due: '2026-07-15', stay: '2026-07-01/2026-07-04' })
      );
    });
  });

  it('clears that error as soon as the field changes', async () => {
    const screen = await render(
      <MPForm errors={{ email: 'That address is already taken' }}>
        <Field name="email" label="Email" />
      </MPForm>
    );

    await screen.getByRole('textbox', { name: 'Email' }).fill('someone@example.com');

    // Polled: Base UI clears the error on the change, a tick after the fill.
    await expect
      .poll(() => screen.container.textContent)
      .not.toContain('That address is already taken');
  });

  it('validates on submit rather than while somebody is still typing', async () => {
    const screen = await render(
      <MPForm>
        <Field name="email" label="Email" required />
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );
    const field = screen.getByRole('textbox', { name: 'Email' });

    await field.fill('a');
    await field.fill('');

    await expect.element(field).not.toHaveAttribute('aria-invalid', 'true');
  });
});

const CITIES = [{ value: 'seoul', label: 'Seoul' }];
const noop = () => {};

describe('the fields an MPForm knows about', () => {
  it('hands over the value of a control that is not one input', async () => {
    const onSubmit = vi.fn();
    const file = new File(['a'], 'a.txt');
    const screen = await render(
      <MPForm onSubmit={onSubmit}>
        <MPSlider name="volume" label="Volume" defaultValue={30} />
        <MPSlider name="range" label="Range" defaultValue={[10, 20]} />
        <MPRating name="score" defaultValue={4} />
        <MPCalendar name="day" defaultValue={new Date(2026, 8, 17)} />
        <MPColorPicker name="tint" label="Tint" defaultValue="#00639b" inline />
        <MPFilePicker name="files" label="Files" defaultValue={[file]} />
        <MPFilePicker name="more" label="More" />
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );

    await screen.getByRole('button', { name: 'Save' }).click();

    expect(onSubmit).toHaveBeenCalledOnce();

    const values = onSubmit.mock.calls[0][0] as Record<string, unknown>;

    expect(values).toEqual({
      volume: 30,
      range: [10, 20],
      score: 4,
      day: '2026-09-17',
      tint: '#00639b',
      files: [file],
      // A list whether it holds one file, several or none.
      more: []
    });
    expect((values.files as File[])[0]).toBe(file);
  });

  it('hands over what the reader changed them to', async () => {
    const onSubmit = vi.fn();
    const screen = await render(
      <MPForm onSubmit={onSubmit}>
        <MPRating name="score" />
        <MPFilePicker name="files" label="Files" defaultValue={[new File(['a'], 'a.txt')]} />
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );

    await screen.getByRole('radio', { name: '3 out of 5' }).click({ force: true });
    await screen.getByRole('button', { name: 'Remove a.txt' }).click();
    await screen.getByRole('button', { name: 'Save' }).click();

    expect(onSubmit).toHaveBeenCalledWith({ score: 3, files: [] });
  });

  it.each([
    [
      'MPColorPicker',
      <MPColorPicker key="0" name="it" label="Tint" defaultValue="" inline required />,
      'slider'
    ],
    ['MPFilePicker', <MPFilePicker key="0" name="it" label="Files" required />, 'button'],
    ['MPRating', <MPRating key="0" name="it" required />, 'radio']
  ])('holds the submit back while a required %s is empty, and says why', async (_, field, role) => {
    const onSubmit = vi.fn();
    const screen = await render(
      <MPForm onSubmit={onSubmit}>
        {field}
        <MPButton type="submit">Save</MPButton>
      </MPForm>
    );
    const form = screen.container.querySelector('.mp-form')!;

    await screen.getByRole('button', { name: 'Save' }).click();
    expect(onSubmit).not.toHaveBeenCalled();
    await expect.poll(() => form.querySelector('.mp-supporting-text')?.textContent).toBeTruthy();
    // Where the reader can do something about it.
    await expect
      .poll(() => document.activeElement?.closest('.mp-form > :first-child'))
      .not.toBeNull();
    expect(
      document.activeElement!.getAttribute('role') ??
        { INPUT: role === 'radio' ? 'radio' : 'textbox', BUTTON: 'button' }[
          document.activeElement!.tagName
        ]
    ).toBe(role);
  });

  it('puts an error on whichever field it names, one with a description included', async () => {
    const message = 'The server says no';
    const fields = [
      <MPTextField key="text" name="text" label="A" value="" onChange={noop} />,
      <MPNumberField key="number" name="number" label="B" description="Hint" />,
      <MPOtpField key="otp" name="otp" label="C" length={4} description="Hint" />,
      <MPCheckbox key="checkbox" name="checkbox" label="D" description="Hint" />,
      <MPSwitch key="switch" name="switch" label="E" description="Hint" />,
      <MPSelect key="select" name="select" label="F" items={CITIES} description="Hint" />,
      <MPCombobox key="combobox" name="combobox" label="G" items={CITIES} description="Hint" />,
      <MPRadioGroup key="radio" name="radio" label="H" description="Hint">
        <MPRadio value="a" label="a" />
      </MPRadioGroup>,
      <MPDatePicker key="date" name="date" label="I" description="Hint" />,
      <MPTimePicker key="time" name="time" label="J" description="Hint" />,
      <MPTreeSelect key="tree" name="tree" label="K" items={CITIES} description="Hint" />,
      <MPColorPicker key="colour" name="colour" label="L" description="Hint" />,
      <MPColorPicker key="inline" name="inline" label="M" description="Hint" inline />,
      <MPFilePicker key="files" name="files" label="N" description="Hint" />,
      <MPSlider key="slider" name="slider" label="O" description="Hint" />,
      <MPRating key="rating" name="rating" />,
      <MPCalendar key="calendar" name="calendar" />
    ];
    const names = fields.map((one) => String(one.key));

    await render(
      <MPForm errors={Object.fromEntries(names.map((key) => [key, `${message}: ${key}`]))}>
        {fields}
      </MPForm>
    );

    const form = document.querySelector<HTMLElement>('.mp-form')!;

    await expect.poll(() => form.innerText).toContain(`${message}: text`);

    const shown = names.filter((key) => form.innerText.includes(`${message}: ${key}`));

    expect(shown).toEqual(names);
    // One line under a field, and it says the problem.
    expect(form.innerText).not.toContain('Hint');
  });
});
