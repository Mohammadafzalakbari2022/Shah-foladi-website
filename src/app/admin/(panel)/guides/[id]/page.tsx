import { AdminContentEdit } from "@/components/admin/content-edit-wrapper";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminContentEdit table="guides" adminPath="/admin/guides" id={id} nameField extraFields={["languages"]} />;
}
