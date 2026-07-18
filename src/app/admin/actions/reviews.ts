"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";

export async function setReviewPublished(id: string, isPublished: boolean) {
  const { supabase } = await requireAdmin();
  await supabase
    .from("visitor_reviews")
    .update({ is_published: isPublished, admin_seen: true })
    .eq("id", id);
  revalidatePath("/admin/reviews");
  revalidatePath("/");
  revalidatePath("/en");
  revalidatePath("/dari");
  revalidatePath("/ps");
}

export async function markReviewSeen(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("visitor_reviews").update({ admin_seen: true }).eq("id", id);
  revalidatePath("/admin/reviews");
}

export async function deleteReview(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("visitor_reviews").delete().eq("id", id);
  revalidatePath("/admin/reviews");
  revalidatePath("/");
}
