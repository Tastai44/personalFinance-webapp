type FiguresProps = { label: string; items: { label: string; value: string }[] };

/** A few headline numbers side by side, each under its name. */
export function Figures({ label, items }: FiguresProps) {
  return (
    <dl aria-label={label} className="flex flex-wrap gap-x-10 gap-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-muted-foreground text-sm">{item.label}</dt>
          <dd className="text-xl font-semibold">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
