"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function AdminDeleteButton({
  label = "Delete",
  confirmMessage = "Delete this item permanently?",
  redirectTo,
  action,
}: {
  label?: string;
  confirmMessage?: string;
  redirectTo?: string;
  action: () => Promise<void>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return;
        startTransition(async () => {
          await action();
          if (redirectTo) router.push(redirectTo);
          else router.refresh();
        });
      }}
      className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}
