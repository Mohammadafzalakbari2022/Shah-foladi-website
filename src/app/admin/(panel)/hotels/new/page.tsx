import { AdminContentEdit } from "@/components/admin/content-edit-wrapper";
export default function Page() {
  return <AdminContentEdit table="hotels" adminPath="/admin/hotels" extraFields={["location"]} />;
}
