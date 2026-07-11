import { AdminContentEdit } from "@/components/admin/content-edit-wrapper";
export default function Page() {
  return <AdminContentEdit table="guides" adminPath="/admin/guides" nameField extraFields={["languages"]} />;
}
