"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteReview, setReviewPublished } from "@/app/admin/actions/reviews";
import { useAdminFeedback } from "@/components/admin/admin-feedback";

export function ReviewRowActions({
  id,
  isPublished,
  publishLabel,
  unpublishLabel,
  deleteLabel,
  redirectToAfterDelete,
}: {
  id: string;
  isPublished: boolean;
  publishLabel: string;
  unpublishLabel: string;
  deleteLabel: string;
  redirectToAfterDelete?: string;
}) {
  const router = useRouter();
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={pending}
        className="rounded-full border border-border px-3 py-1 text-xs hover:bg-muted disabled:opacity-60"
        onClick={() => {
          startTransition(async () => {
            const ok = await feedback.run(() => setReviewPublished(id, !isPublished), {
              successMessage: isPublished ? "Review unpublished" : "Review published",
            });
            if (ok) router.refresh();
          });
        }}
      >
        {isPublished ? unpublishLabel : publishLabel}
      </button>
      <button
        type="button"
        disabled={pending}
        className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-60"
        onClick={() => {
          startTransition(async () => {
            const confirmed = await feedback.confirm({
              title: "Delete review?",
              message: "Delete this review permanently? This cannot be undone.",
              confirmLabel: deleteLabel,
              cancelLabel: "Cancel",
              danger: true,
            });
            if (!confirmed) return;
            const ok = await feedback.run(() => deleteReview(id), {
              successMessage: "Review deleted",
              errorMessage: "Could not delete",
            });
            if (!ok) return;
            if (redirectToAfterDelete) router.push(redirectToAfterDelete);
            else router.refresh();
          });
        }}
      >
        {deleteLabel}
      </button>
    </div>
  );
}
