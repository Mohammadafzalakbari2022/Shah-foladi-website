import { AdminContentList } from "@/components/admin/content-list";
export default function Page() {
  return <AdminContentList table="guides" title="Guides" adminPath="/admin/guides" nameField />;
}
