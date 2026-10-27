import { Link } from "@tanstack/react-router";
import { BookmarkCheck, MessageCircle } from "lucide-react";
import { Stars } from "@/components/Stars";
import { averageRating } from "@/lib/books";

export type RecRow = {
  id: string;
  title: string;
  author: string;
  genre: string | null;
  why: string;
  cover_url: string | null;
  created_at: string;
  profiles: { id: string; display_name: string } | null;
  comments: { rating: number | null }[];
  reading_list: { user_id: string }[];
};

export function BookCover({ title, author, url, className = "" }: { title: string; author: string; url: string | null; className?: string }) {
  if (url) {
    return <img src={url} alt={`Okładka: ${title}`} loading="lazy" className={`aspect-[2/3] w-full rounded-md object-cover shadow-soft ${className}`} />;
  }
  return (
    <div className={`book-spine flex aspect-[2/3] w-full flex-col justify-between rounded-md p-3 text-primary-foreground shadow-soft ${className}`}>
      <span className="font-serif text-sm font-semibold leading-tight line-clamp-4">{title}</span>
      <span className="text-[11px] opacity-90 line-clamp-2">{author}</span>
    </div>
  );
}

export function BookCard({ rec }: { rec: RecRow }) {
  const avg = averageRating(rec.comments.map((c) => c.rating));
  return (
    <Link
      to="/ksiazka/$id"
      params={{ id: rec.id }}
      className="group flex gap-4 rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-soft"
    >
      <div className="w-20 shrink-0 sm:w-24">
        <BookCover title={rec.title} author={rec.author} url={rec.cover_url} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        {rec.genre && (
          <span className="mb-1 w-fit rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
            {rec.genre}
          </span>
        )}
        <h3 className="font-serif text-lg font-semibold leading-snug group-hover:text-primary">{rec.title}</h3>
        <p className="text-sm text-muted-foreground">{rec.author}</p>
        <p className="mt-2 line-clamp-2 text-sm italic text-foreground/80">„{rec.why}”</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs text-muted-foreground">
          <span>poleca <strong className="text-foreground">{rec.profiles?.display_name ?? "?"}</strong></span>
          <span className="inline-flex items-center gap-1"><Stars value={avg} size={13} />{avg ?? ""}</span>
          <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{rec.comments.length}</span>
          <span className="inline-flex items-center gap-1"><BookmarkCheck className="h-3.5 w-3.5" />{rec.reading_list.length}</span>
        </div>
      </div>
    </Link>
  );
}
