import { AdminContentEdit } from "@/components/admin/content-edit-wrapper";
export default function Page() {
  return <AdminContentEdit table="itineraries" adminPath="/admin/itineraries" extraFields={["days"]} />;
}
