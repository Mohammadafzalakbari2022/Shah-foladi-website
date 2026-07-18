"use client";

import { useTransition, type ReactNode } from "react";
import { useAdminFeedback } from "@/components/admin/admin-feedback";
import type { ActionResult } from "@/lib/admin/action-result";
import { cn } from "@/lib/utils";

/**
 * Form wrapper that shows success/error toasts for admin saves.
 */
export function AdminSubmitForm({
  action,
  successMessage = "Changes saved",
  className,
  encType,
  children,
  onSuccess,
}: {
  action: (formData: FormData) => Promise<ActionResult | void>;
  successMessage?: string;
  className?: string;
  encType?: string;
  children: ReactNode;
  onSuccess?: () => void;
}) {
  const feedback = useAdminFeedback();
  const [pending, startTransition] = useTransition();

  return (
    <form
      className={cn(className, pending && "pointer-events-none opacity-70")}
      encType={encType}
      aria-busy={pending}
      action={(fd) => {
        startTransition(async () => {
          const ok = await feedback.run(() => action(fd), { successMessage });
          if (ok) onSuccess?.();
        });
      }}
    >
      {children}
    </form>
  );
}
