import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { StarRating } from "@/components/star-rating";
import { deleteReview, markReviewSeen, setReviewPublished } from "@/app/admin/actions/reviews";

export default async function AdminReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: review } = await supabase.from("visitor_reviews").select("*").eq("id", id).maybeSingle();
  if (!review) notFound();
  if (!review.admin_seen) await markReviewSeen(id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/admin/reviews" className="text-sm text-primary hover:underline">
          ← Back to reviews
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{review.full_name}</h1>
        <p className="text-sm text-muted-foreground">{review.country || "—"}</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <StarRating rating={Number(review.rating)} />
        <p className="leading-relaxed text-muted-foreground">{review.review_text}</p>
        <p className="text-xs text-muted-foreground">
          Submitted {new Date(review.created_at).toLocaleString()} ·{" "}
          {review.is_published ? "Published" : "Pending approval"}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <form
          action={async () => {
            "use server";
            await setReviewPublished(id, !review.is_published);
          }}
        >
          <button type="submit" className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground">
            {review.is_published ? "Unpublish" : "Publish on website"}
          </button>
        </form>
        <form
          action={async () => {
            "use server";
            await deleteReview(id);
          }}
        >
          <button type="submit" className="rounded-full border border-red-200 px-5 py-2 text-sm text-red-700">
            Delete
          </button>
        </form>
      </div>
    </div>
  );
}
