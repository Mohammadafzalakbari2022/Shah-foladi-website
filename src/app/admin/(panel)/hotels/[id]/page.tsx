import { AdminContentEdit } from "@/components/admin/content-edit-wrapper";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminContentEdit table="hotels" adminPath="/admin/hotels" id={id} extraFields={["location"]} />;
}
