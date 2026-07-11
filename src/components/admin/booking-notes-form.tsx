"use client";

export function BookingNotesForm({
  bookingId,
  defaultNotes,
  action,
}: {
  bookingId: string;
  defaultNotes: string;
  action: (id: string, notes: string) => Promise<void>;
}) {
  return (
    <form
      action={async (fd) => {
        await action(bookingId, String(fd.get("notes") ?? ""));
      }}
      className="rounded-2xl border border-border bg-card p-6"
    >
      <label className="grid gap-2 text-sm">
        <span className="font-medium">Internal admin notes</span>
        <textarea
          name="notes"
          rows={4}
          defaultValue={defaultNotes}
          className="rounded-xl border border-border bg-background px-3 py-2"
        />
      </label>
      <button type="submit" className="mt-4 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
        Save notes
      </button>
    </form>
  );
}
