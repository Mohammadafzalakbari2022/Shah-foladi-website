import Link from "next/link";

export function AdminHeader({ email }: { email: string }) {
  return (
    <header className="flex flex-col gap-3 border-b border-border bg-background px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:pl-6">
      <div className="pl-12 lg:pl-0">
        <p className="text-sm text-muted-foreground">Signed in as</p>
        <p className="font-medium">{email}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 pl-12 lg:pl-0">
        <Link href="/en" target="_blank" className="text-sm underline-offset-4 hover:underline">
          View website
        </Link>
        <form action="/admin/logout" method="post">
          <button type="submit" className="rounded-full border border-border px-4 py-2 text-sm hover:bg-muted">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
