"use client";

/** Error state with retry (re-fetches server data). */
export default function ErrorState({
  title = "Something went wrong",
  detail,
}: {
  title?: string;
  detail?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <p className="text-lg font-bold text-text">{title}</p>
      {detail && <p className="max-w-md break-words text-sm text-text-secondary">{detail}</p>}
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-2 rounded-button bg-accent px-4 py-1.5 text-sm font-bold text-accent-contrast transition-all duration-150 hover:bg-accent-hover active:scale-[0.97]"
      >
        Retry
      </button>
    </div>
  );
}
