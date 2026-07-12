import { AdminContentList } from "@/components/admin/content-list";
export default function Page() {
  return <AdminContentList table="guides" adminPath="/admin/guides" nameField />;
}
