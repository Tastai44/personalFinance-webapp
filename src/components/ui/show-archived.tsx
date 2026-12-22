type ShowArchivedProps = { count: number; checked: boolean; onChange: (checked: boolean) => void };

/** The switch above a list that hides archived items. Absent when there are none. */
export function ShowArchived({ count, checked, onChange }: ShowArchivedProps) {
  if (count === 0) return null;
  return (
    <label className="mb-4 flex w-fit items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="accent-primary size-4"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      Show archived ({count})
    </label>
  );
}
