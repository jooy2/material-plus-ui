import type { ReactNode } from 'react';
import { MPSelect } from 'material-plus-ui';

const SIZES = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large' },
  { value: 'xl', label: 'Extra large', disabled: true }
];

const Case = ({ note, children }: { note: ReactNode; children: ReactNode }) => (
  <div style={{ display: 'grid', gap: 6 }}>
    <small className="text-mp-on-surface-variant">{note}</small>
    {children}
  </div>
);

/**
 * The four ways a row can be marked. A radio is only offered for one value and
 * a checkbox only for several, so a reader can tell which kind of list it is
 * before pressing anything. A tick suits either.
 */
export default function SelectIndicator() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 20,
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        width: '100%'
      }}
    >
      <Case
        note={
          <>
            <code>check</code>, one value — the default
          </>
        }
      >
        <MPSelect items={SIZES} label="Size" defaultValue="m" fullWidth />
      </Case>
      <Case
        note={
          <>
            <code>radio</code>, one value
          </>
        }
      >
        <MPSelect items={SIZES} label="Size" indicator="radio" defaultValue="m" fullWidth />
      </Case>
      <Case
        note={
          <>
            <code>checkbox</code>, several — the default with <code>multiple</code>
          </>
        }
      >
        <MPSelect items={SIZES} label="Sizes" multiple defaultValue={['s', 'm']} fullWidth />
      </Case>
      <Case
        note={
          <>
            <code>check</code>, several
          </>
        }
      >
        <MPSelect
          items={SIZES}
          label="Sizes"
          multiple
          indicator="check"
          defaultValue={['s', 'm']}
          fullWidth
        />
      </Case>
    </div>
  );
}
