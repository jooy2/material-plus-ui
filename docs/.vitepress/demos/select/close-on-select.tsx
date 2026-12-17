import { MPSelect } from 'material-plus-ui';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'popular', label: 'Most popular' }
];

const COURSES = [
  { value: 'soup', label: 'Soup' },
  { value: 'salad', label: 'Salad' },
  { value: 'pasta', label: 'Pasta' },
  { value: 'dessert', label: 'Dessert' }
];

/**
 * The list's default, turned around in each direction.
 *
 * The first select takes one value and stays open, for a choice the reader
 * wants to try a few of before settling. The second takes several and closes
 * after each one, for a set that is usually built one item at a time.
 */
export default function SelectCloseOnSelect() {
  return (
    <div style={{ display: 'grid', gap: 20, width: '100%', maxWidth: 280 }}>
      <MPSelect
        items={SORTS}
        label="Sort by"
        indicator="radio"
        closeOnSelect={false}
        defaultValue="newest"
        fullWidth
      />
      <MPSelect
        items={COURSES}
        label="Courses"
        placeholder="None yet"
        multiple
        closeOnSelect
        fullWidth
      />
    </div>
  );
}
