import { AdminContentList } from "@/components/admin/content-list";

export default function Page() {
  return <AdminContentList table="packages" title="Packages" adminPath="/admin/packages" />;
}
