export function BookCover({
  title,
  author,
  url,
  className = "",
  compact = false,
}: {
  title: string;
  author: string;
  url: string | null;
  className?: string;
  compact?: boolean;
}) {
  if (url) {
    return (
      <img
        src={url}
        alt={`Okładka: ${title}`}
        loading="lazy"
        className={`aspect-[2/3] w-full rounded-md bg-muted object-cover shadow-soft ${className}`}
      />
    );
  }
  return (
    <div
      aria-hidden
      className={`book-spine flex aspect-[2/3] w-full flex-col justify-between rounded-md text-primary-foreground shadow-soft ${
        compact ? "p-1.5" : "p-3"
      } ${className}`}
    >
      <span
        className={`font-serif font-semibold leading-tight ${compact ? "line-clamp-3 text-[9px]" : "line-clamp-4 text-sm"}`}
      >
        {title}
      </span>
      {!compact && <span className="line-clamp-2 text-[11px] opacity-90">{author}</span>}
    </div>
  );
}
