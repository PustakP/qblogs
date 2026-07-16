/** Generic empty state. */
export default function EmptyState({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-16 text-center">
      <p className="text-lg font-bold text-text">{title}</p>
      {hint && <p className="text-sm text-text-secondary">{hint}</p>}
    </div>
  );
}
