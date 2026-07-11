import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ContentCardProps = {
  href: string;
  title: string;
  summary?: string;
  imageUrl?: string | null;
  meta?: string;
  cta?: string;
  className?: string;
};

export function ContentCard({
  href,
  title,
  summary,
  imageUrl,
  meta,
  cta = "Learn more",
  className,
}: ContentCardProps) {
  return (
    <article
      className={cn(
        "group overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md",
        className,
      )}
    >
      {imageUrl && (
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      )}
      <div className="space-y-3 p-6">
        {meta && <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{meta}</p>}
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        {summary && <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>}
        <Link href={href} className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline">
          {cta}
        </Link>
      </div>
    </article>
  );
}
